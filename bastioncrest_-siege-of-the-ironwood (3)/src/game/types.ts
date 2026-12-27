import type {
  ArmySynergyModifiers,
  EvaluatedSynergyItem,
  SynergyEconomyLedger,
  SynergyId,
  TurretSynergyModifiers,
  UnitSynergyModifiers,
} from './synergies';

export type Faction = 'player' | 'enemy';

export type TroopId =
  | 'swordsman'
  | 'spearman'
  | 'archer'
  | 'cavalry'
  | 'healer'
  | 'assassin'
  | 'mage'
  | 'tank'
  | 'siege_engine'
  | 'golem'
  | 'greatsword'
  | 'longbowman'
  | 'berserker'
  | 'blade_dancer'
  | 'executioner'
  | 'ice_mage'
  | 'fire_sorcerer'
  | 'stormcaller'
  | 'necromancer'
  | 'druid'
  | 'crossbowman'
  | 'frost_archer'
  | 'paladin'
  | 'halberdier'
  | 'hammer_warrior'
  | 'bear_paws'
  | 'albion_crossbow'
  | 'whispering_bow'
  | 'dagger_pair'
  | 'holy_staff'
  | 'spear_vanguard'
  | 'kingmaker'
  | 'battle_support'
  | 'stone_golem'
  | 'holy_tank'
  | 'fire_siege';

export type EnemyFactionId =
  | 'iron_legion'
  | 'wild_horde'
  | 'undead'
  | 'arcane_order';

export type EnemyUnitId =
  // Iron Legion
  | 'iron_soldier'
  | 'shieldbearer'
  | 'iron_brute'
  | 'war_machine'
  | 'iron_commander'
  // Wild Horde
  | 'goblin_raider'
  | 'beast_runner'
  | 'ravager'
  | 'swarm_beast'
  | 'pack_leader'
  | 'broodling'
  // Undead
  | 'skeleton_warrior'
  | 'bone_archer'
  | 'grave_knight'
  | 'necromancer'
  | 'revenant'
  // Arcane Order
  | 'arcane_apprentice'
  | 'spellguard'
  | 'rift_creature'
  | 'hex_witch'
  | 'arcane_warden'
  // Bosses & Constructs
  | 'boss_ashen_hound'
  | 'boss_iron_juggernaut'
  | 'boss_thornbound_matriarch'
  | 'boss_brood_queen'
  | 'boss_oathbreaker'
  | 'boss_grave_king'
  | 'boss_hollow_reaper'
  | 'boss_abyssal_tyrant'
  | 'boss_storm_wyrm'
  | 'boss_black_gate_sovereign'
  | 'brood_larva'
  | 'abyssal_knight'
  | 'gate_fiend'
  | 'brood_nest'
  | 'legion_bastion'
  | 'bone_obelisk'
  | 'arcane_pylon';

export type BossId =
  | 'boss_ashen_hound'
  | 'boss_iron_juggernaut'
  | 'boss_thornbound_matriarch'
  | 'boss_brood_queen'
  | 'boss_oathbreaker'
  | 'boss_grave_king'
  | 'boss_hollow_reaper'
  | 'boss_abyssal_tyrant'
  | 'boss_storm_wyrm'
  | 'boss_black_gate_sovereign';

export type TroopCategory = 'all' | 'frontline' | 'ranged' | 'magic' | 'tactical';

export type FormationRole = 'frontline' | 'midline' | 'backline' | 'special';

export type UnitTag =
  | 'melee'
  | 'ranged'
  | 'support'
  | 'cavalry'
  | 'heavy_armor'
  | 'large'
  | 'fast'
  | 'siege'
  | 'flying'
  | 'boss'
  | 'structure';

export type GamePhase =
  | 'MENU'
  | 'COUNTDOWN'
  | 'BATTLE'
  | 'PAUSED'
  | 'VICTORY'
  | 'DEFEAT';

