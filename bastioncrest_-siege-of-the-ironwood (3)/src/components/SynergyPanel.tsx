import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Info,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { ARCHER_TURRET_CONFIG, PLAYER_TROOPS } from '../game/config';
import {
  EvaluatedSynergyItem,
  SynergyCategory,
  SynergyId,
  SynergyStatusState,
} from '../game/synergies';
import { ConstructionStructureId, SynergyNotificationItem, TroopId } from '../game/types';
import { SynergyIcon } from './SynergyIcon';
import { TroopEmblem, TurretEmblem } from './TroopEmblem';

type SynergyStatusFilter = 'all' | 'active' | 'partial' | 'inactive';
type SynergyCategoryFilter = 'all' | SynergyCategory;

const CATEGORY_LABELS: Record<SynergyCategory, string> = {
  basic: 'Basic Troop',
  economic: 'Economic',
  utility: 'Army Utility',
  special: 'Special Combination',
  page1: 'Page 1 Core',
  page2: 'Page 2 Specialized',
  page3: 'Page 3 Elite',
};

const CATEGORY_SECTION_HEADINGS: Record<SynergyCategory, string> = {
  basic: 'Basic Troop Synergies',
  economic: 'Economic Synergies',
  utility: 'Army Utility Synergies',
  special: 'Special Combination Synergies',
  page1: 'Page 1 Core Synergies',
  page2: 'Page 2 Specialized Synergies',
  page3: 'Page 3 Elite Synergies',
};

const CATEGORY_HEADING_TONES: Record<SynergyCategory, string> = {
  basic: 'text-sky-300',
  economic: 'text-yellow-300',
  utility: 'text-emerald-300',
  special: 'text-amber-300',
  page1: 'text-cyan-300',
  page2: 'text-rose-300',
  page3: 'text-violet-300',
};

const ROMAN_TIERS: Record<0 | 1 | 2 | 3, string> = {
  0: '—',
  1: 'I',
  2: 'II',
  3: 'III',
};

const STATUS_WEIGHT: Record<SynergyStatusState, number> = {
  max: 3,
  active: 2,
  progressing: 1,
  unstarted: 0,
};

function sortByStatus(items: EvaluatedSynergyItem[]): EvaluatedSynergyItem[] {
  return [...items].sort((a, b) => {
    const sw = STATUS_WEIGHT[b.statusState] - STATUS_WEIGHT[a.statusState];
    if (sw !== 0) return sw;
    if (b.activeTier !== a.activeTier) return b.activeTier - a.activeTier;
    if (b.progressRatio !== a.progressRatio) return b.progressRatio - a.progressRatio;
    return 0;
  });
}

function getStatusText(item: EvaluatedSynergyItem): string {
  if (item.isMaxTier) return 'Max Tier III';
  if (item.isActive) return `Active Tier ${ROMAN_TIERS[item.activeTier]}`;
  if (item.statusState === 'progressing') return 'Partial';
  return 'Inactive';
}

function getNextTierTroopRows(
  item: EvaluatedSynergyItem,
  troopCounts: Record<TroopId, number>
): { troopId: TroopId; name: string; current: number; target: number; isPoolContribution?: boolean }[] {
  if (item.isMaxTier) {
    if (item.requirementMode === 'pool' && item.qualifyingTroops.length > 1) {
      return item.troopProgress.map((tp) => ({
        ...tp,
        target: 0,
        isPoolContribution: true,
      }));
    }
    return item.troopProgress;
  }
  const nextTierDef = item.tiers.find((t) => t.tier === item.activeTier + 1);
  if (!nextTierDef) return item.troopProgress;

  if (item.requirementMode === 'pool') {
    const poolTarget =
      nextTierDef.poolThreshold ?? nextTierDef.requirements[0]?.count ?? 1;
    if (item.qualifyingTroops.length > 1) {
      return item.qualifyingTroops.map((tid) => ({
        troopId: tid,
        name: PLAYER_TROOPS[tid].name,
        current: troopCounts[tid] ?? 0,
        target: 0,
        isPoolContribution: true,
      }));
    }
    return item.qualifyingTroops.map((tid) => ({
      troopId: tid,
      name: PLAYER_TROOPS[tid].name,
      current: troopCounts[tid] ?? 0,
      target: poolTarget,
    }));
  }

  return nextTierDef.requirements.map((req) => ({
    troopId: req.troopId,
    name: PLAYER_TROOPS[req.troopId].name,
    current: troopCounts[req.troopId] ?? 0,
    target: req.count,
  }));
}

function getNextTierStructureRows(
  item: EvaluatedSynergyItem,
  structureCounts: Record<ConstructionStructureId, number>
): { structureId: ConstructionStructureId; name: string; current: number; target: number }[] {
  if (item.isMaxTier) {
    return item.structureProgress;
  }
  const nextTierDef = item.tiers.find((t) => t.tier === item.activeTier + 1);
  if (!nextTierDef) return item.structureProgress;
  return (nextTierDef.structureRequirements ?? []).map((sReq) => ({
    structureId: sReq.structureId,
    name: ARCHER_TURRET_CONFIG.name,
    current: structureCounts[sReq.structureId] ?? 0,
    target: sReq.count,
  }));
}

function getHorizontalTileMetrics(
  item: EvaluatedSynergyItem,
  troopCounts: Record<TroopId, number>,
  structureCounts: Record<ConstructionStructureId, number>
): { contributing: number; progressFraction: string } {
  if (item.requirementMode === 'pool') {
    const maxTarget =
      item.tiers[2]?.poolThreshold ??
      item.tiers[2]?.requirements[0]?.count ??
      item.currentPoolCount;
    const progressFraction = item.isMaxTier
      ? `${item.currentPoolCount}/${maxTarget}`
      : item.progressText;
    return {
      contributing: item.currentPoolCount,
      progressFraction,
    };
  }

  const troopContributing = item.qualifyingTroops.reduce(
    (sum, tid) => sum + (troopCounts[tid] ?? 0),
    0
  );
  const structureContributing = (item.qualifyingStructures ?? []).reduce(
    (sum, sid) => sum + (structureCounts[sid] ?? 0),
    0
  );
  const contributing = troopContributing + structureContributing;
  const targetTierDef =
    item.activeTier < 3
      ? item.tiers.find((t) => t.tier === item.activeTier + 1) ?? item.tiers[2]
      : item.tiers[2];
  const troopReqTotal = targetTierDef.requirements.reduce((sum, req) => sum + req.count, 0);
  const structureReqTotal = (targetTierDef.structureRequirements ?? []).reduce(
    (sum, sReq) => sum + sReq.count,
    0
  );
  const reqTotal = troopReqTotal + structureReqTotal;

  return {
    contributing,
    progressFraction: item.isMaxTier
      ? `${contributing}/${reqTotal}`
      : `${item.currentPoolCount}/${reqTotal}`,
  };
}

