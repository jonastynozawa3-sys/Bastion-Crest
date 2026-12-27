import { TROOP_ORDER } from './config';
import { getStageById, TOTAL_LEVELS } from './stages';
import {
  BARRACKS_BONUS_PER_RANK,
  clampTroopLevel,
  computeEffectiveTroopCoreStats,
  getBarracksBonusPct,
  getPage1RankMultipliers,
  isPage1Troop,
  MAX_TROOP_LEVEL,
} from './troopProgression';
import {
  BattleRewardOutcome,
  PlayerProgress,
  TroopId,
} from './types';

const STORAGE_KEY = 'bastioncrest_progress_v1';

export function createDefaultProgress(): PlayerProgress {
  const fragments = {} as Record<TroopId, number>;
  const troopLevels = {} as Record<TroopId, number>;
  for (const id of TROOP_ORDER) {
    fragments[id] = 0;
    troopLevels[id] = 1;
  }

  return {
    ironIngots: 6,
    arcaneShards: 4,
    fragments,
    troopLevels,
    clearedStages: [],
    highestUnlockedLevel: 1,
    completedLevels: [],
    currentLevelNumber: 1,
    unlockedRelics: [],
    fortressLevel: 1,
    pendingTradeNetworkTier: 0,
  };
}

function sanitizeCompletedLevels(rawCompleted: unknown, clearedStages: string[]): number[] {
  const set = new Set<number>();
  if (Array.isArray(rawCompleted)) {
    for (const val of rawCompleted) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        const n = Math.floor(val);
        if (n >= 1 && n <= TOTAL_LEVELS) set.add(n);
      }
    }
  }
  for (const stageId of clearedStages) {
    const match = /^level_(\d+)$/.exec(stageId);
    if (match) {
      const n = Number(match[1]);
      if (n >= 1 && n <= TOTAL_LEVELS) set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function loadProgress(): PlayerProgress {
  const fallback = createDefaultProgress();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const clearedStages = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
    const completedLevels = sanitizeCompletedLevels(parsed.completedLevels, clearedStages);
    const maxCompleted = completedLevels.length > 0 ? completedLevels[completedLevels.length - 1] : 0;
    const rawHighest =
      typeof parsed.highestUnlockedLevel === 'number' && Number.isFinite(parsed.highestUnlockedLevel)
        ? Math.floor(parsed.highestUnlockedLevel)
        : 1;
    const highestUnlockedLevel = Math.max(
      1,
      Math.min(TOTAL_LEVELS, Math.max(rawHighest, Math.min(TOTAL_LEVELS, maxCompleted + 1)))
    );
    const rawCurrent =
      typeof parsed.currentLevelNumber === 'number' && Number.isFinite(parsed.currentLevelNumber)
        ? Math.floor(parsed.currentLevelNumber)
        : highestUnlockedLevel;
    const currentLevelNumber = Math.max(1, Math.min(highestUnlockedLevel, rawCurrent));

    const rawRecord = parsed as Record<string, unknown>;
    const rawFragments = (rawRecord.fragments ?? {}) as Record<string, unknown>;
    const rawTroopLevels = (rawRecord.troopLevels ?? {}) as Record<string, unknown>;
    const hadLegacyBattleCommander =
      'battle_commander' in rawFragments || 'battle_commander' in rawTroopLevels;
    const hadLegacyVeteranFields =
      'veteranRoster' in rawRecord ||
      'veteranOverflow' in rawRecord ||
      'nextTroopInstanceNumber' in rawRecord;
    const hadLegacyEconomyFields =
      'gold' in rawRecord ||
      'pendingBlacksmithDiscountTier' in rawRecord ||
      hadLegacyBattleCommander ||
      hadLegacyVeteranFields;

    const migrated: PlayerProgress = {
      ironIngots: typeof parsed.ironIngots === 'number' ? parsed.ironIngots : fallback.ironIngots,
      arcaneShards: typeof parsed.arcaneShards === 'number' ? parsed.arcaneShards : fallback.arcaneShards,
      fragments: TROOP_ORDER.reduce((acc, id) => {
        const directFrag = parsed.fragments?.[id];
        const legacyFrag = id === 'battle_support' ? rawFragments['battle_commander'] : undefined;
        const resolved =
          typeof directFrag === 'number' && Number.isFinite(directFrag)
            ? directFrag
            : typeof legacyFrag === 'number' && Number.isFinite(legacyFrag)
              ? legacyFrag
              : undefined;
        acc[id] =
          resolved !== undefined ? Math.max(0, Math.floor(resolved)) : fallback.fragments[id];
        return acc;
      }, {} as Record<TroopId, number>),
      troopLevels: TROOP_ORDER.reduce((acc, id) => {
        const directLvl = parsed.troopLevels?.[id];
        const legacyLvl = id === 'battle_support' ? rawTroopLevels['battle_commander'] : undefined;
        const resolved =
          typeof directLvl === 'number'
            ? directLvl
            : typeof legacyLvl === 'number'
              ? legacyLvl
              : undefined;
        acc[id] = resolved !== undefined ? clampTroopLevel(resolved) : fallback.troopLevels[id];
        return acc;
      }, {} as Record<TroopId, number>),
      clearedStages,
      completedLevels,
      currentLevelNumber,
      highestUnlockedLevel,
      unlockedRelics: Array.isArray(parsed.unlockedRelics)
        ? parsed.unlockedRelics.filter((r): r is string => typeof r === 'string' && r.length > 0)
        : [],
      fortressLevel: typeof parsed.fortressLevel === 'number' ? parsed.fortressLevel : 1,
      pendingTradeNetworkTier:
        parsed.pendingTradeNetworkTier === 1 ||
        parsed.pendingTradeNetworkTier === 2 ||
        parsed.pendingTradeNetworkTier === 3
          ? parsed.pendingTradeNetworkTier
          : 0,
    };

    if (hadLegacyEconomyFields) {
      saveProgress(migrated);
    }

    return migrated;
  } catch {
    return fallback;
  }
}

export function isLevelUnlocked(progress: PlayerProgress, levelNumber: number): boolean {
  return levelNumber >= 1 && levelNumber <= progress.highestUnlockedLevel && levelNumber <= TOTAL_LEVELS;
}

export function setCurrentLevel(progress: PlayerProgress, levelNumber: number): PlayerProgress {
  const clamped = Math.max(1, Math.min(progress.highestUnlockedLevel, Math.floor(levelNumber)));
  if (clamped === progress.currentLevelNumber) return progress;
  const updated: PlayerProgress = {
    ...progress,
    currentLevelNumber: clamped,
  };
  saveProgress(updated);
  return updated;
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function consumePendingTradeNetworkTier(progress: PlayerProgress): {
  updated: PlayerProgress;
  tier: 0 | 1 | 2 | 3;
} {
  const tier = progress.pendingTradeNetworkTier ?? 0;
  if (tier === 0) {
    return { updated: progress, tier: 0 };
  }
  const updated: PlayerProgress = {
    ...progress,
    pendingTradeNetworkTier: 0,
  };
  saveProgress(updated);
  return { updated, tier };
}

export function grantStageVictoryRewards(
  progress: PlayerProgress,
  stageId: string,
  synergySpoils?: {
    ironBonus?: number;
    arcaneBonus?: number;
    tradeNetworkTier?: 0 | 1 | 2 | 3;
  }
): {
  updated: PlayerProgress;
  outcome: BattleRewardOutcome;
  unlockedNextLevel: number | null;
} {
  const stage = getStageById(stageId);
  const levelNum = stage.stageNumber;
  const isFirstClear =
    !progress.clearedStages.includes(stage.id) && !progress.completedLevels.includes(levelNum);

  const synergyIronBonus = Math.max(0, Math.round(synergySpoils?.ironBonus ?? 0));
  const synergyArcaneBonus = Math.max(0, Math.round(synergySpoils?.arcaneBonus ?? 0));
  const unlockedTradeNetworkTier = synergySpoils?.tradeNetworkTier ?? 0;

  const ironIngotsEarned =
    stage.rewards.ironIngots +
    (isFirstClear ? stage.rewards.firstClearBonus.ironIngots : 0) +
    synergyIronBonus;
  const arcaneShardsEarned =
    stage.rewards.arcaneShards +
    (isFirstClear ? stage.rewards.firstClearBonus.arcaneShards : 0) +
    synergyArcaneBonus;

  const fragmentsEarned: Partial<Record<TroopId, number>> = { ...stage.rewards.fragments };
  if (isFirstClear) {
    const { troopId, amount } = stage.rewards.firstClearBonus.bonusTroopFragment;
    fragmentsEarned[troopId] = (fragmentsEarned[troopId] ?? 0) + amount;
  }

  const nextFragments = { ...progress.fragments };
  for (const [k, v] of Object.entries(fragmentsEarned)) {
    const id = k as TroopId;
    nextFragments[id] = (nextFragments[id] ?? 0) + (v ?? 0);
  }

  const nextCleared = progress.clearedStages.includes(stage.id)
    ? progress.clearedStages
    : [...progress.clearedStages, stage.id];
  const nextCompletedLevels = progress.completedLevels.includes(levelNum)
    ? progress.completedLevels
    : [...progress.completedLevels, levelNum].sort((a, b) => a - b);

  const prevHighest = progress.highestUnlockedLevel;
  const candidateNext = Math.min(TOTAL_LEVELS, levelNum + 1);
  const nextHighestUnlocked = Math.max(prevHighest, candidateNext);
  const unlockedNextLevel = nextHighestUnlocked > prevHighest ? nextHighestUnlocked : null;

  const rawRelic = isFirstClear ? stage.rewards.firstClearBonus.relicName : '';
  const unlockedRelic = rawRelic ? rawRelic : undefined;
  const nextRelics =
    unlockedRelic && !progress.unlockedRelics.includes(unlockedRelic)
      ? [...progress.unlockedRelics, unlockedRelic]
      : progress.unlockedRelics;

  const nextTradeNetworkTier = Math.max(
    progress.pendingTradeNetworkTier ?? 0,
    unlockedTradeNetworkTier
  ) as 0 | 1 | 2 | 3;

  const updated: PlayerProgress = {
    ...progress,
    ironIngots: progress.ironIngots + ironIngotsEarned,
    arcaneShards: progress.arcaneShards + arcaneShardsEarned,
    fragments: nextFragments,
    clearedStages: nextCleared,
    completedLevels: nextCompletedLevels,
    highestUnlockedLevel: nextHighestUnlocked,
    currentLevelNumber: unlockedNextLevel ?? progress.currentLevelNumber,
    unlockedRelics: nextRelics,
    pendingTradeNetworkTier: nextTradeNetworkTier,
  };

  saveProgress(updated);

  return {
    updated,
    unlockedNextLevel,
    outcome: {
      stageId: stage.id,
      isFirstClear,
      ironIngotsEarned,
      arcaneShardsEarned,
      fragmentsEarned,
      unlockedRelic,
      synergyIronBonus: synergyIronBonus > 0 ? synergyIronBonus : undefined,
      synergyArcaneBonus: synergyArcaneBonus > 0 ? synergyArcaneBonus : undefined,
      unlockedTradeNetworkTier: unlockedTradeNetworkTier > 0 ? unlockedTradeNetworkTier : undefined,
    },
  };
}

export { BARRACKS_BONUS_PER_RANK, getBarracksBonusPct };

export interface TroopBarracksPreviewStats {
  rank: 1 | 2 | 3 | 4 | 5;
  isMaxRank: boolean;
  isPage1: boolean;
  bonusPct: number;
  nextBonusPct: number | null;
  hasCrownRelic: boolean;
  hp: number;
  damage: number;
  attackSpeed: number;
  healAmount: number;
  nextHp: number | null;
  nextDamage: number | null;
  nextAttackSpeed: number | null;
  nextHealAmount: number | null;
  attackSpeedMult: number;
  damageMult: number;
  hpMult: number;
  totalHpBonusPct: number;
  totalDamageBonusPct: number;
  totalAttackSpeedBonusPct: number;
  totalHealBonusPct: number;
}

export function getTroopBarracksPreviewStats(
  progress: PlayerProgress,
  troopId: TroopId
): TroopBarracksPreviewStats {
  const rank = clampTroopLevel(progress.troopLevels[troopId] ?? 1);
  const isMaxRank = rank >= MAX_TROOP_LEVEL;
  const page1 = isPage1Troop(troopId);
  const hasCrownRelic = progress.unlockedRelics.includes('Stormforged Crown');

  const current = computeEffectiveTroopCoreStats({
    troopId,
    barracksLevel: rank,
    fieldLevel: 1,
    hasStormforgedCrown: hasCrownRelic,
  });
  const next = isMaxRank
    ? null
    : computeEffectiveTroopCoreStats({
        troopId,
        barracksLevel: rank + 1,
        fieldLevel: 1,
        hasStormforgedCrown: hasCrownRelic,
      });

  const p1Mults = page1 ? getPage1RankMultipliers(rank) : null;
  const legacyBonusPct = Math.round(getBarracksBonusPct(rank) * 100);

  return {
    rank,
    isMaxRank,
    isPage1: page1,
    bonusPct: p1Mults ? Math.round((p1Mults.hpMult - 1) * 100) : legacyBonusPct,
    nextBonusPct: isMaxRank
      ? null
      : page1
        ? Math.round((getPage1RankMultipliers(rank + 1).hpMult - 1) * 100)
        : Math.round(getBarracksBonusPct(rank + 1) * 100),
    hasCrownRelic,
    hp: current.maxHp,
    damage: current.damage,
    attackSpeed: current.attackSpeed,
    healAmount: current.healAmount,
    nextHp: next ? next.maxHp : null,
    nextDamage: next ? next.damage : null,
    nextAttackSpeed: next ? next.attackSpeed : null,
    nextHealAmount: next ? next.healAmount : null,
    attackSpeedMult: p1Mults ? p1Mults.attackSpeedMult : 1,
    damageMult: p1Mults ? p1Mults.damageMult : 1 + legacyBonusPct / 100,
    hpMult: p1Mults ? p1Mults.hpMult : 1 + legacyBonusPct / 100,
    totalHpBonusPct: current.totalHpBonusPct,
    totalDamageBonusPct: current.totalDamageBonusPct,
    totalAttackSpeedBonusPct: current.totalAttackSpeedBonusPct,
    totalHealBonusPct: current.totalHealBonusPct,
  };
}

