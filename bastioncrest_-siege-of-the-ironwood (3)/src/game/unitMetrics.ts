import { getUnitVisualFacing, resolveUnitVisualSnapshot } from './troopSpriteSystem';
import { UnitEntity } from './types';

export type CombatAnimArchetype =
  | 'heavy_cleave'
  | 'thrust'
  | 'dual_blade'
  | 'balanced_melee'
  | 'ranged'
  | 'magic'
  | 'golem'
  | 'siege';

export interface UnitBodyAnchor {
  /** World X coordinate (relative to world origin; cameraX subtracted by renderer). */
  worldX: number;
  /** World Y coordinate relative to groundY (renderer adds groundY). */
  worldY: number;
  /** Half-width of rendered stomach/abdomen area in world units (used to clamp hit-splat spread). */
  torsoHalfW: number;
  /** Half-height of rendered stomach/abdomen area in world units (used to clamp hit-splat spread). */
  torsoHalfH: number;
  /** Visual scale of the unit sprite. */
  visualScale: number;
  /** Recommended hit-splat scale so numbers fit tiny chibi units and large bosses cleanly. */
  splatScale: number;
}

/**
 * Shared combat animation archetype resolver used by both troopRenderer and body anchoring.
 */
export function resolveCombatAnimArchetype(unit: UnitEntity): CombatAnimArchetype {
  if (unit.summonSpriteKey === 'skeleton_warrior') return 'balanced_melee';
  switch (unit.defId) {
    case 'golem':
    case 'stone_golem':
      return 'golem';
    case 'siege_engine':
    case 'fire_siege':
      return 'siege';
    case 'greatsword':
    case 'hammer_warrior':
    case 'executioner':
    case 'kingmaker':
    case 'berserker':
    case 'tank':
    case 'holy_tank':
      return 'heavy_cleave';
    case 'spearman':
    case 'spear_vanguard':
    case 'cavalry':
    case 'halberdier':
      return 'thrust';
    case 'assassin':
    case 'blade_dancer':
    case 'dagger_pair':
    case 'bear_paws':
      return 'dual_blade';
    case 'archer':
    case 'longbowman':
    case 'frost_archer':
    case 'whispering_bow':
    case 'crossbowman':
    case 'albion_crossbow':
      return 'ranged';
    case 'mage':
    case 'healer':
    case 'ice_mage':
    case 'fire_sorcerer':
    case 'stormcaller':
    case 'necromancer':
    case 'druid':
    case 'holy_staff':
      return 'magic';
    default:
      return 'balanced_melee';
  }
}

/**
 * Single source of truth for rendered unit visual scale across renderer and combat anchoring.
 */
export function getUnitVisualScale(unit: UnitEntity): number {
  if (unit.isBoss || unit.isStructure || unit.isNest) {
    return 1.16;
  }
  if (
    unit.behavior === 'golem_slam' ||
    unit.behavior === 'siege_artillery' ||
    unit.defId === 'tank' ||
    unit.defId === 'holy_tank' ||
    unit.defId === 'stone_golem' ||
    unit.defId === 'fire_siege' ||
    unit.defId === 'executioner' ||
    unit.enemyDefId === 'iron_brute' ||
    unit.enemyDefId === 'war_machine' ||
    unit.enemyDefId === 'grave_knight' ||
    unit.enemyDefId === 'arcane_warden'
  ) {
    if (unit.defId === 'holy_tank') return 1.24;
    if (unit.defId === 'stone_golem') return 1.22;
    return unit.defId === 'executioner' ? 1.26 : 1.18;
  }
  if (unit.defId === 'berserker') return 1.25;
  if (unit.defId === 'kingmaker') return 1.26;
  if (unit.defId === 'hammer_warrior') return 1.25;
  if (unit.defId === 'battle_support') return 1.24;
  if (
    unit.defId === 'paladin' ||
    unit.defId === 'halberdier' ||
    unit.defId === 'bear_paws' ||
    unit.defId === 'spear_vanguard'
  ) {
    return 1.24;
  }
  return 1.22;
}