export type DifficultyId = 'skirmish' | 'standard' | 'siege';

export type EnemyCombatRole =
  | 'basic_infantry'
  | 'ranged'
  | 'heavy'
  | 'specialist'
  | 'summoner'
  | 'structure'
  | 'boss';

export interface EnemyRankTier {
  rank: number;
  label: string;
  minLevel: number;
  maxLevel: number;
}

export type AttackBehavior =
  | 'melee'
  | 'spear_melee'
  | 'ranged_projectile'
  | 'aoe_magic'
  | 'healer_support'
  | 'cavalry_charge'
  | 'assassin_strike'
  | 'heavy_melee'
  | 'cleave_melee'
  | 'piercing_arrow'
  | 'siege_artillery'
  | 'golem_slam'
  | 'berserker_fury'
  | 'blade_dancer'
  | 'executioner_cleave'
  | 'frost_mage'
  | 'fire_mage'
  | 'storm_mage'
  | 'player_necromancer'
  | 'druid_root'
  | 'summoner'
  | 'hex_caster'
  | 'boss_ashen_hound'
  | 'boss_juggernaut'
  | 'boss_thornbound_matriarch'
  | 'boss_brood_queen'
  | 'boss_oathbreaker'
  | 'boss_grave_king'
  | 'boss_hollow_reaper'
  | 'boss_abyssal_tyrant'
  | 'boss_storm_wyrm'
  | 'boss_black_gate_sovereign'
  | 'holy_cleric'
  | 'nest_spawner';

export type AttackType = 'normal' | 'piercing' | 'magic' | 'siege';

export type ArmorType = 'light' | 'medium' | 'heavy' | 'fortified';

export interface CounterRule {
  targetTag: UnitTag | 'structure';
  multiplier: number;
}

export interface UnitDefinition {
  id: TroopId;
  name: string;
  title: string;
  role: string;
  category: Exclude<TroopCategory, 'all'>;
  counterHint: string;
  description: string;
  faction: Faction;
  energyCost: number;
  cooldown: number;
  maxHp: number;
  damage: number;
  attackSpeed: number;
  attackRange: number;
  moveSpeed: number;
  radius: number;
  behavior: AttackBehavior;
  tags: UnitTag[];
  counters: CounterRule[];
  splashRadius: number;
  knockbackForce: number;
  knockbackResistance: number;
  projectileSpeed: number;
  windupRatio: number;
  attackType: AttackType;
  armorType: ArmorType;
  armor: number;
  armorPenetration?: number;

  chargeCooldown?: number;
  chargeMultiplier?: number;
  healAmount?: number;
  evadeCooldown?: number;
  evadeChance?: number;
  minRange?: number;
  closeVulnerabilityMultiplier?: number;
  summonCooldown?: number;
  summonCount?: number;
  specialAttackChargeMax?: number;
  specialCooldown?: number;
  specialAbilityName?: string;
  buildingDamageMultiplier?: number;
}

export interface EnemyUnitDefinition {
  id: EnemyUnitId;
  enemyFaction: EnemyFactionId;
  name: string;
  role: string;
  isBoss?: boolean;
  isNest?: boolean;
  isStructure?: boolean;
  maxHp: number;
  damage: number;
  attackSpeed: number;
  attackRange: number;
  moveSpeed: number;
  radius: number;
  behavior: AttackBehavior;
  tags: UnitTag[];
  counters: CounterRule[];
  splashRadius: number;
  knockbackForce: number;
  knockbackResistance: number;
  projectileSpeed: number;
  windupRatio: number;
  attackType: AttackType;
  armorType: ArmorType;
  armor: number;
  armorPenetration?: number;
  magicResist?: number;
  revivesOnce?: boolean;
  summonId?: EnemyUnitId;
  summonCount?: number;
  summonCooldown?: number;
  teleportCooldown?: number;
  auraType?: 'damage' | 'speed' | 'armor';
  auraRadius?: number;
  weakenDuration?: number;
  isFlying?: boolean;
  larvaMatureInto?: EnemyUnitId;
  larvaMatureSeconds?: number;
}

