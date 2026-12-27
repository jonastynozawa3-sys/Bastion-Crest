import { ConstructionStructureId, TroopId } from '../types';

export type BasicSynergyId =
  | 'infantry'
  | 'ranged'
  | 'cavalry'
  | 'assassin'
  | 'arcane'
  | 'support'
  | 'heavy'
  | 'siege';

export type EconomicSynergyId =
  | 'quartermaster'
  | 'treasure_hunters'
  | 'trade_network'
  | 'recruiters'
  | 'spoils_of_war'
  | 'provisioners'
  | 'royal_treasury';

export type UtilitySynergyId =
  | 'commanders'
  | 'scouts'
  | 'field_medics'
  | 'formation_masters'
  | 'war_drummers'
  | 'rallying_banner'
  | 'engineers'
  | 'bodyguards'
  | 'survivors'
  | 'logistics_corps';

export type SpecialSynergyId =
  | 'vanguard_protectors'
  | 'arcane_guardians'
  | 'combined_arms'
  | 'sacred_vanguard'
  | 'death_from_the_flanks'
  | 'arcane_barrage'
  | 'siege_escort'
  | 'monster_slayers'
  | 'ancient_covenant'
  | 'royal_formation'
  | 'heavy_blades'
  | 'defensive_works';

export type Page2SynergyId =
  | 'bloodrage_legion'
  | 'twinblade_ambush'
  | 'savage_execution'
  | 'iron_fist_brotherhood'
  | 'crimson_blades'
  | 'ruthless_hunters'
  | 'whirling_blades'
  | 'battlefield_butchers'
  | 'polearm_phalanx'
  | 'spearhead_formation'
  | 'ironwall_formation'
  | 'piercing_vanguard'
  | 'unbroken_frontline'
  | 'steel_rain'
  | 'frozen_barrage'
  | 'winter_hunters'
  | 'piercing_bolts'
  | 'frostfire_alliance'
  | 'tempest_grove'
  | 'elemental_overload';

export type Page3SynergyId =
  | 'executioners_court'
  | 'royal_bloodline'
  | 'crimson_judgment'
  | 'kings_wrath'
  | 'ironbreakers'
  | 'champions_oath'
  | 'relentless_titans'
  | 'sacred_bastion'
  | 'colossus_pact'
  | 'unbreakable_guardians'
  | 'fortress_keepers'
  | 'divine_protection'
  | 'stonebound_defense'
  | 'royal_marksmen'
  | 'piercing_dominion'
  | 'deadeye_formation'
  | 'gravebound_legion'
  | 'dark_ascension'
  | 'arcane_cataclysm'
  | 'divine_fellowship';

export type Page1SynergyId =
  | 'page1_ironwall_formation'
  | 'page1_deadeye_brotherhood'
  | 'page1_breakthrough_legion'
  | 'page1_colossal_guardians'
  | 'page1_siege_convoy'
  | 'page1_battlefield_restoration'
  | 'page1_arcane_war_council'
  | 'page1_unbreakable_vanguard'
  | 'page1_shield_wall_formation'
  | 'page1_steel_brotherhood'
  | 'page1_spearhead_formation'
  | 'page1_last_stand_legion'
  | 'page1_iron_cavalry'
  | 'page1_eagle_eye_formation'
  | 'page1_piercing_volley'
  | 'page1_shadow_marksmen'
  | 'page1_arcane_marksmen'
  | 'page1_covering_fire'
  | 'page1_fortress_breakers'
  | 'page1_colossus_march'
  | 'page1_siege_engineers'
  | 'page1_crushing_advance'
  | 'page1_war_machine_escort'
  | 'page1_divine_guardians'
  | 'page1_sacred_protection'
  | 'page1_mystic_fellowship'
  | 'page1_united_front'
  | 'page1_balanced_kingdom'
  | 'page1_swift_execution'
  | 'page1_arcane_fortress'
  | 'page1_conquerors_army'
  | 'page1_titan_assault'
  | 'page1_kings_dominion'
  | 'page1_eternal_kingdom';

export type SynergyId =
  | BasicSynergyId
  | EconomicSynergyId
  | UtilitySynergyId
  | SpecialSynergyId
  | Page1SynergyId
  | Page2SynergyId
  | Page3SynergyId;

export type SynergyCategory =
  | 'basic'
  | 'economic'
  | 'utility'
  | 'special'
  | 'page1'
  | 'page2'
  | 'page3';
export type SynergyKind = SynergyCategory;

export type SynergyRequirementMode = 'pool' | 'exact';

export interface SynergyRequirement {
  troopId: TroopId;
  count: number;
}

export interface StructureRequirement {
  structureId: ConstructionStructureId;
  count: number;
}

export interface SynergyTierDefinition {
  tier: 1 | 2 | 3;
  label: string;
  /** For 'pool' mode: total living count needed across qualifyingTroops. */
  poolThreshold?: number;
  /** For 'exact' mode: per-troop required counts (each troopId listed at most once). */
  requirements: SynergyRequirement[];
  /** Optional structure requirements (each structureId listed at most once). */
  structureRequirements?: StructureRequirement[];
  bonusSummary: string;
  guideDetail: string;
}

