/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BattleHud,
  HudBossSummary,
  HudSelectedTurret,
  HudSelectedUnit,
  HudSnapshot,
} from './components/BattleHud';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { GameOverlays } from './components/GameOverlays';
import { HowToPlayModal } from './components/HowToPlayModal';
import type { MenuView } from './components/MainMenuScreen';
import { SynergyGuideModal } from './components/SynergyGuideModal';
import { AudioSettings, MusicIntensityStage, MusicState, soundEngine } from './game/audio';
import {
  ARCHER_TURRET_CONFIG,
  PAGE_1_TROOP_ORDER,
  PAGE_2_TROOP_ORDER,
  PAGE_3_TROOP_ORDER,
  PLAYER_TROOPS,
} from './game/config';
import { getEnemyRankForLevel } from './game/factions';
import {
  activateTurretOvercharge,
  buildBattleOutcomeSummary,
  canStartTurretConstruction,
  constructPlayerTurret,
  createInitialGameState,
  deployPlayerTroop,
  getActivePlayerTurretCount,
  getTurretConstructionBounds,
  purchaseTurretUpgrade,
  updateGameState,
  validateTurretPlacement,
} from './game/engine';
import {
  consumePendingTradeNetworkTier,
  grantStageVictoryRewards,
  isLevelUnlocked,
  loadProgress,
  setCurrentLevel,
} from './game/progress';
import {
  computeViewportMetrics,
  getSuggestedFrontlineCameraX,
  HudInsets,
  renderBattlefield,
  TurretPlacementPreview,
  ViewportMetrics,
} from './game/renderer';
import { getLevelByNumber, getStageById, TOTAL_LEVELS } from './game/stages';
import { SYNERGY_BALANCE } from './game/synergies';
import { getRankForLevel } from './game/troopProgression';
import {
  preloadPriorityTroopSprites,
  preloadTroopSprites,
} from './game/troopSpriteSystem';
import {
  ArcherTurretUpgradeId,
  BattleOutcomeSummary,
  BattleRewardOutcome,
  BattleStats,
  ConstructionStructureId,
  GamePhase,
  GameState,
  PlayerProgress,
  TroopId,
} from './game/types';


const EMPTY_SYNERGY_NOTIFICATIONS: GameState['synergyNotifications'] = [];