export interface StageTheme {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainColor: string;
  hillColor: string;
  forestColor: string;
  grassTop: string;
  grassBottom: string;
  roadTop: string;
  roadMid: string;
  roadBottom: string;
  fogColor: string;
  moteColor: string;
  keepPrimary: string;
  keepDark: string;
  keepTrim: string;
  keepBanner: string;
}

export interface WaveSpawnGroup {
  enemyId: EnemyUnitId;
  count: number;
  interval: number;
  delayBeforeGroup: number;
}

export interface WaveDefinition {
  waveNumber: number;
  title: string;
  subtitle: string;
  isBossWave?: boolean;
  bossId?: BossId;
  pauseBeforeWave: number;
  groups: WaveSpawnGroup[];
}

export interface StageRewards {
  ironIngots: number;
  arcaneShards: number;
  fragments: Partial<Record<TroopId, number>>;
  firstClearBonus: {
    ironIngots: number;
    arcaneShards: number;
    relicName: string;
    relicDescription: string;
    bonusTroopFragment: { troopId: TroopId; amount: number };
  };
}

export interface InitialStructureSpawn {
  enemyId: EnemyUnitId;
  x: number;
}

export interface StageDefinition {
  id: string;
  stageNumber: number;
  name: string;
  subtitle: string;
  enemyFaction: EnemyFactionId;
  factionName: string;
  difficultyLabel: string;
  difficultyPreset: DifficultyId;
  enemyFortressHp: number;
  enemyFortressDefenseDamage?: number;
  enemyFortressDefenseCooldown?: number;
  enemyFortressDefenseRange?: number;
  initialStructures?: InitialStructureSpawn[];
  recommendedHint: string;
  theme: StageTheme;
  bossId?: BossId | null;
  enemyWaveHpMultiplier?: number;
  enemyWaveDamageMultiplier?: number;
  waves: WaveDefinition[];
  rewards: StageRewards;
}

export interface BattleRewardOutcome {
  stageId: string;
  isFirstClear: boolean;
  ironIngotsEarned: number;
  arcaneShardsEarned: number;
  fragmentsEarned: Partial<Record<TroopId, number>>;
  unlockedRelic?: string;
  synergyIronBonus?: number;
  synergyArcaneBonus?: number;
  unlockedTradeNetworkTier?: 0 | 1 | 2 | 3;
}

export type TroopRankName = 'Recruit' | 'Trained' | 'Veteran' | 'Elite' | 'Champion';

export interface BattleOutcomeSummary {
  levelNumber: number;
  stageId: string;
  levelName: string;
  isVictory: boolean;
  unlockedNextLevel: number | null;
}

export interface PlayerProgress {
  ironIngots: number;
  arcaneShards: number;
  fragments: Record<TroopId, number>;
  troopLevels: Record<TroopId, number>;
  clearedStages: string[];
  highestUnlockedLevel: number;
  completedLevels: number[];
  currentLevelNumber: number;
  unlockedRelics: string[];
  fortressLevel: number;
  pendingTradeNetworkTier?: 0 | 1 | 2 | 3;
}

export interface FortressUpgradeProfile {
  level: number;
  hpMultiplier: number;
  defenseDamageMultiplier: number;
  ballistaSpeedMultiplier: number;
  cooldownReductionMultiplier: number;
}

export interface FortressEntity {
  faction: Faction;
  name: string;
  x: number;
  width: number;
  hp: number;
  maxHp: number;
  defenseRange: number;
  defenseDamage: number;
  defenseCooldown: number;
  defenseTimer: number;
  hitFlashTimer: number;
  shakeTimer: number;
  turretAngle: number;
  destructionTimer: number;
  isDestroyed: boolean;
  wardedByBoss: boolean;
  armorType: ArmorType;
  defenseAttackType: AttackType;
  upgrade: FortressUpgradeProfile;
}

