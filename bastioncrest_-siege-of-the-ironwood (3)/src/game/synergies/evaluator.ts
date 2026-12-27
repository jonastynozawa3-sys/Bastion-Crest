import { ARCHER_TURRET_CONFIG, PLAYER_TROOPS } from '../config';
import { ConstructionStructureId, PlayerTurretEntity, TroopId, UnitEntity } from '../types';
import { ALL_SYNERGY_DEFINITIONS } from './definitions';
import {
  ALL_STRUCTURE_IDS,
  ALL_TROOP_IDS,
  applySynergyTierModifiers,
  clampAllSynergyModifiers,
  createEmptyArmySynergyModifiers,
  createEmptyStructureCounts,
  createEmptyTroopCounts,
  createEmptyTurretSynergyModifiers,
  createEmptyUnitSynergyModifiers,
} from './effects';
import {
  EvaluatedSynergyItem,
  SynergyDefinition,
  SynergyEvaluationResult,
  SynergyId,
  SynergyStatusState,
  TurretSynergyModifiers,
  UnitSynergyModifiers,
} from './types';

const TROOP_PLURALS: Record<TroopId, string> = {
  swordsman: 'Swordsmen',
  spearman: 'Spearmen',
  archer: 'Archers',
  cavalry: 'Cavalry',
  healer: 'Healers',
  assassin: 'Assassins',
  mage: 'Mages',
  tank: 'Tanks',
  siege_engine: 'Siege Carts',
  golem: 'Golems',
  greatsword: 'Greatsword Warriors',
  longbowman: 'Longbowmen',
  berserker: 'Berserkers',
  blade_dancer: 'Dagger Dancers',
  executioner: 'Executioners',
  ice_mage: 'Ice Mages',
  fire_sorcerer: 'Fire Sorcerers',
  stormcaller: 'Stormcallers',
  necromancer: 'Necromancers',
  druid: 'Druids',
  crossbowman: 'Crossbowmen',
  frost_archer: 'Frost Archers',
  paladin: 'Paladins',
  halberdier: 'Halberdiers',
  hammer_warrior: 'Hammer Warriors',
  bear_paws: 'Axe Paw Warriors',
  albion_crossbow: 'Crossbow Specialists',
  whispering_bow: 'Whispering Bow Rangers',
  dagger_pair: 'Dagger Pair Assassins',
  holy_staff: 'Holy Staff Clerics',
  spear_vanguard: 'Spear Vanguards',
  kingmaker: 'Kingmaker Champions',
  battle_support: 'Battle Supports',
  stone_golem: 'Stone Golems',
  holy_tank: 'Holy Tanks',
  fire_siege: 'Fire Siege Carts',
};

const STRUCTURE_NAMES: Record<ConstructionStructureId, string> = {
  archer_turret: ARCHER_TURRET_CONFIG.name,
};

const STRUCTURE_PLURALS: Record<ConstructionStructureId, string> = {
  archer_turret: 'Archer Turrets',
};

function formatTroopCountLabel(troopId: TroopId, count: number): string {
  const name = count === 1 ? PLAYER_TROOPS[troopId].name : TROOP_PLURALS[troopId];
  return `${count} ${name}`;
}

function formatStructureCountLabel(structureId: ConstructionStructureId, count: number): string {
  const name = count === 1 ? STRUCTURE_NAMES[structureId] : STRUCTURE_PLURALS[structureId];
  return `${count} ${name}`;
}

function joinWithAnd(parts: string[]): string {
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
}

/**
 * Counts only living, deployed player troops on the battlefield.
 * Guards against counting dead/dying units or duplicate unit IDs.
 */
export function countLivingPlayerTroops(units: readonly UnitEntity[]): Record<TroopId, number> {
  const counts = createEmptyTroopCounts();
  const seenUids = new Set<number>();
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (u.faction !== 'player' || u.isTemporarySummon || u.animState === 'dying' || u.hp <= 0) continue;
    if (seenUids.has(u.uid)) continue;
    seenUids.add(u.uid);
    counts[u.defId] = (counts[u.defId] ?? 0) + 1;
  }
  return counts;
}

