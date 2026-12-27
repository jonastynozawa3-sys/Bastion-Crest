import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Crosshair,
  Eye,
  Flame,
  Gauge,
  Pause,
  Play,
  Shield,
  Skull,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ARCHER_TURRET_CONFIG,
  ARCHER_TURRET_UPGRADE_ORDER,
  ARCHER_TURRET_UPGRADES,
  PAGE_1_TROOP_ORDER,
  PAGE_2_TROOP_ORDER,
  PAGE_3_TROOP_ORDER,
  PLAYER_TROOPS,
} from '../game/config';
import {
  canDeployPlayerTroop,
  canStartTurretConstruction,
  getEffectiveTroopCooldown,
  getEffectiveTroopDeployCost,
} from '../game/engine';
import { HudInsets, ViewportMetrics } from '../game/renderer';
import { EvaluatedSynergyItem } from '../game/synergies';
import { MAX_TROOP_LEVEL } from '../game/troopProgression';
import {
  ArcherTurretUpgradeId,
  BossId,
  ConstructFeedback,
  ConstructionStructureId,
  DeployFeedback,
  GameState,
  SynergyNotificationItem,
  TroopId,
  TroopRankName,
  TurretElementalType,
} from '../game/types';
import { TroopEmblem, TurretEmblem } from './TroopEmblem';

export interface HudBossSummary {
  bossId?: BossId | null;
  name: string;
  hp: number;
  maxHp: number;
  shieldHp: number;
  maxShieldHp: number;
  phase: 1 | 2 | 3;
  telegraphLabel: string | null;
  overheat: boolean;
  landed: boolean;
  isFlyingBoss: boolean;
}

export interface HudSelectedUnit {
  uid: number;
  defId: TroopId;
  name: string;
  role: string;
  barracksLevel: number;
  rank: TroopRankName;
  damage: number;
  attackSpeed: number;
  healAmount: number;
  attackRange: number;
  hp: number;
  maxHp: number;
  specialAbilityName?: string;
  specialChargeCount?: number;
  specialChargeMax?: number;
  specialCooldown?: number;
  specialCooldownRemaining?: number;
  isTemporarySummon?: boolean;
}

export interface HudSelectedTurret {
  uid: number;
  name: string;
  hp: number;
  maxHp: number;
  damage: number;
  fireInterval: number;
  attackRange: number;
  upgrades: ArcherTurretUpgradeId[];
  elementalType: TurretElementalType;
  overchargeTimer: number;
  overchargeCooldown: number;
  barrageCooldown: number;
}

export interface HudSnapshot {
  phase: GameState['phase'];
  levelNumber: number;
  levelName: string;
  totalWaves: number;
  reinforcementActive: boolean;
  reinforcementCycle: number;
  enemyRank: number;
  enemyRankLabel: string;
  energy: number;
  maxEnergy: number;
  energyRegenRate: number;
  totalDeployed: number;
  deployedCounts: Record<TroopId, number>;
  cooldowns: Record<TroopId, number>;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyKeepName: string;
  enemyWarded: boolean;
  elapsedTime: number;
  waveNumber: number;
  lastDeployFeedback: DeployFeedback | null;
  playerUnitCount: number;
  enemyUnitCount: number;
  waveBanner: {
    text: string;
    subtext: string;
    visible: boolean;
  };
  boss: HudBossSummary | null;
  selectedUnit: HudSelectedUnit | null;
  selectedTurret: HudSelectedTurret | null;
  synergies: EvaluatedSynergyItem[];
  activeSynergyCount: number;
  synergyTroopCounts: Record<TroopId, number>;
  synergyStructureCounts: Record<ConstructionStructureId, number>;
  synergyNotifications: SynergyNotificationItem[];
  activeTurretCount: number;
  turretCooldown: number;
  lastConstructFeedback: ConstructFeedback | null;
}

interface BattleHudProps {
  snapshot: HudSnapshot;
  gameStateRef: React.MutableRefObject<GameState>;
  metrics: ViewportMetrics;
  autoCamera: boolean;
  muted: boolean;
  modalOpen?: boolean;
  troopPage: 1 | 2 | 3;
  placementMode: ConstructionStructureId | null;
  placementValid: boolean;
  placementReason?: string;
  onChangeTroopPage: (page: 1 | 2 | 3) => void;
  onDeployTroop: (id: TroopId) => void;
  onSelectConstruction: (id: ConstructionStructureId) => void;
  onConfirmPlacement: () => void;
  onCancelPlacement: () => void;
  onPurchaseTurretUpgrade: (turretUid: number, upgradeId: ArcherTurretUpgradeId) => void;
  onActivateTurretOvercharge: (turretUid: number) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onOpenAudioSettings: () => void;
  onToggleAutoCamera: () => void;
  onScrubMinimap: (worldX: number) => void;
  onCloseInspector: () => void;
  onOpenSynergyGuide: () => void;
  onLayoutChange?: (insets: Required<HudInsets>) => void;
}

const MOBILE_SHORT_NAMES: Partial<Record<TroopId, string>> = {
  swordsman: 'Sword',
  siege_engine: 'Siege',
  greatsword: 'G.Sword',
  longbowman: 'Longbow',
  berserker: 'Berserk',
  blade_dancer: 'D.Dancer',
  executioner: 'Exec.',
  ice_mage: 'Ice Mage',
  fire_sorcerer: 'Fire Sorc',
  stormcaller: 'Storm',
  necromancer: 'Necro',
  crossbowman: 'X-Bow',
  frost_archer: 'Frost Arc',
  paladin: 'Paladin',
  halberdier: 'Halberd',
  hammer_warrior: 'Hammer',
  bear_paws: 'Axe Paw',
  albion_crossbow: 'X-Bow Spec',
  whispering_bow: 'Whisper Bow',
  dagger_pair: 'Daggers',
  holy_staff: 'Holy Staff',
  spear_vanguard: 'Spear Vg',
  kingmaker: 'Kingmaker',
  battle_support: 'Support',
  stone_golem: 'Stone Golem',
  holy_tank: 'Holy Tank',
  fire_siege: 'Fire Siege',
};

export function computeGridColumns(panelWidth: number, viewportHeight: number): number {
  if (panelWidth >= 880) return 12;
  if (panelWidth >= 520 && viewportHeight < 520) return 12;
  if (panelWidth >= 380) return 6;
  return 4;
}