export type UnitAnimState = 'march' | 'windup' | 'attack' | 'recover' | 'dying';
export type UnitVisualAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'special'
  | 'hit'
  | 'death';

export interface UnitEntity {
  uid: number;
  defId: TroopId;
  enemyDefId?: EnemyUnitId;
  enemyFaction?: EnemyFactionId;
  isBoss?: boolean;
  bossId?: BossId;
  isNest?: boolean;
  isStructure?: boolean;
  enemyRank?: number;
  enemyRankLabel?: string;
  enemyRole?: EnemyCombatRole;
  faction: Faction;
  name: string;
  x: number;
  laneY: number;
  movementLane: 0 | 1;
  preferredLaneY: number;
  yOffset: number; // height offset for flying units (e.g. -65)
  hp: number;
  maxHp: number;
  damage: number;
  attackSpeed: number;

  // Combat tier level (1 for player units; scaled rank for enemies)
  level: number;

  // Level-1 unbuffed baseline stats + separate permanent/relic offsets for cumulative scaling
  baseMaxHp: number;
  baseDamage: number;
  baseAttackSpeed: number;
  baseHealAmount: number;
  barracksLevel: number;
  barracksHpBonusPct: number;
  barracksDamageBonusPct: number;
  relicHpBonusPct: number;
  baseMoveSpeed: number;
  baseArmor: number;
  baseAttackRange: number;
  baseSplashRadius: number;
  baseKnockbackForce: number;
  baseKnockbackResistance: number;
  baseChargeCooldown: number;
  baseChargeMultiplier: number;

  // Role-specific combat progression modifiers (derived from base stats + level milestone)
  armorPenetration: number;
  physicalResistBonus: number;
  allyCoverRadius: number;
  allyCoverReduction: number;
  critChance: number;
  critMultiplier: number;
  aoeDamageBonus: number;
  structureDamageBonus: number;
  counterBonusGain: number;
  healSplashRadius: number;
  chargeKnockbackBonus: number;

  attackRange: number;
  moveSpeed: number;
  radius: number;
  energyCost: number;
  behavior: AttackBehavior;
  tags: UnitTag[];
  counters: CounterRule[];
  splashRadius: number;
  knockbackForce: number;
  knockbackResistance: number;
  projectileSpeed: number;
  windupRatio: number;
  attackType: AttackType;
  armorType: ArmorType;
  armor: number;
  magicResist: number;

  // Player-unit specialized state
  chargeCooldown: number;
  chargeTimer: number;
  chargeDistance: number;
  isCharging: boolean;
  chargeMultiplier: number;
  healAmount: number;
  evadeCooldown: number;
  evadeChance: number;
  evadeTimer: number;
  evadeFlashTimer: number;
  minRange: number;
  closeVulnerabilityMultiplier: number;

  // Faction-unit specialized state
  revivesRemaining: number;
  summonId?: EnemyUnitId;
  summonCount: number;
  summonCooldown: number;
  summonTimer: number;
  teleportCooldown: number;
  teleportTimer: number;
  auraType?: 'damage' | 'speed' | 'armor';
  auraRadius: number;
  weakenDuration: number;
  shieldHp: number;
  maxShieldHp: number;
  shieldDurationTimer: number; // >0 for temporary synergy shields, -1 for permanent/boss shields
  shieldVisualKind?: 'teal' | 'golden';
  supportShieldCooldownTimer: number;
  sacredShieldCooldownTimer: number;

  // Dynamic buffs/debuffs & troop synergies
  weakenTimer: number;
  speedBuffTimer: number;
  damageBuffTimer: number;
  armorBuffTimer: number;
  divineFortressTimer: number;
  divineFortressArmorBonus: number;
  warCryTimer: number;
  warCryDamageBonus: number;
  synergyBonuses: UnitSynergyModifiers;
  synergyAtkSpdBuffTimer: number;
  synergyMoveSpdBuffTimer: number;
  synergyMoveSpdCooldownTimer: number;
  synergyRallyBuffTimer: number;
  synergyRallyMoveSpdPct: number;
  synergyRallyAtkSpdPct: number;
  synergySiegeEscortActive: boolean;
  coordinatedVolleyReady?: boolean;