/**
 * Counts only constructed, living player structures on the battlefield.
 * Placement previews and destroyed structures are never counted; deduplicates by UID.
 */
export function countActivePlayerStructures(
  turrets: readonly PlayerTurretEntity[]
): Record<ConstructionStructureId, number> {
  const counts = createEmptyStructureCounts();
  const seenUids = new Set<number>();
  for (let i = 0; i < turrets.length; i++) {
    const t = turrets[i];
    if (t.faction !== 'player' || t.isDestroyed || t.hp <= 0) continue;
    if (seenUids.has(t.uid)) continue;
    seenUids.add(t.uid);
    counts[t.id] = (counts[t.id] ?? 0) + 1;
  }
  return counts;
}

/**
 * Sums distinct qualifying troop categories for pool-based synergies.
 * Deduplicates qualifyingTroops so no soldier can ever be counted twice within one synergy.
 */
function getPoolCount(def: SynergyDefinition, counts: Record<TroopId, number>): number {
  const seenTypes = new Set<TroopId>(def.qualifyingTroops);
  let total = 0;
  for (const id of seenTypes) {
    total += counts[id] ?? 0;
  }
  return total;
}

/**
 * Resolves the highest satisfied tier (0 = inactive, 1, 2, or 3).
 * Higher tiers replace lower tiers rather than stacking.
 */
export function resolveSynergyTier(
  def: SynergyDefinition,
  counts: Record<TroopId, number>,
  structureCounts: Record<ConstructionStructureId, number> = createEmptyStructureCounts()
): 0 | 1 | 2 | 3 {
  if (def.requirementMode === 'pool') {
    const total = getPoolCount(def, counts);
    for (let i = def.tiers.length - 1; i >= 0; i--) {
      const tierDef = def.tiers[i];
      const threshold = tierDef.poolThreshold ?? tierDef.requirements[0]?.count ?? 99;
      const structOk = (tierDef.structureRequirements ?? []).every(
        (sReq) => (structureCounts[sReq.structureId] ?? 0) >= sReq.count
      );
      if (total >= threshold && structOk) {
        return tierDef.tier;
      }
    }
    return 0;
  }

  for (let i = def.tiers.length - 1; i >= 0; i--) {
    const tierDef = def.tiers[i];
    const troopsOk = tierDef.requirements.every((req) => (counts[req.troopId] ?? 0) >= req.count);
    const structOk = (tierDef.structureRequirements ?? []).every(
      (sReq) => (structureCounts[sReq.structureId] ?? 0) >= sReq.count
    );
    if (troopsOk && structOk) {
      return tierDef.tier;
    }
  }
  return 0;
}

