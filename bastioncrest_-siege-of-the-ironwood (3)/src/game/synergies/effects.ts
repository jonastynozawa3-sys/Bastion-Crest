import { ConstructionStructureId, TroopId } from '../types';
import { SYNERGY_BALANCE, SYNERGY_CAPS } from './definitions';
import {
  ArmySynergyModifiers,
  SynergyEconomyLedger,
  SynergyId,
  TurretSynergyModifiers,
  UnitSynergyModifiers,
} from './types';

export const ALL_TROOP_IDS: readonly TroopId[] = [
  'swordsman',
  'spearman',
  'archer',
  'cavalry',
  'healer',
  'assassin',
  'mage',
  'tank',
  'siege_engine',
  'golem',
  'greatsword',
  'longbowman',
  'berserker',
  'blade_dancer',
  'executioner',
  'ice_mage',
  'fire_sorcerer',
  'stormcaller',
  'necromancer',
  'druid',
  'crossbowman',
  'frost_archer',
  'paladin',
  'halberdier',
  'hammer_warrior',
  'bear_paws',
  'albion_crossbow',
  'whispering_bow',
  'dagger_pair',
  'holy_staff',
  'spear_vanguard',
  'kingmaker',
  'battle_support',
  'stone_golem',
  'holy_tank',
  'fire_siege',
];

export const RECRUITER_TROOP_IDS: readonly TroopId[] = [
  'swordsman',
  'spearman',
  'archer',
  'cavalry',
  'assassin',
  'berserker',
  'blade_dancer',
  'crossbowman',
  'frost_archer',
  'halberdier',
  'albion_crossbow',
  'whispering_bow',
  'dagger_pair',
  'spear_vanguard',
  'battle_support',
];

export const HEAVY_SUPPORT_TROOP_IDS: readonly TroopId[] = [
  'healer',
  'mage',
  'tank',
  'siege_engine',
  'golem',
  'executioner',
  'ice_mage',
  'fire_sorcerer',
  'stormcaller',
  'necromancer',
  'druid',
  'paladin',
  'hammer_warrior',
  'bear_paws',
  'holy_staff',
  'kingmaker',
  'stone_golem',
  'holy_tank',
  'fire_siege',
];

export const ALL_STRUCTURE_IDS: readonly ConstructionStructureId[] = ['archer_turret'];

export function createEmptyUnitSynergyModifiers(): UnitSynergyModifiers {
  return {
    maxHpBonusPct: 0,
    armorBonus: 0,
    knockbackResistBonus: 0,
    attackSpeedPct: 0,
    attackRangePct: 0,
    moveSpeedPct: 0,
    splashRadiusPct: 0,
    chargeDamageBonusPct: 0,
    structureDamageBonusPct: 0,
    abilityCooldownReductionPct: 0,
    damageBonusPct: 0,
    magicDamageBonusPct: 0,
    specialAttackBonusPct: 0,
    cleaveDamageBonusPct: 0,
    damageVsRangedPct: 0,
    damageVsSupportPct: 0,
    damageVsLargeEliteBossPct: 0,
    combinedArmsDamageBonusPct: 0,
    damageReductionPct: 0,
    vanguardDamageReductionPct: 0,
    formationDamageReductionPct: 0,
    bodyguardDamageReductionPct: 0,
    lowHpDamageReductionPct: 0,
    lowHpArmorBonus: 0,
    healEffectivenessPct: 0,
    incomingHealBonusPct: 0,
  };
}

export function createEmptyTurretSynergyModifiers(): TurretSynergyModifiers {
  return {
    attackSpeedPct: 0,
    attackRangePct: 0,
    damageBonusPct: 0,
  };
}

export function createEmptyStructureCounts(): Record<ConstructionStructureId, number> {
  return {
    archer_turret: 0,
  };
}

export function createEmptyArmySynergyModifiers(): ArmySynergyModifiers {
  return {
    energyRegenBonus: 0,
    maxEnergyBonus: 0,
    cooldownReductionPct: 0,
    abilityCooldownReductionPct: 0,
    troopEnergyCostDiscount: {},
    cleanseWeakenLevel: 0,
    rallyBannerInterval: 0,
    rallyBannerDuration: 0,
    rallyBannerMoveSpeedPct: 0,
    rallyBannerAttackSpeedPct: 0,
    quartermasterIronBonus: 0,
    treasureHuntersArcaneBonus: 0,
    tradeNetworkTier: 0,
    tradeNetworkConvoySurgeCumulative: 0,
    spoilsEnergyPerEnemy: 0,
    spoilsEnergyBattleCap: 0,
    royalTreasuryTier: 0,
    royalTreasuryBonusIron: 0,
  };
}

export function createEmptyTroopCounts(): Record<TroopId, number> {
  return {
    swordsman: 0,
    spearman: 0,
    archer: 0,
    cavalry: 0,
    healer: 0,
    assassin: 0,
    mage: 0,
    tank: 0,
    siege_engine: 0,
    golem: 0,
    greatsword: 0,
    longbowman: 0,
    berserker: 0,
    blade_dancer: 0,
    executioner: 0,
    ice_mage: 0,
    fire_sorcerer: 0,
    stormcaller: 0,
    necromancer: 0,
    druid: 0,
    crossbowman: 0,
    frost_archer: 0,
    paladin: 0,
    halberdier: 0,
    hammer_warrior: 0,
    bear_paws: 0,
    albion_crossbow: 0,
    whispering_bow: 0,
    dagger_pair: 0,
    holy_staff: 0,
    spear_vanguard: 0,
    kingmaker: 0,
    battle_support: 0,
    stone_golem: 0,
    holy_tank: 0,
    fire_siege: 0,
  };
}

export function createInitialEconomyLedger(): SynergyEconomyLedger {
  return {
    paidTradeNetworkEnergyTotal: 0,
    highestQuartermasterIron: 0,
    highestTreasureArcane: 0,
    highestTradeNetworkTier: 0,
    spoilsEnergyEarned: 0,
    rallyBannerTimer: 0,
  };
}

function addCostDiscount(
  map: Partial<Record<TroopId, number>>,
  troopId: TroopId,
  discount: number
) {
  map[troopId] = (map[troopId] ?? 0) + discount;
}

/**
 * Applies ONE active tier (1 | 2 | 3) for a given synergy ID.
 * Higher tiers replace lower tiers rather than stacking.
 */