  // Boss & special status state
  bossPhase: 1 | 2 | 3;
  bossAbilityTimer: number;
  bossAbilityIndex: number;
  bossTelegraphKind: string | null;
  bossTelegraphLabel: string | null;
  bossTelegraphTimer: number;
  bossTelegraphDuration: number;
  bossTelegraphTargetX: number;
  bossTelegraphTargetX2?: number;
  bossTelegraphRadius: number;
  bossTelegraphTargetUid?: number | null;
  lastMarkedTargetUid?: number | null;
  bossPhase2SummonDone?: boolean;
  armorLockTimer: number;
  overheatTimer: number;
  isLanded: boolean;
  flightStateTimer: number;
  bossAttackCount: number;
  rootTimer: number;
  chillTimer: number;
  chillSlowPct: number;
  frostSlowTimer: number;
  freezeTimer: number;
  stunTimer: number;
  bleedTimer: number;
  bleedDps: number;
  bleedTickAccum: number;
  bleedSourceUid: number | null;
  focusBuffTimer: number;
  burnTimer: number;
  burnDps: number;
  burnTickAccum: number;
  burnTicksRemaining?: number;
  burnSourceUid: number | null;
  specialAttackChargeCount: number;
  specialAttackChargeMax: number;
  crossbowBasicHitCount: number;
  frostArcherBasicHitCount: number;
  paladinBasicHitCount: number;
  halberdierBasicHitCount: number;
  bloodrageTimer: number;
  abilityCooldown: number;
  abilityTimer: number;
  activeAbilityKind:
    | 'ground_slam'
    | 'savage_whirlwind'
    | 'super_arrow_volley'
    | 'twin_execution'
    | 'majestic_smash'
    | 'rapid_volley'
    | 'sweeping_cleave'
    | 'earthquake_smash'
    | 'divine_fortress'
    | 'war_cry'
    | null;
  activeAbilityTimer: number;
  activeAbilityDuration: number;
  activeAbilityStep: number;
  activeAbilityTargetUid: number | null;
  activeAbilityDir: 1 | -1;
  activeAbilityAppliedUids?: number[];
  normalAttackComboCount: number;
  visualBasicAttackVariant?: 0 | 1 | 2;
  abilityAnimKind:
    | 'ground_slam'
    | 'savage_whirlwind'
    | 'piercing_bolt'
    | 'super_arrow_volley'
    | 'whispering_focus'
    | 'twin_execution'
    | 'divine_light'
    | 'divine_protection'
    | 'piercing_thrust'
    | 'majestic_smash'
    | 'rapid_volley'
    | 'absolute_zero'
    | 'sweeping_cleave'
    | 'bloodrage'
    | 'whirling_blades'
    | 'fire_burst'
    | 'chain_lightning'
    | 'root_eruption'
    | 'frost_burst'
    | 'shadow_summon'
    | 'deathblow'
    | 'earthquake_smash'
    | 'divine_fortress'
    | 'war_cry'
    | null;
  abilityAnimTimer: number;
  abilityAnimDuration: number;
  summonerUid?: number;
  summonSpriteKey?: 'skeleton_warrior';
  executionMarkTimer: number;
  executionMarkSourceUid: number | null;
  temporaryLifetime: number;
  isTemporarySummon?: boolean;
  larvaMatureTimer: number;
  larvaMatureMax?: number;
  larvaMatureInto?: EnemyUnitId;