export interface SynergyDefinition {
  id: SynergyId;
  kind: SynergyCategory;
  requirementMode: SynergyRequirementMode;
  usesStructures?: boolean;
  name: string;
  subtitle: string;
  affectedLabel: string;
  guideDescription: string;
  mechanicNote?: string;
  accentColor: string;
  qualifyingTroops: TroopId[];
  qualifyingStructures?: ConstructionStructureId[];
  tiers: [SynergyTierDefinition, SynergyTierDefinition, SynergyTierDefinition];
}

export interface UnitSynergyModifiers {
  maxHpBonusPct: number;
  armorBonus: number;
  knockbackResistBonus: number;
  attackSpeedPct: number;
  attackRangePct: number;
  moveSpeedPct: number;
  splashRadiusPct: number;
  chargeDamageBonusPct: number;
  structureDamageBonusPct: number;
  abilityCooldownReductionPct: number;
  damageBonusPct: number;
  magicDamageBonusPct: number;
  specialAttackBonusPct: number;
  cleaveDamageBonusPct: number;
  damageVsRangedPct: number;
  damageVsSupportPct: number;
  damageVsLargeEliteBossPct: number;
  combinedArmsDamageBonusPct: number;
  damageReductionPct: number;
  vanguardDamageReductionPct: number;
  formationDamageReductionPct: number;
  bodyguardDamageReductionPct: number;
  lowHpDamageReductionPct: number;
  lowHpArmorBonus: number;
  healEffectivenessPct: number;
  incomingHealBonusPct: number;
}

export interface TurretSynergyModifiers {
  attackSpeedPct: number;
  attackRangePct: number;
  damageBonusPct: number;
}

export interface ArmySynergyModifiers {
  energyRegenBonus: number;
  maxEnergyBonus: number;
  cooldownReductionPct: number;
  abilityCooldownReductionPct: number;
  troopEnergyCostDiscount: Partial<Record<TroopId, number>>;
  cleanseWeakenLevel: 0 | 1 | 2;
  rallyBannerInterval: number;
  rallyBannerDuration: number;
  rallyBannerMoveSpeedPct: number;
  rallyBannerAttackSpeedPct: number;
  /** Economic timing hooks */
  quartermasterIronBonus: number;
  treasureHuntersArcaneBonus: number;
  tradeNetworkTier: 0 | 1 | 2 | 3;
  tradeNetworkConvoySurgeCumulative: number;
  spoilsEnergyPerEnemy: number;
  spoilsEnergyBattleCap: number;
  royalTreasuryTier: 0 | 1 | 2 | 3;
  royalTreasuryBonusIron: number;
}

export interface SynergyEconomyLedger {
  /** Cumulative one-time Trade Network convoy energy surge already granted in this battle. */
  paidTradeNetworkEnergyTotal: number;
  /** Highest Quartermaster victory iron unlocked once per battle. */
  highestQuartermasterIron: number;
  /** Highest Treasure Hunters victory arcane unlocked once per battle. */
  highestTreasureArcane: number;
  /** Highest Trade Network tier earned this battle (grants starting energy on next Level Start). */
  highestTradeNetworkTier: 0 | 1 | 2 | 3;
  /** Total Command Energy salvaged from defeated enemies via Spoils of War (strictly capped). */
  spoilsEnergyEarned: number;
  /** Persistent battle timer for Rallying Banner periodic pulses. */
  rallyBannerTimer: number;
}

export type SynergyStatusState = 'unstarted' | 'progressing' | 'active' | 'max';

export interface EvaluatedSynergyItem {
  id: SynergyId;
  kind: SynergyCategory;
  requirementMode: SynergyRequirementMode;
  usesStructures?: boolean;
  name: string;
  subtitle: string;
  affectedLabel: string;
  guideDescription: string;
  mechanicNote?: string;
  accentColor: string;
  qualifyingTroops: TroopId[];
  qualifyingStructures?: ConstructionStructureId[];
  activeTier: 0 | 1 | 2 | 3;
  maxTier: 3;
  isActive: boolean;
  isMaxTier: boolean;
  statusState: SynergyStatusState;
  currentPoolCount: number;
  nextThresholdCount: number | null;
  currentSummary: string;
  nextSummary: string | null;
  neededSummary: string;
  progressDescription: string;
  progressText: string;
  progressRatio: number;
  troopProgress: {
    troopId: TroopId;
    name: string;
    current: number;
    target: number;
  }[];
  structureProgress: {
    structureId: ConstructionStructureId;
    name: string;
    current: number;
    target: number;
  }[];
  tiers: SynergyTierDefinition[];
}

export interface SynergyEvaluationResult {
  troopCounts: Record<TroopId, number>;
  structureCounts: Record<ConstructionStructureId, number>;
  items: EvaluatedSynergyItem[];
  activeTiers: Record<SynergyId, 0 | 1 | 2 | 3>;
  activeCount: number;
  unitModifiersByTroop: Record<TroopId, UnitSynergyModifiers>;
  turretModifiersByStructure: Record<ConstructionStructureId, TurretSynergyModifiers>;
  armyModifiers: ArmySynergyModifiers;
}