function formatClock(seconds: number): string {
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const TURRET_UPGRADE_ICONS: Record<ArcherTurretUpgradeId, React.ReactNode> = {
  rapid_fire: <Gauge className="w-3.5 h-3.5 text-sky-300" />,
  flame_arrows: <Flame className="w-3.5 h-3.5 text-orange-400" />,
  frost_arrows: <Snowflake className="w-3.5 h-3.5 text-cyan-300" />,
  overcharge: <Zap className="w-3.5 h-3.5 text-amber-300" />,
  arrow_barrage: <Crosshair className="w-3.5 h-3.5 text-rose-300" />,
  eagle_eye: <Eye className="w-3.5 h-3.5 text-emerald-300" />,
  reinforced_tower: <Shield className="w-3.5 h-3.5 text-slate-200" />,
  critical_arrows: <Sparkles className="w-3.5 h-3.5 text-yellow-300" />,
  heavy_arrows: <Swords className="w-3.5 h-3.5 text-amber-200" />,
};

export const BattleHud: React.FC<BattleHudProps> = ({
  snapshot,
  gameStateRef,
  metrics,
  autoCamera,
  muted,
  troopPage,
  placementMode,
  placementValid,
  placementReason,
  onChangeTroopPage,
  onDeployTroop,
  onSelectConstruction,
  onConfirmPlacement,
  onCancelPlacement,
  onPurchaseTurretUpgrade,
  onActivateTurretOvercharge,
  onTogglePause,
  onToggleMute,
  onOpenAudioSettings,
  onToggleAutoCamera,
  onScrubMinimap,
  onCloseInspector,
  onOpenSynergyGuide,
  onLayoutChange,
}) => {
  const headerRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLDivElement | null>(null);

  const [gridCols, setGridCols] = useState<number>(() =>
    typeof window !== 'undefined'
      ? computeGridColumns(window.innerWidth, window.innerHeight)
      : 5
  );

  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 720
  );

  const now = performance.now();

  useLayoutEffect(() => {
    const updateLayoutMetrics = () => {
      const panelWidth =
        gridContainerRef.current?.getBoundingClientRect().width ||
        footerRef.current?.getBoundingClientRect().width ||
        window.innerWidth;
      const vh = window.innerHeight;
      setViewportHeight(vh);
      setGridCols(computeGridColumns(panelWidth, vh));

      if (onLayoutChange) {
        const topHeight = Math.round(headerRef.current?.getBoundingClientRect().height ?? 82);
        const bottomHeight = Math.round(footerRef.current?.getBoundingClientRect().height ?? 132);
        onLayoutChange({ topHeight, bottomHeight });
      }
    };

    updateLayoutMetrics();

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateLayoutMetrics) : null;
    if (observer) {
      if (headerRef.current) observer.observe(headerRef.current);
      if (footerRef.current) observer.observe(footerRef.current);
      if (gridContainerRef.current) observer.observe(gridContainerRef.current);
    }

    window.addEventListener('resize', updateLayoutMetrics);
    window.addEventListener('orientationchange', updateLayoutMetrics);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateLayoutMetrics);
      window.removeEventListener('orientationchange', updateLayoutMetrics);
    };
  }, [onLayoutChange, snapshot.phase]);

  useEffect(() => {
    if (!onLayoutChange) return;
    const topHeight = Math.round(headerRef.current?.getBoundingClientRect().height ?? 82);
    const bottomHeight = Math.round(footerRef.current?.getBoundingClientRect().height ?? 132);
    onLayoutChange({ topHeight, bottomHeight });
  }, [gridCols, metrics.viewWorldWidth, viewportHeight, onLayoutChange]);

  const energyRatio = Math.max(0, Math.min(1, snapshot.energy / Math.max(1, snapshot.maxEnergy)));
  const isRegenerating = snapshot.phase === 'BATTLE' && snapshot.energy < snapshot.maxEnergy - 0.05;
  const playerHpPct = Math.max(0, (snapshot.playerHp / Math.max(1, snapshot.playerMaxHp)) * 100);
  const enemyHpPct = Math.max(0, (snapshot.enemyHp / Math.max(1, snapshot.enemyMaxHp)) * 100);

  const activePageOrder =
    troopPage === 1
      ? PAGE_1_TROOP_ORDER
      : troopPage === 2
        ? PAGE_2_TROOP_ORDER
        : PAGE_3_TROOP_ORDER;
  const effectiveGridCols = gridCols === 12 ? activePageOrder.length : gridCols;

  const showMinimap = metrics.viewWorldWidth < gameStateRef.current.worldWidth - 15;
  const isCompactPortrait = gridCols <= 5;
  const isShortLandscape = viewportHeight <= 520 && gridCols === 12;

  const turretCfg = ARCHER_TURRET_CONFIG;
  const turretCheck = canStartTurretConstruction({
    ...gameStateRef.current,
    energy: snapshot.energy,
    phase: snapshot.phase,
    constructionCooldowns: { archer_turret: snapshot.turretCooldown },
  });
  const turretOnCooldown = snapshot.turretCooldown > 0.001;
  const turretAtCap = snapshot.activeTurretCount >= turretCfg.maxActive;
  const turretLackEnergy = snapshot.energy + 1e-6 < turretCfg.energyCost;
  const turretDisabled = !turretCheck.ok || snapshot.phase !== 'BATTLE';
  const turretCdRatio = Math.max(0, Math.min(1, snapshot.turretCooldown / turretCfg.cooldown));
  const turretCooldownText = `${Math.max(0.1, snapshot.turretCooldown).toFixed(1)}s`;
  const isPlacingTurret = placementMode === 'archer_turret' && snapshot.phase === 'BATTLE';
  const constructFeedback = snapshot.lastConstructFeedback;
  const isRecentConstructFeedback =
    constructFeedback &&
    constructFeedback.structureId === 'archer_turret' &&
    now - constructFeedback.timestamp < 300;
  const turretShakeClass =
    isRecentConstructFeedback && !constructFeedback.ok ? 'animate-card-shake' : '';
  const turretPopClass =
    isRecentConstructFeedback && constructFeedback.ok ? 'animate-deploy-pop' : '';

  const handleMinimapPointer = (clientX: number) => {
    const el = minimapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    onScrubMinimap(ratio * gameStateRef.current.worldWidth);
  };

  const boss = snapshot.boss;
  const hasBossStatus = Boolean(
    boss && (boss.telegraphLabel || boss.overheat || (boss.isFlyingBoss && boss.landed))
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* TOP UTILITY & COMPACT HORIZONTAL TACTICAL HUD */}
      <header
        ref={headerRef}
        className={`pointer-events-auto w-full bg-[#11151f]/94 backdrop-blur-md border-b border-amber-500/25 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:pl-[max(1rem,env(safe-area-inset-left))] sm:pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.25rem,env(safe-area-inset-top))] ${
          isShortLandscape ? 'pb-1' : 'pb-1.5'
        }`}
      >
        {/* Row 1: Fortress Health + Match Status + Controls */}
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-1.5 min-[400px]:gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs mb-0.5">
              <span className="font-display font-bold text-sky-300 truncate">
                <span className="min-[400px]:hidden">You</span>
                <span className="hidden min-[400px]:inline sm:hidden">Bastion</span>
                <span className="hidden sm:inline">Valorian Bastion</span>
              </span>
              <span className="font-mono-num text-slate-200 shrink-0">
                {Math.ceil(snapshot.playerHp)}/{snapshot.playerMaxHp}
              </span>
            </div>
            <div className="h-1.5 sm:h-2 w-full rounded-sm bg-slate-900 border border-slate-700/80 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-[width] duration-150"
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col items-center px-0.5 min-[400px]:px-1 sm:px-2 shrink-0 text-center">
            <span className="font-mono-num text-[10px] sm:text-xs font-bold text-amber-200 tracking-wide whitespace-nowrap">
              Lv.{snapshot.levelNumber} · {formatClock(snapshot.elapsedTime)}
            </span>
            <span className="text-[9.5px] sm:text-[10px] text-slate-400 whitespace-nowrap leading-tight">
              {snapshot.reinforcementActive ? (
                <span className="text-rose-300 font-semibold">
                  REINF{snapshot.reinforcementCycle > 0 ? ` +${snapshot.reinforcementCycle}` : ''}
                </span>
              ) : (
                <span>
                  W{snapshot.waveNumber}/{snapshot.totalWaves}
                </span>
              )}
              <span className="text-amber-300/90"> · R{snapshot.enemyRank}</span>
              <span className="hidden sm:inline text-slate-500">
                {' '}
                {snapshot.enemyRankLabel} · <span className="text-rose-300">{snapshot.enemyUnitCount} Foe</span>
              </span>
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs mb-0.5">
              <span className="font-mono-num text-slate-200 shrink-0">
                {Math.ceil(snapshot.enemyHp)}/{snapshot.enemyMaxHp}
              </span>
              <span className="font-display font-bold text-rose-300 truncate text-right">
                <span className="min-[400px]:hidden">Foe</span>
                <span className="hidden min-[400px]:inline">
                  {snapshot.enemyKeepName}
                  {snapshot.enemyWarded ? ' · Warded' : ''}
                </span>
              </span>
            </div>
            <div className="h-1.5 sm:h-2 w-full rounded-sm bg-slate-900 border border-slate-700/80 overflow-hidden flex justify-end">
              <div
                className="h-full bg-gradient-to-l from-red-600 to-rose-400 transition-[width] duration-150"
                style={{ width: `${enemyHpPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSynergyGuide}
              aria-label="Open Synergy Guide"
              title="Synergy Guide"
              className={`touch-manipulation flex items-center justify-center gap-1 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-amber-500/35 text-amber-200 transition-colors cursor-pointer ${
                isShortLandscape
                  ? 'min-h-[34px] min-w-[34px] px-1.5'
                  : 'min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:px-2'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden md:inline text-[11px] font-semibold">Guide</span>
            </button>
            <button
              type="button"
              onClick={onOpenAudioSettings}
              aria-label="Open audio settings"
              title="Audio Settings"
              className={`hidden sm:flex touch-manipulation items-center justify-center rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer ${
                isShortLandscape ? 'min-h-[34px] min-w-[34px]' : 'min-h-[36px] min-w-[36px]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className={`touch-manipulation flex items-center justify-center rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer ${
                isShortLandscape ? 'min-h-[34px] min-w-[34px]' : 'min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-[36px]'
              }`}
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={snapshot.phase === 'PAUSED' ? 'Resume battle' : 'Pause battle'}
              className={`touch-manipulation flex items-center justify-center rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-amber-500/35 text-amber-200 transition-colors cursor-pointer ${
                isShortLandscape ? 'min-h-[34px] min-w-[34px]' : 'min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-[36px]'
              }`}
            >
              {snapshot.phase === 'PAUSED' ? (
                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Compact Horizontal Tactical HUD (ARMY | COMMAND ENERGY) */}
        <div
          aria-label="Tactical Army HUD"
          className={`mx-auto max-w-6xl border-t border-slate-800/85 flex items-center justify-center flex-nowrap ${
            isShortLandscape
              ? 'mt-1 pt-1 gap-2'
              : 'mt-1.5 pt-1 gap-2 sm:gap-3'
          }`}
        >
          {/* ARMY */}
          <div
            aria-label={`Army: ${snapshot.playerUnitCount} active units`}
            title={`Army: ${snapshot.playerUnitCount} deployed units (${snapshot.enemyUnitCount} enemies)`}
            className={`shrink-0 flex items-center gap-1 sm:gap-1.5 border-r border-slate-800/90 ${
              isShortLandscape ? 'pr-2' : 'pr-2 sm:pr-3'
            }`}
          >
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0" />
            <span className="hidden md:inline text-[11px] font-semibold text-slate-300">
              Army
            </span>
            <span className="font-mono-num text-[11px] sm:text-xs font-extrabold text-[#f4efe6]">
              {snapshot.playerUnitCount}
            </span>
          </div>

          {/* RIGHT: COMMAND ENERGY */}
          <div
            aria-label={`Command Energy ${Math.floor(snapshot.energy)} of ${snapshot.maxEnergy}`}
            className="shrink-0 flex items-center gap-1 sm:gap-2"
          >
            <Zap
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                isRegenerating ? 'text-amber-300' : 'text-sky-300'
              }`}
            />
            <span className="hidden lg:inline text-[11px] font-semibold text-amber-100 whitespace-nowrap">
              Energy
            </span>
            <div className="relative w-12 min-[400px]:w-16 sm:w-24 md:w-32 h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden shrink-0">
              <div
                className={`h-full w-full origin-left transition-transform duration-75 ease-linear ${
                  snapshot.energy < 10
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-sky-300'
                }`}
                style={{ transform: `scaleX(${energyRatio})` }}
              />
            </div>
            <div className="flex items-baseline gap-1 font-mono-num whitespace-nowrap">
              <span
                className={`text-[11px] sm:text-xs font-extrabold ${
                  snapshot.energy < 10 ? 'text-rose-400' : 'text-amber-300'
                }`}
              >
                {Math.floor(snapshot.energy)}/{snapshot.maxEnergy}
              </span>
              <span className="hidden min-[430px]:inline text-[9.5px] sm:text-[10.5px] font-semibold text-sky-300">
                {isRegenerating ? `+${snapshot.energyRegenRate}/s` : 'MAX'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MIDDLE BATTLEFIELD HUD LAYER: Center Boss/Wave + Right Unit/Turret Inspector */}
      <div className="relative flex-1 min-h-0 w-full flex flex-col items-center overflow-hidden">

        {/* Center Sky-Region Boss Banner + Telegraph Warning OR Wave Banner */}
        {boss ? (
          <div
            className={`mx-auto rounded-xl bg-[#11151f]/90 border border-amber-500/40 shadow-lg backdrop-blur-sm max-w-[calc(100%-1rem)] sm:max-w-md z-10 ${
              isShortLandscape
                ? 'mt-1 px-3 py-1'
                : 'mt-1.5 px-3.5 py-1.5'
            }`}
          >
            <div
              className={`flex items-center justify-center gap-1.5 text-xs min-w-0 ${
                hasBossStatus ? (isShortLandscape ? 'mb-0.5' : 'mb-1') : ''
              }`}
            >
              <Skull className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-display font-bold text-amber-200 truncate">{boss.name}</span>
              <span
                className={`text-[11px] shrink-0 ${
                  boss.phase === 3
                    ? 'font-bold text-rose-400'
                    : boss.phase === 2
                      ? 'font-semibold text-amber-300'
                      : 'font-semibold text-rose-300'
                }`}
              >
                Phase {boss.phase}
              </span>
            </div>
            {hasBossStatus && (
              <div className="flex items-center justify-center gap-2 text-[11px]">
                {boss.telegraphLabel ? (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    Incoming: {boss.telegraphLabel}
                  </span>
                ) : boss.overheat ? (
                  <span className="font-semibold text-yellow-300">
                    Overheated — Armor Vulnerable
                  </span>
                ) : (
                  <span className="font-semibold text-sky-300">
                    Grounded — Melee Troops Can Strike
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          snapshot.waveBanner.visible && (
            <div
              className={`mx-auto rounded-xl bg-[#11151f]/88 border border-amber-500/35 text-center shadow-md backdrop-blur-sm max-w-[calc(100%-1rem)] sm:max-w-md z-10 ${
                isShortLandscape ? 'mt-1 px-3 py-0.5' : 'mt-1.5 px-3.5 py-1'
              }`}
            >
              <div className="font-display text-xs sm:text-sm font-bold text-amber-200 truncate">
                {snapshot.waveBanner.text}
              </div>
              {snapshot.waveBanner.subtext && (
                <div className="text-[10px] sm:text-[11px] text-slate-300 line-clamp-1">
                  {snapshot.waveBanner.subtext}
                </div>
              )}
            </div>
          )
        )}

        {/* Right-Edge Selected Unit/Turret Inspector */}
        <div className="absolute right-2 sm:right-3 top-1 bottom-1 min-h-0 max-w-[calc(100%-1rem)] z-10 flex flex-col items-end gap-1.5 pointer-events-none">

          {snapshot.selectedUnit && (
            <div
              className={`pointer-events-auto rounded-xl bg-[#11151f]/94 border border-amber-500/40 shadow-xl backdrop-blur-md ${
                isShortLandscape
                  ? 'w-[228px] px-2.5 py-1.5'
                  : 'w-[248px] sm:w-[288px] px-3 py-2'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TroopEmblem troopId={snapshot.selectedUnit.defId} className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-xs sm:text-sm font-bold text-slate-100 truncate">
                        {snapshot.selectedUnit.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-300 font-semibold flex flex-wrap items-center gap-1.5">
                      {snapshot.selectedUnit.isTemporarySummon ? (
                        <span className="text-purple-300">Risen Thrall · Necromancer Summon</span>
                      ) : (
                        <span>
                          Class Rank {snapshot.selectedUnit.barracksLevel}/{MAX_TROOP_LEVEL} · {snapshot.selectedUnit.rank}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCloseInspector}
                  aria-label="Close troop inspector"
                  className="touch-manipulation -mr-1.5 -mt-1.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(snapshot.selectedUnit.specialChargeMax ?? 0) > 0 &&
                snapshot.selectedUnit.specialAbilityName && (
                  <div className="mt-1.5 flex items-center justify-between gap-2 rounded-md bg-rose-950/35 border border-rose-400/30 px-2 py-1 text-[10px]">
                    <span className="font-semibold text-rose-200 truncate">
                      {snapshot.selectedUnit.specialAbilityName}
                    </span>
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        (snapshot.selectedUnit.specialChargeCount ?? 0) >=
                        (snapshot.selectedUnit.specialChargeMax ?? 0)
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {(snapshot.selectedUnit.specialChargeCount ?? 0) >=
                      (snapshot.selectedUnit.specialChargeMax ?? 0)
                        ? `Ready (${snapshot.selectedUnit.specialChargeCount}/${snapshot.selectedUnit.specialChargeMax})`
                        : `${snapshot.selectedUnit.specialChargeCount ?? 0}/${snapshot.selectedUnit.specialChargeMax} hits`}
                    </span>
                  </div>
                )}

              {(snapshot.selectedUnit.specialChargeMax ?? 0) === 0 &&
                (snapshot.selectedUnit.specialCooldown ?? 0) > 0 &&
                snapshot.selectedUnit.specialAbilityName && (
                  <div className="mt-1.5 flex items-center justify-between gap-2 rounded-md bg-amber-950/30 border border-amber-400/30 px-2 py-1 text-[10px]">
                    <span className="font-semibold text-amber-200 truncate">
                      {snapshot.selectedUnit.specialAbilityName}
                    </span>
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      {(snapshot.selectedUnit.specialCooldownRemaining ?? 0) <= 0.05
                        ? 'Ready'
                        : `${snapshot.selectedUnit.specialCooldownRemaining!.toFixed(1)}s`}
                    </span>
                  </div>
                )}

              <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-300">
                <span className="truncate">{snapshot.selectedUnit.role}</span>
                <span className="font-mono-num text-sky-300 shrink-0">
                  {snapshot.selectedUnit.attackSpeed.toFixed(2)} /s
                </span>
              </div>

              <div className="mt-1.5 grid grid-cols-3 gap-1.5 text-center border-t border-slate-800/80 pt-1.5">
                <div>
                  <div className="text-[10px] text-slate-400">Health</div>
                  <div className="font-mono-num text-[11px] font-bold text-sky-300">
                    {Math.ceil(snapshot.selectedUnit.hp)}/{snapshot.selectedUnit.maxHp}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">
                    {snapshot.selectedUnit.healAmount > 0 ? 'Heal' : 'Damage'}
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-amber-200">
                    {snapshot.selectedUnit.healAmount > 0
                      ? `+${snapshot.selectedUnit.healAmount}`
                      : snapshot.selectedUnit.damage}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Range</div>
                  <div className="font-mono-num text-[11px] font-bold text-emerald-300">
                    {snapshot.selectedUnit.attackRange}
                  </div>
                </div>
              </div>
            </div>
          )}

          {snapshot.selectedTurret && (
            <div
              className={`pointer-events-auto rounded-xl bg-[#11151f]/95 border border-sky-400/45 shadow-2xl backdrop-blur-md flex flex-col overflow-hidden ${
                isShortLandscape
                  ? 'w-[264px] max-h-[calc(100%-0.5rem)] px-2 py-1.5'
                  : 'w-[276px] sm:w-[306px] max-h-[min(420px,62dvh)] px-2.5 py-2'
              }`}
            >
              {/* Compact Turret Header */}
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-800/80 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <TurretEmblem className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold text-slate-100 leading-tight truncate">
                      {snapshot.selectedTurret.name}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold leading-tight mt-0.5">
                      <span className="text-sky-300">
                        Lv.{snapshot.selectedTurret.upgrades.length + 1} · {snapshot.selectedTurret.upgrades.length}/9 Upgraded
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-mono-num text-amber-300">
                        <Zap className="w-2.5 h-2.5" />
                        {Math.floor(snapshot.energy)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCloseInspector}
                  aria-label="Close turret upgrade menu"
                  className="touch-manipulation -mr-1.5 -mt-1.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Compact Current Turret Stats */}
              <div className="grid grid-cols-4 gap-1 py-1 text-center border-b border-slate-800/70 shrink-0">
                <div>
                  <div className="text-[9px] text-slate-400">HP</div>
                  <div className="font-mono-num text-[10px] font-bold text-sky-300">
                    {Math.ceil(snapshot.selectedTurret.hp)}/{snapshot.selectedTurret.maxHp}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">DMG</div>
                  <div className="font-mono-num text-[10px] font-bold text-amber-200">
                    {snapshot.selectedTurret.damage}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">SPD</div>
                  <div className="font-mono-num text-[10px] font-bold text-yellow-300">
                    {(1 / Math.max(0.1, snapshot.selectedTurret.fireInterval)).toFixed(2)}/s
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">RNG</div>
                  <div className="font-mono-num text-[10px] font-bold text-emerald-300">
                    {snapshot.selectedTurret.attackRange}
                  </div>
                </div>
              </div>

              {/* Activatable Overcharge & Arrow Barrage status controls when purchased */}
              {(snapshot.selectedTurret.upgrades.includes('overcharge') ||
                snapshot.selectedTurret.upgrades.includes('arrow_barrage')) && (
                <div className="flex items-center justify-between gap-1.5 pt-1.5 pb-0.5 text-[10px] font-mono-num shrink-0">
                  {snapshot.selectedTurret.upgrades.includes('overcharge') && (() => {
                    const ocActive = snapshot.selectedTurret!.overchargeTimer > 0;
                    const ocCd = snapshot.selectedTurret!.overchargeCooldown;
                    const ocReady = snapshot.phase === 'BATTLE' && !ocActive && ocCd <= 0;
                    return (
                      <button
                        type="button"
                        disabled={!ocReady}
                        onClick={() => onActivateTurretOvercharge(snapshot.selectedTurret!.uid)}
                        className={`touch-manipulation flex-1 min-h-[30px] px-2 rounded-md border flex items-center justify-center gap-1 font-bold transition-colors ${
                          ocActive
                            ? 'bg-amber-500/25 border-amber-300/80 text-amber-200 cursor-default'
                            : ocReady
                              ? 'bg-amber-500/20 border-amber-400/80 text-amber-200 hover:bg-amber-500/35 active:scale-95 cursor-pointer'
                              : 'bg-slate-900/80 border-slate-700/80 text-slate-400 cursor-not-allowed'
                        }`}
                        aria-label="Activate Overcharge"
                      >
                        <Zap className="w-3 h-3 text-amber-300 shrink-0" />
                        <span className="truncate">
                          {ocActive
                            ? `Active ${snapshot.selectedTurret!.overchargeTimer.toFixed(1)}s`
                            : ocCd > 0
                              ? `CD ${ocCd.toFixed(1)}s`
                              : 'Overcharge'}
                        </span>
                      </button>
                    );
                  })()}
                  {snapshot.selectedTurret.upgrades.includes('arrow_barrage') && (
                    <span className="px-2 min-h-[30px] rounded-md border bg-slate-900/80 border-slate-700/70 text-slate-300 inline-flex items-center gap-1 shrink-0">
                      <Crosshair className="w-3 h-3 text-rose-300 shrink-0" />
                      {snapshot.selectedTurret.barrageCooldown > 0
                        ? `${snapshot.selectedTurret.barrageCooldown.toFixed(0)}s`
                        : 'RDY'}
                    </span>
                  )}
                </div>
              )}

              {/* Scrollable Upgrade List */}
              <div className="mt-1.5 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-1">
                {ARCHER_TURRET_UPGRADE_ORDER.map((upgradeId) => {
                  const cfg = ARCHER_TURRET_UPGRADES[upgradeId];
                  const selected = snapshot.selectedTurret!;
                  const isOwned = selected.upgrades.includes(upgradeId);
                  const exclusiveId =
                    'exclusiveWith' in cfg ? cfg.exclusiveWith : undefined;
                  const blockedByExclusive =
                    !isOwned &&
                    exclusiveId !== undefined &&
                    selected.upgrades.includes(exclusiveId);
                  const canAfford = snapshot.energy + 1e-6 >= cfg.energyCost;
                  const canBuy =
                    snapshot.phase === 'BATTLE' &&
                    !isOwned &&
                    !blockedByExclusive &&
                    canAfford;

                  return (
                    <div
                      key={upgradeId}
                      className={`rounded-lg border px-2 py-1.5 flex items-center gap-2 ${
                        isOwned
                          ? 'bg-emerald-950/35 border-emerald-500/40'
                          : blockedByExclusive
                            ? 'bg-slate-900/60 border-slate-800/80 opacity-65'
                            : 'bg-[#171d2a]/90 border-slate-700/75'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-md bg-slate-900/90 border border-slate-700/70 flex items-center justify-center shrink-0">
                        {TURRET_UPGRADE_ICONS[upgradeId]}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-slate-100 leading-tight truncate">
                          {cfg.name}
                        </div>
                        <div className="text-[9.5px] leading-tight text-slate-400 truncate">
                          {blockedByExclusive && exclusiveId
                            ? `Locked · ${ARCHER_TURRET_UPGRADES[exclusiveId].name} active`
                            : cfg.shortDesc}
                        </div>
                      </div>

                      {isOwned ? (
                        <span className="shrink-0 rounded-md px-1.5 py-1 text-[9.5px] font-bold tracking-wide text-emerald-300 bg-emerald-900/45 border border-emerald-500/40">
                          UPGRADED
                        </span>
                      ) : blockedByExclusive ? (
                        <span className="shrink-0 rounded-md px-1.5 py-1 text-[9.5px] font-semibold text-slate-400 bg-slate-800/80 border border-slate-700/70">
                          LOCKED
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onPurchaseTurretUpgrade(selected.uid, upgradeId)}
                          className={`touch-manipulation shrink-0 min-h-[32px] min-w-[54px] px-2 rounded-md border flex items-center justify-center gap-1 font-mono-num text-[10.5px] font-bold transition-colors ${
                            canBuy
                              ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 hover:bg-amber-500/35 active:scale-95 cursor-pointer'
                              : 'bg-slate-800/70 border-slate-700/80 text-slate-400 cursor-not-allowed'
                          }`}
                          aria-label={`Purchase ${cfg.name} for ${cfg.energyCost} Energy`}
                        >
                          <Zap
                            className={`w-2.5 h-2.5 ${
                              canAfford ? 'text-amber-300' : 'text-rose-400'
                            }`}
                          />
                          <span className={canAfford ? '' : 'text-rose-300'}>
                            {cfg.energyCost}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM RESPONSIVE COMMAND DOCK */}
      <footer ref={footerRef} className="pointer-events-auto w-full flex flex-col">
        {/* Placement Mode Guidance & Cancel Bar */}
        {isPlacingTurret && (
          <div className="mx-auto mb-1.5 px-2 w-full max-w-2xl">
            <div
              className={`rounded-xl border px-3 py-1.5 backdrop-blur-md shadow-xl flex items-center justify-between gap-2 ${
                placementValid
                  ? 'bg-[#0c1a18]/94 border-emerald-400/60'
                  : 'bg-[#1d1116]/94 border-rose-400/60'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <TurretEmblem className="w-6 h-6 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-100 truncate">
                    Place Archer Turret
                  </div>
                  <div
                    className={`text-[10.5px] font-medium truncate ${
                      placementValid ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {placementValid
                      ? `Click or tap green zone to build (${turretCfg.energyCost} Energy)`
                      : placementReason ?? 'Move into valid player zone'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!placementValid}
                  onClick={onConfirmPlacement}
                  className={`touch-manipulation min-h-[38px] px-3 rounded-lg text-xs font-bold border transition-colors ${
                    placementValid
                      ? 'bg-emerald-600/90 hover:bg-emerald-500 border-emerald-300/70 text-white cursor-pointer'
                      : 'bg-slate-800/70 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Place
                </button>
                <button
                  type="button"
                  onClick={onCancelPlacement}
                  className="touch-manipulation min-h-[38px] px-2.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-slate-800 border border-slate-600/80 text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Compact Tactical Minimap on narrower viewports */}
        {showMinimap && (
          <div className="mx-auto w-full max-w-3xl px-2 pb-1 flex items-center gap-1.5">
            <div
              ref={minimapRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                handleMinimapPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.buttons > 0) handleMinimapPointer(e.clientX);
              }}
              className="relative flex-1 h-5 rounded-md bg-[#0f141e]/88 border border-slate-700/80 backdrop-blur-sm overflow-hidden cursor-ew-resize touch-none"
              aria-label="Battlefield minimap"
            >
              <div
                className="absolute top-0.5 bottom-0.5 w-1.5 -translate-x-1/2 rounded-sm bg-sky-400"
                style={{
                  left: `${(gameStateRef.current.playerFortress.x / Math.max(1, gameStateRef.current.worldWidth)) * 100}%`,
                }}
              />
              <div
                className="absolute top-0.5 bottom-0.5 w-1.5 -translate-x-1/2 rounded-sm bg-rose-500"
                style={{
                  left: `${(gameStateRef.current.enemyFortress.x / Math.max(1, gameStateRef.current.worldWidth)) * 100}%`,
                }}
              />
              {gameStateRef.current.playerTurrets
                .filter((t) => !t.isDestroyed && t.hp > 0)
                .map((t) => (
                  <span
                    key={`turret-${t.uid}`}
                    className="absolute top-1 -translate-x-1/2 w-1.5 h-2 rounded-[1px] bg-amber-300 border border-slate-900"
                    style={{
                      left: `${(t.x / gameStateRef.current.worldWidth) * 100}%`,
                    }}
                  />
                ))}
              {gameStateRef.current.units
                .filter((u) => u.animState !== 'dying')
                .map((u) => (
                  <span
                    key={u.uid}
                    className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${
                      u.faction === 'player' ? 'bg-sky-300' : 'bg-rose-400'
                    }`}
                    style={{
                      left: `${(u.x / gameStateRef.current.worldWidth) * 100}%`,
                    }}
                  />
                ))}
              <div
                className="absolute top-0 bottom-0 border border-amber-300/90 bg-amber-300/10 pointer-events-none"
                style={{
                  left: `${(metrics.cameraX / gameStateRef.current.worldWidth) * 100}%`,
                  width: `${(metrics.viewWorldWidth / gameStateRef.current.worldWidth) * 100}%`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={onToggleAutoCamera}
              className={`touch-manipulation px-2 h-5 rounded-md text-[10px] font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                autoCamera
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-slate-900/85 border-slate-700 text-slate-300'
              }`}
            >
              {autoCamera ? 'Auto Cam' : 'Free Pan'}
            </button>
          </div>
        )}

        {/* Responsive Troop Deployment & Separate Construction Dock */}
        <div
          className={`w-full bg-[#10141e]/95 backdrop-blur-md border-t border-amber-500/25 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] ${
            isShortLandscape
              ? 'pt-1 pb-[max(0.375rem,env(safe-area-inset-bottom))]'
              : 'pt-1.5 sm:pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]'
          }`}
        >
          <div
            className={`mx-auto w-full max-w-6xl flex flex-col sm:flex-row sm:items-stretch ${
              isShortLandscape ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2'
            }`}
          >
            {/* Mobile Compact Construction Strip (< sm) */}
            <div className="sm:hidden flex items-center justify-between gap-2 pb-1 border-b border-slate-800/80">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90 leading-none">
                  Construction
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                  Active {snapshot.activeTurretCount}/{turretCfg.maxActive} · {turretCfg.attackRange} Rng
                </div>
              </div>

              <button
                type="button"
                disabled={turretDisabled && !isPlacingTurret}
                onClick={() =>
                  isPlacingTurret ? onCancelPlacement() : onSelectConstruction('archer_turret')
                }
                aria-label={`Construct Archer Turret, ${turretCfg.energyCost} Command Energy`}
                className={`touch-manipulation relative overflow-hidden min-h-[44px] px-2.5 py-1 rounded-lg border flex items-center gap-2 shrink-0 select-none transition-colors ${turretShakeClass} ${turretPopClass} ${
                  isPlacingTurret
                    ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100 cursor-pointer'
                    : turretDisabled
                      ? 'bg-[#131823] border-slate-800 opacity-60 cursor-not-allowed'
                      : 'bg-[#1c2436] hover:bg-[#253048] border-sky-400/55 cursor-pointer'
                }`}
              >
                {turretOnCooldown && !isPlacingTurret && (
                  <div
                    className="absolute inset-0 origin-bottom bg-slate-950/75 pointer-events-none"
                    style={{ transform: `scaleY(${turretCdRatio})` }}
                  />
                )}
                <TurretEmblem className="relative z-10 w-6 h-6 shrink-0" />
                <div className="relative z-10 text-left">
                  <div className="text-[11px] font-bold text-slate-100 leading-tight">
                    {isPlacingTurret ? 'Placing...' : turretCfg.name}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-num leading-none mt-0.5">
                    {turretOnCooldown ? (
                      <span className="text-amber-200 font-bold">{turretCooldownText}</span>
                    ) : turretAtCap ? (
                      <span className="text-sky-300 font-bold">
                        MAX {snapshot.activeTurretCount}/{turretCfg.maxActive}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-0.5 font-bold ${
                          turretLackEnergy ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        <Zap className="w-2.5 h-2.5" />
                        {turretCfg.energyCost}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </div>

            {/* Responsive Auto-Fit Troop Deployment Dock with Page I / II / III Switcher (Zero Horizontal Scroll) */}
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1.5">
                <div
                  role="tablist"
                  aria-label="Troop roster page"
                  className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#0b0e16] border border-amber-500/25 flex-1 sm:flex-initial sm:min-w-[440px] lg:min-w-[660px]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={troopPage === 1}
                    title="Page I · Vanguard (12)"
                    onClick={() => onChangeTroopPage(1)}
                    className={`touch-manipulation px-1.5 sm:px-2 py-0.5 min-h-[26px] sm:min-h-[28px] rounded-md text-[10.5px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      troopPage === 1
                        ? 'bg-gradient-to-r from-amber-500/90 to-amber-400/90 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-300 hover:text-amber-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="sm:hidden">Page I (12)</span>
                    <span className="hidden sm:inline">Page I · Vanguard (12)</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={troopPage === 2}
                    title={`Page II · Specialists & Magic (${PAGE_2_TROOP_ORDER.length})`}
                    onClick={() => onChangeTroopPage(2)}
                    className={`touch-manipulation px-1.5 sm:px-2 py-0.5 min-h-[26px] sm:min-h-[28px] rounded-md text-[10.5px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      troopPage === 2
                        ? 'bg-gradient-to-r from-amber-500/90 to-amber-400/90 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-300 hover:text-amber-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="sm:hidden">Page II ({PAGE_2_TROOP_ORDER.length})</span>
                    <span className="hidden sm:inline lg:hidden">Page II · Magic ({PAGE_2_TROOP_ORDER.length})</span>
                    <span className="hidden lg:inline">Page II · Specialists &amp; Magic ({PAGE_2_TROOP_ORDER.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={troopPage === 3}
                    title={`Page III · Albion Weapon Specialists (${PAGE_3_TROOP_ORDER.length})`}
                    onClick={() => onChangeTroopPage(3)}
                    className={`touch-manipulation px-1.5 sm:px-2 py-0.5 min-h-[26px] sm:min-h-[28px] rounded-md text-[10.5px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      troopPage === 3
                        ? 'bg-gradient-to-r from-amber-500/90 to-amber-400/90 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-300 hover:text-amber-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="sm:hidden">Page III ({PAGE_3_TROOP_ORDER.length})</span>
                    <span className="hidden sm:inline lg:hidden">Page III · Albion ({PAGE_3_TROOP_ORDER.length})</span>
                    <span className="hidden lg:inline">Page III · Albion Weapon Specialists ({PAGE_3_TROOP_ORDER.length})</span>
                  </button>
                </div>

                <span className="hidden lg:inline font-mono-num text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                  {troopPage === 1
                    ? '[Tab] Switch Page · Keys 1–='
                    : troopPage === 2
                      ? '[Tab] Switch Page · Keys 1–='
                      : `[Tab] Switch Page · Keys 1–${PAGE_3_TROOP_ORDER.length}`}
                </span>
              </div>

              <div
                ref={gridContainerRef}
                className="min-w-0 grid gap-1 sm:gap-1.5 w-full"
                style={{
                  gridTemplateColumns: `repeat(${effectiveGridCols}, minmax(0, 1fr))`,
                }}
              >
                {activePageOrder.map((troopId, idx) => {
                  const def = PLAYER_TROOPS[troopId];
                  const effectiveCost = getEffectiveTroopDeployCost(gameStateRef.current, troopId);
                  const isDiscounted = effectiveCost < def.energyCost;
                  const keyHint =
                    idx === 9 ? '0' : idx === 10 ? '-' : idx === 11 ? '=' : String(idx + 1);
                  const cd = snapshot.cooldowns[troopId];
                  const effectiveCooldown = getEffectiveTroopCooldown(gameStateRef.current, troopId);
                  const cdRatio = Math.max(0, Math.min(1, cd / effectiveCooldown));

                const deployCheck = canDeployPlayerTroop(
                  {
                    ...gameStateRef.current,
                    energy: snapshot.energy,
                    maxEnergy: snapshot.maxEnergy,
                    deployedCounts: snapshot.deployedCounts,
                    cooldowns: snapshot.cooldowns,
                    phase: snapshot.phase,
                  },
                  troopId
                );

                const lackEnergy = snapshot.energy + 1e-6 < effectiveCost;
                const onCooldown = cd > 0.001;
                const cooldownText = `${Math.max(0.1, cd).toFixed(1)}s`;
                const canDeploy = deployCheck.ok;

                const feedback = snapshot.lastDeployFeedback;
                const isRecentFeedback =
                  feedback && feedback.troopId === troopId && now - feedback.timestamp < 300;
                const shakeClass = isRecentFeedback && !feedback.ok ? 'animate-card-shake' : '';
                const popClass = isRecentFeedback && feedback.ok ? 'animate-deploy-pop' : '';

                const compactName = MOBILE_SHORT_NAMES[troopId];

                let cardSurfaceClass =
                  'bg-[#1c2436] hover:bg-[#253048] border-amber-400/55 shadow-sm shadow-black/40';
                if (onCooldown) {
                  cardSurfaceClass = 'bg-[#131823] border-slate-700/80 opacity-85';
                } else if (lackEnergy) {
                  cardSurfaceClass = 'bg-[#11151f] border-slate-800/80 opacity-45 saturate-50';
                }

                return (
                  <button
                    key={troopId}
                    type="button"
                    onClick={() => onDeployTroop(troopId)}
                    title={`${def.name} (${effectiveCost} Energy, ${effectiveCooldown}s CD) — ${def.role}${
                      def.specialAbilityName && def.specialAttackChargeMax
                        ? ` | ${def.specialAbilityName}: ${def.specialAttackChargeMax} hits`
                        : ''
                    }`}
                    aria-label={`Deploy ${def.name}, ${effectiveCost} Command Energy${
                      onCooldown ? `, cooldown ${cooldownText}` : lackEnergy ? ', insufficient energy' : ''
                    }`}
                    className={`touch-manipulation relative overflow-hidden rounded-lg sm:rounded-xl border flex flex-col items-center justify-between gap-0.5 text-center transition-[transform,opacity,background-color,border-color] duration-100 select-none cursor-pointer w-full min-w-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isShortLandscape
                        ? 'min-h-[44px] px-0.5 py-0.5'
                        : isCompactPortrait
                          ? 'min-h-[54px] px-1 py-1'
                          : 'min-h-[54px] sm:min-h-[68px] px-1 py-1 sm:px-1.5 sm:py-1.5'
                    } active:scale-[0.95] ${shakeClass} ${popClass} ${cardSurfaceClass}`}
                  >
                    {/* Cooldown wipe curtain (GPU scaleY from bottom) */}
                    {onCooldown && (
                      <div
                        className="absolute inset-0 origin-bottom bg-slate-950/75 pointer-events-none"
                        style={{ transform: `scaleY(${cdRatio})` }}
                      />
                    )}

                    {/* Desktop keyboard shortcut */}
                    <span className="hidden lg:block absolute top-1 left-1.5 font-mono-num text-[10px] text-slate-500 leading-none">
                      {keyHint}
                    </span>

                    {/* Icon + Cooldown Countdown */}
                    <div className="relative z-10 flex items-center justify-center w-full">
                      <TroopEmblem
                        troopId={troopId}
                        className={`${
                          isShortLandscape ? 'w-5 h-5' : 'w-6 h-6 sm:w-8 sm:h-8 lg:w-9 lg:h-9'
                        } shrink-0`}
                      />
                      {onCooldown && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-slate-950/70 font-mono-num text-[11px] sm:text-xs font-extrabold text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                        >
                          {cooldownText}
                        </span>
                      )}
                    </div>

                    {/* Troop Name */}
                    <span className="relative z-10 text-[9.5px] min-[380px]:text-[10px] sm:text-[11px] font-semibold text-slate-100 leading-tight truncate max-w-full">
                      {compactName ? (
                        <>
                          <span className="sm:hidden">{compactName}</span>
                          <span className="hidden sm:inline">{def.name}</span>
                        </>
                      ) : (
                        def.name
                      )}
                    </span>

                    {/* Command Energy Cost / Unavailable State */}
                    <div className="relative z-10 flex items-center justify-center gap-0.5 text-[10px] sm:text-[11px] font-mono-num leading-none whitespace-nowrap">
                      <Zap
                        className={`w-2.5 h-2.5 shrink-0 ${
                          lackEnergy && !onCooldown
                            ? 'text-rose-400'
                            : isDiscounted
                              ? 'text-emerald-300'
                              : canDeploy
                                ? 'text-amber-300'
                                : 'text-slate-400'
                        }`}
                      />
                      <span
                        className={
                          lackEnergy && !onCooldown
                            ? 'text-rose-400 font-bold'
                            : isDiscounted
                              ? 'text-emerald-300 font-bold'
                              : canDeploy
                                ? 'text-amber-300 font-bold'
                                : 'text-slate-300 font-semibold'
                        }
                      >
                        {effectiveCost}
                      </span>
                    </div>
                  </button>
                );
                })}
              </div>
            </div>

            {/* Separate Desktop / Tablet Construction Section (sm+) */}
            <div className="hidden sm:flex items-stretch gap-2 shrink-0 pl-2 border-l border-amber-500/25">
              <div className="flex flex-col justify-between items-center">
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300/85 leading-none mb-0.5">
                  Construction
                </span>
                <button
                  type="button"
                  disabled={turretDisabled && !isPlacingTurret}
                  onClick={() =>
                    isPlacingTurret ? onCancelPlacement() : onSelectConstruction('archer_turret')
                  }
                  title={`${turretCfg.name} (${turretCfg.energyCost} Energy, ${turretCfg.cooldown}s CD, Max ${turretCfg.maxActive}) — ${turretCfg.description}`}
                  aria-label={`Construct ${turretCfg.name}, ${turretCfg.energyCost} Command Energy`}
                  className={`touch-manipulation relative overflow-hidden rounded-xl border flex flex-col items-center justify-between gap-0.5 text-center transition-[transform,opacity,background-color,border-color] duration-100 select-none w-[82px] lg:w-[90px] focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isShortLandscape ? 'min-h-[44px] px-1 py-0.5' : 'flex-1 min-h-[64px] px-1.5 py-1'
                  } ${turretShakeClass} ${turretPopClass} ${
                    isPlacingTurret
                      ? 'bg-emerald-900/70 border-emerald-400 shadow-sm shadow-emerald-500/25 cursor-pointer'
                      : turretDisabled
                        ? turretOnCooldown
                          ? 'bg-[#131823] border-slate-700/80 opacity-85 cursor-not-allowed'
                          : 'bg-[#11151f] border-slate-800/80 opacity-50 saturate-50 cursor-not-allowed'
                        : 'bg-[#1c2436] hover:bg-[#253048] border-sky-400/55 shadow-sm shadow-black/40 cursor-pointer active:scale-[0.96]'
                  }`}
                >
                  {turretOnCooldown && !isPlacingTurret && (
                    <div
                      className="absolute inset-0 origin-bottom bg-slate-950/75 pointer-events-none"
                      style={{ transform: `scaleY(${turretCdRatio})` }}
                    />
                  )}

                  <span
                    className={`absolute top-1 right-1 font-mono-num text-[9px] font-bold leading-none ${
                      turretAtCap ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    {snapshot.activeTurretCount}/{turretCfg.maxActive}
                  </span>

                  <div className="relative z-10 flex items-center justify-center w-full">
                    <TurretEmblem
                      className={`${isShortLandscape ? 'w-5 h-5' : 'w-7 h-7 lg:w-8 lg:h-8'} shrink-0`}
                    />
                    {turretOnCooldown && !isPlacingTurret && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-slate-950/75 font-mono-num text-xs font-extrabold text-amber-200"
                      >
                        {turretCooldownText}
                      </span>
                    )}
                  </div>

                  <span className="relative z-10 text-[10px] sm:text-[10.5px] font-semibold text-slate-100 leading-tight truncate max-w-full">
                    {isPlacingTurret ? 'Placing...' : turretCfg.name}
                  </span>

                  <div className="relative z-10 flex items-center justify-center gap-0.5 text-[10px] font-mono-num leading-none whitespace-nowrap">
                    {turretAtCap && !turretOnCooldown ? (
                      <span className="text-amber-300 font-bold">MAX 2/2</span>
                    ) : (
                      <>
                        <Zap
                          className={`w-2.5 h-2.5 shrink-0 ${
                            turretLackEnergy && !turretOnCooldown
                              ? 'text-rose-400'
                              : !turretDisabled
                                ? 'text-amber-300'
                                : 'text-slate-400'
                          }`}
                        />
                        <span
                          className={
                            turretLackEnergy && !turretOnCooldown
                              ? 'text-rose-400 font-bold'
                              : !turretDisabled
                                ? 'text-amber-300 font-bold'
                                : 'text-slate-300 font-semibold'
                          }
                        >
                          {turretCfg.energyCost}
                        </span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