  // Dynamic state
  animState: UnitAnimState;
  walkPhase: number;
  attackTimer: number;
  attackCycleDuration: number;
  hasFiredThisSwing: boolean;
  hitFlashTimer: number;
  knockbackVel: number;
  kiteCooldown: number;
  deathTimer: number;
  targetUid: number | null;
  targetTurretUid?: number | null;
  targetIsFortress: boolean;
  spawnGlowTimer: number;

  // Visual animation state machine (strictly decoupled from gameplay logic)
  visualAnimState?: UnitVisualAnimState;
  visualAnimPrevState?: UnitVisualAnimState;
  visualAnimTime?: number;
  visualAnimBlend?: number;
  hitReactTimer?: number;
  dustEmitTimer?: number;
  visualFacing?: 1 | -1;
  visualFacingScale?: number;
  visualFacingTargetUid?: number | null;
}

export type ConstructionStructureId = 'archer_turret';

export interface TurretArcherSlot {
  animState: 'idle' | 'windup' | 'attack';
  animTimer: number;
  animDuration: number;
  aimAngle: number;
  facing: 1 | -1;
}

export type ArcherTurretUpgradeId =
  | 'rapid_fire'
  | 'flame_arrows'
  | 'frost_arrows'
  | 'overcharge'
  | 'arrow_barrage'
  | 'eagle_eye'
  | 'reinforced_tower'
  | 'critical_arrows'
  | 'heavy_arrows';

export type TurretElementalType = 'none' | 'flame' | 'frost';

export interface PlayerTurretEntity {
  uid: number;
  id: ConstructionStructureId;
  name: string;
  faction: 'player';
  x: number;
  laneY: number;
  hp: number;
  maxHp: number;
  radius: number;
  armor: number;
  armorType: ArmorType;
  baseAttackRange: number;
  baseDamage: number;
  baseFireInterval: number;
  attackRange: number;
  damage: number;
  fireInterval: number;
  fireCooldown: number;
  nextShooterIndex: 0 | 1;
  targetUid: number | null;
  targetIsFortress: boolean;
  archers: [TurretArcherSlot, TurretArcherSlot];
  hitFlashTimer: number;
  spawnGlowTimer: number;
  destructionTimer: number;
  isDestroyed: boolean;
  upgrades: ArcherTurretUpgradeId[];
  elementalType: TurretElementalType;
  overchargeCooldown: number;
  overchargeTimer: number;
  barrageCooldown: number;
  barrageBurstFlashTimer: number;
  upgradeFlashTimer: number;
}

export type ProjectileKind =
  | 'arrow'
  | 'crossbow_bolt'
  | 'albion_pierce_bolt'
  | 'albion_energy_bomb'
  | 'whispering_arrow'
  | 'whispering_super_arrow'
  | 'frost_arrow'
  | 'piercing_arrow'
  | 'arcane_orb'
  | 'holy_bolt'
  | 'frost_bolt'
  | 'fireball'
  | 'lightning_bolt'
  | 'druid_thorn'
  | 'shadow_bolt'
  | 'siege_boulder'
  | 'fire_siege_bolt'
  | 'enemy_bolt'
  | 'enemy_bone'
  | 'enemy_hex'
  | 'enemy_mortar'
  | 'enemy_venom'
  | 'enemy_soulbolt'
  | 'enemy_lightning'
  | 'enemy_thorn'
  | 'enemy_darkbolt'
  | 'fortress_bolt';