export function evaluateArmySynergies(
  unitsOrCounts: readonly UnitEntity[] | Record<TroopId, number>,
  turretsOrCounts?: readonly PlayerTurretEntity[] | Record<ConstructionStructureId, number>
): SynergyEvaluationResult {
  const counts = Array.isArray(unitsOrCounts)
    ? countLivingPlayerTroops(unitsOrCounts)
    : { ...(unitsOrCounts as Record<TroopId, number>) };

  const structureCounts =
    turretsOrCounts === undefined
      ? createEmptyStructureCounts()
      : Array.isArray(turretsOrCounts)
        ? countActivePlayerStructures(turretsOrCounts)
        : { ...(turretsOrCounts as Record<ConstructionStructureId, number>) };

  const unitModifiersByTroop = {} as Record<TroopId, UnitSynergyModifiers>;
  for (const tid of ALL_TROOP_IDS) {
    unitModifiersByTroop[tid] = createEmptyUnitSynergyModifiers();
  }
  const turretModifiersByStructure = {} as Record<ConstructionStructureId, TurretSynergyModifiers>;
  for (const sid of ALL_STRUCTURE_IDS) {
    turretModifiersByStructure[sid] = createEmptyTurretSynergyModifiers();
  }
  const armyModifiers = createEmptyArmySynergyModifiers();

  const activeTiers = {} as Record<SynergyId, 0 | 1 | 2 | 3>;
  const items: EvaluatedSynergyItem[] = [];
  let activeCount = 0;

  for (const def of ALL_SYNERGY_DEFINITIONS) {
    const activeTier = resolveSynergyTier(def, counts, structureCounts);
    activeTiers[def.id] = activeTier;
    if (activeTier !== 0) {
      activeCount++;
      applySynergyTierModifiers(
        def.id,
        activeTier,
        unitModifiersByTroop,
        armyModifiers,
        turretModifiersByStructure
      );
    }

    const activeTierDef =
      activeTier > 0 ? def.tiers.find((t) => t.tier === activeTier) ?? null : null;
    const nextTierDef =
      activeTier < 3 ? def.tiers.find((t) => t.tier === activeTier + 1) ?? null : null;
    const targetTierDef = nextTierDef ?? def.tiers[def.tiers.length - 1];
    const isMaxTier = activeTier === 3;

    let progressText = '';
    let progressRatio = 0;
    let currentPoolCount = 0;
    let nextThresholdCount: number | null = null;
    let neededSummary = '';
    let progressDescription = '';
    let hasAnyProgress = false;
    const troopProgress: EvaluatedSynergyItem['troopProgress'] = [];
    const structureProgress: EvaluatedSynergyItem['structureProgress'] = [];

    if (def.requirementMode === 'pool') {
      const currentPool = getPoolCount(def, counts);
      const targetPool =
        targetTierDef.poolThreshold ?? targetTierDef.requirements[0]?.count ?? 1;
      currentPoolCount = currentPool;
      nextThresholdCount = isMaxTier ? null : targetPool;
      hasAnyProgress = currentPool > 0;
      progressText = `${currentPool}/${targetPool}`;
      progressRatio = isMaxTier
        ? 1
        : Math.max(0, Math.min(1, currentPool / Math.max(1, targetPool)));

      if (isMaxTier) {
        neededSummary = 'MAX TIER';
        progressDescription = `${currentPool} out of ${targetPool} · MAX TIER`;
      } else {
        const remaining = Math.max(0, targetPool - currentPool);
        neededSummary =
          currentPool === 0
            ? `Needs ${targetTierDef.label}`
            : `${remaining} more needed.`;
        progressDescription = `${currentPool} out of ${targetPool}`;
      }

      for (const tid of def.qualifyingTroops) {
        troopProgress.push({
          troopId: tid,
          name: PLAYER_TROOPS[tid].name,
          current: counts[tid] ?? 0,
          target: targetPool,
        });
      }
    } else {
      let metWeight = 0;
      let totalWeight = 0;
      const parts: string[] = [];
      const missingLabels: string[] = [];

      for (const sReq of targetTierDef.structureRequirements ?? []) {
        const cur = structureCounts[sReq.structureId] ?? 0;
        if (cur > 0) hasAnyProgress = true;
        metWeight += Math.min(cur, sReq.count);
        totalWeight += sReq.count;
        parts.push(`${Math.min(cur, sReq.count)}/${sReq.count}`);
        const missing = Math.max(0, sReq.count - cur);
        if (missing > 0) {
          missingLabels.push(
            `${missing} more ${
              missing === 1
                ? STRUCTURE_NAMES[sReq.structureId]
                : STRUCTURE_PLURALS[sReq.structureId]
            }`
          );
        }
        structureProgress.push({
          structureId: sReq.structureId,
          name: STRUCTURE_NAMES[sReq.structureId],
          current: cur,
          target: sReq.count,
        });
      }

      for (const sid of def.qualifyingStructures ?? []) {
        const cur = structureCounts[sid] ?? 0;
        if (cur > 0) hasAnyProgress = true;
        if (!structureProgress.some((sp) => sp.structureId === sid)) {
          structureProgress.push({
            structureId: sid,
            name: STRUCTURE_NAMES[sid],
            current: cur,
            target: 0,
          });
        }
      }

      for (const req of targetTierDef.requirements) {
        const cur = counts[req.troopId] ?? 0;
        if (cur > 0) hasAnyProgress = true;
        metWeight += Math.min(cur, req.count);
        totalWeight += req.count;
        parts.push(`${Math.min(cur, req.count)}/${req.count}`);
        const missing = Math.max(0, req.count - cur);
        if (missing > 0) {
          missingLabels.push(
            `${missing} more ${
              missing === 1 ? PLAYER_TROOPS[req.troopId].name : TROOP_PLURALS[req.troopId]
            }`
          );
        }
        troopProgress.push({
          troopId: req.troopId,
          name: PLAYER_TROOPS[req.troopId].name,
          current: cur,
          target: req.count,
        });
      }

      for (const tid of def.qualifyingTroops) {
        const cur = counts[tid] ?? 0;
        if (cur > 0) hasAnyProgress = true;
        if (!troopProgress.some((tp) => tp.troopId === tid)) {
          troopProgress.push({
            troopId: tid,
            name: PLAYER_TROOPS[tid].name,
            current: cur,
            target: 0,
          });
        }
      }

      currentPoolCount = metWeight;
      nextThresholdCount = null;
      progressText = parts.join(' · ');
      progressRatio = isMaxTier
        ? 1
        : Math.max(0, Math.min(1, metWeight / Math.max(1, totalWeight)));

      if (isMaxTier) {
        neededSummary = 'MAX TIER';
        progressDescription = 'Maximum tier unlocked.';
      } else if (!hasAnyProgress) {
        const reqList = [
          ...(targetTierDef.structureRequirements ?? []).map((sr) =>
            formatStructureCountLabel(sr.structureId, sr.count)
          ),
          ...targetTierDef.requirements.map((r) => formatTroopCountLabel(r.troopId, r.count)),
        ];
        neededSummary = `Requires ${joinWithAnd(reqList)}.`;
        progressDescription = `First tier: ${targetTierDef.label}`;
      } else if (missingLabels.length > 0) {
        neededSummary = `Need ${joinWithAnd(missingLabels)}.`;
        progressDescription = `Next tier: ${targetTierDef.label}`;
      } else {
        neededSummary = 'Ready';
        progressDescription = targetTierDef.label;
      }
    }

    const statusState: SynergyStatusState = isMaxTier
      ? 'max'
      : activeTier > 0
        ? 'active'
        : hasAnyProgress
          ? 'progressing'
          : 'unstarted';

    items.push({
      id: def.id,
      kind: def.kind,
      requirementMode: def.requirementMode,
      usesStructures: def.usesStructures,
      name: def.name,
      subtitle: def.subtitle,
      affectedLabel: def.affectedLabel,
      guideDescription: def.guideDescription,
      mechanicNote: def.mechanicNote,
      accentColor: def.accentColor,
      qualifyingTroops: def.qualifyingTroops,
      qualifyingStructures: def.qualifyingStructures,
      activeTier,
      maxTier: 3,
      isActive: activeTier > 0,
      isMaxTier,
      statusState,
      currentPoolCount,
      nextThresholdCount,
      currentSummary: activeTierDef ? activeTierDef.bonusSummary : 'Inactive',
      nextSummary: nextTierDef ? `Next (${nextTierDef.label}): ${nextTierDef.bonusSummary}` : null,
      neededSummary,
      progressDescription,
      progressText,
      progressRatio,
      troopProgress,
      structureProgress,
      tiers: def.tiers,
    });
  }

  clampAllSynergyModifiers(unitModifiersByTroop, armyModifiers, turretModifiersByStructure);

  return {
    troopCounts: counts,
    structureCounts,
    items,
    activeTiers,
    activeCount,
    unitModifiersByTroop,
    turretModifiersByStructure,
    armyModifiers,
  };
}