export function applySynergyTierModifiers(
  id: SynergyId,
  tier: 1 | 2 | 3,
  unitMods: Record<TroopId, UnitSynergyModifiers>,
  armyMods: ArmySynergyModifiers,
  turretMods?: Record<ConstructionStructureId, TurretSynergyModifiers>
): void {
  const idx = tier - 1;

  switch (id) {
    /* -------------------------- 1. BASIC (8) --------------------------- */
    case 'infantry': {
      const hp = SYNERGY_BALANCE.infantry.hpPct[idx];
      const kb = SYNERGY_BALANCE.infantry.kbResist[idx];
      for (const tid of ['swordsman', 'spearman'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].knockbackResistBonus += kb;
      }
      return;
    }
    case 'ranged': {
      const atkSpd = SYNERGY_BALANCE.ranged.atkSpdPct[idx];
      for (const tid of [
        'archer',
        'longbowman',
        'crossbowman',
        'frost_archer',
        'albion_crossbow',
        'whispering_bow',
      ] as const) {
        unitMods[tid].attackSpeedPct += atkSpd;
      }
      return;
    }
    case 'cavalry': {
      unitMods.cavalry.moveSpeedPct += SYNERGY_BALANCE.cavalry.movePct[idx];
      unitMods.cavalry.chargeDamageBonusPct += SYNERGY_BALANCE.cavalry.chargeDmgPct[idx];
      return;
    }
    case 'assassin': {
      unitMods.assassin.damageBonusPct += SYNERGY_BALANCE.assassin.dmgPct[idx];
      unitMods.assassin.damageVsRangedPct += SYNERGY_BALANCE.assassin.vsRangedPct[idx];
      return;
    }
    case 'arcane': {
      for (const tid of [
        'mage',
        'ice_mage',
        'fire_sorcerer',
        'stormcaller',
        'necromancer',
        'druid',
      ] as const) {
        unitMods[tid].magicDamageBonusPct += SYNERGY_BALANCE.arcane.magicDmgPct[idx];
        unitMods[tid].splashRadiusPct += SYNERGY_BALANCE.arcane.splashPct[idx];
      }
      return;
    }
    case 'support': {
      for (const tid of ['healer', 'holy_staff'] as const) {
        unitMods[tid].healEffectivenessPct += SYNERGY_BALANCE.support.healPct[idx];
      }
      return;
    }
    case 'heavy': {
      const arm = SYNERGY_BALANCE.heavy.armor[idx];
      const hp = SYNERGY_BALANCE.heavy.hpPct[idx];
      for (const tid of ['tank', 'golem'] as const) {
        unitMods[tid].armorBonus += arm;
        unitMods[tid].maxHpBonusPct += hp;
      }
      return;
    }
    case 'siege': {
      unitMods.siege_engine.structureDamageBonusPct += SYNERGY_BALANCE.siege.structDmgPct[idx];
      unitMods.siege_engine.attackSpeedPct += SYNERGY_BALANCE.siege.atkSpdPct[idx];
      return;
    }

    /* ------------------------- 2. ECONOMIC (7) ------------------------- */
    case 'quartermaster': {
      armyMods.quartermasterIronBonus = Math.max(
        armyMods.quartermasterIronBonus,
        SYNERGY_BALANCE.quartermaster.iron[idx]
      );
      return;
    }
    case 'treasure_hunters': {
      armyMods.treasureHuntersArcaneBonus = Math.max(
        armyMods.treasureHuntersArcaneBonus,
        SYNERGY_BALANCE.treasure_hunters.arcane[idx]
      );
      return;
    }
    case 'trade_network': {
      if (tier > armyMods.tradeNetworkTier) {
        armyMods.tradeNetworkTier = tier;
      }
      armyMods.tradeNetworkConvoySurgeCumulative = Math.max(
        armyMods.tradeNetworkConvoySurgeCumulative,
        SYNERGY_BALANCE.trade_network.convoyPulseCumulative[idx]
      );
      return;
    }
    case 'recruiters': {
      const disc = SYNERGY_BALANCE.recruiters.costDiscount[idx];
      for (const tid of RECRUITER_TROOP_IDS) {
        addCostDiscount(armyMods.troopEnergyCostDiscount, tid, disc);
      }
      return;
    }
    case 'spoils_of_war': {
      armyMods.spoilsEnergyPerEnemy = Math.max(
        armyMods.spoilsEnergyPerEnemy,
        SYNERGY_BALANCE.spoils_of_war.energyPerKill[idx]
      );
      armyMods.spoilsEnergyBattleCap = Math.max(
        armyMods.spoilsEnergyBattleCap,
        SYNERGY_BALANCE.spoils_of_war.battleCap[idx]
      );
      return;
    }
    case 'provisioners': {
      const baseDisc = SYNERGY_BALANCE.provisioners.armyCostDiscount[idx];
      const heavySupDisc = SYNERGY_BALANCE.provisioners.heavySupportCostDiscount[idx];
      for (const tid of ALL_TROOP_IDS) {
        const isHeavySup = HEAVY_SUPPORT_TROOP_IDS.includes(tid);
        addCostDiscount(armyMods.troopEnergyCostDiscount, tid, isHeavySup ? heavySupDisc : baseDisc);
      }
      return;
    }
    case 'royal_treasury': {
      armyMods.royalTreasuryTier = tier;
      armyMods.royalTreasuryBonusIron = SYNERGY_BALANCE.royal_treasury.lowLossIronBonus[idx];
      return;
    }

    /* ---------------------- 3. ARMY UTILITY (10) ----------------------- */
    case 'commanders': {
      const spd = SYNERGY_BALANCE.commanders.atkSpdPct[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'scouts': {
      const mv = SYNERGY_BALANCE.scouts.movePct[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].moveSpeedPct += mv;
      }
      return;
    }
    case 'field_medics': {
      const healInc = SYNERGY_BALANCE.field_medics.incomingHealPct[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].incomingHealBonusPct += healInc;
      }
      if (tier >= 2) {
        armyMods.cleanseWeakenLevel = Math.max(
          armyMods.cleanseWeakenLevel,
          tier === 2 ? 1 : 2
        ) as 0 | 1 | 2;
      }
      return;
    }
    case 'formation_masters': {
      const dr = SYNERGY_BALANCE.formation_masters.dmgReductionPct[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].formationDamageReductionPct += dr;
      }
      return;
    }
    case 'war_drummers': {
      const deployCd = SYNERGY_BALANCE.war_drummers.deployCdRedPct[idx];
      const abilityCd = SYNERGY_BALANCE.war_drummers.abilityCdRedPct[idx];
      armyMods.cooldownReductionPct += deployCd;
      armyMods.abilityCooldownReductionPct += abilityCd;
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].abilityCooldownReductionPct += abilityCd;
      }
      return;
    }
    case 'rallying_banner': {
      armyMods.rallyBannerInterval = SYNERGY_BALANCE.rallying_banner.interval[idx];
      armyMods.rallyBannerDuration = SYNERGY_BALANCE.rallying_banner.duration[idx];
      armyMods.rallyBannerMoveSpeedPct = SYNERGY_BALANCE.rallying_banner.movePct[idx];
      armyMods.rallyBannerAttackSpeedPct = SYNERGY_BALANCE.rallying_banner.atkSpdPct[idx];
      return;
    }
    case 'engineers': {
      unitMods.siege_engine.attackSpeedPct += SYNERGY_BALANCE.engineers.atkSpdPct[idx];
      unitMods.siege_engine.structureDamageBonusPct += SYNERGY_BALANCE.engineers.structDmgPct[idx];
      unitMods.siege_engine.attackRangePct += SYNERGY_BALANCE.engineers.rangePct[idx];
      return;
    }
    case 'bodyguards': {
      const dr = SYNERGY_BALANCE.bodyguards.dmgReductionPct[idx];
      for (const tid of [
        'archer',
        'longbowman',
        'crossbowman',
        'frost_archer',
        'albion_crossbow',
        'whispering_bow',
        'mage',
        'healer',
        'holy_staff',
        'siege_engine',
        'ice_mage',
        'fire_sorcerer',
        'stormcaller',
        'necromancer',
        'druid',
      ] as const) {
        unitMods[tid].bodyguardDamageReductionPct += dr;
      }
      return;
    }
    case 'survivors': {
      const dr = SYNERGY_BALANCE.survivors.dmgReductionPct[idx];
      const arm = SYNERGY_BALANCE.survivors.armorBonus[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].lowHpDamageReductionPct += dr;
        unitMods[tid].lowHpArmorBonus += arm;
      }
      return;
    }
    case 'logistics_corps': {
      armyMods.maxEnergyBonus += SYNERGY_BALANCE.logistics_corps.maxEnergy[idx];
      armyMods.energyRegenBonus += SYNERGY_BALANCE.logistics_corps.regenPerSec[idx];
      return;
    }

    /* ------------------- 4. SPECIAL COMBINATIONS (10) ------------------ */
    case 'vanguard_protectors': {
      unitMods.archer.vanguardDamageReductionPct += SYNERGY_BALANCE.vanguard_protectors.dmgReductionPct[idx];
      return;
    }
    case 'arcane_guardians': {
      unitMods.mage.damageReductionPct += SYNERGY_BALANCE.arcane_guardians.dmgReductionPct[idx];
      unitMods.mage.magicDamageBonusPct += SYNERGY_BALANCE.arcane_guardians.magicDmgPct[idx];
      return;
    }
    case 'combined_arms': {
      const bonus = SYNERGY_BALANCE.combined_arms.multiTypeDmgPct[idx];
      for (const tid of ['spearman', 'cavalry', 'archer'] as const) {
        unitMods[tid].combinedArmsDamageBonusPct += bonus;
      }
      return;
    }
    case 'sacred_vanguard': {
      const healInc = SYNERGY_BALANCE.sacred_vanguard.incomingHealPct[idx];
      const dr = SYNERGY_BALANCE.sacred_vanguard.dmgReductionPct[idx];
      for (const tid of ['swordsman', 'tank'] as const) {
        unitMods[tid].incomingHealBonusPct += healInc;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'death_from_the_flanks': {
      const bonus = SYNERGY_BALANCE.death_from_the_flanks.vsRangedSupportPct[idx];
      for (const tid of ['assassin', 'cavalry'] as const) {
        unitMods[tid].damageVsRangedPct += bonus;
        unitMods[tid].damageVsSupportPct += bonus;
      }
      return;
    }
    case 'arcane_barrage': {
      const spd = SYNERGY_BALANCE.arcane_barrage.atkSpdPct[idx];
      for (const tid of ['mage', 'archer'] as const) {
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'siege_escort': {
      unitMods.siege_engine.damageReductionPct += SYNERGY_BALANCE.siege_escort.dmgReductionPct[idx];
      unitMods.siege_engine.structureDamageBonusPct += SYNERGY_BALANCE.siege_escort.structDmgPct[idx];
      return;
    }
    case 'monster_slayers': {
      const bonus = SYNERGY_BALANCE.monster_slayers.vsLargeEliteBossPct[idx];
      for (const tid of ['spearman', 'archer', 'mage'] as const) {
        unitMods[tid].damageVsLargeEliteBossPct += bonus;
      }
      return;
    }
    case 'ancient_covenant': {
      unitMods.golem.incomingHealBonusPct += SYNERGY_BALANCE.ancient_covenant.incomingHealPct[idx];
      const spec = SYNERGY_BALANCE.ancient_covenant.specialAtkPct[idx];
      unitMods.golem.specialAttackBonusPct += spec;
      unitMods.golem.splashRadiusPct += Math.round(spec * 60) / 100;
      return;
    }
    case 'royal_formation': {
      const spd = SYNERGY_BALANCE.royal_formation.atkSpdPct[idx];
      const dr = SYNERGY_BALANCE.royal_formation.dmgReductionPct[idx];
      const heal = SYNERGY_BALANCE.royal_formation.healPct[idx];
      for (const tid of ALL_TROOP_IDS) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].damageReductionPct += dr;
        unitMods[tid].incomingHealBonusPct += heal;
      }
      unitMods.healer.healEffectivenessPct += heal;
      unitMods.holy_staff.healEffectivenessPct += heal;
      return;
    }
    case 'heavy_blades': {
      unitMods.greatsword.cleaveDamageBonusPct += SYNERGY_BALANCE.heavy_blades.cleavePct[idx];
      unitMods.swordsman.maxHpBonusPct += SYNERGY_BALANCE.heavy_blades.swordsmanHpPct[idx];
      return;
    }
    case 'defensive_works': {
      if (turretMods) {
        turretMods.archer_turret.attackSpeedPct += SYNERGY_BALANCE.defensive_works.atkSpdPct[idx];
        turretMods.archer_turret.attackRangePct += SYNERGY_BALANCE.defensive_works.rangePct[idx];
        turretMods.archer_turret.damageBonusPct += SYNERGY_BALANCE.defensive_works.dmgPct[idx];
      }
      return;
    }

    /* ---------------------- PAGE 1 CORE SYNERGIES (7) ---------------------- */
    case 'page1_ironwall_formation': {
      const hp = SYNERGY_BALANCE.page1_ironwall_formation.hpPct[idx];
      const armor = SYNERGY_BALANCE.page1_ironwall_formation.armor[idx];
      const dr = SYNERGY_BALANCE.page1_ironwall_formation.dmgReductionPct[idx];
      for (const tid of ['swordsman', 'spearman', 'tank'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].armorBonus += armor;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'page1_deadeye_brotherhood': {
      const dmg = SYNERGY_BALANCE.page1_deadeye_brotherhood.dmgPct[idx];
      const vsBoss = SYNERGY_BALANCE.page1_deadeye_brotherhood.vsLargeEliteBossPct[idx];
      for (const tid of ['archer', 'longbowman'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].damageVsLargeEliteBossPct += vsBoss;
      }
      return;
    }
    case 'page1_breakthrough_legion': {
      const move = SYNERGY_BALANCE.page1_breakthrough_legion.movePct[idx];
      const charge = SYNERGY_BALANCE.page1_breakthrough_legion.chargeDmgPct[idx];
      const vsRanged = SYNERGY_BALANCE.page1_breakthrough_legion.vsRangedPct[idx];
      for (const tid of ['cavalry', 'assassin', 'spearman'] as const) {
        unitMods[tid].moveSpeedPct += move;
        unitMods[tid].damageVsRangedPct += vsRanged;
      }
      unitMods.cavalry.chargeDamageBonusPct += charge;
      return;
    }
    case 'page1_colossal_guardians': {
      const kb = SYNERGY_BALANCE.page1_colossal_guardians.kbResist[idx];
      const dr = SYNERGY_BALANCE.page1_colossal_guardians.dmgReductionPct[idx];
      const vsBoss = SYNERGY_BALANCE.page1_colossal_guardians.vsLargeEliteBossPct[idx];
      for (const tid of ['golem', 'tank'] as const) {
        unitMods[tid].knockbackResistBonus += kb;
        unitMods[tid].damageReductionPct += dr;
        unitMods[tid].damageVsLargeEliteBossPct += vsBoss;
      }
      return;
    }
    case 'page1_siege_convoy': {
      const structDmg = SYNERGY_BALANCE.page1_siege_convoy.structDmgPct[idx];
      const dr = SYNERGY_BALANCE.page1_siege_convoy.escortDmgReductionPct[idx];
      const hp = SYNERGY_BALANCE.page1_siege_convoy.escortHpPct[idx];
      unitMods.siege_engine.structureDamageBonusPct += structDmg;
      for (const tid of ['greatsword', 'spearman'] as const) {
        unitMods[tid].damageReductionPct += dr;
        unitMods[tid].maxHpBonusPct += hp;
      }
      return;
    }
    case 'page1_battlefield_restoration': {
      const heal = SYNERGY_BALANCE.page1_battlefield_restoration.healPct[idx];
      const incoming = SYNERGY_BALANCE.page1_battlefield_restoration.incomingHealPct[idx];
      const dr = SYNERGY_BALANCE.page1_battlefield_restoration.frontlineDmgReductionPct[idx];
      unitMods.healer.healEffectivenessPct += heal;
      for (const tid of ['spearman', 'golem'] as const) {
        unitMods[tid].incomingHealBonusPct += incoming;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'page1_arcane_war_council': {
      const magicDmg = SYNERGY_BALANCE.page1_arcane_war_council.magicDmgPct[idx];
      const cleave = SYNERGY_BALANCE.page1_arcane_war_council.cleavePct[idx];
      const rangedDmg = SYNERGY_BALANCE.page1_arcane_war_council.rangedDmgPct[idx];
      unitMods.mage.magicDamageBonusPct += magicDmg;
      unitMods.greatsword.cleaveDamageBonusPct += cleave;
      unitMods.longbowman.damageBonusPct += rangedDmg;
      return;
    }

    /* ---------------- PAGE 1 CORE EXPANSION SYNERGIES (27) ---------------- */
    case 'page1_unbreakable_vanguard': {
      const b = SYNERGY_BALANCE.page1_unbreakable_vanguard;
      for (const tid of ['swordsman', 'spearman', 'greatsword'] as const) {
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
        unitMods[tid].knockbackResistBonus += b.kbResist[idx];
      }
      unitMods.greatsword.cleaveDamageBonusPct += b.cleavePct[idx];
      return;
    }
    case 'page1_shield_wall_formation': {
      const b = SYNERGY_BALANCE.page1_shield_wall_formation;
      for (const tid of ['swordsman', 'tank'] as const) {
        unitMods[tid].armorBonus += b.armor[idx];
        unitMods[tid].damageReductionPct += b.dmgReductionPct[idx];
        unitMods[tid].knockbackResistBonus += b.kbResist[idx];
      }
      return;
    }
    case 'page1_steel_brotherhood': {
      const b = SYNERGY_BALANCE.page1_steel_brotherhood;
      for (const tid of ['swordsman', 'greatsword'] as const) {
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
        unitMods[tid].damageBonusPct += b.dmgPct[idx];
        unitMods[tid].armorBonus += b.armor[idx];
      }
      return;
    }
    case 'page1_spearhead_formation': {
      const b = SYNERGY_BALANCE.page1_spearhead_formation;
      for (const tid of ['spearman', 'cavalry'] as const) {
        unitMods[tid].moveSpeedPct += b.movePct[idx];
        unitMods[tid].damageVsLargeEliteBossPct += b.vsLargeEliteBossPct[idx];
      }
      unitMods.cavalry.chargeDamageBonusPct += b.chargeDmgPct[idx];
      return;
    }
    case 'page1_last_stand_legion': {
      const b = SYNERGY_BALANCE.page1_last_stand_legion;
      for (const tid of ['tank', 'golem'] as const) {
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
        unitMods[tid].incomingHealBonusPct += b.incomingHealPct[idx];
        unitMods[tid].knockbackResistBonus += b.kbResist[idx];
      }
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      return;
    }
    case 'page1_iron_cavalry': {
      const b = SYNERGY_BALANCE.page1_iron_cavalry;
      for (const tid of ['cavalry', 'tank'] as const) {
        unitMods[tid].armorBonus += b.armor[idx];
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
      }
      unitMods.cavalry.chargeDamageBonusPct += b.chargeDmgPct[idx];
      return;
    }
    case 'page1_eagle_eye_formation': {
      const b = SYNERGY_BALANCE.page1_eagle_eye_formation;
      for (const tid of ['archer', 'longbowman'] as const) {
        unitMods[tid].attackRangePct += b.rangePct[idx];
      }
      for (const tid of ['archer', 'assassin', 'longbowman'] as const) {
        unitMods[tid].damageVsSupportPct += b.vsSupportPct[idx];
        unitMods[tid].damageVsRangedPct += b.vsRangedPct[idx];
      }
      return;
    }
    case 'page1_piercing_volley': {
      const b = SYNERGY_BALANCE.page1_piercing_volley;
      for (const tid of ['archer', 'longbowman', 'mage'] as const) {
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
        unitMods[tid].damageVsLargeEliteBossPct += b.vsLargeEliteBossPct[idx];
      }
      return;
    }
    case 'page1_shadow_marksmen': {
      const b = SYNERGY_BALANCE.page1_shadow_marksmen;
      for (const tid of ['assassin', 'archer'] as const) {
        unitMods[tid].moveSpeedPct += b.movePct[idx];
        unitMods[tid].damageVsRangedPct += b.vsRangedPct[idx];
        unitMods[tid].damageVsSupportPct += b.vsSupportPct[idx];
      }
      return;
    }
    case 'page1_arcane_marksmen': {
      const b = SYNERGY_BALANCE.page1_arcane_marksmen;
      for (const tid of ['mage', 'archer', 'longbowman'] as const) {
        unitMods[tid].attackRangePct += b.rangePct[idx];
      }
      unitMods.mage.magicDamageBonusPct += b.magicDmgPct[idx];
      for (const tid of ['archer', 'longbowman'] as const) {
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
      }
      return;
    }
    case 'page1_covering_fire': {
      const b = SYNERGY_BALANCE.page1_covering_fire;
      unitMods.spearman.damageReductionPct += b.dmgReductionPct[idx];
      unitMods.spearman.maxHpBonusPct += b.hpPct[idx];
      for (const tid of ['archer', 'longbowman'] as const) {
        unitMods[tid].attackRangePct += b.rangePct[idx];
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
      }
      return;
    }
    case 'page1_fortress_breakers': {
      const b = SYNERGY_BALANCE.page1_fortress_breakers;
      for (const tid of ['siege_engine', 'greatsword', 'golem'] as const) {
        unitMods[tid].structureDamageBonusPct += b.structDmgPct[idx];
      }
      for (const tid of ['siege_engine', 'golem'] as const) {
        unitMods[tid].splashRadiusPct += b.splashPct[idx];
      }
      return;
    }
    case 'page1_colossus_march': {
      const b = SYNERGY_BALANCE.page1_colossus_march;
      for (const tid of ['golem', 'tank', 'greatsword'] as const) {
        unitMods[tid].moveSpeedPct += b.movePct[idx];
        unitMods[tid].knockbackResistBonus += b.kbResist[idx];
        unitMods[tid].damageBonusPct += b.dmgPct[idx];
      }
      return;
    }
    case 'page1_siege_engineers': {
      const b = SYNERGY_BALANCE.page1_siege_engineers;
      unitMods.siege_engine.structureDamageBonusPct += b.structDmgPct[idx];
      unitMods.siege_engine.attackRangePct += b.rangePct[idx];
      unitMods.mage.splashRadiusPct += b.splashPct[idx];
      unitMods.mage.magicDamageBonusPct += b.magicDmgPct[idx];
      return;
    }
    case 'page1_crushing_advance': {
      const b = SYNERGY_BALANCE.page1_crushing_advance;
      for (const tid of ['cavalry', 'greatsword', 'tank'] as const) {
        unitMods[tid].moveSpeedPct += b.movePct[idx];
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
      }
      unitMods.cavalry.chargeDamageBonusPct += b.chargeDmgPct[idx];
      unitMods.greatsword.cleaveDamageBonusPct += b.cleavePct[idx];
      return;
    }
    case 'page1_war_machine_escort': {
      const b = SYNERGY_BALANCE.page1_war_machine_escort;
      for (const tid of ['tank', 'spearman'] as const) {
        unitMods[tid].armorBonus += b.armor[idx];
        unitMods[tid].knockbackResistBonus += b.kbResist[idx];
      }
      unitMods.siege_engine.attackSpeedPct += b.atkSpdPct[idx];
      unitMods.siege_engine.damageReductionPct += b.dmgReductionPct[idx];
      return;
    }
    case 'page1_divine_guardians': {
      const b = SYNERGY_BALANCE.page1_divine_guardians;
      for (const tid of ['tank', 'swordsman'] as const) {
        unitMods[tid].armorBonus += b.armor[idx];
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
      }
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      return;
    }
    case 'page1_sacred_protection': {
      const b = SYNERGY_BALANCE.page1_sacred_protection;
      unitMods.golem.damageReductionPct += b.golemDmgReductionPct[idx];
      unitMods.golem.incomingHealBonusPct += b.incomingHealPct[idx];
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      unitMods.healer.damageReductionPct += b.healerDmgReductionPct[idx];
      return;
    }
    case 'page1_mystic_fellowship': {
      const b = SYNERGY_BALANCE.page1_mystic_fellowship;
      unitMods.mage.magicDamageBonusPct += b.magicDmgPct[idx];
      unitMods.mage.attackRangePct += b.rangePct[idx];
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      unitMods.mage.incomingHealBonusPct += b.incomingHealPct[idx];
      unitMods.healer.incomingHealBonusPct += b.incomingHealPct[idx];
      return;
    }
    case 'page1_united_front': {
      const b = SYNERGY_BALANCE.page1_united_front;
      for (const tid of ['swordsman', 'spearman'] as const) {
        unitMods[tid].damageBonusPct += b.dmgPct[idx];
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
      }
      for (const tid of ['swordsman', 'spearman', 'healer'] as const) {
        unitMods[tid].moveSpeedPct += b.movePct[idx];
      }
      return;
    }
    case 'page1_balanced_kingdom': {
      const b = SYNERGY_BALANCE.page1_balanced_kingdom;
      unitMods.swordsman.maxHpBonusPct += b.hpPct[idx];
      unitMods.archer.damageBonusPct += b.archerDmgPct[idx];
      unitMods.mage.magicDamageBonusPct += b.magicDmgPct[idx];
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      return;
    }
    case 'page1_swift_execution': {
      const b = SYNERGY_BALANCE.page1_swift_execution;
      for (const tid of ['assassin', 'cavalry', 'archer'] as const) {
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
        unitMods[tid].damageVsSupportPct += b.vsSupportPct[idx];
        unitMods[tid].moveSpeedPct += b.movePct[idx];
      }
      return;
    }
    case 'page1_arcane_fortress': {
      const b = SYNERGY_BALANCE.page1_arcane_fortress;
      for (const tid of ['golem', 'tank'] as const) {
        unitMods[tid].armorBonus += b.armor[idx];
        unitMods[tid].damageReductionPct += b.dmgReductionPct[idx];
      }
      unitMods.mage.splashRadiusPct += b.splashPct[idx];
      unitMods.mage.magicDamageBonusPct += b.magicDmgPct[idx];
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      return;
    }
    case 'page1_conquerors_army': {
      const b = SYNERGY_BALANCE.page1_conquerors_army;
      for (const tid of ['cavalry', 'swordsman', 'archer', 'greatsword'] as const) {
        unitMods[tid].damageBonusPct += b.dmgPct[idx];
      }
      unitMods.cavalry.chargeDamageBonusPct += b.chargeDmgPct[idx];
      unitMods.cavalry.structureDamageBonusPct += b.structDmgPct[idx];
      unitMods.greatsword.structureDamageBonusPct += b.structDmgPct[idx];
      return;
    }
    case 'page1_titan_assault': {
      const b = SYNERGY_BALANCE.page1_titan_assault;
      unitMods.siege_engine.structureDamageBonusPct += b.structDmgPct[idx];
      unitMods.golem.structureDamageBonusPct += b.structDmgPct[idx];
      for (const tid of ['golem', 'siege_engine', 'greatsword', 'cavalry'] as const) {
        unitMods[tid].damageVsLargeEliteBossPct += b.vsLargeEliteBossPct[idx];
        unitMods[tid].moveSpeedPct += b.movePct[idx];
      }
      return;
    }
    case 'page1_kings_dominion': {
      const b = SYNERGY_BALANCE.page1_kings_dominion;
      for (const tid of ['swordsman', 'greatsword', 'archer', 'mage', 'healer'] as const) {
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
        unitMods[tid].incomingHealBonusPct += b.incomingHealPct[idx];
      }
      unitMods.swordsman.maxHpBonusPct += b.hpPct[idx];
      unitMods.greatsword.maxHpBonusPct += b.hpPct[idx];
      unitMods.archer.damageVsLargeEliteBossPct += b.vsLargeEliteBossPct[idx];
      unitMods.mage.damageVsLargeEliteBossPct += b.vsLargeEliteBossPct[idx];
      return;
    }
    case 'page1_eternal_kingdom': {
      const b = SYNERGY_BALANCE.page1_eternal_kingdom;
      for (const tid of [
        'swordsman',
        'greatsword',
        'archer',
        'longbowman',
        'spearman',
        'cavalry',
        'assassin',
        'mage',
        'golem',
        'tank',
        'siege_engine',
        'healer',
      ] as const) {
        unitMods[tid].maxHpBonusPct += b.hpPct[idx];
        unitMods[tid].attackSpeedPct += b.atkSpdPct[idx];
        unitMods[tid].damageReductionPct += b.dmgReductionPct[idx];
        if (tid !== 'healer') {
          unitMods[tid].damageBonusPct += b.dmgPct[idx];
        }
      }
      unitMods.healer.healEffectivenessPct += b.healPct[idx];
      return;
    }

    /* ----------------------- PAGE 2 SYNERGIES (20) ------------------------ */
    case 'bloodrage_legion': {
      const dmg = SYNERGY_BALANCE.bloodrage_legion.dmgPct[idx];
      const spd = SYNERGY_BALANCE.bloodrage_legion.atkSpdPct[idx];
      for (const tid of ['berserker', 'bear_paws', 'blade_dancer'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'twinblade_ambush': {
      const spec = SYNERGY_BALANCE.twinblade_ambush.specialAtkPct[idx];
      const vsRanged = SYNERGY_BALANCE.twinblade_ambush.vsRangedPct[idx];
      for (const tid of ['dagger_pair', 'blade_dancer'] as const) {
        unitMods[tid].specialAttackBonusPct += spec;
        unitMods[tid].damageVsRangedPct += vsRanged;
      }
      return;
    }
    case 'savage_execution': {
      const dmg = SYNERGY_BALANCE.savage_execution.dmgPct[idx];
      const cleave = SYNERGY_BALANCE.savage_execution.cleavePct[idx];
      for (const tid of ['berserker', 'blade_dancer'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].cleaveDamageBonusPct += cleave;
      }
      return;
    }
    case 'iron_fist_brotherhood': {
      const hp = SYNERGY_BALANCE.iron_fist_brotherhood.hpPct[idx];
      const dmg = SYNERGY_BALANCE.iron_fist_brotherhood.dmgPct[idx];
      for (const tid of ['bear_paws', 'berserker'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'crimson_blades': {
      const spec = SYNERGY_BALANCE.crimson_blades.specialAtkPct[idx];
      const spd = SYNERGY_BALANCE.crimson_blades.atkSpdPct[idx];
      for (const tid of ['dagger_pair', 'blade_dancer'] as const) {
        unitMods[tid].specialAttackBonusPct += spec;
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'ruthless_hunters': {
      const spd = SYNERGY_BALANCE.ruthless_hunters.atkSpdPct[idx];
      const dmg = SYNERGY_BALANCE.ruthless_hunters.dmgPct[idx];
      for (const tid of ['berserker', 'dagger_pair'] as const) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'whirling_blades': {
      const spd = SYNERGY_BALANCE.whirling_blades.atkSpdPct[idx];
      const move = SYNERGY_BALANCE.whirling_blades.moveSpdPct[idx];
      for (const tid of ['blade_dancer', 'spear_vanguard'] as const) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].moveSpeedPct += move;
      }
      return;
    }
    case 'battlefield_butchers': {
      const cleave = SYNERGY_BALANCE.battlefield_butchers.cleavePct[idx];
      const dmg = SYNERGY_BALANCE.battlefield_butchers.dmgPct[idx];
      for (const tid of ['berserker', 'halberdier'] as const) {
        unitMods[tid].cleaveDamageBonusPct += cleave;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'polearm_phalanx': {
      const hp = SYNERGY_BALANCE.polearm_phalanx.hpPct[idx];
      const kb = SYNERGY_BALANCE.polearm_phalanx.kbResist[idx];
      for (const tid of ['halberdier', 'spear_vanguard'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].knockbackResistBonus += kb;
      }
      return;
    }
    case 'spearhead_formation': {
      const range = SYNERGY_BALANCE.spearhead_formation.rangePct[idx];
      const dmg = SYNERGY_BALANCE.spearhead_formation.dmgPct[idx];
      for (const tid of ['spear_vanguard', 'halberdier'] as const) {
        unitMods[tid].attackRangePct += range;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'ironwall_formation': {
      const armor = SYNERGY_BALANCE.ironwall_formation.armor[idx];
      const dr = SYNERGY_BALANCE.ironwall_formation.dmgReductionPct[idx];
      for (const tid of ['halberdier', 'bear_paws', 'battle_support'] as const) {
        unitMods[tid].armorBonus += armor;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'piercing_vanguard': {
      const dmg = SYNERGY_BALANCE.piercing_vanguard.dmgPct[idx];
      const range = SYNERGY_BALANCE.piercing_vanguard.rangePct[idx];
      for (const tid of ['spear_vanguard', 'crossbowman'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackRangePct += range;
      }
      return;
    }
    case 'unbroken_frontline': {
      const hp = SYNERGY_BALANCE.unbroken_frontline.hpPct[idx];
      const kb = SYNERGY_BALANCE.unbroken_frontline.kbResist[idx];
      for (const tid of ['halberdier', 'berserker', 'bear_paws', 'battle_support'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].knockbackResistBonus += kb;
      }
      return;
    }
    case 'steel_rain': {
      const spd = SYNERGY_BALANCE.steel_rain.atkSpdPct[idx];
      const dmg = SYNERGY_BALANCE.steel_rain.dmgPct[idx];
      for (const tid of ['crossbowman', 'frost_archer'] as const) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'frozen_barrage': {
      const dmg = SYNERGY_BALANCE.frozen_barrage.dmgPct[idx];
      const spd = SYNERGY_BALANCE.frozen_barrage.atkSpdPct[idx];
      for (const tid of ['frost_archer', 'crossbowman'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'winter_hunters': {
      const dmg = SYNERGY_BALANCE.winter_hunters.dmgPct[idx];
      const range = SYNERGY_BALANCE.winter_hunters.rangePct[idx];
      for (const tid of ['frost_archer', 'spear_vanguard'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackRangePct += range;
      }
      return;
    }
    case 'piercing_bolts': {
      const dmg = SYNERGY_BALANCE.piercing_bolts.dmgPct[idx];
      const range = SYNERGY_BALANCE.piercing_bolts.rangePct[idx];
      for (const tid of ['crossbowman', 'spear_vanguard'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackRangePct += range;
      }
      return;
    }
    case 'frostfire_alliance': {
      const magicDmg = SYNERGY_BALANCE.frostfire_alliance.magicDmgPct[idx];
      const spd = SYNERGY_BALANCE.frostfire_alliance.atkSpdPct[idx];
      unitMods.fire_sorcerer.magicDamageBonusPct += magicDmg;
      for (const tid of ['fire_sorcerer', 'frost_archer'] as const) {
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'tempest_grove': {
      const magicDmg = SYNERGY_BALANCE.tempest_grove.magicDmgPct[idx];
      const splash = SYNERGY_BALANCE.tempest_grove.splashPct[idx];
      for (const tid of ['stormcaller', 'druid'] as const) {
        unitMods[tid].magicDamageBonusPct += magicDmg;
        unitMods[tid].splashRadiusPct += splash;
      }
      return;
    }
    case 'elemental_overload': {
      const magicDmg = SYNERGY_BALANCE.elemental_overload.magicDmgPct[idx];
      const splash = SYNERGY_BALANCE.elemental_overload.splashPct[idx];
      for (const tid of ['fire_sorcerer', 'stormcaller', 'druid'] as const) {
        unitMods[tid].magicDamageBonusPct += magicDmg;
        unitMods[tid].splashRadiusPct += splash;
      }
      return;
    }

    /* ----------------------- PAGE 3 SYNERGIES (20) ------------------------ */
    case 'executioners_court': {
      const dmg = SYNERGY_BALANCE.executioners_court.dmgPct[idx];
      const cleave = SYNERGY_BALANCE.executioners_court.cleavePct[idx];
      for (const tid of ['executioner', 'kingmaker', 'hammer_warrior'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].cleaveDamageBonusPct += cleave;
      }
      return;
    }
    case 'royal_bloodline': {
      const hp = SYNERGY_BALANCE.royal_bloodline.hpPct[idx];
      const dmg = SYNERGY_BALANCE.royal_bloodline.dmgPct[idx];
      for (const tid of ['kingmaker', 'paladin'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'crimson_judgment': {
      const dmg = SYNERGY_BALANCE.crimson_judgment.dmgPct[idx];
      const cleave = SYNERGY_BALANCE.crimson_judgment.cleavePct[idx];
      for (const tid of ['executioner', 'hammer_warrior'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].cleaveDamageBonusPct += cleave;
      }
      return;
    }
    case 'kings_wrath': {
      const spd = SYNERGY_BALANCE.kings_wrath.atkSpdPct[idx];
      const dmg = SYNERGY_BALANCE.kings_wrath.dmgPct[idx];
      for (const tid of ['kingmaker', 'executioner'] as const) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'ironbreakers': {
      const dmg = SYNERGY_BALANCE.ironbreakers.dmgPct[idx];
      const cleave = SYNERGY_BALANCE.ironbreakers.cleavePct[idx];
      for (const tid of ['hammer_warrior', 'executioner', 'fire_siege'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].cleaveDamageBonusPct += cleave;
      }
      return;
    }
    case 'champions_oath': {
      const hp = SYNERGY_BALANCE.champions_oath.hpPct[idx];
      const dr = SYNERGY_BALANCE.champions_oath.dmgReductionPct[idx];
      for (const tid of ['kingmaker', 'paladin', 'hammer_warrior'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'relentless_titans': {
      const hp = SYNERGY_BALANCE.relentless_titans.hpPct[idx];
      const kb = SYNERGY_BALANCE.relentless_titans.kbResist[idx];
      for (const tid of ['hammer_warrior', 'kingmaker'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].knockbackResistBonus += kb;
      }
      return;
    }
    case 'sacred_bastion': {
      const dr = SYNERGY_BALANCE.sacred_bastion.dmgReductionPct[idx];
      const hp = SYNERGY_BALANCE.sacred_bastion.hpPct[idx];
      for (const tid of ['paladin', 'holy_tank'] as const) {
        unitMods[tid].damageReductionPct += dr;
        unitMods[tid].maxHpBonusPct += hp;
      }
      return;
    }
    case 'colossus_pact': {
      const hp = SYNERGY_BALANCE.colossus_pact.hpPct[idx];
      const armor = SYNERGY_BALANCE.colossus_pact.armor[idx];
      for (const tid of ['stone_golem', 'holy_tank'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].armorBonus += armor;
      }
      return;
    }
    case 'unbreakable_guardians': {
      const armor = SYNERGY_BALANCE.unbreakable_guardians.armor[idx];
      const kb = SYNERGY_BALANCE.unbreakable_guardians.kbResist[idx];
      for (const tid of ['stone_golem', 'holy_tank', 'paladin'] as const) {
        unitMods[tid].armorBonus += armor;
        unitMods[tid].knockbackResistBonus += kb;
      }
      return;
    }
    case 'fortress_keepers': {
      const hp = SYNERGY_BALANCE.fortress_keepers.hpPct[idx];
      const dr = SYNERGY_BALANCE.fortress_keepers.dmgReductionPct[idx];
      for (const tid of ['holy_tank', 'stone_golem', 'fire_siege'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
    case 'divine_protection': {
      const dr = SYNERGY_BALANCE.divine_protection.dmgReductionPct[idx];
      const hp = SYNERGY_BALANCE.divine_protection.hpPct[idx];
      for (const tid of ['paladin', 'holy_tank', 'holy_staff'] as const) {
        unitMods[tid].damageReductionPct += dr;
        unitMods[tid].maxHpBonusPct += hp;
      }
      return;
    }
    case 'stonebound_defense': {
      const hp = SYNERGY_BALANCE.stonebound_defense.hpPct[idx];
      const armor = SYNERGY_BALANCE.stonebound_defense.armor[idx];
      for (const tid of ['stone_golem', 'paladin'] as const) {
        unitMods[tid].maxHpBonusPct += hp;
        unitMods[tid].armorBonus += armor;
      }
      return;
    }
    case 'royal_marksmen': {
      const dmg = SYNERGY_BALANCE.royal_marksmen.dmgPct[idx];
      const spd = SYNERGY_BALANCE.royal_marksmen.atkSpdPct[idx];
      for (const tid of ['albion_crossbow', 'whispering_bow'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].attackSpeedPct += spd;
      }
      return;
    }
    case 'piercing_dominion': {
      const range = SYNERGY_BALANCE.piercing_dominion.rangePct[idx];
      const dmg = SYNERGY_BALANCE.piercing_dominion.dmgPct[idx];
      for (const tid of ['albion_crossbow', 'whispering_bow'] as const) {
        unitMods[tid].attackRangePct += range;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'deadeye_formation': {
      const spd = SYNERGY_BALANCE.deadeye_formation.atkSpdPct[idx];
      const dmg = SYNERGY_BALANCE.deadeye_formation.dmgPct[idx];
      for (const tid of ['albion_crossbow', 'whispering_bow'] as const) {
        unitMods[tid].attackSpeedPct += spd;
        unitMods[tid].damageBonusPct += dmg;
      }
      return;
    }
    case 'gravebound_legion': {
      const magicDmg = SYNERGY_BALANCE.gravebound_legion.magicDmgPct[idx];
      const splash = SYNERGY_BALANCE.gravebound_legion.splashPct[idx];
      for (const tid of ['necromancer', 'ice_mage'] as const) {
        unitMods[tid].magicDamageBonusPct += magicDmg;
        unitMods[tid].splashRadiusPct += splash;
      }
      return;
    }
    case 'dark_ascension': {
      const dmg = SYNERGY_BALANCE.dark_ascension.dmgPct[idx];
      const hp = SYNERGY_BALANCE.dark_ascension.hpPct[idx];
      for (const tid of ['necromancer', 'executioner'] as const) {
        unitMods[tid].damageBonusPct += dmg;
        unitMods[tid].maxHpBonusPct += hp;
      }
      return;
    }
    case 'arcane_cataclysm': {
      const magicDmg = SYNERGY_BALANCE.arcane_cataclysm.magicDmgPct[idx];
      const splash = SYNERGY_BALANCE.arcane_cataclysm.splashPct[idx];
      for (const tid of ['ice_mage', 'necromancer'] as const) {
        unitMods[tid].magicDamageBonusPct += magicDmg;
        unitMods[tid].splashRadiusPct += splash;
      }
      return;
    }
    case 'divine_fellowship': {
      const heal = SYNERGY_BALANCE.divine_fellowship.healPct[idx];
      const incoming = SYNERGY_BALANCE.divine_fellowship.incomingHealPct[idx];
      const dr = SYNERGY_BALANCE.divine_fellowship.dmgReductionPct[idx];
      unitMods.holy_staff.healEffectivenessPct += heal;
      for (const tid of ['holy_staff', 'paladin'] as const) {
        unitMods[tid].incomingHealBonusPct += incoming;
        unitMods[tid].damageReductionPct += dr;
      }
      return;
    }
  }
}

export function clampAllSynergyModifiers(
  unitModifiersByTroop: Record<TroopId, UnitSynergyModifiers>,
  armyMods: ArmySynergyModifiers,
  turretModifiersByStructure?: Record<ConstructionStructureId, TurretSynergyModifiers>
): void {
  for (const tid of ALL_TROOP_IDS) {
    const m = unitModifiersByTroop[tid];
    m.maxHpBonusPct = Math.min(SYNERGY_CAPS.MAX_HP_BONUS_PCT, m.maxHpBonusPct);
    m.armorBonus = Math.min(SYNERGY_CAPS.MAX_ARMOR_BONUS, m.armorBonus);
    m.knockbackResistBonus = Math.min(
      SYNERGY_CAPS.MAX_KNOCKBACK_RESIST_BONUS,
      m.knockbackResistBonus
    );
    m.attackSpeedPct = Math.min(SYNERGY_CAPS.MAX_ATTACK_SPEED_BONUS_PCT, m.attackSpeedPct);
    m.attackRangePct = Math.min(SYNERGY_CAPS.MAX_ATTACK_RANGE_BONUS_PCT, m.attackRangePct);
    m.moveSpeedPct = Math.min(SYNERGY_CAPS.MAX_MOVE_SPEED_BONUS_PCT, m.moveSpeedPct);
    m.splashRadiusPct = Math.min(SYNERGY_CAPS.MAX_SPLASH_BONUS_PCT, m.splashRadiusPct);
    m.chargeDamageBonusPct = Math.min(
      SYNERGY_CAPS.MAX_CHARGE_DAMAGE_BONUS_PCT,
      m.chargeDamageBonusPct
    );
    m.structureDamageBonusPct = Math.min(
      SYNERGY_CAPS.MAX_STRUCTURE_DAMAGE_BONUS_PCT,
      m.structureDamageBonusPct
    );
    m.abilityCooldownReductionPct = Math.min(
      SYNERGY_CAPS.MAX_ABILITY_COOLDOWN_REDUCTION_PCT,
      m.abilityCooldownReductionPct
    );
    m.damageBonusPct = Math.min(SYNERGY_CAPS.MAX_DAMAGE_BONUS_PCT, m.damageBonusPct);
    m.magicDamageBonusPct = Math.min(SYNERGY_CAPS.MAX_DAMAGE_BONUS_PCT, m.magicDamageBonusPct);
    m.specialAttackBonusPct = Math.min(
      SYNERGY_CAPS.MAX_SPECIAL_ATTACK_BONUS_PCT,
      m.specialAttackBonusPct
    );
    m.cleaveDamageBonusPct = Math.min(
      SYNERGY_CAPS.MAX_CLEAVE_DAMAGE_BONUS_PCT,
      m.cleaveDamageBonusPct
    );
    m.damageVsRangedPct = Math.min(
      SYNERGY_CAPS.MAX_CONDITIONAL_DAMAGE_BONUS_PCT,
      m.damageVsRangedPct
    );
    m.damageVsSupportPct = Math.min(
      SYNERGY_CAPS.MAX_CONDITIONAL_DAMAGE_BONUS_PCT,
      m.damageVsSupportPct
    );
    m.damageVsLargeEliteBossPct = Math.min(
      SYNERGY_CAPS.MAX_CONDITIONAL_DAMAGE_BONUS_PCT,
      m.damageVsLargeEliteBossPct
    );
    m.combinedArmsDamageBonusPct = Math.min(
      SYNERGY_CAPS.MAX_CONDITIONAL_DAMAGE_BONUS_PCT,
      m.combinedArmsDamageBonusPct
    );
    m.damageReductionPct = Math.min(SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT, m.damageReductionPct);
    m.vanguardDamageReductionPct = Math.min(
      SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT,
      m.vanguardDamageReductionPct
    );
    m.formationDamageReductionPct = Math.min(
      SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT,
      m.formationDamageReductionPct
    );
    m.bodyguardDamageReductionPct = Math.min(
      SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT,
      m.bodyguardDamageReductionPct
    );
    m.lowHpDamageReductionPct = Math.min(
      SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT,
      m.lowHpDamageReductionPct
    );
    m.lowHpArmorBonus = Math.min(SYNERGY_CAPS.MAX_ARMOR_BONUS, m.lowHpArmorBonus);
    m.healEffectivenessPct = Math.min(SYNERGY_CAPS.MAX_HEAL_BONUS_PCT, m.healEffectivenessPct);
    m.incomingHealBonusPct = Math.min(
      SYNERGY_CAPS.MAX_INCOMING_HEAL_BONUS_PCT,
      m.incomingHealBonusPct
    );

    const rawDisc = armyMods.troopEnergyCostDiscount[tid];
    if (rawDisc !== undefined) {
      armyMods.troopEnergyCostDiscount[tid] = Math.min(
        SYNERGY_CAPS.MAX_TROOP_ENERGY_DISCOUNT,
        Math.max(0, rawDisc)
      );
    }
  }

  armyMods.energyRegenBonus = Math.min(
    SYNERGY_CAPS.MAX_ENERGY_REGEN_BONUS,
    Number(armyMods.energyRegenBonus.toFixed(2))
  );
  armyMods.maxEnergyBonus = Math.min(SYNERGY_CAPS.MAX_EXTRA_ENERGY_CAP, armyMods.maxEnergyBonus);
  armyMods.cooldownReductionPct = Math.min(
    SYNERGY_CAPS.MAX_COOLDOWN_REDUCTION_PCT,
    armyMods.cooldownReductionPct
  );
  armyMods.abilityCooldownReductionPct = Math.min(
    SYNERGY_CAPS.MAX_ABILITY_COOLDOWN_REDUCTION_PCT,
    armyMods.abilityCooldownReductionPct
  );

  if (turretModifiersByStructure) {
    for (const sid of ALL_STRUCTURE_IDS) {
      const tm = turretModifiersByStructure[sid];
      tm.attackSpeedPct = Math.min(SYNERGY_CAPS.MAX_TURRET_ATK_SPD_PCT, tm.attackSpeedPct);
      tm.attackRangePct = Math.min(SYNERGY_CAPS.MAX_TURRET_RANGE_PCT, tm.attackRangePct);
      tm.damageBonusPct = Math.min(SYNERGY_CAPS.MAX_TURRET_DMG_PCT, tm.damageBonusPct);
    }
  }
}

/**
 * Reconciles battle-scoped one-time economic triggers against the anti-duplication ledger.
 * Guarantees recalculations NEVER pay surges or post-battle unlocks repeatedly.
 */
export function reconcileSynergyEconomyLedger(
  ledger: SynergyEconomyLedger,
  armyMods: ArmySynergyModifiers
): { immediateEnergyDelta: number } {
  let immediateEnergyDelta = 0;
  if (armyMods.tradeNetworkConvoySurgeCumulative > ledger.paidTradeNetworkEnergyTotal) {
    immediateEnergyDelta =
      armyMods.tradeNetworkConvoySurgeCumulative - ledger.paidTradeNetworkEnergyTotal;
    ledger.paidTradeNetworkEnergyTotal = armyMods.tradeNetworkConvoySurgeCumulative;
  }

  if (armyMods.quartermasterIronBonus > ledger.highestQuartermasterIron) {
    ledger.highestQuartermasterIron = armyMods.quartermasterIronBonus;
  }
  if (armyMods.treasureHuntersArcaneBonus > ledger.highestTreasureArcane) {
    ledger.highestTreasureArcane = armyMods.treasureHuntersArcaneBonus;
  }
  if (armyMods.tradeNetworkTier > ledger.highestTradeNetworkTier) {
    ledger.highestTradeNetworkTier = armyMods.tradeNetworkTier;
  }

  return { immediateEnergyDelta };
}