interface RawStomachMetrics {
  localX: number;
  /** Y coordinate of the stomach/abdomen in unscaled sprite space (feet at y = 0). */
  localY: number;
  torsoHalfW: number;
  torsoHalfH: number;
  splatScale: number;
  /** Hard lower safety floor in sprite space so damage never drops to feet/ground. */
  minHeightAboveFeet: number;
}

/**
 * Measures each unit's stomach/abdomen center directly from its rendered torso bounds
 * (~34% up from waist toward shoulders — below chest, cleanly above waist/belt & feet).
 */
function getUnitStomachMetrics(unit: UnitEntity): RawStomachMetrics {
  if (unit.isBoss) {
    switch (unit.bossId) {
      case 'boss_black_gate_sovereign':
        return { localX: 2, localY: -39, torsoHalfW: 18, torsoHalfH: 13, splatScale: 1.22, minHeightAboveFeet: 18 };
      case 'boss_abyssal_tyrant':
        return { localX: 0, localY: -40, torsoHalfW: 20, torsoHalfH: 14, splatScale: 1.22, minHeightAboveFeet: 18 };
      case 'boss_iron_juggernaut':
        return { localX: 0, localY: -37, torsoHalfW: 19, torsoHalfH: 13, splatScale: 1.2, minHeightAboveFeet: 16 };
      case 'boss_oathbreaker':
        return { localX: 0, localY: -36, torsoHalfW: 17, torsoHalfH: 12, splatScale: 1.18, minHeightAboveFeet: 16 };
      case 'boss_hollow_reaper':
        return { localX: 0, localY: -39, torsoHalfW: 16, torsoHalfH: 12, splatScale: 1.18, minHeightAboveFeet: 16 };
      case 'boss_grave_king':
        return { localX: 0, localY: -35, torsoHalfW: 17, torsoHalfH: 12, splatScale: 1.18, minHeightAboveFeet: 16 };
      case 'boss_thornbound_matriarch':
        return { localX: 0, localY: -35, torsoHalfW: 15, torsoHalfH: 11, splatScale: 1.16, minHeightAboveFeet: 16 };
      case 'boss_brood_queen':
        return { localX: 5, localY: -25, torsoHalfW: 15, torsoHalfH: 9, splatScale: 1.14, minHeightAboveFeet: 12 };
      case 'boss_ashen_hound':
        return { localX: 0, localY: -23, torsoHalfW: 16, torsoHalfH: 9, splatScale: 1.12, minHeightAboveFeet: 12 };
      case 'boss_storm_wyrm':
        return { localX: 0, localY: -21, torsoHalfW: 18, torsoHalfH: 9, splatScale: 1.14, minHeightAboveFeet: 10 };
      default:
        return { localX: 0, localY: -34, torsoHalfW: 16, torsoHalfH: 12, splatScale: 1.16, minHeightAboveFeet: 16 };
    }
  }

  if (unit.isNest) {
    return { localX: 0, localY: -17, torsoHalfW: 15, torsoHalfH: 9, splatScale: 0.98, minHeightAboveFeet: 10 };
  }
  if (unit.isStructure) {
    return { localX: 0, localY: -27, torsoHalfW: 15, torsoHalfH: 11, splatScale: 1.02, minHeightAboveFeet: 14 };
  }

  if (unit.faction === 'player') {
    if (unit.summonSpriteKey === 'skeleton_warrior') {
      // Torso spans -27.4 to -15.6 -> stomach at -19.6
      return { localX: 0, localY: -19.6, torsoHalfW: 7.5, torsoHalfH: 5.5, splatScale: 0.84, minHeightAboveFeet: 11 };
    }
    switch (unit.defId) {
      case 'golem':
      case 'stone_golem':
        // Torso spans -53 to -15 -> stomach/core at -27.9
        return { localX: 0, localY: -28.0, torsoHalfW: 14, torsoHalfH: 11, splatScale: 1.06, minHeightAboveFeet: 15 };
      case 'siege_engine':
      case 'fire_siege':
        return { localX: 0, localY: -18.5, torsoHalfW: 14, torsoHalfH: 8, splatScale: 1.0, minHeightAboveFeet: 10 };
      case 'cavalry':
        // Equine barrel/saddle midline
        return { localX: 0, localY: -23.5, torsoHalfW: 11, torsoHalfH: 8, splatScale: 0.94, minHeightAboveFeet: 13 };
      case 'tank':
      case 'holy_tank':
        // Torso -30.5..-19.5 (heavy plate skirt -36.5..-19) -> abdomen -23.2
        return { localX: 0, localY: -23.2, torsoHalfW: 9.8, torsoHalfH: 7.8, splatScale: 0.96, minHeightAboveFeet: 12 };
      case 'battle_support':
        return { localX: 0, localY: -22.2, torsoHalfW: 8.6, torsoHalfH: 6.8, splatScale: 0.9, minHeightAboveFeet: 11.5 };
      case 'greatsword':
        return { localX: 0, localY: -23.2, torsoHalfW: 9.0, torsoHalfH: 7.0, splatScale: 0.92, minHeightAboveFeet: 12 };
      case 'paladin':
        return { localX: 0, localY: -23.0, torsoHalfW: 9.5, torsoHalfH: 7.5, splatScale: 0.94, minHeightAboveFeet: 12 };
      case 'halberdier':
        return { localX: 0, localY: -22.7, torsoHalfW: 9.0, torsoHalfH: 7.0, splatScale: 0.92, minHeightAboveFeet: 12 };
      case 'hammer_warrior':
        return { localX: 0, localY: -22.8, torsoHalfW: 9.5, torsoHalfH: 7.2, splatScale: 0.93, minHeightAboveFeet: 12 };
      case 'executioner':
        return { localX: 0, localY: -22.8, torsoHalfW: 9.5, torsoHalfH: 7.2, splatScale: 0.94, minHeightAboveFeet: 12 };
      case 'kingmaker':
        return { localX: 0, localY: -23.2, torsoHalfW: 9.5, torsoHalfH: 7.5, splatScale: 0.94, minHeightAboveFeet: 12 };
      case 'berserker':
        return { localX: 0, localY: -21.2, torsoHalfW: 9.0, torsoHalfH: 7.0, splatScale: 0.92, minHeightAboveFeet: 11.5 };
      case 'bear_paws':
        return { localX: 0, localY: -21.5, torsoHalfW: 9.0, torsoHalfH: 7.0, splatScale: 0.92, minHeightAboveFeet: 11.5 };
      case 'spear_vanguard':
        return { localX: 0, localY: -22.0, torsoHalfW: 8.8, torsoHalfH: 6.8, splatScale: 0.91, minHeightAboveFeet: 11.5 };
      case 'assassin':
        // Crouched torso -25.5..-13.5 -> stomach -17.6
        return { localX: 0, localY: -17.8, torsoHalfW: 7.8, torsoHalfH: 5.8, splatScale: 0.86, minHeightAboveFeet: 10.5 };
      case 'archer':
        // Crouched torso -28..-15.5 -> stomach -19.8
        return { localX: 0, localY: -19.8, torsoHalfW: 7.8, torsoHalfH: 6.0, splatScale: 0.86, minHeightAboveFeet: 11 };
      case 'frost_archer':
        // Torso -28..-15.2 -> stomach -19.6
        return { localX: 0, localY: -19.6, torsoHalfW: 7.8, torsoHalfH: 6.0, splatScale: 0.86, minHeightAboveFeet: 11 };
      case 'blade_dancer':
        // Torso -29.2..-16.8 -> stomach -21.0
        return { localX: 0, localY: -21.0, torsoHalfW: 7.8, torsoHalfH: 6.0, splatScale: 0.87, minHeightAboveFeet: 11 };
      case 'dagger_pair':
        // Torso -29.2..-16.2 -> stomach -20.6
        return { localX: 0, localY: -20.6, torsoHalfW: 7.8, torsoHalfH: 6.0, splatScale: 0.87, minHeightAboveFeet: 11 };
      case 'longbowman':
      case 'spearman':
      case 'crossbowman':
      case 'albion_crossbow':
      case 'whispering_bow':
      case 'holy_staff':
      case 'healer':
      case 'mage':
      case 'ice_mage':
      case 'fire_sorcerer':
      case 'stormcaller':
      case 'necromancer':
      case 'druid':
      case 'swordsman':
      default:
        // Standard upright infantry torso -30.5..-17.5 -> stomach -22.0
        return { localX: 0, localY: -22.0, torsoHalfW: 8.2, torsoHalfH: 6.2, splatScale: 0.88, minHeightAboveFeet: 11.5 };
    }
  }

  // Enemy units — measured directly from enemyRenderer.ts drawn torso bounds
  switch (unit.enemyDefId) {
    case 'brood_larva':
      return { localX: 0, localY: -7.0, torsoHalfW: 7.0, torsoHalfH: 4.0, splatScale: 0.78, minHeightAboveFeet: 4.5 };
    case 'broodling':
      // Ellipse centered (0, -6), rY = 5
      return { localX: 0, localY: -6.8, torsoHalfW: 7.0, torsoHalfH: 4.2, splatScale: 0.78, minHeightAboveFeet: 4.5 };
    case 'goblin_raider':
      // Torso -20..-8 -> stomach -12.1
      return { localX: 0, localY: -12.1, torsoHalfW: 7.2, torsoHalfH: 5.2, splatScale: 0.8, minHeightAboveFeet: 7.5 };
    case 'beast_runner':
    case 'swarm_beast':
      // Quadruped body ellipse centered (0, -14), rY = 6.5
      return { localX: 0, localY: -13.5, torsoHalfW: 9.0, torsoHalfH: 5.2, splatScale: 0.82, minHeightAboveFeet: 8.0 };
    case 'iron_soldier':
    case 'skeleton_warrior':
    case 'bone_archer':
    case 'arcane_apprentice':
      // Torso -26..-10 -> stomach -15.4
      return { localX: 0, localY: -15.4, torsoHalfW: 7.5, torsoHalfH: 5.5, splatScale: 0.82, minHeightAboveFeet: 9.0 };
    case 'iron_commander':
      // Torso -28..-10 -> stomach -16.1
      return { localX: 0, localY: -16.1, torsoHalfW: 8.2, torsoHalfH: 6.0, splatScale: 0.86, minHeightAboveFeet: 9.5 };
    case 'ravager':
      // Torso -29..-10 -> stomach -16.5
      return { localX: 0, localY: -16.5, torsoHalfW: 8.6, torsoHalfH: 6.2, splatScale: 0.88, minHeightAboveFeet: 9.5 };
    case 'shieldbearer':
    case 'spellguard':
      // Torso -30..-10 -> stomach -16.8
      return { localX: 0, localY: -16.8, torsoHalfW: 8.6, torsoHalfH: 6.2, splatScale: 0.88, minHeightAboveFeet: 9.5 };
    case 'revenant':
    case 'necromancer':
      // Torso -29..-11 -> stomach -17.1
      return { localX: 0, localY: -17.1, torsoHalfW: 8.2, torsoHalfH: 6.0, splatScale: 0.86, minHeightAboveFeet: 9.5 };
    case 'pack_leader':
      return { localX: 0, localY: -17.5, torsoHalfW: 8.8, torsoHalfH: 6.2, splatScale: 0.88, minHeightAboveFeet: 9.5 };
    case 'rift_creature':
    case 'hex_witch':
      return { localX: 0, localY: -19.5, torsoHalfW: 8.0, torsoHalfH: 6.2, splatScale: 0.86, minHeightAboveFeet: 10.5 };
    case 'grave_knight':
      // Torso -36..-12 -> stomach -20.2
      return { localX: 0, localY: -20.2, torsoHalfW: 10.5, torsoHalfH: 8.0, splatScale: 0.96, minHeightAboveFeet: 11.5 };
    case 'gate_fiend':
      // Torso ellipse (1, -24), rY = 10 -> abdomen -21.0
      return { localX: 1, localY: -21.0, torsoHalfW: 9.0, torsoHalfH: 7.5, splatScale: 0.92, minHeightAboveFeet: 11.5 };
    case 'iron_brute':
      // Torso -38..-13 -> stomach -21.5
      return { localX: 0, localY: -21.5, torsoHalfW: 11.5, torsoHalfH: 8.5, splatScale: 0.98, minHeightAboveFeet: 12.0 };
    case 'arcane_warden':
      return { localX: 0, localY: -23.0, torsoHalfW: 10.5, torsoHalfH: 8.0, splatScale: 0.96, minHeightAboveFeet: 12.5 };
    case 'abyssal_knight':
      // Torso -39..-18 -> stomach -25.1
      return { localX: 0, localY: -25.1, torsoHalfW: 10.0, torsoHalfH: 7.8, splatScale: 0.96, minHeightAboveFeet: 13.0 };
    case 'war_machine':
      return { localX: 0, localY: -18.5, torsoHalfW: 14.0, torsoHalfH: 8.0, splatScale: 1.0, minHeightAboveFeet: 10.0 };
    default:
      if (unit.radius >= 16) {
        return { localX: 0, localY: -17.5, torsoHalfW: 8.8, torsoHalfH: 6.5, splatScale: 0.88, minHeightAboveFeet: 9.5 };
      }
      return { localX: 0, localY: -15.4, torsoHalfW: 7.5, torsoHalfH: 5.5, splatScale: 0.82, minHeightAboveFeet: 9.0 };
  }
}