function buildSnapshot(state: GameState, progress: PlayerProgress): HudSnapshot {
  const stage = getStageById(state.stageId);
  let playerUnitCount = 0;
  let enemyUnitCount = 0;
  let bossSummary: HudBossSummary | null = null;
  let selectedUnit: HudSelectedUnit | null = null;

  for (const u of state.units) {
    if (u.animState === 'dying') continue;
    if (u.faction === 'player') {
      playerUnitCount++;
      if (state.selectedUnitUid !== null && u.uid === state.selectedUnitUid && u.hp > 0) {
        const troopDef = PLAYER_TROOPS[u.defId];
        selectedUnit = {
          uid: u.uid,
          defId: u.defId,
          name: u.name,
          role: u.isTemporarySummon ? 'Necromancer Summon' : troopDef.role,
          barracksLevel: u.barracksLevel,
          rank: getRankForLevel(u.barracksLevel),
          damage: u.damage,
          attackSpeed: u.attackSpeed,
          healAmount: u.healAmount,
          attackRange: u.attackRange,
          hp: u.hp,
          maxHp: u.maxHp,
          specialAbilityName: u.isTemporarySummon ? undefined : troopDef.specialAbilityName,
          specialChargeCount: u.isTemporarySummon ? 0 : u.specialAttackChargeCount,
          specialChargeMax: u.isTemporarySummon ? 0 : u.specialAttackChargeMax,
          specialCooldown: u.isTemporarySummon ? 0 : u.abilityCooldown,
          specialCooldownRemaining: u.isTemporarySummon ? 0 : u.abilityTimer,
          isTemporarySummon: Boolean(u.isTemporarySummon),
        };
      }
    } else {
      enemyUnitCount++;
      if (u.isBoss) {
        bossSummary = {
          bossId: u.bossId ?? null,
          name: u.name,
          hp: u.hp,
          maxHp: u.maxHp,
          shieldHp: u.shieldHp,
          maxShieldHp: u.maxShieldHp,
          phase: u.bossPhase,
          telegraphLabel: u.bossTelegraphLabel,
          overheat: u.overheatTimer > 0,
          landed: u.isLanded,
          isFlyingBoss: u.bossId === 'boss_storm_wyrm',
        };
      }
    }
  }

  if (state.selectedUnitUid !== null && !selectedUnit) {
    state.selectedUnitUid = null;
  }

  let selectedTurret: HudSelectedTurret | null = null;
  if (state.selectedTurretUid !== null) {
    const t = state.playerTurrets.find(
      (turret) => turret.uid === state.selectedTurretUid && !turret.isDestroyed && turret.hp > 0
    );
    if (t) {
      selectedTurret = {
        uid: t.uid,
        name: t.name,
        hp: t.hp,
        maxHp: t.maxHp,
        damage: t.damage,
        fireInterval: t.fireInterval,
        attackRange: t.attackRange,
        upgrades: [...t.upgrades],
        elementalType: t.elementalType,
        overchargeTimer: t.overchargeTimer,
        overchargeCooldown: t.overchargeCooldown,
        barrageCooldown: t.barrageCooldown,
      };
    } else {
      state.selectedTurretUid = null;
    }
  }

  const enemyRankTier = getEnemyRankForLevel(stage.stageNumber);

  return {
    phase: state.phase,
    levelNumber: stage.stageNumber,
    levelName: stage.name,
    totalWaves: stage.waves.length,
    reinforcementActive: state.waveRuntime.reinforcementActive,
    reinforcementCycle: state.waveRuntime.reinforcementCycle,
    enemyRank: enemyRankTier.rank,
    enemyRankLabel: enemyRankTier.label,
    energy: state.energy,
    maxEnergy: state.maxEnergy,
    energyRegenRate: Number(
      (state.energyRegenRate + (state.synergyRuntime?.armyModifiers?.energyRegenBonus ?? 0)).toFixed(2)
    ),
    totalDeployed: state.stats.playerDeployedCount,
    deployedCounts: { ...state.deployedCounts },
    cooldowns: { ...state.cooldowns },
    playerHp: state.playerFortress.hp,
    playerMaxHp: state.playerFortress.maxHp,
    enemyHp: state.enemyFortress.hp,
    enemyMaxHp: state.enemyFortress.maxHp,
    enemyKeepName: state.enemyFortress.name,
    enemyWarded: state.enemyFortress.wardedByBoss,
    elapsedTime: state.stats.elapsedTime,
    waveNumber: state.stats.waveNumber,
    lastDeployFeedback: state.lastDeployFeedback,
    playerUnitCount,
    enemyUnitCount,
    waveBanner: {
      text: state.waveRuntime.bannerText,
      subtext: state.waveRuntime.bannerSubtext,
      visible: state.waveRuntime.bannerTimer > 0 && state.phase === 'BATTLE',
    },
    boss: bossSummary,
    selectedUnit,
    selectedTurret,
    synergies: state.synergyRuntime.items,
    activeSynergyCount: state.synergyRuntime.activeCount,
    synergyTroopCounts: state.synergyRuntime.troopCounts,
    synergyStructureCounts: state.synergyRuntime.structureCounts,
    synergyNotifications:
      state.synergyNotifications.length === 0
        ? EMPTY_SYNERGY_NOTIFICATIONS
        : state.synergyNotifications.map((n) => ({ ...n })),
    activeTurretCount: getActivePlayerTurretCount(state, 'archer_turret'),
    turretCooldown: state.constructionCooldowns?.archer_turret ?? 0,
    lastConstructFeedback: state.lastConstructFeedback,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef<PlayerProgress>(playerProgress);

  const initialStageId = getLevelByNumber(playerProgress.currentLevelNumber).id;
  const [selectedStageId, setSelectedStageId] = useState<string>(initialStageId);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    soundEngine.getSettings()
  );
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [menuView, setMenuView] = useState<MenuView>('home');
  const [autoCamera, setAutoCamera] = useState(true);
  const intensityRef = useRef<{ stage: MusicIntensityStage; changedAtMs: number }>({
    stage: 'A',
    changedAtMs: 0,
  });
  const [synergyGuideOpen, setSynergyGuideOpen] = useState(false);
  const savedTimeScaleRef = useRef<number>(1);
  const [placementMode, setPlacementMode] = useState<ConstructionStructureId | null>(null);
  const [placementStatus, setPlacementStatus] = useState<{ valid: boolean; reason?: string }>({
    valid: true,
  });
  const [troopPage, setTroopPage] = useState<1 | 2 | 3>(1);
  const troopPageRef = useRef<1 | 2 | 3>(1);

  const gameStateRef = useRef<GameState>(
    createInitialGameState(initialStageId, 'MENU', playerProgress)
  );
  const placementModeRef = useRef<ConstructionStructureId | null>(null);
  const placementWorldXRef = useRef<number | null>(null);
  const battleSettledRef = useRef<boolean>(false);
  const cameraXRef = useRef<number>(0);
  const maxCamXRef = useRef<number>(0);
  const autoCameraRef = useRef<boolean>(true);
  const hudInsetsRef = useRef<Required<HudInsets>>({
    topHeight: 82,
    bottomHeight: typeof window !== 'undefined' && window.innerHeight < 520 ? 78 : 132,
  });
  const panDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startCamX: number;
    maxDrag: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startCamX: 0,
    maxDrag: 0,
  });

  const [hudSnapshot, setHudSnapshot] = useState<HudSnapshot>(() =>
    buildSnapshot(gameStateRef.current, playerProgress)
  );
  const [overlayState, setOverlayState] = useState<{
    phase: GamePhase;
    countdownTimer: number;
    stats: BattleStats;
    rewardOutcome: BattleRewardOutcome | null;
    battleOutcome: BattleOutcomeSummary | null;
  }>(() => ({
    phase: gameStateRef.current.phase,
    countdownTimer: gameStateRef.current.countdownTimer,
    stats: { ...gameStateRef.current.stats },
    rewardOutcome: gameStateRef.current.rewardOutcome,
    battleOutcome: gameStateRef.current.battleOutcome,
  }));

  const [viewportMetrics, setViewportMetrics] = useState<ViewportMetrics>(() =>
    computeViewportMetrics(
      typeof window !== 'undefined' ? window.innerWidth : 1280,
      typeof window !== 'undefined' ? window.innerHeight : 720,
      gameStateRef.current.worldWidth,
      gameStateRef.current.groundYRatio,
      0,
      hudInsetsRef.current
    )
  );

  useEffect(() => {
    progressRef.current = playerProgress;
  }, [playerProgress]);

  const clearPlacementMode = useCallback(() => {
    placementModeRef.current = null;
    placementWorldXRef.current = null;
    setPlacementMode(null);
  }, []);

  const syncUiImmediate = useCallback(() => {
    const s = gameStateRef.current;
    if (s.phase !== 'BATTLE' && placementModeRef.current !== null) {
      clearPlacementMode();
    } else if (s.phase === 'BATTLE' && placementModeRef.current !== null && placementWorldXRef.current !== null) {
      const check = validateTurretPlacement(s, placementModeRef.current, placementWorldXRef.current);
      setPlacementStatus({ valid: check.valid, reason: check.reason });
    }
    setHudSnapshot(buildSnapshot(s, progressRef.current));
    setOverlayState({
      phase: s.phase,
      countdownTimer: s.countdownTimer,
      stats: { ...s.stats },
      rewardOutcome: s.rewardOutcome,
      battleOutcome: s.battleOutcome,
    });
  }, [clearPlacementMode]);

  useEffect(() => {
    autoCameraRef.current = autoCamera;
  }, [autoCamera]);

  useEffect(() => {
    return soundEngine.subscribe((next) => {
      setAudioSettings(next);
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    const nextMuted = !soundEngine.isMuted();
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.play('ui_click');
    }
  }, []);

  const handleOpenAudioSettings = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('menu_open');
    setAudioSettingsOpen(true);
  }, []);

  const handleCloseAudioSettings = useCallback(() => {
    soundEngine.play('menu_close');
    setAudioSettingsOpen(false);
  }, []);

  const handleOpenHowToPlay = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('menu_open');
    setHowToPlayOpen(true);
  }, []);

  const handleCloseHowToPlay = useCallback(() => {
    soundEngine.play('menu_close');
    setHowToPlayOpen(false);
  }, []);

  const handleOpenSynergyGuide = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('guide_open');
    setSynergyGuideOpen(true);
  }, []);

  const handleCloseSynergyGuide = useCallback(() => {
    soundEngine.play('guide_close');
    setSynergyGuideOpen(false);
  }, []);

  const handleSelectStage = useCallback(
    (stageId: string) => {
      soundEngine.unlock();
      const stage = getStageById(stageId);
      if (!isLevelUnlocked(progressRef.current, stage.stageNumber)) {
        soundEngine.play('deploy_fail');
        return;
      }

      soundEngine.play('troop_select');
      const nextProgress = setCurrentLevel(progressRef.current, stage.stageNumber);
      progressRef.current = nextProgress;
      setPlayerProgress(nextProgress);

      setSelectedStageId(stage.id);
      battleSettledRef.current = false;
      gameStateRef.current = createInitialGameState(stage.id, 'MENU', nextProgress);
      cameraXRef.current = 0;
      syncUiImmediate();
    },
    [syncUiImmediate]
  );

  const launchLevelBattle = useCallback(
    (stageId: string) => {
      const stage = getStageById(stageId);
      if (!isLevelUnlocked(progressRef.current, stage.stageNumber)) return;

      soundEngine.stopBattleSfx();
      const leveledProgress = setCurrentLevel(progressRef.current, stage.stageNumber);
      // Read pending Trade Network starting energy tier for initial GameState, then consume once per battle launch.
      const { updated: afterTradeConsume } = consumePendingTradeNetworkTier(leveledProgress);

      setSelectedStageId(stage.id);
      battleSettledRef.current = false;
      clearPlacementMode();
      const fresh = createInitialGameState(stage.id, 'COUNTDOWN', leveledProgress);
      progressRef.current = afterTradeConsume;
      setPlayerProgress(afterTradeConsume);
      gameStateRef.current = fresh;
      cameraXRef.current = 0;
      setAutoCamera(true);
      autoCameraRef.current = true;
      const activePageTroops =
        troopPageRef.current === 1
          ? PAGE_1_TROOP_ORDER
          : troopPageRef.current === 2
            ? PAGE_2_TROOP_ORDER
            : PAGE_3_TROOP_ORDER;
      preloadPriorityTroopSprites(activePageTroops);
      soundEngine.play('countdown_tick');
      syncUiImmediate();
    },
    [clearPlacementMode, syncUiImmediate]
  );

  const handleStartBattle = useCallback(() => {
    soundEngine.unlock();
    launchLevelBattle(selectedStageId);
  }, [launchLevelBattle, selectedStageId]);

  const handleRestartBattle = useCallback(() => {
    soundEngine.unlock();
    setHowToPlayOpen(false);
    setAudioSettingsOpen(false);
    setSynergyGuideOpen(false);
    launchLevelBattle(selectedStageId);
  }, [launchLevelBattle, selectedStageId]);

  const handleContinueNextLevel = useCallback(() => {
    soundEngine.unlock();
    const currentStage = getStageById(selectedStageId);
    const nextNum = Math.min(TOTAL_LEVELS, currentStage.stageNumber + 1);
    if (!isLevelUnlocked(progressRef.current, nextNum)) return;
    const nextStage = getLevelByNumber(nextNum);
    launchLevelBattle(nextStage.id);
  }, [launchLevelBattle, selectedStageId]);

  const handleReturnToMenu = useCallback(() => {
    soundEngine.unlock();
    soundEngine.stopBattleSfx();
    soundEngine.play('menu_close');
    setHowToPlayOpen(false);
    setAudioSettingsOpen(false);
    setSynergyGuideOpen(false);
    battleSettledRef.current = false;
    clearPlacementMode();
    const fresh = createInitialGameState(selectedStageId, 'MENU', progressRef.current);
    gameStateRef.current = fresh;
    cameraXRef.current = 0;
    syncUiImmediate();
  }, [clearPlacementMode, selectedStageId, syncUiImmediate]);

  const handleManageArmyAfterBattle = useCallback(
    (selectUnlockedNext: boolean) => {
      soundEngine.unlock();
      soundEngine.stopBattleSfx();
      soundEngine.play('ui_click');
      battleSettledRef.current = false;
      clearPlacementMode();
      let targetStageId = selectedStageId;
      if (selectUnlockedNext) {
        const currentStage = getStageById(selectedStageId);
        const nextNum = Math.min(TOTAL_LEVELS, currentStage.stageNumber + 1);
        if (isLevelUnlocked(progressRef.current, nextNum)) {
          const nextStage = getLevelByNumber(nextNum);
          targetStageId = nextStage.id;
          const nextProgress = setCurrentLevel(progressRef.current, nextNum);
          progressRef.current = nextProgress;
          setPlayerProgress(nextProgress);
          setSelectedStageId(targetStageId);
        }
      }
      const fresh = createInitialGameState(targetStageId, 'MENU', progressRef.current);
      gameStateRef.current = fresh;
      cameraXRef.current = 0;
      syncUiImmediate();
    },
    [clearPlacementMode, selectedStageId, syncUiImmediate]
  );

  const handleTogglePause = useCallback(() => {
    soundEngine.unlock();
    const s = gameStateRef.current;
    if (s.phase === 'BATTLE') {
      clearPlacementMode();
      savedTimeScaleRef.current = s.timeScale > 0 ? s.timeScale : 1;
      s.phase = 'PAUSED';
      soundEngine.play('menu_open');
      syncUiImmediate();
    } else if (s.phase === 'PAUSED') {
      setHowToPlayOpen(false);
      setAudioSettingsOpen(false);
      setSynergyGuideOpen(false);
      s.timeScale = savedTimeScaleRef.current > 0 ? savedTimeScaleRef.current : 1;
      s.phase = 'BATTLE';
      soundEngine.play('menu_close');
      syncUiImmediate();
    }
  }, [clearPlacementMode, syncUiImmediate]);

  const handleChangeTroopPage = useCallback((page: 1 | 2 | 3) => {
    soundEngine.unlock();
    soundEngine.play('ui_click');
    troopPageRef.current = page;
    setTroopPage(page);
    const pageTroops =
      page === 1
        ? PAGE_1_TROOP_ORDER
        : page === 2
          ? PAGE_2_TROOP_ORDER
          : PAGE_3_TROOP_ORDER;
    preloadTroopSprites(pageTroops);
  }, []);

  const handleDeployTroop = useCallback(
    (troopId: TroopId) => {
      soundEngine.unlock();
      const deployed = deployPlayerTroop(
        gameStateRef.current,
        troopId,
        { onSound: (ev) => soundEngine.play(ev) },
        progressRef.current
      );
      if (deployed) {
        setPlayerProgress({ ...progressRef.current });
      }
      syncUiImmediate();
    },
    [syncUiImmediate]
  );

  const handleSelectConstruction = useCallback(
    (structureId: ConstructionStructureId) => {
      soundEngine.unlock();
      const s = gameStateRef.current;
      if (s.phase !== 'BATTLE') return;

      if (placementModeRef.current === structureId) {
        clearPlacementMode();
        soundEngine.play('ui_click');
        syncUiImmediate();
        return;
      }

      const ready = canStartTurretConstruction(s, structureId);
      if (!ready.ok) {
        s.lastConstructFeedback = {
          structureId,
          ok: false,
          reason: ready.reason,
          timestamp: performance.now(),
        };
        soundEngine.play('deploy_fail');
        syncUiImmediate();
        return;
      }

      const { zoneMinX, zoneMaxX } = getTurretConstructionBounds(s);
      const visibleCenter = cameraXRef.current + viewportMetrics.viewWorldWidth * 0.42;
      const defaultX = Math.max(zoneMinX, Math.min(zoneMaxX, visibleCenter));
      // Pick an open non-overlapping default spot nearby if defaultX hits an existing turret
      let candidateX = defaultX;
      const checkDefault = validateTurretPlacement(s, structureId, candidateX);
      if (!checkDefault.valid) {
        for (let x = zoneMinX; x <= zoneMaxX; x += 28) {
          if (validateTurretPlacement(s, structureId, x).valid) {
            candidateX = x;
            break;
          }
        }
      }

      placementModeRef.current = structureId;
      placementWorldXRef.current = candidateX;
      setPlacementMode(structureId);
      const val = validateTurretPlacement(s, structureId, candidateX);
      setPlacementStatus({ valid: val.valid, reason: val.reason });
      soundEngine.play('troop_select');
      syncUiImmediate();
    },
    [clearPlacementMode, syncUiImmediate, viewportMetrics.viewWorldWidth]
  );

  const handleCancelPlacement = useCallback(() => {
    if (placementModeRef.current === null) return;
    clearPlacementMode();
    soundEngine.play('ui_click');
    syncUiImmediate();
  }, [clearPlacementMode, syncUiImmediate]);

  const tryConfirmPlacementAt = useCallback(
    (worldX: number) => {
      const mode = placementModeRef.current;
      if (!mode) return;
      const s = gameStateRef.current;
      if (s.phase !== 'BATTLE') {
        clearPlacementMode();
        syncUiImmediate();
        return;
      }
      const built = constructPlayerTurret(s, mode, worldX, {
        onSound: (ev) => soundEngine.play(ev),
      });
      if (built) {
        clearPlacementMode();
      } else {
        placementWorldXRef.current = worldX;
      }
      syncUiImmediate();
    },
    [clearPlacementMode, syncUiImmediate]
  );

  const handleConfirmPlacement = useCallback(() => {
    soundEngine.unlock();
    if (placementModeRef.current === null || placementWorldXRef.current === null) return;
    tryConfirmPlacementAt(placementWorldXRef.current);
  }, [tryConfirmPlacementAt]);

  const handlePurchaseTurretUpgrade = useCallback(
    (turretUid: number, upgradeId: ArcherTurretUpgradeId) => {
      soundEngine.unlock();
      purchaseTurretUpgrade(gameStateRef.current, turretUid, upgradeId, {
        onSound: (ev) => soundEngine.play(ev),
      });
      syncUiImmediate();
    },
    [syncUiImmediate]
  );

  const handleActivateTurretOvercharge = useCallback(
    (turretUid: number) => {
      soundEngine.unlock();
      activateTurretOvercharge(gameStateRef.current, turretUid, {
        onSound: (ev) => soundEngine.play(ev),
      });
      syncUiImmediate();
    },
    [syncUiImmediate]
  );

  const handleCloseInspector = useCallback(() => {
    soundEngine.play('ui_click');
    gameStateRef.current.selectedUnitUid = null;
    gameStateRef.current.selectedTurretUid = null;
    syncUiImmediate();
  }, [syncUiImmediate]);

  const handleHudLayoutChange = useCallback((insets: Required<HudInsets>) => {
    hudInsetsRef.current = insets;
  }, []);

  const handleScrubMinimap = useCallback((worldX: number) => {
    setAutoCamera(false);
    autoCameraRef.current = false;
    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth : window.innerWidth;
    const h = canvas ? canvas.clientHeight : window.innerHeight;
    const m = computeViewportMetrics(
      w,
      h,
      gameStateRef.current.worldWidth,
      gameStateRef.current.groundYRatio,
      cameraXRef.current,
      hudInsetsRef.current
    );
    const maxCamX = Math.max(0, gameStateRef.current.worldWidth - m.viewWorldWidth);
    cameraXRef.current = Math.max(0, Math.min(maxCamX, worldX - m.viewWorldWidth * 0.5));
  }, []);

  const activeBossId = hudSnapshot.boss?.bossId ?? null;
  const bossActive = hudSnapshot.boss !== null;

  // Android / mobile browser backgrounding & resume lifecycle (prevents duplicate timers/glitches)
  useEffect(() => {
    const onVisibility = () => {
      soundEngine.handleAppVisibilityChange(document.hidden);
    };
    const onPageHide = () => {
      soundEngine.handleAppVisibilityChange(true);
    };
    const onPageShow = () => {
      if (!document.hidden) soundEngine.handleAppVisibilityChange(false);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  useEffect(() => {
    const activeStage = getStageById(selectedStageId);
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    // Meaningful dynamic 3-stage battle intensity with hysteresis (min 6s hold)
    // so music rises naturally with battle momentum instead of flickering per unit.
    let targetIntensity: MusicIntensityStage = intensityRef.current.stage;
    if (overlayState.phase === 'COUNTDOWN' || overlayState.phase === 'MENU') {
      targetIntensity = 'A';
      intensityRef.current = { stage: 'A', changedAtMs: nowMs };
    } else if (overlayState.phase === 'BATTLE' && !bossActive) {
      const totalUnits = hudSnapshot.playerUnitCount + hudSnapshot.enemyUnitCount;
      const playerHpRatio = hudSnapshot.playerMaxHp > 0 ? hudSnapshot.playerHp / hudSnapshot.playerMaxHp : 1;
      const enemyHpRatio = hudSnapshot.enemyMaxHp > 0 ? hudSnapshot.enemyHp / hudSnapshot.enemyMaxHp : 1;
      const waveRatio =
        hudSnapshot.totalWaves > 0 ? hudSnapshot.waveNumber / hudSnapshot.totalWaves : 0;

      const desiredStage: MusicIntensityStage =
        hudSnapshot.reinforcementActive ||
        enemyHpRatio <= 0.42 ||
        playerHpRatio <= 0.45 ||
        totalUnits >= 22 ||
        (waveRatio >= 1 && hudSnapshot.elapsedTime >= 38)
          ? 'C'
          : hudSnapshot.waveNumber >= 2 || totalUnits >= 10 || hudSnapshot.elapsedTime >= 22
            ? 'B'
            : 'A';

      const elapsedSinceChange = nowMs - intensityRef.current.changedAtMs;
      const rank: Record<MusicIntensityStage, number> = { A: 0, B: 1, C: 2 };
      const isEscalation = rank[desiredStage] > rank[intensityRef.current.stage];
      const minHoldMs = isEscalation ? 3500 : 8500;
      if (desiredStage !== intensityRef.current.stage && elapsedSinceChange >= minHoldMs) {
        targetIntensity = desiredStage;
        intensityRef.current = { stage: desiredStage, changedAtMs: nowMs };
      }
    }

    let musicState: MusicState = 'menu';
    switch (overlayState.phase) {
      case 'MENU':
        musicState = menuView === 'vanguard' ? 'vanguard' : 'menu';
        break;
      case 'COUNTDOWN':
        musicState = 'countdown';
        break;
      case 'BATTLE':
        musicState = bossActive ? 'boss' : 'battle';
        break;
      case 'PAUSED':
        musicState = 'paused';
        break;
      case 'VICTORY':
        musicState = 'victory';
        break;
      case 'DEFEAT':
        musicState = 'defeat';
        break;
    }

    soundEngine.setMusicContext({
      state: musicState,
      stageId: selectedStageId,
      stageBossId: activeStage.bossId ?? null,
      activeBossId,
      intensity: targetIntensity,
    });
  }, [
    overlayState.phase,
    bossActive,
    activeBossId,
    selectedStageId,
    menuView,
    hudSnapshot.waveNumber,
    hudSnapshot.totalWaves,
    hudSnapshot.reinforcementActive,
    hudSnapshot.playerUnitCount,
    hudSnapshot.enemyUnitCount,
    hudSnapshot.playerHp,
    hudSnapshot.playerMaxHp,
    hudSnapshot.enemyHp,
    hudSnapshot.enemyMaxHp,
    hudSnapshot.elapsedTime,
  ]);

  // Keyboard shortcuts for desktop play (1-= deploy on active page, Tab switch page, Space/Esc pause, A/D or Arrows pan)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (synergyGuideOpen || audioSettingsOpen || howToPlayOpen) return;
      const s = gameStateRef.current;

      if (e.key === 'Tab' && (s.phase === 'BATTLE' || s.phase === 'COUNTDOWN')) {
        e.preventDefault();
        const nextPage: 1 | 2 | 3 =
          troopPageRef.current === 1 ? 2 : troopPageRef.current === 2 ? 3 : 1;
        handleChangeTroopPage(nextPage);
      } else if (/^[0-9]$/.test(e.key) || e.key === '-' || e.key === '=') {
        const idx =
          e.key === '0' ? 9 : e.key === '-' ? 10 : e.key === '=' ? 11 : Number(e.key) - 1;
        const pageOrder =
          troopPageRef.current === 1
            ? PAGE_1_TROOP_ORDER
            : troopPageRef.current === 2
              ? PAGE_2_TROOP_ORDER
              : PAGE_3_TROOP_ORDER;
        const troopId = pageOrder[idx];
        if (troopId && s.phase === 'BATTLE') {
          handleDeployTroop(troopId);
        }
      } else if (e.key === 'Escape' || e.key === ' ') {
        if (e.key === 'Escape' && placementModeRef.current !== null) {
          e.preventDefault();
          handleCancelPlacement();
        } else if (s.phase === 'BATTLE' || s.phase === 'PAUSED') {
          e.preventDefault();
          handleTogglePause();
        }
      } else if (s.phase !== 'PAUSED' && (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')) {
        setAutoCamera(false);
        autoCameraRef.current = false;
        cameraXRef.current = Math.max(0, cameraXRef.current - 120);
      } else if (s.phase !== 'PAUSED' && (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')) {
        setAutoCamera(false);
        autoCameraRef.current = false;
        cameraXRef.current = Math.min(maxCamXRef.current, cameraXRef.current + 120);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleCancelPlacement,
    handleChangeTroopPage,
    handleDeployTroop,
    handleTogglePause,
    synergyGuideOpen,
    audioSettingsOpen,
    howToPlayOpen,
  ]);

  // Main requestAnimationFrame Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let visualTime = 0;
    let hudSyncAccumulator = 0;
    let prevPhase = gameStateRef.current.phase;

    const frame = (now: number) => {
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const state = gameStateRef.current;
      if (state.phase !== 'PAUSED') {
        visualTime += dt;
      }

      updateGameState(state, dt, {
        onSound: (ev) => soundEngine.play(ev),
        progress: progressRef.current,
      });

      // Settle battle rewards, level unlocking, and outcome summary on Victory & Defeat once per battle
      if ((state.phase === 'VICTORY' || state.phase === 'DEFEAT') && !battleSettledRef.current) {
        battleSettledRef.current = true;
        if (state.phase === 'VICTORY') {
          const ledger = state.synergyRuntime.economyLedger;
          const armyMods = state.synergyRuntime.armyModifiers;
          let royalIronBonus = 0;
          if (armyMods.royalTreasuryTier > 0) {
            if (state.stats.playerUnitsLost <= SYNERGY_BALANCE.royal_treasury.maxFallenForIron) {
              royalIronBonus = armyMods.royalTreasuryBonusIron;
            }
          }
          const { updated, outcome, unlockedNextLevel } = grantStageVictoryRewards(
            progressRef.current,
            state.stageId,
            {
              ironBonus: ledger.highestQuartermasterIron + royalIronBonus,
              arcaneBonus: ledger.highestTreasureArcane,
              tradeNetworkTier: ledger.highestTradeNetworkTier,
            }
          );
          const outcomeSummary = buildBattleOutcomeSummary(state, unlockedNextLevel);
          state.rewardOutcome = outcome;
          state.battleOutcome = outcomeSummary;
          progressRef.current = updated;
          setPlayerProgress(updated);
        } else {
          state.battleOutcome = buildBattleOutcomeSummary(state, null);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth || window.innerWidth;
        const cssH = canvas.clientHeight || window.innerHeight;
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);

        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        // Auto-track active frontline if enabled and not dragging
        const preMetrics = computeViewportMetrics(
          cssW,
          cssH,
          state.worldWidth,
          state.groundYRatio,
          cameraXRef.current,
          hudInsetsRef.current
        );

        if (autoCameraRef.current && !panDragRef.current.active && state.phase === 'BATTLE') {
          const desiredCamX = getSuggestedFrontlineCameraX(state, preMetrics.viewWorldWidth);
          const diff = desiredCamX - cameraXRef.current;
          if (Math.abs(diff) > 0.25) {
            cameraXRef.current += diff * Math.min(1, dt * 2.8);
          }
        }

        const metrics = computeViewportMetrics(
          cssW,
          cssH,
          state.worldWidth,
          state.groundYRatio,
          cameraXRef.current,
          hudInsetsRef.current
        );
        cameraXRef.current = metrics.cameraX;
        maxCamXRef.current = Math.max(0, state.worldWidth - metrics.viewWorldWidth);

        let livePreview: TurretPlacementPreview | null = null;
        if (state.phase !== 'BATTLE' && placementModeRef.current !== null) {
          clearPlacementMode();
        } else if (state.phase === 'BATTLE' && placementModeRef.current !== null) {
          const previewX =
            placementWorldXRef.current ??
            Math.max(
              ARCHER_TURRET_CONFIG.zoneMinX,
              Math.min(
                ARCHER_TURRET_CONFIG.zoneMaxX,
                metrics.cameraX + metrics.viewWorldWidth * 0.42
              )
            );
          placementWorldXRef.current = previewX;
          const validation = validateTurretPlacement(state, placementModeRef.current, previewX);
          livePreview = {
            structureId: placementModeRef.current,
            worldX: validation.worldX,
            valid: validation.valid,
            zoneMinX: validation.zoneMinX,
            zoneMaxX: validation.zoneMaxX,
            reason: validation.reason,
          };
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          renderBattlefield(ctx, state, metrics, visualTime, livePreview);
          ctx.restore();
        }

        // Sync React HUD at ~25Hz when active, or immediately on phase transition (skip redundant churn while paused)
        if (state.phase !== 'PAUSED') {
          hudSyncAccumulator += dt;
        }
        const phaseChanged = state.phase !== prevPhase;
        if (phaseChanged || (state.phase !== 'PAUSED' && hudSyncAccumulator >= 0.04)) {
          hudSyncAccumulator = 0;
          prevPhase = state.phase;
          setViewportMetrics(metrics);
          if (livePreview) {
            setPlacementStatus({ valid: livePreview.valid, reason: livePreview.reason });
          }
          setHudSnapshot(buildSnapshot(state, progressRef.current));
          setOverlayState({
            phase: state.phase,
            countdownTimer: state.countdownTimer,
            stats: { ...state.stats },
            rewardOutcome: state.rewardOutcome,
            battleOutcome: state.battleOutcome,
          });
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [clearPlacementMode]);

  const resolveCanvasWorldCoords = (clientX: number, clientY: number) => {
    const s = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    const m = computeViewportMetrics(
      rect.width || window.innerWidth,
      rect.height || window.innerHeight,
      s.worldWidth,
      s.groundYRatio,
      cameraXRef.current,
      hudInsetsRef.current
    );
    const worldX = m.cameraX + cssX / Math.max(0.1, m.scale);
    const worldY = cssY / Math.max(0.1, m.scale);
    const worldGroundY = m.groundY / Math.max(0.1, m.scale);
    return { worldX, worldY, worldGroundY };
  };

  // Touch & mouse horizontal camera panning + turret placement preview + tap-to-inspect friendly troops
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    soundEngine.unlock();
    if (e.button === 2 && placementModeRef.current !== null) {
      e.preventDefault();
      handleCancelPlacement();
      return;
    }
    if (placementModeRef.current !== null && e.pointerType !== 'mouse') {
      const coords = resolveCanvasWorldCoords(e.clientX, e.clientY);
      if (coords) {
        placementWorldXRef.current = coords.worldX;
      }
    }
    panDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startCamX: cameraXRef.current,
      maxDrag: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (placementModeRef.current !== null && (!panDragRef.current.active || e.pointerType === 'mouse')) {
      const coords = resolveCanvasWorldCoords(e.clientX, e.clientY);
      if (coords) {
        placementWorldXRef.current = coords.worldX;
      }
    }
    if (!panDragRef.current.active) return;
    const dx = e.clientX - panDragRef.current.startX;
    const dy = e.clientY - panDragRef.current.startY;
    panDragRef.current.maxDrag = Math.max(panDragRef.current.maxDrag, Math.hypot(dx, dy));
    if (Math.abs(dx) > 6 && autoCameraRef.current) {
      setAutoCamera(false);
      autoCameraRef.current = false;
    }
    const worldDelta = dx / Math.max(0.1, viewportMetrics.scale);
    const maxCamX = Math.max(
      0,
      gameStateRef.current.worldWidth - viewportMetrics.viewWorldWidth
    );
    cameraXRef.current = Math.max(
      0,
      Math.min(maxCamX, panDragRef.current.startCamX - worldDelta)
    );
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasTap = panDragRef.current.active && panDragRef.current.maxDrag < 10;
    panDragRef.current.active = false;

    if (!wasTap) return;
    const s = gameStateRef.current;
    if (s.phase !== 'BATTLE' && s.phase !== 'PAUSED') return;

    const coords = resolveCanvasWorldCoords(e.clientX, e.clientY);
    if (!coords) return;
    const { worldX, worldY, worldGroundY } = coords;

    if (placementModeRef.current !== null && s.phase === 'BATTLE') {
      placementWorldXRef.current = worldX;
      tryConfirmPlacementAt(worldX);
      return;
    }

    let bestUnitUid: number | null = null;
    let bestUnitScore = Infinity;

    for (const u of s.units) {
      if (u.faction !== 'player' || u.animState === 'dying' || u.hp <= 0) continue;
      const unitCenterY = worldGroundY + u.laneY + u.yOffset - 24;
      const dx = Math.abs(worldX - u.x);
      const dy = Math.abs(worldY - unitCenterY);
      const hitRadiusX = Math.max(36, u.radius * 1.2 + 20);
      if (dx <= hitRadiusX && dy <= 66) {
        const dist = Math.hypot(dx, dy * 0.7);
        if (dist < bestUnitScore) {
          bestUnitScore = dist;
          bestUnitUid = u.uid;
        }
      }
    }

    let bestTurretUid: number | null = null;
    let bestTurretScore = Infinity;

    for (const t of s.playerTurrets) {
      if (t.isDestroyed || t.hp <= 0) continue;
      const turretCenterY = worldGroundY + t.laneY - 38;
      const dx = Math.abs(worldX - t.x);
      const dy = Math.abs(worldY - turretCenterY);
      if (dx <= 40 && dy <= 58) {
        const dist = Math.hypot(dx, dy * 0.7);
        if (dist < bestTurretScore) {
          bestTurretScore = dist;
          bestTurretUid = t.uid;
        }
      }
    }

    // Select whichever living player entity (turret or troop) was tapped closest
    if (bestTurretUid !== null && bestTurretScore <= bestUnitScore) {
      if (bestTurretUid !== s.selectedTurretUid) {
        soundEngine.play('troop_select');
      }
      s.selectedTurretUid = bestTurretUid;
      s.selectedUnitUid = null;
    } else if (bestUnitUid !== null) {
      if (bestUnitUid !== s.selectedUnitUid) {
        soundEngine.play('troop_select');
      }
      s.selectedUnitUid = bestUnitUid;
      s.selectedTurretUid = null;
    } else {
      s.selectedUnitUid = null;
      s.selectedTurretUid = null;
    }
    syncUiImmediate();
  };

  return (
    <main className="relative w-full h-dvh overflow-hidden bg-[#0d1017] select-none">
      {/* Full-Viewport Battlefield Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onContextMenu={(e) => {
          if (placementModeRef.current !== null) {
            e.preventDefault();
            handleCancelPlacement();
          }
        }}
        className={`block w-full h-full touch-none ${
          placementMode !== null
            ? 'cursor-crosshair'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* In-Game HUD (shown during active battle, countdown, pause, and end states behind modal) */}
      {overlayState.phase !== 'MENU' && (
        <BattleHud
          snapshot={hudSnapshot}
          gameStateRef={gameStateRef}
          metrics={viewportMetrics}
          autoCamera={autoCamera}
          muted={audioSettings.muted}
          modalOpen={synergyGuideOpen || audioSettingsOpen || howToPlayOpen}
          troopPage={troopPage}
          placementMode={placementMode}
          placementValid={placementStatus.valid}
          placementReason={placementStatus.reason}
          onChangeTroopPage={handleChangeTroopPage}
          onDeployTroop={handleDeployTroop}
          onSelectConstruction={handleSelectConstruction}
          onConfirmPlacement={handleConfirmPlacement}
          onCancelPlacement={handleCancelPlacement}
          onPurchaseTurretUpgrade={handlePurchaseTurretUpgrade}
          onActivateTurretOvercharge={handleActivateTurretOvercharge}
          onTogglePause={handleTogglePause}
          onToggleMute={handleToggleMute}
          onOpenAudioSettings={handleOpenAudioSettings}
          onToggleAutoCamera={() => {
            soundEngine.play('ui_click');
            setAutoCamera((prev) => !prev);
          }}
          onScrubMinimap={handleScrubMinimap}
          onCloseInspector={handleCloseInspector}
          onOpenSynergyGuide={handleOpenSynergyGuide}
          onLayoutChange={handleHudLayoutChange}
        />
      )}

      {/* Menu, Countdown, Pause, Victory, Defeat Overlays */}
      <GameOverlays
        phase={overlayState.phase}
        selectedStageId={selectedStageId}
        countdownTimer={overlayState.countdownTimer}
        stats={overlayState.stats}
        rewardOutcome={overlayState.rewardOutcome}
        battleOutcome={overlayState.battleOutcome}
        progress={playerProgress}
        muted={audioSettings.muted}
        onSelectStage={handleSelectStage}
        onStartBattle={handleStartBattle}
        onContinueNextLevel={handleContinueNextLevel}
        onManageArmyAfterBattle={handleManageArmyAfterBattle}
        onResumeBattle={handleTogglePause}
        onRestartBattle={handleRestartBattle}
        onReturnToMenu={handleReturnToMenu}
        onToggleMute={handleToggleMute}
        onOpenAudioSettings={handleOpenAudioSettings}
        onOpenHowToPlay={handleOpenHowToPlay}
        onOpenSynergyGuide={handleOpenSynergyGuide}
        onMenuViewChange={setMenuView}
        isExternalModalOpen={synergyGuideOpen || audioSettingsOpen || howToPlayOpen}
      />

      {/* In-Game How to Play Modal (returns to Pause Menu when closed) */}
      <HowToPlayModal
        open={howToPlayOpen}
        suppressEscape={synergyGuideOpen}
        onClose={handleCloseHowToPlay}
        onOpenSynergyGuide={handleOpenSynergyGuide}
      />

      {/* Complete In-Game Synergy Guide Reference Modal */}
      <SynergyGuideModal
        open={synergyGuideOpen}
        inBattle={overlayState.phase !== 'MENU'}
        synergies={hudSnapshot.synergies}
        troopCounts={hudSnapshot.synergyTroopCounts}
        structureCounts={hudSnapshot.synergyStructureCounts}
        activeCount={hudSnapshot.activeSynergyCount}
        onClose={handleCloseSynergyGuide}
      />

      {/* Audio Mixer & Channel Settings Modal */}
      <AudioSettingsModal
        open={audioSettingsOpen}
        settings={audioSettings}
        onChangeSettings={(partial) => soundEngine.updateSettings(partial)}
        onResetDefaults={() => soundEngine.resetSettings()}
        onClose={handleCloseAudioSettings}
      />
    </main>
  );
}