export interface ProjectileEntity {
  id: number;
  kind: ProjectileKind;
  faction: Faction;
  attackerUid?: number;
  attackerLevel?: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  startAltY?: number;
  targetAltY?: number;
  targetUid: number | null;
  targetTurretUid?: number | null;
  targetIsFortress: boolean;
  progress: number;
  duration: number;
  arcHeight: number;
  damage: number;
  splashRadius: number;
  knockbackForce: number;
  sourceCounters: CounterRule[];
  attackType?: AttackType;
  isMagic?: boolean;
  armorPenetration?: number;
  aoeDamageBonus?: number;
  structureDamageBonus?: number;
  buildingDamageMultiplier?: number;
  appliesWeakenDuration?: number;
  spawnsPoisonPool?: boolean;
  synergyVsRangedPct?: number;
  synergyVsSupportPct?: number;
  synergyVsLargeEliteBossPct?: number;
  synergyCombinedArmsPct?: number;
  isSynergyBonus?: boolean;
  isCoordinatedVolley?: boolean;
  piercing?: boolean;
  hitUids?: number[];
  pierceHitFortress?: boolean;
  lastX?: number;
  bonusVsHeavyArmorMult?: number;
  customPierceFalloff?: number[];
  countsForCrossbowRapidVolley?: boolean;
  isRapidVolleyBolt?: boolean;
  countsForFrostArcherAbsoluteZero?: boolean;
  isAbsoluteZero?: boolean;
  absoluteZeroApplied?: boolean;
  countsForAlbionPiercingBolt?: boolean;
  countsForWhisperingVolley?: boolean;
  countsForHolyClericDivineLight?: boolean;
  isCritHit?: boolean;
  critMultiplierOverride?: number;
  isEnergyBomb?: boolean;
  bombSplashRadius?: number;
  isTurretArrow?: boolean;
  isTurretBarrage?: boolean;
  isHeavyTurretArrow?: boolean;
  isOverchargedArrow?: boolean;
  turretElement?: TurretElementalType;
  turretBurnDps?: number;
  turretBurnDuration?: number;
  turretBurnTicks?: number;
  turretSlowPct?: number;
  turretSlowDuration?: number;
  turretSourceUid?: number;
}

export interface PoisonHazard {
  id: number;
  x: number;
  y: number;
  radius: number;
  dps: number;
  age: number;
  duration: number;
  tickAccum: number;
}

export interface VisualEffect {
  id: number;
  kind:
    | 'aoe_ring'
    | 'slash_arc'
    | 'sweeping_cleave_arc'
    | 'spear_thrust'
    | 'slam_wave'
    | 'ground_shockwave'
    | 'divine_light_burst'
    | 'divine_protection_pulse'
    | 'piercing_spear_line'
    | 'twin_execute'
    | 'majestic_smash'
    | 'heal_beam'
    | 'heal_ring'
    | 'evade_puff'
    | 'charge_burst'
    | 'siege_crater'
    | 'fire_siege_blast'
    | 'earthquake_smash'
    | 'divine_fortress_pulse'
    | 'war_cry_pulse'
    | 'rift_blink'
    | 'necrotic_rise'
    | 'lightning_pillar'
    | 'chain_lightning'
    | 'whirlwind_slash'
    | 'bloodrage_burst'
    | 'frost_shatter'
    | 'absolute_zero_freeze'
    | 'burn_burst'
    | 'energy_bomb_blast'
    | 'telegraph_zone'
    | 'lane_telegraph'
    | 'tempest_beam'
    | 'reaper_sweep'
    | 'root_eruption'
    | 'execution_strike'
    | 'gravity_vortex'
    | 'gravity_burst'
    | 'black_gate_portal'
    | 'pounce_trail'
    | 'dark_cataclysm'
    | 'hit_spark'
    | 'smoke'
    | 'spawn_pillar'
    | 'fortress_fire'
    | 'dust_puff'
    | 'weapon_trail';
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;
  radius: number;
  color: string;
  age: number;
  duration: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  duration: number;
  isCrit?: boolean;
}

export interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export interface BattleStats {
  elapsedTime: number;
  playerDeployedCount: number;
  enemiesDefeated: number;
  playerUnitsLost: number;
  damageToEnemyFortress: number;
  damageToPlayerFortress: number;
  waveNumber: number;
  bossDefeated: boolean;
}