/**
 * Computes the rendered center of a unit's stomach/abdomen in world coordinates
 * (worldY is relative to groundY so renderer adds groundY directly), following the
 * exact same bob, hit recoil, lunge, crouch, hover, and death pose transforms as drawUnit.
 */
export function getUnitBodyAnchor(unit: UnitEntity, time = 0): UnitBodyAnchor {
  const isPlayer = unit.faction === 'player';
  const facing = getUnitVisualFacing(unit);
  const visualScale = getUnitVisualScale(unit);
  const metrics = getUnitStomachMetrics(unit);

  const isDying = unit.animState === 'dying';
  const isAirborne = unit.yOffset < -10;
  const deathDuration = unit.isBoss ? 0.85 : 0.45;
  const deathProgress = isDying ? Math.min(1, 1 - Math.max(0, unit.deathTimer) / deathDuration) : 0;

  const visualSnap = isPlayer ? resolveUnitVisualSnapshot(unit, time) : null;
  const stride = unit.animState === 'march' ? Math.sin(unit.walkPhase) : 0;
  const runBoost = visualSnap ? 1 + visualSnap.runIntensity * 0.25 : 1;
  const bob =
    unit.animState === 'march' && !isAirborne && !isDying
      ? Math.abs(Math.cos(unit.walkPhase)) * 2.2 * runBoost
      : 0;

  const isHeavyHitResist =
    unit.defId === 'golem' ||
    unit.defId === 'siege_engine' ||
    unit.defId === 'tank' ||
    unit.defId === 'paladin' ||
    unit.defId === 'kingmaker';
  const recoilScale = isHeavyHitResist ? 0.52 : 1.0;
  const hitRecoilRot =
    isPlayer && visualSnap && !isDying
      ? -0.135 * recoilScale * visualSnap.hitRecoil
      : unit.hitFlashTimer > 0 && !isDying
        ? -0.1 * recoilScale
        : 0;
  const hitKnockX =
    isPlayer && visualSnap && !isDying ? -3.0 * recoilScale * visualSnap.hitRecoil : 0;

  // Inner sprite-space point starting at the measured stomach/abdomen center
  let px = metrics.localX;
  let py = metrics.localY;

  // Match drawPlayerTroopSprite local pose kinematics (scale -> rotate -> translate in sprite space)
  if (isPlayer && visualSnap) {
    const archetype = resolveCombatAnimArchetype(unit);
    const deathCollapse = visualSnap.deathCollapse;
    let tx = 0;
    let ty = 0;
    let rot = 0;
    let sx = 1;
    let sy = 1;

    if (deathCollapse > 0.001) {
      if (unit.summonSpriteKey === 'skeleton_warrior') {
        tx = -deathCollapse * 2.0;
        ty = deathCollapse * 7.5;
        rot = -deathCollapse * 1.05;
        sx = 1 + deathCollapse * 0.22;
        sy = Math.max(0.28, 1 - deathCollapse * 0.72);
      } else if (archetype === 'golem') {
        ty = deathCollapse * 11.0;
        rot = deathCollapse * 0.22;
        sx = 1 + deathCollapse * 0.22;
        sy = Math.max(0.45, 1 - deathCollapse * 0.52);
      } else if (archetype === 'siege') {
        tx = deathCollapse * 4.5;
        ty = deathCollapse * 4.5;
        rot = deathCollapse * 0.36;
        sx = 1 + deathCollapse * 0.08;
        sy = Math.max(0.65, 1 - deathCollapse * 0.35);
      } else if (archetype === 'magic') {
        tx = -deathCollapse * 1.5;
        ty = -deathCollapse * 10.5;
        sx = Math.max(0.68, 1 - deathCollapse * 0.26);
        sy = 1 + deathCollapse * 0.14;
      } else if (
        archetype === 'heavy_cleave' ||
        unit.defId === 'paladin' ||
        unit.defId === 'halberdier' ||
        unit.defId === 'cavalry'
      ) {
        tx = -deathCollapse * 3.8;
        ty = deathCollapse * 4.2;
        rot = -deathCollapse * 0.92;
        sx = 1 + deathCollapse * 0.14;
        sy = Math.max(0.46, 1 - deathCollapse * 0.52);
      } else {
        const hop = Math.sin(Math.min(1, deathCollapse * 1.35) * Math.PI) * -7.5;
        tx = -deathCollapse * 8.5;
        ty = hop + deathCollapse * 3.0;
        rot = -deathCollapse * 1.18;
        sx = 1 + deathCollapse * 0.12;
        sy = Math.max(0.44, 1 - deathCollapse * 0.52);
      }
    } else {
      const attackProgress =
        unit.animState === 'windup' || unit.animState === 'attack'
          ? Math.max(0, Math.min(1, 1 - unit.attackTimer / Math.max(0.05, unit.attackCycleDuration)))
          : 0;
      let windupT = 0;
      let execSnap = 0;
      if (unit.animState === 'windup') {
        windupT = Math.max(0, Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio)));
      } else if (unit.animState === 'attack') {
        const attackT = Math.max(
          0,
          Math.min(1, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio))
        );
        execSnap = attackT < 0.65 ? Math.sin((attackT / 0.65) * Math.PI) : 0;
      }

      if (archetype === 'golem') {
        if (unit.animState === 'windup') {
          const coil = Math.sin(windupT * Math.PI * 0.5);
          rot = -coil * 0.11;
          ty = -coil * 2.5;
        } else if (unit.animState === 'attack') {
          rot = execSnap * 0.16;
          tx = execSnap * 5.2;
          ty = execSnap * 2.2;
        }
      } else if (archetype === 'siege') {
        if (unit.animState === 'attack') {
          tx = -execSnap * 2.8;
          rot = -execSnap * 0.045;
        }
      } else {
        const absStride = Math.abs(stride * (1 + (visualSnap.runIntensity > 0.05 ? visualSnap.runIntensity * 0.22 : 0)));
        if (visualSnap.runIntensity > 0.04) {
          rot += visualSnap.runIntensity * 0.1;
          sx *= 1 - absStride * 0.03;
          sy *= 1 + absStride * 0.05;
        } else if (unit.animState === 'march') {
          sx *= 1 - absStride * 0.022;
          sy *= 1 + absStride * 0.038;
        } else if (visualSnap.state === 'idle' || unit.animState === 'recover') {
          sx *= 1 - visualSnap.idleBreath * 0.015;
          sy *= 1 + visualSnap.idleBreath * 0.026;
        }

        if (unit.animState === 'windup') {
          const coil = Math.sin(windupT * Math.PI * 0.5);
          if (archetype === 'heavy_cleave') {
            rot -= coil * 0.14;
            tx -= coil * 2.4;
            sx *= 1 + coil * 0.11;
            sy *= 1 - coil * 0.11;
          } else if (archetype === 'thrust') {
            rot -= coil * 0.09;
            tx -= coil * 3.0;
            sx *= 1 + coil * 0.08;
            sy *= 1 - coil * 0.06;
          } else if (archetype === 'dual_blade') {
            rot += coil * 0.08;
            tx -= coil * 1.8;
            sx *= 1 + coil * 0.1;
            sy *= 1 - coil * 0.1;
          } else if (archetype === 'ranged') {
            rot -= coil * 0.06;
            tx -= coil * 1.2;
            sx *= 1 + coil * 0.035;
            sy *= 1 - coil * 0.025;
          } else if (archetype === 'magic') {
            ty -= coil * 4.4;
            sx *= 1 - coil * 0.04;
            sy *= 1 + coil * 0.08;
          } else {
            rot -= coil * 0.1;
            tx -= coil * 1.6;
            sx *= 1 + coil * 0.08;
            sy *= 1 - coil * 0.07;
          }
        } else if (unit.animState === 'attack') {
          if (archetype === 'heavy_cleave') {
            rot += execSnap * 0.16;
            tx += execSnap * 4.6;
            sx *= 1 - execSnap * 0.06;
            sy *= 1 + execSnap * 0.09;
          } else if (archetype === 'thrust') {
            rot += execSnap * 0.12;
            tx += execSnap * (unit.defId === 'cavalry' ? 6.5 : 4.8);
            sx *= 1 + execSnap * 0.06;
            sy *= 1 - execSnap * 0.05;
          } else if (archetype === 'dual_blade') {
            rot += execSnap * 0.18;
            tx += execSnap * 4.2;
            sx *= 1 - execSnap * 0.04;
            sy *= 1 + execSnap * 0.07;
          } else if (archetype === 'ranged') {
            rot -= execSnap * 0.075;
            tx -= execSnap * 2.4;
            sx *= 1 + execSnap * 0.04;
            sy *= 1 - execSnap * 0.02;
          } else if (archetype === 'magic') {
            ty -= execSnap * 4.8;
            rot += execSnap * 0.06;
            sx *= 1 + execSnap * 0.06;
            sy *= 1 + execSnap * 0.04;
          } else {
            rot += execSnap * 0.13;
            tx += execSnap * 3.2;
            sx *= 1 - execSnap * 0.055;
            sy *= 1 + execSnap * 0.075;
          }
        }

        if (visualSnap.hitRecoil > 0.01) {
          sx *= 1 + visualSnap.hitRecoil * 0.09;
          sy *= 1 - visualSnap.hitRecoil * 0.075;
        }
      }
    }

    // Apply inner sprite transform: scale -> rotate -> translate
    const sxPx = px * sx;
    const syPy = py * sy;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    px = sxPx * cosR - syPy * sinR + tx;
    py = sxPx * sinR + syPy * cosR + ty;
  }

  // Apply drawUnit outer sprite transform: hitRecoil rotate -> scale(facing*visualScale, visualScale) -> translate
  if (hitRecoilRot !== 0) {
    const cosH = Math.cos(hitRecoilRot);
    const sinH = Math.sin(hitRecoilRot);
    const rpx = px * cosH - py * sinH;
    const rpy = px * sinH + py * cosH;
    px = rpx;
    py = rpy;
  }

  let worldX = unit.x + hitKnockX * facing + px * facing * visualScale;
  let worldY = unit.laneY + unit.yOffset - bob * visualScale + py * visualScale;

  // Match enemy dying rotation/drop in drawUnit (lines 1130-1133) while staying above ground
  if (isDying && !isPlayer) {
    const relX = worldX - unit.x;
    const relY = worldY - unit.laneY;
    const dRot = facing * -deathProgress * 1.25;
    const cosD = Math.cos(dRot);
    const sinD = Math.sin(dRot);
    worldX = unit.x + (relX * cosD - relY * sinD);
    worldY = unit.laneY + (relX * sinD + relY * cosD) + deathProgress * 12 * visualScale;
  }

  // Hard safety clamp: damage number can NEVER sit at/below the unit's feet on the ground
  const maxAllowedWorldY = unit.laneY + unit.yOffset - metrics.minHeightAboveFeet * visualScale;
  if (worldY > maxAllowedWorldY) {
    worldY = maxAllowedWorldY;
  }

  return {
    worldX,
    worldY,
    torsoHalfW: metrics.torsoHalfW * visualScale,
    torsoHalfH: metrics.torsoHalfH * visualScale,
    visualScale,
    splatScale: metrics.splatScale,
  };
}
