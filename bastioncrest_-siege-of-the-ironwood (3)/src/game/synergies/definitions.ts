import {
  SynergyDefinition,
  SynergyId,
} from './types';

export const SYNERGY_CAPS = {
  MAX_HP_BONUS_PCT: 0.18,
  MAX_DAMAGE_BONUS_PCT: 0.18,
  MAX_OUTGOING_DAMAGE_BONUS_PCT: 0.16,
  MAX_SPECIAL_ATTACK_BONUS_PCT: 0.16,
  MAX_CLEAVE_DAMAGE_BONUS_PCT: 0.16,
  MAX_CONDITIONAL_DAMAGE_BONUS_PCT: 0.22,
  MAX_ATTACK_SPEED_BONUS_PCT: 0.20,
  MAX_ATTACK_RANGE_BONUS_PCT: 0.14,
  MAX_MOVE_SPEED_BONUS_PCT: 0.20,
  MAX_SPLASH_BONUS_PCT: 0.16,
  MAX_ARMOR_BONUS: 0.14,
  MAX_KNOCKBACK_RESIST_BONUS: 0.16,
  MAX_DAMAGE_REDUCTION_PCT: 0.14,
  MAX_TOTAL_MITIGATION_WITH_COVER: 0.24,
  MAX_HEAL_BONUS_PCT: 0.18,
  MAX_INCOMING_HEAL_BONUS_PCT: 0.18,
  MAX_STRUCTURE_DAMAGE_BONUS_PCT: 0.20,
  MAX_CHARGE_DAMAGE_BONUS_PCT: 0.16,
  MAX_COOLDOWN_REDUCTION_PCT: 0.16,
  MAX_ABILITY_COOLDOWN_REDUCTION_PCT: 0.16,
  MAX_TROOP_ENERGY_DISCOUNT: 3,
  MIN_TROOP_DEPLOY_ENERGY: 7,
  MAX_ENERGY_REGEN_BONUS: 1.2,
  MAX_EXTRA_ENERGY_CAP: 24,
  MAX_SHIELD_HP_PCT: 0.07,
  SUPPORT_SHIELD_DURATION: 3.0,
  SUPPORT_SHIELD_COOLDOWN: 8.0,
  SACRED_VANGUARD_SHIELD_PCT: 0.04,
  SACRED_VANGUARD_SHIELD_DURATION: 3.0,
  SACRED_VANGUARD_SHIELD_COOLDOWN: 10.0,
  RANGED_VOLLEY_COOLDOWN: 10.0,
  COORDINATED_VOLLEY_DAMAGE_BONUS: 0.15,
  ARCANE_BARRAGE_COOLDOWN: 18.0,
  ARCANE_BARRAGE_DAMAGE_SCALE: 0.5,
  MAX_TURRET_ATK_SPD_PCT: 0.15,
  MAX_TURRET_RANGE_PCT: 0.12,
  MAX_TURRET_DMG_PCT: 0.12,
  COMBINED_ARMS_COOLDOWN: 20.0,
  COMBINED_ARMS_BUFF_DURATION: 4.0,
  COMBINED_ARMS_ATK_SPD_BONUS: 0.07,
  FORMATION_COHESION_RADIUS: 85,
  BODYGUARD_RADIUS: 110,
  SURVIVORS_LOW_HP_RATIO: 0.4,
  FLANK_KILL_SPEED_DURATION: 3.0,
  FLANK_KILL_SPEED_COOLDOWN: 10.0,
  FLANK_KILL_SPEED_BONUS: 0.12,
  SIEGE_ESCORT_RADIUS: 120,
  SIEGE_ESCORT_ATK_SPD_BONUS: 0.06,
  MONSTER_SLAYERS_COOLDOWN: 20.0,
  MONSTER_SLAYERS_RANGED_SCALE: 0.45,
  MONSTER_SLAYERS_MELEE_SCALE: 0.5,
  MONSTER_SLAYERS_BOSS_DAMAGE_CAP: 42,
  ANCIENT_COVENANT_COOLDOWN: 22.0,
  ANCIENT_COVENANT_SHOCKWAVE_RADIUS: 115,
  ANCIENT_COVENANT_DAMAGE_SCALE: 0.42,
  ANCIENT_COVENANT_KNOCKBACK: 48,
} as const;

/**
 * Configurable synergy values for future balancing without hunting through switch blocks.
 */
export const SYNERGY_BALANCE = {
  // Category 1: Basic
  infantry: {
    hpPct: [0.03, 0.06, 0.09],
    kbResist: [0.04, 0.07, 0.10],
  },
  ranged: {
    atkSpdPct: [0.04, 0.07, 0.10],
  },
  cavalry: {
    movePct: [0.04, 0.06, 0.08],
    chargeDmgPct: [0.04, 0.07, 0.10],
  },
  assassin: {
    dmgPct: [0.03, 0.05, 0.07],
    vsRangedPct: [0.04, 0.07, 0.10],
  },
  arcane: {
    magicDmgPct: [0.04, 0.07, 0.10],
    splashPct: [0.04, 0.07, 0.10],
  },
  support: {
    healPct: [0.04, 0.07, 0.10],
    shieldPct: [0.02, 0.03, 0.04],
  },
  heavy: {
    armor: [0.03, 0.05, 0.07],
    hpPct: [0.04, 0.07, 0.10],
  },
  siege: {
    structDmgPct: [0.05, 0.08, 0.12],
    atkSpdPct: [0.03, 0.05, 0.07],
  },

  // Category 2: Economic
  quartermaster: {
    iron: [1, 2, 3],
  },
  treasure_hunters: {
    arcane: [1, 2, 3],
  },
  trade_network: {
    nextStartEnergy: [8, 15, 22],
    convoyPulseCumulative: [5, 10, 15],
  },
  recruiters: {
    costDiscount: [1, 1, 2],
  },
  spoils_of_war: {
    energyPerKill: [1, 2, 3],
    battleCap: [24, 42, 60],
  },
  provisioners: {
    armyCostDiscount: [1, 1, 2],
    heavySupportCostDiscount: [1, 2, 3],
  },
  royal_treasury: {
    lowLossIronBonus: [1, 2, 3],
    maxFallenForIron: 3,
  },

  // Category 3: Army Utility
  commanders: {
    atkSpdPct: [0.04, 0.07, 0.10],
  },
  scouts: {
    movePct: [0.05, 0.08, 0.12],
  },
  field_medics: {
    incomingHealPct: [0.05, 0.09, 0.13],
  },
  formation_masters: {
    dmgReductionPct: [0.03, 0.06, 0.09],
  },
  war_drummers: {
    deployCdRedPct: [0.05, 0.09, 0.13],
    abilityCdRedPct: [0.05, 0.09, 0.13],
  },
  rallying_banner: {
    interval: [18, 16, 14],
    duration: [4, 4.5, 5],
    movePct: [0.06, 0.09, 0.12],
    atkSpdPct: [0.05, 0.08, 0.10],
  },
  engineers: {
    atkSpdPct: [0.05, 0.08, 0.12],
    structDmgPct: [0.06, 0.10, 0.14],
    rangePct: [0.05, 0.08, 0.12],
  },
  bodyguards: {
    dmgReductionPct: [0.04, 0.07, 0.10],
  },
  survivors: {
    dmgReductionPct: [0.05, 0.08, 0.12],
    armorBonus: [0.04, 0.07, 0.10],
  },
  logistics_corps: {
    maxEnergy: [8, 15, 22],
    regenPerSec: [0.35, 0.65, 1.0],
  },

  // Category 4: Special Combinations
  vanguard_protectors: {
    dmgReductionPct: [0.04, 0.07, 0.10],
  },
  arcane_guardians: {
    dmgReductionPct: [0.04, 0.07, 0.10],
    magicDmgPct: [0.04, 0.07, 0.10],
  },
  combined_arms: {
    multiTypeDmgPct: [0.05, 0.08, 0.12],
  },
  sacred_vanguard: {
    incomingHealPct: [0.06, 0.10, 0.14],
    dmgReductionPct: [0.04, 0.07, 0.10],
  },
  death_from_the_flanks: {
    vsRangedSupportPct: [0.05, 0.09, 0.13],
  },
  arcane_barrage: {
    atkSpdPct: [0.04, 0.07, 0.10],
  },
  siege_escort: {
    dmgReductionPct: [0.05, 0.08, 0.11],
    structDmgPct: [0.05, 0.09, 0.13],
  },
  monster_slayers: {
    vsLargeEliteBossPct: [0.05, 0.09, 0.13],
  },
  ancient_covenant: {
    incomingHealPct: [0.06, 0.10, 0.14],
    specialAtkPct: [0.06, 0.10, 0.14],
  },
  royal_formation: {
    atkSpdPct: [0.03, 0.05, 0.07],
    dmgReductionPct: [0.03, 0.04, 0.06],
    healPct: [0.04, 0.06, 0.09],
  },
  heavy_blades: {
    cleavePct: [0.04, 0.07, 0.10],
    swordsmanHpPct: [0, 0.04, 0.07],
  },
  defensive_works: {
    atkSpdPct: [0.04, 0.07, 0.09],
    rangePct: [0, 0.04, 0.07],
    dmgPct: [0, 0, 0.05],
  },
  // Category 4B: Page 1 Core Army Synergies (7)
  page1_ironwall_formation: {
    hpPct: [0.03, 0.05, 0.08],
    armor: [0.02, 0.04, 0.05],
    dmgReductionPct: [0, 0, 0.03],
  },
  page1_deadeye_brotherhood: {
    dmgPct: [0.03, 0.06, 0.09],
    vsLargeEliteBossPct: [0.04, 0.07, 0.11],
  },
  page1_breakthrough_legion: {
    movePct: [0.04, 0.07, 0.10],
    chargeDmgPct: [0.03, 0.06, 0.08],
    vsRangedPct: [0.03, 0.06, 0.09],
  },
  page1_colossal_guardians: {
    kbResist: [0.05, 0.09, 0.13],
    dmgReductionPct: [0.03, 0.05, 0.07],
    vsLargeEliteBossPct: [0, 0.04, 0.07],
  },
  page1_siege_convoy: {
    structDmgPct: [0.04, 0.07, 0.10],
    escortDmgReductionPct: [0.02, 0.04, 0.06],
    escortHpPct: [0.02, 0.04, 0.06],
  },
  page1_battlefield_restoration: {
    healPct: [0.03, 0.06, 0.08],
    incomingHealPct: [0.04, 0.07, 0.10],
    frontlineDmgReductionPct: [0.02, 0.04, 0.06],
  },
  page1_arcane_war_council: {
    magicDmgPct: [0.03, 0.06, 0.09],
    cleavePct: [0.04, 0.07, 0.10],
    rangedDmgPct: [0.03, 0.06, 0.09],
  },
  // Page 1 Core Expansion (27)
  page1_unbreakable_vanguard: {
    hpPct: [0.02, 0.04, 0.06],
    kbResist: [0.03, 0.06, 0.09],
    cleavePct: [0.03, 0.05, 0.08],
  },
  page1_shield_wall_formation: {
    armor: [0.02, 0.04, 0.06],
    dmgReductionPct: [0.02, 0.04, 0.06],
    kbResist: [0.03, 0.05, 0.08],
  },
  page1_steel_brotherhood: {
    atkSpdPct: [0.03, 0.05, 0.08],
    dmgPct: [0.02, 0.04, 0.07],
    armor: [0.01, 0.02, 0.03],
  },
  page1_spearhead_formation: {
    chargeDmgPct: [0.03, 0.06, 0.09],
    movePct: [0.03, 0.05, 0.08],
    vsLargeEliteBossPct: [0.03, 0.05, 0.08],
  },
  page1_last_stand_legion: {
    hpPct: [0.03, 0.06, 0.09],
    incomingHealPct: [0.04, 0.07, 0.10],
    kbResist: [0.03, 0.05, 0.07],
    healPct: [0.02, 0.04, 0.06],
  },
  page1_iron_cavalry: {
    armor: [0.02, 0.04, 0.05],
    hpPct: [0.03, 0.05, 0.07],
    chargeDmgPct: [0.03, 0.05, 0.08],
  },
  page1_eagle_eye_formation: {
    rangePct: [0.03, 0.05, 0.08],
    vsSupportPct: [0.03, 0.06, 0.09],
    vsRangedPct: [0.02, 0.04, 0.06],
  },
  page1_piercing_volley: {
    atkSpdPct: [0.03, 0.05, 0.08],
    vsLargeEliteBossPct: [0.03, 0.06, 0.09],
  },
  page1_shadow_marksmen: {
    movePct: [0.03, 0.06, 0.09],
    vsRangedPct: [0.03, 0.06, 0.09],
    vsSupportPct: [0.02, 0.04, 0.06],
  },
  page1_arcane_marksmen: {
    rangePct: [0.03, 0.05, 0.07],
    magicDmgPct: [0.03, 0.05, 0.08],
    atkSpdPct: [0.02, 0.04, 0.06],
  },
  page1_covering_fire: {
    dmgReductionPct: [0.02, 0.04, 0.06],
    hpPct: [0.02, 0.04, 0.06],
    rangePct: [0.02, 0.04, 0.06],
    atkSpdPct: [0.02, 0.04, 0.06],
  },
  page1_fortress_breakers: {
    structDmgPct: [0.04, 0.07, 0.10],
    splashPct: [0.03, 0.05, 0.08],
  },
  page1_colossus_march: {
    movePct: [0.03, 0.06, 0.09],
    kbResist: [0.03, 0.05, 0.07],
    dmgPct: [0.02, 0.04, 0.06],
  },
  page1_siege_engineers: {
    structDmgPct: [0.04, 0.07, 0.10],
    rangePct: [0.02, 0.04, 0.06],
    splashPct: [0.04, 0.06, 0.09],
    magicDmgPct: [0.02, 0.04, 0.06],
  },
  page1_crushing_advance: {
    movePct: [0.03, 0.05, 0.08],
    hpPct: [0.02, 0.04, 0.06],
    chargeDmgPct: [0.03, 0.05, 0.08],
    cleavePct: [0.03, 0.05, 0.07],
  },
  page1_war_machine_escort: {
    armor: [0.02, 0.04, 0.06],
    kbResist: [0.03, 0.05, 0.08],
    atkSpdPct: [0.03, 0.05, 0.07],
    dmgReductionPct: [0.02, 0.04, 0.06],
  },
  page1_divine_guardians: {
    armor: [0.02, 0.04, 0.06],
    hpPct: [0.02, 0.04, 0.06],
    healPct: [0.03, 0.05, 0.08],
  },
  page1_sacred_protection: {
    golemDmgReductionPct: [0.02, 0.04, 0.06],
    incomingHealPct: [0.04, 0.07, 0.10],
    healPct: [0.03, 0.06, 0.09],
    healerDmgReductionPct: [0.02, 0.03, 0.05],
  },
  page1_mystic_fellowship: {
    magicDmgPct: [0.03, 0.05, 0.08],
    rangePct: [0.02, 0.04, 0.06],
    healPct: [0.03, 0.05, 0.08],
    incomingHealPct: [0.03, 0.05, 0.08],
  },
  page1_united_front: {
    dmgPct: [0.02, 0.04, 0.06],
    movePct: [0.03, 0.05, 0.07],
    hpPct: [0.02, 0.04, 0.06],
  },
  page1_balanced_kingdom: {
    hpPct: [0.03, 0.05, 0.08],
    archerDmgPct: [0.02, 0.04, 0.07],
    magicDmgPct: [0.03, 0.05, 0.08],
    healPct: [0.03, 0.05, 0.08],
  },
  page1_swift_execution: {
    atkSpdPct: [0.03, 0.05, 0.07],
    vsSupportPct: [0.03, 0.06, 0.09],
    movePct: [0.02, 0.04, 0.06],
  },
  page1_arcane_fortress: {
    armor: [0.02, 0.03, 0.05],
    dmgReductionPct: [0.02, 0.04, 0.06],
    splashPct: [0.03, 0.05, 0.07],
    magicDmgPct: [0.02, 0.04, 0.06],
    healPct: [0.02, 0.04, 0.06],
  },
  page1_conquerors_army: {
    dmgPct: [0.02, 0.04, 0.06],
    chargeDmgPct: [0.02, 0.04, 0.06],
    structDmgPct: [0.02, 0.04, 0.06],
  },
  page1_titan_assault: {
    structDmgPct: [0.03, 0.06, 0.09],
    vsLargeEliteBossPct: [0.03, 0.05, 0.08],
    movePct: [0.02, 0.04, 0.06],
  },
  page1_kings_dominion: {
    atkSpdPct: [0.02, 0.04, 0.06],
    incomingHealPct: [0.02, 0.04, 0.06],
    hpPct: [0.02, 0.04, 0.06],
    vsLargeEliteBossPct: [0.03, 0.05, 0.08],
  },
  page1_eternal_kingdom: {
    hpPct: [0.03, 0.05, 0.08],
    atkSpdPct: [0.02, 0.04, 0.06],
    dmgReductionPct: [0.02, 0.04, 0.06],
    dmgPct: [0.02, 0.04, 0.06],
    healPct: [0.03, 0.05, 0.08],
  },
  // Category 5: Page 2 Specialized Synergies (20)
  bloodrage_legion: {
    dmgPct: [0.04, 0.07, 0.10],
    atkSpdPct: [0.03, 0.05, 0.08],
  },
  twinblade_ambush: {
    specialAtkPct: [0.04, 0.07, 0.09],
    vsRangedPct: [0.03, 0.06, 0.09],
  },
  savage_execution: {
    dmgPct: [0.03, 0.06, 0.09],
    cleavePct: [0.04, 0.06, 0.09],
  },
  iron_fist_brotherhood: {
    hpPct: [0.04, 0.07, 0.09],
    dmgPct: [0.03, 0.05, 0.08],
  },
  crimson_blades: {
    specialAtkPct: [0.03, 0.06, 0.08],
    atkSpdPct: [0.04, 0.06, 0.09],
  },
  ruthless_hunters: {
    atkSpdPct: [0.04, 0.06, 0.09],
    dmgPct: [0.03, 0.06, 0.08],
  },
  whirling_blades: {
    atkSpdPct: [0.03, 0.06, 0.08],
    moveSpdPct: [0.03, 0.06, 0.08],
  },
  battlefield_butchers: {
    cleavePct: [0.04, 0.07, 0.09],
    dmgPct: [0.03, 0.05, 0.08],
  },
  polearm_phalanx: {
    hpPct: [0.04, 0.06, 0.09],
    kbResist: [0.04, 0.06, 0.09],
  },
  spearhead_formation: {
    rangePct: [0.03, 0.06, 0.08],
    dmgPct: [0.03, 0.05, 0.08],
  },
  ironwall_formation: {
    armor: [0.02, 0.04, 0.06],
    dmgReductionPct: [0.03, 0.05, 0.08],
  },
  piercing_vanguard: {
    dmgPct: [0.03, 0.06, 0.08],
    rangePct: [0.03, 0.05, 0.07],
  },
  unbroken_frontline: {
    hpPct: [0.03, 0.06, 0.09],
    kbResist: [0.03, 0.06, 0.08],
  },
  steel_rain: {
    atkSpdPct: [0.04, 0.06, 0.09],
    dmgPct: [0.03, 0.05, 0.07],
  },
  frozen_barrage: {
    dmgPct: [0.04, 0.07, 0.09],
    atkSpdPct: [0.03, 0.05, 0.08],
  },
  winter_hunters: {
    dmgPct: [0.03, 0.06, 0.08],
    rangePct: [0.03, 0.05, 0.08],
  },
  piercing_bolts: {
    dmgPct: [0.04, 0.06, 0.09],
    rangePct: [0.03, 0.05, 0.07],
  },
  frostfire_alliance: {
    magicDmgPct: [0.04, 0.07, 0.10],
    atkSpdPct: [0.03, 0.05, 0.08],
  },
  tempest_grove: {
    magicDmgPct: [0.04, 0.07, 0.09],
    splashPct: [0.03, 0.06, 0.08],
  },
  elemental_overload: {
    magicDmgPct: [0.04, 0.07, 0.10],
    splashPct: [0.03, 0.06, 0.08],
  },
  // Category 6: Page 3 Elite Synergies (20)
  executioners_court: {
    dmgPct: [0.04, 0.07, 0.10],
    cleavePct: [0.03, 0.06, 0.09],
  },
  royal_bloodline: {
    hpPct: [0.04, 0.06, 0.09],
    dmgPct: [0.03, 0.06, 0.08],
  },
  crimson_judgment: {
    dmgPct: [0.03, 0.06, 0.09],
    cleavePct: [0.04, 0.06, 0.09],
  },
  kings_wrath: {
    atkSpdPct: [0.03, 0.06, 0.08],
    dmgPct: [0.04, 0.07, 0.09],
  },
  ironbreakers: {
    dmgPct: [0.04, 0.06, 0.09],
    cleavePct: [0.03, 0.06, 0.09],
  },
  champions_oath: {
    hpPct: [0.04, 0.06, 0.09],
    dmgReductionPct: [0.03, 0.05, 0.07],
  },
  relentless_titans: {
    hpPct: [0.03, 0.06, 0.09],
    kbResist: [0.04, 0.06, 0.09],
  },
  sacred_bastion: {
    dmgReductionPct: [0.03, 0.06, 0.08],
    hpPct: [0.03, 0.06, 0.08],
  },
  colossus_pact: {
    hpPct: [0.04, 0.07, 0.09],
    armor: [0.02, 0.04, 0.06],
  },
  unbreakable_guardians: {
    armor: [0.02, 0.04, 0.06],
    kbResist: [0.04, 0.06, 0.09],
  },
  fortress_keepers: {
    hpPct: [0.03, 0.06, 0.08],
    dmgReductionPct: [0.03, 0.05, 0.08],
  },
  divine_protection: {
    dmgReductionPct: [0.03, 0.05, 0.08],
    hpPct: [0.03, 0.05, 0.08],
  },
  stonebound_defense: {
    hpPct: [0.04, 0.06, 0.09],
    armor: [0.02, 0.04, 0.05],
  },
  royal_marksmen: {
    dmgPct: [0.04, 0.07, 0.09],
    atkSpdPct: [0.03, 0.05, 0.08],
  },
  piercing_dominion: {
    rangePct: [0.03, 0.06, 0.08],
    dmgPct: [0.03, 0.05, 0.08],
  },
  deadeye_formation: {
    atkSpdPct: [0.04, 0.07, 0.09],
    dmgPct: [0.03, 0.05, 0.07],
  },
  gravebound_legion: {
    magicDmgPct: [0.04, 0.07, 0.09],
    splashPct: [0.03, 0.05, 0.08],
  },
  dark_ascension: {
    dmgPct: [0.04, 0.06, 0.09],
    hpPct: [0.03, 0.06, 0.08],
  },
  arcane_cataclysm: {
    magicDmgPct: [0.04, 0.07, 0.10],
    splashPct: [0.04, 0.06, 0.08],
  },
  divine_fellowship: {
    healPct: [0.04, 0.07, 0.09],
    incomingHealPct: [0.03, 0.06, 0.09],
    dmgReductionPct: [0.03, 0.05, 0.07],
  },
} as const;

const pct = (value: number): number => Math.round(value * 100);

/* -------------------------------------------------------------------------- */
/* 1. BASIC TROOP SYNERGIES (8)                                               */
/* -------------------------------------------------------------------------- */