export interface ActiveWaveRuntime {
  currentWaveIndex: number; // 0-based into stage.waves
  inIntermission: boolean;
  intermissionTimer: number;
  groupIndex: number;
  groupDelayTimer: number;
  spawnedInGroup: number;
  spawnCooldown: number;
  bannerText: string;
  bannerSubtext: string;
  bannerTimer: number;
  allWavesCompleted: boolean;
  bossSpawned: boolean;
  reinforcementActive: boolean;
  reinforcementCycle: number;
  reinforcementTimer: number;
  reinforcementQueue: EnemyUnitId[];
  reinforcementSpawnCooldown: number;
}

export interface SynergyNotificationItem {
  id: number;
  synergyId: SynergyId;
  name: string;
  event: 'activated' | 'upgraded' | 'deactivated';
  tier: 0 | 1 | 2 | 3;
  summary: string;
  age: number;
  duration: number;
}

export interface SynergyRuntimeState {
  troopCounts: Record<TroopId, number>;
  structureCounts: Record<ConstructionStructureId, number>;
  activeTiers: Record<SynergyId, 0 | 1 | 2 | 3>;
  items: EvaluatedSynergyItem[];
  unitModifiersByTroop: Record<TroopId, UnitSynergyModifiers>;
  turretModifiersByStructure: Record<ConstructionStructureId, TurretSynergyModifiers>;
  armyModifiers: ArmySynergyModifiers;
  economyLedger: SynergyEconomyLedger;
  activeCount: number;
  rangedVolleyTimer: number;
  arcaneBarrageTimer: number;
  monsterSlayersTimer: number;
  ancientCovenantTimer: number;
  combinedArmsCooldown: number;
  dirty: boolean;
}

export interface GameState {
  phase: GamePhase;
  stageId: string;
  enemyFaction: EnemyFactionId;
  difficulty: DifficultyId;
  countdownTimer: number;
  timeScale: number;

  worldWidth: number;
  groundYRatio: number;

  energy: number;
  maxEnergy: number;
  energyRegenRate: number;
  tradeNetworkReserve: number;
  deployedCounts: Record<TroopId, number>;

  cooldowns: Record<TroopId, number>;
  constructionCooldowns: Record<ConstructionStructureId, number>;

  playerFortress: FortressEntity;
  enemyFortress: FortressEntity;

  units: UnitEntity[];
  playerTurrets: PlayerTurretEntity[];
  projectiles: ProjectileEntity[];
  hazards: PoisonHazard[];
  effects: VisualEffect[];
  floatingTexts: FloatingText[];
  ambientMotes: AmbientMote[];

  recentFallenUndead: EnemyUnitId[];
  waveRuntime: ActiveWaveRuntime;
  synergyRuntime: SynergyRuntimeState;
  synergyNotifications: SynergyNotificationItem[];
  stats: BattleStats;
  rewardOutcome: BattleRewardOutcome | null;
  battleOutcome: BattleOutcomeSummary | null;
  nextUid: number;
  selectedUnitUid: number | null;
  selectedTurretUid: number | null;
  cameraShake: number;
  lastDeployFeedback: DeployFeedback | null;
  lastConstructFeedback: ConstructFeedback | null;
}

export interface DeployFeedback {
  troopId: TroopId;
  ok: boolean;
  reason?: 'energy' | 'cooldown';
  timestamp: number;
}

export interface ConstructFeedback {
  structureId: ConstructionStructureId;
  ok: boolean;
  reason?: 'energy' | 'cooldown' | 'limit' | 'invalid_placement';
  timestamp: number;
}

export const BASIC_MELEE_VARIANT_TROOP_IDS: ReadonlySet<string> = new Set([
  'swordsman',
  'spearman',
  'cavalry',
  'assassin',
  'tank',
  'golem',
  'greatsword',
  'berserker',
  'blade_dancer',
  'executioner',
  'paladin',
  'halberdier',
  'hammer_warrior',
  'bear_paws',
  'dagger_pair',
  'spear_vanguard',
  'kingmaker',
  'battle_support',
  'stone_golem',
  'holy_tank',
]);