function useSynergyTransitionEffects(synergies: EvaluatedSynergyItem[]) {
  const prevTiersRef = useRef<Partial<Record<SynergyId, 0 | 1 | 2 | 3>>>({});
  const [upgradedMap, setUpgradedMap] = useState<Partial<Record<SynergyId, number>>>({});
  const [activatedMap, setActivatedMap] = useState<Partial<Record<SynergyId, number>>>({});
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const now = Date.now();
    const prev = prevTiersRef.current;
    const nextUpgraded: Partial<Record<SynergyId, number>> = {};
    const nextActivated: Partial<Record<SynergyId, number>> = {};
    let hasChanges = false;

    for (const s of synergies) {
      const prevTier = prev[s.id];
      if (prevTier !== undefined && s.activeTier > prevTier) {
        hasChanges = true;
        if (prevTier > 0) {
          nextUpgraded[s.id] = now + 4000;
        } else {
          nextActivated[s.id] = now + 3000;
        }
      }
      prev[s.id] = s.activeTier;
    }

    if (hasChanges) {
      setNowMs(now);
      setUpgradedMap((cur) => ({ ...cur, ...nextUpgraded }));
      setActivatedMap((cur) => ({ ...cur, ...nextActivated }));
    }
  }, [synergies]);

  useEffect(() => {
    const activeExpirations = [
      ...Object.values(upgradedMap),
      ...Object.values(activatedMap),
    ].filter((v): v is number => typeof v === 'number' && v > nowMs);
    if (activeExpirations.length === 0) return;

    const earliest = Math.min(...activeExpirations);
    const delay = Math.max(50, earliest - nowMs + 40);
    const timer = window.setTimeout(() => {
      const t = Date.now();
      setNowMs(t);
      setUpgradedMap((cur) => {
        const next: Partial<Record<SynergyId, number>> = {};
        for (const [k, exp] of Object.entries(cur)) {
          if (typeof exp === 'number' && exp > t) next[k as SynergyId] = exp;
        }
        return next;
      });
      setActivatedMap((cur) => {
        const next: Partial<Record<SynergyId, number>> = {};
        for (const [k, exp] of Object.entries(cur)) {
          if (typeof exp === 'number' && exp > t) next[k as SynergyId] = exp;
        }
        return next;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [upgradedMap, activatedMap, nowMs]);

  return { upgradedMap, activatedMap, nowMs };
}

/* -------------------------------------------------------------------------- */
/* Live Synergy Notifications (Activation, Upgrade, Deactivation)             */
/* -------------------------------------------------------------------------- */

interface SynergyNotificationsProps {
  notifications: SynergyNotificationItem[];
  isShortLandscape: boolean;
}

export const SynergyNotificationStrip: React.FC<SynergyNotificationsProps> = React.memo(
  ({ notifications, isShortLandscape }) => {
    if (notifications.length === 0) return null;
    const visible = notifications.slice(-3);

    return (
      <div
        aria-live="polite"
        className={`pointer-events-none flex flex-col items-end gap-1 max-w-[205px] sm:max-w-[300px] ${
          isShortLandscape ? 'mt-0.5' : 'mt-1'
        }`}
      >
        {visible.map((note) => {
          const isDeactivated = note.event === 'deactivated';
          const isUpgraded = note.event === 'upgraded';
          const romanTier = note.tier > 0 ? ROMAN_TIERS[note.tier] : '';

          const headline = isDeactivated
            ? note.tier === 0
              ? `${note.name} Lost`
              : `${note.name} — Tier ${romanTier}`
            : isUpgraded
              ? `${note.name} — Tier ${romanTier} Unlocked`
              : `${note.name} — Tier ${romanTier}`;

          const eventLabel = isDeactivated
            ? note.tier === 0
              ? 'INACTIVE'
              : 'REDUCED'
            : isUpgraded
              ? 'TIER UP'
              : 'ACTIVE';

          const cardTone = isDeactivated
            ? 'border-rose-500/50 bg-[#181219]/94'
            : isUpgraded
              ? 'border-amber-400/65 bg-[#1b1811]/94 shadow-amber-500/15'
              : 'border-emerald-400/55 bg-[#101a1e]/94';

          const labelTone = isDeactivated
            ? 'text-rose-300'
            : isUpgraded
              ? 'text-amber-300'
              : 'text-emerald-300';

          return (
            <div
              key={note.id}
              className={`w-full rounded-lg border ${cardTone} px-2.5 py-1.5 shadow-lg backdrop-blur-sm animate-deploy-pop`}
            >
              <div className="flex items-center gap-2">
                <SynergyIcon
                  synergyId={note.synergyId}
                  statusState={
                    isDeactivated
                      ? note.tier === 0
                        ? 'unstarted'
                        : 'active'
                      : note.tier === 3
                        ? 'max'
                        : 'active'
                  }
                  className="w-6 h-6 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5 text-[11px]">
                    <span className="font-display font-bold text-slate-100 truncate">
                      {headline}
                    </span>
                    <span
                      className={`font-mono-num text-[10px] font-bold shrink-0 inline-flex items-center gap-0.5 ${labelTone}`}
                    >
                      {isUpgraded && <ArrowUp className="w-3 h-3 shrink-0" />}
                      {eventLabel}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">{note.summary}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
SynergyNotificationStrip.displayName = 'SynergyNotificationStrip';

/* -------------------------------------------------------------------------- */
/* Top Horizontal Synergy Strip (Left Zone of Compact Tactical HUD)           */
/* -------------------------------------------------------------------------- */

interface HorizontalSynergyStripProps {
  synergies: EvaluatedSynergyItem[];
  troopCounts: Record<TroopId, number>;
  structureCounts: Record<ConstructionStructureId, number>;
  activeCount: number;
  expanded: boolean;
  selectedSynergyId: SynergyId | null;
  isShortLandscape: boolean;
  onToggleExpanded: () => void;
  onInspectSynergy: (id: SynergyId) => void;
}

export const HorizontalSynergyStrip: React.FC<HorizontalSynergyStripProps> = React.memo(
  ({
    synergies,
    troopCounts,
    structureCounts,
    activeCount,
    expanded,
    selectedSynergyId,
    isShortLandscape,
    onToggleExpanded,
    onInspectSynergy,
  }) => {
    const { upgradedMap, nowMs } = useSynergyTransitionEffects(synergies);

    const visibleItems = useMemo(
      () => sortByStatus(synergies.filter((s) => s.statusState !== 'unstarted')),
      [synergies]
    );

    const activeItems = useMemo(
      () => visibleItems.filter((s) => s.isActive),
      [visibleItems]
    );

    return (
      <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-label={`Synergies (${activeCount} active). Click to ${
            expanded ? 'collapse' : 'expand'
          } detailed synergy panel`}
          title={`${activeCount} Active Synergies — Click to ${
            expanded ? 'collapse' : 'expand'
          } all ${synergies.length}`}
          className={`touch-manipulation shrink-0 flex items-center gap-1 rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            isShortLandscape
              ? 'h-7 px-1.5 text-[10px]'
              : 'h-7 sm:h-8 px-1.5 sm:px-2 text-[10.5px] sm:text-xs'
          } ${
            expanded
              ? 'bg-amber-500/22 border-amber-400 text-amber-200'
              : activeCount > 0
                ? 'bg-[#172033]/95 hover:bg-[#1e2a42] border-amber-500/50 text-amber-200'
                : 'bg-[#141a28]/95 hover:bg-[#1b2336] border-slate-700/80 text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="hidden md:inline font-display font-bold tracking-wide">
            Synergies
          </span>
          <span className="font-mono-num font-bold text-amber-300">{activeCount}</span>
          {expanded ? (
            <ChevronUp className="w-3 h-3 text-slate-300 shrink-0" />
          ) : (
            <ChevronDown className="w-3 h-3 text-slate-300 shrink-0" />
          )}
        </button>

        {/* Mobile (< 640px): Compact single-row strip of ACTIVE synergy icons only */}
        {activeItems.length > 0 && (
          <div
            role="list"
            aria-label="Active army synergies"
            className="flex sm:hidden items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar min-w-0 flex-1 h-7 flex-nowrap"
          >
            {activeItems.map((item) => {
              const isSelected = expanded && selectedSynergyId === item.id;
              const isMax = item.isMaxTier;
              const justUpgraded = (upgradedMap[item.id] ?? 0) > nowMs;
              const { contributing } = getHorizontalTileMetrics(
                item,
                troopCounts,
                structureCounts
              );

              const mobileTileTone = isSelected
                ? 'border-amber-300 bg-[#2e2412] shadow-[0_0_10px_rgba(251,191,36,0.45)]'
                : justUpgraded
                  ? 'border-amber-300 bg-[#2e230f] shadow-[0_0_10px_rgba(251,191,36,0.45)] animate-deploy-pop'
                  : isMax
                    ? 'border-amber-300/90 bg-[#261d0d]/95 shadow-[0_0_8px_rgba(251,191,36,0.38)]'
                    : 'border-amber-400/75 bg-[#1f190f]/95 shadow-[0_0_6px_rgba(245,158,11,0.28)]';

              return (
                <button
                  key={item.id}
                  role="listitem"
                  type="button"
                  onClick={() => onInspectSynergy(item.id)}
                  title={`${item.name} · ${contributing} unit${
                    contributing === 1 ? '' : 's'
                  } · ${getStatusText(item)}`}
                  aria-label={`${item.name}, ${contributing} contributing, ${getStatusText(item)}`}
                  className={`touch-manipulation shrink-0 h-[26px] px-1 flex items-center gap-0.5 rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${mobileTileTone}`}
                >
                  <SynergyIcon
                    synergyId={item.id}
                    statusState={item.statusState}
                    className="w-3.5 h-3.5 shrink-0"
                  />
                  <span className="flex items-center gap-0.5 font-mono-num leading-none whitespace-nowrap">
                    {item.activeTier > 0 && (
                      <span className="text-[8.5px] font-extrabold text-amber-300">
                        {ROMAN_TIERS[item.activeTier]}
                      </span>
                    )}
                    <span className="text-[9px] font-bold text-amber-100">
                      {contributing}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Tablet & Desktop (>= 640px): Existing synergy strip preserved verbatim */}
        {visibleItems.length === 0 ? (
          <button
            type="button"
            onClick={onToggleExpanded}
            className="hidden sm:inline-block touch-manipulation min-w-0 truncate text-left text-[11px] text-slate-400 hover:text-amber-200 transition-colors cursor-pointer px-1"
          >
            Deploy troops for synergies · Inspect {synergies.length}
          </button>
        ) : (
          <div
            role="list"
            aria-label="Active and progressing army synergies"
            className="hidden sm:flex items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar min-w-0 flex-1 py-0.5"
          >
            {visibleItems.map((item) => {
              const isSelected = expanded && selectedSynergyId === item.id;
              const isMax = item.isMaxTier;
              const isLit = item.isActive;
              const justUpgraded = (upgradedMap[item.id] ?? 0) > nowMs;
              const { contributing, progressFraction } = getHorizontalTileMetrics(
                item,
                troopCounts,
                structureCounts
              );

              const tileTone = isSelected
                ? 'border-amber-300 bg-[#252e45] shadow-sm shadow-amber-400/25'
                : justUpgraded
                  ? 'border-amber-300 bg-[#2a210f] shadow-sm shadow-amber-400/30 animate-deploy-pop'
                  : isMax
                    ? 'border-amber-400/80 bg-[#231b0e] shadow-[0_0_8px_rgba(251,191,36,0.22)]'
                    : isLit
                      ? 'border-emerald-400/70 bg-[#112122]'
                      : 'border-sky-400/35 bg-[#121928]/90 hover:border-sky-300/60';

              const textTone = isMax
                ? 'text-amber-300'
                : isLit
                  ? 'text-emerald-300'
                  : 'text-sky-200';

              return (
                <button
                  key={item.id}
                  role="listitem"
                  type="button"
                  onClick={() => onInspectSynergy(item.id)}
                  title={`${item.name} · ${contributing} unit${
                    contributing === 1 ? '' : 's'
                  } contributing · ${getStatusText(item)} (${item.progressText})`}
                  aria-label={`${item.name}, ${contributing} contributing units, ${getStatusText(
                    item
                  )}, progress ${progressFraction}`}
                  className={`touch-manipulation shrink-0 flex items-center gap-1 rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isShortLandscape
                      ? 'h-7 px-1'
                      : 'h-7 sm:h-8 px-1 sm:px-1.5'
                  } ${tileTone}`}
                >
                  <SynergyIcon
                    synergyId={item.id}
                    statusState={item.statusState}
                    className={`${
                      isShortLandscape ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5'
                    } shrink-0`}
                  />
                  <div className="flex items-center gap-0.5 font-mono-num leading-none whitespace-nowrap">
                    {isLit && (
                      <span
                        className={`text-[9px] sm:text-[10px] font-extrabold ${
                          isMax ? 'text-amber-300' : 'text-emerald-300'
                        }`}
                      >
                        {ROMAN_TIERS[item.activeTier]}
                      </span>
                    )}
                    <span
                      className={`text-[9.5px] sm:text-[10.5px] font-bold ${textTone}`}
                    >
                      {progressFraction}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);
HorizontalSynergyStrip.displayName = 'HorizontalSynergyStrip';

/* -------------------------------------------------------------------------- */
/* Detailed Synergy Inspection View                                           */
/* -------------------------------------------------------------------------- */

interface SynergyDetailCardProps {
  item: EvaluatedSynergyItem;
  troopCounts: Record<TroopId, number>;
  structureCounts: Record<ConstructionStructureId, number>;
  justUpgraded: boolean;
  showBackButton: boolean;
  onBack: () => void;
  onClose: () => void;
  onOpenGuide: () => void;
}

const SynergyDetailCard: React.FC<SynergyDetailCardProps> = ({
  item,
  troopCounts,
  structureCounts,
  justUpgraded,
  showBackButton,
  onBack,
  onClose,
  onOpenGuide,
}) => {
  const activeTierDef =
    item.activeTier > 0
      ? item.tiers.find((t) => t.tier === item.activeTier) ?? null
      : null;
  const nextTierDef =
    item.activeTier < 3
      ? item.tiers.find((t) => t.tier === item.activeTier + 1) ?? null
      : null;

  const isMultiTroopPool = item.requirementMode === 'pool' && item.qualifyingTroops.length > 1;
  const activePoolTarget = activeTierDef
    ? activeTierDef.poolThreshold ?? activeTierDef.requirements[0]?.count ?? 1
    : 1;
  const nextPoolTarget = nextTierDef
    ? nextTierDef.poolThreshold ?? nextTierDef.requirements[0]?.count ?? 1
    : 1;

  const currentTierRows = useMemo(() => {
    if (!activeTierDef) return null;
    if (item.requirementMode === 'pool') {
      const target =
        activeTierDef.poolThreshold ?? activeTierDef.requirements[0]?.count ?? 1;
      return item.qualifyingTroops.map((tid) => ({
        troopId: tid,
        name: PLAYER_TROOPS[tid].name,
        current: troopCounts[tid] ?? 0,
        target: item.qualifyingTroops.length === 1 ? target : 0,
      }));
    }
    return activeTierDef.requirements.map((req) => ({
      troopId: req.troopId,
      name: PLAYER_TROOPS[req.troopId].name,
      current: troopCounts[req.troopId] ?? 0,
      target: req.count,
    }));
  }, [activeTierDef, item, troopCounts]);

  const currentTierStructureRows = useMemo(() => {
    if (!activeTierDef) return null;
    return (activeTierDef.structureRequirements ?? []).map((sReq) => ({
      structureId: sReq.structureId,
      name: ARCHER_TURRET_CONFIG.name,
      current: structureCounts[sReq.structureId] ?? 0,
      target: sReq.count,
    }));
  }, [activeTierDef, structureCounts]);

  const nextTierRows = useMemo(
    () => getNextTierTroopRows(item, troopCounts),
    [item, troopCounts]
  );

  const nextTierStructureRows = useMemo(
    () => getNextTierStructureRows(item, structureCounts),
    [item, structureCounts]
  );

  return (
    <section
      role="dialog"
      aria-label={`${item.name} synergy details`}
      className="pointer-events-auto rounded-xl bg-[#101521]/97 border border-amber-500/45 shadow-2xl backdrop-blur-md flex flex-col overflow-hidden w-full lg:w-[342px] xl:w-[358px] max-h-full"
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-800 bg-[#151b2b]/95 flex items-start justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {showBackButton && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to synergy list"
              className="touch-manipulation min-h-[38px] min-w-[38px] -ml-1 flex items-center justify-center rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <SynergyIcon
            synergyId={item.id}
            statusState={item.statusState}
            className="w-8 h-8 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-sm font-bold text-[#f4efe6] truncate">
                {item.name}
              </h3>
              {justUpgraded && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-mono-num font-bold text-amber-300 shrink-0">
                  <ArrowUp className="w-3 h-3" />
                  Tier Up
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-1">
              <span>{CATEGORY_LABELS[item.kind]}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono-num font-bold ${
                  item.isMaxTier
                    ? 'text-amber-300'
                    : item.isActive
                      ? 'text-emerald-300'
                      : item.statusState === 'progressing'
                        ? 'text-sky-300'
                        : 'text-slate-400'
                }`}
              >
                Status: {getStatusText(item)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close synergy details"
          className="touch-manipulation min-h-[40px] min-w-[40px] -mr-1 -mt-0.5 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Inspection Body */}
      <div className="overflow-y-auto overflow-x-hidden px-3 py-2.5 space-y-2.5 text-xs">
        <div>
          <p className="text-slate-200 leading-relaxed">{item.guideDescription}</p>
          <div className="mt-1 text-[11px] text-slate-400">
            Affects: <span className="text-slate-200 font-medium">{item.affectedLabel}</span>
          </div>
        </div>

        {/* Active Tier Counts & Active Benefit */}
        <div className="rounded-lg bg-[#141b2a] border border-slate-800 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-300">
              {item.isActive
                ? `Active Bonus (${item.isMaxTier ? 'Max Tier III' : `Tier ${ROMAN_TIERS[item.activeTier]}`})`
                : 'Current Status'}
            </span>
            <span
              className={`font-mono-num text-[11px] font-bold ${
                item.isMaxTier
                  ? 'text-amber-300'
                  : item.isActive
                    ? 'text-emerald-300'
                    : item.statusState === 'progressing'
                      ? 'text-sky-300'
                      : 'text-slate-400'
              }`}
            >
              {getStatusText(item)}
            </span>
          </div>

          <div
            className={`font-semibold leading-snug ${
              item.isActive ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            {activeTierDef
              ? activeTierDef.guideDetail
              : 'Inactive — deploy the required troops below to unlock Tier I.'}
          </div>

          {(currentTierRows || (currentTierStructureRows && currentTierStructureRows.length > 0)) && (
            <div className="pt-1.5 border-t border-slate-800/80 space-y-1">
              <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-400">
                <span>
                  {item.usesStructures ? 'Current Tier Garrison & Turrets' : 'Current Tier Troop Counts'}
                </span>
                {isMultiTroopPool && (
                  <span className="font-mono-num text-emerald-300 font-bold">
                    {item.currentPoolCount}/{activePoolTarget} combined
                  </span>
                )}
              </div>
              {currentTierStructureRows?.map((sRow) => (
                <div
                  key={`cur-struct-${sRow.structureId}`}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <TurretEmblem className="w-5 h-5 shrink-0" />
                    <span className="text-slate-200 font-medium truncate">{sRow.name}</span>
                  </div>
                  <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                    {sRow.current}/{sRow.target}
                  </span>
                </div>
              ))}
              {currentTierRows?.map((row) => (
                <div
                  key={`cur-${row.troopId}`}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <TroopEmblem troopId={row.troopId} className="w-5 h-5 shrink-0" />
                    <span className="text-slate-200 font-medium truncate">{row.name}</span>
                  </div>
                  <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                    {row.target > 0 ? `${row.current}/${row.target}` : `×${row.current}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Tier Progress (or Max Banner) */}
        <div className="rounded-lg bg-[#0d121c] border border-slate-800/90 p-2.5 space-y-2">
          {item.isMaxTier ? (
            <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
              <Crown className="w-4 h-4 shrink-0" />
              <span>Max Tier III Active — All synergy tiers unlocked</span>
            </div>
          ) : nextTierDef ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-amber-300">
                  Next Tier: Tier {ROMAN_TIERS[nextTierDef.tier]}
                </span>
                <span className="font-mono-num text-[11px] text-sky-300 font-semibold">
                  {Math.round(item.progressRatio * 100)}%
                </span>
              </div>

              <div className="h-1.5 w-full rounded-sm bg-slate-950 overflow-hidden">
                <div
                  className="h-full transition-[width] duration-150"
                  style={{
                    width: `${Math.round(item.progressRatio * 100)}%`,
                    backgroundColor: item.isActive ? '#34d399' : item.accentColor,
                  }}
                />
              </div>

              <div className="space-y-1">
                {isMultiTroopPool && (
                  <div className="flex items-center justify-between gap-2 text-[11px] pb-0.5 border-b border-slate-800/70">
                    <span className="text-slate-300 font-medium">Combined Ranged Total</span>
                    <span className="font-mono-num font-bold text-sky-300">
                      {item.currentPoolCount}/{nextPoolTarget}
                    </span>
                  </div>
                )}
                {nextTierStructureRows.map((sp) => {
                  const met = sp.current >= sp.target;
                  const missing = Math.max(0, sp.target - sp.current);
                  return (
                    <div
                      key={`next-struct-${sp.structureId}`}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <TurretEmblem className="w-5 h-5 shrink-0" />
                        <span className="text-slate-200 font-medium truncate">{sp.name}</span>
                      </div>
                      <div className="font-mono-num shrink-0 flex items-center gap-1.5">
                        <span
                          className={
                            met
                              ? 'text-emerald-300 font-bold'
                              : sp.current > 0
                                ? 'text-amber-200 font-semibold'
                                : 'text-slate-400'
                          }
                        >
                          {sp.current}/{sp.target}
                        </span>
                        {missing > 0 && (
                          <span className="text-slate-400">({missing} needed)</span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {nextTierRows.map((tp) => {
                  const met = tp.target > 0 ? tp.current >= tp.target : tp.current > 0;
                  const missing = tp.target > 0 ? Math.max(0, tp.target - tp.current) : 0;
                  return (
                    <div
                      key={`next-${tp.troopId}`}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <TroopEmblem troopId={tp.troopId} className="w-5 h-5 shrink-0" />
                        <span className="text-slate-200 font-medium truncate">{tp.name}</span>
                      </div>
                      <div className="font-mono-num shrink-0 flex items-center gap-1.5">
                        <span
                          className={
                            met
                              ? 'text-emerald-300 font-bold'
                              : tp.current > 0
                                ? 'text-amber-200 font-semibold'
                                : 'text-slate-400'
                          }
                        >
                          {tp.target > 0 ? `${tp.current}/${tp.target}` : `×${tp.current}`}
                        </span>
                        {missing > 0 && (
                          <span className="text-slate-400">({missing} needed)</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 border-t border-slate-800/80 space-y-0.5 text-[11px]">
                <div className="text-slate-200 font-medium">{nextTierDef.guideDetail}</div>
                <div className="text-sky-300 font-semibold">{item.neededSummary}</div>
              </div>
            </>
          ) : null}
        </div>

        {/* All Three Activation Tiers */}
        <div className="space-y-1">
          <div className="text-[11px] font-semibold text-slate-400">All Activation Tiers</div>
          {item.tiers.map((tierDef) => {
            const unlocked = item.activeTier >= tierDef.tier;
            const current = item.activeTier === tierDef.tier;
            return (
              <div
                key={tierDef.tier}
                className={`rounded-md border px-2.5 py-1.5 text-[11px] flex flex-col gap-0.5 ${
                  current
                    ? 'bg-emerald-950/35 border-emerald-400/55 text-slate-100'
                    : unlocked
                      ? 'bg-[#131926] border-slate-700 text-slate-300'
                      : 'bg-[#0c1018] border-slate-800/90 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono-num">
                  <span
                    className={
                      current ? 'text-emerald-300 font-bold' : 'text-amber-300 font-semibold'
                    }
                  >
                    Tier {ROMAN_TIERS[tierDef.tier]} · {tierDef.label}
                  </span>
                  {current && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-300 font-bold shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>
                <span className="leading-snug">{tierDef.guideDetail}</span>
              </div>
            );
          })}
        </div>

        {item.mechanicNote && (
          <p className="text-[11px] text-amber-200/85 leading-snug">
            Note: {item.mechanicNote}
          </p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-3 py-2 border-t border-slate-800 bg-[#151b2b]/95 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenGuide}
          className="touch-manipulation min-h-[38px] px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Synergy Guide</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="touch-manipulation min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
        >
          Close
        </button>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* Expandable Detailed Synergy Drawer (Anchored From Top Tactical HUD)        */
/* -------------------------------------------------------------------------- */

interface ExpandableSynergyDrawerProps {
  synergies: EvaluatedSynergyItem[];
  troopCounts: Record<TroopId, number>;
  structureCounts: Record<ConstructionStructureId, number>;
  activeCount: number;
  selectedSynergyId: SynergyId | null;
  isShortLandscape: boolean;
  onSelectSynergy: (id: SynergyId | null) => void;
  onCloseDrawer: () => void;
  onOpenGuide: () => void;
}

export const ExpandableSynergyDrawer: React.FC<ExpandableSynergyDrawerProps> = React.memo(
  ({
    synergies,
    troopCounts,
    structureCounts,
    activeCount,
    selectedSynergyId,
    isShortLandscape,
    onSelectSynergy,
    onCloseDrawer,
    onOpenGuide,
  }) => {
    const [statusFilter, setStatusFilter] = useState<SynergyStatusFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<SynergyCategoryFilter>('all');
    const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
      typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );

    const { upgradedMap, activatedMap, nowMs } = useSynergyTransitionEffects(synergies);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const mq = window.matchMedia('(min-width: 1024px)');
      const update = () => setIsDesktopViewport(mq.matches);
      update();
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }, []);

    const partialCount = useMemo(
      () => synergies.filter((s) => s.statusState === 'progressing').length,
      [synergies]
    );
    const inactiveCount = useMemo(
      () => synergies.filter((s) => s.statusState === 'unstarted').length,
      [synergies]
    );

    const selectedItem = useMemo(
      () =>
        selectedSynergyId
          ? synergies.find((s) => s.id === selectedSynergyId) ?? null
          : null,
      [selectedSynergyId, synergies]
    );

    const matchesFilters = (s: EvaluatedSynergyItem): boolean => {
      if (categoryFilter !== 'all' && s.kind !== categoryFilter) return false;
      if (statusFilter === 'active') return s.isActive;
      if (statusFilter === 'partial') return s.statusState === 'progressing';
      if (statusFilter === 'inactive') return s.statusState === 'unstarted';
      return true;
    };

    const sortedBasic = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'basic' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedEconomic = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'economic' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedUtility = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'utility' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedSpecial = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'special' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedPage1 = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'page1' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedPage2 = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'page2' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const sortedPage3 = useMemo(
      () => sortByStatus(synergies.filter((s) => s.kind === 'page3' && matchesFilters(s))),
      [synergies, statusFilter, categoryFilter]
    );

    const totalFiltered =
      sortedBasic.length +
      sortedEconomic.length +
      sortedUtility.length +
      sortedSpecial.length +
      sortedPage1.length +
      sortedPage2.length +
      sortedPage3.length;

    const handleToggleCard = (id: SynergyId) => {
      soundEngine.unlock();
      soundEngine.play('ui_click');
      onSelectSynergy(selectedSynergyId === id ? null : id);
    };

    const renderTierSteps = (item: EvaluatedSynergyItem) => (
      <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
        {item.tiers.map((t) => {
          const met = item.activeTier >= t.tier;
          return (
            <span
              key={t.tier}
              className={`h-1.5 w-3 rounded-[2px] ${
                item.isMaxTier
                  ? 'bg-amber-400'
                  : met
                    ? 'bg-emerald-400'
                    : 'bg-slate-700'
              }`}
            />
          );
        })}
      </div>
    );

    const renderExpandedCard = (item: EvaluatedSynergyItem) => {
      const selected = selectedSynergyId === item.id;
      const isLit = item.isActive;
      const isMax = item.isMaxTier;
      const isProgressing = item.statusState === 'progressing';
      const justUpgraded = (upgradedMap[item.id] ?? 0) > nowMs;
      const justActivated = (activatedMap[item.id] ?? 0) > nowMs;
      const nextTierNum = item.activeTier < 3 ? ((item.activeTier + 1) as 1 | 2 | 3) : null;
      const troopRows = getNextTierTroopRows(item, troopCounts);
      const structureRows = getNextTierStructureRows(item, structureCounts);

      const surfaceClass = selected
        ? 'bg-[#1d263a]/96 border-amber-400 shadow-md shadow-amber-500/15'
        : justUpgraded
          ? 'bg-[#211d13]/96 border-amber-300 shadow-md shadow-amber-500/20 animate-deploy-pop'
          : isMax
            ? 'bg-[#1a1f2d]/95 border-amber-400/65 shadow-sm shadow-amber-500/10'
            : isLit
              ? 'bg-[#151e2f]/95 border-emerald-400/50'
              : isProgressing
                ? 'bg-[#121928]/94 border-sky-400/35'
                : 'bg-[#0d111a]/90 border-slate-800/80 opacity-85';

      const statusTone = isMax
        ? 'text-amber-300'
        : isLit
          ? 'text-emerald-300'
          : isProgressing
            ? 'text-sky-300'
            : 'text-slate-400';

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleToggleCard(item.id)}
          className={`w-full text-left rounded-lg border px-2.5 py-2 transition-colors cursor-pointer hover:bg-[#1a2235] focus-visible:outline-2 focus-visible:outline-amber-400 ${surfaceClass}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <SynergyIcon
                synergyId={item.id}
                statusState={item.statusState}
                className="w-7 h-7 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`font-display text-xs font-bold truncate ${
                      isLit
                        ? 'text-[#f4efe6]'
                        : isProgressing
                          ? 'text-slate-100'
                          : 'text-slate-300'
                    }`}
                  >
                    {item.name}
                  </span>
                  {justUpgraded && (
                    <span className="inline-flex items-center gap-0.5 font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                      <ArrowUp className="w-3 h-3" />
                      Tier Up
                    </span>
                  )}
                  {!justUpgraded && justActivated && (
                    <span className="font-mono-num text-[10px] font-bold text-emerald-300 shrink-0">
                      Activated
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1 text-[10px] leading-tight mt-0.5">
                  <span className="text-slate-400">{CATEGORY_LABELS[item.kind]}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className={`font-mono-num font-bold ${statusTone}`}>
                    {getStatusText(item)}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  {renderTierSteps(item)}
                </div>
              </div>
            </div>

            <div className="text-right font-mono-num shrink-0">
              {item.requirementMode === 'pool' ? (
                <div
                  className={`text-[11px] font-bold ${
                    isMax
                      ? 'text-amber-300'
                      : isLit
                        ? 'text-emerald-300'
                        : isProgressing
                          ? 'text-sky-200'
                          : 'text-slate-400'
                  }`}
                >
                  {isMax
                    ? `${item.currentPoolCount}/${item.tiers[2].poolThreshold ?? item.tiers[2].requirements[0]?.count ?? 6}`
                    : `${item.currentPoolCount}/${item.nextThresholdCount}`}
                </div>
              ) : (
                <div
                  className={`text-[10px] font-bold ${
                    isMax ? 'text-amber-300' : 'text-slate-300'
                  }`}
                >
                  {isMax ? 'MAX' : item.progressText}
                </div>
              )}
            </div>
          </div>

          {isLit && (
            <div
              className={`mt-1.5 text-[11px] font-semibold leading-snug ${
                isMax ? 'text-amber-200' : 'text-emerald-300'
              }`}
            >
              {item.currentSummary}
            </div>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {nextTierNum && isLit && (
              <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                Next Tier {ROMAN_TIERS[nextTierNum]}:
              </span>
            )}
            {structureRows.map((sp) => {
              const live = sp.current;
              const met = sp.target > 0 ? live >= sp.target : live > 0;
              return (
                <div
                  key={sp.structureId}
                  className="inline-flex items-center gap-1 text-[10.5px] font-mono-num"
                >
                  <TurretEmblem className="w-4 h-4 shrink-0" />
                  <span className="text-slate-200">{sp.name}:</span>
                  <span
                    className={
                      met
                        ? 'text-emerald-300 font-bold'
                        : live > 0
                          ? 'text-amber-200 font-semibold'
                          : 'text-slate-500'
                    }
                  >
                    {sp.target > 0 ? `${live}/${sp.target}` : `${live}`}
                  </span>
                </div>
              );
            })}
            {troopRows.map((tp) => {
              const live = tp.current;
              const met = tp.target > 0 ? live >= tp.target : live > 0;
              return (
                <div
                  key={tp.troopId}
                  className="inline-flex items-center gap-1 text-[10.5px] font-mono-num"
                >
                  <TroopEmblem troopId={tp.troopId} className="w-4 h-4 shrink-0" />
                  <span className="text-slate-200">{tp.name}:</span>
                  <span
                    className={
                      met
                        ? 'text-emerald-300 font-bold'
                        : live > 0
                          ? 'text-amber-200 font-semibold'
                          : 'text-slate-500'
                    }
                  >
                    {tp.target > 0 ? `${live}/${tp.target}` : `×${live}`}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-1.5 h-1.5 w-full rounded-sm bg-slate-950 overflow-hidden">
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${Math.round(item.progressRatio * 100)}%`,
                backgroundColor: isMax
                  ? '#fbbf24'
                  : isLit
                    ? '#34d399'
                    : isProgressing
                      ? item.accentColor
                      : '#334155',
              }}
            />
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] leading-snug">
            <span
              className={`truncate ${
                isMax
                  ? 'font-mono-num font-bold text-amber-300'
                  : isProgressing || isLit
                    ? 'text-sky-200'
                    : 'text-slate-400'
              }`}
            >
              {isMax ? 'Highest tier active' : item.neededSummary}
            </span>
            <span className="text-[10px] text-slate-400 shrink-0">Inspect ›</span>
          </div>
        </button>
      );
    };

    const renderCategorySection = (
      kind: SynergyCategory,
      items: EvaluatedSynergyItem[],
      addDivider: boolean
    ) => {
      if (items.length === 0) return null;
      return (
        <div key={kind} className="space-y-1.5">
          <div
            className={`px-0.5 flex items-center justify-between text-[11px] font-semibold ${
              addDivider ? 'pt-1.5 border-t border-slate-800/80' : ''
            } ${CATEGORY_HEADING_TONES[kind]}`}
          >
            <span>{CATEGORY_SECTION_HEADINGS[kind]}</span>
            <span className="font-mono-num text-slate-400">{items.length}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            {items.map(renderExpandedCard)}
          </div>
        </div>
      );
    };

    const showMobileDetailSwap = !isDesktopViewport && selectedItem !== null;

    return (
      <>
        {/* Click-outside backdrop confined to battlefield area */}
        <div
          aria-hidden="true"
          onClick={onCloseDrawer}
          className="pointer-events-auto absolute inset-0 z-20 bg-slate-950/35 backdrop-blur-[1px]"
        />

        <div className="pointer-events-none absolute top-1.5 left-2 right-2 sm:left-4 sm:right-4 bottom-1.5 z-30 flex items-start justify-start gap-2">
          {!showMobileDetailSwap && (
            <aside
              role="dialog"
              aria-label="Army Synergy Panel"
              className="pointer-events-auto flex flex-col rounded-xl bg-[#0e131e]/96 border border-amber-500/40 shadow-2xl backdrop-blur-md overflow-hidden w-full sm:w-[min(calc(100vw-2rem),620px)] lg:w-[600px] max-h-full"
            >
              {/* Header */}
              <div
                className={`px-3 border-b border-slate-800/90 bg-[#141a28]/95 flex items-center justify-between gap-2 shrink-0 ${
                  isShortLandscape ? 'py-1.5' : 'py-2'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold text-[#f4efe6] truncate">
                      Army Synergies
                    </div>
                    <div className="font-mono-num text-[10px] sm:text-[11px] text-slate-300 truncate">
                      {activeCount} Active · {partialCount} Partial · {synergies.length} Total
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenGuide}
                    title="Open Synergy Guide"
                    aria-label="Open Synergy Guide"
                    className="touch-manipulation min-h-[36px] px-2.5 flex items-center gap-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Guide</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCloseDrawer}
                    title="Close Synergy Panel"
                    aria-label="Close Army Synergy Panel"
                    className="touch-manipulation min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Status & Category Filter Bar */}
              <div className="px-2.5 py-1.5 border-b border-slate-800/80 bg-[#0b0f18]/90 space-y-1 shrink-0">
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      { id: 'all', label: `All (${synergies.length})` },
                      { id: 'active', label: `Active (${activeCount})` },
                      { id: 'partial', label: `Partial (${partialCount})` },
                      { id: 'inactive', label: `Off (${inactiveCount})` },
                    ] as { id: SynergyStatusFilter; label: string }[]
                  ).map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.play('ui_click');
                          setStatusFilter(tab.id);
                        }}
                        className={`touch-manipulation min-h-[30px] px-1 rounded-md text-[10px] sm:text-[11px] font-semibold whitespace-nowrap truncate transition-colors cursor-pointer ${
                          active
                            ? tab.id === 'active'
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                              : tab.id === 'partial'
                                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                                : 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
                            : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-8 gap-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'basic', label: 'Basic' },
                      { id: 'economic', label: 'Econ' },
                      { id: 'utility', label: 'Util' },
                      { id: 'special', label: 'Spec' },
                      { id: 'page1', label: 'P1' },
                      { id: 'page2', label: 'P2' },
                      { id: 'page3', label: 'P3' },
                    ] as { id: SynergyCategoryFilter; label: string }[]
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.play('ui_click');
                        setCategoryFilter(cat.id);
                      }}
                      className={`touch-manipulation min-h-[26px] rounded text-[10px] sm:text-[11px] font-semibold whitespace-nowrap truncate transition-colors cursor-pointer ${
                        categoryFilter === cat.id
                          ? 'bg-slate-700 text-amber-200 border border-amber-400/45'
                          : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable 7-Category Synergy List */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2.5 py-2 space-y-3">
                {totalFiltered === 0 ? (
                  <div className="py-6 px-2 text-center text-xs text-slate-400 space-y-1.5">
                    <Layers className="w-5 h-5 mx-auto text-slate-500" />
                    <p>
                      {statusFilter === 'active'
                        ? 'No active synergies yet.'
                        : statusFilter === 'partial'
                          ? 'No partially completed synergies yet.'
                          : 'No synergies match this filter.'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Deploy matching troops or switch to All ({synergies.length}) to plan your army.
                    </p>
                  </div>
                ) : (
                  <>
                    {renderCategorySection('basic', sortedBasic, false)}
                    {renderCategorySection('economic', sortedEconomic, sortedBasic.length > 0)}
                    {renderCategorySection(
                      'utility',
                      sortedUtility,
                      sortedBasic.length + sortedEconomic.length > 0
                    )}
                    {renderCategorySection(
                      'special',
                      sortedSpecial,
                      sortedBasic.length + sortedEconomic.length + sortedUtility.length > 0
                    )}
                    {renderCategorySection(
                      'page1',
                      sortedPage1,
                      sortedBasic.length +
                        sortedEconomic.length +
                        sortedUtility.length +
                        sortedSpecial.length >
                        0
                    )}
                    {renderCategorySection(
                      'page2',
                      sortedPage2,
                      sortedBasic.length +
                        sortedEconomic.length +
                        sortedUtility.length +
                        sortedSpecial.length +
                        sortedPage1.length >
                        0
                    )}
                    {renderCategorySection(
                      'page3',
                      sortedPage3,
                      sortedBasic.length +
                        sortedEconomic.length +
                        sortedUtility.length +
                        sortedSpecial.length +
                        sortedPage1.length +
                        sortedPage2.length >
                        0
                    )}
                  </>
                )}
              </div>
            </aside>
          )}

          {selectedItem && (
            <div
              className={`pointer-events-none h-full max-h-full ${
                showMobileDetailSwap ? 'w-full sm:w-[min(calc(100vw-2rem),360px)]' : 'w-auto'
              }`}
            >
              <SynergyDetailCard
                item={selectedItem}
                troopCounts={troopCounts}
                structureCounts={structureCounts}
                justUpgraded={(upgradedMap[selectedItem.id] ?? 0) > nowMs}
                showBackButton={showMobileDetailSwap}
                onBack={() => onSelectSynergy(null)}
                onClose={() => onSelectSynergy(null)}
                onOpenGuide={onOpenGuide}
              />
            </div>
          )}
        </div>
      </>
    );
  }
);
ExpandableSynergyDrawer.displayName = 'ExpandableSynergyDrawer';

export { Info };