export const BASIC_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'infantry',
    kind: 'basic',
    requirementMode: 'exact',
    name: 'Infantry',
    subtitle: 'Swordsmen & Spearmen',
    affectedLabel: 'All living Swordsmen & Spearmen',
    guideDescription:
      'Reinforces your disciplined frontline shield-and-pike wall with higher maximum health and stronger knockback resistance.',
    mechanicNote:
      'Higher tiers scale both Max HP and Knockback Resistance cleanly without stacking prior tiers.',
    accentColor: '#38bdf8',
    qualifyingTroops: ['swordsman', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '2 Swordsmen + 1 Spearman',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: '+3% Max HP, +4% Knockback Resist',
        guideDetail: '+3% Max HP and +4% Knockback Resistance for Swordsmen and Spearmen.',
      },
      {
        tier: 2,
        label: '3 Swordsmen + 2 Spearmen',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: '+6% Max HP, +7% Knockback Resist',
        guideDetail: '+6% Max HP and +7% Knockback Resistance for Swordsmen and Spearmen.',
      },
      {
        tier: 3,
        label: '4 Swordsmen + 3 Spearmen',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: '+9% Max HP, +10% Knockback Resist',
        guideDetail: '+9% Max HP and +10% Knockback Resistance for Swordsmen and Spearmen.',
      },
    ],
  },
  {
    id: 'ranged',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Ranged',
    subtitle: 'Marksmen, Crossbows & Frost Archers',
    affectedLabel: 'All living Archers, Longbowmen, Crossbowmen, Frost Archers & Albion Rangers',
    guideDescription:
      'Accelerates draw and reload cadence across your ranged marksmen—including Crossbow Specialists and Whispering Bow Rangers—and unlocks Coordinated Volley at Tier III.',
    mechanicNote: `Tier III activates Coordinated Volley every ${SYNERGY_CAPS.RANGED_VOLLEY_COOLDOWN}s: each living Ranged marksman empowers their next normal projectile for +${pct(SYNERGY_CAPS.COORDINATED_VOLLEY_DAMAGE_BONUS)}% damage (without creating extra projectiles).`,
    accentColor: '#34d399',
    qualifyingTroops: [
      'archer',
      'longbowman',
      'crossbowman',
      'frost_archer',
      'albion_crossbow',
      'whispering_bow',
    ],
    tiers: [
      {
        tier: 1,
        label: '3 Ranged Marksmen',
        poolThreshold: 3,
        requirements: [{ troopId: 'archer', count: 3 }],
        bonusSummary: '+4% Attack Speed',
        guideDetail: '+4% Attack Speed for all living Ranged marksmen.',
      },
      {
        tier: 2,
        label: '4 Ranged Marksmen',
        poolThreshold: 4,
        requirements: [{ troopId: 'archer', count: 4 }],
        bonusSummary: '+7% Attack Speed',
        guideDetail: '+7% Attack Speed for all living Ranged marksmen (replaces Tier I).',
      },
      {
        tier: 3,
        label: '6 Ranged Marksmen',
        poolThreshold: 6,
        requirements: [{ troopId: 'archer', count: 6 }],
        bonusSummary: `+10% Atk Spd + Coordinated Volley (${SYNERGY_CAPS.RANGED_VOLLEY_COOLDOWN}s)`,
        guideDetail: `+10% Attack Speed plus Coordinated Volley every ${SYNERGY_CAPS.RANGED_VOLLEY_COOLDOWN}s (+${pct(SYNERGY_CAPS.COORDINATED_VOLLEY_DAMAGE_BONUS)}% next-shot damage per Ranged marksman).`,
      },
    ],
  },
  {
    id: 'cavalry',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Cavalry',
    subtitle: 'Lancer Outriders',
    affectedLabel: 'All living Cavalry',
    guideDescription:
      'Spurs mounted lancers across the battlefield faster and amplifies lance charge impact across every tier.',
    mechanicNote:
      'Charge Damage bonus scales every tier cleanly on mounted Cavalry lance strikes.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Cavalry',
        poolThreshold: 2,
        requirements: [{ troopId: 'cavalry', count: 2 }],
        bonusSummary: '+4% Move Speed, +4% Charge Dmg',
        guideDetail: '+4% Movement Speed and +4% Charge Damage for all living Cavalry.',
      },
      {
        tier: 2,
        label: '3 Cavalry',
        poolThreshold: 3,
        requirements: [{ troopId: 'cavalry', count: 3 }],
        bonusSummary: '+6% Move Speed, +7% Charge Dmg',
        guideDetail: '+6% Movement Speed and +7% Charge Damage for all living Cavalry.',
      },
      {
        tier: 3,
        label: '4 Cavalry',
        poolThreshold: 4,
        requirements: [{ troopId: 'cavalry', count: 4 }],
        bonusSummary: '+8% Move Speed, +10% Charge Dmg',
        guideDetail: '+8% Movement Speed and +10% Charge Damage for all living Cavalry.',
      },
    ],
  },
  {
    id: 'assassin',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Assassin',
    subtitle: 'Shadowblades',
    affectedLabel: 'All living Assassins',
    guideDescription:
      'Sharpens Shadowblade strikes across every tier, raising base lethality and bonus damage against enemy ranged squads.',
    mechanicNote:
      'Both Base Damage and anti-Ranged bonus scale together from Tier I through Tier III.',
    accentColor: '#a78bfa',
    qualifyingTroops: ['assassin'],
    tiers: [
      {
        tier: 1,
        label: '2 Assassins',
        poolThreshold: 2,
        requirements: [{ troopId: 'assassin', count: 2 }],
        bonusSummary: '+3% Damage, +4% vs Ranged',
        guideDetail: '+3% Base Damage and +4% Damage vs enemy Ranged units.',
      },
      {
        tier: 2,
        label: '3 Assassins',
        poolThreshold: 3,
        requirements: [{ troopId: 'assassin', count: 3 }],
        bonusSummary: '+5% Damage, +7% vs Ranged',
        guideDetail: '+5% Base Damage and +7% Damage vs enemy Ranged units.',
      },
      {
        tier: 3,
        label: '4 Assassins',
        poolThreshold: 4,
        requirements: [{ troopId: 'assassin', count: 4 }],
        bonusSummary: '+7% Damage, +10% vs Ranged',
        guideDetail: '+7% Base Damage and +10% Damage vs enemy Ranged units.',
      },
    ],
  },
  {
    id: 'arcane',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Arcane',
    subtitle: 'Arcane Casters',
    affectedLabel: 'All living Mages & Magic Troops',
    guideDescription:
      'Channels arcane resonance through your Mages, Ice Mages, Fire Sorcerers, Stormcallers, Necromancers, and Druids, intensifying magic damage and spell radius.',
    mechanicNote:
      'Wider spell splash radius lets arcane casters hit more clustered foes across every spell tier.',
    accentColor: '#facc15',
    qualifyingTroops: ['mage', 'ice_mage', 'fire_sorcerer', 'stormcaller', 'necromancer', 'druid'],
    tiers: [
      {
        tier: 1,
        label: '2 Arcane Casters',
        poolThreshold: 2,
        requirements: [{ troopId: 'mage', count: 2 }],
        bonusSummary: '+4% Magic Damage, +4% Spell Radius',
        guideDetail: '+4% Magic Damage and +4% Spell Radius for all living magic troops.',
      },
      {
        tier: 2,
        label: '3 Arcane Casters',
        poolThreshold: 3,
        requirements: [{ troopId: 'mage', count: 3 }],
        bonusSummary: '+7% Magic Damage, +7% Spell Radius',
        guideDetail: '+7% Magic Damage and +7% Spell Radius for all living magic troops.',
      },
      {
        tier: 3,
        label: '4 Arcane Casters',
        poolThreshold: 4,
        requirements: [{ troopId: 'mage', count: 4 }],
        bonusSummary: '+10% Magic Damage, +10% Spell Radius',
        guideDetail: '+10% Magic Damage and +10% Spell Radius for all living magic troops.',
      },
    ],
  },
  {
    id: 'support',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Support',
    subtitle: 'Healers & Holy Staff Clerics',
    affectedLabel: 'All living Healers, Holy Staff Clerics & healed allies',
    guideDescription:
      'Empowers restoration magic across Sunweaver Healers and Holy Staff Clerics, wrapping tended allies in temporary protective shields.',
    mechanicNote: `Applies a 2% / 3% / 4% Max HP barrier for ${SYNERGY_CAPS.SUPPORT_SHIELD_DURATION}s on heal (once every ${SYNERGY_CAPS.SUPPORT_SHIELD_COOLDOWN}s per ally, capped at ${pct(SYNERGY_CAPS.MAX_SHIELD_HP_PCT)}% Max HP total shield).`,
    accentColor: '#2dd4bf',
    qualifyingTroops: ['healer', 'holy_staff'],
    tiers: [
      {
        tier: 1,
        label: '2 Support Clerics',
        poolThreshold: 2,
        requirements: [{ troopId: 'healer', count: 2 }],
        bonusSummary: '+4% Healing, +2% Heal Shield',
        guideDetail: '+4% Healing Effectiveness and a 2% Max HP Shield on heal (3s, 8s CD).',
      },
      {
        tier: 2,
        label: '3 Support Clerics',
        poolThreshold: 3,
        requirements: [{ troopId: 'healer', count: 3 }],
        bonusSummary: '+7% Healing, +3% Heal Shield',
        guideDetail: '+7% Healing Effectiveness and a 3% Max HP Shield on heal (3s, 8s CD).',
      },
      {
        tier: 3,
        label: '4 Support Clerics',
        poolThreshold: 4,
        requirements: [{ troopId: 'healer', count: 4 }],
        bonusSummary: '+10% Healing, +4% Heal Shield',
        guideDetail: '+10% Healing Effectiveness and a 4% Max HP Shield on heal (3s, 8s CD).',
      },
    ],
  },
  {
    id: 'heavy',
    kind: 'basic',
    requirementMode: 'exact',
    name: 'Heavy',
    subtitle: 'Tanks & Golems',
    affectedLabel: 'All living Tanks & Golems',
    guideDescription:
      'Fortifies heavy iron plate and living granite across Tanks and Golems, scaling both Armor and Maximum HP.',
    mechanicNote:
      'Requires dedicated pairing of Tanks alongside Runestone Golems on the battlefield.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['tank', 'golem'],
    tiers: [
      {
        tier: 1,
        label: '2 Tanks + 1 Golem',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: '+3% Armor, +4% Max HP',
        guideDetail: '+3% Armor and +4% Maximum HP for all living Tanks and Golems.',
      },
      {
        tier: 2,
        label: '3 Tanks + 2 Golems',
        requirements: [
          { troopId: 'tank', count: 3 },
          { troopId: 'golem', count: 2 },
        ],
        bonusSummary: '+5% Armor, +7% Max HP',
        guideDetail: '+5% Armor and +7% Maximum HP for all living Tanks and Golems.',
      },
      {
        tier: 3,
        label: '4 Tanks + 3 Golems',
        requirements: [
          { troopId: 'tank', count: 4 },
          { troopId: 'golem', count: 3 },
        ],
        bonusSummary: '+7% Armor, +10% Max HP',
        guideDetail: '+7% Armor and +10% Maximum HP for all living Tanks and Golems.',
      },
    ],
  },
  {
    id: 'siege',
    kind: 'basic',
    requirementMode: 'pool',
    name: 'Siege',
    subtitle: 'Siege Carts',
    affectedLabel: 'All living Siege Carts',
    guideDescription:
      'Improves artillery loading cadence and demolition power against enemy towers and keeps across all tiers.',
    mechanicNote:
      'Bastioncrest uses Siege Carts (`siege_engine`) as its Siege Engine unit.',
    accentColor: '#fb923c',
    qualifyingTroops: ['siege_engine'],
    tiers: [
      {
        tier: 1,
        label: '2 Siege Carts',
        poolThreshold: 2,
        requirements: [{ troopId: 'siege_engine', count: 2 }],
        bonusSummary: '+5% Structure Dmg, +3% Atk Speed',
        guideDetail: '+5% Structure Damage and +3% Attack Speed for Siege Carts.',
      },
      {
        tier: 2,
        label: '3 Siege Carts',
        poolThreshold: 3,
        requirements: [{ troopId: 'siege_engine', count: 3 }],
        bonusSummary: '+8% Structure Dmg, +5% Atk Speed',
        guideDetail: '+8% Structure Damage and +5% Attack Speed for Siege Carts.',
      },
      {
        tier: 3,
        label: '4 Siege Carts',
        poolThreshold: 4,
        requirements: [{ troopId: 'siege_engine', count: 4 }],
        bonusSummary: '+12% Structure Dmg, +7% Atk Speed',
        guideDetail: '+12% Structure Damage and +7% Attack Speed for Siege Carts.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 2. ECONOMIC SYNERGIES (8)                                                  */
/* -------------------------------------------------------------------------- */

export const ECONOMIC_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'quartermaster',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Quartermaster',
    subtitle: 'Swordsman + Archer + Spearman',
    affectedLabel: 'Level Completion Supplies (Iron)',
    guideDescription:
      'Organizes baggage wagons behind your main infantry-archer core, delivering bonus Iron Ingots upon completing the level.',
    mechanicNote:
      'Timing: Awarded once upon Level Completion (Victory), based on the highest tier reached during the battle.',
    accentColor: '#eab308',
    qualifyingTroops: ['swordsman', 'archer', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 2 Archers + 1 Spear',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: '+1 Iron (on Clear)',
        guideDetail: '+1 Iron Ingot awarded once on level completion.',
      },
      {
        tier: 2,
        label: '3 Swords + 3 Archers + 2 Spears',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 3 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: '+2 Iron (on Clear)',
        guideDetail: '+2 Iron Ingots awarded once on level completion.',
      },
      {
        tier: 3,
        label: '4 Swords + 4 Archers + 3 Spears',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'archer', count: 4 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: '+3 Iron (on Clear)',
        guideDetail: '+3 Iron Ingots awarded once on level completion.',
      },
    ],
  },
  {
    id: 'treasure_hunters',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Treasure Hunters',
    subtitle: 'Assassin + Cavalry',
    affectedLabel: 'Level Completion Battle Rewards',
    guideDescription:
      'Swift scouts raid enemy supply vaults during the siege, claiming extra Arcane Shards upon victory.',
    mechanicNote:
      'Timing: Awarded once upon Level Completion (Victory), recorded by highest tier reached.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['assassin', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Assassins + 2 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: '+1 Arcane (on Clear)',
        guideDetail: '+1 Arcane Shard awarded once on Victory.',
      },
      {
        tier: 2,
        label: '3 Assassins + 3 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 3 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: '+2 Arcane (on Clear)',
        guideDetail: '+2 Arcane Shards awarded once on Victory.',
      },
      {
        tier: 3,
        label: '4 Assassins + 4 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 4 },
          { troopId: 'cavalry', count: 4 },
        ],
        bonusSummary: '+3 Arcane (on Clear)',
        guideDetail: '+3 Arcane Shards awarded once on Victory.',
      },
    ],
  },
  {
    id: 'trade_network',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Trade Network',
    subtitle: 'Archer + Healer + Siege Cart',
    affectedLabel: 'Starting Command Energy',
    guideDescription:
      'Builds long-range caravan links that supply +8 / +15 / +22 bonus Starting Command Energy at the start of your next level plus a one-time convoy drop when formed.',
    mechanicNote:
      'Timing: Consumed once at Level Start on the following mission (+8/+15/+22 Starting Energy) and pulses a non-repeating +5/+10/+15 convoy surge when first forged in battle.',
    accentColor: '#34d399',
    qualifyingTroops: ['archer', 'healer', 'siege_engine'],
    tiers: [
      {
        tier: 1,
        label: '2 Archers + 1 Healer + 1 Siege',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'healer', count: 1 },
          { troopId: 'siege_engine', count: 1 },
        ],
        bonusSummary: '+8 Start Energy (+5 Convoy once)',
        guideDetail: '+8 Starting Energy next level start, plus +5 one-time Convoy Energy.',
      },
      {
        tier: 2,
        label: '3 Archers + 2 Healers + 2 Siege',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'healer', count: 2 },
          { troopId: 'siege_engine', count: 2 },
        ],
        bonusSummary: '+15 Start Energy (+10 Convoy)',
        guideDetail: '+15 Starting Energy next level start, plus +10 total Convoy Energy.',
      },
      {
        tier: 3,
        label: '4 Archers + 3 Healers + 3 Siege',
        requirements: [
          { troopId: 'archer', count: 4 },
          { troopId: 'healer', count: 3 },
          { troopId: 'siege_engine', count: 3 },
        ],
        bonusSummary: '+22 Start Energy (+15 Convoy)',
        guideDetail: '+22 Starting Energy next level start, plus +15 total Convoy Energy.',
      },
    ],
  },
  {
    id: 'recruiters',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Recruiters',
    subtitle: 'Swordsman + Spearman + Cavalry',
    affectedLabel: 'Vanguard & Skirmish Recruitment Cost',
    guideDescription:
      'Expedites field mustering, reducing Command Energy needed to recruit Vanguard infantry, Ranged marksmen, and Skirmishers across all roster pages.',
    mechanicNote:
      'Timing: Applied upon unit recruitment/deployment. Combined cost discounts with Provisioners are capped at -3 Energy (min cost 7).',
    accentColor: '#38bdf8',
    qualifyingTroops: ['swordsman', 'spearman', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 2 Spears + 1 Cav',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'cavalry', count: 1 },
        ],
        bonusSummary: '-1 Recruit Energy Cost',
        guideDetail: '-1 Command Energy cost to recruit Vanguard, Ranged, and Skirmish troops.',
      },
      {
        tier: 2,
        label: '3 Swords + 3 Spears + 2 Cav',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: '-1 Recruit Energy Cost',
        guideDetail: '-1 Command Energy cost to recruit Vanguard, Ranged, and Skirmish troops.',
      },
      {
        tier: 3,
        label: '4 Swords + 4 Spears + 3 Cav',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 4 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: '-2 Recruit Energy Cost',
        guideDetail: '-2 Command Energy cost to recruit Vanguard, Ranged, and Skirmish troops.',
      },
    ],
  },
  {
    id: 'spoils_of_war',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Spoils of War',
    subtitle: 'Swordsman + Assassin + Cavalry',
    affectedLabel: 'Command Energy on Enemy Defeat',
    guideDescription:
      'Raiding parties reclaim Command Energy each time an enemy falls while this synergy is active.',
    mechanicNote:
      'Timing: Awarded once per defeated enemy, strictly capped per battle (24 / 42 / 60 Energy) so wave stalling cannot grant unlimited supplies.',
    accentColor: '#fb7185',
    qualifyingTroops: ['swordsman', 'assassin', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 1 Assassin + 2 Cav',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: '+1 Energy/Kill (Cap 24)',
        guideDetail: '+1 Command Energy gained per defeated enemy (capped at 24 Energy per battle).',
      },
      {
        tier: 2,
        label: '3 Swords + 2 Assassins + 3 Cav',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: '+2 Energy/Kill (Cap 42)',
        guideDetail: '+2 Command Energy gained per defeated enemy (capped at 42 Energy per battle).',
      },
      {
        tier: 3,
        label: '4 Swords + 3 Assassins + 4 Cav',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'assassin', count: 3 },
          { troopId: 'cavalry', count: 4 },
        ],
        bonusSummary: '+3 Energy/Kill (Cap 60)',
        guideDetail: '+3 Command Energy gained per defeated enemy (capped at 60 Energy per battle).',
      },
    ],
  },
  {
    id: 'provisioners',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Provisioners',
    subtitle: 'Healer + Spearman + Tank',
    affectedLabel: 'All Troop Deployment Costs',
    guideDescription:
      'Streamlines ration trains across the field, lowering deployment Command Energy costs for every troop with extra savings on Heavy & Support units.',
    mechanicNote:
      'Timing: Applied dynamically at troop Deployment. Combined discount with Recruiters is capped at -3 Energy (min cost 7).',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['healer', 'spearman', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '2 Healers + 2 Spears + 2 Tanks',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '-1 Energy Cost (All Troops)',
        guideDetail: '-1 Energy deploy cost army-wide.',
      },
      {
        tier: 2,
        label: '3 Healers + 3 Spears + 3 Tanks',
        requirements: [
          { troopId: 'healer', count: 3 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'tank', count: 3 },
        ],
        bonusSummary: '-1 Energy Cost (-2 Heavy/Sup)',
        guideDetail: '-1 Energy deploy cost army-wide (-2 for Heavy, Magic & Support units).',
      },
      {
        tier: 3,
        label: '4 Healers + 4 Spears + 4 Tanks',
        requirements: [
          { troopId: 'healer', count: 4 },
          { troopId: 'spearman', count: 4 },
          { troopId: 'tank', count: 4 },
        ],
        bonusSummary: '-2 Energy Cost (-3 Heavy/Sup)',
        guideDetail: '-2 Energy deploy cost army-wide (-3 for Heavy, Magic & Support units).',
      },
    ],
  },
  {
    id: 'royal_treasury',
    kind: 'economic',
    requirementMode: 'exact',
    name: 'Royal Treasury',
    subtitle: 'Mage + Healer + Swordsman',
    affectedLabel: 'Level Completion Preservation Bonus',
    guideDescription:
      'Rewards disciplined commanders who preserve their army through victory with extra Iron Ingots when losses stay low.',
    mechanicNote:
      'Timing: Awarded once on Level Completion (Victory) if active when the enemy Keep falls (bonus Iron if ≤3 troops fell).',
    accentColor: '#c084fc',
    qualifyingTroops: ['mage', 'healer', 'swordsman'],
    tiers: [
      {
        tier: 1,
        label: '2 Mages + 2 Healers + 2 Swords',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 2 },
          { troopId: 'swordsman', count: 2 },
        ],
        bonusSummary: '+1 Iron if ≤3 Lost',
        guideDetail: '+1 Iron Ingot on Victory if ≤3 allies fell.',
      },
      {
        tier: 2,
        label: '3 Mages + 3 Healers + 3 Swords',
        requirements: [
          { troopId: 'mage', count: 3 },
          { troopId: 'healer', count: 3 },
          { troopId: 'swordsman', count: 3 },
        ],
        bonusSummary: '+2 Iron if ≤3 Lost',
        guideDetail: '+2 Iron Ingots on Victory if ≤3 allies fell.',
      },
      {
        tier: 3,
        label: '4 Mages + 4 Healers + 4 Swords',
        requirements: [
          { troopId: 'mage', count: 4 },
          { troopId: 'healer', count: 4 },
          { troopId: 'swordsman', count: 4 },
        ],
        bonusSummary: '+3 Iron if ≤3 Lost',
        guideDetail: '+3 Iron Ingots on Victory if ≤3 allies fell.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 3. ARMY UTILITY SYNERGIES (10)                                             */
/* -------------------------------------------------------------------------- */

export const UTILITY_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'commanders',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Commanders',
    subtitle: 'Swordsman + Cavalry + Archer',
    affectedLabel: 'All living friendly troops',
    guideDescription:
      'Field captains coordinate strikes across every lane, radiating a steady army-wide Attack Speed aura.',
    mechanicNote:
      'Applies to all living friendly troops on the field (capped cleanly at +20% total Attack Speed from synergies).',
    accentColor: '#fbbf24',
    qualifyingTroops: ['swordsman', 'cavalry', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 1 Cav + 2 Archers',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'cavalry', count: 1 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: '+4% Army Attack Speed',
        guideDetail: '+4% Attack Speed aura for all living friendly troops.',
      },
      {
        tier: 2,
        label: '3 Swords + 2 Cav + 3 Archers',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'cavalry', count: 2 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: '+7% Army Attack Speed',
        guideDetail: '+7% Attack Speed aura for all living friendly troops.',
      },
      {
        tier: 3,
        label: '4 Swords + 3 Cav + 4 Archers',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'cavalry', count: 3 },
          { troopId: 'archer', count: 4 },
        ],
        bonusSummary: '+10% Army Attack Speed',
        guideDetail: '+10% Attack Speed aura for all living friendly troops.',
      },
    ],
  },
  {
    id: 'scouts',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Scouts',
    subtitle: 'Archer + Assassin + Cavalry',
    affectedLabel: 'All living friendly troops',
    guideDescription:
      'Outrider pathfinders chart clear approaches, accelerating movement speed across your entire deployed army.',
    mechanicNote:
      'Capped cleanly alongside Cavalry speed bonuses at +20% maximum Move Speed from synergies.',
    accentColor: '#38bdf8',
    qualifyingTroops: ['archer', 'assassin', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Archers + 2 Assassins + 1 Cav',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 1 },
        ],
        bonusSummary: '+5% Army Move Speed',
        guideDetail: '+5% Movement Speed for all living friendly troops.',
      },
      {
        tier: 2,
        label: '3 Archers + 3 Assassins + 2 Cav',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'assassin', count: 3 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: '+8% Army Move Speed',
        guideDetail: '+8% Movement Speed for all living friendly troops.',
      },
      {
        tier: 3,
        label: '4 Archers + 4 Assassins + 3 Cav',
        requirements: [
          { troopId: 'archer', count: 4 },
          { troopId: 'assassin', count: 4 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: '+12% Army Move Speed',
        guideDetail: '+12% Movement Speed for all living friendly troops.',
      },
    ],
  },
  {
    id: 'field_medics',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Field Medics',
    subtitle: 'Healer + Swordsman + Spearman',
    affectedLabel: 'All living friendly troops',
    guideDescription:
      'Embeds combat medics inside infantry ranks to amplify healing received and purge enemy Weaken curses.',
    mechanicNote:
      'Tier II halves remaining Weaken duration when healed; Tier III removes Weaken completely.',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['healer', 'swordsman', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '2 Healers + 2 Swords + 1 Spear',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: '+5% Incoming Healing',
        guideDetail: '+5% Healing Received for all living friendly troops.',
      },
      {
        tier: 2,
        label: '3 Healers + 3 Swords + 2 Spears',
        requirements: [
          { troopId: 'healer', count: 3 },
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: '+9% Healing + Halve Weaken',
        guideDetail: '+9% Healing Received; Healers halve Weaken duration on healed allies.',
      },
      {
        tier: 3,
        label: '4 Healers + 4 Swords + 3 Spears',
        requirements: [
          { troopId: 'healer', count: 4 },
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: '+13% Healing + Cleanse Weaken',
        guideDetail: '+13% Healing Received; Healers completely cleanse Weaken debuffs.',
      },
    ],
  },
  {
    id: 'formation_masters',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Formation Masters',
    subtitle: 'Swordsman + Spearman + Tank',
    affectedLabel: 'Grouped friendly troops',
    guideDescription:
      'Tightens interlocking battle formations so soldiers standing near allies take reduced incoming damage.',
    mechanicNote: `Applies whenever at least 1 other living friendly troop stands within ${SYNERGY_CAPS.FORMATION_COHESION_RADIUS} world units.`,
    accentColor: '#60a5fa',
    qualifyingTroops: ['swordsman', 'spearman', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 2 Spears + 2 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '-3% Damage Taken near Ally',
        guideDetail: 'Troops within 85px of an ally take 3% less incoming damage.',
      },
      {
        tier: 2,
        label: '3 Swords + 3 Spears + 3 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'tank', count: 3 },
        ],
        bonusSummary: '-6% Damage Taken near Ally',
        guideDetail: 'Troops within 85px of an ally take 6% less incoming damage.',
      },
      {
        tier: 3,
        label: '4 Swords + 4 Spears + 4 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 4 },
          { troopId: 'tank', count: 4 },
        ],
        bonusSummary: '-9% Damage Taken near Ally',
        guideDetail: 'Troops within 85px of an ally take 9% less incoming damage.',
      },
    ],
  },
  {
    id: 'war_drummers',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'War Drummers',
    subtitle: 'Swordsman + Archer + Siege Cart',
    affectedLabel: 'Deploy & Unit Ability Cooldowns',
    guideDescription:
      'Drums drive rapid troop readiness, reducing both troop deployment cooldowns and combat ability cooldowns (Cavalry Charge & Assassin Evade).',
    mechanicNote:
      'Capped safely at 16% total cooldown reduction from synergies.',
    accentColor: '#f97316',
    qualifyingTroops: ['swordsman', 'archer', 'siege_engine'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 2 Archers + 1 Siege',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'siege_engine', count: 1 },
        ],
        bonusSummary: '-5% Deploy & Ability Cooldowns',
        guideDetail: 'Reduces troop deploy cooldowns and Charge/Evade ability cooldowns by 5%.',
      },
      {
        tier: 2,
        label: '3 Swords + 3 Archers + 2 Siege',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 3 },
          { troopId: 'siege_engine', count: 2 },
        ],
        bonusSummary: '-9% Deploy & Ability Cooldowns',
        guideDetail: 'Reduces troop deploy cooldowns and Charge/Evade ability cooldowns by 9%.',
      },
      {
        tier: 3,
        label: '4 Swords + 4 Archers + 3 Siege',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'archer', count: 4 },
          { troopId: 'siege_engine', count: 3 },
        ],
        bonusSummary: '-13% Deploy & Ability Cooldowns',
        guideDetail: 'Reduces troop deploy cooldowns and Charge/Evade ability cooldowns by 13%.',
      },
    ],
  },
  {
    id: 'rallying_banner',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Rallying Banner',
    subtitle: 'Swordsman + Healer + Cavalry',
    affectedLabel: 'All living friendly troops',
    guideDescription:
      'Periodically sounds a Battle Rally across the field, granting a temporary burst of Movement Speed and Attack Speed.',
    mechanicNote:
      'Runs on a persistent battle rally timer without triggering repeatedly on synergy recalculation.',
    accentColor: '#f43f5e',
    qualifyingTroops: ['swordsman', 'healer', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 1 Healer + 2 Cav',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'healer', count: 1 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: 'Rally (18s): +6% Spd / +5% Atk Spd (4s)',
        guideDetail: 'Every 18s while fighting, grants +6% Move Speed and +5% Attack Speed for 4s.',
      },
      {
        tier: 2,
        label: '3 Swords + 2 Healers + 3 Cav',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'healer', count: 2 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: 'Rally (16s): +9% Spd / +8% Atk Spd (4.5s)',
        guideDetail: 'Every 16s while fighting, grants +9% Move Speed and +8% Attack Speed for 4.5s.',
      },
      {
        tier: 3,
        label: '4 Swords + 3 Healers + 4 Cav',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'healer', count: 3 },
          { troopId: 'cavalry', count: 4 },
        ],
        bonusSummary: 'Rally (14s): +12% Spd / +10% Atk Spd (5s)',
        guideDetail: 'Every 14s while fighting, grants +12% Move Speed and +10% Attack Speed for 5s.',
      },
    ],
  },
  {
    id: 'engineers',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Engineers',
    subtitle: 'Siege Cart + Golem + Mage',
    affectedLabel: 'All living Siege Carts',
    guideDescription:
      'Combines siegewright torsion, runic calibration, and heavy stone bracing to boost Siege Cart attack speed, structure damage, and range.',
    mechanicNote:
      'Applies cleanly to Siege Carts alongside Basic Siege within safe global caps.',
    accentColor: '#fb923c',
    qualifyingTroops: ['siege_engine', 'golem', 'mage'],
    tiers: [
      {
        tier: 1,
        label: '2 Siege + 2 Golems + 1 Mage',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'golem', count: 2 },
          { troopId: 'mage', count: 1 },
        ],
        bonusSummary: '+5% Siege Atk Spd, +6% Struct Dmg',
        guideDetail: 'Siege Carts gain +5% Attack Speed, +6% Structure Damage, and +5% Range.',
      },
      {
        tier: 2,
        label: '3 Siege + 3 Golems + 2 Mages',
        requirements: [
          { troopId: 'siege_engine', count: 3 },
          { troopId: 'golem', count: 3 },
          { troopId: 'mage', count: 2 },
        ],
        bonusSummary: '+8% Siege Atk Spd, +10% Struct Dmg',
        guideDetail: 'Siege Carts gain +8% Attack Speed, +10% Structure Damage, and +8% Range.',
      },
      {
        tier: 3,
        label: '4 Siege + 4 Golems + 3 Mages',
        requirements: [
          { troopId: 'siege_engine', count: 4 },
          { troopId: 'golem', count: 4 },
          { troopId: 'mage', count: 3 },
        ],
        bonusSummary: '+12% Siege Atk Spd, +14% Struct Dmg',
        guideDetail: 'Siege Carts gain +12% Attack Speed, +14% Structure Damage, and +12% Range.',
      },
    ],
  },
  {
    id: 'bodyguards',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Bodyguards',
    subtitle: 'Tank + Swordsman + Healer',
    affectedLabel: 'Ranged & Support near Tank/Swordsman',
    guideDescription:
      'Heavy escorts screen Ranged marksmen, Mages, Siege Carts, and Healers whenever they stay close to friendly Tanks or Swordsmen.',
    mechanicNote: `Protects friendly Ranged and Support troops within ${SYNERGY_CAPS.BODYGUARD_RADIUS} world units of a living Tank or Swordsman.`,
    accentColor: '#818cf8',
    qualifyingTroops: ['tank', 'swordsman', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '2 Tanks + 2 Swords + 1 Healer',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'swordsman', count: 2 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Protected Ranged/Support -4% Dmg',
        guideDetail: 'Ranged & Support within 110px of a Tank/Swordsman take 4% less damage.',
      },
      {
        tier: 2,
        label: '3 Tanks + 3 Swords + 2 Healers',
        requirements: [
          { troopId: 'tank', count: 3 },
          { troopId: 'swordsman', count: 3 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Protected Ranged/Support -7% Dmg',
        guideDetail: 'Ranged & Support within 110px of a Tank/Swordsman take 7% less damage.',
      },
      {
        tier: 3,
        label: '4 Tanks + 4 Swords + 3 Healers',
        requirements: [
          { troopId: 'tank', count: 4 },
          { troopId: 'swordsman', count: 4 },
          { troopId: 'healer', count: 3 },
        ],
        bonusSummary: 'Protected Ranged/Support -10% Dmg',
        guideDetail: 'Ranged & Support within 110px of a Tank/Swordsman take 10% less damage.',
      },
    ],
  },
  {
    id: 'survivors',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Survivors',
    subtitle: 'Tank + Healer + Golem',
    affectedLabel: 'Friendly troops below 40% HP',
    guideDescription:
      'Stalwart resolve hardens injured defenders, granting bonus damage reduction and armor whenever a friendly troop falls below 40% HP.',
    mechanicNote:
      'Activates automatically for any friendly troop currently at or below 40% Maximum HP.',
    accentColor: '#cbd5e1',
    qualifyingTroops: ['tank', 'healer', 'golem'],
    tiers: [
      {
        tier: 1,
        label: '2 Tanks + 2 Healers + 1 Golem',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'healer', count: 2 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: 'Low HP (<40%): -5% Dmg, +4% Armor',
        guideDetail: 'Allies below 40% HP take 5% less damage and gain +4% Armor.',
      },
      {
        tier: 2,
        label: '3 Tanks + 3 Healers + 2 Golems',
        requirements: [
          { troopId: 'tank', count: 3 },
          { troopId: 'healer', count: 3 },
          { troopId: 'golem', count: 2 },
        ],
        bonusSummary: 'Low HP (<40%): -8% Dmg, +7% Armor',
        guideDetail: 'Allies below 40% HP take 8% less damage and gain +7% Armor.',
      },
      {
        tier: 3,
        label: '4 Tanks + 4 Healers + 3 Golems',
        requirements: [
          { troopId: 'tank', count: 4 },
          { troopId: 'healer', count: 4 },
          { troopId: 'golem', count: 3 },
        ],
        bonusSummary: 'Low HP (<40%): -12% Dmg, +10% Armor',
        guideDetail: 'Allies below 40% HP take 12% less damage and gain +10% Armor.',
      },
    ],
  },
  {
    id: 'logistics_corps',
    kind: 'utility',
    requirementMode: 'exact',
    name: 'Logistics Corps',
    subtitle: 'Archer + Siege Cart + Healer',
    affectedLabel: 'Command Energy Capacity & Regen',
    guideDescription:
      'Expands Valorian Bastion supply depots using Bastioncrest’s Command Energy system, raising both Maximum Energy capacity and Energy regeneration rate.',
    mechanicNote:
      'Adjusts dynamically with living troops without overflowing Max Energy limits.',
    accentColor: '#facc15',
    qualifyingTroops: ['archer', 'siege_engine', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '2 Archers + 2 Siege + 1 Healer',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+8 Max Energy, +0.35/s Regen',
        guideDetail: '+8 Max Command Energy and +0.35 Energy/sec regeneration while active.',
      },
      {
        tier: 2,
        label: '3 Archers + 3 Siege + 2 Healers',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'siege_engine', count: 3 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: '+15 Max Energy, +0.65/s Regen',
        guideDetail: '+15 Max Command Energy and +0.65 Energy/sec regeneration while active.',
      },
      {
        tier: 3,
        label: '4 Archers + 4 Siege + 3 Healers',
        requirements: [
          { troopId: 'archer', count: 4 },
          { troopId: 'siege_engine', count: 4 },
          { troopId: 'healer', count: 3 },
        ],
        bonusSummary: '+22 Max Energy, +1.00/s Regen',
        guideDetail: '+22 Max Command Energy and +1.00 Energy/sec regeneration while active.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 4. SPECIAL COMBINATION SYNERGIES (10)                                      */
/* -------------------------------------------------------------------------- */

export const SPECIAL_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'vanguard_protectors',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Vanguard Protectors',
    subtitle: 'Swordsman + Archer',
    affectedLabel: 'Living Archers protected by Infantry',
    guideDescription:
      'Disciplined Swordsmen shield your bowline from incoming blows, granting Archers damage reduction while frontline infantry stand.',
    mechanicNote:
      'Applies whenever Swordsmen/Spearmen are alive on the field to screen your Archers.',
    accentColor: '#60a5fa',
    qualifyingTroops: ['swordsman', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '2 Swordsmen + 2 Archers',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: 'Archers take -4% Damage',
        guideDetail: 'All living Archers take 4% less incoming damage while infantry protect them.',
      },
      {
        tier: 2,
        label: '3 Swordsmen + 3 Archers',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: 'Archers take -7% Damage',
        guideDetail: 'All living Archers take 7% less incoming damage while infantry protect them.',
      },
      {
        tier: 3,
        label: '4 Swordsmen + 4 Archers',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'archer', count: 4 },
        ],
        bonusSummary: 'Archers take -10% Damage',
        guideDetail: 'All living Archers take 10% less incoming damage while infantry protect them.',
      },
    ],
  },
  {
    id: 'arcane_guardians',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Arcane Guardians',
    subtitle: 'Tank + Mage',
    affectedLabel: 'All living Mages',
    guideDescription:
      'Ironclad Tanks anchor the front so Sunfire Mages gain both defensive protection and amplified magical damage across every tier.',
    mechanicNote:
      'Higher tiers strengthen both Mage damage reduction and Magic Damage output simultaneously.',
    accentColor: '#c084fc',
    qualifyingTroops: ['tank', 'mage'],
    tiers: [
      {
        tier: 1,
        label: '2 Tanks + 2 Mages',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'mage', count: 2 },
        ],
        bonusSummary: 'Mages -4% Dmg Taken, +4% Magic Dmg',
        guideDetail: 'Mages take 4% less damage and deal +4% Magic Damage.',
      },
      {
        tier: 2,
        label: '3 Tanks + 3 Mages',
        requirements: [
          { troopId: 'tank', count: 3 },
          { troopId: 'mage', count: 3 },
        ],
        bonusSummary: 'Mages -7% Dmg Taken, +7% Magic Dmg',
        guideDetail: 'Mages take 7% less damage and deal +7% Magic Damage.',
      },
      {
        tier: 3,
        label: '4 Tanks + 4 Mages',
        requirements: [
          { troopId: 'tank', count: 4 },
          { troopId: 'mage', count: 4 },
        ],
        bonusSummary: 'Mages -10% Dmg Taken, +10% Magic Dmg',
        guideDetail: 'Mages take 10% less damage and deal +10% Magic Damage.',
      },
    ],
  },
  {
    id: 'combined_arms',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Combined Arms',
    subtitle: 'Spearman + Cavalry + Archer',
    affectedLabel: 'Spearmen, Cavalry & Archers',
    guideDescription:
      'Focus-fire tactics reward pikes, lancers, and archers with bonus damage whenever multiple friendly troop types engage the same enemy.',
    mechanicNote: `Bonus applies when at least 2 different friendly troop classes are targeting or fighting the same enemy; Tier III adds an Engage Attack Speed burst (+${pct(SYNERGY_CAPS.COMBINED_ARMS_ATK_SPD_BONUS)}% for ${SYNERGY_CAPS.COMBINED_ARMS_BUFF_DURATION}s).`,
    accentColor: '#fbbf24',
    qualifyingTroops: ['spearman', 'cavalry', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '2 Spears + 2 Cav + 2 Archers',
        requirements: [
          { troopId: 'spearman', count: 2 },
          { troopId: 'cavalry', count: 2 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: '+5% Dmg on Shared Enemy Target',
        guideDetail: '+5% Damage when 2+ friendly troop types engage the same enemy.',
      },
      {
        tier: 2,
        label: '3 Spears + 3 Cav + 3 Archers',
        requirements: [
          { troopId: 'spearman', count: 3 },
          { troopId: 'cavalry', count: 3 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: '+8% Dmg on Shared Enemy Target',
        guideDetail: '+8% Damage when 2+ friendly troop types engage the same enemy.',
      },
      {
        tier: 3,
        label: '4 Spears + 4 Cav + 4 Archers',
        requirements: [
          { troopId: 'spearman', count: 4 },
          { troopId: 'cavalry', count: 4 },
          { troopId: 'archer', count: 4 },
        ],
        bonusSummary: `+12% Dmg on Shared Target + Engage Burst (${SYNERGY_CAPS.COMBINED_ARMS_COOLDOWN}s CD)`,
        guideDetail: `+12% Damage on shared enemy targets plus +${pct(SYNERGY_CAPS.COMBINED_ARMS_ATK_SPD_BONUS)}% Attack Speed for ${SYNERGY_CAPS.COMBINED_ARMS_BUFF_DURATION}s upon engaging.`,
      },
    ],
  },
  {
    id: 'sacred_vanguard',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Sacred Vanguard',
    subtitle: 'Healer + Swordsman + Tank',
    affectedLabel: 'All living Swordsmen & Tanks',
    guideDescription:
      'Sanctifies your frontline core so Swordsmen and Tanks receive stronger restoration and steadfast defensive mitigation.',
    mechanicNote: `Tier III also adds a ${pct(SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_PCT)}% Max HP barrier for ${SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_DURATION}s when healed (${SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_COOLDOWN}s cooldown per ally).`,
    accentColor: '#34d399',
    qualifyingTroops: ['healer', 'swordsman', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '2 Healers + 2 Swords + 2 Tanks',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'swordsman', count: 2 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: 'Swords/Tanks +6% Healing, -4% Dmg',
        guideDetail: 'Swordsmen & Tanks receive +6% Incoming Healing and take 4% less damage.',
      },
      {
        tier: 2,
        label: '2 Healers + 3 Swords + 3 Tanks',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'swordsman', count: 3 },
          { troopId: 'tank', count: 3 },
        ],
        bonusSummary: 'Swords/Tanks +10% Healing, -7% Dmg',
        guideDetail: 'Swordsmen & Tanks receive +10% Incoming Healing and take 7% less damage.',
      },
      {
        tier: 3,
        label: '3 Healers + 4 Swords + 4 Tanks',
        requirements: [
          { troopId: 'healer', count: 3 },
          { troopId: 'swordsman', count: 4 },
          { troopId: 'tank', count: 4 },
        ],
        bonusSummary: `Swords/Tanks +14% Heal, -10% Dmg + Shield`,
        guideDetail: `Swordsmen & Tanks receive +14% Healing, -10% damage taken, and a ${pct(SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_PCT)}% Heal Shield.`,
      },
    ],
  },
  {
    id: 'death_from_the_flanks',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Death from the Flanks',
    subtitle: 'Assassin + Cavalry',
    affectedLabel: 'All living Assassins & Cavalry',
    guideDescription:
      'Turns Shadowblades and Lancer Cavalry into lethal backline predators against enemy ranged and support units.',
    mechanicNote: `Tier III also grants a ${pct(SYNERGY_CAPS.FLANK_KILL_SPEED_BONUS)}% pursuit sprint for ${SYNERGY_CAPS.FLANK_KILL_SPEED_DURATION}s after killing an enemy ranged or support unit.`,
    accentColor: '#f43f5e',
    qualifyingTroops: ['assassin', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '2 Assassins + 2 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: '+5% Dmg vs Ranged & Support',
        guideDetail: 'Assassins & Cavalry deal +5% damage to enemy Ranged and Support units.',
      },
      {
        tier: 2,
        label: '3 Assassins + 3 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 3 },
          { troopId: 'cavalry', count: 3 },
        ],
        bonusSummary: '+9% Dmg vs Ranged & Support',
        guideDetail: 'Assassins & Cavalry deal +9% damage to enemy Ranged and Support units.',
      },
      {
        tier: 3,
        label: '4 Assassins + 4 Cavalry',
        requirements: [
          { troopId: 'assassin', count: 4 },
          { troopId: 'cavalry', count: 4 },
        ],
        bonusSummary: `+13% vs Ranged/Support + Kill Sprint`,
        guideDetail: `Assassins & Cavalry deal +13% vs Ranged & Support and gain a ${SYNERGY_CAPS.FLANK_KILL_SPEED_DURATION}s pursuit sprint on backline kills.`,
      },
    ],
  },
  {
    id: 'arcane_barrage',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Arcane Barrage',
    subtitle: 'Mage + Archer',
    affectedLabel: 'All living Mages & Archers',
    guideDescription:
      'Synchronizes spellfire and bow volleys so Mages and Archers fire faster and unleash timed coordinated barrages.',
    mechanicNote: `Tier III fires a Coordinated Barrage every ${SYNERGY_CAPS.ARCANE_BARRAGE_COOLDOWN}s dealing ${pct(SYNERGY_CAPS.ARCANE_BARRAGE_DAMAGE_SCALE)}% normal attack damage against a shared valid target.`,
    accentColor: '#fde047',
    qualifyingTroops: ['mage', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '2 Mages + 2 Archers',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: '+4% Attack Speed (Mages & Archers)',
        guideDetail: '+4% Attack Speed for all living Mages and Archers.',
      },
      {
        tier: 2,
        label: '3 Mages + 3 Archers',
        requirements: [
          { troopId: 'mage', count: 3 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: '+7% Attack Speed (Mages & Archers)',
        guideDetail: '+7% Attack Speed for all living Mages and Archers.',
      },
      {
        tier: 3,
        label: '4 Mages + 4 Archers',
        requirements: [
          { troopId: 'mage', count: 4 },
          { troopId: 'archer', count: 4 },
        ],
        bonusSummary: `+10% Atk Spd + Coordinated Barrage (${SYNERGY_CAPS.ARCANE_BARRAGE_COOLDOWN}s)`,
        guideDetail: `+10% Attack Speed plus a Coordinated Barrage every ${SYNERGY_CAPS.ARCANE_BARRAGE_COOLDOWN}s.`,
      },
    ],
  },
  {
    id: 'siege_escort',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Siege Escort',
    subtitle: 'Siege Cart + Tank + Swordsman',
    affectedLabel: 'All living Siege Carts',
    guideDescription:
      'Armored escorts guard heavy artillery crews, cutting damage taken by Siege Carts and boosting their demolition output.',
    mechanicNote: `Tier III also adds +${pct(SYNERGY_CAPS.SIEGE_ESCORT_ATK_SPD_BONUS)}% Siege Attack Speed whenever a friendly Tank or Swordsman is within ${SYNERGY_CAPS.SIEGE_ESCORT_RADIUS}px.`,
    accentColor: '#fb923c',
    qualifyingTroops: ['siege_engine', 'tank', 'swordsman'],
    tiers: [
      {
        tier: 1,
        label: '2 Siege + 2 Tanks + 2 Swords',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'tank', count: 2 },
          { troopId: 'swordsman', count: 2 },
        ],
        bonusSummary: 'Siege -5% Dmg Taken, +5% Struct Dmg',
        guideDetail: 'Siege Carts take 5% less damage and deal +5% Structure Damage.',
      },
      {
        tier: 2,
        label: '3 Siege + 3 Tanks + 3 Swords',
        requirements: [
          { troopId: 'siege_engine', count: 3 },
          { troopId: 'tank', count: 3 },
          { troopId: 'swordsman', count: 3 },
        ],
        bonusSummary: 'Siege -8% Dmg Taken, +9% Struct Dmg',
        guideDetail: 'Siege Carts take 8% less damage and deal +9% Structure Damage.',
      },
      {
        tier: 3,
        label: '4 Siege + 4 Tanks + 4 Swords',
        requirements: [
          { troopId: 'siege_engine', count: 4 },
          { troopId: 'tank', count: 4 },
          { troopId: 'swordsman', count: 4 },
        ],
        bonusSummary: `Siege -11% Dmg, +13% Struct + Escort Speed`,
        guideDetail: `Siege Carts take 11% less damage, deal +13% Structure Damage, and gain +${pct(SYNERGY_CAPS.SIEGE_ESCORT_ATK_SPD_BONUS)}% Attack Speed near escorts.`,
      },
    ],
  },
  {
    id: 'monster_slayers',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Monster Slayers',
    subtitle: 'Spearman + Archer + Mage',
    affectedLabel: 'Spearmen, Archers & Mages',
    guideDescription:
      'Turns anti-armor pikes, piercing arrows, and arcane bolts against large beasts, elite champions, and stage bosses.',
    mechanicNote: `Tier III triggers Focused Strike every ${SYNERGY_CAPS.MONSTER_SLAYERS_COOLDOWN}s against the strongest nearby Large/Elite/Boss enemy (capped vs bosses; never stuns or instant-kills).`,
    accentColor: '#f97316',
    qualifyingTroops: ['spearman', 'archer', 'mage'],
    tiers: [
      {
        tier: 1,
        label: '2 Spears + 2 Archers + 2 Mages',
        requirements: [
          { troopId: 'spearman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'mage', count: 2 },
        ],
        bonusSummary: '+5% Dmg vs Large, Elite & Boss',
        guideDetail: 'Spearmen, Archers & Mages deal +5% damage vs Large, Elite, and Boss foes.',
      },
      {
        tier: 2,
        label: '3 Spears + 3 Archers + 3 Mages',
        requirements: [
          { troopId: 'spearman', count: 3 },
          { troopId: 'archer', count: 3 },
          { troopId: 'mage', count: 3 },
        ],
        bonusSummary: '+9% Dmg vs Large, Elite & Boss',
        guideDetail: 'Spearmen, Archers & Mages deal +9% damage vs Large, Elite, and Boss foes.',
      },
      {
        tier: 3,
        label: '4 Spears + 4 Archers + 4 Mages',
        requirements: [
          { troopId: 'spearman', count: 4 },
          { troopId: 'archer', count: 4 },
          { troopId: 'mage', count: 4 },
        ],
        bonusSummary: `+13% vs Large/Elite/Boss + Focused Strike (${SYNERGY_CAPS.MONSTER_SLAYERS_COOLDOWN}s)`,
        guideDetail: `+13% vs Large/Elite/Boss foes plus Focused Strike every ${SYNERGY_CAPS.MONSTER_SLAYERS_COOLDOWN}s.`,
      },
    ],
  },
  {
    id: 'ancient_covenant',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Ancient Covenant',
    subtitle: 'Golem + Mage + Healer',
    affectedLabel: 'All living Golems',
    guideDescription:
      'Attunes granite Golems to arcane and restorative circles, amplifying incoming healing and strengthening their seismic AoE slams.',
    mechanicNote: `Boosts Golem AoE slam damage and radius across all tiers; Tier III adds Defensive Shockwave every ${SYNERGY_CAPS.ANCIENT_COVENANT_COOLDOWN}s (pushes ordinary enemies only).`,
    accentColor: '#2dd4bf',
    qualifyingTroops: ['golem', 'mage', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '2 Golems + 2 Mages + 2 Healers',
        requirements: [
          { troopId: 'golem', count: 2 },
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Golems +6% Healing, +6% Slam Power',
        guideDetail: 'Golems receive +6% Incoming Healing and +6% stronger AoE slams.',
      },
      {
        tier: 2,
        label: '3 Golems + 3 Mages + 3 Healers',
        requirements: [
          { troopId: 'golem', count: 3 },
          { troopId: 'mage', count: 3 },
          { troopId: 'healer', count: 3 },
        ],
        bonusSummary: 'Golems +10% Healing, +10% Slam Power',
        guideDetail: 'Golems receive +10% Incoming Healing and +10% stronger AoE slams.',
      },
      {
        tier: 3,
        label: '4 Golems + 4 Mages + 4 Healers',
        requirements: [
          { troopId: 'golem', count: 4 },
          { troopId: 'mage', count: 4 },
          { troopId: 'healer', count: 4 },
        ],
        bonusSummary: `Golems +14% Heal/Slam + Shockwave (${SYNERGY_CAPS.ANCIENT_COVENANT_COOLDOWN}s)`,
        guideDetail: `Golems receive +14% Healing & Slam Power plus Defensive Shockwave every ${SYNERGY_CAPS.ANCIENT_COVENANT_COOLDOWN}s.`,
      },
    ],
  },
  {
    id: 'royal_formation',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Royal Formation',
    subtitle: 'Swordsman + Spearman + Archer + Healer',
    affectedLabel: 'All living friendly troops',
    guideDescription:
      'Rewards a balanced classical army formation with army-wide improvements to Attack Speed, Damage Reduction, and Healing Effectiveness.',
    mechanicNote:
      'Applies uniformly across all living deployed troops as tiers scale from I to III.',
    accentColor: '#eab308',
    qualifyingTroops: ['swordsman', 'spearman', 'archer', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '2 Swords + 2 Spears + 1 Archer + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'archer', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, -3% Dmg Taken, +4% Heal',
        guideDetail: 'Army-wide +3% Attack Speed, -3% Damage Taken, and +4% Healing.',
      },
      {
        tier: 2,
        label: '3 Swords + 3 Spears + 2 Archers + 2 Healers',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'archer', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: '+5% Atk Spd, -4% Dmg Taken, +6% Heal',
        guideDetail: 'Army-wide +5% Attack Speed, -4% Damage Taken, and +6% Healing.',
      },
      {
        tier: 3,
        label: '4 Swords + 4 Spears + 3 Archers + 3 Healers',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 4 },
          { troopId: 'archer', count: 3 },
          { troopId: 'healer', count: 3 },
        ],
        bonusSummary: '+7% Atk Spd, -6% Dmg Taken, +9% Heal',
        guideDetail: 'Army-wide +7% Attack Speed, -6% Damage Taken, and +9% Healing.',
      },
    ],
  },
  {
    id: 'heavy_blades',
    kind: 'special',
    requirementMode: 'exact',
    name: 'Heavy Blades',
    subtitle: 'Greatsword + Swordsman',
    affectedLabel: 'Greatsword Warriors (Cleave) & Swordsmen (Max HP)',
    guideDescription:
      'Pairs broad shield-bearing Swordsmen with sweeping Greatsword Warriors to sharpen cleave arcs and bolster the vanguard.',
    mechanicNote:
      'Cleave bonus applies only to Greatsword cleave damage. Tier II and Tier III also increase Swordsman Max HP without healing injured soldiers.',
    accentColor: '#f87171',
    qualifyingTroops: ['greatsword', 'swordsman'],
    tiers: [
      {
        tier: 1,
        label: '2 Greatswords + 2 Swordsmen',
        requirements: [
          { troopId: 'greatsword', count: 2 },
          { troopId: 'swordsman', count: 2 },
        ],
        bonusSummary: 'Greatswords +4% Cleave Dmg',
        guideDetail: '+4% Greatsword cleave damage.',
      },
      {
        tier: 2,
        label: '3 Greatswords + 3 Swordsmen',
        requirements: [
          { troopId: 'greatsword', count: 3 },
          { troopId: 'swordsman', count: 3 },
        ],
        bonusSummary: 'Greatswords +7% Cleave Dmg, Swordsmen +4% Max HP',
        guideDetail: '+7% Greatsword cleave damage and +4% Swordsman Max HP.',
      },
      {
        tier: 3,
        label: '4 Greatswords + 4 Swordsmen',
        requirements: [
          { troopId: 'greatsword', count: 4 },
          { troopId: 'swordsman', count: 4 },
        ],
        bonusSummary: 'Greatswords +10% Cleave Dmg, Swordsmen +7% Max HP',
        guideDetail: '+10% Greatsword cleave damage and +7% Swordsman Max HP.',
      },
    ],
  },
  {
    id: 'defensive_works',
    kind: 'special',
    requirementMode: 'exact',
    usesStructures: true,
    name: 'Defensive Works',
    subtitle: 'Archer Turret + Swordsman + Archer',
    affectedLabel: 'All active player Archer Turrets',
    guideDescription:
      'Links constructed Archer Turrets with Swordsman garrisons and Archer spotters to boost turret fire rate, range, and bolt damage.',
    mechanicNote:
      'Only constructed, living player Archer Turrets count (previews and destroyed turrets never count; Greatswords and Longbowmen do not substitute).',
    accentColor: '#38bdf8',
    qualifyingTroops: ['swordsman', 'archer'],
    qualifyingStructures: ['archer_turret'],
    tiers: [
      {
        tier: 1,
        label: '1 Turret + 2 Swordsmen',
        structureRequirements: [{ structureId: 'archer_turret', count: 1 }],
        requirements: [{ troopId: 'swordsman', count: 2 }],
        bonusSummary: 'Turrets +4% Attack Speed',
        guideDetail: '+4% Archer Turret attack speed.',
      },
      {
        tier: 2,
        label: '1 Turret + 2 Swordsmen + 2 Archers',
        structureRequirements: [{ structureId: 'archer_turret', count: 1 }],
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: 'Turrets +7% Atk Spd, +4% Range',
        guideDetail: '+7% Archer Turret attack speed and +4% Archer Turret range.',
      },
      {
        tier: 3,
        label: '2 Turrets + 3 Swordsmen + 3 Archers',
        structureRequirements: [{ structureId: 'archer_turret', count: 2 }],
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: 'Turrets +9% Atk Spd, +7% Range, +5% Dmg',
        guideDetail: '+9% Archer Turret attack speed, +7% range, and +5% damage.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 4B. PAGE 1 CORE ARMY SYNERGIES (7)                                         */
/* -------------------------------------------------------------------------- */

export const PAGE1_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'page1_ironwall_formation',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Ironwall Bulwark',
    subtitle: 'Swordsman + Spearman + Tank',
    affectedLabel: 'All living Swordsmen, Spearmen & Tanks',
    guideDescription:
      'Interlocks broad shields, pikes, and heavy plate into a resilient Page 1 frontline wall with steady Max HP, Armor, and Tier III damage reduction.',
    mechanicNote:
      'Passive durability bonuses only. Higher tiers replace lower tiers and clamp cleanly with Infantry and Heavy bonuses.',
    accentColor: '#60a5fa',
    qualifyingTroops: ['swordsman', 'spearman', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '2 Swordsmen + 1 Spearman + 1 Tank',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 1 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+3% Max HP, +2% Armor',
        guideDetail: '+3% Max HP and +2% Armor for Swordsmen, Spearmen, and Tanks.',
      },
      {
        tier: 2,
        label: '3 Swordsmen + 2 Spearmen + 1 Tank',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+5% Max HP, +4% Armor',
        guideDetail: '+5% Max HP and +4% Armor for Swordsmen, Spearmen, and Tanks.',
      },
      {
        tier: 3,
        label: '4 Swordsmen + 3 Spearmen + 2 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+8% Max HP, +5% Armor, -3% Dmg Taken',
        guideDetail: '+8% Max HP, +5% Armor, and 3% damage reduction for Swordsmen, Spearmen, and Tanks.',
      },
    ],
  },
  {
    id: 'page1_deadeye_brotherhood',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Deadeye Brotherhood',
    subtitle: 'Archer + Longbowman',
    affectedLabel: 'All living Archers & Longbowmen',
    guideDescription:
      'Coordinates volley archers and single-target Longbowmen for steadier sustained damage and stronger pressure against large, elite, and boss enemies.',
    mechanicNote:
      'Passive damage bonuses only. Longbowman arrows remain strictly single-target with their normal armor penetration.',
    accentColor: '#34d399',
    qualifyingTroops: ['archer', 'longbowman'],
    tiers: [
      {
        tier: 1,
        label: '2 Archers + 1 Longbowman',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: '+3% Dmg, +4% vs Large/Elite/Boss',
        guideDetail: '+3% Damage and +4% vs Large, Elite, and Boss foes for Archers and Longbowmen.',
      },
      {
        tier: 2,
        label: '3 Archers + 2 Longbowmen',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: '+6% Dmg, +7% vs Large/Elite/Boss',
        guideDetail: '+6% Damage and +7% vs Large, Elite, and Boss foes for Archers and Longbowmen.',
      },
      {
        tier: 3,
        label: '4 Archers + 3 Longbowmen',
        requirements: [
          { troopId: 'archer', count: 4 },
          { troopId: 'longbowman', count: 3 },
        ],
        bonusSummary: '+9% Dmg, +11% vs Large/Elite/Boss',
        guideDetail: '+9% Damage and +11% vs Large, Elite, and Boss foes for Archers and Longbowmen.',
      },
    ],
  },
  {
    id: 'page1_breakthrough_legion',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Breakthrough Legion',
    subtitle: 'Cavalry + Assassin + Spearman',
    affectedLabel: 'All living Cavalry, Assassins & Spearmen',
    guideDescription:
      'Turns mounted lancers, shadowblades, and vanguard spearmen into a fast shock force that accelerates across the field, hits harder on charges, and punishes enemy ranged units.',
    mechanicNote:
      'Distinct from Death from the Flanks: focuses on army tempo, Cavalry charge power, and anti-Ranged pressure (not anti-Support).',
    accentColor: '#f59e0b',
    qualifyingTroops: ['cavalry', 'assassin', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '1 Cavalry + 1 Assassin + 1 Spearman',
        requirements: [
          { troopId: 'cavalry', count: 1 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: '+4% Move Spd, +3% Charge, +3% vs Ranged',
        guideDetail: '+4% Move Speed & +3% vs Ranged (Cavalry, Assassins, Spearmen) and +3% Charge Damage (Cavalry).',
      },
      {
        tier: 2,
        label: '2 Cavalry + 2 Assassins + 2 Spearmen',
        requirements: [
          { troopId: 'cavalry', count: 2 },
          { troopId: 'assassin', count: 2 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: '+7% Move Spd, +6% Charge, +6% vs Ranged',
        guideDetail: '+7% Move Speed & +6% vs Ranged (Cavalry, Assassins, Spearmen) and +6% Charge Damage (Cavalry).',
      },
      {
        tier: 3,
        label: '3 Cavalry + 3 Assassins + 3 Spearmen',
        requirements: [
          { troopId: 'cavalry', count: 3 },
          { troopId: 'assassin', count: 3 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: '+10% Move Spd, +8% Charge, +9% vs Ranged',
        guideDetail: '+10% Move Speed & +9% vs Ranged (Cavalry, Assassins, Spearmen) and +8% Charge Damage (Cavalry).',
      },
    ],
  },
  {
    id: 'page1_colossal_guardians',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Colossal Guardians',
    subtitle: 'Golem + Tank',
    affectedLabel: 'All living Golems & Tanks',
    guideDescription:
      'Anchors your heavy titans against enemy knockbacks and heavy blows while boosting their retaliation against large, elite, and boss threats.',
    mechanicNote:
      'Distinct from Heavy (HP/Armor): prioritizes Knockback Resistance, Damage Reduction, and anti-Boss presence.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['golem', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '1 Golem + 1 Tank',
        requirements: [
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+5% KB Resist, -3% Dmg Taken',
        guideDetail: '+5% Knockback Resistance and 3% damage reduction for Golems and Tanks.',
      },
      {
        tier: 2,
        label: '2 Golems + 2 Tanks',
        requirements: [
          { troopId: 'golem', count: 2 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+9% KB Resist, -5% Dmg, +4% vs Boss/Large',
        guideDetail: '+9% Knockback Resistance, 5% damage reduction, and +4% vs Large, Elite, and Boss foes for Golems and Tanks.',
      },
      {
        tier: 3,
        label: '2 Golems + 3 Tanks',
        requirements: [
          { troopId: 'golem', count: 2 },
          { troopId: 'tank', count: 3 },
        ],
        bonusSummary: '+13% KB Resist, -7% Dmg, +7% vs Boss/Large',
        guideDetail: '+13% Knockback Resistance, 7% damage reduction, and +7% vs Large, Elite, and Boss foes for Golems and Tanks.',
      },
    ],
  },
  {
    id: 'page1_siege_convoy',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Siege Convoy',
    subtitle: 'Siege Cart + Greatsword + Spearman',
    affectedLabel: 'Siege Carts (Structure Dmg) & Greatswords/Spearmen (Defense)',
    guideDescription:
      'Reinforces Siege Cart demolition against enemy keeps and towers while toughening the Greatsword and Spearman escort keeping foes off the artillery.',
    mechanicNote:
      'Distinct from Siege Escort: buffs the escorting Greatswords and Spearmen alongside Siege Cart building damage.',
    accentColor: '#fb923c',
    qualifyingTroops: ['siege_engine', 'greatsword', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '1 Siege Cart + 1 Greatsword + 1 Spearman',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: 'Siege +4% Struct · Escorts -2% Dmg, +2% HP',
        guideDetail: 'Siege Carts gain +4% Structure Damage; Greatswords & Spearmen gain 2% damage reduction and +2% Max HP.',
      },
      {
        tier: 2,
        label: '2 Siege Carts + 2 Greatswords + 2 Spearmen',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: 'Siege +7% Struct · Escorts -4% Dmg, +4% HP',
        guideDetail: 'Siege Carts gain +7% Structure Damage; Greatswords & Spearmen gain 4% damage reduction and +4% Max HP.',
      },
      {
        tier: 3,
        label: '2 Siege Carts + 3 Greatswords + 3 Spearmen',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'greatsword', count: 3 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: 'Siege +10% Struct · Escorts -6% Dmg, +6% HP',
        guideDetail: 'Siege Carts gain +10% Structure Damage; Greatswords & Spearmen gain 6% damage reduction and +6% Max HP.',
      },
    ],
  },
  {
    id: 'page1_battlefield_restoration',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Battlefield Restoration',
    subtitle: 'Healer + Spearman + Golem',
    affectedLabel: 'Healers (Healing Output) & Spearmen/Golems (Sustain)',
    guideDescription:
      'Pairs Sunweaver Healers with Spearmen and Golems to strengthen restorative healing and steady the durability of your front line during prolonged sieges.',
    mechanicNote:
      'Passive healing and durability only. Healers keep their normal non-damaging restoration role.',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['healer', 'spearman', 'golem'],
    tiers: [
      {
        tier: 1,
        label: '1 Healer + 1 Spearman + 1 Golem',
        requirements: [
          { troopId: 'healer', count: 1 },
          { troopId: 'spearman', count: 1 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: 'Healers +3% Heal · Front +4% Recv, -2% Dmg',
        guideDetail: 'Healers gain +3% Healing Effectiveness; Spearmen & Golems gain +4% Incoming Healing and 2% damage reduction.',
      },
      {
        tier: 2,
        label: '2 Healers + 2 Spearmen + 2 Golems',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'golem', count: 2 },
        ],
        bonusSummary: 'Healers +6% Heal · Front +7% Recv, -4% Dmg',
        guideDetail: 'Healers gain +6% Healing Effectiveness; Spearmen & Golems gain +7% Incoming Healing and 4% damage reduction.',
      },
      {
        tier: 3,
        label: '2 Healers + 3 Spearmen + 3 Golems',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'golem', count: 3 },
        ],
        bonusSummary: 'Healers +8% Heal · Front +10% Recv, -6% Dmg',
        guideDetail: 'Healers gain +8% Healing Effectiveness; Spearmen & Golems gain +10% Incoming Healing and 6% damage reduction.',
      },
    ],
  },
  {
    id: 'page1_arcane_war_council',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Arcane War Council',
    subtitle: 'Mage + Greatsword + Longbowman',
    affectedLabel: 'Mages (Magic), Greatswords (Cleave) & Longbowmen (Ranged)',
    guideDescription:
      'Aligns spellfire, wide greatsword cleaves, and longbow precision so each specialist pillar hits noticeably harder together.',
    mechanicNote:
      'Distinct from Arcane Barrage (attack speed) and Monster Slayers (bosses): grants targeted Magic, Cleave, and Ranged damage only.',
    accentColor: '#c084fc',
    qualifyingTroops: ['mage', 'greatsword', 'longbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Mage + 1 Greatsword + 1 Longbowman',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: 'Mage +3% Magic, GS +4% Cleave, LB +3% Dmg',
        guideDetail: 'Mages +3% Magic Damage, Greatsword Warriors +4% Cleave Damage, and Longbowmen +3% Damage.',
      },
      {
        tier: 2,
        label: '2 Mages + 2 Greatswords + 2 Longbowmen',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: 'Mage +6% Magic, GS +7% Cleave, LB +6% Dmg',
        guideDetail: 'Mages +6% Magic Damage, Greatsword Warriors +7% Cleave Damage, and Longbowmen +6% Damage.',
      },
      {
        tier: 3,
        label: '2 Mages + 3 Greatswords + 3 Longbowmen',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'greatsword', count: 3 },
          { troopId: 'longbowman', count: 3 },
        ],
        bonusSummary: 'Mage +9% Magic, GS +10% Cleave, LB +9% Dmg',
        guideDetail: 'Mages +9% Magic Damage, Greatsword Warriors +10% Cleave Damage, and Longbowmen +9% Damage.',
      },
    ],
  },
  {
    id: 'page1_unbreakable_vanguard',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Unbreakable Vanguard',
    subtitle: 'Swordsman + Spearman + Greatsword',
    affectedLabel: 'All living Swordsmen, Spearmen & Greatsword Warriors',
    guideDescription:
      'Braces shields, pikes, and greatswords into a stubborn melee wall that shrugs off knockbacks while widening cleaving counterstrikes.',
    mechanicNote:
      'Passive durability and cleave bonuses only. Higher tiers replace lower tiers and clamp cleanly with Infantry and Heavy Blades.',
    accentColor: '#38bdf8',
    qualifyingTroops: ['swordsman', 'spearman', 'greatsword'],
    tiers: [
      {
        tier: 1,
        label: '1 Swordsman + 1 Spearman + 1 Greatsword',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'spearman', count: 1 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+2% HP, +3% KB Resist, GS +3% Cleave',
        guideDetail: '+2% Max HP & +3% Knockback Resistance (Swordsmen, Spearmen, Greatsword Warriors) and +3% Cleave Damage (Greatsword Warriors).',
      },
      {
        tier: 2,
        label: '2 Swordsmen + 2 Spearmen + 1 Greatsword',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+4% HP, +6% KB Resist, GS +5% Cleave',
        guideDetail: '+4% Max HP & +6% Knockback Resistance (Swordsmen, Spearmen, Greatsword Warriors) and +5% Cleave Damage (Greatsword Warriors).',
      },
      {
        tier: 3,
        label: '3 Swordsmen + 2 Spearmen + 2 Greatswords',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'greatsword', count: 2 },
        ],
        bonusSummary: '+6% HP, +9% KB Resist, GS +8% Cleave',
        guideDetail: '+6% Max HP & +9% Knockback Resistance (Swordsmen, Spearmen, Greatsword Warriors) and +8% Cleave Damage (Greatsword Warriors).',
      },
    ],
  },
  {
    id: 'page1_shield_wall_formation',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Shield Wall Formation',
    subtitle: 'Swordsman + Tank',
    affectedLabel: 'All living Swordsmen & Tanks',
    guideDescription:
      'Overlaps tower shields and iron broadshields into a tight defensive curtain emphasizing raw Armor, Damage Reduction, and stance stability.',
    mechanicNote:
      'Distinct from Heavy (HP/Armor): focuses on Armor, Damage Reduction, and Knockback Resistance for Swordsmen and Tanks.',
    accentColor: '#60a5fa',
    qualifyingTroops: ['swordsman', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '2 Swordsmen + 1 Tank',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+2% Armor, -2% Dmg, +3% KB Resist',
        guideDetail: '+2% Armor, 2% damage reduction, and +3% Knockback Resistance for Swordsmen and Tanks.',
      },
      {
        tier: 2,
        label: '3 Swordsmen + 2 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+4% Armor, -4% Dmg, +5% KB Resist',
        guideDetail: '+4% Armor, 4% damage reduction, and +5% Knockback Resistance for Swordsmen and Tanks.',
      },
      {
        tier: 3,
        label: '4 Swordsmen + 2 Tanks',
        requirements: [
          { troopId: 'swordsman', count: 4 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+6% Armor, -6% Dmg, +8% KB Resist',
        guideDetail: '+6% Armor, 6% damage reduction, and +8% Knockback Resistance for Swordsmen and Tanks.',
      },
    ],
  },
  {
    id: 'page1_steel_brotherhood',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Steel Brotherhood',
    subtitle: 'Swordsman + Greatsword',
    affectedLabel: 'All living Swordsmen & Greatsword Warriors',
    guideDescription:
      'Drills veteran swordsmen and greatsword duelists together for crisper blade tempo, heavier direct strikes, and tempered steel plating.',
    mechanicNote:
      'Distinct from Heavy Blades (cleave/Swordsman HP): grants Attack Speed, Damage, and Armor to both Swordsmen and Greatsword Warriors.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['swordsman', 'greatsword'],
    tiers: [
      {
        tier: 1,
        label: '1 Swordsman + 1 Greatsword',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, +2% Dmg, +1% Armor',
        guideDetail: '+3% Attack Speed, +2% Damage, and +1% Armor for Swordsmen and Greatsword Warriors.',
      },
      {
        tier: 2,
        label: '2 Swordsmen + 2 Greatswords',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'greatsword', count: 2 },
        ],
        bonusSummary: '+5% Atk Spd, +4% Dmg, +2% Armor',
        guideDetail: '+5% Attack Speed, +4% Damage, and +2% Armor for Swordsmen and Greatsword Warriors.',
      },
      {
        tier: 3,
        label: '3 Swordsmen + 3 Greatswords',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'greatsword', count: 3 },
        ],
        bonusSummary: '+8% Atk Spd, +7% Dmg, +3% Armor',
        guideDetail: '+8% Attack Speed, +7% Damage, and +3% Armor for Swordsmen and Greatsword Warriors.',
      },
    ],
  },
  {
    id: 'page1_spearhead_formation',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Lancer Spearhead',
    subtitle: 'Spearman + Cavalry',
    affectedLabel: 'All living Spearmen & Cavalry',
    guideDescription:
      'Pairs lunging pikemen with mounted lancers to drive faster wedge breakthroughs that punish large, elite, and boss defenders.',
    mechanicNote:
      'Named Lancer Spearhead to avoid conflicting with the Page 2 Spearhead Formation. Grants Charge Damage exclusively to Cavalry.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['spearman', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '1 Spearman + 1 Cavalry',
        requirements: [
          { troopId: 'spearman', count: 1 },
          { troopId: 'cavalry', count: 1 },
        ],
        bonusSummary: 'Cav +3% Charge · Both +3% Move, +3% vs Boss',
        guideDetail: '+3% Move Speed & +3% vs Large, Elite, and Boss foes (Spearmen, Cavalry) and +3% Charge Damage (Cavalry).',
      },
      {
        tier: 2,
        label: '2 Spearmen + 2 Cavalry',
        requirements: [
          { troopId: 'spearman', count: 2 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: 'Cav +6% Charge · Both +5% Move, +5% vs Boss',
        guideDetail: '+5% Move Speed & +5% vs Large, Elite, and Boss foes (Spearmen, Cavalry) and +6% Charge Damage (Cavalry).',
      },
      {
        tier: 3,
        label: '3 Spearmen + 2 Cavalry',
        requirements: [
          { troopId: 'spearman', count: 3 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: 'Cav +9% Charge · Both +8% Move, +8% vs Boss',
        guideDetail: '+8% Move Speed & +8% vs Large, Elite, and Boss foes (Spearmen, Cavalry) and +9% Charge Damage (Cavalry).',
      },
    ],
  },
  {
    id: 'page1_last_stand_legion',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Last Stand Legion',
    subtitle: 'Tank + Golem + Healer',
    affectedLabel: 'Tanks & Golems (Vitality/KB) + Healers (Healing Output)',
    guideDescription:
      'Turns your heaviest frontline anchors and Sunweaver Healers into an enduring bastion built to outlast relentless late-stage assaults.',
    mechanicNote:
      'Distinct from Survivors (low-HP threshold): provides unconditional Max HP, Incoming Healing, Knockback Resistance, and Healer output.',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['tank', 'golem', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Tank + 1 Golem + 1 Healer',
        requirements: [
          { troopId: 'tank', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+3% HP, +4% Recv Heal, +3% KB · Healer +2%',
        guideDetail: 'Tanks & Golems gain +3% Max HP, +4% Incoming Healing, and +3% Knockback Resistance; Healers gain +2% Healing Effectiveness.',
      },
      {
        tier: 2,
        label: '2 Tanks + 1 Golem + 1 Healer',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'golem', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+6% HP, +7% Recv Heal, +5% KB · Healer +4%',
        guideDetail: 'Tanks & Golems gain +6% Max HP, +7% Incoming Healing, and +5% Knockback Resistance; Healers gain +4% Healing Effectiveness.',
      },
      {
        tier: 3,
        label: '2 Tanks + 2 Golems + 2 Healers',
        requirements: [
          { troopId: 'tank', count: 2 },
          { troopId: 'golem', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: '+9% HP, +10% Recv Heal, +7% KB · Healer +6%',
        guideDetail: 'Tanks & Golems gain +9% Max HP, +10% Incoming Healing, and +7% Knockback Resistance; Healers gain +6% Healing Effectiveness.',
      },
    ],
  },
  {
    id: 'page1_iron_cavalry',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Iron Cavalry',
    subtitle: 'Cavalry + Tank',
    affectedLabel: 'All living Cavalry & Tanks',
    guideDescription:
      'Outfits mounted shock troops alongside heavy armored vanguard tanks for sturdier flanks and heavier opening lance charges.',
    mechanicNote:
      'Passive armor, durability, and charge bonuses only. Charge Damage applies exclusively to Cavalry.',
    accentColor: '#cbd5e1',
    qualifyingTroops: ['cavalry', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '1 Cavalry + 1 Tank',
        requirements: [
          { troopId: 'cavalry', count: 1 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+2% Armor, +3% HP, Cav +3% Charge',
        guideDetail: '+2% Armor & +3% Max HP (Cavalry, Tanks) and +3% Charge Damage (Cavalry).',
      },
      {
        tier: 2,
        label: '2 Cavalry + 1 Tank',
        requirements: [
          { troopId: 'cavalry', count: 2 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+4% Armor, +5% HP, Cav +5% Charge',
        guideDetail: '+4% Armor & +5% Max HP (Cavalry, Tanks) and +5% Charge Damage (Cavalry).',
      },
      {
        tier: 3,
        label: '3 Cavalry + 2 Tanks',
        requirements: [
          { troopId: 'cavalry', count: 3 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+5% Armor, +7% HP, Cav +8% Charge',
        guideDetail: '+5% Armor & +7% Max HP (Cavalry, Tanks) and +8% Charge Damage (Cavalry).',
      },
    ],
  },
  {
    id: 'page1_eagle_eye_formation',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Eagle Eye Formation',
    subtitle: 'Archer + Assassin + Longbowman',
    affectedLabel: 'All living Archers, Assassins & Longbowmen',
    guideDescription:
      'Coordinates sharp-eyed scouts, volleys, and longbow snipers to extend missile reach and eliminate enemy backline supports and shooters.',
    mechanicNote:
      'Attack Range applies to Archers and Longbowmen. Longbowman arrows remain strictly single-target.',
    accentColor: '#10b981',
    qualifyingTroops: ['archer', 'assassin', 'longbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Archer + 1 Assassin + 1 Longbowman',
        requirements: [
          { troopId: 'archer', count: 1 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: 'Bow +3% Range · +3% vs Sup, +2% vs Rng',
        guideDetail: '+3% Attack Range (Archers, Longbowmen) and +3% vs Support & +2% vs Ranged foes (Archers, Assassins, Longbowmen).',
      },
      {
        tier: 2,
        label: '2 Archers + 1 Assassin + 2 Longbowmen',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: 'Bow +5% Range · +6% vs Sup, +4% vs Rng',
        guideDetail: '+5% Attack Range (Archers, Longbowmen) and +6% vs Support & +4% vs Ranged foes (Archers, Assassins, Longbowmen).',
      },
      {
        tier: 3,
        label: '3 Archers + 2 Assassins + 2 Longbowmen',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'assassin', count: 2 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: 'Bow +8% Range · +9% vs Sup, +6% vs Rng',
        guideDetail: '+8% Attack Range (Archers, Longbowmen) and +9% vs Support & +6% vs Ranged foes (Archers, Assassins, Longbowmen).',
      },
    ],
  },
  {
    id: 'page1_piercing_volley',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Piercing Volley',
    subtitle: 'Archer + Longbowman + Mage',
    affectedLabel: 'All living Archers, Longbowmen & Mages',
    guideDescription:
      'Synchronizes arrow storms and spellcasting cadence to burn down massive, elite, and boss enemies before they shatter your line.',
    mechanicNote:
      'Passive attack speed and anti-boss bonuses only. Longbowman arrows remain strictly single-target.',
    accentColor: '#34d399',
    qualifyingTroops: ['archer', 'longbowman', 'mage'],
    tiers: [
      {
        tier: 1,
        label: '1 Archer + 1 Longbowman + 1 Mage',
        requirements: [
          { troopId: 'archer', count: 1 },
          { troopId: 'longbowman', count: 1 },
          { troopId: 'mage', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, +3% vs Large/Elite/Boss',
        guideDetail: '+3% Attack Speed and +3% vs Large, Elite, and Boss foes for Archers, Longbowmen, and Mages.',
      },
      {
        tier: 2,
        label: '2 Archers + 1 Longbowman + 1 Mage',
        requirements: [
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 1 },
          { troopId: 'mage', count: 1 },
        ],
        bonusSummary: '+5% Atk Spd, +6% vs Large/Elite/Boss',
        guideDetail: '+5% Attack Speed and +6% vs Large, Elite, and Boss foes for Archers, Longbowmen, and Mages.',
      },
      {
        tier: 3,
        label: '3 Archers + 2 Longbowmen + 2 Mages',
        requirements: [
          { troopId: 'archer', count: 3 },
          { troopId: 'longbowman', count: 2 },
          { troopId: 'mage', count: 2 },
        ],
        bonusSummary: '+8% Atk Spd, +9% vs Large/Elite/Boss',
        guideDetail: '+8% Attack Speed and +9% vs Large, Elite, and Boss foes for Archers, Longbowmen, and Mages.',
      },
    ],
  },
  {
    id: 'page1_shadow_marksmen',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Shadow Marksmen',
    subtitle: 'Assassin + Archer',
    affectedLabel: 'All living Assassins & Archers',
    guideDescription:
      'Pairs agile skirmishers with volley archers to reposition quickly and shut down enemy ranged and support threats.',
    mechanicNote:
      'Passive mobility and anti-backline bonuses only. Higher tiers replace lower tiers.',
    accentColor: '#a78bfa',
    qualifyingTroops: ['assassin', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '1 Assassin + 1 Archer',
        requirements: [
          { troopId: 'assassin', count: 1 },
          { troopId: 'archer', count: 1 },
        ],
        bonusSummary: '+3% Move, +3% vs Rng, +2% vs Sup',
        guideDetail: '+3% Move Speed, +3% vs Ranged, and +2% vs Support foes for Assassins and Archers.',
      },
      {
        tier: 2,
        label: '2 Assassins + 2 Archers',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: '+6% Move, +6% vs Rng, +4% vs Sup',
        guideDetail: '+6% Move Speed, +6% vs Ranged, and +4% vs Support foes for Assassins and Archers.',
      },
      {
        tier: 3,
        label: '2 Assassins + 3 Archers',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: '+9% Move, +9% vs Rng, +6% vs Sup',
        guideDetail: '+9% Move Speed, +9% vs Ranged, and +6% vs Support foes for Assassins and Archers.',
      },
    ],
  },
  {
    id: 'page1_arcane_marksmen',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Arcane Marksmen',
    subtitle: 'Mage + Archer + Longbowman',
    affectedLabel: 'All living Mages, Archers & Longbowmen',
    guideDescription:
      'Guides enchanted bolts and feathered shafts farther downrange while amplifying Mage spellfire and bow firing tempo.',
    mechanicNote:
      'Distinct from Arcane Barrage (periodic volley) and Deadeye Brotherhood (raw damage): emphasizes Range, Mage Magic Damage, and bow Attack Speed.',
    accentColor: '#c084fc',
    qualifyingTroops: ['mage', 'archer', 'longbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Mage + 1 Archer + 1 Longbowman',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: '+3% Range · Mage +3% Magic · Bow +2% Spd',
        guideDetail: '+3% Attack Range (Mages, Archers, Longbowmen), +3% Magic Damage (Mages), and +2% Attack Speed (Archers, Longbowmen).',
      },
      {
        tier: 2,
        label: '1 Mage + 2 Archers + 2 Longbowmen',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: '+5% Range · Mage +5% Magic · Bow +4% Spd',
        guideDetail: '+5% Attack Range (Mages, Archers, Longbowmen), +5% Magic Damage (Mages), and +4% Attack Speed (Archers, Longbowmen).',
      },
      {
        tier: 3,
        label: '2 Mages + 3 Archers + 2 Longbowmen',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'archer', count: 3 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: '+7% Range · Mage +8% Magic · Bow +6% Spd',
        guideDetail: '+7% Attack Range (Mages, Archers, Longbowmen), +8% Magic Damage (Mages), and +6% Attack Speed (Archers, Longbowmen).',
      },
    ],
  },
  {
    id: 'page1_covering_fire',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Covering Fire',
    subtitle: 'Spearman + Archer + Longbowman',
    affectedLabel: 'Spearmen (Defense) & Archers/Longbowmen (Range/Tempo)',
    guideDescription:
      'Braces a pike screen in front while archers and longbowmen lay down steady extended-range covering volleys from safety.',
    mechanicNote:
      'Passive bonuses only. Longbowman arrows remain strictly single-target.',
    accentColor: '#22d3ee',
    qualifyingTroops: ['spearman', 'archer', 'longbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Spearman + 1 Archer + 1 Longbowman',
        requirements: [
          { troopId: 'spearman', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: 'Spear -2% Dmg, +2% HP · Bow +2% Range/Spd',
        guideDetail: 'Spearmen gain 2% damage reduction & +2% Max HP; Archers & Longbowmen gain +2% Attack Range and +2% Attack Speed.',
      },
      {
        tier: 2,
        label: '2 Spearmen + 2 Archers + 1 Longbowman',
        requirements: [
          { troopId: 'spearman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 1 },
        ],
        bonusSummary: 'Spear -4% Dmg, +4% HP · Bow +4% Range/Spd',
        guideDetail: 'Spearmen gain 4% damage reduction & +4% Max HP; Archers & Longbowmen gain +4% Attack Range and +4% Attack Speed.',
      },
      {
        tier: 3,
        label: '3 Spearmen + 2 Archers + 2 Longbowmen',
        requirements: [
          { troopId: 'spearman', count: 3 },
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 2 },
        ],
        bonusSummary: 'Spear -6% Dmg, +6% HP · Bow +6% Range/Spd',
        guideDetail: 'Spearmen gain 6% damage reduction & +6% Max HP; Archers & Longbowmen gain +6% Attack Range and +6% Attack Speed.',
      },
    ],
  },
  {
    id: 'page1_fortress_breakers',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Fortress Breakers',
    subtitle: 'Siege Cart + Greatsword + Golem',
    affectedLabel: 'All living Siege Carts, Greatsword Warriors & Golems',
    guideDescription:
      'Turns artillery boulders, titanic slams, and sweeping greatswords into a coordinated wall-breaking battering force.',
    mechanicNote:
      'Splash Radius applies to Siege Carts and Golems; Structure Damage applies to all three troops.',
    accentColor: '#fb923c',
    qualifyingTroops: ['siege_engine', 'greatsword', 'golem'],
    tiers: [
      {
        tier: 1,
        label: '1 Siege Cart + 1 Greatsword + 1 Golem',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: '+4% Struct Dmg · Siege/Golem +3% Splash',
        guideDetail: '+4% Structure Damage (Siege Carts, Greatsword Warriors, Golems) and +3% Splash Radius (Siege Carts, Golems).',
      },
      {
        tier: 2,
        label: '1 Siege Cart + 2 Greatswords + 1 Golem',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: '+7% Struct Dmg · Siege/Golem +5% Splash',
        guideDetail: '+7% Structure Damage (Siege Carts, Greatsword Warriors, Golems) and +5% Splash Radius (Siege Carts, Golems).',
      },
      {
        tier: 3,
        label: '2 Siege Carts + 2 Greatswords + 2 Golems',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'golem', count: 2 },
        ],
        bonusSummary: '+10% Struct Dmg · Siege/Golem +8% Splash',
        guideDetail: '+10% Structure Damage (Siege Carts, Greatsword Warriors, Golems) and +8% Splash Radius (Siege Carts, Golems).',
      },
    ],
  },
  {
    id: 'page1_colossus_march',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Colossus March',
    subtitle: 'Golem + Tank + Greatsword',
    affectedLabel: 'All living Golems, Tanks & Greatsword Warriors',
    guideDescription:
      'Drives your heaviest juggernauts across the lane faster with unyielding footing and harder crushing blows.',
    mechanicNote:
      'Distinct from Colossal Guardians (DR/vs Boss): grants Move Speed, Knockback Resistance, and Damage.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['golem', 'tank', 'greatsword'],
    tiers: [
      {
        tier: 1,
        label: '1 Golem + 1 Tank + 1 Greatsword',
        requirements: [
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 1 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+3% Move, +3% KB Resist, +2% Dmg',
        guideDetail: '+3% Move Speed, +3% Knockback Resistance, and +2% Damage for Golems, Tanks, and Greatsword Warriors.',
      },
      {
        tier: 2,
        label: '1 Golem + 2 Tanks + 2 Greatswords',
        requirements: [
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'greatsword', count: 2 },
        ],
        bonusSummary: '+6% Move, +5% KB Resist, +4% Dmg',
        guideDetail: '+6% Move Speed, +5% Knockback Resistance, and +4% Damage for Golems, Tanks, and Greatsword Warriors.',
      },
      {
        tier: 3,
        label: '2 Golems + 2 Tanks + 3 Greatswords',
        requirements: [
          { troopId: 'golem', count: 2 },
          { troopId: 'tank', count: 2 },
          { troopId: 'greatsword', count: 3 },
        ],
        bonusSummary: '+9% Move, +7% KB Resist, +6% Dmg',
        guideDetail: '+9% Move Speed, +7% Knockback Resistance, and +6% Damage for Golems, Tanks, and Greatsword Warriors.',
      },
    ],
  },
  {
    id: 'page1_siege_engineers',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Siege Engineers',
    subtitle: 'Siege Cart + Mage',
    affectedLabel: 'Siege Carts (Structure/Range) & Mages (Splash/Magic)',
    guideDescription:
      'Arcane ballisticians calibrate Siege Cart trajectory and range while Mages widen their blast radius and deepen spell impact.',
    mechanicNote:
      'Distinct from Engineers (requires Golem & boosts Siege speed): pairs Siege Carts and Mages directly with Magic and Splash focus.',
    accentColor: '#f97316',
    qualifyingTroops: ['siege_engine', 'mage'],
    tiers: [
      {
        tier: 1,
        label: '1 Siege Cart + 1 Mage',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'mage', count: 1 },
        ],
        bonusSummary: 'Siege +4% Struct, +2% Rng · Mage +4% Splash, +2% Magic',
        guideDetail: 'Siege Carts gain +4% Structure Damage & +2% Attack Range; Mages gain +4% Splash Radius & +2% Magic Damage.',
      },
      {
        tier: 2,
        label: '2 Siege Carts + 1 Mage',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'mage', count: 1 },
        ],
        bonusSummary: 'Siege +7% Struct, +4% Rng · Mage +6% Splash, +4% Magic',
        guideDetail: 'Siege Carts gain +7% Structure Damage & +4% Attack Range; Mages gain +6% Splash Radius & +4% Magic Damage.',
      },
      {
        tier: 3,
        label: '2 Siege Carts + 2 Mages',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'mage', count: 2 },
        ],
        bonusSummary: 'Siege +10% Struct, +6% Rng · Mage +9% Splash, +6% Magic',
        guideDetail: 'Siege Carts gain +10% Structure Damage & +6% Attack Range; Mages gain +9% Splash Radius & +6% Magic Damage.',
      },
    ],
  },
  {
    id: 'page1_crushing_advance',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Crushing Advance',
    subtitle: 'Cavalry + Greatsword + Tank',
    affectedLabel: 'All living Cavalry, Greatsword Warriors & Tanks',
    guideDescription:
      'Combines charging riders, wide-swinging greatswords, and heavy tanks into a momentum-driven armored spearhead.',
    mechanicNote:
      'Charge Damage applies to Cavalry and Cleave Damage applies to Greatsword Warriors; Move Speed and Max HP apply to all three.',
    accentColor: '#eab308',
    qualifyingTroops: ['cavalry', 'greatsword', 'tank'],
    tiers: [
      {
        tier: 1,
        label: '1 Cavalry + 1 Greatsword + 1 Tank',
        requirements: [
          { troopId: 'cavalry', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+3% Move, +2% HP, Cav +3% Chg, GS +3% Cleave',
        guideDetail: '+3% Move Speed & +2% Max HP (Cavalry, Greatsword Warriors, Tanks), +3% Charge Damage (Cavalry), and +3% Cleave Damage (Greatsword Warriors).',
      },
      {
        tier: 2,
        label: '2 Cavalry + 1 Greatsword + 1 Tank',
        requirements: [
          { troopId: 'cavalry', count: 2 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'tank', count: 1 },
        ],
        bonusSummary: '+5% Move, +4% HP, Cav +5% Chg, GS +5% Cleave',
        guideDetail: '+5% Move Speed & +4% Max HP (Cavalry, Greatsword Warriors, Tanks), +5% Charge Damage (Cavalry), and +5% Cleave Damage (Greatsword Warriors).',
      },
      {
        tier: 3,
        label: '2 Cavalry + 2 Greatswords + 2 Tanks',
        requirements: [
          { troopId: 'cavalry', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'tank', count: 2 },
        ],
        bonusSummary: '+8% Move, +6% HP, Cav +8% Chg, GS +7% Cleave',
        guideDetail: '+8% Move Speed & +6% Max HP (Cavalry, Greatsword Warriors, Tanks), +8% Charge Damage (Cavalry), and +7% Cleave Damage (Greatsword Warriors).',
      },
    ],
  },
  {
    id: 'page1_war_machine_escort',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'War Machine Escort',
    subtitle: 'Siege Cart + Tank + Spearman',
    affectedLabel: 'Tanks/Spearmen (Armor/KB) & Siege Carts (Fire Rate/DR)',
    guideDescription:
      'Posts shielded Tanks and bracing Spearmen around your Siege Carts so artillery crews stay safe and reload faster under fire.',
    mechanicNote:
      'Distinct from Siege Escort and Siege Convoy: fortifies Tanks & Spearmen with Armor/Knockback Resist while accelerating Siege Cart fire rate.',
    accentColor: '#fdba74',
    qualifyingTroops: ['siege_engine', 'tank', 'spearman'],
    tiers: [
      {
        tier: 1,
        label: '1 Siege Cart + 1 Tank + 1 Spearman',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'tank', count: 1 },
          { troopId: 'spearman', count: 1 },
        ],
        bonusSummary: 'Guards +2% Arm/+3% KB · Siege +3% Spd, -2% Dmg',
        guideDetail: 'Tanks & Spearmen gain +2% Armor & +3% Knockback Resistance; Siege Carts gain +3% Attack Speed & 2% damage reduction.',
      },
      {
        tier: 2,
        label: '1 Siege Cart + 2 Tanks + 2 Spearmen',
        requirements: [
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'spearman', count: 2 },
        ],
        bonusSummary: 'Guards +4% Arm/+5% KB · Siege +5% Spd, -4% Dmg',
        guideDetail: 'Tanks & Spearmen gain +4% Armor & +5% Knockback Resistance; Siege Carts gain +5% Attack Speed & 4% damage reduction.',
      },
      {
        tier: 3,
        label: '2 Siege Carts + 2 Tanks + 3 Spearmen',
        requirements: [
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'tank', count: 2 },
          { troopId: 'spearman', count: 3 },
        ],
        bonusSummary: 'Guards +6% Arm/+8% KB · Siege +7% Spd, -6% Dmg',
        guideDetail: 'Tanks & Spearmen gain +6% Armor & +8% Knockback Resistance; Siege Carts gain +7% Attack Speed & 6% damage reduction.',
      },
    ],
  },
  {
    id: 'page1_divine_guardians',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Divine Guardians',
    subtitle: 'Healer + Tank + Swordsman',
    affectedLabel: 'Tanks & Swordsmen (Armor/HP) + Healers (Healing Output)',
    guideDescription:
      'Sanctifies iron broadshields and heavy plate with stronger restorative prayers to keep the vanguard standing line intact.',
    mechanicNote:
      'Distinct from Sacred Vanguard (incoming heal/DR/shield): emphasizes Armor, Max HP, and Healer output with zero damage bonuses on Healers.',
    accentColor: '#fde047',
    qualifyingTroops: ['healer', 'tank', 'swordsman'],
    tiers: [
      {
        tier: 1,
        label: '1 Healer + 1 Tank + 1 Swordsman',
        requirements: [
          { troopId: 'healer', count: 1 },
          { troopId: 'tank', count: 1 },
          { troopId: 'swordsman', count: 1 },
        ],
        bonusSummary: 'Front +2% Armor, +2% HP · Healer +3% Heal',
        guideDetail: 'Tanks & Swordsmen gain +2% Armor & +2% Max HP; Healers gain +3% Healing Effectiveness.',
      },
      {
        tier: 2,
        label: '1 Healer + 2 Tanks + 2 Swordsmen',
        requirements: [
          { troopId: 'healer', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'swordsman', count: 2 },
        ],
        bonusSummary: 'Front +4% Armor, +4% HP · Healer +5% Heal',
        guideDetail: 'Tanks & Swordsmen gain +4% Armor & +4% Max HP; Healers gain +5% Healing Effectiveness.',
      },
      {
        tier: 3,
        label: '2 Healers + 2 Tanks + 3 Swordsmen',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'tank', count: 2 },
          { troopId: 'swordsman', count: 3 },
        ],
        bonusSummary: 'Front +6% Armor, +6% HP · Healer +8% Heal',
        guideDetail: 'Tanks & Swordsmen gain +6% Armor & +6% Max HP; Healers gain +8% Healing Effectiveness.',
      },
    ],
  },
  {
    id: 'page1_sacred_protection',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Sacred Protection',
    subtitle: 'Healer + Golem',
    affectedLabel: 'All living Healers & Golems',
    guideDescription:
      'Attunes Sunweaver blessings to ancient stone cores so Golems shrug off blows and recover more HP while protecting their Healers.',
    mechanicNote:
      'Passive healing and durability only. Healers keep their normal non-damaging restoration role.',
    accentColor: '#5eead4',
    qualifyingTroops: ['healer', 'golem'],
    tiers: [
      {
        tier: 1,
        label: '1 Healer + 1 Golem',
        requirements: [
          { troopId: 'healer', count: 1 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: 'Golem -2% Dmg, +4% Recv · Healer +3% Heal, -2% Dmg',
        guideDetail: 'Golems gain 2% damage reduction & +4% Incoming Healing; Healers gain +3% Healing Effectiveness & 2% damage reduction.',
      },
      {
        tier: 2,
        label: '2 Healers + 1 Golem',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'golem', count: 1 },
        ],
        bonusSummary: 'Golem -4% Dmg, +7% Recv · Healer +6% Heal, -3% Dmg',
        guideDetail: 'Golems gain 4% damage reduction & +7% Incoming Healing; Healers gain +6% Healing Effectiveness & 3% damage reduction.',
      },
      {
        tier: 3,
        label: '2 Healers + 2 Golems',
        requirements: [
          { troopId: 'healer', count: 2 },
          { troopId: 'golem', count: 2 },
        ],
        bonusSummary: 'Golem -6% Dmg, +10% Recv · Healer +9% Heal, -5% Dmg',
        guideDetail: 'Golems gain 6% damage reduction & +10% Incoming Healing; Healers gain +9% Healing Effectiveness & 5% damage reduction.',
      },
    ],
  },
  {
    id: 'page1_mystic_fellowship',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Mystic Fellowship',
    subtitle: 'Mage + Healer',
    affectedLabel: 'All living Mages & Healers',
    guideDescription:
      'Harmonizes arcane fire and restorative light so backline casters strike from farther away while sustaining one another.',
    mechanicNote:
      'Magic Damage and Range apply to Mages; Healing Effectiveness applies to Healers; Incoming Healing applies to both.',
    accentColor: '#e879f9',
    qualifyingTroops: ['mage', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Mage + 1 Healer',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Mage +3% Mag/+2% Rng · Healer +3% · +3% Recv',
        guideDetail: 'Mages gain +3% Magic Damage & +2% Attack Range; Healers gain +3% Healing Effectiveness; both gain +3% Incoming Healing.',
      },
      {
        tier: 2,
        label: '2 Mages + 1 Healer',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Mage +5% Mag/+4% Rng · Healer +5% · +5% Recv',
        guideDetail: 'Mages gain +5% Magic Damage & +4% Attack Range; Healers gain +5% Healing Effectiveness; both gain +5% Incoming Healing.',
      },
      {
        tier: 3,
        label: '2 Mages + 2 Healers',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Mage +8% Mag/+6% Rng · Healer +8% · +8% Recv',
        guideDetail: 'Mages gain +8% Magic Damage & +6% Attack Range; Healers gain +8% Healing Effectiveness; both gain +8% Incoming Healing.',
      },
    ],
  },
  {
    id: 'page1_united_front',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'United Front',
    subtitle: 'Swordsman + Spearman + Healer',
    affectedLabel: 'Swordsmen & Spearmen (Dmg/HP/Move) + Healers (Move)',
    guideDescription:
      'Unites regular infantry behind steady march cadences and field triage so your core line pushes forward decisively together.',
    mechanicNote:
      'Distinct from Field Medics (incoming heal/cleanse): boosts infantry Damage, Max HP, and shared march Move Speed.',
    accentColor: '#4ade80',
    qualifyingTroops: ['swordsman', 'spearman', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Swordsman + 1 Spearman + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'spearman', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Inf +2% Dmg, +2% HP · All +3% Move',
        guideDetail: 'Swordsmen & Spearmen gain +2% Damage & +2% Max HP; Swordsmen, Spearmen, and Healers gain +3% Move Speed.',
      },
      {
        tier: 2,
        label: '2 Swordsmen + 2 Spearmen + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Inf +4% Dmg, +4% HP · All +5% Move',
        guideDetail: 'Swordsmen & Spearmen gain +4% Damage & +4% Max HP; Swordsmen, Spearmen, and Healers gain +5% Move Speed.',
      },
      {
        tier: 3,
        label: '3 Swordsmen + 3 Spearmen + 2 Healers',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'spearman', count: 3 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Inf +6% Dmg, +6% HP · All +7% Move',
        guideDetail: 'Swordsmen & Spearmen gain +6% Damage & +6% Max HP; Swordsmen, Spearmen, and Healers gain +7% Move Speed.',
      },
    ],
  },
  {
    id: 'page1_balanced_kingdom',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Balanced Kingdom',
    subtitle: 'Swordsman + Archer + Mage + Healer',
    affectedLabel: 'Each pillar gains its signature role bonus',
    guideDescription:
      'Rewards fielding the classic four-pillar kingdom army — steel, bow, spell, and light — by honing each troop’s core specialty.',
    mechanicNote:
      'Distinct from Royal Formation (army-wide atk spd/DR/heal): strengthens each unit’s individual signature role stat.',
    accentColor: '#fbbf24',
    qualifyingTroops: ['swordsman', 'archer', 'mage', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Swordsman + 1 Archer + 1 Mage + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'mage', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Sw +3% HP · Arc +2% Dmg · Mag +3% · Heal +3%',
        guideDetail: 'Swordsmen +3% Max HP, Archers +2% Damage, Mages +3% Magic Damage, and Healers +3% Healing Effectiveness.',
      },
      {
        tier: 2,
        label: '2 Swordsmen + 2 Archers + 1 Mage + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'mage', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Sw +5% HP · Arc +4% Dmg · Mag +5% · Heal +5%',
        guideDetail: 'Swordsmen +5% Max HP, Archers +4% Damage, Mages +5% Magic Damage, and Healers +5% Healing Effectiveness.',
      },
      {
        tier: 3,
        label: '3 Swordsmen + 2 Archers + 2 Mages + 2 Healers',
        requirements: [
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 2 },
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Sw +8% HP · Arc +7% Dmg · Mag +8% · Heal +8%',
        guideDetail: 'Swordsmen +8% Max HP, Archers +7% Damage, Mages +8% Magic Damage, and Healers +8% Healing Effectiveness.',
      },
    ],
  },
  {
    id: 'page1_swift_execution',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Swift Execution',
    subtitle: 'Assassin + Cavalry + Archer',
    affectedLabel: 'All living Assassins, Cavalry & Archers',
    guideDescription:
      'Turns your fastest raiders into a crisp hit-and-run strike group that hunts down enemy healers and support casters swiftly.',
    mechanicNote:
      'Distinct from Scouts (army move speed): emphasizes Attack Speed, anti-Support damage, and skirmish Mobility.',
    accentColor: '#fb7185',
    qualifyingTroops: ['assassin', 'cavalry', 'archer'],
    tiers: [
      {
        tier: 1,
        label: '1 Assassin + 1 Cavalry + 1 Archer',
        requirements: [
          { troopId: 'assassin', count: 1 },
          { troopId: 'cavalry', count: 1 },
          { troopId: 'archer', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, +3% vs Support, +2% Move',
        guideDetail: '+3% Attack Speed, +3% vs Support foes, and +2% Move Speed for Assassins, Cavalry, and Archers.',
      },
      {
        tier: 2,
        label: '2 Assassins + 1 Cavalry + 2 Archers',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 1 },
          { troopId: 'archer', count: 2 },
        ],
        bonusSummary: '+5% Atk Spd, +6% vs Support, +4% Move',
        guideDetail: '+5% Attack Speed, +6% vs Support foes, and +4% Move Speed for Assassins, Cavalry, and Archers.',
      },
      {
        tier: 3,
        label: '2 Assassins + 2 Cavalry + 3 Archers',
        requirements: [
          { troopId: 'assassin', count: 2 },
          { troopId: 'cavalry', count: 2 },
          { troopId: 'archer', count: 3 },
        ],
        bonusSummary: '+7% Atk Spd, +9% vs Support, +6% Move',
        guideDetail: '+7% Attack Speed, +9% vs Support foes, and +6% Move Speed for Assassins, Cavalry, and Archers.',
      },
    ],
  },
  {
    id: 'page1_arcane_fortress',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Arcane Fortress',
    subtitle: 'Mage + Golem + Tank + Healer',
    affectedLabel: 'Golems/Tanks (Armor/DR), Mages (Splash/Magic) & Healers (Heal)',
    guideDescription:
      'Binds spellcraft and healing light around a twin colossus wall so enemies break against reinforced stone and magic.',
    mechanicNote:
      'Passive bonuses only. Higher tiers replace lower tiers and clamp cleanly within global synergy caps.',
    accentColor: '#818cf8',
    qualifyingTroops: ['mage', 'golem', 'tank', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Mage + 1 Golem + 1 Tank + 1 Healer',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Wall +2% Arm/-2% Dmg · Mag +3% Spl/+2% · Heal +2%',
        guideDetail: 'Golems & Tanks gain +2% Armor & 2% damage reduction; Mages gain +3% Splash Radius & +2% Magic Damage; Healers gain +2% Healing Effectiveness.',
      },
      {
        tier: 2,
        label: '1 Mage + 1 Golem + 2 Tanks + 1 Healer',
        requirements: [
          { troopId: 'mage', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: 'Wall +3% Arm/-4% Dmg · Mag +5% Spl/+4% · Heal +4%',
        guideDetail: 'Golems & Tanks gain +3% Armor & 4% damage reduction; Mages gain +5% Splash Radius & +4% Magic Damage; Healers gain +4% Healing Effectiveness.',
      },
      {
        tier: 3,
        label: '2 Mages + 2 Golems + 2 Tanks + 2 Healers',
        requirements: [
          { troopId: 'mage', count: 2 },
          { troopId: 'golem', count: 2 },
          { troopId: 'tank', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: 'Wall +5% Arm/-6% Dmg · Mag +7% Spl/+6% · Heal +6%',
        guideDetail: 'Golems & Tanks gain +5% Armor & 6% damage reduction; Mages gain +7% Splash Radius & +6% Magic Damage; Healers gain +6% Healing Effectiveness.',
      },
    ],
  },
  {
    id: 'page1_conquerors_army',
    kind: 'page1',
    requirementMode: 'exact',
    name: "Conqueror's Army",
    subtitle: 'Cavalry + Swordsman + Archer + Greatsword',
    affectedLabel: 'All living Cavalry, Swordsmen, Archers & Greatsword Warriors',
    guideDescription:
      'Builds an aggressive campaign host that pressures enemy troops, charges harder, and tears down fortified keeps faster.',
    mechanicNote:
      'Charge Damage applies to Cavalry; Structure Damage applies to Cavalry and Greatsword Warriors.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['cavalry', 'swordsman', 'archer', 'greatsword'],
    tiers: [
      {
        tier: 1,
        label: '1 Cavalry + 1 Swordsman + 1 Archer + 1 Greatsword',
        requirements: [
          { troopId: 'cavalry', count: 1 },
          { troopId: 'swordsman', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+2% Dmg · Cav +2% Chg · Cav/GS +2% Struct',
        guideDetail: '+2% Damage (all 4), +2% Charge Damage (Cavalry), and +2% Structure Damage (Cavalry, Greatsword Warriors).',
      },
      {
        tier: 2,
        label: '1 Cavalry + 2 Swordsmen + 2 Archers + 1 Greatsword',
        requirements: [
          { troopId: 'cavalry', count: 1 },
          { troopId: 'swordsman', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'greatsword', count: 1 },
        ],
        bonusSummary: '+4% Dmg · Cav +4% Chg · Cav/GS +4% Struct',
        guideDetail: '+4% Damage (all 4), +4% Charge Damage (Cavalry), and +4% Structure Damage (Cavalry, Greatsword Warriors).',
      },
      {
        tier: 3,
        label: '2 Cavalry + 3 Swordsmen + 2 Archers + 2 Greatswords',
        requirements: [
          { troopId: 'cavalry', count: 2 },
          { troopId: 'swordsman', count: 3 },
          { troopId: 'archer', count: 2 },
          { troopId: 'greatsword', count: 2 },
        ],
        bonusSummary: '+6% Dmg · Cav +6% Chg · Cav/GS +6% Struct',
        guideDetail: '+6% Damage (all 4), +6% Charge Damage (Cavalry), and +6% Structure Damage (Cavalry, Greatsword Warriors).',
      },
    ],
  },
  {
    id: 'page1_titan_assault',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Titan Assault',
    subtitle: 'Golem + Siege Cart + Greatsword + Cavalry',
    affectedLabel: 'All living Golems, Siege Carts, Greatswords & Cavalry',
    guideDescription:
      'Coordinates your heaviest offensive engines and champions to storm bosses and fortified enemy gates at higher tempo.',
    mechanicNote:
      'Structure Damage applies to Siege Carts and Golems; anti-Boss and Move Speed bonuses apply to all four troops.',
    accentColor: '#ea580c',
    qualifyingTroops: ['golem', 'siege_engine', 'greatsword', 'cavalry'],
    tiers: [
      {
        tier: 1,
        label: '1 Golem + 1 Siege Cart + 1 Greatsword + 1 Cavalry',
        requirements: [
          { troopId: 'golem', count: 1 },
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'cavalry', count: 1 },
        ],
        bonusSummary: 'Siege/Golem +3% Struct · +3% vs Boss, +2% Move',
        guideDetail: '+3% Structure Damage (Siege Carts, Golems) and +3% vs Large, Elite, and Boss foes & +2% Move Speed (Golems, Siege Carts, Greatsword Warriors, Cavalry).',
      },
      {
        tier: 2,
        label: '1 Golem + 1 Siege Cart + 2 Greatswords + 2 Cavalry',
        requirements: [
          { troopId: 'golem', count: 1 },
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: 'Siege/Golem +6% Struct · +5% vs Boss, +4% Move',
        guideDetail: '+6% Structure Damage (Siege Carts, Golems) and +5% vs Large, Elite, and Boss foes & +4% Move Speed (Golems, Siege Carts, Greatsword Warriors, Cavalry).',
      },
      {
        tier: 3,
        label: '2 Golems + 2 Siege Carts + 2 Greatswords + 2 Cavalry',
        requirements: [
          { troopId: 'golem', count: 2 },
          { troopId: 'siege_engine', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'cavalry', count: 2 },
        ],
        bonusSummary: 'Siege/Golem +9% Struct · +8% vs Boss, +6% Move',
        guideDetail: '+9% Structure Damage (Siege Carts, Golems) and +8% vs Large, Elite, and Boss foes & +6% Move Speed (Golems, Siege Carts, Greatsword Warriors, Cavalry).',
      },
    ],
  },
  {
    id: 'page1_kings_dominion',
    kind: 'page1',
    requirementMode: 'exact',
    name: "King's Dominion",
    subtitle: 'Swordsman + Greatsword + Archer + Mage + Healer',
    affectedLabel: 'All living Swordsmen, Greatswords, Archers, Mages & Healers',
    guideDescription:
      'Unifies the five core royal arms under one standard — accelerating attacks, deepening healing reception, toughening blades, and breaking bosses.',
    mechanicNote:
      'Max HP applies to Swordsmen & Greatsword Warriors; anti-Boss applies to Archers & Mages; Attack Speed & Incoming Healing apply to all five.',
    accentColor: '#facc15',
    qualifyingTroops: ['swordsman', 'greatsword', 'archer', 'mage', 'healer'],
    tiers: [
      {
        tier: 1,
        label: '1 Sw + 1 GS + 1 Arc + 1 Mage + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'mage', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+2% Spd/+2% Recv · Sw/GS +2% HP · Arc/Mag +3% vs Boss',
        guideDetail: '+2% Attack Speed & +2% Incoming Healing (all 5), +2% Max HP (Swordsmen, Greatsword Warriors), and +3% vs Large, Elite, and Boss foes (Archers, Mages).',
      },
      {
        tier: 2,
        label: '2 Sw + 1 GS + 2 Arc + 1 Mage + 1 Healer',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'archer', count: 2 },
          { troopId: 'mage', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+4% Spd/+4% Recv · Sw/GS +4% HP · Arc/Mag +5% vs Boss',
        guideDetail: '+4% Attack Speed & +4% Incoming Healing (all 5), +4% Max HP (Swordsmen, Greatsword Warriors), and +5% vs Large, Elite, and Boss foes (Archers, Mages).',
      },
      {
        tier: 3,
        label: '2 Sw + 2 GS + 2 Arc + 2 Mag + 2 Healers',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'mage', count: 2 },
          { troopId: 'healer', count: 2 },
        ],
        bonusSummary: '+6% Spd/+6% Recv · Sw/GS +6% HP · Arc/Mag +8% vs Boss',
        guideDetail: '+6% Attack Speed & +6% Incoming Healing (all 5), +6% Max HP (Swordsmen, Greatsword Warriors), and +8% vs Large, Elite, and Boss foes (Archers, Mages).',
      },
    ],
  },
  {
    id: 'page1_eternal_kingdom',
    kind: 'page1',
    requirementMode: 'exact',
    name: 'Eternal Kingdom',
    subtitle: 'All 12 Page 1 Troops',
    affectedLabel: 'All living Page 1 troops',
    guideDescription:
      'The grand capstone formation of Bastioncrest — uniting every single Page 1 unit type in harmony for sweeping endurance, tempo, and martial power.',
    mechanicNote:
      'Requires only Page 1 troops. Damage applies to the 11 combat troops; Healing Effectiveness applies to Healers; all bonuses clamp within global caps.',
    accentColor: '#fbbf24',
    qualifyingTroops: [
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
    ],
    tiers: [
      {
        tier: 1,
        label: '1 of each Page 1 troop (12 total)',
        requirements: [
          { troopId: 'swordsman', count: 1 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'archer', count: 1 },
          { troopId: 'longbowman', count: 1 },
          { troopId: 'spearman', count: 1 },
          { troopId: 'cavalry', count: 1 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'mage', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 1 },
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+3% HP, +2% Spd, -2% Dmg, +2% Dmg · Heal +3%',
        guideDetail: '+3% Max HP, +2% Attack Speed, & 2% damage reduction (all 12 Page 1 troops), +2% Damage (11 combat troops), and +3% Healing Effectiveness (Healers).',
      },
      {
        tier: 2,
        label: '2 Sw/Sp/Arc/Tank + 1 each other (16 total)',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'greatsword', count: 1 },
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 1 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'cavalry', count: 1 },
          { troopId: 'assassin', count: 1 },
          { troopId: 'mage', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+5% HP, +4% Spd, -4% Dmg, +4% Dmg · Heal +5%',
        guideDetail: '+5% Max HP, +4% Attack Speed, & 4% damage reduction (all 12 Page 1 troops), +4% Damage (11 combat troops), and +5% Healing Effectiveness (Healers).',
      },
      {
        tier: 3,
        label: '2 of 8 core + 1 Golem/Siege/Mage/Healer (20 total)',
        requirements: [
          { troopId: 'swordsman', count: 2 },
          { troopId: 'greatsword', count: 2 },
          { troopId: 'archer', count: 2 },
          { troopId: 'longbowman', count: 2 },
          { troopId: 'spearman', count: 2 },
          { troopId: 'cavalry', count: 2 },
          { troopId: 'assassin', count: 2 },
          { troopId: 'mage', count: 1 },
          { troopId: 'golem', count: 1 },
          { troopId: 'tank', count: 2 },
          { troopId: 'siege_engine', count: 1 },
          { troopId: 'healer', count: 1 },
        ],
        bonusSummary: '+8% HP, +6% Spd, -6% Dmg, +6% Dmg · Heal +8%',
        guideDetail: '+8% Max HP, +6% Attack Speed, & 6% damage reduction (all 12 Page 1 troops), +6% Damage (11 combat troops), and +8% Healing Effectiveness (Healers).',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 5. PAGE 2 SPECIALIZED SYNERGIES (20)                                       */
/* -------------------------------------------------------------------------- */

export const PAGE2_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'bloodrage_legion',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Bloodrage Legion',
    subtitle: 'Berserker + Axe Paw Warrior + Dagger Dancer',
    affectedLabel: 'All living Berserkers, Axe Paw Warriors & Dagger Dancers',
    guideDescription:
      'Relentless close-quarters brawlers whip each other into a battle frenzy, accelerating strikes and raw damage.',
    accentColor: '#f87171',
    qualifyingTroops: ['berserker', 'bear_paws', 'blade_dancer'],
    tiers: [
      {
        tier: 1,
        label: '1 Berserker + 1 Axe Paw Warrior',
        requirements: [
          { troopId: 'berserker', count: 1 },
          { troopId: 'bear_paws', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Atk Spd',
        guideDetail: '+4% attack damage and +3% attack speed for Berserkers, Axe Paw Warriors, and Dagger Dancers.',
      },
      {
        tier: 2,
        label: '1 Berserker + 1 Axe Paw + 1 Dagger Dancer',
        requirements: [
          { troopId: 'berserker', count: 1 },
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+7% Dmg, +5% Atk Spd',
        guideDetail: '+7% attack damage and +5% attack speed for Berserkers, Axe Paw Warriors, and Dagger Dancers.',
      },
      {
        tier: 3,
        label: '2 Berserkers + 1 Axe Paw + 1 Dagger Dancer',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+10% Dmg, +8% Atk Spd',
        guideDetail: '+10% attack damage and +8% attack speed for Berserkers, Axe Paw Warriors, and Dagger Dancers.',
      },
    ],
  },
  {
    id: 'twinblade_ambush',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Twinblade Ambush',
    subtitle: 'Dagger Pair + Dagger Dancer',
    affectedLabel: 'All living Dagger Pairs & Dagger Dancers',
    guideDescription:
      'Dual-wielding skirmishers converge on exposed backlines, sharpening fifth-hit special finishers and punishing ranged foes.',
    mechanicNote:
      'Uses existing Special Attack Power (boosting guaranteed-crit specials like Twin Execution & Whirling Blades) since no separate crit-damage synergy modifier exists.',
    accentColor: '#fb7185',
    qualifyingTroops: ['dagger_pair', 'blade_dancer'],
    tiers: [
      {
        tier: 1,
        label: '1 Dagger Pair + 1 Dagger Dancer',
        requirements: [
          { troopId: 'dagger_pair', count: 1 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+4% Special Dmg, +3% vs Ranged',
        guideDetail: '+4% special attack damage and +3% damage vs ranged enemies for Dagger Pairs and Dagger Dancers.',
      },
      {
        tier: 2,
        label: '2 Dagger Pairs + 1 Dagger Dancer',
        requirements: [
          { troopId: 'dagger_pair', count: 2 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+7% Special Dmg, +6% vs Ranged',
        guideDetail: '+7% special attack damage and +6% damage vs ranged enemies for Dagger Pairs and Dagger Dancers.',
      },
      {
        tier: 3,
        label: '2 Dagger Pairs + 2 Dagger Dancers',
        requirements: [
          { troopId: 'dagger_pair', count: 2 },
          { troopId: 'blade_dancer', count: 2 },
        ],
        bonusSummary: '+9% Special Dmg, +9% vs Ranged',
        guideDetail: '+9% special attack damage and +9% damage vs ranged enemies for Dagger Pairs and Dagger Dancers.',
      },
    ],
  },
  {
    id: 'savage_execution',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Savage Execution',
    subtitle: 'Berserker + Dagger Dancer',
    affectedLabel: 'All living Berserkers & Dagger Dancers',
    guideDescription:
      'Ferocious axe arcs and whirling steel tear through packed enemy lines with amplified cleave damage.',
    accentColor: '#ef4444',
    qualifyingTroops: ['berserker', 'blade_dancer'],
    tiers: [
      {
        tier: 1,
        label: '1 Berserker + 1 Dagger Dancer',
        requirements: [
          { troopId: 'berserker', count: 1 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+3% Dmg, +4% Cleave',
        guideDetail: '+3% attack damage and +4% cleave damage for Berserkers and Dagger Dancers.',
      },
      {
        tier: 2,
        label: '2 Berserkers + 1 Dagger Dancer',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +6% Cleave',
        guideDetail: '+6% attack damage and +6% cleave damage for Berserkers and Dagger Dancers.',
      },
      {
        tier: 3,
        label: '2 Berserkers + 2 Dagger Dancers',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'blade_dancer', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +9% Cleave',
        guideDetail: '+9% attack damage and +9% cleave damage for Berserkers and Dagger Dancers.',
      },
    ],
  },
  {
    id: 'iron_fist_brotherhood',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Iron Fist Brotherhood',
    subtitle: 'Axe Paw Warrior + Berserker',
    affectedLabel: 'All living Axe Paw Warriors & Berserkers',
    guideDescription:
      'Heavy-gauntleted brawlers and berserkers toughen the frontline with higher health pools and crushing melee blows.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['bear_paws', 'berserker'],
    tiers: [
      {
        tier: 1,
        label: '1 Axe Paw Warrior + 1 Berserker',
        requirements: [
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'berserker', count: 1 },
        ],
        bonusSummary: '+4% Max HP, +3% Dmg',
        guideDetail: '+4% Max HP and +3% melee damage for Axe Paw Warriors and Berserkers.',
      },
      {
        tier: 2,
        label: '2 Axe Paw Warriors + 1 Berserker',
        requirements: [
          { troopId: 'bear_paws', count: 2 },
          { troopId: 'berserker', count: 1 },
        ],
        bonusSummary: '+7% Max HP, +5% Dmg',
        guideDetail: '+7% Max HP and +5% melee damage for Axe Paw Warriors and Berserkers.',
      },
      {
        tier: 3,
        label: '2 Axe Paw Warriors + 2 Berserkers',
        requirements: [
          { troopId: 'bear_paws', count: 2 },
          { troopId: 'berserker', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +8% Dmg',
        guideDetail: '+9% Max HP and +8% melee damage for Axe Paw Warriors and Berserkers.',
      },
    ],
  },
  {
    id: 'crimson_blades',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Crimson Blades',
    subtitle: 'Dagger Pair + Dagger Dancer',
    affectedLabel: 'All living Dagger Pairs & Dagger Dancers',
    guideDescription:
      'A rapid-tempo duelist doctrine emphasizing relentless attack speed and stronger fifth-hit special strikes.',
    mechanicNote:
      'Uses existing Special Attack Power (boosting guaranteed-crit specials) since no separate crit-damage synergy modifier exists.',
    accentColor: '#e11d48',
    qualifyingTroops: ['dagger_pair', 'blade_dancer'],
    tiers: [
      {
        tier: 1,
        label: '1 Dagger Pair + 1 Dagger Dancer',
        requirements: [
          { troopId: 'dagger_pair', count: 1 },
          { troopId: 'blade_dancer', count: 1 },
        ],
        bonusSummary: '+3% Special Dmg, +4% Atk Spd',
        guideDetail: '+3% special attack damage and +4% attack speed for Dagger Pairs and Dagger Dancers.',
      },
      {
        tier: 2,
        label: '1 Dagger Pair + 2 Dagger Dancers',
        requirements: [
          { troopId: 'dagger_pair', count: 1 },
          { troopId: 'blade_dancer', count: 2 },
        ],
        bonusSummary: '+6% Special Dmg, +6% Atk Spd',
        guideDetail: '+6% special attack damage and +6% attack speed for Dagger Pairs and Dagger Dancers.',
      },
      {
        tier: 3,
        label: '2 Dagger Pairs + 3 Dagger Dancers',
        requirements: [
          { troopId: 'dagger_pair', count: 2 },
          { troopId: 'blade_dancer', count: 3 },
        ],
        bonusSummary: '+8% Special Dmg, +9% Atk Spd',
        guideDetail: '+8% special attack damage and +9% attack speed for Dagger Pairs and Dagger Dancers.',
      },
    ],
  },
  {
    id: 'ruthless_hunters',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Ruthless Hunters',
    subtitle: 'Berserker + Dagger Pair',
    affectedLabel: 'All living Berserkers & Dagger Pairs',
    guideDescription:
      'Shock assault axes and twin daggers overwhelm priority targets with relentless speed and finishing force.',
    accentColor: '#f97316',
    qualifyingTroops: ['berserker', 'dagger_pair'],
    tiers: [
      {
        tier: 1,
        label: '1 Berserker + 1 Dagger Pair',
        requirements: [
          { troopId: 'berserker', count: 1 },
          { troopId: 'dagger_pair', count: 1 },
        ],
        bonusSummary: '+4% Atk Spd, +3% Dmg',
        guideDetail: '+4% attack speed and +3% attack damage for Berserkers and Dagger Pairs.',
      },
      {
        tier: 2,
        label: '2 Berserkers + 1 Dagger Pair',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'dagger_pair', count: 1 },
        ],
        bonusSummary: '+6% Atk Spd, +6% Dmg',
        guideDetail: '+6% attack speed and +6% attack damage for Berserkers and Dagger Pairs.',
      },
      {
        tier: 3,
        label: '2 Berserkers + 2 Dagger Pairs',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'dagger_pair', count: 2 },
        ],
        bonusSummary: '+9% Atk Spd, +8% Dmg',
        guideDetail: '+9% attack speed and +8% attack damage for Berserkers and Dagger Pairs.',
      },
    ],
  },
  {
    id: 'whirling_blades',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Whirling Blades',
    subtitle: 'Dagger Dancer + Spear Vanguard',
    affectedLabel: 'All living Dagger Dancers & Spear Vanguards',
    guideDescription:
      'Fluid footwork and lunging thrusts keep skirmishers mobile and striking at peak tempo.',
    accentColor: '#38bdf8',
    qualifyingTroops: ['blade_dancer', 'spear_vanguard'],
    tiers: [
      {
        tier: 1,
        label: '1 Dagger Dancer + 1 Spear Vanguard',
        requirements: [
          { troopId: 'blade_dancer', count: 1 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, +3% Move Spd',
        guideDetail: '+3% attack speed and +3% movement speed for Dagger Dancers and Spear Vanguards.',
      },
      {
        tier: 2,
        label: '2 Dagger Dancers + 1 Spear Vanguard',
        requirements: [
          { troopId: 'blade_dancer', count: 2 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+6% Atk Spd, +6% Move Spd',
        guideDetail: '+6% attack speed and +6% movement speed for Dagger Dancers and Spear Vanguards.',
      },
      {
        tier: 3,
        label: '2 Dagger Dancers + 2 Spear Vanguards',
        requirements: [
          { troopId: 'blade_dancer', count: 2 },
          { troopId: 'spear_vanguard', count: 2 },
        ],
        bonusSummary: '+8% Atk Spd, +8% Move Spd',
        guideDetail: '+8% attack speed and +8% movement speed for Dagger Dancers and Spear Vanguards.',
      },
    ],
  },
  {
    id: 'battlefield_butchers',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Battlefield Butchers',
    subtitle: 'Berserker + Halberdier',
    affectedLabel: 'All living Berserkers & Halberdiers',
    guideDescription:
      'Wide halberd sweeps paired with savage axe cleaves carve straight through tightly grouped waves.',
    accentColor: '#dc2626',
    qualifyingTroops: ['berserker', 'halberdier'],
    tiers: [
      {
        tier: 1,
        label: '1 Berserker + 1 Halberdier',
        requirements: [
          { troopId: 'berserker', count: 1 },
          { troopId: 'halberdier', count: 1 },
        ],
        bonusSummary: '+4% Cleave, +3% Dmg',
        guideDetail: '+4% cleave damage and +3% attack damage for Berserkers and Halberdiers.',
      },
      {
        tier: 2,
        label: '2 Berserkers + 1 Halberdier',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'halberdier', count: 1 },
        ],
        bonusSummary: '+7% Cleave, +5% Dmg',
        guideDetail: '+7% cleave damage and +5% attack damage for Berserkers and Halberdiers.',
      },
      {
        tier: 3,
        label: '2 Berserkers + 2 Halberdiers',
        requirements: [
          { troopId: 'berserker', count: 2 },
          { troopId: 'halberdier', count: 2 },
        ],
        bonusSummary: '+9% Cleave, +8% Dmg',
        guideDetail: '+9% cleave damage and +8% attack damage for Berserkers and Halberdiers.',
      },
    ],
  },
  {
    id: 'polearm_phalanx',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Polearm Phalanx',
    subtitle: 'Halberdier + Spear Vanguard',
    affectedLabel: 'All living Halberdiers & Spear Vanguards',
    guideDescription:
      'Interlocked halberds and partisans brace the line against heavy charges and knockback.',
    accentColor: '#60a5fa',
    qualifyingTroops: ['halberdier', 'spear_vanguard'],
    tiers: [
      {
        tier: 1,
        label: '1 Halberdier + 1 Spear Vanguard',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+4% Max HP, +4% KB Resist',
        guideDetail: '+4% Max HP and +4% knockback resistance for Halberdiers and Spear Vanguards.',
      },
      {
        tier: 2,
        label: '2 Halberdiers + 1 Spear Vanguard',
        requirements: [
          { troopId: 'halberdier', count: 2 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+6% Max HP, +6% KB Resist',
        guideDetail: '+6% Max HP and +6% knockback resistance for Halberdiers and Spear Vanguards.',
      },
      {
        tier: 3,
        label: '2 Halberdiers + 2 Spear Vanguards',
        requirements: [
          { troopId: 'halberdier', count: 2 },
          { troopId: 'spear_vanguard', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +9% KB Resist',
        guideDetail: '+9% Max HP and +9% knockback resistance for Halberdiers and Spear Vanguards.',
      },
    ],
  },
  {
    id: 'spearhead_formation',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Spearhead Formation',
    subtitle: 'Spear Vanguard + Halberdier',
    affectedLabel: 'All living Spear Vanguards & Halberdiers',
    guideDescription:
      'Extended reach drills let long-hafted polearms strike first from safer spacing with sharper force.',
    accentColor: '#0ea5e9',
    qualifyingTroops: ['spear_vanguard', 'halberdier'],
    tiers: [
      {
        tier: 1,
        label: '1 Spear Vanguard + 1 Halberdier',
        requirements: [
          { troopId: 'spear_vanguard', count: 1 },
          { troopId: 'halberdier', count: 1 },
        ],
        bonusSummary: '+3% Range, +3% Dmg',
        guideDetail: '+3% attack range and +3% attack damage for Spear Vanguards and Halberdiers.',
      },
      {
        tier: 2,
        label: '2 Spear Vanguards + 1 Halberdier',
        requirements: [
          { troopId: 'spear_vanguard', count: 2 },
          { troopId: 'halberdier', count: 1 },
        ],
        bonusSummary: '+6% Range, +5% Dmg',
        guideDetail: '+6% attack range and +5% attack damage for Spear Vanguards and Halberdiers.',
      },
      {
        tier: 3,
        label: '3 Spear Vanguards + 2 Halberdiers',
        requirements: [
          { troopId: 'spear_vanguard', count: 3 },
          { troopId: 'halberdier', count: 2 },
        ],
        bonusSummary: '+8% Range, +8% Dmg',
        guideDetail: '+8% attack range and +8% attack damage for Spear Vanguards and Halberdiers.',
      },
    ],
  },
  {
    id: 'ironwall_formation',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Ironwall Formation',
    subtitle: 'Halberdier + Axe Paw Warrior + Battle Support',
    affectedLabel: 'All living Halberdiers, Axe Paw Warriors & Battle Supports',
    guideDescription:
      'Stalwart polearms and heavy gauntlets anchor a reinforced wall backed by battlefield support.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['halberdier', 'bear_paws', 'battle_support'],
    tiers: [
      {
        tier: 1,
        label: '1 Halberdier + 1 Axe Paw Warrior',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'bear_paws', count: 1 },
        ],
        bonusSummary: '+2% Armor, -3% Dmg Taken',
        guideDetail: '+2% armor and 3% incoming damage reduction for Halberdiers, Axe Paw Warriors, and Battle Supports.',
      },
      {
        tier: 2,
        label: '1 Halberdier + 1 Axe Paw + 1 Battle Support',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'battle_support', count: 1 },
        ],
        bonusSummary: '+4% Armor, -5% Dmg Taken',
        guideDetail: '+4% armor and 5% incoming damage reduction for Halberdiers, Axe Paw Warriors, and Battle Supports.',
      },
      {
        tier: 3,
        label: '2 Halberdiers + 1 Axe Paw + 1 Battle Support',
        requirements: [
          { troopId: 'halberdier', count: 2 },
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'battle_support', count: 1 },
        ],
        bonusSummary: '+6% Armor, -8% Dmg Taken',
        guideDetail: '+6% armor and 8% incoming damage reduction for Halberdiers, Axe Paw Warriors, and Battle Supports.',
      },
    ],
  },
  {
    id: 'piercing_vanguard',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Piercing Vanguard',
    subtitle: 'Spear Vanguard + Crossbowman',
    affectedLabel: 'All living Spear Vanguards & Crossbowmen',
    guideDescription:
      'Vanguard partisans hold foes at ideal distance while crossbow bolts hammer the breach.',
    accentColor: '#3b82f6',
    qualifyingTroops: ['spear_vanguard', 'crossbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Spear Vanguard + 1 Crossbowman',
        requirements: [
          { troopId: 'spear_vanguard', count: 1 },
          { troopId: 'crossbowman', count: 1 },
        ],
        bonusSummary: '+3% Dmg, +3% Range',
        guideDetail: '+3% attack damage and +3% attack range for Spear Vanguards and Crossbowmen.',
      },
      {
        tier: 2,
        label: '2 Spear Vanguards + 1 Crossbowman',
        requirements: [
          { troopId: 'spear_vanguard', count: 2 },
          { troopId: 'crossbowman', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +5% Range',
        guideDetail: '+6% attack damage and +5% attack range for Spear Vanguards and Crossbowmen.',
      },
      {
        tier: 3,
        label: '2 Spear Vanguards + 2 Crossbowmen',
        requirements: [
          { troopId: 'spear_vanguard', count: 2 },
          { troopId: 'crossbowman', count: 2 },
        ],
        bonusSummary: '+8% Dmg, +7% Range',
        guideDetail: '+8% attack damage and +7% attack range for Spear Vanguards and Crossbowmen.',
      },
    ],
  },
  {
    id: 'unbroken_frontline',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Unbroken Frontline',
    subtitle: 'Halberdier + Berserker + Axe Paw + Battle Support',
    affectedLabel: 'All living Halberdiers, Berserkers, Axe Paw Warriors & Battle Supports',
    guideDescription:
      'A gritty Page 2 frontline that refuses to yield ground, boosting durability and knockback resistance.',
    accentColor: '#10b981',
    qualifyingTroops: ['halberdier', 'berserker', 'bear_paws', 'battle_support'],
    tiers: [
      {
        tier: 1,
        label: '1 Halberdier + 1 Berserker',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'berserker', count: 1 },
        ],
        bonusSummary: '+3% Max HP, +3% KB Resist',
        guideDetail: '+3% Max HP and +3% knockback resistance for Halberdiers, Berserkers, Axe Paw Warriors, and Battle Supports.',
      },
      {
        tier: 2,
        label: '1 Halberdier + 1 Berserker + 1 Axe Paw',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'berserker', count: 1 },
          { troopId: 'bear_paws', count: 1 },
        ],
        bonusSummary: '+6% Max HP, +6% KB Resist',
        guideDetail: '+6% Max HP and +6% knockback resistance for Halberdiers, Berserkers, Axe Paw Warriors, and Battle Supports.',
      },
      {
        tier: 3,
        label: '1 Halberdier + 1 Berserker + 1 Axe Paw + 1 Battle Support',
        requirements: [
          { troopId: 'halberdier', count: 1 },
          { troopId: 'berserker', count: 1 },
          { troopId: 'bear_paws', count: 1 },
          { troopId: 'battle_support', count: 1 },
        ],
        bonusSummary: '+9% Max HP, +8% KB Resist',
        guideDetail: '+9% Max HP and +8% knockback resistance for Halberdiers, Berserkers, Axe Paw Warriors, and Battle Supports.',
      },
    ],
  },
  {
    id: 'steel_rain',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Steel Rain',
    subtitle: 'Crossbowman + Frost Archer',
    affectedLabel: 'All living Crossbowmen & Frost Archers',
    guideDescription:
      'Synchronized reloading drills turn heavy bolts and frost arrows into a relentless hail of projectiles.',
    accentColor: '#34d399',
    qualifyingTroops: ['crossbowman', 'frost_archer'],
    tiers: [
      {
        tier: 1,
        label: '1 Crossbowman + 1 Frost Archer',
        requirements: [
          { troopId: 'crossbowman', count: 1 },
          { troopId: 'frost_archer', count: 1 },
        ],
        bonusSummary: '+4% Atk Spd, +3% Dmg',
        guideDetail: '+4% ranged attack speed and +3% damage for Crossbowmen and Frost Archers.',
      },
      {
        tier: 2,
        label: '2 Crossbowmen + 1 Frost Archer',
        requirements: [
          { troopId: 'crossbowman', count: 2 },
          { troopId: 'frost_archer', count: 1 },
        ],
        bonusSummary: '+6% Atk Spd, +5% Dmg',
        guideDetail: '+6% ranged attack speed and +5% damage for Crossbowmen and Frost Archers.',
      },
      {
        tier: 3,
        label: '2 Crossbowmen + 2 Frost Archers',
        requirements: [
          { troopId: 'crossbowman', count: 2 },
          { troopId: 'frost_archer', count: 2 },
        ],
        bonusSummary: '+9% Atk Spd, +7% Dmg',
        guideDetail: '+9% ranged attack speed and +7% damage for Crossbowmen and Frost Archers.',
      },
    ],
  },
  {
    id: 'frozen_barrage',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Frozen Barrage',
    subtitle: 'Frost Archer + Crossbowman',
    affectedLabel: 'All living Frost Archers & Crossbowmen',
    guideDescription:
      'Chilled targets shatter under heavier follow-up volleys, prioritizing raw impact over pure fire rate.',
    accentColor: '#67e8f9',
    qualifyingTroops: ['frost_archer', 'crossbowman'],
    tiers: [
      {
        tier: 1,
        label: '1 Frost Archer + 1 Crossbowman',
        requirements: [
          { troopId: 'frost_archer', count: 1 },
          { troopId: 'crossbowman', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Atk Spd',
        guideDetail: '+4% attack damage and +3% attack speed for Frost Archers and Crossbowmen.',
      },
      {
        tier: 2,
        label: '2 Frost Archers + 1 Crossbowman',
        requirements: [
          { troopId: 'frost_archer', count: 2 },
          { troopId: 'crossbowman', count: 1 },
        ],
        bonusSummary: '+7% Dmg, +5% Atk Spd',
        guideDetail: '+7% attack damage and +5% attack speed for Frost Archers and Crossbowmen.',
      },
      {
        tier: 3,
        label: '3 Frost Archers + 2 Crossbowmen',
        requirements: [
          { troopId: 'frost_archer', count: 3 },
          { troopId: 'crossbowman', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +8% Atk Spd',
        guideDetail: '+9% attack damage and +8% attack speed for Frost Archers and Crossbowmen.',
      },
    ],
  },
  {
    id: 'winter_hunters',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Winter Hunters',
    subtitle: 'Frost Archer + Spear Vanguard',
    affectedLabel: 'All living Frost Archers & Spear Vanguards',
    guideDescription:
      'Glacial bowmen and vanguard lancers excel at kiting and controlling lanes from extended range.',
    accentColor: '#22d3ee',
    qualifyingTroops: ['frost_archer', 'spear_vanguard'],
    tiers: [
      {
        tier: 1,
        label: '1 Frost Archer + 1 Spear Vanguard',
        requirements: [
          { troopId: 'frost_archer', count: 1 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+3% Dmg, +3% Range',
        guideDetail: '+3% attack damage and +3% attack range for Frost Archers and Spear Vanguards.',
      },
      {
        tier: 2,
        label: '2 Frost Archers + 1 Spear Vanguard',
        requirements: [
          { troopId: 'frost_archer', count: 2 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +5% Range',
        guideDetail: '+6% attack damage and +5% attack range for Frost Archers and Spear Vanguards.',
      },
      {
        tier: 3,
        label: '2 Frost Archers + 2 Spear Vanguards',
        requirements: [
          { troopId: 'frost_archer', count: 2 },
          { troopId: 'spear_vanguard', count: 2 },
        ],
        bonusSummary: '+8% Dmg, +8% Range',
        guideDetail: '+8% attack damage and +8% attack range for Frost Archers and Spear Vanguards.',
      },
    ],
  },
  {
    id: 'piercing_bolts',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Piercing Bolts',
    subtitle: 'Crossbowman + Spear Vanguard',
    affectedLabel: 'All living Crossbowmen & Spear Vanguards',
    guideDescription:
      'Armor-piercing quarrels combine with braced partisans to punish advancing elites at range.',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['crossbowman', 'spear_vanguard'],
    tiers: [
      {
        tier: 1,
        label: '1 Crossbowman + 1 Spear Vanguard',
        requirements: [
          { troopId: 'crossbowman', count: 1 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Range',
        guideDetail: '+4% attack damage and +3% attack range for Crossbowmen and Spear Vanguards.',
      },
      {
        tier: 2,
        label: '2 Crossbowmen + 1 Spear Vanguard',
        requirements: [
          { troopId: 'crossbowman', count: 2 },
          { troopId: 'spear_vanguard', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +5% Range',
        guideDetail: '+6% attack damage and +5% attack range for Crossbowmen and Spear Vanguards.',
      },
      {
        tier: 3,
        label: '2 Crossbowmen + 2 Spear Vanguards',
        requirements: [
          { troopId: 'crossbowman', count: 2 },
          { troopId: 'spear_vanguard', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +7% Range',
        guideDetail: '+9% attack damage and +7% attack range for Crossbowmen and Spear Vanguards.',
      },
    ],
  },
  {
    id: 'frostfire_alliance',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Frostfire Alliance',
    subtitle: 'Fire Sorcerer + Frost Archer',
    affectedLabel: 'All living Fire Sorcerers & Frost Archers',
    guideDescription:
      'Thermal shock between scorching firebolts and biting frost arrows accelerates both casters and empowers Fire Sorcerer magic.',
    accentColor: '#fb923c',
    qualifyingTroops: ['fire_sorcerer', 'frost_archer'],
    tiers: [
      {
        tier: 1,
        label: '1 Fire Sorcerer + 1 Frost Archer',
        requirements: [
          { troopId: 'fire_sorcerer', count: 1 },
          { troopId: 'frost_archer', count: 1 },
        ],
        bonusSummary: '+4% Magic Dmg, +3% Atk Spd',
        guideDetail: '+4% magic damage (Fire Sorcerers) and +3% attack speed for Fire Sorcerers and Frost Archers.',
      },
      {
        tier: 2,
        label: '1 Fire Sorcerer + 2 Frost Archers',
        requirements: [
          { troopId: 'fire_sorcerer', count: 1 },
          { troopId: 'frost_archer', count: 2 },
        ],
        bonusSummary: '+7% Magic Dmg, +5% Atk Spd',
        guideDetail: '+7% magic damage (Fire Sorcerers) and +5% attack speed for Fire Sorcerers and Frost Archers.',
      },
      {
        tier: 3,
        label: '2 Fire Sorcerers + 2 Frost Archers',
        requirements: [
          { troopId: 'fire_sorcerer', count: 2 },
          { troopId: 'frost_archer', count: 2 },
        ],
        bonusSummary: '+10% Magic Dmg, +8% Atk Spd',
        guideDetail: '+10% magic damage (Fire Sorcerers) and +8% attack speed for Fire Sorcerers and Frost Archers.',
      },
    ],
  },
  {
    id: 'tempest_grove',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Tempest Grove',
    subtitle: 'Stormcaller + Druid',
    affectedLabel: 'All living Stormcallers & Druids',
    guideDescription:
      'Wild storms and living roots resonate together, expanding spell splash areas and raw elemental damage.',
    accentColor: '#a78bfa',
    qualifyingTroops: ['stormcaller', 'druid'],
    tiers: [
      {
        tier: 1,
        label: '1 Stormcaller + 1 Druid',
        requirements: [
          { troopId: 'stormcaller', count: 1 },
          { troopId: 'druid', count: 1 },
        ],
        bonusSummary: '+4% Magic Dmg, +3% Splash',
        guideDetail: '+4% magic damage and +3% splash radius for Stormcallers and Druids.',
      },
      {
        tier: 2,
        label: '2 Stormcallers + 1 Druid',
        requirements: [
          { troopId: 'stormcaller', count: 2 },
          { troopId: 'druid', count: 1 },
        ],
        bonusSummary: '+7% Magic Dmg, +6% Splash',
        guideDetail: '+7% magic damage and +6% splash radius for Stormcallers and Druids.',
      },
      {
        tier: 3,
        label: '2 Stormcallers + 2 Druids',
        requirements: [
          { troopId: 'stormcaller', count: 2 },
          { troopId: 'druid', count: 2 },
        ],
        bonusSummary: '+9% Magic Dmg, +8% Splash',
        guideDetail: '+9% magic damage and +8% splash radius for Stormcallers and Druids.',
      },
    ],
  },
  {
    id: 'elemental_overload',
    kind: 'page2',
    requirementMode: 'exact',
    name: 'Elemental Overload',
    subtitle: 'Fire Sorcerer + Stormcaller + Druid',
    affectedLabel: 'All living Fire Sorcerers, Stormcallers & Druids',
    guideDescription:
      'Flame, lightning, and nature converge into a devastating Page 2 caster core with widened elemental blasts.',
    accentColor: '#c084fc',
    qualifyingTroops: ['fire_sorcerer', 'stormcaller', 'druid'],
    tiers: [
      {
        tier: 1,
        label: '1 Fire Sorcerer + 1 Stormcaller',
        requirements: [
          { troopId: 'fire_sorcerer', count: 1 },
          { troopId: 'stormcaller', count: 1 },
        ],
        bonusSummary: '+4% Magic Dmg, +3% Splash',
        guideDetail: '+4% magic damage and +3% splash radius for Fire Sorcerers, Stormcallers, and Druids.',
      },
      {
        tier: 2,
        label: '1 Fire Sorcerer + 1 Stormcaller + 1 Druid',
        requirements: [
          { troopId: 'fire_sorcerer', count: 1 },
          { troopId: 'stormcaller', count: 1 },
          { troopId: 'druid', count: 1 },
        ],
        bonusSummary: '+7% Magic Dmg, +6% Splash',
        guideDetail: '+7% magic damage and +6% splash radius for Fire Sorcerers, Stormcallers, and Druids.',
      },
      {
        tier: 3,
        label: '2 Fire Sorcerers + 1 Stormcaller + 1 Druid',
        requirements: [
          { troopId: 'fire_sorcerer', count: 2 },
          { troopId: 'stormcaller', count: 1 },
          { troopId: 'druid', count: 1 },
        ],
        bonusSummary: '+10% Magic Dmg, +8% Splash',
        guideDetail: '+10% magic damage and +8% splash radius for Fire Sorcerers, Stormcallers, and Druids.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* 6. PAGE 3 ELITE SYNERGIES (20)                                             */
/* -------------------------------------------------------------------------- */

export const PAGE3_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  {
    id: 'executioners_court',
    kind: 'page3',
    requirementMode: 'exact',
    name: "Executioner's Court",
    subtitle: 'Executioner + Kingmaker + Hammer Warrior',
    affectedLabel: 'All living Executioners, Kingmakers & Hammer Warriors',
    guideDescription:
      'Royal heavy-hitters pronounce battlefield sentence, boosting raw strike damage and wide cleave impact.',
    accentColor: '#f59e0b',
    qualifyingTroops: ['executioner', 'kingmaker', 'hammer_warrior'],
    tiers: [
      {
        tier: 1,
        label: '1 Executioner + 1 Kingmaker',
        requirements: [
          { troopId: 'executioner', count: 1 },
          { troopId: 'kingmaker', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Cleave',
        guideDetail: '+4% attack damage and +3% cleave damage for Executioners, Kingmakers, and Hammer Warriors.',
      },
      {
        tier: 2,
        label: '1 Executioner + 1 Kingmaker + 1 Hammer Warrior',
        requirements: [
          { troopId: 'executioner', count: 1 },
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+7% Dmg, +6% Cleave',
        guideDetail: '+7% attack damage and +6% cleave damage for Executioners, Kingmakers, and Hammer Warriors.',
      },
      {
        tier: 3,
        label: '2 Executioners + 1 Kingmaker + 1 Hammer Warrior',
        requirements: [
          { troopId: 'executioner', count: 2 },
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+10% Dmg, +9% Cleave',
        guideDetail: '+10% attack damage and +9% cleave damage for Executioners, Kingmakers, and Hammer Warriors.',
      },
    ],
  },
  {
    id: 'royal_bloodline',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Royal Bloodline',
    subtitle: 'Kingmaker + Paladin',
    affectedLabel: 'All living Kingmakers & Paladins',
    guideDescription:
      'Crown-sworn champions lead from the front with fortified vitality and authoritative blade damage.',
    accentColor: '#eab308',
    qualifyingTroops: ['kingmaker', 'paladin'],
    tiers: [
      {
        tier: 1,
        label: '1 Kingmaker + 1 Paladin',
        requirements: [
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+4% Max HP, +3% Dmg',
        guideDetail: '+4% Max HP and +3% attack damage for Kingmakers and Paladins.',
      },
      {
        tier: 2,
        label: '2 Kingmakers + 1 Paladin',
        requirements: [
          { troopId: 'kingmaker', count: 2 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+6% Max HP, +6% Dmg',
        guideDetail: '+6% Max HP and +6% attack damage for Kingmakers and Paladins.',
      },
      {
        tier: 3,
        label: '2 Kingmakers + 2 Paladins',
        requirements: [
          { troopId: 'kingmaker', count: 2 },
          { troopId: 'paladin', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +8% Dmg',
        guideDetail: '+9% Max HP and +8% attack damage for Kingmakers and Paladins.',
      },
    ],
  },
  {
    id: 'crimson_judgment',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Crimson Judgment',
    subtitle: 'Executioner + Hammer Warrior',
    affectedLabel: 'All living Executioners & Hammer Warriors',
    guideDescription:
      'Brutal greataxe sweeps and thunderous warhammer blows shatter enemy ranks with punishing cleave.',
    accentColor: '#ef4444',
    qualifyingTroops: ['executioner', 'hammer_warrior'],
    tiers: [
      {
        tier: 1,
        label: '1 Executioner + 1 Hammer Warrior',
        requirements: [
          { troopId: 'executioner', count: 1 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+3% Dmg, +4% Cleave',
        guideDetail: '+3% attack damage and +4% cleave damage for Executioners and Hammer Warriors.',
      },
      {
        tier: 2,
        label: '2 Executioners + 1 Hammer Warrior',
        requirements: [
          { troopId: 'executioner', count: 2 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +6% Cleave',
        guideDetail: '+6% attack damage and +6% cleave damage for Executioners and Hammer Warriors.',
      },
      {
        tier: 3,
        label: '2 Executioners + 2 Hammer Warriors',
        requirements: [
          { troopId: 'executioner', count: 2 },
          { troopId: 'hammer_warrior', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +9% Cleave',
        guideDetail: '+9% attack damage and +9% cleave damage for Executioners and Hammer Warriors.',
      },
    ],
  },
  {
    id: 'kings_wrath',
    kind: 'page3',
    requirementMode: 'exact',
    name: "King's Wrath",
    subtitle: 'Kingmaker + Executioner',
    affectedLabel: 'All living Kingmakers & Executioners',
    guideDescription:
      'Colossal blades swing faster and hit harder when royal command meets ruthless execution.',
    accentColor: '#fbbf24',
    qualifyingTroops: ['kingmaker', 'executioner'],
    tiers: [
      {
        tier: 1,
        label: '1 Kingmaker + 1 Executioner',
        requirements: [
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'executioner', count: 1 },
        ],
        bonusSummary: '+3% Atk Spd, +4% Dmg',
        guideDetail: '+3% attack speed and +4% attack damage for Kingmakers and Executioners.',
      },
      {
        tier: 2,
        label: '2 Kingmakers + 1 Executioner',
        requirements: [
          { troopId: 'kingmaker', count: 2 },
          { troopId: 'executioner', count: 1 },
        ],
        bonusSummary: '+6% Atk Spd, +7% Dmg',
        guideDetail: '+6% attack speed and +7% attack damage for Kingmakers and Executioners.',
      },
      {
        tier: 3,
        label: '2 Kingmakers + 2 Executioners',
        requirements: [
          { troopId: 'kingmaker', count: 2 },
          { troopId: 'executioner', count: 2 },
        ],
        bonusSummary: '+8% Atk Spd, +9% Dmg',
        guideDetail: '+8% attack speed and +9% attack damage for Kingmakers and Executioners.',
      },
    ],
  },
  {
    id: 'ironbreakers',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Ironbreakers',
    subtitle: 'Hammer Warrior + Executioner + Fire Siege',
    affectedLabel: 'All living Hammer Warriors, Executioners & Fire Siege',
    guideDescription:
      'Heavy armor-breakers and blazing siege artillery crush fortified walls and armored enemy columns.',
    accentColor: '#f97316',
    qualifyingTroops: ['hammer_warrior', 'executioner', 'fire_siege'],
    tiers: [
      {
        tier: 1,
        label: '1 Hammer Warrior + 1 Executioner',
        requirements: [
          { troopId: 'hammer_warrior', count: 1 },
          { troopId: 'executioner', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Cleave',
        guideDetail: '+4% attack damage and +3% cleave damage for Hammer Warriors, Executioners, and Fire Siege.',
      },
      {
        tier: 2,
        label: '1 Hammer Warrior + 1 Executioner + 1 Fire Siege',
        requirements: [
          { troopId: 'hammer_warrior', count: 1 },
          { troopId: 'executioner', count: 1 },
          { troopId: 'fire_siege', count: 1 },
        ],
        bonusSummary: '+6% Dmg, +6% Cleave',
        guideDetail: '+6% attack damage and +6% cleave damage for Hammer Warriors, Executioners, and Fire Siege.',
      },
      {
        tier: 3,
        label: '2 Hammer Warriors + 1 Executioner + 1 Fire Siege',
        requirements: [
          { troopId: 'hammer_warrior', count: 2 },
          { troopId: 'executioner', count: 1 },
          { troopId: 'fire_siege', count: 1 },
        ],
        bonusSummary: '+9% Dmg, +9% Cleave',
        guideDetail: '+9% attack damage and +9% cleave damage for Hammer Warriors, Executioners, and Fire Siege.',
      },
    ],
  },
  {
    id: 'champions_oath',
    kind: 'page3',
    requirementMode: 'exact',
    name: "Champion's Oath",
    subtitle: 'Kingmaker + Paladin + Hammer Warrior',
    affectedLabel: 'All living Kingmakers, Paladins & Hammer Warriors',
    guideDescription:
      'Sworn champions bolster the line with stalwart endurance and disciplined damage mitigation.',
    accentColor: '#fde047',
    qualifyingTroops: ['kingmaker', 'paladin', 'hammer_warrior'],
    tiers: [
      {
        tier: 1,
        label: '1 Kingmaker + 1 Paladin',
        requirements: [
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+4% Max HP, -3% Dmg Taken',
        guideDetail: '+4% Max HP and 3% incoming damage reduction for Kingmakers, Paladins, and Hammer Warriors.',
      },
      {
        tier: 2,
        label: '1 Kingmaker + 1 Paladin + 1 Hammer Warrior',
        requirements: [
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'paladin', count: 1 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+6% Max HP, -5% Dmg Taken',
        guideDetail: '+6% Max HP and 5% incoming damage reduction for Kingmakers, Paladins, and Hammer Warriors.',
      },
      {
        tier: 3,
        label: '1 Kingmaker + 2 Paladins + 1 Hammer Warrior',
        requirements: [
          { troopId: 'kingmaker', count: 1 },
          { troopId: 'paladin', count: 2 },
          { troopId: 'hammer_warrior', count: 1 },
        ],
        bonusSummary: '+9% Max HP, -7% Dmg Taken',
        guideDetail: '+9% Max HP and 7% incoming damage reduction for Kingmakers, Paladins, and Hammer Warriors.',
      },
    ],
  },
  {
    id: 'relentless_titans',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Relentless Titans',
    subtitle: 'Hammer Warrior + Kingmaker',
    affectedLabel: 'All living Hammer Warriors & Kingmakers',
    guideDescription:
      'Imposing bruisers plant their boots and march steadily through shockwaves and heavy enemy pressure.',
    accentColor: '#d97706',
    qualifyingTroops: ['hammer_warrior', 'kingmaker'],
    tiers: [
      {
        tier: 1,
        label: '1 Hammer Warrior + 1 Kingmaker',
        requirements: [
          { troopId: 'hammer_warrior', count: 1 },
          { troopId: 'kingmaker', count: 1 },
        ],
        bonusSummary: '+3% Max HP, +4% KB Resist',
        guideDetail: '+3% Max HP and +4% knockback resistance for Hammer Warriors and Kingmakers.',
      },
      {
        tier: 2,
        label: '2 Hammer Warriors + 1 Kingmaker',
        requirements: [
          { troopId: 'hammer_warrior', count: 2 },
          { troopId: 'kingmaker', count: 1 },
        ],
        bonusSummary: '+6% Max HP, +6% KB Resist',
        guideDetail: '+6% Max HP and +6% knockback resistance for Hammer Warriors and Kingmakers.',
      },
      {
        tier: 3,
        label: '2 Hammer Warriors + 2 Kingmakers',
        requirements: [
          { troopId: 'hammer_warrior', count: 2 },
          { troopId: 'kingmaker', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +9% KB Resist',
        guideDetail: '+9% Max HP and +9% knockback resistance for Hammer Warriors and Kingmakers.',
      },
    ],
  },
  {
    id: 'sacred_bastion',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Sacred Bastion',
    subtitle: 'Paladin + Holy Tank',
    affectedLabel: 'All living Paladins & Holy Tanks',
    guideDescription:
      'Blessed bulwarks lock tower shields side by side, steadily reducing incoming blows and expanding health.',
    accentColor: '#38bdf8',
    qualifyingTroops: ['paladin', 'holy_tank'],
    tiers: [
      {
        tier: 1,
        label: '1 Paladin + 1 Holy Tank',
        requirements: [
          { troopId: 'paladin', count: 1 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '-3% Dmg Taken, +3% Max HP',
        guideDetail: '3% incoming damage reduction and +3% Max HP for Paladins and Holy Tanks.',
      },
      {
        tier: 2,
        label: '2 Paladins + 1 Holy Tank',
        requirements: [
          { troopId: 'paladin', count: 2 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '-6% Dmg Taken, +6% Max HP',
        guideDetail: '6% incoming damage reduction and +6% Max HP for Paladins and Holy Tanks.',
      },
      {
        tier: 3,
        label: '2 Paladins + 2 Holy Tanks',
        requirements: [
          { troopId: 'paladin', count: 2 },
          { troopId: 'holy_tank', count: 2 },
        ],
        bonusSummary: '-8% Dmg Taken, +8% Max HP',
        guideDetail: '8% incoming damage reduction and +8% Max HP for Paladins and Holy Tanks.',
      },
    ],
  },
  {
    id: 'colossus_pact',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Colossus Pact',
    subtitle: 'Stone Golem + Holy Tank',
    affectedLabel: 'All living Stone Golems & Holy Tanks',
    guideDescription:
      'Living granite and sanctified plate unite into an immovable vanguard wall with reinforced armor.',
    accentColor: '#94a3b8',
    qualifyingTroops: ['stone_golem', 'holy_tank'],
    tiers: [
      {
        tier: 1,
        label: '1 Stone Golem + 1 Holy Tank',
        requirements: [
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '+4% Max HP, +2% Armor',
        guideDetail: '+4% Max HP and +2% armor for Stone Golems and Holy Tanks.',
      },
      {
        tier: 2,
        label: '2 Stone Golems + 1 Holy Tank',
        requirements: [
          { troopId: 'stone_golem', count: 2 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '+7% Max HP, +4% Armor',
        guideDetail: '+7% Max HP and +4% armor for Stone Golems and Holy Tanks.',
      },
      {
        tier: 3,
        label: '2 Stone Golems + 2 Holy Tanks',
        requirements: [
          { troopId: 'stone_golem', count: 2 },
          { troopId: 'holy_tank', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +6% Armor',
        guideDetail: '+9% Max HP and +6% armor for Stone Golems and Holy Tanks.',
      },
    ],
  },
  {
    id: 'unbreakable_guardians',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Unbreakable Guardians',
    subtitle: 'Stone Golem + Holy Tank + Paladin',
    affectedLabel: 'All living Stone Golems, Holy Tanks & Paladins',
    guideDescription:
      'Bastion defenders layer stone plating and sacred wards to shrug off armor piercing and knockback.',
    accentColor: '#cbd5e1',
    qualifyingTroops: ['stone_golem', 'holy_tank', 'paladin'],
    tiers: [
      {
        tier: 1,
        label: '1 Stone Golem + 1 Holy Tank',
        requirements: [
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '+2% Armor, +4% KB Resist',
        guideDetail: '+2% armor and +4% knockback resistance for Stone Golems, Holy Tanks, and Paladins.',
      },
      {
        tier: 2,
        label: '1 Stone Golem + 1 Holy Tank + 1 Paladin',
        requirements: [
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'holy_tank', count: 1 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+4% Armor, +6% KB Resist',
        guideDetail: '+4% armor and +6% knockback resistance for Stone Golems, Holy Tanks, and Paladins.',
      },
      {
        tier: 3,
        label: '1 Stone Golem + 2 Holy Tanks + 1 Paladin',
        requirements: [
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'holy_tank', count: 2 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+6% Armor, +9% KB Resist',
        guideDetail: '+6% armor and +9% knockback resistance for Stone Golems, Holy Tanks, and Paladins.',
      },
    ],
  },
  {
    id: 'fortress_keepers',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Fortress Keepers',
    subtitle: 'Holy Tank + Stone Golem + Fire Siege',
    affectedLabel: 'All living Holy Tanks, Stone Golems & Fire Siege',
    guideDescription:
      'Colossal defenders screen blazing artillery platforms so the entire citadel battery endures prolonged sieges.',
    accentColor: '#fb923c',
    qualifyingTroops: ['holy_tank', 'stone_golem', 'fire_siege'],
    tiers: [
      {
        tier: 1,
        label: '1 Holy Tank + 1 Stone Golem',
        requirements: [
          { troopId: 'holy_tank', count: 1 },
          { troopId: 'stone_golem', count: 1 },
        ],
        bonusSummary: '+3% Max HP, -3% Dmg Taken',
        guideDetail: '+3% Max HP and 3% incoming damage reduction for Holy Tanks, Stone Golems, and Fire Siege.',
      },
      {
        tier: 2,
        label: '1 Holy Tank + 1 Stone Golem + 1 Fire Siege',
        requirements: [
          { troopId: 'holy_tank', count: 1 },
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'fire_siege', count: 1 },
        ],
        bonusSummary: '+6% Max HP, -5% Dmg Taken',
        guideDetail: '+6% Max HP and 5% incoming damage reduction for Holy Tanks, Stone Golems, and Fire Siege.',
      },
      {
        tier: 3,
        label: '2 Holy Tanks + 1 Stone Golem + 1 Fire Siege',
        requirements: [
          { troopId: 'holy_tank', count: 2 },
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'fire_siege', count: 1 },
        ],
        bonusSummary: '+8% Max HP, -8% Dmg Taken',
        guideDetail: '+8% Max HP and 8% incoming damage reduction for Holy Tanks, Stone Golems, and Fire Siege.',
      },
    ],
  },
  {
    id: 'divine_protection',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Divine Protection',
    subtitle: 'Paladin + Holy Tank + Holy Staff',
    affectedLabel: 'All living Paladins, Holy Tanks & Holy Staffs',
    guideDescription:
      'Sanctified wardens and Holy Staff healers reinforce protective lines with steady damage mitigation and bonus health.',
    mechanicNote:
      'Uses existing Damage Reduction and Max HP modifiers since no separate shield-strength synergy modifier exists.',
    accentColor: '#7dd3fc',
    qualifyingTroops: ['paladin', 'holy_tank', 'holy_staff'],
    tiers: [
      {
        tier: 1,
        label: '1 Paladin + 1 Holy Tank',
        requirements: [
          { troopId: 'paladin', count: 1 },
          { troopId: 'holy_tank', count: 1 },
        ],
        bonusSummary: '-3% Dmg Taken, +3% Max HP',
        guideDetail: '3% incoming damage reduction and +3% Max HP for Paladins, Holy Tanks, and Holy Staffs.',
      },
      {
        tier: 2,
        label: '1 Paladin + 1 Holy Tank + 1 Holy Staff',
        requirements: [
          { troopId: 'paladin', count: 1 },
          { troopId: 'holy_tank', count: 1 },
          { troopId: 'holy_staff', count: 1 },
        ],
        bonusSummary: '-5% Dmg Taken, +5% Max HP',
        guideDetail: '5% incoming damage reduction and +5% Max HP for Paladins, Holy Tanks, and Holy Staffs.',
      },
      {
        tier: 3,
        label: '2 Paladins + 1 Holy Tank + 1 Holy Staff',
        requirements: [
          { troopId: 'paladin', count: 2 },
          { troopId: 'holy_tank', count: 1 },
          { troopId: 'holy_staff', count: 1 },
        ],
        bonusSummary: '-8% Dmg Taken, +8% Max HP',
        guideDetail: '8% incoming damage reduction and +8% Max HP for Paladins, Holy Tanks, and Holy Staffs.',
      },
    ],
  },
  {
    id: 'stonebound_defense',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Stonebound Defense',
    subtitle: 'Stone Golem + Paladin',
    affectedLabel: 'All living Stone Golems & Paladins',
    guideDescription:
      'Runic stone and sacred steel reinforce one another for formidable front-line durability and armor.',
    accentColor: '#64748b',
    qualifyingTroops: ['stone_golem', 'paladin'],
    tiers: [
      {
        tier: 1,
        label: '1 Stone Golem + 1 Paladin',
        requirements: [
          { troopId: 'stone_golem', count: 1 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+4% Max HP, +2% Armor',
        guideDetail: '+4% Max HP and +2% armor for Stone Golems and Paladins.',
      },
      {
        tier: 2,
        label: '2 Stone Golems + 1 Paladin',
        requirements: [
          { troopId: 'stone_golem', count: 2 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+6% Max HP, +4% Armor',
        guideDetail: '+6% Max HP and +4% armor for Stone Golems and Paladins.',
      },
      {
        tier: 3,
        label: '2 Stone Golems + 2 Paladins',
        requirements: [
          { troopId: 'stone_golem', count: 2 },
          { troopId: 'paladin', count: 2 },
        ],
        bonusSummary: '+9% Max HP, +5% Armor',
        guideDetail: '+9% Max HP and +5% armor for Stone Golems and Paladins.',
      },
    ],
  },
  {
    id: 'royal_marksmen',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Royal Marksmen',
    subtitle: 'Albion Crossbow + Whispering Bow',
    affectedLabel: 'All living Albion Crossbows & Whispering Bows',
    guideDescription:
      'Elite sharpshooters synchronize high-caliber bolts and enchanted arrows for heavier, quicker volleys.',
    accentColor: '#34d399',
    qualifyingTroops: ['albion_crossbow', 'whispering_bow'],
    tiers: [
      {
        tier: 1,
        label: '1 Albion Crossbow + 1 Whispering Bow',
        requirements: [
          { troopId: 'albion_crossbow', count: 1 },
          { troopId: 'whispering_bow', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Atk Spd',
        guideDetail: '+4% ranged damage and +3% attack speed for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 2,
        label: '2 Albion Crossbows + 1 Whispering Bow',
        requirements: [
          { troopId: 'albion_crossbow', count: 2 },
          { troopId: 'whispering_bow', count: 1 },
        ],
        bonusSummary: '+7% Dmg, +5% Atk Spd',
        guideDetail: '+7% ranged damage and +5% attack speed for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 3,
        label: '2 Albion Crossbows + 2 Whispering Bows',
        requirements: [
          { troopId: 'albion_crossbow', count: 2 },
          { troopId: 'whispering_bow', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +8% Atk Spd',
        guideDetail: '+9% ranged damage and +8% attack speed for Albion Crossbows and Whispering Bows.',
      },
    ],
  },
  {
    id: 'piercing_dominion',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Piercing Dominion',
    subtitle: 'Albion Crossbow + Whispering Bow',
    affectedLabel: 'All living Albion Crossbows & Whispering Bows',
    guideDescription:
      'Long-sightline artillery tuning extends maximum firing reach while reinforcing bolt and arrow penetration.',
    accentColor: '#10b981',
    qualifyingTroops: ['albion_crossbow', 'whispering_bow'],
    tiers: [
      {
        tier: 1,
        label: '1 Albion Crossbow + 1 Whispering Bow',
        requirements: [
          { troopId: 'albion_crossbow', count: 1 },
          { troopId: 'whispering_bow', count: 1 },
        ],
        bonusSummary: '+3% Range, +3% Dmg',
        guideDetail: '+3% attack range and +3% attack damage for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 2,
        label: '1 Albion Crossbow + 2 Whispering Bows',
        requirements: [
          { troopId: 'albion_crossbow', count: 1 },
          { troopId: 'whispering_bow', count: 2 },
        ],
        bonusSummary: '+6% Range, +5% Dmg',
        guideDetail: '+6% attack range and +5% attack damage for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 3,
        label: '2 Albion Crossbows + 3 Whispering Bows',
        requirements: [
          { troopId: 'albion_crossbow', count: 2 },
          { troopId: 'whispering_bow', count: 3 },
        ],
        bonusSummary: '+8% Range, +8% Dmg',
        guideDetail: '+8% attack range and +8% attack damage for Albion Crossbows and Whispering Bows.',
      },
    ],
  },
  {
    id: 'deadeye_formation',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Deadeye Formation',
    subtitle: 'Albion Crossbow + Whispering Bow',
    affectedLabel: 'All living Albion Crossbows & Whispering Bows',
    guideDescription:
      'Disciplined cadence keeps elite bows and heavy crossbows firing rapidly without sacrificing precision.',
    accentColor: '#059669',
    qualifyingTroops: ['albion_crossbow', 'whispering_bow'],
    tiers: [
      {
        tier: 1,
        label: '1 Albion Crossbow + 1 Whispering Bow',
        requirements: [
          { troopId: 'albion_crossbow', count: 1 },
          { troopId: 'whispering_bow', count: 1 },
        ],
        bonusSummary: '+4% Atk Spd, +3% Dmg',
        guideDetail: '+4% attack speed and +3% attack damage for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 2,
        label: '2 Albion Crossbows + 2 Whispering Bows',
        requirements: [
          { troopId: 'albion_crossbow', count: 2 },
          { troopId: 'whispering_bow', count: 2 },
        ],
        bonusSummary: '+7% Atk Spd, +5% Dmg',
        guideDetail: '+7% attack speed and +5% attack damage for Albion Crossbows and Whispering Bows.',
      },
      {
        tier: 3,
        label: '3 Albion Crossbows + 2 Whispering Bows',
        requirements: [
          { troopId: 'albion_crossbow', count: 3 },
          { troopId: 'whispering_bow', count: 2 },
        ],
        bonusSummary: '+9% Atk Spd, +7% Dmg',
        guideDetail: '+9% attack speed and +7% attack damage for Albion Crossbows and Whispering Bows.',
      },
    ],
  },
  {
    id: 'gravebound_legion',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Gravebound Legion',
    subtitle: 'Necromancer + Ice Mage',
    affectedLabel: 'All living Necromancers & Ice Mages',
    guideDescription:
      'Hoarfrost and shadow magic weave together, amplifying arcane impact and widening spell splash zones.',
    accentColor: '#818cf8',
    qualifyingTroops: ['necromancer', 'ice_mage'],
    tiers: [
      {
        tier: 1,
        label: '1 Necromancer + 1 Ice Mage',
        requirements: [
          { troopId: 'necromancer', count: 1 },
          { troopId: 'ice_mage', count: 1 },
        ],
        bonusSummary: '+4% Magic Dmg, +3% Splash',
        guideDetail: '+4% magic damage and +3% splash radius for Necromancers and Ice Mages.',
      },
      {
        tier: 2,
        label: '2 Necromancers + 1 Ice Mage',
        requirements: [
          { troopId: 'necromancer', count: 2 },
          { troopId: 'ice_mage', count: 1 },
        ],
        bonusSummary: '+7% Magic Dmg, +5% Splash',
        guideDetail: '+7% magic damage and +5% splash radius for Necromancers and Ice Mages.',
      },
      {
        tier: 3,
        label: '2 Necromancers + 2 Ice Mages',
        requirements: [
          { troopId: 'necromancer', count: 2 },
          { troopId: 'ice_mage', count: 2 },
        ],
        bonusSummary: '+9% Magic Dmg, +8% Splash',
        guideDetail: '+9% magic damage and +8% splash radius for Necromancers and Ice Mages.',
      },
    ],
  },
  {
    id: 'dark_ascension',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Dark Ascension',
    subtitle: 'Necromancer + Executioner',
    affectedLabel: 'All living Necromancers & Executioners',
    guideDescription:
      'Dread hexes empower grim executioners with higher damage output and unnatural resilience.',
    accentColor: '#a855f7',
    qualifyingTroops: ['necromancer', 'executioner'],
    tiers: [
      {
        tier: 1,
        label: '1 Necromancer + 1 Executioner',
        requirements: [
          { troopId: 'necromancer', count: 1 },
          { troopId: 'executioner', count: 1 },
        ],
        bonusSummary: '+4% Dmg, +3% Max HP',
        guideDetail: '+4% attack damage and +3% Max HP for Necromancers and Executioners.',
      },
      {
        tier: 2,
        label: '1 Necromancer + 2 Executioners',
        requirements: [
          { troopId: 'necromancer', count: 1 },
          { troopId: 'executioner', count: 2 },
        ],
        bonusSummary: '+6% Dmg, +6% Max HP',
        guideDetail: '+6% attack damage and +6% Max HP for Necromancers and Executioners.',
      },
      {
        tier: 3,
        label: '2 Necromancers + 2 Executioners',
        requirements: [
          { troopId: 'necromancer', count: 2 },
          { troopId: 'executioner', count: 2 },
        ],
        bonusSummary: '+9% Dmg, +8% Max HP',
        guideDetail: '+9% attack damage and +8% Max HP for Necromancers and Executioners.',
      },
    ],
  },
  {
    id: 'arcane_cataclysm',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Arcane Cataclysm',
    subtitle: 'Ice Mage + Necromancer',
    affectedLabel: 'All living Ice Mages & Necromancers',
    guideDescription:
      'An intensified Page 3 spellcraft pact focused on massive area blasts and peak magical potency.',
    accentColor: '#c084fc',
    qualifyingTroops: ['ice_mage', 'necromancer'],
    tiers: [
      {
        tier: 1,
        label: '1 Ice Mage + 1 Necromancer',
        requirements: [
          { troopId: 'ice_mage', count: 1 },
          { troopId: 'necromancer', count: 1 },
        ],
        bonusSummary: '+4% Magic Dmg, +4% Splash',
        guideDetail: '+4% magic damage and +4% splash radius for Ice Mages and Necromancers.',
      },
      {
        tier: 2,
        label: '2 Ice Mages + 1 Necromancer',
        requirements: [
          { troopId: 'ice_mage', count: 2 },
          { troopId: 'necromancer', count: 1 },
        ],
        bonusSummary: '+7% Magic Dmg, +6% Splash',
        guideDetail: '+7% magic damage and +6% splash radius for Ice Mages and Necromancers.',
      },
      {
        tier: 3,
        label: '2 Ice Mages + 3 Necromancers',
        requirements: [
          { troopId: 'ice_mage', count: 2 },
          { troopId: 'necromancer', count: 3 },
        ],
        bonusSummary: '+10% Magic Dmg, +8% Splash',
        guideDetail: '+10% magic damage and +8% splash radius for Ice Mages and Necromancers.',
      },
    ],
  },
  {
    id: 'divine_fellowship',
    kind: 'page3',
    requirementMode: 'exact',
    name: 'Divine Fellowship',
    subtitle: 'Holy Staff + Paladin',
    affectedLabel: 'All living Holy Staffs & Paladins',
    guideDescription:
      'Radiant mending and sworn shields create a self-sustaining sanctuary core on the battlefield.',
    accentColor: '#2dd4bf',
    qualifyingTroops: ['holy_staff', 'paladin'],
    tiers: [
      {
        tier: 1,
        label: '1 Holy Staff + 1 Paladin',
        requirements: [
          { troopId: 'holy_staff', count: 1 },
          { troopId: 'paladin', count: 1 },
        ],
        bonusSummary: '+4% Heal, +3% Received, -3% Dmg',
        guideDetail: '+4% healing effectiveness (Holy Staff), +3% incoming healing, and 3% damage reduction for Holy Staffs and Paladins.',
      },
      {
        tier: 2,
        label: '1 Holy Staff + 2 Paladins',
        requirements: [
          { troopId: 'holy_staff', count: 1 },
          { troopId: 'paladin', count: 2 },
        ],
        bonusSummary: '+7% Heal, +6% Received, -5% Dmg',
        guideDetail: '+7% healing effectiveness (Holy Staff), +6% incoming healing, and 5% damage reduction for Holy Staffs and Paladins.',
      },
      {
        tier: 3,
        label: '2 Holy Staffs + 2 Paladins',
        requirements: [
          { troopId: 'holy_staff', count: 2 },
          { troopId: 'paladin', count: 2 },
        ],
        bonusSummary: '+9% Heal, +9% Received, -7% Dmg',
        guideDetail: '+9% healing effectiveness (Holy Staff), +9% incoming healing, and 7% damage reduction for Holy Staffs and Paladins.',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Combined Registry & Guide Reference Copy                                   */
/* -------------------------------------------------------------------------- */

export const ALL_SYNERGY_DEFINITIONS: SynergyDefinition[] = [
  ...BASIC_SYNERGY_DEFINITIONS,
  ...ECONOMIC_SYNERGY_DEFINITIONS,
  ...UTILITY_SYNERGY_DEFINITIONS,
  ...SPECIAL_SYNERGY_DEFINITIONS,
  ...PAGE1_SYNERGY_DEFINITIONS,
  ...PAGE2_SYNERGY_DEFINITIONS,
  ...PAGE3_SYNERGY_DEFINITIONS,
];

export const SYNERGY_BY_ID: Record<SynergyId, SynergyDefinition> = ALL_SYNERGY_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<SynergyId, SynergyDefinition>
);

export const SYNERGY_GUIDE_INTRO =
  `Synergies reward purposeful army composition across ${ALL_SYNERGY_DEFINITIONS.length} total traits in seven categories: Basic Troop (${BASIC_SYNERGY_DEFINITIONS.length}), Economic (${ECONOMIC_SYNERGY_DEFINITIONS.length}), Army Utility (${UTILITY_SYNERGY_DEFINITIONS.length}), Special Combination (${SPECIAL_SYNERGY_DEFINITIONS.length}), Page 1 Core (${PAGE1_SYNERGY_DEFINITIONS.length}), Page 2 Specialized (${PAGE2_SYNERGY_DEFINITIONS.length}), and Page 3 Elite (${PAGE3_SYNERGY_DEFINITIONS.length}).`;

export const SYNERGY_GUIDE_RULES: readonly string[] = [
  'Only living, deployed friendly troops currently on the battlefield count toward synergy requirements.',
  'Structure-based synergies (Defensive Works) count only constructed, living Archer Turrets on the battlefield — placement previews and destroyed turrets never count, and turrets are never treated as ordinary troops.',
  'Dead soldiers and undeployed troops never contribute to any synergy.',
  'The same living troop can contribute toward multiple different synergies simultaneously.',
  'No individual soldier or turret is ever counted twice within the same synergy.',
  'Higher tiers within a synergy replace lower-tier bonuses instead of stacking with them.',
  'Synergies activate, upgrade, or deactivate dynamically as troops or turrets deploy or fall.',
  'Overlapping modifiers from different synergies are clamped within balanced global caps.',
  'Economic payouts are locked per qualifying event (Level Start, Deployment, Enemy Defeat, or Level Completion) so recalculations never repeat rewards.',
];

export interface SynergyGuideExample {
  title: string;
  composition: string;
  outcome: string;
}

export const SYNERGY_GUIDE_EXAMPLES: readonly SynergyGuideExample[] = [
  {
    title: 'Multi-Category Composition',
    composition: '2 Swordsmen + 1 Spearman + 2 Archers + 2 Tanks',
    outcome:
      'Activates Infantry Tier I (+3% Max HP, +4% Knockback Resist) while building directly toward Quartermaster, Vanguard Protectors, and Formation Masters.',
  },
  {
    title: 'Tier Replacement Rule',
    composition: '3 Ranged Marksmen → 4 → 6',
    outcome:
      'Upgrading Ranged from Tier I to Tier II replaces +4% Attack Speed with +7% Attack Speed (never +11%), and Tier III grants +10% Attack Speed plus +15% Coordinated Volley.',
  },
];

export interface HowToBuildTip {
  title: string;
  summary: string;
}

export const HOW_TO_BUILD_TIPS: readonly HowToBuildTip[] = [
  {
    title: 'Anchor with Infantry & Vanguard',
    summary:
      'Opening with 2 Swordsmen + 1 Spearman unlocks Infantry Tier I early and sets up Quartermaster, Recruiters, and Vanguard Protectors.',
  },
  {
    title: 'Overlap Qualifying Troops',
    summary:
      'Archers, Mages, and Tanks overlap across Basic, Economic, Utility, and Special synergies to unlock layered bonuses efficiently.',
  },
  {
    title: 'Track Economic Triggers',
    summary:
      'Use Spoils of War for Energy during fights, Provisioners/Recruiters for cheaper deployments, and Quartermaster or Royal Treasury for post-victory bonuses.',
  },
  {
    title: 'Protect Key Enablers',
    summary:
      'If key Healers, Mages, or Siege Carts fall, synergies recalculate downward immediately. Screen them with Bodyguards and Formation Masters.',
  },
  {
    title: 'Counter Stage Threats',
    summary:
      'Pair Monster Slayers for bosses, Death from the Flanks for enemy casters, and Engineers or Siege Escort to break fortified keeps.',
  },
  {
    title: 'Keep Tactical Fundamentals',
    summary:
      'Synergies reward smart compositions, while troop counters, positioning, legacy mastery, and class ranks decide tough battles.',
  },
];
