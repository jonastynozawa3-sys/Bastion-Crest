import {
  ARCHER_TURRET_CONFIG,
  ARCHER_TURRET_UPGRADES,
  BATTLE_ROAD_CONFIG,
  COMMAND_ENERGY_CONFIG,
  DEFAULT_FORTRESS_UPGRADE,
  DIFFICULTY_PRESETS,
  FORTRESS_BASE_STATS,
  getAttackArmorMultiplier,
  PLAYER_TROOPS,
  TROOP_ABILITY_CONFIG,
  WORLD_CONFIG,
} from './config';
import {
  buildReinforcementSquad,
  computeScaledEnemyStats,
  ENEMY_UNITS,
  getEnemyRankForLevel,
  getReinforcementBaseInterval,
} from './factions';
import { createDefaultProgress } from './progress';
import { getStageById } from './stages';
import { SoundEvent } from './audio';
import {
  createEmptyUnitSynergyModifiers,
  createInitialEconomyLedger,
  evaluateArmySynergies,
  reconcileSynergyEconomyLedger,
  SYNERGY_BALANCE,
  SYNERGY_CAPS,
} from './synergies';
import { getTroopMuzzleOffset } from './troopAnimationManifest';
import { advanceUnitVisualAnimation, updateUnitVisualFacing } from './troopSpriteSystem';
import {
  applyLevelStatsToUnit,
  clampTroopLevel,
  getBarracksBonusPct,
  STAT_PROGRESSION_CAPS,
  STORMFORGED_CROWN_HP_BONUS,
} from './troopProgression';
import {
  AmbientMote,
  ArcherTurretUpgradeId,
  AttackBehavior,
  AttackType,
  BASIC_MELEE_VARIANT_TROOP_IDS,
  BattleOutcomeSummary,
  ConstructionStructureId,
  CounterRule,
  EnemyUnitDefinition,
  EnemyUnitId,
  Faction,
  FormationRole,
  FortressEntity,
  GamePhase,
  GameState,
  PlayerProgress,
  PlayerTurretEntity,
  ProjectileEntity,
  TroopId,
  TurretArcherSlot,
  UnitDefinition,
  UnitEntity,
  UnitTag,
} from './types';

export interface EngineEvents {
  onSound?: (event: SoundEvent) => void;
  progress?: PlayerProgress;
}

function createAmbientMotes(count: number, worldWidth: number): AmbientMote[] {
  const motes: AmbientMote[] = [];
  for (let i = 0; i < count; i++) {
    motes.push({
      x: Math.random() * worldWidth,
      y: Math.random(),
      vx: 6 + Math.random() * 14,
      vy: -0.008 - Math.random() * 0.014,
      size: 1.5 + Math.random() * 2.5,
      alpha: 0.2 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return motes;
}

function createFortress(
  faction: Faction,
  stageId: string,
  progress: PlayerProgress
): FortressEntity {
  const stage = getStageById(stageId);
  const base = faction === 'player' ? FORTRESS_BASE_STATS.PLAYER : FORTRESS_BASE_STATS.ENEMY;

  const hasLegionRelic = progress.unlockedRelics.includes('Legionbreaker Crest');
  const hasWildRelic = progress.unlockedRelics.includes('Wildheart Banner');
  const hasSunfireRelic = progress.unlockedRelics.includes('Sunfire Ward');

  const fortressLvl = progress.fortressLevel;
  const hpMult =
    faction === 'player'
      ? 1 + (fortressLvl - 1) * 0.12 + (hasLegionRelic ? 0.1 : 0)
      : 1;
  const dmgMult =
    faction === 'player'
      ? 1 + (fortressLvl - 1) * 0.12 + (hasSunfireRelic ? 0.15 : 0)
      : 1;
  const ballistaSpeedMult = faction === 'player' ? 1 + (fortressLvl - 1) * 0.05 : 1;
  const cooldownMult =
    faction === 'player'
      ? Number(Math.max(0.75, 1 - (fortressLvl - 1) * 0.03 - (hasWildRelic ? 0.12 : 0)).toFixed(3))
      : 1;

  const enemyScale = DIFFICULTY_PRESETS[stage.difficultyPreset].enemyFortressHpScale;
  const maxHp =
    faction === 'player'
      ? Math.round(base.maxHp * hpMult)
      : Math.round(stage.enemyFortressHp * enemyScale);

  const defenseRange =
    faction === 'enemy' && stage.enemyFortressDefenseRange
      ? stage.enemyFortressDefenseRange
      : base.defenseRange;
  const defenseDamage =
    faction === 'enemy' && stage.enemyFortressDefenseDamage
      ? stage.enemyFortressDefenseDamage
      : base.defenseDamage;
  const defenseCooldown =
    faction === 'enemy' && stage.enemyFortressDefenseCooldown
      ? stage.enemyFortressDefenseCooldown
      : Number((base.defenseCooldown / ballistaSpeedMult).toFixed(2));

  return {
    faction,
    name: faction === 'player' ? base.name : `${stage.factionName} Keep`,
    x: faction === 'player' ? WORLD_CONFIG.PLAYER_FORTRESS_X : WORLD_CONFIG.ENEMY_FORTRESS_X,
    width: WORLD_CONFIG.FORTRESS_WIDTH,
    hp: maxHp,
    maxHp,
    defenseRange,
    defenseDamage,
    defenseCooldown,
    defenseTimer: 1.0,
    hitFlashTimer: 0,
    shakeTimer: 0,
    turretAngle: faction === 'player' ? -0.15 : Math.PI + 0.15,
    destructionTimer: 0,
    isDestroyed: false,
    wardedByBoss: faction === 'enemy' && Boolean(stage.bossId),
    armorType: 'fortified',
    defenseAttackType: 'piercing',
    upgrade: {
      ...DEFAULT_FORTRESS_UPGRADE,
      level: faction === 'player' ? fortressLvl : 1,
      hpMultiplier: hpMult,
      defenseDamageMultiplier: dmgMult,
      ballistaSpeedMultiplier: ballistaSpeedMult,
      cooldownReductionMultiplier: cooldownMult,
    },
  };
}

export function createInitialGameState(
  stageId = 'level_1',
  initialPhase: GamePhase = 'MENU',
  progress: PlayerProgress = createDefaultProgress()
): GameState {
  const stage = getStageById(stageId);
  const tradeNetworkTier = progress.pendingTradeNetworkTier ?? 0;
  const tradeStartBonus =
    tradeNetworkTier > 0 ? SYNERGY_BALANCE.trade_network.nextStartEnergy[tradeNetworkTier - 1] ?? 0 : 0;

  const state: GameState = {
    phase: initialPhase,
    stageId: stage.id,
    enemyFaction: stage.enemyFaction,
    difficulty: stage.difficultyPreset,
    countdownTimer: COMMAND_ENERGY_CONFIG.COUNTDOWN_SECONDS,
    timeScale: 1,

    worldWidth: WORLD_CONFIG.WIDTH,
    groundYRatio: WORLD_CONFIG.GROUND_Y_RATIO,

    energy: COMMAND_ENERGY_CONFIG.STARTING_ENERGY + tradeStartBonus,
    maxEnergy: COMMAND_ENERGY_CONFIG.MAX_ENERGY,
    energyRegenRate: COMMAND_ENERGY_CONFIG.REGEN_PER_SECOND,
    tradeNetworkReserve: tradeStartBonus,
    deployedCounts: {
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
    },

    cooldowns: {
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
    },
    constructionCooldowns: {
      archer_turret: 0,
    },

    playerFortress: createFortress('player', stage.id, progress),
    enemyFortress: createFortress('enemy', stage.id, progress),

    units: [],
    playerTurrets: [],
    projectiles: [],
    hazards: [],
    effects: [],
    floatingTexts: [],
    ambientMotes: createAmbientMotes(34, WORLD_CONFIG.WIDTH),

    recentFallenUndead: [],
    waveRuntime: {
      currentWaveIndex: 0,
      inIntermission: true,
      intermissionTimer: stage.waves[0]?.pauseBeforeWave ?? 1.5,
      groupIndex: 0,
      groupDelayTimer: 0,
      spawnedInGroup: 0,
      spawnCooldown: 0,
      bannerText: `Level ${stage.stageNumber}: ${stage.name}`,
      bannerSubtext: stage.subtitle,
      bannerTimer: 2.5,
      allWavesCompleted: false,
      bossSpawned: false,
      reinforcementActive: false,
      reinforcementCycle: 0,
      reinforcementTimer: 0,
      reinforcementQueue: [],
      reinforcementSpawnCooldown: 0,
    },
    synergyRuntime: (() => {
      const initialEval = evaluateArmySynergies([], []);
      return {
        troopCounts: initialEval.troopCounts,
        structureCounts: initialEval.structureCounts,
        activeTiers: initialEval.activeTiers,
        items: initialEval.items,
        unitModifiersByTroop: initialEval.unitModifiersByTroop,
        turretModifiersByStructure: initialEval.turretModifiersByStructure,
        armyModifiers: initialEval.armyModifiers,
        economyLedger: createInitialEconomyLedger(),
        activeCount: initialEval.activeCount,
        rangedVolleyTimer: 0,
        arcaneBarrageTimer: 0,
        monsterSlayersTimer: 0,
        ancientCovenantTimer: 0,
        combinedArmsCooldown: 0,
        dirty: false,
      };
    })(),
    synergyNotifications: [],

    stats: {
      elapsedTime: 0,
      playerDeployedCount: 0,
      enemiesDefeated: 0,
      playerUnitsLost: 0,
      damageToEnemyFortress: 0,
      damageToPlayerFortress: 0,
      waveNumber: 1,
      bossDefeated: false,
    },

    rewardOutcome: null,
    battleOutcome: null,
    nextUid: 1,
    selectedUnitUid: null,
    selectedTurretUid: null,
    cameraShake: 0,
    lastDeployFeedback: null,
    lastConstructFeedback: null,
  };

  if (stage.initialStructures && stage.initialStructures.length > 0) {
    const hpScale =
      DIFFICULTY_PRESETS[stage.difficultyPreset].enemyHpScale * (stage.enemyWaveHpMultiplier ?? 1);
    const dmgScale = stage.enemyWaveDamageMultiplier ?? 1;
    for (const s of stage.initialStructures) {
      spawnEnemyUnit(state, s.enemyId, s.x, hpScale, dmgScale);
    }
  }

  return state;
}

function getUnitLaneBounds(unit: {
  behavior?: UnitEntity['behavior'];
  enemyDefId?: UnitEntity['enemyDefId'];
  isBoss?: boolean;
}): [number, number] {
  const isFlanker =
    unit.behavior === 'cavalry_charge' ||
    unit.behavior === 'assassin_strike' ||
    unit.behavior === 'blade_dancer' ||
    unit.enemyDefId === 'beast_runner' ||
    unit.enemyDefId === 'rift_creature';
  if (isFlanker) {
    return [BATTLE_ROAD_CONFIG.FLANK_MIN_Y, BATTLE_ROAD_CONFIG.FLANK_MAX_Y];
  }
  return [BATTLE_ROAD_CONFIG.WALK_MIN_Y, BATTLE_ROAD_CONFIG.WALK_MAX_Y];
}

function getLaneTierKey(unit: {
  behavior: UnitEntity['behavior'];
  tags: UnitEntity['tags'];
  isStructure?: boolean;
  isNest?: boolean;
}): string {
  if (unit.isStructure || unit.isNest) return 'structure';
  if (
    unit.behavior === 'cavalry_charge' ||
    unit.behavior === 'assassin_strike' ||
    unit.behavior === 'blade_dancer'
  ) {
    return 'flanker';
  }
  if (
    unit.behavior === 'ranged_projectile' ||
    unit.behavior === 'piercing_arrow' ||
    unit.behavior === 'aoe_magic' ||
    unit.behavior === 'frost_mage' ||
    unit.behavior === 'fire_mage' ||
    unit.behavior === 'storm_mage' ||
    unit.behavior === 'player_necromancer' ||
    unit.behavior === 'druid_root' ||
    unit.behavior === 'hex_caster' ||
    unit.behavior === 'healer_support' ||
    unit.behavior === 'holy_cleric' ||
    unit.behavior === 'siege_artillery' ||
    unit.tags.includes('ranged') ||
    (unit.tags.includes('support') && !unit.tags.includes('melee'))
  ) {
    return 'backline';
  }
  return 'frontline';
}

function pickBalancedMovementLane(
  state: GameState,
  faction: Faction,
  tierKey: string
): 0 | 1 {
  let lane0Tier = 0;
  let lane1Tier = 0;
  let lane0Total = 0;
  let lane1Total = 0;

  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.faction !== faction || u.animState === 'dying' || u.hp <= 0 || u.isBoss) continue;
    if (u.movementLane === 0) lane0Total++;
    else lane1Total++;

    if (getLaneTierKey(u) === tierKey) {
      if (u.movementLane === 0) lane0Tier++;
      else lane1Tier++;
    }
  }

  if (lane0Tier !== lane1Tier) return lane0Tier < lane1Tier ? 0 : 1;
  if (lane0Total !== lane1Total) return lane0Total < lane1Total ? 0 : 1;
  return (state.nextUid % 2) as 0 | 1;
}

function computePreferredLaneY(
  lane: 0 | 1,
  opts: {
    behavior: UnitEntity['behavior'];
    enemyDefId?: EnemyUnitId;
    radius: number;
    isBoss?: boolean;
    isStructure?: boolean;
    isNest?: boolean;
  }
): number {
  if (opts.isBoss) {
    return BATTLE_ROAD_CONFIG.ROAD_CENTER_Y;
  }
  if (opts.isStructure || opts.isNest) {
    // Anchor structures inward on either side of road center so armies march past smoothly
    return lane === 0
      ? BATTLE_ROAD_CONFIG.LANE_CENTERS[0] + 18
      : BATTLE_ROAD_CONFIG.LANE_CENTERS[1] - 18;
  }

  const [minY, maxY] = getUnitLaneBounds(opts);
  const center = BATTLE_ROAD_CONFIG.LANE_CENTERS[lane];
  const isFlanker =
    opts.behavior === 'cavalry_charge' ||
    opts.behavior === 'assassin_strike' ||
    opts.behavior === 'blade_dancer' ||
    opts.enemyDefId === 'beast_runner' ||
    opts.enemyDefId === 'rift_creature';

  let targetY: number;
  if (isFlanker) {
    // Cavalry, Assassins & Blade Dancers naturally ride the broad outer road shoulders for flanking
    const outerOffset = lane === 0 ? -24 : 24;
    targetY = center + outerOffset + (Math.random() * 20 - 10);
  } else if (opts.radius >= 19 || opts.behavior === 'siege_artillery') {
    targetY = center + (Math.random() * 24 - 12);
  } else {
    targetY = center + (Math.random() * 40 - 20);
  }
  return Math.max(minY, Math.min(maxY, targetY));
}

function spawnPlayerUnit(
  state: GameState,
  def: UnitDefinition,
  progress?: PlayerProgress,
  events?: EngineEvents
): UnitEntity {
  const spawnX = WORLD_CONFIG.PLAYER_SPAWN_X + (Math.random() * 14 - 7);
  const tierKey = getLaneTierKey({
    behavior: def.behavior,
    tags: def.tags,
  });
  const movementLane = pickBalancedMovementLane(state, 'player', tierKey);
  const preferredLaneY = computePreferredLaneY(movementLane, {
    behavior: def.behavior,
    radius: def.radius,
  });

  const barracksLevel = clampTroopLevel(progress?.troopLevels[def.id] ?? 1);
  const barracksBonusPct = getBarracksBonusPct(barracksLevel);
  const hasCrown = progress?.unlockedRelics.includes('Stormforged Crown') ?? false;
  const relicHpBonusPct = hasCrown ? STORMFORGED_CROWN_HP_BONUS : 0;

  // Store true unbuffed base stats; applyLevelStatsToUnit computes cumulative totals once
  const baseMaxHp = def.maxHp;
  const baseDamage = def.damage;
  const baseHealAmount = def.healAmount ?? 0;

  const unitUid = state.nextUid++;
  const unit: UnitEntity = {
    uid: unitUid,
    defId: def.id,
    faction: 'player',
    name: def.name,
    x: spawnX,
    laneY: preferredLaneY,
    movementLane,
    preferredLaneY,
    yOffset: 0,
    hp: baseMaxHp,
    maxHp: baseMaxHp,
    damage: baseDamage,
    attackSpeed: def.attackSpeed,

    level: 1,

    baseMaxHp,
    baseDamage,
    baseAttackSpeed: def.attackSpeed,
    baseHealAmount,
    barracksLevel,
    barracksHpBonusPct: barracksBonusPct,
    barracksDamageBonusPct: barracksBonusPct,
    relicHpBonusPct,
    baseMoveSpeed: def.moveSpeed,
    baseArmor: def.armor,
    baseAttackRange: def.attackRange,
    baseSplashRadius: def.splashRadius,
    baseKnockbackForce: def.knockbackForce,
    baseKnockbackResistance: def.knockbackResistance,
    baseChargeCooldown: def.chargeCooldown ?? 0,
    baseChargeMultiplier: def.chargeMultiplier ?? 1,

    attackRange: def.attackRange,
    moveSpeed: def.moveSpeed,
    radius: def.radius,
    energyCost: def.energyCost,
    behavior: def.behavior,
    tags: [...def.tags],
    counters: [...def.counters],
    splashRadius: def.splashRadius,
    knockbackForce: def.knockbackForce,
    knockbackResistance: def.knockbackResistance,
    projectileSpeed: def.projectileSpeed,
    windupRatio: def.windupRatio,
    attackType: def.attackType,
    armorType: def.armorType,
    armor: def.armor,
    magicResist: 0,

    armorPenetration: def.armorPenetration ?? 0,
    physicalResistBonus: 0,
    allyCoverRadius: 0,
    allyCoverReduction: 0,
    critChance: 0,
    critMultiplier: 1.5,
    aoeDamageBonus: 0,
    structureDamageBonus: 0,
    counterBonusGain: 0,
    healSplashRadius: 0,
    chargeKnockbackBonus: 0,

    chargeCooldown: def.chargeCooldown ?? 0,
    chargeTimer: 0,
    chargeDistance: 0,
    isCharging: false,
    chargeMultiplier: def.chargeMultiplier ?? 1,
    healAmount: baseHealAmount,
    evadeCooldown: def.evadeCooldown ?? 0,
    evadeChance: def.evadeChance ?? 0,
    evadeTimer: 0,
    evadeFlashTimer: 0,
    minRange: def.minRange ?? 0,
    closeVulnerabilityMultiplier: def.closeVulnerabilityMultiplier ?? 1,

    revivesRemaining: 0,
    summonCount: def.summonCount ?? 0,
    summonCooldown: def.summonCooldown ?? 0,
    summonTimer: def.summonCooldown ? 1.8 : 0,
    teleportCooldown: 0,
    teleportTimer: 0,
    auraRadius: 0,
    weakenDuration: 0,
    shieldHp: 0,
    maxShieldHp: 0,
    shieldDurationTimer: 0,
    supportShieldCooldownTimer: 0,
    sacredShieldCooldownTimer: 0,

    weakenTimer: 0,
    chillTimer: 0,
    chillSlowPct: 0,
    frostSlowTimer: 0,
    freezeTimer: 0,
    stunTimer: 0,
    bleedTimer: 0,
    bleedDps: 0,
    bleedTickAccum: 0,
    bleedSourceUid: null,
    focusBuffTimer: 0,
    burnTimer: 0,
    burnDps: 0,
    burnTickAccum: 0,
    burnTicksRemaining: 0,
    burnSourceUid: null,
    speedBuffTimer: 0,
    damageBuffTimer: 0,
    armorBuffTimer: 0,
    divineFortressTimer: 0,
    divineFortressArmorBonus: 0,
    warCryTimer: 0,
    warCryDamageBonus: 0,
    bloodrageTimer: 0,
    specialAttackChargeCount: 0,
    specialAttackChargeMax: def.specialAttackChargeMax ?? 0,
    crossbowBasicHitCount: 0,
    frostArcherBasicHitCount: 0,
    paladinBasicHitCount: 0,
    halberdierBasicHitCount: 0,
    abilityCooldown: def.specialCooldown ?? 0,
    abilityTimer: def.specialCooldown ? Math.min(2.1, def.specialCooldown * 0.28) : 0,
    activeAbilityKind: null,
    activeAbilityTimer: 0,
    activeAbilityDuration: 0,
    activeAbilityStep: 0,
    activeAbilityTargetUid: null,
    activeAbilityDir: 1,
    normalAttackComboCount: 0,
    visualBasicAttackVariant: BASIC_MELEE_VARIANT_TROOP_IDS.has(def.id)
      ? (((unitUid + 2) % 3) as 0 | 1 | 2)
      : undefined,
    abilityAnimKind: null,
    abilityAnimTimer: 0,
    abilityAnimDuration: 0,
    synergyBonuses: createEmptyUnitSynergyModifiers(),
    synergyAtkSpdBuffTimer: 0,
    synergyMoveSpdBuffTimer: 0,
    synergyMoveSpdCooldownTimer: 0,
    synergyRallyBuffTimer: 0,
    synergyRallyMoveSpdPct: 0,
    synergyRallyAtkSpdPct: 0,
    synergySiegeEscortActive: false,
    coordinatedVolleyReady: false,

    bossPhase: 1,
    bossAbilityTimer: 0,
    bossAbilityIndex: 0,
    bossTelegraphKind: null,
    bossTelegraphLabel: null,
    bossTelegraphTimer: 0,
    bossTelegraphDuration: 1,
    bossTelegraphTargetX: spawnX,
    bossTelegraphRadius: 0,
    armorLockTimer: 0,
    overheatTimer: 0,
    isLanded: false,
    flightStateTimer: 0,
    bossAttackCount: 0,
    rootTimer: 0,
    executionMarkTimer: 0,
    executionMarkSourceUid: null,
    temporaryLifetime: -1,
    isTemporarySummon: false,
    larvaMatureTimer: -1,

    animState: 'march',
    walkPhase: Math.random() * Math.PI * 2,
    attackTimer: 0,
    attackCycleDuration: 1 / def.attackSpeed,
    hasFiredThisSwing: false,
    hitFlashTimer: 0,
    knockbackVel: 0,
    kiteCooldown: 0,
    deathTimer: 0,
    targetUid: null,
    targetIsFortress: false,
    spawnGlowTimer: 0.45,
    visualAnimState: 'walk',
    visualAnimPrevState: 'walk',
    visualAnimTime: 0,
    visualAnimBlend: 1,
    hitReactTimer: 0,
    dustEmitTimer: 0,
    visualFacing: 1,
    visualFacingScale: 1,
    visualFacingTargetUid: null,
  };

  applyLevelStatsToUnit(unit, 1, false);

  state.units.push(unit);
  recalculateArmySynergies(state, {
    emitNotifications: state.phase === 'BATTLE',
    events,
  });
  unit.hp = unit.maxHp;

  state.effects.push({
    id: state.nextUid++,
    kind: 'spawn_pillar',
    x: spawnX,
    y: preferredLaneY,
    radius: def.radius * 1.4,
    color: '#60a5fa',
    age: 0,
    duration: 0.42,
  });

  return unit;
}

function getNecromancerSummonProfile(level: number): {
  count: number;
  hp: number;
  damage: number;
  lifetime: number;
} {
  if (level >= 5) return { count: 3, hp: 136, damage: 16, lifetime: 14.0 };
  if (level === 4) return { count: 2, hp: 120, damage: 14, lifetime: 13.0 };
  if (level === 3) return { count: 2, hp: 105, damage: 13, lifetime: 12.0 };
  if (level === 2) return { count: 1, hp: 92, damage: 11, lifetime: 11.0 };
  return { count: 1, hp: 78, damage: 10, lifetime: 10.0 };
}

function spawnPlayerSkeletonWarrior(
  state: GameState,
  summoner: UnitEntity,
  spawnX: number,
  laneY: number,
  profile: { hp: number; damage: number; lifetime: number }
): UnitEntity {
  const uid = state.nextUid++;
  const skeleton: UnitEntity = {
    uid,
    defId: 'swordsman',
    faction: 'player',
    name: 'Skeleton Warrior',
    x: spawnX,
    laneY,
    movementLane: summoner.movementLane,
    preferredLaneY: laneY,
    yOffset: 0,
    hp: profile.hp,
    maxHp: profile.hp,
    damage: profile.damage,
    attackSpeed: 1.05,

    level: 1,

    baseMaxHp: profile.hp,
    baseDamage: profile.damage,
    baseAttackSpeed: 1.05,
    baseHealAmount: 0,
    barracksLevel: 1,
    barracksHpBonusPct: 0,
    barracksDamageBonusPct: 0,
    relicHpBonusPct: 0,
    baseMoveSpeed: 76,
    baseArmor: 0.04,
    baseAttackRange: 34,
    baseSplashRadius: 0,
    baseKnockbackForce: 10,
    baseKnockbackResistance: 0,
    baseChargeCooldown: 0,
    baseChargeMultiplier: 1,

    attackRange: 34,
    moveSpeed: 76,
    radius: 13,
    energyCost: 0,
    behavior: 'melee',
    tags: ['melee'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 10,
    knockbackResistance: 0,
    projectileSpeed: 0,
    windupRatio: 0.4,
    attackType: 'normal',
    armorType: 'light',
    armor: 0.04,
    magicResist: 0,

    armorPenetration: 0,
    physicalResistBonus: 0,
    allyCoverRadius: 0,
    allyCoverReduction: 0,
    critChance: 0,
    critMultiplier: 1.5,
    aoeDamageBonus: 0,
    structureDamageBonus: 0,
    counterBonusGain: 0,
    healSplashRadius: 0,
    chargeKnockbackBonus: 0,

    chargeCooldown: 0,
    chargeTimer: 0,
    chargeDistance: 0,
    isCharging: false,
    chargeMultiplier: 1,
    healAmount: 0,
    evadeCooldown: 0,
    evadeChance: 0,
    evadeTimer: 0,
    evadeFlashTimer: 0,
    minRange: 0,
    closeVulnerabilityMultiplier: 1,

    revivesRemaining: 0,
    summonCount: 0,
    summonCooldown: 0,
    summonTimer: 0,
    teleportCooldown: 0,
    teleportTimer: 0,
    auraRadius: 0,
    weakenDuration: 0,
    shieldHp: 0,
    maxShieldHp: 0,
    shieldDurationTimer: 0,
    supportShieldCooldownTimer: 0,
    sacredShieldCooldownTimer: 0,

    weakenTimer: 0,
    chillTimer: 0,
    chillSlowPct: 0,
    frostSlowTimer: 0,
    freezeTimer: 0,
    stunTimer: 0,
    bleedTimer: 0,
    bleedDps: 0,
    bleedTickAccum: 0,
    bleedSourceUid: null,
    focusBuffTimer: 0,
    burnTimer: 0,
    burnDps: 0,
    burnTickAccum: 0,
    burnTicksRemaining: 0,
    burnSourceUid: null,
    speedBuffTimer: 0,
    damageBuffTimer: 0,
    armorBuffTimer: 0,
    divineFortressTimer: 0,
    divineFortressArmorBonus: 0,
    warCryTimer: 0,
    warCryDamageBonus: 0,
    bloodrageTimer: 0,
    specialAttackChargeCount: 0,
    specialAttackChargeMax: 0,
    crossbowBasicHitCount: 0,
    frostArcherBasicHitCount: 0,
    paladinBasicHitCount: 0,
    halberdierBasicHitCount: 0,
    abilityCooldown: 0,
    abilityTimer: 0,
    activeAbilityKind: null,
    activeAbilityTimer: 0,
    activeAbilityDuration: 0,
    activeAbilityStep: 0,
    activeAbilityTargetUid: null,
    activeAbilityDir: 1,
    normalAttackComboCount: 0,
    abilityAnimKind: null,
    abilityAnimTimer: 0,
    abilityAnimDuration: 0,
    synergyBonuses: createEmptyUnitSynergyModifiers(),
    synergyAtkSpdBuffTimer: 0,
    synergyMoveSpdBuffTimer: 0,
    synergyMoveSpdCooldownTimer: 0,
    synergyRallyBuffTimer: 0,
    synergyRallyMoveSpdPct: 0,
    synergyRallyAtkSpdPct: 0,
    synergySiegeEscortActive: false,
    coordinatedVolleyReady: false,

    bossPhase: 1,
    bossAbilityTimer: 0,
    bossAbilityIndex: 0,
    bossTelegraphKind: null,
    bossTelegraphLabel: null,
    bossTelegraphTimer: 0,
    bossTelegraphDuration: 1,
    bossTelegraphTargetX: spawnX,
    bossTelegraphRadius: 0,
    armorLockTimer: 0,
    overheatTimer: 0,
    isLanded: false,
    flightStateTimer: 0,
    bossAttackCount: 0,
    rootTimer: 0,
    executionMarkTimer: 0,
    executionMarkSourceUid: null,
    temporaryLifetime: profile.lifetime,
    isTemporarySummon: true,
    summonerUid: summoner.uid,
    summonSpriteKey: 'skeleton_warrior',
    larvaMatureTimer: -1,

    animState: 'march',
    walkPhase: Math.random() * Math.PI * 2,
    attackTimer: 0,
    attackCycleDuration: 1 / 1.05,
    hasFiredThisSwing: false,
    hitFlashTimer: 0,
    knockbackVel: 0,
    kiteCooldown: 0,
    deathTimer: 0,
    targetUid: null,
    targetIsFortress: false,
    spawnGlowTimer: 0.42,
    visualAnimState: 'walk',
    visualAnimPrevState: 'walk',
    visualAnimTime: 0,
    visualAnimBlend: 1,
    hitReactTimer: 0,
    dustEmitTimer: 0,
    visualFacing: 1,
    visualFacingScale: 1,
    visualFacingTargetUid: null,
  };

  state.units.push(skeleton);
  state.effects.push({
    id: state.nextUid++,
    kind: 'necrotic_rise',
    x: spawnX,
    y: laneY,
    radius: 22,
    color: '#2dd4bf',
    age: 0,
    duration: 0.45,
  });
  return skeleton;
}

/**
 * Computes a collision-safe enemy spawn position immediately outside the enemy fortress
 * entrance (~40–60 world units in front of its front edge for standard troops, with extra
 * clearance for large elites/bosses and stepped non-overlap spacing across both lanes).
 */
export function computeEnemySpawnPosition(
  state: GameState,
  def: EnemyUnitDefinition,
  customX?: number,
  preferredLane: 0 | 1 = 0
): { x: number; lane: 0 | 1; laneY: number } {
  const playerFrontEdge = getFortressFrontEdge(state.playerFortress);
  const enemyFrontEdge = getFortressFrontEdge(state.enemyFortress);
  // Keep enemy sprites completely clear of the fortress plinth (extends ~7 units past front edge)
  const plinthClearance = 8;
  const spawnMinX = playerFrontEdge + def.radius + 4;
  const spawnMaxX = Math.max(
    spawnMinX,
    enemyFrontEdge - Math.max(12, def.radius + plinthClearance)
  );

  const computeLaneY = (lane: 0 | 1) =>
    computePreferredLaneY(lane, {
      behavior: def.behavior,
      enemyDefId: def.id,
      radius: def.radius,
      isBoss: def.isBoss,
      isStructure: def.isStructure,
      isNest: def.isNest,
    });

  // Explicit placement (stage structures & local summons)
  if (customX !== undefined) {
    const laneY = computeLaneY(preferredLane);
    const x = def.isStructure
      ? customX
      : Math.max(spawnMinX, Math.min(spawnMaxX, customX));
    return { x, lane: preferredLane, laneY };
  }

  // Fortress gate deployment: base anchor 50 units in front of enemy fortress front edge
  const largeBodyExtra = Math.max(0, def.radius - 16) * 0.55;
  const baseDistance = WORLD_CONFIG.ENEMY_SPAWN_OFFSET + largeBodyExtra;
  const jitter = Math.random() * 12 - 6;
  const minDist = 40 + largeBodyExtra;
  const maxDist = 60 + largeBodyExtra;
  const clampedDist = Math.max(minDist, Math.min(maxDist, baseDistance + jitter));
  const desiredX = Math.max(spawnMinX, Math.min(spawnMaxX, enemyFrontEdge - clampedDist));

  const isOverlapping = (x: number, laneY: number): boolean => {
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if (u.faction !== 'enemy' || u.animState === 'dying' || u.isStructure) continue;
      if (Boolean(u.yOffset < -10) !== Boolean(def.isFlying)) continue;
      const minSepX = (u.radius + def.radius) * 0.92 + 4;
      const minSepY = Math.max(14, (u.radius + def.radius) * 0.55);
      if (Math.abs(u.x - x) < minSepX && Math.abs(u.laneY - laneY) < minSepY) {
        return true;
      }
    }
    return false;
  };

  // Try preferred lane first, then alternate lane (non-bosses), stepping cleanly forward if crowded
  const candidateLanes: ReadonlyArray<0 | 1> = def.isBoss
    ? [preferredLane]
    : [preferredLane, preferredLane === 0 ? 1 : 0];

  const stepSize = Math.max(16, def.radius * 1.15 + 4);
  for (let step = 0; step < 8; step++) {
    const candidateX = Math.max(spawnMinX, Math.min(spawnMaxX, desiredX - step * stepSize));
    for (let li = 0; li < candidateLanes.length; li++) {
      const lane = candidateLanes[li];
      const laneY = computeLaneY(lane);
      if (!isOverlapping(candidateX, laneY)) {
        return { x: candidateX, lane, laneY };
      }
    }
  }

  return {
    x: desiredX,
    lane: preferredLane,
    laneY: computeLaneY(preferredLane),
  };
}

export function spawnEnemyUnit(
  state: GameState,
  enemyId: EnemyUnitId,
  customX?: number,
  hpFactor = 1,
  damageFactor = 1
): UnitEntity {
  const def: EnemyUnitDefinition = ENEMY_UNITS[enemyId];
  const tierKey = getLaneTierKey({
    behavior: def.behavior,
    tags: def.tags,
    isStructure: def.isStructure,
    isNest: def.isNest,
  });
  const baseLane: 0 | 1 = def.isBoss
    ? 0
    : pickBalancedMovementLane(state, 'enemy', tierKey);
  const { x: spawnX, lane: movementLane, laneY: preferredLaneY } = computeEnemySpawnPosition(
    state,
    def,
    customX,
    baseLane
  );

  const stage = getStageById(state.stageId);
  const scaled = computeScaledEnemyStats(def, stage.stageNumber, hpFactor, damageFactor);
  const yOffset = def.isFlying ? -66 : 0;

  const enemyUid = state.nextUid++;
  const unit: UnitEntity = {
    uid: enemyUid,
    defId: 'swordsman',
    enemyDefId: def.id,
    enemyFaction: def.enemyFaction,
    isBoss: def.isBoss,
    bossId: def.isBoss ? (def.id as UnitEntity['bossId']) : undefined,
    isNest: def.isNest,
    isStructure: def.isStructure,
    enemyRank: scaled.rank,
    enemyRankLabel: scaled.rankLabel,
    enemyRole: scaled.role,
    faction: 'enemy',
    name: def.name,
    x: spawnX,
    laneY: preferredLaneY,
    movementLane,
    preferredLaneY,
    yOffset,
    hp: scaled.maxHp,
    maxHp: scaled.maxHp,
    damage: scaled.damage,
    attackSpeed: scaled.attackSpeed,

    level: scaled.rank,

    baseMaxHp: scaled.maxHp,
    baseDamage: scaled.damage,
    baseAttackSpeed: scaled.attackSpeed,
    baseHealAmount: 0,
    barracksLevel: 1,
    barracksHpBonusPct: 0,
    barracksDamageBonusPct: 0,
    relicHpBonusPct: 0,
    baseMoveSpeed: scaled.moveSpeed,
    baseArmor: scaled.armor,
    baseAttackRange: def.attackRange,
    baseSplashRadius: def.splashRadius,
    baseKnockbackForce: def.knockbackForce,
    baseKnockbackResistance: def.knockbackResistance,
    baseChargeCooldown: 0,
    baseChargeMultiplier: 1,

    attackRange: def.attackRange,
    moveSpeed: scaled.moveSpeed,
    radius: def.radius,
    energyCost: 0,
    behavior: def.behavior,
    tags: [...def.tags],
    counters: [...def.counters],
    splashRadius: def.splashRadius,
    knockbackForce: def.knockbackForce,
    knockbackResistance: def.knockbackResistance,
    projectileSpeed: def.projectileSpeed,
    windupRatio: def.windupRatio,
    attackType: def.attackType,
    armorType: def.armorType,
    armor: scaled.armor,
    magicResist: scaled.magicResist,

    armorPenetration: def.armorPenetration ?? 0,
    physicalResistBonus: 0,
    allyCoverRadius: 0,
    allyCoverReduction: 0,
    critChance: 0,
    critMultiplier: 1.5,
    aoeDamageBonus: 0,
    structureDamageBonus: 0,
    counterBonusGain: 0,
    healSplashRadius: 0,
    chargeKnockbackBonus: 0,

    chargeCooldown: 0,
    chargeTimer: 0,
    chargeDistance: 0,
    isCharging: false,
    chargeMultiplier: 1,
    healAmount: 0,
    evadeCooldown: 0,
    evadeChance: 0,
    evadeTimer: 0,
    evadeFlashTimer: 0,
    minRange: 0,
    closeVulnerabilityMultiplier: def.tags.includes('siege') ? 1.3 : 1,

    revivesRemaining: def.revivesOnce ? 1 : 0,
    summonId: def.summonId,
    summonCount: def.summonCount ?? 0,
    summonCooldown: def.summonCooldown ?? 0,
    summonTimer: def.summonCooldown ? def.summonCooldown * 0.65 : 0,
    teleportCooldown: def.teleportCooldown ?? 0,
    teleportTimer: def.teleportCooldown ? 2.2 : 0,
    auraType: def.auraType,
    auraRadius: def.auraRadius ?? 0,
    weakenDuration: def.weakenDuration ?? 0,
    shieldHp: 0,
    maxShieldHp: 0,
    shieldDurationTimer: -1,
    supportShieldCooldownTimer: 0,
    sacredShieldCooldownTimer: 0,

    weakenTimer: 0,
    chillTimer: 0,
    chillSlowPct: 0,
    frostSlowTimer: 0,
    freezeTimer: 0,
    stunTimer: 0,
    bleedTimer: 0,
    bleedDps: 0,
    bleedTickAccum: 0,
    bleedSourceUid: null,
    focusBuffTimer: 0,
    burnTimer: 0,
    burnDps: 0,
    burnTickAccum: 0,
    burnTicksRemaining: 0,
    burnSourceUid: null,
    speedBuffTimer: 0,
    damageBuffTimer: 0,
    armorBuffTimer: 0,
    divineFortressTimer: 0,
    divineFortressArmorBonus: 0,
    warCryTimer: 0,
    warCryDamageBonus: 0,
    bloodrageTimer: 0,
    specialAttackChargeCount: 0,
    specialAttackChargeMax: 0,
    crossbowBasicHitCount: 0,
    frostArcherBasicHitCount: 0,
    paladinBasicHitCount: 0,
    halberdierBasicHitCount: 0,
    abilityCooldown: 0,
    abilityTimer: 0,
    activeAbilityKind: null,
    activeAbilityTimer: 0,
    activeAbilityDuration: 0,
    activeAbilityStep: 0,
    activeAbilityTargetUid: null,
    activeAbilityDir: -1,
    normalAttackComboCount: 0,
    abilityAnimKind: null,
    abilityAnimTimer: 0,
    abilityAnimDuration: 0,
    synergyBonuses: createEmptyUnitSynergyModifiers(),
    synergyAtkSpdBuffTimer: 0,
    synergyMoveSpdBuffTimer: 0,
    synergyMoveSpdCooldownTimer: 0,
    synergyRallyBuffTimer: 0,
    synergyRallyMoveSpdPct: 0,
    synergyRallyAtkSpdPct: 0,
    synergySiegeEscortActive: false,
    coordinatedVolleyReady: false,

    bossPhase: 1,
    bossAbilityTimer: def.isBoss ? 3.8 : 0,
    bossAbilityIndex: 0,
    bossTelegraphKind: null,
    bossTelegraphLabel: null,
    bossTelegraphTimer: 0,
    bossTelegraphDuration: 1,
    bossTelegraphTargetX: spawnX,
    bossTelegraphRadius: 0,
    bossPhase2SummonDone: false,
    armorLockTimer: 0,
    overheatTimer: 0,
    isLanded: !def.isFlying,
    flightStateTimer: def.isFlying ? 7.5 : 0,
    bossAttackCount: 0,
    rootTimer: 0,
    executionMarkTimer: 0,
    executionMarkSourceUid: null,
    temporaryLifetime: -1,
    isTemporarySummon: false,
    larvaMatureTimer: def.larvaMatureSeconds ?? -1,
    larvaMatureMax: def.larvaMatureSeconds,
    larvaMatureInto: def.larvaMatureInto,

    animState: 'march',
    walkPhase: Math.random() * Math.PI * 2,
    attackTimer: 0,
    attackCycleDuration: 1 / Math.max(0.1, def.attackSpeed),
    hasFiredThisSwing: false,
    hitFlashTimer: 0,
    knockbackVel: 0,
    kiteCooldown: 0,
    deathTimer: 0,
    targetUid: null,
    targetIsFortress: false,
    spawnGlowTimer: 0.45,
    visualAnimState: 'walk',
    visualAnimPrevState: 'walk',
    visualAnimTime: 0,
    visualAnimBlend: 1,
    hitReactTimer: 0,
    dustEmitTimer: 0,
    visualFacing: -1,
    visualFacingScale: -1,
    visualFacingTargetUid: null,
  };

  state.units.push(unit);

  state.effects.push({
    id: state.nextUid++,
    kind: def.enemyFaction === 'undead' ? 'necrotic_rise' : 'spawn_pillar',
    x: spawnX,
    y: preferredLaneY,
    radius: def.radius * 1.4,
    color:
      def.enemyFaction === 'undead'
        ? '#2dd4bf'
        : def.enemyFaction === 'arcane_order'
          ? '#a855f7'
          : def.enemyFaction === 'wild_horde'
            ? '#84cc16'
            : '#f87171',
    age: 0,
    duration: 0.45,
  });

  return unit;
}

export function getEffectiveTroopDeployCost(state: GameState, troopId: TroopId): number {
  const baseCost = PLAYER_TROOPS[troopId].energyCost;
  const discount = Math.min(
    SYNERGY_CAPS.MAX_TROOP_ENERGY_DISCOUNT,
    state.synergyRuntime?.armyModifiers?.troopEnergyCostDiscount?.[troopId] ?? 0
  );
  return Math.max(SYNERGY_CAPS.MIN_TROOP_DEPLOY_ENERGY, baseCost - discount);
}

export function getEffectiveTroopCooldown(state: GameState, troopId: TroopId): number {
  const baseCd = PLAYER_TROOPS[troopId].cooldown;
  const fortMult = state.playerFortress?.upgrade?.cooldownReductionMultiplier ?? 1;
  const synCdRed = Math.min(
    SYNERGY_CAPS.MAX_COOLDOWN_REDUCTION_PCT,
    state.synergyRuntime?.armyModifiers?.cooldownReductionPct ?? 0
  );
  return Math.max(0.25, Number((baseCd * fortMult * (1 - synCdRed)).toFixed(2)));
}

export function canDeployPlayerTroop(
  state: GameState,
  troopId: TroopId
): { ok: boolean; reason?: 'energy' | 'cooldown' } {
  if (state.phase !== 'BATTLE') {
    return { ok: false, reason: 'cooldown' };
  }
  if (state.cooldowns[troopId] > 0.001) {
    return { ok: false, reason: 'cooldown' };
  }
  const effectiveCost = getEffectiveTroopDeployCost(state, troopId);
  if (state.energy + 1e-6 < effectiveCost) {
    return { ok: false, reason: 'energy' };
  }
  return { ok: true };
}

export function deployPlayerTroop(
  state: GameState,
  troopId: TroopId,
  events?: EngineEvents,
  progress?: PlayerProgress
): boolean {
  if (state.phase !== 'BATTLE') return false;

  const check = canDeployPlayerTroop(state, troopId);
  const now = performance.now();

  if (!check.ok) {
    state.lastDeployFeedback = {
      troopId,
      ok: false,
      reason: check.reason,
      timestamp: now,
    };
    events?.onSound?.('deploy_fail');
    return false;
  }

  const def = PLAYER_TROOPS[troopId];
  const effectiveCost = getEffectiveTroopDeployCost(state, troopId);
  const effectiveCooldown = getEffectiveTroopCooldown(state, troopId);
  state.energy = Math.max(0, state.energy - effectiveCost);
  if (state.tradeNetworkReserve > 0) {
    state.tradeNetworkReserve = Math.max(
      0,
      Math.min(state.tradeNetworkReserve, state.energy - state.maxEnergy)
    );
  }
  state.deployedCounts[troopId] = (state.deployedCounts[troopId] ?? 0) + 1;
  state.cooldowns[troopId] = effectiveCooldown;
  state.stats.playerDeployedCount += 1;

  spawnPlayerUnit(state, def, progress, events);

  state.lastDeployFeedback = {
    troopId,
    ok: true,
    timestamp: now,
  };
  events?.onSound?.('deploy');
  return true;
}

export function getActivePlayerTurretCount(
  state: GameState,
  structureId: ConstructionStructureId = 'archer_turret'
): number {
  let count = 0;
  for (let i = 0; i < state.playerTurrets.length; i++) {
    const t = state.playerTurrets[i];
    if (t.id === structureId && !t.isDestroyed && t.hp > 0) {
      count++;
    }
  }
  return count;
}

export function getTurretConstructionBounds(state: GameState): {
  zoneMinX: number;
  zoneMaxX: number;
} {
  const playerFront = getFortressFrontEdge(state.playerFortress);
  const enemyFront = getFortressFrontEdge(state.enemyFortress);
  const zoneMinX = Math.max(
    ARCHER_TURRET_CONFIG.zoneMinX,
    Math.ceil(playerFront + ARCHER_TURRET_CONFIG.radius + 14)
  );
  const zoneMaxX = Math.min(
    ARCHER_TURRET_CONFIG.zoneMaxX,
    Math.floor(enemyFront - ARCHER_TURRET_CONFIG.radius - 40)
  );
  return { zoneMinX, zoneMaxX };
}

export function canStartTurretConstruction(
  state: GameState,
  structureId: ConstructionStructureId = 'archer_turret'
): { ok: boolean; reason?: 'energy' | 'cooldown' | 'limit' } {
  if (state.phase !== 'BATTLE') {
    return { ok: false, reason: 'cooldown' };
  }
  if ((state.constructionCooldowns?.[structureId] ?? 0) > 0.001) {
    return { ok: false, reason: 'cooldown' };
  }
  if (getActivePlayerTurretCount(state, structureId) >= ARCHER_TURRET_CONFIG.maxActive) {
    return { ok: false, reason: 'limit' };
  }
  if (state.energy + 1e-6 < ARCHER_TURRET_CONFIG.energyCost) {
    return { ok: false, reason: 'energy' };
  }
  return { ok: true };
}

export interface TurretPlacementValidation {
  valid: boolean;
  worldX: number;
  zoneMinX: number;
  zoneMaxX: number;
  reason?: string;
}

export function validateTurretPlacement(
  state: GameState,
  _structureId: ConstructionStructureId,
  rawWorldX: number
): TurretPlacementValidation {
  const cfg = ARCHER_TURRET_CONFIG;
  const { zoneMinX, zoneMaxX } = getTurretConstructionBounds(state);
  const clampedWorldX = Math.max(
    cfg.radius + 8,
    Math.min(state.worldWidth - cfg.radius - 8, rawWorldX)
  );

  const playerFront = getFortressFrontEdge(state.playerFortress);
  const enemyFront = getFortressFrontEdge(state.enemyFortress);
  if (
    clampedWorldX - cfg.radius <= playerFront + 12 ||
    clampedWorldX + cfg.radius >= enemyFront - 12
  ) {
    return {
      valid: false,
      worldX: clampedWorldX,
      zoneMinX,
      zoneMaxX,
      reason: 'Too close to fortress',
    };
  }

  if (clampedWorldX < zoneMinX || clampedWorldX > zoneMaxX) {
    return {
      valid: false,
      worldX: clampedWorldX,
      zoneMinX,
      zoneMaxX,
      reason: 'Outside player build zone',
    };
  }

  for (let i = 0; i < state.playerTurrets.length; i++) {
    const existing = state.playerTurrets[i];
    if (existing.isDestroyed || existing.hp <= 0) continue;
    if (Math.abs(existing.x - clampedWorldX) < cfg.minSpacing) {
      return {
        valid: false,
        worldX: clampedWorldX,
        zoneMinX,
        zoneMaxX,
        reason: 'Too close to another turret',
      };
    }
  }

  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.animState === 'dying' || u.hp <= 0) continue;
    const minClearance = cfg.radius + u.radius + (u.isStructure || u.isNest ? 18 : 6);
    if (Math.abs(u.x - clampedWorldX) < minClearance) {
      return {
        valid: false,
        worldX: clampedWorldX,
        zoneMinX,
        zoneMaxX,
        reason: u.isStructure || u.isNest ? 'Blocked by enemy structure' : 'Blocked by unit',
      };
    }
  }

  return {
    valid: true,
    worldX: clampedWorldX,
    zoneMinX,
    zoneMaxX,
  };
}

function createIdleTurretArcherSlot(): TurretArcherSlot {
  return {
    animState: 'idle',
    animTimer: 0,
    animDuration: 0.24,
    aimAngle: 0,
    facing: 1,
  };
}

export function constructPlayerTurret(
  state: GameState,
  structureId: ConstructionStructureId,
  rawWorldX: number,
  events?: EngineEvents
): boolean {
  if (state.phase !== 'BATTLE') return false;
  const now = performance.now();
  const readyCheck = canStartTurretConstruction(state, structureId);
  if (!readyCheck.ok) {
    state.lastConstructFeedback = {
      structureId,
      ok: false,
      reason: readyCheck.reason,
      timestamp: now,
    };
    events?.onSound?.('deploy_fail');
    return false;
  }

  const placement = validateTurretPlacement(state, structureId, rawWorldX);
  if (!placement.valid) {
    state.lastConstructFeedback = {
      structureId,
      ok: false,
      reason: 'invalid_placement',
      timestamp: now,
    };
    events?.onSound?.('deploy_fail');
    return false;
  }

  const cfg = ARCHER_TURRET_CONFIG;
  state.energy = Math.max(0, state.energy - cfg.energyCost);
  if (state.tradeNetworkReserve > 0) {
    state.tradeNetworkReserve = Math.max(
      0,
      Math.min(state.tradeNetworkReserve, state.energy - state.maxEnergy)
    );
  }
  state.constructionCooldowns[structureId] = cfg.cooldown;

  const turret: PlayerTurretEntity = {
    uid: state.nextUid++,
    id: structureId,
    name: cfg.name,
    faction: 'player',
    x: placement.worldX,
    laneY: cfg.laneY,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    radius: cfg.radius,
    armor: cfg.armor,
    armorType: cfg.armorType,
    baseAttackRange: cfg.attackRange,
    baseDamage: cfg.damage,
    baseFireInterval: cfg.fireInterval,
    attackRange: cfg.attackRange,
    damage: cfg.damage,
    fireInterval: cfg.fireInterval,
    fireCooldown: 0,
    nextShooterIndex: 0,
    targetUid: null,
    targetIsFortress: false,
    archers: [createIdleTurretArcherSlot(), createIdleTurretArcherSlot()],
    hitFlashTimer: 0,
    spawnGlowTimer: 0.5,
    destructionTimer: 0,
    isDestroyed: false,
    upgrades: [],
    elementalType: 'none',
    overchargeCooldown: 0,
    overchargeTimer: 0,
    barrageCooldown: 0,
    barrageBurstFlashTimer: 0,
    upgradeFlashTimer: 0,
  };

  state.playerTurrets.push(turret);
  recalculateArmySynergies(state, {
    emitNotifications: state.phase === 'BATTLE',
    events,
  });
  state.effects.push({
    id: state.nextUid++,
    kind: 'spawn_pillar',
    x: turret.x,
    y: turret.laneY,
    radius: turret.radius * 1.4,
    color: '#38bdf8',
    age: 0,
    duration: 0.5,
  });
  state.floatingTexts.push({
    id: state.nextUid++,
    x: turret.x,
    y: turret.laneY - 78,
    text: 'TURRET BUILT',
    color: '#93c5fd',
    age: 0,
    duration: 0.85,
  });

  state.lastConstructFeedback = {
    structureId,
    ok: true,
    timestamp: now,
  };
  events?.onSound?.('upgrade_confirm');
  return true;
}

function getFortressFrontEdge(fortress: FortressEntity): number {
  return fortress.faction === 'player'
    ? fortress.x + fortress.width * 0.46
    : fortress.x - fortress.width * 0.46;
}

function computeCounterMultiplier(
  counters: CounterRule[],
  targetTags: UnitTag[],
  isStructure = false
): number {
  if (counters.length === 0) return 1;

  if (isStructure) {
    const rule = counters.find((c) => c.targetTag === 'structure');
    return rule ? rule.multiplier : 1;
  }

  let bestAdvantage = 1;
  let hasAdvantage = false;
  let penalty = 1;

  for (const rule of counters) {
    if (rule.targetTag === 'structure') continue;
    if (targetTags.includes(rule.targetTag)) {
      if (rule.multiplier >= 1) {
        bestAdvantage = Math.max(bestAdvantage, rule.multiplier);
        hasAdvantage = true;
      } else {
        penalty = Math.min(penalty, rule.multiplier);
      }
    }
  }

  return hasAdvantage ? bestAdvantage : penalty;
}

function isFortressDamageable(fortress: FortressEntity): boolean {
  if (fortress.isDestroyed || fortress.hp <= 0) return false;
  const minWardedHp = fortress.wardedByBoss ? Math.round(fortress.maxHp * 0.15) : 0;
  return fortress.hp > minWardedHp;
}

function canUnitHitTarget(attacker: UnitEntity, target: UnitEntity): boolean {
  if (target.tags.includes('flying')) {
    // Only ranged, magic, caster, or siege units can hit airborne flying enemies!
    return (
      attacker.behavior === 'ranged_projectile' ||
      attacker.behavior === 'piercing_arrow' ||
      attacker.behavior === 'aoe_magic' ||
      attacker.behavior === 'frost_mage' ||
      attacker.behavior === 'fire_mage' ||
      attacker.behavior === 'storm_mage' ||
      attacker.behavior === 'player_necromancer' ||
      attacker.behavior === 'druid_root' ||
      attacker.behavior === 'holy_cleric' ||
      attacker.behavior === 'siege_artillery' ||
      attacker.behavior === 'hex_caster' ||
      attacker.behavior === 'boss_brood_queen' ||
      attacker.behavior === 'boss_thornbound_matriarch' ||
      attacker.behavior === 'boss_grave_king' ||
      attacker.behavior === 'boss_storm_wyrm' ||
      (attacker.behavior === 'summoner' && attacker.projectileSpeed > 0)
    );
  }
  return true;
}

function isLargeEliteOrBoss(target: UnitEntity): boolean {
  return (
    target.tags.includes('large') ||
    Boolean(target.isBoss) ||
    target.tags.includes('boss') ||
    Boolean(target.auraType) ||
    (target.maxHp >= 260 && !target.isStructure && !target.isNest)
  );
}

function hasMultiTypePlayerEngagement(
  units: readonly UnitEntity[],
  target: UnitEntity
): boolean {
  let firstType: TroopId | null = null;
  for (let i = 0; i < units.length; i++) {
    const p = units[i];
    if (p.faction !== 'player' || p.isTemporarySummon || p.animState === 'dying' || p.hp <= 0) {
      continue;
    }
    const isEngaging =
      p.targetUid === target.uid ||
      Math.abs(p.x - target.x) - p.radius - target.radius <= Math.max(p.attackRange + 35, 95);
    if (!isEngaging) continue;
    if (firstType === null) {
      firstType = p.defId;
    } else if (p.defId !== firstType) {
      return true;
    }
  }
  return false;
}

function grantSynergyShield(
  state: GameState,
  target: UnitEntity,
  maxHpPct: number,
  duration: number
) {
  if (target.faction !== 'player' || target.animState === 'dying' || target.hp <= 0) return;
  const shieldGain = Math.max(2, Math.round(target.maxHp * maxHpPct));
  const maxAllowed = Math.max(
    shieldGain,
    Math.round(target.maxHp * SYNERGY_CAPS.MAX_SHIELD_HP_PCT)
  );
  const nextShield = Math.min(maxAllowed, target.shieldHp + shieldGain);
  if (nextShield <= target.shieldHp && target.shieldDurationTimer >= duration * 0.8) {
    return;
  }
  target.shieldHp = nextShield;
  target.maxShieldHp = Math.max(target.maxShieldHp, nextShield);
  target.shieldDurationTimer = Math.max(target.shieldDurationTimer, duration);

  state.floatingTexts.push({
    id: state.nextUid++,
    x: target.x,
    y: target.laneY + target.yOffset - 46,
    text: `SHIELD +${shieldGain}`,
    color: '#5eead4',
    age: 0,
    duration: 0.65,
  });
}

const PALADIN_DIVINE_PROTECTION_RADIUS = 250;
const PALADIN_DIVINE_PROTECTION_SHIELD_HP = 25;
const PALADIN_DIVINE_PROTECTION_DURATION = 8.0;

function activatePaladinDivineProtection(
  state: GameState,
  paladin: UnitEntity,
  events?: EngineEvents
) {
  if (paladin.hp <= 0 || paladin.animState === 'dying') return;

  paladin.abilityAnimKind = 'divine_protection';
  paladin.abilityAnimDuration = 0.58;
  paladin.abilityAnimTimer = 0.58;

  for (let i = 0; i < state.units.length; i++) {
    const ally = state.units[i];
    if (
      ally.faction !== paladin.faction ||
      ally.hp <= 0 ||
      ally.animState === 'dying' ||
      ally.isStructure
    ) {
      continue;
    }
    const dist = Math.hypot(ally.x - paladin.x, ally.laneY - paladin.laneY);
    if (dist <= PALADIN_DIVINE_PROTECTION_RADIUS) {
      // Non-stacking finite golden shield: never overwrite a stronger active shield
      if (ally.shieldHp < PALADIN_DIVINE_PROTECTION_SHIELD_HP) {
        ally.shieldHp = PALADIN_DIVINE_PROTECTION_SHIELD_HP;
        ally.maxShieldHp = Math.max(ally.maxShieldHp, PALADIN_DIVINE_PROTECTION_SHIELD_HP);
        ally.shieldDurationTimer = PALADIN_DIVINE_PROTECTION_DURATION;
        ally.shieldVisualKind = 'golden';
      } else if (ally.shieldDurationTimer > 0) {
        ally.shieldDurationTimer = Math.max(
          ally.shieldDurationTimer,
          PALADIN_DIVINE_PROTECTION_DURATION
        );
      }
    }
  }

  state.effects.push({
    id: state.nextUid++,
    kind: 'divine_protection_pulse',
    x: paladin.x,
    y: paladin.laneY,
    radius: PALADIN_DIVINE_PROTECTION_RADIUS,
    color: '#fbbf24',
    age: 0,
    duration: 0.6,
  });

  events?.onSound?.('divine_protection');
}

export function activateHolyTankDivineFortress(
  state: GameState,
  caster: UnitEntity,
  events?: EngineEvents
): number {
  if (caster.hp <= 0 || caster.animState === 'dying') return 0;
  const cfg = TROOP_ABILITY_CONFIG.HOLY_TANK_DIVINE_FORTRESS;
  let buffedCount = 0;

  for (let i = 0; i < state.units.length; i++) {
    const ally = state.units[i];
    if (
      ally.faction !== caster.faction ||
      ally.hp <= 0 ||
      ally.animState === 'dying' ||
      ally.isStructure
    ) {
      continue;
    }
    const dist = Math.hypot(ally.x - caster.x, ally.laneY - caster.laneY);
    if (dist <= cfg.radius) {
      // Non-stacking: refresh duration and keep highest active bonus
      ally.divineFortressTimer = cfg.duration;
      ally.divineFortressArmorBonus = Math.max(ally.divineFortressArmorBonus, cfg.armorBonus);
      buffedCount++;
    }
  }

  state.effects.push({
    id: state.nextUid++,
    kind: 'divine_fortress_pulse',
    x: caster.x,
    y: caster.laneY,
    radius: cfg.radius,
    color: '#fbbf24',
    age: 0,
    duration: 0.68,
  });
  state.cameraShake = Math.max(state.cameraShake, 2.4);
  events?.onSound?.('divine_protection');
  return buffedCount;
}

export function activateBattleSupportWarCry(
  state: GameState,
  caster: UnitEntity,
  events?: EngineEvents
): number {
  if (caster.hp <= 0 || caster.animState === 'dying') return 0;
  const cfg = TROOP_ABILITY_CONFIG.BATTLE_SUPPORT_WAR_CRY;
  let buffedCount = 0;

  for (let i = 0; i < state.units.length; i++) {
    const ally = state.units[i];
    if (
      ally.faction !== caster.faction ||
      ally.hp <= 0 ||
      ally.animState === 'dying' ||
      ally.isStructure
    ) {
      continue;
    }
    const dist = Math.hypot(ally.x - caster.x, ally.laneY - caster.laneY);
    if (dist <= cfg.radius) {
      // Non-stacking: refresh duration and keep highest active bonus
      ally.warCryTimer = cfg.duration;
      ally.warCryDamageBonus = Math.max(ally.warCryDamageBonus, cfg.damageBonus);
      buffedCount++;
    }
  }

  state.effects.push({
    id: state.nextUid++,
    kind: 'war_cry_pulse',
    x: caster.x,
    y: caster.laneY,
    radius: cfg.radius,
    color: '#f59e0b',
    age: 0,
    duration: 0.66,
  });
  state.cameraShake = Math.max(state.cameraShake, 2.0);
  events?.onSound?.('bloodrage_roar');
  return buffedCount;
}

export function recalculateArmySynergies(
  state: GameState,
  options?: { emitNotifications?: boolean; events?: EngineEvents }
) {
  const prevTiers = state.synergyRuntime.activeTiers;
  const evalResult = evaluateArmySynergies(state.units, state.playerTurrets);

  if (options?.emitNotifications && state.phase === 'BATTLE') {
    let bestGainSound: SoundEvent | null = null;
    let anySynergyLost = false;

    for (const item of evalResult.items) {
      const prevTier = prevTiers[item.id] ?? 0;
      const nextTier = item.activeTier;
      if (nextTier > prevTier) {
        state.synergyNotifications = state.synergyNotifications.filter(
          (n) => n.synergyId !== item.id
        );
        state.synergyNotifications.push({
          id: state.nextUid++,
          synergyId: item.id,
          name: item.name,
          event: prevTier === 0 ? 'activated' : 'upgraded',
          tier: nextTier,
          summary: item.currentSummary,
          age: 0,
          duration: 3.0,
        });

        if (item.kind === 'special' && prevTier === 0) {
          bestGainSound = 'synergy_special_activate';
        } else if (prevTier > 0 && bestGainSound !== 'synergy_special_activate') {
          bestGainSound = 'synergy_tier_up';
        } else if (!bestGainSound) {
          bestGainSound = 'synergy_basic_activate';
        }
      } else if (prevTier > 0 && nextTier < prevTier) {
        state.synergyNotifications = state.synergyNotifications.filter(
          (n) => n.synergyId !== item.id
        );
        state.synergyNotifications.push({
          id: state.nextUid++,
          synergyId: item.id,
          name: item.name,
          event: 'deactivated',
          tier: nextTier,
          summary:
            nextTier === 0
              ? 'Requirements no longer met'
              : `Reduced to Tier ${(['', 'I', 'II', 'III'] as const)[nextTier]}: ${item.currentSummary}`,
          age: 0,
          duration: 2.5,
        });
        if (nextTier === 0) {
          anySynergyLost = true;
        }
      }
    }
    if (state.synergyNotifications.length > 3) {
      state.synergyNotifications = state.synergyNotifications.slice(-3);
    }

    if (bestGainSound) {
      options.events?.onSound?.(bestGainSound);
    } else if (anySynergyLost) {
      options.events?.onSound?.('synergy_lost');
    }
  }

  state.synergyRuntime.troopCounts = evalResult.troopCounts;
  state.synergyRuntime.structureCounts = evalResult.structureCounts;
  state.synergyRuntime.activeTiers = evalResult.activeTiers;
  state.synergyRuntime.items = evalResult.items;
  state.synergyRuntime.unitModifiersByTroop = evalResult.unitModifiersByTroop;
  state.synergyRuntime.turretModifiersByStructure = evalResult.turretModifiersByStructure;
  state.synergyRuntime.armyModifiers = evalResult.armyModifiers;
  state.synergyRuntime.activeCount = evalResult.activeCount;
  state.synergyRuntime.dirty = false;

  // Apply dynamic Max Command Energy & reconcile anti-duplication economy ledger
  state.maxEnergy = COMMAND_ENERGY_CONFIG.MAX_ENERGY + evalResult.armyModifiers.maxEnergyBonus;
  const { immediateEnergyDelta } = reconcileSynergyEconomyLedger(
    state.synergyRuntime.economyLedger,
    evalResult.armyModifiers
  );
  if (immediateEnergyDelta > 0 && state.phase === 'BATTLE') {
    const hardCeiling = state.maxEnergy + 44;
    const prevEnergy = state.energy;
    state.energy = Math.min(hardCeiling, prevEnergy + immediateEnergyDelta);
    state.tradeNetworkReserve = Math.max(
      state.tradeNetworkReserve,
      Math.max(0, state.energy - state.maxEnergy)
    );
    const actualGain = Math.round(state.energy - prevEnergy);
    if (actualGain > 0) {
      state.floatingTexts.push({
        id: state.nextUid++,
        x: getFortressFrontEdge(state.playerFortress) + 24,
        y: -86,
        text: `+${actualGain} ENERGY`,
        color: '#c084fc',
        age: 0,
        duration: 1.0,
      });
    }
  } else {
    const effectiveCeiling = state.maxEnergy + state.tradeNetworkReserve;
    state.energy = Math.min(effectiveCeiling, state.energy);
  }

  const siegeEscortTier3 = evalResult.activeTiers.siege_escort >= 3;
  const rangedTier3 = evalResult.activeTiers.ranged >= 3;

  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (!rangedTier3 && u.coordinatedVolleyReady) {
      u.coordinatedVolleyReady = false;
    }
    if (u.faction !== 'player' || u.isTemporarySummon || u.animState === 'dying' || u.hp <= 0) continue;
    u.synergyBonuses = { ...evalResult.unitModifiersByTroop[u.defId] };
    if (u.defId === 'siege_engine') {
      u.synergySiegeEscortActive =
        siegeEscortTier3 && hasNearbyEscortAlly(state.units, u, SYNERGY_CAPS.SIEGE_ESCORT_RADIUS);
    } else {
      u.synergySiegeEscortActive = false;
    }
    applyLevelStatsToUnit(u, u.level, false, true);
  }

  for (let i = 0; i < state.playerTurrets.length; i++) {
    const t = state.playerTurrets[i];
    if (t.isDestroyed || t.hp <= 0) continue;
    applyTurretDerivedStats(state, t);
  }
}

export function hasTurretUpgrade(
  turret: PlayerTurretEntity,
  upgradeId: ArcherTurretUpgradeId
): boolean {
  return turret.upgrades.includes(upgradeId);
}

function applyTurretDerivedStats(state: GameState, turret: PlayerTurretEntity): void {
  const tMod = state.synergyRuntime?.turretModifiersByStructure?.[turret.id];
  const synergyAtkSpd = Math.min(SYNERGY_CAPS.MAX_TURRET_ATK_SPD_PCT, tMod?.attackSpeedPct ?? 0);
  const synergyRange = Math.min(SYNERGY_CAPS.MAX_TURRET_RANGE_PCT, tMod?.attackRangePct ?? 0);
  const synergyDmg = Math.min(SYNERGY_CAPS.MAX_TURRET_DMG_PCT, tMod?.damageBonusPct ?? 0);

  const rapidFireBonus = hasTurretUpgrade(turret, 'rapid_fire')
    ? ARCHER_TURRET_UPGRADES.rapid_fire.attackSpeedBonusPct
    : 0;
  const overchargeBonus =
    turret.overchargeTimer > 0 ? ARCHER_TURRET_UPGRADES.overcharge.attackSpeedBonusPct : 0;
  const eagleEyeBonus = hasTurretUpgrade(turret, 'eagle_eye')
    ? ARCHER_TURRET_UPGRADES.eagle_eye.rangeBonusPct
    : 0;
  const heavyDmgBonus = hasTurretUpgrade(turret, 'heavy_arrows')
    ? ARCHER_TURRET_UPGRADES.heavy_arrows.damageBonusPct
    : 0;

  turret.attackRange = Math.round(turret.baseAttackRange * (1 + synergyRange + eagleEyeBonus));
  turret.damage = Number((turret.baseDamage * (1 + synergyDmg + heavyDmgBonus)).toFixed(2));
  turret.fireInterval = Number(
    (turret.baseFireInterval / (1 + synergyAtkSpd + rapidFireBonus + overchargeBonus)).toFixed(4)
  );
}

export function canPurchaseTurretUpgrade(
  state: GameState,
  turretUid: number,
  upgradeId: ArcherTurretUpgradeId
): {
  ok: boolean;
  reason?: 'phase' | 'not_found' | 'destroyed' | 'already_owned' | 'exclusive' | 'energy';
} {
  if (state.phase !== 'BATTLE') {
    return { ok: false, reason: 'phase' };
  }
  const turret = state.playerTurrets.find((t) => t.uid === turretUid);
  if (!turret) {
    return { ok: false, reason: 'not_found' };
  }
  if (turret.isDestroyed || turret.hp <= 0) {
    return { ok: false, reason: 'destroyed' };
  }
  if (hasTurretUpgrade(turret, upgradeId)) {
    return { ok: false, reason: 'already_owned' };
  }
  const cfg = ARCHER_TURRET_UPGRADES[upgradeId];
  if ('exclusiveWith' in cfg && hasTurretUpgrade(turret, cfg.exclusiveWith)) {
    return { ok: false, reason: 'exclusive' };
  }
  if (state.energy + 1e-6 < cfg.energyCost) {
    return { ok: false, reason: 'energy' };
  }
  return { ok: true };
}

export function purchaseTurretUpgrade(
  state: GameState,
  turretUid: number,
  upgradeId: ArcherTurretUpgradeId,
  events?: EngineEvents
): boolean {
  const check = canPurchaseTurretUpgrade(state, turretUid, upgradeId);
  if (!check.ok) {
    events?.onSound?.('deploy_fail');
    return false;
  }

  const turret = state.playerTurrets.find((t) => t.uid === turretUid);
  if (!turret || turret.isDestroyed || turret.hp <= 0) {
    events?.onSound?.('deploy_fail');
    return false;
  }

  const cfg = ARCHER_TURRET_UPGRADES[upgradeId];
  state.energy = Math.max(0, state.energy - cfg.energyCost);
  if (state.tradeNetworkReserve > 0) {
    state.tradeNetworkReserve = Math.max(
      0,
      Math.min(state.tradeNetworkReserve, state.energy - state.maxEnergy)
    );
  }

  turret.upgrades.push(upgradeId);
  turret.upgradeFlashTimer = 0.45;

  if (upgradeId === 'flame_arrows') {
    turret.elementalType = 'flame';
  } else if (upgradeId === 'frost_arrows') {
    turret.elementalType = 'frost';
  } else if (upgradeId === 'reinforced_tower') {
    const mult = 1 + ARCHER_TURRET_UPGRADES.reinforced_tower.maxHpBonusPct;
    const nextMaxHp = Math.round(turret.maxHp * mult);
    const nextHp = Math.min(nextMaxHp, Math.max(1, Math.round(turret.hp * mult)));
    turret.maxHp = nextMaxHp;
    turret.hp = nextHp;
  }

  applyTurretDerivedStats(state, turret);

  if (upgradeId === 'rapid_fire') {
    turret.fireCooldown = Math.min(turret.fireCooldown, turret.fireInterval);
  }

  const pulseColor =
    upgradeId === 'flame_arrows'
      ? '#f97316'
      : upgradeId === 'frost_arrows'
        ? '#38bdf8'
        : upgradeId === 'critical_arrows'
          ? '#fbbf24'
          : '#60a5fa';

  state.effects.push({
    id: state.nextUid++,
    kind: 'aoe_ring',
    x: turret.x,
    y: turret.laneY,
    radius: turret.radius * 1.6,
    color: pulseColor,
    age: 0,
    duration: 0.42,
  });

  events?.onSound?.('upgrade_confirm');
  return true;
}

export function canActivateTurretOvercharge(
  state: GameState,
  turretUid: number
): { ok: boolean; reason?: 'phase' | 'not_found' | 'destroyed' | 'not_owned' | 'active' | 'cooldown' } {
  if (state.phase !== 'BATTLE') return { ok: false, reason: 'phase' };
  const turret = state.playerTurrets.find((t) => t.uid === turretUid);
  if (!turret) return { ok: false, reason: 'not_found' };
  if (turret.isDestroyed || turret.hp <= 0) return { ok: false, reason: 'destroyed' };
  if (!hasTurretUpgrade(turret, 'overcharge')) return { ok: false, reason: 'not_owned' };
  if (turret.overchargeTimer > 0) return { ok: false, reason: 'active' };
  if (turret.overchargeCooldown > 0) return { ok: false, reason: 'cooldown' };
  return { ok: true };
}

export function activateTurretOvercharge(
  state: GameState,
  turretUid: number,
  events?: EngineEvents
): boolean {
  const check = canActivateTurretOvercharge(state, turretUid);
  if (!check.ok) {
    events?.onSound?.('deploy_fail');
    return false;
  }

  const turret = state.playerTurrets.find((t) => t.uid === turretUid);
  if (!turret || turret.isDestroyed || turret.hp <= 0) {
    events?.onSound?.('deploy_fail');
    return false;
  }

  turret.overchargeTimer = ARCHER_TURRET_UPGRADES.overcharge.duration;
  turret.overchargeCooldown = ARCHER_TURRET_UPGRADES.overcharge.cooldown;
  applyTurretDerivedStats(state, turret);
  turret.fireCooldown = Math.min(turret.fireCooldown, turret.fireInterval);

  state.effects.push({
    id: state.nextUid++,
    kind: 'aoe_ring',
    x: turret.x,
    y: turret.laneY - 34,
    radius: turret.radius * 2.1,
    color: '#fbbf24',
    age: 0,
    duration: 0.48,
  });

  events?.onSound?.('upgrade_confirm');
  return true;
}

function hasNearbyEscortAlly(
  units: readonly UnitEntity[],
  unit: UnitEntity,
  radius: number
): boolean {
  for (let i = 0; i < units.length; i++) {
    const ally = units[i];
    if (
      ally.uid !== unit.uid &&
      ally.faction === 'player' &&
      ally.animState !== 'dying' &&
      ally.hp > 0 &&
      (ally.defId === 'tank' || ally.defId === 'swordsman') &&
      Math.abs(ally.x - unit.x) <= radius
    ) {
      return true;
    }
  }
  return false;
}

function getGuaranteedCritMultiplier(attacker?: UnitEntity, override?: number): number {
  if (override !== undefined && Number.isFinite(override) && override > 1) return override;
  return Math.max(1.5, attacker?.critMultiplier || 1.5);
}

function applyDamageToUnit(
  state: GameState,
  target: UnitEntity,
  rawDamage: number,
  knockbackDir: number,
  knockbackForce: number,
  options?: {
    attackType?: AttackType;
    isAoE?: boolean;
    aoeHitIndex?: number;
    isSynergyBonusAttack?: boolean;
    isMagic?: boolean;
    isHazard?: boolean;
    isFixedDot?: boolean;
    isChargeImpact?: boolean;
    isCritHit?: boolean;
    armorPenetration?: number;
    aoeDamageBonus?: number;
    structureDamageBonus?: number;
    buildingDamageMultiplier?: number;
    counterBonusGain?: number;
    sourceCounters?: CounterRule[];
    attackerX?: number;
    attackerDefId?: TroopId;
    attackerUid?: number;
    synergyVsRangedPct?: number;
    synergyVsSupportPct?: number;
    synergyVsLargeEliteBossPct?: number;
    synergyCombinedArmsPct?: number;
    impactX?: number;
    impactY?: number;
    events?: EngineEvents;
  }
): { actualDamage: number; killed: boolean; evaded: boolean } {
  if (target.animState === 'dying' || target.hp <= 0) {
    return { actualDamage: 0, killed: false, evaded: false };
  }

  // Dagger Dancer passive 30% evasion (genuine chance per eligible incoming attack)
  // Assassin & Dagger Pair retain cooldown-based evasive dodge
  const canTryChanceEvade =
    target.faction === 'player' &&
    !target.isTemporarySummon &&
    target.defId === 'blade_dancer' &&
    target.evadeChance > 0 &&
    !options?.isAoE &&
    !options?.isHazard;
  const canTryCooldownEvade =
    target.faction === 'player' &&
    !target.isTemporarySummon &&
    (target.defId === 'assassin' || target.defId === 'dagger_pair') &&
    target.evadeTimer <= 0 &&
    !options?.isAoE &&
    !options?.isHazard;

  const didEvade = canTryChanceEvade
    ? Math.random() < target.evadeChance
    : canTryCooldownEvade;

  if (didEvade) {
    if (canTryCooldownEvade && target.evadeCooldown > 0) {
      target.evadeTimer = target.evadeCooldown;
    }
    target.evadeFlashTimer = 0.28;
    const minEvadeX = getFortressFrontEdge(state.playerFortress) + 4;
    target.x = Math.max(minEvadeX, target.x - 16);
    const [minEvadeY, maxEvadeY] = getUnitLaneBounds(target);
    const stepY = target.laneY > BATTLE_ROAD_CONFIG.ROAD_CENTER_Y ? -14 : 14;
    target.laneY = Math.max(minEvadeY, Math.min(maxEvadeY, target.laneY + stepY));

    state.effects.push({
      id: state.nextUid++,
      kind: 'evade_puff',
      x: target.x,
      y: target.laneY - 18,
      radius: 18,
      color: target.defId === 'blade_dancer' ? '#bae6fd' : target.defId === 'dagger_pair' ? '#fca5a5' : '#cbd5e1',
      age: 0,
      duration: 0.28,
    });
    state.floatingTexts.push({
      id: state.nextUid++,
      x: target.x,
      y: target.laneY - 40,
      text: 'EVADE',
      color: target.defId === 'blade_dancer' ? '#bae6fd' : target.defId === 'dagger_pair' ? '#fca5a5' : '#e2e8f0',
      age: 0,
      duration: 0.55,
    });
    options?.events?.onSound?.('evade_step');

    return { actualDamage: 0, killed: false, evaded: true };
  }

  const targetIsStruct = Boolean(target.isNest || target.isStructure);
  let counterMult = options?.sourceCounters
    ? computeCounterMultiplier(options.sourceCounters, target.tags, targetIsStruct)
    : 1;
  if (counterMult > 1 && options?.counterBonusGain) {
    counterMult += Math.min(STAT_PROGRESSION_CAPS.MAX_COUNTER_BONUS_GAIN, options.counterBonusGain);
  }

  let vulnerabilityMult = 1;
  if (
    target.closeVulnerabilityMultiplier > 1 &&
    options?.attackerX !== undefined &&
    Math.abs(options.attackerX - target.x) - target.radius <= 74
  ) {
    vulnerabilityMult = target.closeVulnerabilityMultiplier;
  }

  // Boss Overheat / Storm Wyrm Landing vulnerability
  if (target.overheatTimer > 0) {
    vulnerabilityMult *= 1.45;
  } else if (target.bossId === 'boss_storm_wyrm' && target.isLanded) {
    vulnerabilityMult *= 1.25;
  }

  // Spearman interrupts charging Cavalry or repels cavalry/beasts
  let interruptedCharge = false;
  if (options?.attackerDefId === 'spearman' && target.tags.includes('cavalry')) {
    if (target.isCharging || target.chargeDistance > 22) {
      target.isCharging = false;
      target.chargeDistance = 0;
      target.chargeTimer = target.chargeCooldown;
    }
    interruptedCharge = true;
  }

  const resolvedAttackType: AttackType =
    options?.attackType ?? (options?.isMagic ? 'magic' : 'normal');
  const isMagicAttack = Boolean(options?.isMagic || resolvedAttackType === 'magic');
  const matrixMult = getAttackArmorMultiplier(resolvedAttackType, target.armorType);

  const isTargetLowHpPlayer =
    target.faction === 'player' &&
    !options?.isHazard &&
    target.hp / Math.max(1, target.maxHp) <= SYNERGY_CAPS.SURVIVORS_LOW_HP_RATIO;
  const lowHpArmor = isTargetLowHpPlayer ? target.synergyBonuses?.lowHpArmorBonus ?? 0 : 0;

  const basePhysArmor = isMagicAttack
    ? (target.armor + lowHpArmor) * 0.2
    : target.armor + target.physicalResistBonus + lowHpArmor;
  const rawArmor = Math.min(
    0.78,
    basePhysArmor +
      (target.armorBuffTimer > 0 ? (isMagicAttack ? 0.08 : 0.16) : 0) +
      (target.divineFortressTimer > 0
        ? isMagicAttack
          ? target.divineFortressArmorBonus * 0.5
          : target.divineFortressArmorBonus
        : 0) +
      (target.armorLockTimer > 0 ? 0.45 : 0)
  );
  const armorPen = Math.max(
    0,
    Math.min(STAT_PROGRESSION_CAPS.MAX_ARMOR_PENETRATION, options?.armorPenetration ?? 0)
  );
  const effectiveArmor = Math.max(0, rawArmor * (1 - armorPen));
  const magicMitigation = isMagicAttack ? target.magicResist : 0;

  const aoeMult =
    options?.isAoE && options?.aoeDamageBonus
      ? 1 + Math.min(STAT_PROGRESSION_CAPS.MAX_AOE_DAMAGE_BONUS, options.aoeDamageBonus)
      : 1;
  const isBuildingTarget =
    target.isNest || target.isStructure || target.tags.includes('structure');
  const structureMult =
    isBuildingTarget && options?.structureDamageBonus
      ? 1 + Math.min(0.36, options.structureDamageBonus)
      : 1;
  const buildingMult =
    isBuildingTarget && options?.buildingDamageMultiplier
      ? options.buildingDamageMultiplier
      : 1;

  let synergyCondBonus = 0;
  if (options?.synergyVsRangedPct && target.tags.includes('ranged')) {
    synergyCondBonus += options.synergyVsRangedPct;
  }
  if (options?.synergyVsSupportPct && target.tags.includes('support')) {
    synergyCondBonus += options.synergyVsSupportPct;
  }
  if (options?.synergyVsLargeEliteBossPct && isLargeEliteOrBoss(target)) {
    synergyCondBonus += options.synergyVsLargeEliteBossPct;
  }
  if (options?.synergyCombinedArmsPct && hasMultiTypePlayerEngagement(state.units, target)) {
    synergyCondBonus += options.synergyCombinedArmsPct;
  }
  const synergyCondMult =
    1 + Math.min(SYNERGY_CAPS.MAX_CONDITIONAL_DAMAGE_BONUS_PCT, synergyCondBonus);

  // Tank Level 4+ Bulwark Guard aura + Synergy incoming DR (base, Formation Masters, Bodyguards, Vanguard Protectors, Survivors)
  let allyCoverMitigation = 0;
  let synergyDmgReduction =
    target.faction === 'player' && !options?.isHazard
      ? (target.synergyBonuses?.damageReductionPct ?? 0) +
        (isTargetLowHpPlayer ? target.synergyBonuses?.lowHpDamageReductionPct ?? 0 : 0)
      : 0;

  if (target.faction === 'player' && !options?.isHazard) {
    const wantFormation = (target.synergyBonuses?.formationDamageReductionPct ?? 0) > 0;
    const wantBodyguard = (target.synergyBonuses?.bodyguardDamageReductionPct ?? 0) > 0;
    const wantVanguard = (target.synergyBonuses?.vanguardDamageReductionPct ?? 0) > 0;
    let hasFormationAlly = false;
    let hasBodyguardAlly = false;
    let hasVanguardInfantry = false;

    for (const ally of state.units) {
      if (
        ally.uid === target.uid ||
        ally.faction !== 'player' ||
        ally.animState === 'dying' ||
        ally.hp <= 0
      ) {
        continue;
      }
      const dist = Math.abs(ally.x - target.x);
      if (
        target.defId !== 'tank' &&
        target.defId !== 'golem' &&
        ally.allyCoverRadius > 0 &&
        ally.allyCoverReduction > 0 &&
        dist <= ally.allyCoverRadius
      ) {
        allyCoverMitigation = Math.max(allyCoverMitigation, ally.allyCoverReduction);
      }
      if (wantFormation && !hasFormationAlly && dist <= SYNERGY_CAPS.FORMATION_COHESION_RADIUS) {
        hasFormationAlly = true;
      }
      if (
        wantBodyguard &&
        !hasBodyguardAlly &&
        (ally.defId === 'tank' || ally.defId === 'swordsman') &&
        dist <= SYNERGY_CAPS.BODYGUARD_RADIUS
      ) {
        hasBodyguardAlly = true;
      }
      if (
        wantVanguard &&
        !hasVanguardInfantry &&
        (ally.defId === 'swordsman' || ally.defId === 'spearman')
      ) {
        hasVanguardInfantry = true;
      }
    }
    allyCoverMitigation = Math.min(
      STAT_PROGRESSION_CAPS.MAX_ALLY_COVER_REDUCTION,
      allyCoverMitigation
    );
    if (hasFormationAlly) {
      synergyDmgReduction += target.synergyBonuses?.formationDamageReductionPct ?? 0;
    }
    if (hasBodyguardAlly) {
      synergyDmgReduction += target.synergyBonuses?.bodyguardDamageReductionPct ?? 0;
    }
    if (hasVanguardInfantry) {
      synergyDmgReduction += target.synergyBonuses?.vanguardDamageReductionPct ?? 0;
    }
  }
  const totalIncomingMitigation = Math.min(
    SYNERGY_CAPS.MAX_TOTAL_MITIGATION_WITH_COVER,
    allyCoverMitigation + Math.min(SYNERGY_CAPS.MAX_DAMAGE_REDUCTION_PCT, synergyDmgReduction)
  );

  const effectiveRaw =
    rawDamage *
    counterMult *
    matrixMult *
    aoeMult *
    structureMult *
    buildingMult *
    synergyCondMult *
    vulnerabilityMult *
    (1 - magicMitigation);
  let mitigated = options?.isFixedDot
    ? Math.max(1, Math.round(rawDamage))
    : Math.max(
        2,
        Math.round(effectiveRaw * (1 - effectiveArmor) * (1 - totalIncomingMitigation))
      );

  // Energy shield absorbs incoming damage first (e.g., Divine Protection, Synergy, Grave King Soul Aegis)
  if (target.shieldHp > 0) {
    const wasGoldenShield = target.shieldVisualKind === 'golden';
    const absorbed = Math.min(target.shieldHp, mitigated);
    target.shieldHp -= absorbed;
    mitigated -= absorbed;
    if (target.shieldHp <= 0) {
      target.shieldHp = 0;
      target.maxShieldHp = 0;
      target.shieldDurationTimer = 0;
      target.shieldVisualKind = undefined;
    }
    if (absorbed > 0 && mitigated <= 0) {
      target.hitFlashTimer = 0.08;
      options?.events?.onSound?.('armor_hit');
      state.floatingTexts.push({
        id: state.nextUid++,
        x: target.x + (Math.random() * 14 - 7),
        y: target.laneY + target.yOffset - 42,
        text: `SHIELD -${absorbed}`,
        color: wasGoldenShield ? '#fbbf24' : '#5eead4',
        age: 0,
        duration: 0.55,
      });
      return { actualDamage: 0, killed: false, evaded: false };
    }
    if (absorbed > 0 && mitigated > 0) {
      state.floatingTexts.push({
        id: state.nextUid++,
        x: target.x + (Math.random() * 12 - 6),
        y: target.laneY + target.yOffset - 44,
        text: `SHIELD -${absorbed}`,
        color: wasGoldenShield ? '#fbbf24' : '#5eead4',
        age: 0,
        duration: 0.52,
      });
    }
  }

  const hpBefore = target.hp;
  target.hp = Math.max(0, target.hp - mitigated);
  const actualDamage = hpBefore - target.hp;
  target.hitFlashTimer = 0.14;
  target.hitReactTimer = 0.16;

  if (actualDamage > 0 && !options?.isHazard) {
    if (options?.isCritHit) {
      options.events?.onSound?.('crit_hit');
    } else if (
      target.armorType === 'heavy' ||
      target.armorBuffTimer > 0 ||
      target.armorLockTimer > 0
    ) {
      options?.events?.onSound?.('armor_hit');
    }
  }

  const effectiveKb =
    knockbackForce * (1 - target.knockbackResistance) + (interruptedCharge ? 22 : 0);
  target.knockbackVel += knockbackDir * effectiveKb;

  // Boss Phase transitions
  if (target.isBoss && target.hp > 0) {
    if (target.bossId === 'boss_black_gate_sovereign') {
      if (target.bossPhase === 1 && target.hp <= target.maxHp * 0.66) {
        target.bossPhase = 2;
        target.bossTelegraphTimer = 0;
        target.bossTelegraphKind = null;
        target.bossTelegraphLabel = null;
        target.bossAbilityTimer = Math.max(target.bossAbilityTimer, 1.4);
        state.cameraShake = 8;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: target.x,
          y: target.yOffset - 84,
          text: 'PHASE 2 — BLACK GATE!',
          color: '#fb923c',
          age: 0,
          duration: 1.4,
          isCrit: true,
        });
        options?.events?.onSound?.('boss_phase');
      }
      if (target.bossPhase < 3 && target.hp <= target.maxHp * 0.33) {
        target.bossPhase = 3;
        if (target.bossTelegraphKind === 'open_black_gate') {
          target.bossPhase2SummonDone = false;
        }
        target.bossTelegraphTimer = 0;
        target.bossTelegraphKind = null;
        target.bossTelegraphLabel = null;
        target.bossAbilityTimer = Math.max(target.bossAbilityTimer, 2.2);
        target.moveSpeed = target.baseMoveSpeed * 1.16;
        target.attackSpeed = target.baseAttackSpeed * 1.18;
        target.attackCycleDuration = 1 / Math.max(0.1, target.attackSpeed);
        state.cameraShake = 10;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: target.x,
          y: target.yOffset - 90,
          text: 'PHASE 3 — SOVEREIGN ENRAGED!',
          color: '#f43f5e',
          age: 0,
          duration: 1.5,
          isCrit: true,
        });
        options?.events?.onSound?.('boss_phase');
      }
    } else if (target.bossPhase === 1 && target.hp <= target.maxHp * 0.55) {
      target.bossPhase = 2;
      target.bossTelegraphTimer = 0;
      target.bossTelegraphKind = null;
      target.bossTelegraphLabel = null;
      target.bossAbilityTimer = Math.max(target.bossAbilityTimer, 2.6);
      state.cameraShake = 8;
      state.floatingTexts.push({
        id: state.nextUid++,
        x: target.x,
        y: target.yOffset - 78,
        text: 'PHASE 2!',
        color: '#facc15',
        age: 0,
        duration: 1.2,
        isCrit: true,
      });
      options?.events?.onSound?.('boss_phase');
    }
  }

  let killed = false;
  if (target.hp <= 0) {
    // Revenant resurrects once!
    if (target.revivesRemaining > 0) {
      target.revivesRemaining -= 1;
      target.hp = Math.round(target.maxHp * 0.48);
      target.hitFlashTimer = 0.25;
      const reviveKbDir = target.faction === 'player' ? -1 : 1;
      target.knockbackVel = reviveKbDir * 18;
      target.attackTimer = 0;
      target.hasFiredThisSwing = false;
      if (target.animState === 'windup' || target.animState === 'attack') {
        target.animState = 'march';
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'necrotic_rise',
        x: target.x,
        y: target.laneY,
        radius: 26,
        color: '#2dd4bf',
        age: 0,
        duration: 0.6,
      });
      state.floatingTexts.push({
        id: state.nextUid++,
        x: target.x,
        y: target.laneY - 46,
        text: 'RISEN!',
        color: '#5eead4',
        age: 0,
        duration: 0.9,
        isCrit: true,
      });
      options?.events?.onSound?.('revive_rise');
    } else {
      killed = true;
      target.animState = 'dying';
      target.deathTimer = target.isBoss ? 0.85 : 0.45;
      target.activeAbilityKind = null;
      target.activeAbilityTimer = 0;
      target.activeAbilityTargetUid = null;
      target.abilityAnimKind = null;
      target.abilityAnimTimer = 0;
      target.stunTimer = 0;
      target.burnTimer = 0;
      target.burnDps = 0;
      target.burnTickAccum = 0;
      target.burnTicksRemaining = 0;
      target.burnSourceUid = null;
      options?.events?.onSound?.('unit_death');

      if (target.faction === 'player') {
        if (!target.isTemporarySummon) {
          state.stats.playerUnitsLost += 1;
          state.synergyRuntime.dirty = true;
        }
      } else {
        state.stats.enemiesDefeated += 1;
        const { spoilsEnergyPerEnemy, spoilsEnergyBattleCap } = state.synergyRuntime.armyModifiers;
        if (spoilsEnergyPerEnemy > 0 && spoilsEnergyBattleCap > 0) {
          const ledger = state.synergyRuntime.economyLedger;
          if (ledger.spoilsEnergyEarned < spoilsEnergyBattleCap) {
            const gain = Math.min(
              spoilsEnergyPerEnemy,
              spoilsEnergyBattleCap - ledger.spoilsEnergyEarned
            );
            if (gain > 0) {
              ledger.spoilsEnergyEarned += gain;
              const prevEnergy = state.energy;
              state.energy = Math.min(
                Math.max(state.maxEnergy, prevEnergy),
                prevEnergy + gain
              );
              const actualGain = Math.round(state.energy - prevEnergy);
              if (actualGain > 0) {
                state.floatingTexts.push({
                  id: state.nextUid++,
                  x: target.x,
                  y: target.laneY + target.yOffset - 50,
                  text: `+${actualGain} ENERGY`,
                  color: '#facc15',
                  age: 0,
                  duration: 0.65,
                });
              }
            }
          }
        }
        if (
          (target.tags.includes('ranged') || target.tags.includes('support')) &&
          state.synergyRuntime.activeTiers.death_from_the_flanks >= 3
        ) {
          for (let i = 0; i < state.units.length; i++) {
            const ally = state.units[i];
            if (
              ally.faction === 'player' &&
              ally.animState !== 'dying' &&
              ally.hp > 0 &&
              (ally.defId === 'assassin' || ally.defId === 'cavalry') &&
              ally.synergyMoveSpdCooldownTimer <= 0
            ) {
              ally.synergyMoveSpdBuffTimer = SYNERGY_CAPS.FLANK_KILL_SPEED_DURATION;
              ally.synergyMoveSpdCooldownTimer = SYNERGY_CAPS.FLANK_KILL_SPEED_COOLDOWN;
              applyLevelStatsToUnit(ally, ally.level, false, true);
              state.floatingTexts.push({
                id: state.nextUid++,
                x: ally.x,
                y: ally.laneY - 40,
                text: 'FLANK +SPD',
                color: '#fda4af',
                age: 0,
                duration: 0.65,
              });
            }
          }
        }
        if (
          target.enemyFaction === 'undead' &&
          target.enemyDefId &&
          !target.isBoss &&
          !target.isTemporarySummon &&
          state.recentFallenUndead.length < 8
        ) {
          state.recentFallenUndead.push(target.enemyDefId);
        }

        if (target.isBoss) {
          state.stats.bossDefeated = true;
          state.enemyFortress.wardedByBoss = false;
          state.cameraShake = 10;
          // Slaying the boss shatters the Keep's ward and deals heavy shockwave damage
          applyDamageToFortress(state, state.enemyFortress, 260, [], options?.events);
        }
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'smoke',
        x: target.x,
        y: target.laneY + target.yOffset - 12,
        radius: target.radius * 1.4,
        color: target.faction === 'player' ? '#93c5fd' : '#fca5a5',
        age: 0,
        duration: 0.5,
      });
    }
  }

  return { actualDamage, killed, evaded: false };
}

function applyDamageToFortress(
  state: GameState,
  fortress: FortressEntity,
  rawDamage: number,
  sourceCounters?: CounterRule[],
  events?: EngineEvents,
  attackerUid?: number,
  structureDamageBonus?: number,
  attackType?: AttackType,
  buildingDamageMultiplier?: number
): number {
  if (fortress.isDestroyed || fortress.hp <= 0) return 0;

  const mult = sourceCounters ? computeCounterMultiplier(sourceCounters, [], true) : 1;
  const armorMatrixMult = attackType ? getAttackArmorMultiplier(attackType, fortress.armorType) : 1;
  const structMult =
    fortress.faction === 'enemy' && structureDamageBonus
      ? 1 + Math.min(0.36, structureDamageBonus)
      : 1;
  const buildingMult =
    fortress.faction === 'enemy' && buildingDamageMultiplier ? buildingDamageMultiplier : 1;
  const dmg = Math.max(
    1,
    Math.round(rawDamage * mult * armorMatrixMult * structMult * buildingMult)
  );

  // If the Enemy Fortress is warded because the Stage Boss hasn't been defeated yet, cap HP at 15%
  const minWardedHp = fortress.wardedByBoss ? Math.round(fortress.maxHp * 0.15) : 0;
  const nextHp = Math.max(minWardedHp, fortress.hp - dmg);
  const actualDmg = fortress.hp - nextHp;

  fortress.hp = nextHp;
  fortress.hitFlashTimer = 0.14;
  fortress.shakeTimer = 0.22;
  state.cameraShake = Math.max(state.cameraShake, mult > 1.5 ? 5.5 : 3.5);

  if (fortress.faction === 'enemy') {
    state.stats.damageToEnemyFortress += actualDmg;
  } else {
    state.stats.damageToPlayerFortress += actualDmg;
  }

  const isFortWarded = Boolean(fortress.wardedByBoss && nextHp <= minWardedHp);
  if (isFortWarded) {
    const frontX = getFortressFrontEdge(fortress) + (fortress.faction === 'enemy' ? 22 : -22);
    const wallY = -58;
    const ox = Math.random() * 24 - 12;
    const oy = Math.random() * 20 - 10;
    state.floatingTexts.push({
      id: state.nextUid++,
      x: frontX + ox,
      y: wallY + oy,
      text: 'BOSS WARDED',
      color: '#fbbf24',
      age: 0,
      duration: 0.9,
      isCrit: false,
    });
  }

  if (actualDmg > 0 && fortress.hp > 0) {
    events?.onSound?.('structure_hit');
  }

  if (fortress.hp <= 0) {
    fortress.isDestroyed = true;
    fortress.destructionTimer = 1.2;
    state.cameraShake = 12;
    events?.onSound?.('fortress_destroy');

    for (let i = 0; i < 6; i++) {
      state.effects.push({
        id: state.nextUid++,
        kind: 'fortress_fire',
        x: fortress.x + (Math.random() * 80 - 40),
        y: -25 - Math.random() * 65,
        radius: 28 + Math.random() * 24,
        color: i % 2 === 0 ? '#f97316' : '#facc15',
        age: 0,
        duration: 0.9 + Math.random() * 0.5,
      });
    }

    if (fortress.faction === 'enemy') {
      state.phase = 'VICTORY';
      events?.onSound?.('victory');
    } else {
      state.phase = 'DEFEAT';
      events?.onSound?.('defeat');
    }
  }

  return actualDmg;
}

function applyDamageToPlayerTurret(
  state: GameState,
  turret: PlayerTurretEntity,
  rawDamage: number,
  options?: {
    attackType?: AttackType;
    isMagic?: boolean;
    sourceCounters?: CounterRule[];
    structureDamageBonus?: number;
    events?: EngineEvents;
  }
): number {
  if (turret.isDestroyed || turret.hp <= 0) return 0;

  const counterMult = options?.sourceCounters
    ? computeCounterMultiplier(options.sourceCounters, ['structure', 'large'], true)
    : 1;
  const resolvedAttackType: AttackType =
    options?.attackType ?? (options?.isMagic ? 'magic' : 'normal');
  const isMagicAttack = Boolean(options?.isMagic || resolvedAttackType === 'magic');
  const matrixMult = getAttackArmorMultiplier(resolvedAttackType, turret.armorType);
  const structMult = options?.structureDamageBonus
    ? 1 + Math.min(0.36, options.structureDamageBonus)
    : 1;
  const effectiveArmor = isMagicAttack ? turret.armor * 0.2 : turret.armor;

  const finalDamage = Math.max(
    1,
    Math.round(rawDamage * counterMult * matrixMult * structMult * (1 - effectiveArmor))
  );
  const prevHp = turret.hp;
  turret.hp = Math.max(0, prevHp - finalDamage);
  const actualDamage = prevHp - turret.hp;
  turret.hitFlashTimer = 0.12;

  if (turret.hp <= 0) {
    turret.hp = 0;
    turret.isDestroyed = true;
    turret.destructionTimer = 0.55;
    turret.targetUid = null;
    turret.targetIsFortress = false;
    turret.overchargeTimer = 0;
    turret.overchargeCooldown = 0;
    turret.barrageCooldown = 0;
    turret.barrageBurstFlashTimer = 0;
    turret.upgradeFlashTimer = 0;
    turret.archers[0].animState = 'idle';
    turret.archers[1].animState = 'idle';
    if (state.selectedTurretUid === turret.uid) {
      state.selectedTurretUid = null;
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'siege_crater',
      x: turret.x,
      y: turret.laneY,
      radius: 40,
      color: '#f97316',
      age: 0,
      duration: 0.45,
    });
    state.effects.push({
      id: state.nextUid++,
      kind: 'smoke',
      x: turret.x,
      y: turret.laneY - 24,
      radius: 34,
      color: '#94a3b8',
      age: 0,
      duration: 0.55,
    });
    state.floatingTexts.push({
      id: state.nextUid++,
      x: turret.x,
      y: turret.laneY - 82,
      text: 'TURRET DESTROYED',
      color: '#fca5a5',
      age: 0,
      duration: 0.95,
    });
    state.synergyRuntime.dirty = true;
    recalculateArmySynergies(state, {
      emitNotifications: state.phase === 'BATTLE',
      events: options?.events,
    });
    options?.events?.onSound?.('structure_hit');
  } else if (actualDamage > 0) {
    options?.events?.onSound?.('armor_hit');
  }

  return actualDamage;
}

function updatePlayerTurrets(state: GameState, dt: number, events?: EngineEvents) {
  if (state.playerTurrets.length === 0) return;

  const enemyFortressEdge = getFortressFrontEdge(state.enemyFortress);
  const enemyFortressDamageable = isFortressDamageable(state.enemyFortress);

  let anyRemoved = false;

  for (let i = 0; i < state.playerTurrets.length; i++) {
    const turret = state.playerTurrets[i];

    if (turret.hitFlashTimer > 0) {
      turret.hitFlashTimer = Math.max(0, turret.hitFlashTimer - dt);
    }
    if (turret.spawnGlowTimer > 0) {
      turret.spawnGlowTimer = Math.max(0, turret.spawnGlowTimer - dt);
    }
    if (turret.upgradeFlashTimer > 0) {
      turret.upgradeFlashTimer = Math.max(0, turret.upgradeFlashTimer - dt);
    }
    if (turret.barrageBurstFlashTimer > 0) {
      turret.barrageBurstFlashTimer = Math.max(0, turret.barrageBurstFlashTimer - dt);
    }
    if (turret.fireCooldown > 0) {
      turret.fireCooldown = Math.max(0, turret.fireCooldown - dt);
    }
    if (turret.overchargeCooldown > 0) {
      turret.overchargeCooldown = Math.max(0, turret.overchargeCooldown - dt);
    }
    if (turret.barrageCooldown > 0) {
      turret.barrageCooldown = Math.max(0, turret.barrageCooldown - dt);
    }
    if (turret.overchargeTimer > 0) {
      turret.overchargeTimer = Math.max(0, turret.overchargeTimer - dt);
      if (turret.overchargeTimer <= 0) {
        applyTurretDerivedStats(state, turret);
      }
    }

    for (let a = 0; a < 2; a++) {
      const slot = turret.archers[a];
      if (slot.animState === 'attack') {
        slot.animTimer = Math.max(0, slot.animTimer - dt);
        if (slot.animTimer <= 0) {
          slot.animState = 'idle';
        }
      }
    }

    if (turret.isDestroyed) {
      turret.destructionTimer = Math.max(0, turret.destructionTimer - dt);
      if (turret.destructionTimer <= 0) {
        anyRemoved = true;
      }
      continue;
    }

    // Acquire living enemies within turret attackRange
    let bestEnemy: UnitEntity | null = null;
    let bestScore = Infinity;
    const enemiesInRange: { unit: UnitEntity; edgeDist: number }[] = [];

    for (let j = 0; j < state.units.length; j++) {
      const u = state.units[j];
      if (u.faction !== 'enemy' || u.animState === 'dying' || u.hp <= 0) continue;
      const edgeDist = Math.abs(u.x - turret.x) - turret.radius - u.radius;
      if (edgeDist > turret.attackRange) continue;
      enemiesInRange.push({ unit: u, edgeDist });
      let score = edgeDist;
      if (turret.targetUid !== null && u.uid === turret.targetUid) {
        score -= 8;
      }
      if (score < bestScore) {
        bestScore = score;
        bestEnemy = u;
      }
    }

    const fortressEdgeDist = Math.abs(enemyFortressEdge - turret.x) - turret.radius;
    const fortressInRange = enemyFortressDamageable && fortressEdgeDist <= turret.attackRange;
    const hasTarget = bestEnemy !== null || fortressInRange;

    if (!hasTarget) {
      turret.targetUid = null;
      turret.targetIsFortress = false;
      for (let a = 0; a < 2; a++) {
        const slot = turret.archers[a];
        if (slot.animState === 'windup') {
          slot.animState = 'idle';
          slot.animTimer = 0;
        }
        if (slot.animState === 'idle') {
          slot.facing = 1;
          slot.aimAngle += (0 - slot.aimAngle) * Math.min(1, dt * 8);
        }
      }
      continue;
    }

    const targetX = bestEnemy ? bestEnemy.x : enemyFortressEdge;
    const targetY = bestEnemy
      ? bestEnemy.laneY + bestEnemy.yOffset - 20
      : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
    const targetAltY = bestEnemy ? bestEnemy.yOffset : 0;

    turret.targetUid = bestEnemy ? bestEnemy.uid : null;
    turret.targetIsFortress = !bestEnemy && fortressInRange;

    // Orient both archers toward the current target
    const platformY = turret.laneY - 56;
    for (let a = 0; a < 2; a++) {
      const slot = turret.archers[a];
      const archerWorldX = turret.x + (a === 0 ? -9 : 9);
      const dx = targetX - archerWorldX;
      const dy = targetY - platformY;
      slot.facing = dx >= 0 ? 1 : -1;
      slot.aimAngle = Math.max(-0.85, Math.min(0.85, Math.atan2(dy, Math.max(18, Math.abs(dx)))));
    }

    const hasHeavy = hasTurretUpgrade(turret, 'heavy_arrows');
    const hasCrit = hasTurretUpgrade(turret, 'critical_arrows');
    const elementalType = turret.elementalType;
    const heavyBonusMult = hasHeavy
      ? 1 + ARCHER_TURRET_UPGRADES.heavy_arrows.bonusVsHeavyArmorPct
      : undefined;
    const flameCfg = ARCHER_TURRET_UPGRADES.flame_arrows;
    const frostCfg = ARCHER_TURRET_UPGRADES.frost_arrows;

    // Auto-trigger Arrow Barrage volley (5 AoE arrows, 14s cooldown, non-overlapping)
    if (hasTurretUpgrade(turret, 'arrow_barrage') && turret.barrageCooldown <= 0) {
      const barrageCfg = ARCHER_TURRET_UPGRADES.arrow_barrage;
      turret.barrageCooldown = barrageCfg.cooldown;
      turret.barrageBurstFlashTimer = 0.35;

      const sortedEnemies =
        enemiesInRange.length > 0
          ? enemiesInRange.slice().sort((a, b) => a.edgeDist - b.edgeDist)
          : [];

      for (let b = 0; b < barrageCfg.arrowCount; b++) {
        const chosenEnemy =
          sortedEnemies.length > 0 ? sortedEnemies[b % sortedEnemies.length].unit : null;
        const spreadX = (b - (barrageCfg.arrowCount - 1) * 0.5) * 16;
        const bStartX = turret.x + (b % 2 === 0 ? -9 : 9);
        const bStartY = platformY - 4;
        const bTargetX = chosenEnemy
          ? chosenEnemy.x + spreadX * 0.45
          : enemyFortressEdge + spreadX * 0.35;
        const bTargetY = chosenEnemy
          ? chosenEnemy.laneY + chosenEnemy.yOffset - 20
          : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
        const bTargetAltY = chosenEnemy ? chosenEnemy.yOffset : 0;
        const bDist = Math.max(24, Math.hypot(bTargetX - bStartX, bTargetY - bStartY));
        const bDuration = Math.max(
          0.24,
          bDist / (ARCHER_TURRET_CONFIG.projectileSpeed * 0.92) + b * 0.045
        );

        state.projectiles.push({
          id: state.nextUid++,
          kind: 'arrow',
          faction: 'player',
          x: bStartX,
          y: bStartY,
          startX: bStartX,
          startY: bStartY,
          targetX: bTargetX,
          targetY: bTargetY,
          targetAltY: bTargetAltY,
          targetUid: chosenEnemy ? chosenEnemy.uid : null,
          targetIsFortress: !chosenEnemy && fortressInRange,
          progress: 0,
          duration: bDuration,
          arcHeight: Math.min(72, 34 + bDist * 0.11),
          damage: Number((turret.damage * barrageCfg.damageMultiplier).toFixed(2)),
          splashRadius: barrageCfg.splashRadius,
          knockbackForce: 7,
          sourceCounters: [],
          attackType: 'piercing',
          bonusVsHeavyArmorMult: heavyBonusMult,
          isTurretArrow: true,
          isTurretBarrage: true,
          isHeavyTurretArrow: hasHeavy,
          isOverchargedArrow: turret.overchargeTimer > 0,
          turretElement: elementalType,
          turretBurnDps: elementalType === 'flame' ? flameCfg.burnDps : undefined,
          turretBurnDuration: elementalType === 'flame' ? flameCfg.burnDuration : undefined,
          turretBurnTicks: elementalType === 'flame' ? flameCfg.burnTicks : undefined,
          turretSlowPct: elementalType === 'frost' ? frostCfg.slowPct : undefined,
          turretSlowDuration: elementalType === 'frost' ? frostCfg.slowDuration : undefined,
          turretSourceUid: turret.uid,
        });
      }
      // Show both archers releasing the coordinated volley
      for (let a = 0; a < 2; a++) {
        turret.archers[a].animState = 'attack';
        turret.archers[a].animDuration = 0.28;
        turret.archers[a].animTimer = 0.28;
      }
      events?.onSound?.('arrow_shot');
    }

    // Strict alternating arrow firing on exact fireInterval (scaled by Rapid Fire, Overcharge & synergies)
    if (turret.fireCooldown <= 1e-5) {
      const shooterIdx = turret.nextShooterIndex;
      const shooterSlot = turret.archers[shooterIdx];
      const startX = turret.x + (shooterIdx === 0 ? -9 : 9) + shooterSlot.facing * 8;
      const startY = platformY;
      const dist = Math.max(20, Math.hypot(targetX - startX, targetY - startY));
      const duration = Math.max(0.16, dist / ARCHER_TURRET_CONFIG.projectileSpeed);
      const isCrit = hasCrit && Math.random() < ARCHER_TURRET_UPGRADES.critical_arrows.critChance;
      const shotDamage = isCrit
        ? Number((turret.damage * ARCHER_TURRET_UPGRADES.critical_arrows.critMultiplier).toFixed(2))
        : turret.damage;

      state.projectiles.push({
        id: state.nextUid++,
        kind: 'arrow',
        faction: 'player',
        x: startX,
        y: startY,
        startX,
        startY,
        targetX,
        targetY,
        targetAltY,
        targetUid: bestEnemy ? bestEnemy.uid : null,
        targetIsFortress: !bestEnemy && fortressInRange,
        progress: 0,
        duration,
        arcHeight: Math.min(34, dist * 0.08),
        damage: shotDamage,
        splashRadius: 0,
        knockbackForce: 5,
        sourceCounters: [],
        attackType: 'piercing',
        isCritHit: isCrit,
        bonusVsHeavyArmorMult: heavyBonusMult,
        isTurretArrow: true,
        isHeavyTurretArrow: hasHeavy,
        isOverchargedArrow: turret.overchargeTimer > 0,
        turretElement: elementalType,
        turretBurnDps: elementalType === 'flame' ? flameCfg.burnDps : undefined,
        turretBurnDuration: elementalType === 'flame' ? flameCfg.burnDuration : undefined,
        turretBurnTicks: elementalType === 'flame' ? flameCfg.burnTicks : undefined,
        turretSlowPct: elementalType === 'frost' ? frostCfg.slowPct : undefined,
        turretSlowDuration: elementalType === 'frost' ? frostCfg.slowDuration : undefined,
        turretSourceUid: turret.uid,
      });

      shooterSlot.animState = 'attack';
      shooterSlot.animDuration = Math.min(0.22, Math.max(0.1, turret.fireInterval * 0.45));
      shooterSlot.animTimer = shooterSlot.animDuration;

      turret.fireCooldown = turret.fireInterval;
      turret.nextShooterIndex = shooterIdx === 0 ? 1 : 0;
      events?.onSound?.('arrow_shot');
    } else if (turret.fireCooldown <= 0.26) {
      const nextIdx = turret.nextShooterIndex;
      const nextSlot = turret.archers[nextIdx];
      if (nextSlot.animState === 'idle') {
        nextSlot.animState = 'windup';
        nextSlot.animDuration = Math.max(0.1, turret.fireCooldown);
        nextSlot.animTimer = turret.fireCooldown;
      } else if (nextSlot.animState === 'windup') {
        nextSlot.animTimer = turret.fireCooldown;
      }
    }
  }

  if (anyRemoved) {
    state.playerTurrets = state.playerTurrets.filter(
      (t) => !(t.isDestroyed && t.destructionTimer <= 0)
    );
  }
}

function resolveTurretHeavyBonus(proj: ProjectileEntity, target: UnitEntity): number {
  if (!proj.isTurretArrow || !proj.bonusVsHeavyArmorMult) return 1;
  const isHeavyTarget =
    target.armorType === 'heavy' ||
    target.armorType === 'fortified' ||
    target.tags.includes('heavy_armor');
  return isHeavyTarget ? proj.bonusVsHeavyArmorMult : 1;
}

function applyTurretArrowHitEffects(
  state: GameState,
  proj: ProjectileEntity,
  target: UnitEntity,
  evaded: boolean,
  events?: EngineEvents
): void {
  if (!proj.isTurretArrow) return;

  const fxX = target.x;
  const fxY = target.laneY + target.yOffset - 20;

  if (!evaded && target.animState !== 'dying' && target.hp > 0) {
    if (proj.turretElement === 'flame' && proj.turretBurnDps && proj.turretBurnDuration) {
      const burnDps = proj.turretBurnDps;
      const burnDur = proj.turretBurnDuration;
      const burnTicks = proj.turretBurnTicks ?? 3;
      if (target.burnTimer <= 0) {
        target.burnTickAccum = 0;
        target.burnDps = burnDps;
        target.burnTimer = burnDur;
        target.burnTicksRemaining = burnTicks;
        target.burnSourceUid = proj.turretSourceUid ?? null;
      } else if (target.burnDps <= burnDps) {
        target.burnDps = burnDps;
        target.burnTimer = Math.max(target.burnTimer, burnDur);
        target.burnTicksRemaining = Math.min(burnTicks, Math.max(target.burnTicksRemaining ?? 0, burnTicks));
        target.burnSourceUid = proj.turretSourceUid ?? target.burnSourceUid;
      }
    } else if (proj.turretElement === 'frost' && proj.turretSlowPct && proj.turretSlowDuration) {
      target.chillTimer = Math.max(target.chillTimer, proj.turretSlowDuration);
      target.chillSlowPct = Math.max(target.chillSlowPct, proj.turretSlowPct);
    }
  }

  if (proj.isCritHit) {
    state.effects.push({
      id: state.nextUid++,
      kind: 'aoe_ring',
      x: fxX,
      y: fxY,
      radius: 22,
      color: '#fbbf24',
      age: 0,
      duration: 0.24,
    });
    state.effects.push({
      id: state.nextUid++,
      kind: 'hit_spark',
      x: fxX,
      y: fxY,
      radius: 24,
      color: '#fde047',
      age: 0,
      duration: 0.26,
    });
  } else if (proj.turretElement === 'flame') {
    state.effects.push({
      id: state.nextUid++,
      kind: 'burn_burst',
      x: fxX,
      y: fxY,
      radius: 17,
      color: '#f97316',
      age: 0,
      duration: 0.24,
    });
  } else if (proj.turretElement === 'frost') {
    events?.onSound?.('frost_hit');
    state.effects.push({
      id: state.nextUid++,
      kind: 'frost_shatter',
      x: fxX,
      y: fxY,
      radius: 16,
      color: '#7dd3fc',
      age: 0,
      duration: 0.24,
    });
  } else if (proj.isHeavyTurretArrow) {
    state.effects.push({
      id: state.nextUid++,
      kind: 'aoe_ring',
      x: fxX,
      y: fxY,
      radius: 17,
      color: '#cbd5e1',
      age: 0,
      duration: 0.22,
    });
    state.effects.push({
      id: state.nextUid++,
      kind: 'hit_spark',
      x: fxX,
      y: fxY,
      radius: 22,
      color: '#fed7aa',
      age: 0,
      duration: 0.24,
    });
  } else if (proj.isOverchargedArrow) {
    state.effects.push({
      id: state.nextUid++,
      kind: 'hit_spark',
      x: fxX,
      y: fxY,
      radius: 18,
      color: '#fde047',
      age: 0,
      duration: 0.2,
    });
  }
}

function beginContinuousReinforcements(
  state: GameState,
  stage: ReturnType<typeof getStageById>,
  livingNonStructureEnemies: number
) {
  const rt = state.waveRuntime;
  const rank = getEnemyRankForLevel(stage.stageNumber);
  rt.allWavesCompleted = true;
  rt.reinforcementActive = true;
  rt.reinforcementCycle = 0;
  rt.reinforcementQueue = [];
  // Short breath after the final scheduled wave; faster if the field is already nearly clear
  rt.reinforcementTimer = livingNonStructureEnemies <= 3 ? 2.2 : 4.2;
  rt.reinforcementSpawnCooldown = 0;
  rt.bannerText = 'Reinforcements Incoming';
  rt.bannerSubtext = `${stage.factionName} (Rank ${rank.rank} · ${rank.label}) presses the siege!`;
  rt.bannerTimer = 3.0;
}

function updateWaveDirector(state: GameState, dt: number, events?: EngineEvents) {
  const stage = getStageById(state.stageId);
  const rt = state.waveRuntime;

  if (rt.bannerTimer > 0) {
    rt.bannerTimer = Math.max(0, rt.bannerTimer - dt);
  }

  // Track living foes (excluding stationary defensive structures for reinforcement pacing)
  let livingEnemies = 0;
  let livingNonStructureEnemies = 0;
  let hasForwardPlayer = false;
  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.animState === 'dying') continue;
    if (u.faction === 'enemy') {
      livingEnemies++;
      if (!u.isStructure) {
        livingNonStructureEnemies++;
      }
    } else if (!hasForwardPlayer && u.x > WORLD_CONFIG.ENEMY_FORTRESS_X - 420) {
      hasForwardPlayer = true;
    }
  }
  const playerForward = livingEnemies <= 1 && hasForwardPlayer;

  const hpScale =
    DIFFICULTY_PRESETS[state.difficulty].enemyHpScale * (stage.enemyWaveHpMultiplier ?? 1);
  const dmgScale = stage.enemyWaveDamageMultiplier ?? 1;

  // Continuous reinforcement phase — runs automatically until the enemy fortress falls
  if (rt.allWavesCompleted || rt.reinforcementActive) {
    if (!rt.reinforcementActive) {
      beginContinuousReinforcements(state, stage, livingNonStructureEnemies);
    }

    // Soft population throttling: slows cadence when crowded, pauses briefly at ceiling, never locks out
    const SOFT_CEILING = 34;
    if (livingNonStructureEnemies >= SOFT_CEILING) {
      rt.reinforcementSpawnCooldown = Math.max(rt.reinforcementSpawnCooldown, 0.45);
      rt.reinforcementTimer = Math.max(rt.reinforcementTimer, 0.65);
      return;
    }

    const cadenceRate =
      livingNonStructureEnemies < 6
        ? 1.85
        : livingNonStructureEnemies < 16
          ? 1.0
          : livingNonStructureEnemies < 24
            ? 0.6
            : 0.3;

    if (rt.reinforcementQueue.length > 0) {
      rt.reinforcementSpawnCooldown -= dt * cadenceRate;
      if (rt.reinforcementSpawnCooldown <= 0) {
        const nextEnemyId = rt.reinforcementQueue.shift()!;
        const def = ENEMY_UNITS[nextEnemyId];
        // Never duplicate bosses or structures during continuous reinforcement
        if (def && !def.isBoss && !def.isStructure) {
          spawnEnemyUnit(state, nextEnemyId, undefined, hpScale, dmgScale);
        }
        rt.reinforcementSpawnCooldown = livingNonStructureEnemies < 6 ? 1.05 : 1.55;
      }
      return;
    }

    rt.reinforcementTimer -= dt * cadenceRate;
    if (rt.reinforcementTimer <= 0) {
      rt.reinforcementCycle += 1;
      const squad = buildReinforcementSquad(
        stage.enemyFaction,
        rt.reinforcementCycle,
        stage.stageNumber
      );
      rt.reinforcementQueue = squad;
      rt.reinforcementSpawnCooldown = 0;
      rt.reinforcementTimer = getReinforcementBaseInterval(
        rt.reinforcementCycle,
        stage.stageNumber
      );
      state.stats.waveNumber = stage.waves.length + rt.reinforcementCycle;

      if (rt.reinforcementCycle > 1 && rt.reinforcementCycle % 3 === 1) {
        const rank = getEnemyRankForLevel(stage.stageNumber);
        rt.bannerText = `Reinforcement Wave +${rt.reinforcementCycle}`;
        rt.bannerSubtext = `${stage.factionName} · Rank ${rank.rank} ${rank.label}`;
        rt.bannerTimer = 2.4;
      }
    }
    return;
  }

  const wave = stage.waves[rt.currentWaveIndex];
  if (!wave) {
    beginContinuousReinforcements(state, stage, livingNonStructureEnemies);
    return;
  }

  if (rt.inIntermission) {
    const speedUp = playerForward ? 2.6 : 1;
    rt.intermissionTimer -= dt * speedUp;
    if (rt.intermissionTimer <= 0) {
      rt.inIntermission = false;
      rt.groupIndex = 0;
      rt.spawnedInGroup = 0;
      rt.groupDelayTimer = wave.groups[0]?.delayBeforeGroup ?? 0;
      rt.spawnCooldown = 0;
      state.stats.waveNumber = wave.waveNumber;
      rt.bannerText = wave.isBossWave ? `BOSS: ${wave.title}` : `Wave ${wave.waveNumber}: ${wave.title}`;
      rt.bannerSubtext = wave.subtitle;
      rt.bannerTimer = wave.isBossWave ? 3.8 : 2.8;
      if (wave.isBossWave) {
        events?.onSound?.('boss_phase');
      }
    }
    return;
  }

  const group = wave.groups[rt.groupIndex];
  if (!group) {
    // Advance to next scheduled wave, or transition seamlessly into continuous reinforcements
    if (rt.currentWaveIndex + 1 < stage.waves.length) {
      rt.currentWaveIndex += 1;
      rt.inIntermission = true;
      rt.intermissionTimer = stage.waves[rt.currentWaveIndex].pauseBeforeWave;
    } else {
      beginContinuousReinforcements(state, stage, livingNonStructureEnemies);
    }
    return;
  }

  if (rt.groupDelayTimer > 0) {
    rt.groupDelayTimer -= dt;
    return;
  }

  rt.spawnCooldown -= dt;
  if (rt.spawnCooldown <= 0) {
    const spawned = spawnEnemyUnit(state, group.enemyId, undefined, hpScale, dmgScale);
    if (spawned.isBoss) {
      rt.bossSpawned = true;
    }
    rt.spawnedInGroup += 1;
    if (rt.spawnedInGroup >= group.count) {
      rt.groupIndex += 1;
      rt.spawnedInGroup = 0;
      const nextGroup = wave.groups[rt.groupIndex];
      rt.groupDelayTimer = nextGroup ? nextGroup.delayBeforeGroup : 0;
      rt.spawnCooldown = 0;
    } else {
      rt.spawnCooldown = group.interval;
    }
  }
}

function updateEnemyAuras(state: GameState) {
  const enemies = state.units.filter((u) => u.faction === 'enemy' && u.animState !== 'dying');
  for (const source of enemies) {
    if (!source.auraType || source.auraRadius <= 0) continue;
    for (const ally of enemies) {
      if (ally.uid === source.uid) continue;
      if (Math.abs(ally.x - source.x) <= source.auraRadius) {
        if (source.auraType === 'armor') ally.armorBuffTimer = 0.28;
        else if (source.auraType === 'damage') ally.damageBuffTimer = 0.28;
        else if (source.auraType === 'speed') ally.speedBuffTimer = 0.28;
      }
    }
  }
}

function updateHazards(state: GameState, dt: number) {
  const active: typeof state.hazards = [];
  for (const hz of state.hazards) {
    hz.age += dt;
    if (hz.age >= hz.duration) continue;

    hz.tickAccum += dt;
    if (hz.tickAccum >= 0.5) {
      hz.tickAccum -= 0.5;
      for (let i = 0; i < state.units.length; i++) {
        const pu = state.units[i];
        if (pu.faction !== 'player' || pu.animState === 'dying') continue;
        if (Math.abs(pu.x - hz.x) <= hz.radius + pu.radius) {
          applyDamageToUnit(state, pu, hz.dps * 0.5, 0, 0, {
            attackType: 'magic',
            isMagic: true,
            isAoE: true,
            isHazard: true,
          });
        }
      }
    }
    active.push(hz);
  }
  state.hazards = active;
}

function updateFortressDefense(
  state: GameState,
  fortress: FortressEntity,
  dt: number,
  events?: EngineEvents
) {
  if (fortress.hitFlashTimer > 0) fortress.hitFlashTimer = Math.max(0, fortress.hitFlashTimer - dt);
  if (fortress.shakeTimer > 0) fortress.shakeTimer = Math.max(0, fortress.shakeTimer - dt);

  if (fortress.isDestroyed) return;

  fortress.defenseTimer = Math.max(0, fortress.defenseTimer - dt);

  const hostileFaction: Faction = fortress.faction === 'player' ? 'enemy' : 'player';
  const frontEdge = getFortressFrontEdge(fortress);

  let closestTarget: UnitEntity | null = null;
  let bestDist = Infinity;

  for (const unit of state.units) {
    if (unit.faction !== hostileFaction || unit.animState === 'dying' || unit.hp <= 0) continue;
    const dist = Math.abs(unit.x - frontEdge) - unit.radius;
    if (dist <= fortress.defenseRange && dist < bestDist) {
      bestDist = dist;
      closestTarget = unit;
    }
  }

  if (closestTarget) {
    const startY = -81;
    const dx = closestTarget.x - fortress.x;
    const dy = closestTarget.laneY + closestTarget.yOffset - 12 - startY;
    fortress.turretAngle = Math.atan2(dy, dx);

    if (fortress.defenseTimer <= 0) {
      fortress.defenseTimer = Number(Math.max(0.45, fortress.defenseCooldown).toFixed(2));
      const startX = fortress.x + (fortress.faction === 'player' ? 28 : -28);
      const dist = Math.hypot(
        closestTarget.x - startX,
        closestTarget.laneY + closestTarget.yOffset - 18 - startY
      );
      const duration = Math.max(0.18, dist / 520);

      state.projectiles.push({
        id: state.nextUid++,
        kind: 'fortress_bolt',
        faction: fortress.faction,
        x: startX,
        y: startY,
        startX,
        startY,
        targetX: closestTarget.x,
        targetY: closestTarget.laneY + closestTarget.yOffset - 18,
        targetAltY: closestTarget.yOffset,
        targetUid: closestTarget.uid,
        targetIsFortress: false,
        progress: 0,
        duration,
        arcHeight: 24,
        damage: fortress.defenseDamage * fortress.upgrade.defenseDamageMultiplier,
        splashRadius: 0,
        knockbackForce: 14,
        sourceCounters: [],
        attackType: fortress.defenseAttackType,
      });

      events?.onSound?.('fortress_shot');
    }
  } else {
    const restAngle = fortress.faction === 'player' ? -0.1 : Math.PI + 0.1;
    fortress.turretAngle += (restAngle - fortress.turretAngle) * Math.min(1, dt * 4);
  }
}

function updateBossBehavior(
  state: GameState,
  boss: UnitEntity,
  hostiles: UnitEntity[],
  dt: number,
  events?: EngineEvents
): boolean {
  // Handle active telegraph windup
  if (boss.bossTelegraphKind && boss.bossTelegraphTimer > 0) {
    boss.bossTelegraphTimer -= dt;
    boss.animState = 'windup';

    // Track moving Execution Mark target position smoothly during mark warning
    if (boss.bossTelegraphKind === 'execution_mark' && boss.bossTelegraphTargetUid) {
      const marked = hostiles.find(
        (h) => h.uid === boss.bossTelegraphTargetUid && h.animState !== 'dying' && h.hp > 0
      );
      if (marked) {
        boss.bossTelegraphTargetX = marked.x;
      }
    }

    // Abyssal Tyrant's Gravitational Rupture pulls nearby ground troops inward during charge
    if (boss.bossTelegraphKind === 'gravitational_rupture') {
      const center = boss.bossTelegraphTargetX;
      const pullRadius = Math.max(125, boss.bossTelegraphRadius + 30);
      const minX = getFortressFrontEdge(state.playerFortress) + 12;
      const maxX = getFortressFrontEdge(state.enemyFortress) - 12;
      for (const foe of hostiles) {
        if (foe.animState === 'dying' || foe.hp <= 0 || foe.isStructure || foe.isBoss) continue;
        if (foe.tags.includes('flying')) continue;
        const dx = center - foe.x;
        const absDx = Math.abs(dx);
        if (absDx > 8 && absDx <= pullRadius) {
          const resist = Math.min(0.75, foe.knockbackResistance * 0.75);
          const pullSpeed = 52 * (1 - resist);
          foe.x = Math.max(minX, Math.min(maxX, foe.x + Math.sign(dx) * pullSpeed * dt));
        }
      }
    }

    if (boss.bossTelegraphTimer <= 0) {
      executeBossAbility(state, boss, hostiles, events);
      boss.bossTelegraphKind = null;
      boss.bossTelegraphLabel = null;
      boss.bossTelegraphTargetUid = null;
      boss.animState = 'attack';
      boss.attackTimer = 0.45;
      boss.hasFiredThisSwing = true;
    }
    return true;
  }

  // Storm Wyrm Flight <-> Landing cycle
  if (boss.bossId === 'boss_storm_wyrm') {
    boss.flightStateTimer -= dt;
    if (boss.flightStateTimer <= 0) {
      if (!boss.isLanded) {
        boss.isLanded = true;
        boss.yOffset = 0;
        boss.tags = boss.tags.filter((t) => t !== 'flying');
        boss.flightStateTimer = 5.2;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: boss.x,
          y: -52,
          text: 'LANDED — VULNERABLE!',
          color: '#fde047',
          age: 0,
          duration: 1.0,
          isCrit: true,
        });
      } else {
        boss.isLanded = false;
        boss.yOffset = -66;
        if (!boss.tags.includes('flying')) boss.tags.push('flying');
        boss.flightStateTimer = boss.bossPhase >= 2 ? 8.5 : 9.5;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: boss.x,
          y: -96,
          text: 'TAKING FLIGHT',
          color: '#a855f7',
          age: 0,
          duration: 0.9,
        });
      }
    }
  }

  // Boss special ability trigger
  boss.bossAbilityTimer -= dt;
  const livingHostiles = hostiles.filter((h) => h.animState !== 'dying' && h.hp > 0);
  const engageCheckRange = boss.bossId === 'boss_black_gate_sovereign' && boss.bossPhase >= 2 && !boss.bossPhase2SummonDone ? 700 : 340;
  const hasNearbyEnemy =
    livingHostiles.some((h) => Math.abs(h.x - boss.x) <= engageCheckRange) ||
    state.playerTurrets.some((t) => !t.isDestroyed && t.hp > 0 && Math.abs(t.x - boss.x) <= engageCheckRange);

  if (boss.bossAbilityTimer <= 0 && hasNearbyEnemy && boss.overheatTimer <= 0) {
    startBossTelegraph(state, boss, livingHostiles, events);
    return true;
  }

  return false;
}

function startBossTelegraph(
  state: GameState,
  boss: UnitEntity,
  hostiles: UnitEntity[],
  events?: EngineEvents
) {
  const phase2 = boss.bossPhase >= 2;
  const phase3 = boss.bossPhase === 3;
  const recoveryBase = phase3 ? 4.4 : phase2 ? 5.2 : 6.0;
  boss.bossAbilityTimer = recoveryBase;

  const frontEnemy = hostiles.reduce<UnitEntity | null>(
    (best, h) => (!best || h.x > best.x ? h : best),
    null
  );
  const rangedOrMidTarget =
    hostiles.find(
      (h) =>
        (h.tags.includes('ranged') || (h.tags.includes('support') && !h.tags.includes('melee'))) &&
        Math.abs(h.x - boss.x) <= 340
    ) ?? frontEnemy;
  const targetX = frontEnemy ? frontEnemy.x : boss.x - 95;
  const minPlayableBossX = getFortressFrontEdge(state.playerFortress) + boss.radius + 12;

  const targetLaneY = frontEnemy ? frontEnemy.laneY : BATTLE_ROAD_CONFIG.ROAD_CENTER_Y;
  const roadCenterY = BATTLE_ROAD_CONFIG.ROAD_CENTER_Y;

  if (boss.bossId === 'boss_ashen_hound') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const leapX = Math.max(
        minPlayableBossX + 8,
        Math.min(boss.x - 36, rangedOrMidTarget ? rangedOrMidTarget.x : boss.x - 135)
      );
      const leapY = rangedOrMidTarget ? rangedOrMidTarget.laneY : roadCenterY;
      boss.bossTelegraphKind = 'shadow_pounce';
      boss.bossTelegraphLabel = 'Shadow Pounce';
      boss.bossTelegraphDuration = 1.25;
      boss.bossTelegraphTargetX = leapX;
      boss.bossTelegraphRadius = 64;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: leapX,
        y: leapY,
        radius: 64,
        color: '#fb923c',
        age: 0,
        duration: 1.25,
      });
    } else {
      const biteX = Math.max(minPlayableBossX, boss.x - 42);
      boss.bossTelegraphKind = 'ember_bite';
      boss.bossTelegraphLabel = 'Ashen Rend';
      boss.bossTelegraphDuration = 0.95;
      boss.bossTelegraphTargetX = biteX;
      boss.bossTelegraphRadius = 56;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: biteX,
        y: targetLaneY,
        radius: 56,
        color: '#f97316',
        age: 0,
        duration: 0.95,
      });
    }
  } else if (boss.bossId === 'boss_iron_juggernaut') {
    const cycleLen = phase2 ? 3 : 2;
    const slot = boss.bossAbilityIndex % cycleLen;
    boss.bossAbilityIndex = (slot + 1) % cycleLen;
    if (slot === 0) {
      boss.bossTelegraphKind = 'ground_slam';
      boss.bossTelegraphLabel = 'Cataclysm Hammer';
      boss.bossTelegraphDuration = 1.15;
      boss.bossTelegraphTargetX = Math.max(minPlayableBossX - 24, boss.x - 42);
      boss.bossTelegraphRadius = 95;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: boss.bossTelegraphTargetX,
        y: roadCenterY,
        radius: 95,
        color: '#f97316',
        age: 0,
        duration: 1.15,
      });
    } else if (slot === 1) {
      boss.bossTelegraphKind = 'armor_lock';
      boss.bossTelegraphLabel = 'Armor Lock';
      boss.bossTelegraphDuration = 0.85;
      boss.bossTelegraphTargetX = boss.x;
      boss.bossTelegraphRadius = 40;
    } else {
      boss.bossTelegraphKind = 'siege_charge';
      boss.bossTelegraphLabel = 'Siege Charge';
      boss.bossTelegraphDuration = 1.25;
      boss.bossTelegraphTargetX = Math.min(boss.x, Math.max(minPlayableBossX, boss.x - 160));
      boss.bossTelegraphRadius = 90;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: (boss.x + boss.bossTelegraphTargetX) * 0.5,
        y: roadCenterY,
        radius: 90,
        color: '#ef4444',
        age: 0,
        duration: 1.25,
      });
    }
  } else if (boss.bossId === 'boss_thornbound_matriarch') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const rootX1 = Math.max(minPlayableBossX, targetX);
      const backTarget = hostiles.find(
        (h) => Math.abs(h.x - rootX1) >= 85 && Math.abs(h.x - boss.x) <= 320
      );
      const rootX2 = phase2 && backTarget ? backTarget.x : undefined;
      boss.bossTelegraphKind = 'grasping_roots';
      boss.bossTelegraphLabel = 'Grasping Roots';
      boss.bossTelegraphDuration = 1.25;
      boss.bossTelegraphTargetX = rootX1;
      boss.bossTelegraphTargetX2 = rootX2;
      boss.bossTelegraphRadius = 68;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: rootX1,
        y: roadCenterY,
        radius: 68,
        color: '#4ade80',
        age: 0,
        duration: 1.25,
      });
      if (rootX2 !== undefined) {
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: rootX2,
          y: roadCenterY,
          radius: 64,
          color: '#4ade80',
          age: 0,
          duration: 1.25,
        });
      }
    } else {
      boss.bossTelegraphKind = 'thorn_volley';
      boss.bossTelegraphLabel = 'Briar Volley';
      boss.bossTelegraphDuration = 1.05;
      boss.bossTelegraphTargetX = targetX;
      boss.bossTelegraphRadius = 60;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: targetX,
        y: targetLaneY,
        radius: 60,
        color: '#a3e635',
        age: 0,
        duration: 1.05,
      });
    }
  } else if (boss.bossId === 'boss_brood_queen') {
    const slot = boss.bossAbilityIndex % 3;
    boss.bossAbilityIndex = (slot + 1) % 3;
    if (slot === 0) {
      boss.bossTelegraphKind = 'summon_brood';
      boss.bossTelegraphLabel = 'Brood Spawn';
      boss.bossTelegraphDuration = 1.0;
      boss.bossTelegraphTargetX = boss.x - 42;
      boss.bossTelegraphRadius = 46;
    } else if (slot === 1) {
      boss.bossTelegraphKind = 'venom_volley';
      boss.bossTelegraphLabel = 'Venom Volley';
      boss.bossTelegraphDuration = 1.15;
      boss.bossTelegraphTargetX = targetX;
      boss.bossTelegraphRadius = 74;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: targetX,
        y: targetLaneY,
        radius: 74,
        color: '#84cc16',
        age: 0,
        duration: 1.15,
      });
    } else {
      boss.bossTelegraphKind = 'spawn_nest';
      boss.bossTelegraphLabel = 'Brood Nest';
      boss.bossTelegraphDuration = 1.0;
      boss.bossTelegraphTargetX = Math.max(minPlayableBossX + 40, boss.x - 55);
      boss.bossTelegraphRadius = 45;
    }
  } else if (boss.bossId === 'boss_oathbreaker') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const candidates = hostiles.filter((h) => !h.isStructure && Math.abs(h.x - boss.x) <= 320);
      const nonRepeat = candidates.filter((h) => h.uid !== boss.lastMarkedTargetUid);
      const pool = nonRepeat.length > 0 ? nonRepeat : candidates;
      const markedTarget =
        pool.sort((a, b) => {
          const scoreA = a.energyCost * 2 - (a.hp / Math.max(1, a.maxHp)) * 20;
          const scoreB = b.energyCost * 2 - (b.hp / Math.max(1, b.maxHp)) * 20;
          return scoreB - scoreA;
        })[0] ?? frontEnemy;
      boss.lastMarkedTargetUid = markedTarget?.uid ?? null;
      boss.bossTelegraphKind = 'execution_mark';
      boss.bossTelegraphLabel = 'Execution Mark';
      boss.bossTelegraphDuration = 1.85;
      boss.bossTelegraphTargetUid = markedTarget?.uid ?? null;
      boss.bossTelegraphTargetX = markedTarget ? markedTarget.x : targetX;
      boss.bossTelegraphRadius = 54;
      if (markedTarget) {
        markedTarget.executionMarkTimer = 1.85;
        markedTarget.executionMarkSourceUid = boss.uid;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: markedTarget.x,
          y: markedTarget.laneY - 54,
          text: 'MARKED!',
          color: '#f43f5e',
          age: 0,
          duration: 1.1,
          isCrit: true,
        });
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: boss.bossTelegraphTargetX,
        y: markedTarget ? markedTarget.laneY : roadCenterY,
        radius: 54,
        color: '#e11d48',
        age: 0,
        duration: 1.85,
      });
    } else {
      const cleaveX = Math.max(minPlayableBossX, boss.x - 54);
      boss.bossTelegraphKind = 'oathbreaker_cleave';
      boss.bossTelegraphLabel = 'Broken Halo Cleave';
      boss.bossTelegraphDuration = 1.1;
      boss.bossTelegraphTargetX = cleaveX;
      boss.bossTelegraphRadius = 78;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: cleaveX,
        y: roadCenterY,
        radius: 78,
        color: '#f59e0b',
        age: 0,
        duration: 1.1,
      });
    }
  } else if (boss.bossId === 'boss_grave_king') {
    const slot = boss.bossAbilityIndex % 3;
    boss.bossAbilityIndex = (slot + 1) % 3;
    if (slot === 0) {
      boss.bossTelegraphKind = 'dark_soulbolt';
      boss.bossTelegraphLabel = phase2 ? 'Twin Soulbolt' : 'Dark Soulbolt';
      boss.bossTelegraphDuration = 1.05;
      boss.bossTelegraphTargetX = targetX;
      boss.bossTelegraphRadius = 65;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: targetX,
        y: targetLaneY,
        radius: 65,
        color: '#2dd4bf',
        age: 0,
        duration: 1.05,
      });
    } else if (slot === 1) {
      boss.bossTelegraphKind = 'raise_fallen';
      boss.bossTelegraphLabel = 'Soul Reclamation';
      boss.bossTelegraphDuration = 1.15;
      boss.bossTelegraphTargetX = boss.x - 55;
      boss.bossTelegraphRadius = 60;
    } else {
      boss.bossTelegraphKind = 'soul_aegis';
      boss.bossTelegraphLabel = 'Soul Aegis';
      boss.bossTelegraphDuration = 0.85;
      boss.bossTelegraphTargetX = boss.x;
      boss.bossTelegraphRadius = 40;
    }
  } else if (boss.bossId === 'boss_hollow_reaper') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const sweepEndX = Math.max(minPlayableBossX, boss.x - 215);
      boss.bossTelegraphKind = 'reaping_sweep';
      boss.bossTelegraphLabel = 'Reaping Sweep';
      boss.bossTelegraphDuration = 1.35;
      boss.bossTelegraphTargetX = sweepEndX;
      boss.bossTelegraphRadius = 56;
      state.effects.push({
        id: state.nextUid++,
        kind: 'lane_telegraph',
        x: boss.x - 12,
        y: roadCenterY,
        targetX: sweepEndX,
        radius: 56,
        color: '#f43f5e',
        age: 0,
        duration: 1.35,
      });
    } else {
      const lungeX = Math.max(minPlayableBossX, boss.x - 58);
      boss.bossTelegraphKind = 'reaper_lunge';
      boss.bossTelegraphLabel = 'Scythe Rend';
      boss.bossTelegraphDuration = 1.05;
      boss.bossTelegraphTargetX = lungeX;
      boss.bossTelegraphRadius = 74;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: lungeX,
        y: roadCenterY,
        radius: 74,
        color: '#e11d48',
        age: 0,
        duration: 1.05,
      });
    }
  } else if (boss.bossId === 'boss_abyssal_tyrant') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const ruptureX = Math.max(minPlayableBossX + 20, Math.min(boss.x - 65, targetX));
      boss.bossTelegraphKind = 'gravitational_rupture';
      boss.bossTelegraphLabel = 'Gravitational Rupture';
      boss.bossTelegraphDuration = 1.45;
      boss.bossTelegraphTargetX = ruptureX;
      boss.bossTelegraphRadius = 105;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: ruptureX,
        y: roadCenterY,
        radius: 105,
        color: '#9333ea',
        age: 0,
        duration: 1.45,
      });
      state.effects.push({
        id: state.nextUid++,
        kind: 'gravity_vortex',
        x: ruptureX,
        y: roadCenterY,
        radius: 125,
        color: '#a855f7',
        age: 0,
        duration: 1.45,
      });
    } else {
      const slamX = Math.max(minPlayableBossX, boss.x - 48);
      boss.bossTelegraphKind = 'tyrant_slam';
      boss.bossTelegraphLabel = 'Abyssal Core Slam';
      boss.bossTelegraphDuration = 1.15;
      boss.bossTelegraphTargetX = slamX;
      boss.bossTelegraphRadius = 88;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: slamX,
        y: roadCenterY,
        radius: 88,
        color: '#c084fc',
        age: 0,
        duration: 1.15,
      });
    }
  } else if (boss.bossId === 'boss_storm_wyrm') {
    const slot = boss.bossAbilityIndex % 2;
    boss.bossAbilityIndex = (slot + 1) % 2;
    if (slot === 0) {
      const beamEndX = Math.max(minPlayableBossX, boss.x - 255);
      boss.bossTelegraphKind = 'tempest_beam';
      boss.bossTelegraphLabel = 'Tempest Beam';
      boss.bossTelegraphDuration = 1.4;
      boss.bossTelegraphTargetX = beamEndX;
      boss.bossTelegraphRadius = 46;
      state.effects.push({
        id: state.nextUid++,
        kind: 'lane_telegraph',
        x: boss.x - 24,
        y: boss.laneY + boss.yOffset - 24,
        targetX: beamEndX,
        radius: 46,
        color: '#38bdf8',
        age: 0,
        duration: 1.4,
      });
    } else {
      boss.bossTelegraphKind = 'lightning_strike';
      boss.bossTelegraphLabel = phase2 ? 'Twin Lightning' : 'Lightning Strike';
      boss.bossTelegraphDuration = 1.25;
      boss.bossTelegraphTargetX = targetX;
      boss.bossTelegraphRadius = 72;
      state.effects.push({
        id: state.nextUid++,
        kind: 'telegraph_zone',
        x: targetX,
        y: targetLaneY,
        radius: 72,
        color: '#38bdf8',
        age: 0,
        duration: 1.25,
      });
    }
  } else if (boss.bossId === 'boss_black_gate_sovereign') {
    if (phase2 && !boss.bossPhase2SummonDone) {
      const portalX = Math.min(getFortressFrontEdge(state.enemyFortress) - 65, Math.max(minPlayableBossX + 90, boss.x - 75));
      boss.bossPhase2SummonDone = true;
      boss.bossTelegraphKind = 'open_black_gate';
      boss.bossTelegraphLabel = 'Open Black Gate';
      boss.bossTelegraphDuration = 1.15;
      boss.bossTelegraphTargetX = portalX;
      boss.bossTelegraphRadius = 70;
      boss.bossAbilityTimer = 3.8;
      state.effects.push({
        id: state.nextUid++,
        kind: 'black_gate_portal',
        x: portalX,
        y: roadCenterY,
        radius: 68,
        color: '#dc2626',
        age: 0,
        duration: 2.2,
      });
    } else if (phase3) {
      const slot = boss.bossAbilityIndex % 3;
      boss.bossAbilityIndex = (slot + 1) % 3;
      if (slot === 0) {
        const c1 = Math.max(minPlayableBossX + 20, Math.min(boss.x - 60, targetX));
        const c2 = Math.max(minPlayableBossX + 10, c1 - 115);
        boss.bossTelegraphKind = 'eclipse_cataclysm';
        boss.bossTelegraphLabel = 'Eclipse Cataclysm';
        boss.bossTelegraphDuration = 1.85;
        boss.bossTelegraphTargetX = c1;
        boss.bossTelegraphTargetX2 = c2;
        boss.bossTelegraphRadius = 96;
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: c1,
          y: roadCenterY,
          radius: 96,
          color: '#ef4444',
          age: 0,
          duration: 1.85,
        });
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: c2,
          y: roadCenterY,
          radius: 90,
          color: '#b91c1c',
          age: 0,
          duration: 1.85,
        });
      } else if (slot === 1) {
        boss.bossTelegraphKind = 'sovereign_bolt_volley';
        boss.bossTelegraphLabel = 'Abyssal Volley';
        boss.bossTelegraphDuration = 1.15;
        boss.bossTelegraphTargetX = targetX;
        boss.bossTelegraphRadius = 68;
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: targetX,
          y: targetLaneY,
          radius: 68,
          color: '#a855f7',
          age: 0,
          duration: 1.15,
        });
      } else {
        const waveX = Math.max(minPlayableBossX, boss.x - 58);
        boss.bossTelegraphKind = 'sovereign_dark_wave';
        boss.bossTelegraphLabel = 'Dark Ruin Wave';
        boss.bossTelegraphDuration = 1.2;
        boss.bossTelegraphTargetX = waveX;
        boss.bossTelegraphRadius = 96;
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: waveX,
          y: roadCenterY,
          radius: 96,
          color: '#dc2626',
          age: 0,
          duration: 1.2,
        });
      }
    } else {
      const slot = boss.bossAbilityIndex % 2;
      boss.bossAbilityIndex = (slot + 1) % 2;
      if (slot === 0) {
        const waveX = Math.max(minPlayableBossX, boss.x - 58);
        boss.bossTelegraphKind = 'sovereign_dark_wave';
        boss.bossTelegraphLabel = 'Dark Ruin Wave';
        boss.bossTelegraphDuration = 1.2;
        boss.bossTelegraphTargetX = waveX;
        boss.bossTelegraphRadius = 96;
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: waveX,
          y: roadCenterY,
          radius: 96,
          color: '#dc2626',
          age: 0,
          duration: 1.2,
        });
      } else {
        boss.bossTelegraphKind = 'sovereign_bolt_volley';
        boss.bossTelegraphLabel = 'Abyssal Volley';
        boss.bossTelegraphDuration = 1.15;
        boss.bossTelegraphTargetX = targetX;
        boss.bossTelegraphRadius = 68;
        state.effects.push({
          id: state.nextUid++,
          kind: 'telegraph_zone',
          x: targetX,
          y: targetLaneY,
          radius: 68,
          color: '#a855f7',
          age: 0,
          duration: 1.15,
        });
      }
    }
  }

  boss.bossTelegraphTimer = boss.bossTelegraphDuration;
  events?.onSound?.('boss_telegraph');
}

function executeBossAbility(
  state: GameState,
  boss: UnitEntity,
  hostiles: UnitEntity[],
  events?: EngineEvents
) {
  const phase2 = boss.bossPhase >= 2;
  const phase3 = boss.bossPhase === 3;
  const kind = boss.bossTelegraphKind;
  const roadCenterY = BATTLE_ROAD_CONFIG.ROAD_CENTER_Y;
  const nearestFoe = hostiles.reduce<UnitEntity | null>((best, foe) => {
    if (foe.animState === 'dying' || foe.hp <= 0) return best;
    if (!best) return foe;
    return Math.abs(foe.x - boss.bossTelegraphTargetX) < Math.abs(best.x - boss.bossTelegraphTargetX)
      ? foe
      : best;
  }, null);
  const targetLaneY = nearestFoe ? nearestFoe.laneY : roadCenterY;

  if (kind === 'shadow_pounce') {
    const startX = boss.x;
    const landX = boss.bossTelegraphTargetX;
    const dmg = phase2 ? 26 : 20;
    boss.x = landX;
    boss.laneY = targetLaneY;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - landX) <= 64 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, foe.x < landX ? -1 : 1, 34, {
          attackType: 'normal',
          isAoE: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (Math.abs(turret.x - landX) <= 64 + turret.radius) {
        applyDamageToPlayerTurret(state, turret, dmg, { attackType: 'normal', events });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'pounce_trail',
      x: startX,
      y: boss.laneY - 18,
      targetX: landX,
      targetY: targetLaneY - 14,
      radius: 46,
      color: '#fb923c',
      age: 0,
      duration: 0.42,
    });
    state.effects.push({
      id: state.nextUid++,
      kind: 'slam_wave',
      x: landX,
      y: targetLaneY,
      radius: 64,
      color: '#f97316',
      age: 0,
      duration: 0.35,
    });
    state.cameraShake = 4.5;
    events?.onSound?.('cavalry_charge');
  } else if (kind === 'ember_bite') {
    const dmg = phase2 ? 28 : 22;
    const hitX = boss.bossTelegraphTargetX;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - hitX) <= 56 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 32, { attackType: 'normal', isAoE: true, events });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: hitX,
      y: targetLaneY - 18,
      targetX: -1,
      radius: 42,
      color: '#fb923c',
      age: 0,
      duration: 0.25,
    });
    events?.onSound?.('sword_hit');
  } else if (kind === 'ground_slam') {
    const dmg = phase2 ? 42 : 34;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - boss.bossTelegraphTargetX) <= 95 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 68, {
          attackType: 'normal',
          isAoE: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (Math.abs(turret.x - boss.bossTelegraphTargetX) <= 95 + turret.radius) {
        applyDamageToPlayerTurret(state, turret, dmg, {
          attackType: 'normal',
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slam_wave',
      x: boss.bossTelegraphTargetX,
      y: roadCenterY,
      radius: 95,
      color: '#f97316',
      age: 0,
      duration: 0.4,
    });
    state.cameraShake = 6;
    events?.onSound?.('golem_slam');

    boss.bossAttackCount += 1;
    if (boss.bossAttackCount % 2 === 0) {
      boss.overheatTimer = 2.8;
      state.floatingTexts.push({
        id: state.nextUid++,
        x: boss.x,
        y: boss.laneY - 66,
        text: 'OVERHEAT!',
        color: '#fde047',
        age: 0,
        duration: 1.0,
        isCrit: true,
      });
    }
  } else if (kind === 'armor_lock') {
    boss.armorLockTimer = 4.0;
    state.floatingTexts.push({
      id: state.nextUid++,
      x: boss.x,
      y: boss.laneY - 64,
      text: 'ARMOR LOCK',
      color: '#cbd5e1',
      age: 0,
      duration: 0.9,
    });
  } else if (kind === 'siege_charge') {
    const startX = boss.x;
    boss.x = Math.min(startX, boss.bossTelegraphTargetX);
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (foe.x <= startX + 20 && foe.x >= boss.x - 36) {
        applyDamageToUnit(state, foe, 38, -1, 75, { attackType: 'normal', isAoE: true, events });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (turret.x <= startX + 20 && turret.x >= boss.x - 36 - turret.radius) {
        applyDamageToPlayerTurret(state, turret, 38, { attackType: 'normal', events });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'charge_burst',
      x: boss.x,
      y: roadCenterY - 20,
      radius: 56,
      color: '#ef4444',
      age: 0,
      duration: 0.35,
    });
    boss.overheatTimer = 3.2;
    state.floatingTexts.push({
      id: state.nextUid++,
      x: boss.x,
      y: boss.laneY - 66,
      text: 'OVERHEAT!',
      color: '#fde047',
      age: 0,
      duration: 1.1,
      isCrit: true,
    });
    state.cameraShake = 7;
    events?.onSound?.('cavalry_charge');
  } else if (kind === 'grasping_roots') {
    const centers =
      boss.bossTelegraphTargetX2 !== undefined
        ? [boss.bossTelegraphTargetX, boss.bossTelegraphTargetX2]
        : [boss.bossTelegraphTargetX];
    const dmg = phase2 ? 22 : 18;
    for (const rx of centers) {
      for (const foe of hostiles) {
        if (foe.tags.includes('flying') || foe.isStructure) continue;
        if (Math.abs(foe.x - rx) <= 68 + foe.radius) {
          applyDamageToUnit(state, foe, dmg, -1, 4, {
            attackType: 'magic',
            isMagic: true,
            isAoE: true,
            events,
          });
          if (foe.hp > 0 && foe.animState !== 'dying') {
            const poiseFactor = foe.defId === 'tank' || foe.defId === 'golem' ? 0.72 : 1;
            foe.rootTimer = Math.max(foe.rootTimer, (phase2 ? 2.8 : 2.4) * poiseFactor);
            state.floatingTexts.push({
              id: state.nextUid++,
              x: foe.x,
              y: foe.laneY - 38,
              text: 'ROOTED!',
              color: '#86efac',
              age: 0,
              duration: 0.75,
            });
          }
        }
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'root_eruption',
        x: rx,
        y: roadCenterY,
        radius: 68,
        color: '#22c55e',
        age: 0,
        duration: 0.9,
      });
    }
    events?.onSound?.('golem_slam');
  } else if (kind === 'thorn_volley') {
    const shots = phase2 ? 2 : 1;
    const launchY = boss.laneY + boss.yOffset - 38;
    for (let i = 0; i < shots; i++) {
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'enemy_thorn',
        faction: 'enemy',
        x: boss.x - 18,
        y: launchY,
        startX: boss.x - 18,
        startY: launchY,
        startAltY: boss.yOffset,
        targetX: boss.bossTelegraphTargetX - i * 48,
        targetY: targetLaneY - 10,
        targetAltY: 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: 0.48 + i * 0.08,
        arcHeight: 48,
        damage: phase2 ? 25 : 21,
        splashRadius: 52,
        knockbackForce: 18,
        sourceCounters: [],
        attackType: 'magic',
        isMagic: true,
      });
    }
    events?.onSound?.('mage_cast');
  } else if (kind === 'summon_brood') {
    const activeLarvae = state.units.filter(
      (u) => u.enemyDefId === 'brood_larva' && u.animState !== 'dying'
    ).length;
    const desiredCount = phase2 ? 3 : 2;
    const spawnCount = Math.max(0, Math.min(desiredCount, 5 - activeLarvae));
    for (let i = 0; i < spawnCount; i++) {
      spawnEnemyUnit(state, 'brood_larva', boss.x - 30 - i * 20);
    }
    if (spawnCount === 0) {
      spawnEnemyUnit(state, 'broodling', boss.x - 32);
    }
    events?.onSound?.('revive_rise');
  } else if (kind === 'venom_volley') {
    const shots = phase2 ? 2 : 1;
    const launchY = boss.laneY + boss.yOffset - 38;
    for (let i = 0; i < shots; i++) {
      const tx = boss.bossTelegraphTargetX - i * 65;
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'enemy_venom',
        faction: 'enemy',
        x: boss.x - 20,
        y: launchY,
        startX: boss.x - 20,
        startY: launchY,
        startAltY: boss.yOffset,
        targetX: tx,
        targetY: targetLaneY - 6,
        targetAltY: 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: 0.55,
        arcHeight: 65,
        damage: phase2 ? 26 : 22,
        splashRadius: 68,
        knockbackForce: 14,
        sourceCounters: [],
        attackType: 'piercing',
        spawnsPoisonPool: true,
      });
    }
    events?.onSound?.('mage_cast');
  } else if (kind === 'spawn_nest') {
    const activeNests = state.units.filter((u) => u.isNest && u.animState !== 'dying').length;
    if (activeNests < 2) {
      spawnEnemyUnit(state, 'brood_nest', boss.bossTelegraphTargetX);
    } else {
      spawnEnemyUnit(state, 'broodling', boss.x - 30);
      spawnEnemyUnit(state, 'broodling', boss.x - 45);
    }
  } else if (kind === 'execution_mark') {
    const marked = boss.bossTelegraphTargetUid
      ? hostiles.find((h) => h.uid === boss.bossTelegraphTargetUid && h.animState !== 'dying' && h.hp > 0)
      : undefined;
    const strikeX = marked ? marked.x : boss.bossTelegraphTargetX;
    const strikeLaneY = marked ? marked.laneY : targetLaneY;
    if (marked) {
      marked.executionMarkTimer = 0;
      marked.executionMarkSourceUid = null;
    }
    const baseExecDmg = phase2 ? 64 : 52;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      const dist = Math.abs(foe.x - strikeX);
      if (dist <= 54 + foe.radius) {
        const isPrimary = marked ? foe.uid === marked.uid : dist <= 26 + foe.radius;
        let dmg = isPrimary ? baseExecDmg : 28;
        const hasTankNearby = hostiles.some(
          (ally) =>
            ally.uid !== foe.uid &&
            ally.defId === 'tank' &&
            ally.hp > 0 &&
            Math.abs(ally.x - foe.x) <= ally.allyCoverRadius
        );
        if (foe.shieldHp > 0 || hasTankNearby) {
          dmg *= 0.6;
          if (isPrimary) {
            state.floatingTexts.push({
              id: state.nextUid++,
              x: foe.x,
              y: foe.laneY - 46,
              text: 'GUARDED!',
              color: '#5eead4',
              age: 0,
              duration: 0.75,
            });
          }
        }
        applyDamageToUnit(state, foe, dmg, -1, 42, {
          attackType: 'normal',
          armorPenetration: 0.25,
          isAoE: !isPrimary,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'execution_strike',
      x: strikeX,
      y: strikeLaneY,
      radius: 56,
      color: '#e11d48',
      age: 0,
      duration: 0.45,
    });
    state.cameraShake = 6.5;
    events?.onSound?.('tank_slam');
  } else if (kind === 'oathbreaker_cleave') {
    const cleaveX = boss.bossTelegraphTargetX;
    const dmg = phase2 ? 44 : 34;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - cleaveX) <= 78 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 46, {
          attackType: 'normal',
          armorPenetration: 0.2,
          isAoE: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: cleaveX,
      y: roadCenterY - 22,
      targetX: -1,
      radius: 56,
      color: '#f59e0b',
      age: 0,
      duration: 0.28,
    });
    events?.onSound?.('sword_hit');
  } else if (kind === 'dark_soulbolt') {
    const count = phase2 ? 2 : 1;
    const launchY = boss.laneY + boss.yOffset - 36;
    for (let i = 0; i < count; i++) {
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'enemy_soulbolt',
        faction: 'enemy',
        x: boss.x - 24,
        y: launchY,
        startX: boss.x - 24,
        startY: launchY,
        startAltY: boss.yOffset,
        targetX: boss.bossTelegraphTargetX - i * 55,
        targetY: targetLaneY - 14,
        targetAltY: 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: 0.45 + i * 0.1,
        arcHeight: 16,
        damage: phase2 ? 28 : 24,
        splashRadius: 58,
        knockbackForce: 24,
        sourceCounters: [],
        attackType: 'magic',
        isMagic: true,
      });
    }
    events?.onSound?.('mage_cast');
  } else if (kind === 'raise_fallen') {
    const activeTemp = state.units.filter(
      (u) => u.faction === 'enemy' && u.isTemporarySummon && u.animState !== 'dying'
    ).length;
    const reviveCap = Math.max(0, Math.min(phase2 ? 3 : 2, 4 - activeTemp));
    let raised = 0;
    while (raised < reviveCap && state.recentFallenUndead.length > 0) {
      const id = state.recentFallenUndead.pop()!;
      const risen = spawnEnemyUnit(state, id, boss.x - 40 - raised * 24, 0.72);
      risen.isTemporarySummon = true;
      risen.temporaryLifetime = 12.0;
      risen.name = `Risen ${risen.name}`;
      raised++;
    }
    while (raised < reviveCap) {
      const risen = spawnEnemyUnit(state, 'skeleton_warrior', boss.x - 42 - raised * 22, 0.8);
      risen.isTemporarySummon = true;
      risen.temporaryLifetime = 12.0;
      risen.name = 'Reclaimed Skeleton';
      raised++;
    }
    if (raised > 0) {
      state.floatingTexts.push({
        id: state.nextUid++,
        x: boss.x - 42,
        y: boss.laneY - 60,
        text: 'SOUL RECLAMATION!',
        color: '#2dd4bf',
        age: 0,
        duration: 1.0,
      });
    }
    events?.onSound?.('revive_rise');
  } else if (kind === 'soul_aegis') {
    boss.maxShieldHp = phase2 ? 260 : 190;
    boss.shieldHp = boss.maxShieldHp;
    state.floatingTexts.push({
      id: state.nextUid++,
      x: boss.x,
      y: boss.laneY - 66,
      text: 'SOUL AEGIS',
      color: '#5eead4',
      age: 0,
      duration: 0.9,
    });
  } else if (kind === 'reaping_sweep') {
    const sweepStart = boss.x + 18;
    const sweepEnd = boss.bossTelegraphTargetX;
    const baseSweepDmg = phase2 ? 45 : 36;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (foe.x <= sweepStart + foe.radius && foe.x >= sweepEnd - foe.radius) {
        const heavyMitigation = foe.tags.includes('heavy_armor') ? 0.65 : 1;
        applyDamageToUnit(state, foe, baseSweepDmg * heavyMitigation, -1, 36, {
          attackType: 'normal',
          isAoE: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (turret.x <= sweepStart + turret.radius && turret.x >= sweepEnd - turret.radius) {
        applyDamageToPlayerTurret(state, turret, baseSweepDmg * 0.8, {
          attackType: 'normal',
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'reaper_sweep',
      x: boss.x - 12,
      y: roadCenterY,
      targetX: sweepEnd,
      radius: 56,
      color: '#f43f5e',
      age: 0,
      duration: 0.42,
    });
    state.cameraShake = 6;
    events?.onSound?.('sword_hit');
  } else if (kind === 'reaper_lunge') {
    const startX = boss.x;
    boss.x = Math.max(getFortressFrontEdge(state.playerFortress) + boss.radius + 10, boss.bossTelegraphTargetX + 20);
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - boss.bossTelegraphTargetX) <= 74 + foe.radius) {
        applyDamageToUnit(state, foe, phase2 ? 38 : 32, -1, 32, {
          attackType: 'normal',
          isAoE: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: (startX + boss.x) * 0.5 - 18,
      y: roadCenterY - 22,
      targetX: -1,
      radius: 54,
      color: '#e11d48',
      age: 0,
      duration: 0.28,
    });
    events?.onSound?.('sword_hit');
  } else if (kind === 'gravitational_rupture') {
    const cx = boss.bossTelegraphTargetX;
    const dmg = phase2 ? 48 : 40;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - cx) <= 105 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, foe.x < cx ? -1 : 1, 46, {
          attackType: 'magic',
          isMagic: true,
          isAoE: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (Math.abs(turret.x - cx) <= 105 + turret.radius) {
        applyDamageToPlayerTurret(state, turret, dmg, {
          attackType: 'magic',
          isMagic: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'gravity_burst',
      x: cx,
      y: roadCenterY,
      radius: 108,
      color: '#a855f7',
      age: 0,
      duration: 0.48,
    });
    state.cameraShake = 7.5;
    events?.onSound?.('mage_boom');
  } else if (kind === 'tyrant_slam') {
    const cx = boss.bossTelegraphTargetX;
    const dmg = phase2 ? 42 : 34;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - cx) <= 88 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 56, {
          attackType: 'magic',
          isMagic: true,
          isAoE: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slam_wave',
      x: cx,
      y: roadCenterY,
      radius: 88,
      color: '#c084fc',
      age: 0,
      duration: 0.38,
    });
    state.cameraShake = 6;
    events?.onSound?.('golem_slam');
  } else if (kind === 'tempest_beam') {
    const beamStart = boss.x;
    const beamEnd = boss.bossTelegraphTargetX;
    const dmg = phase2 ? 40 : 32;
    for (const foe of hostiles) {
      if (foe.x <= beamStart + foe.radius && foe.x >= beamEnd - foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 30, {
          attackType: 'magic',
          isAoE: true,
          isMagic: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (turret.x <= beamStart + turret.radius && turret.x >= beamEnd - turret.radius) {
        applyDamageToPlayerTurret(state, turret, dmg, {
          attackType: 'magic',
          isMagic: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'tempest_beam',
      x: boss.x - 24,
      y: boss.laneY + boss.yOffset - 24,
      targetX: beamEnd,
      radius: 46,
      color: phase2 ? '#facc15' : '#38bdf8',
      age: 0,
      duration: 0.45,
    });
    state.cameraShake = 6.5;
    events?.onSound?.('lightning_strike');
  } else if (kind === 'lightning_strike') {
    const strikes = phase2 ? 2 : 1;
    for (let i = 0; i < strikes; i++) {
      const lx = boss.bossTelegraphTargetX - i * 75;
      for (const foe of hostiles) {
        if (Math.abs(foe.x - lx) <= 72 + foe.radius) {
          applyDamageToUnit(state, foe, phase2 ? 26 : 22, -1, 24, {
            attackType: 'magic',
            isAoE: true,
            isMagic: true,
            events,
          });
        }
      }
      for (const turret of state.playerTurrets) {
        if (turret.isDestroyed || turret.hp <= 0) continue;
        if (Math.abs(turret.x - lx) <= 72 + turret.radius) {
          applyDamageToPlayerTurret(state, turret, phase2 ? 26 : 22, {
            attackType: 'magic',
            isMagic: true,
            events,
          });
        }
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'lightning_pillar',
        x: lx,
        y: targetLaneY,
        radius: 68,
        color: '#38bdf8',
        age: 0,
        duration: 0.4,
      });
    }
    state.cameraShake = 5.5;
    events?.onSound?.('lightning_strike');
  } else if (kind === 'open_black_gate') {
    const gx = boss.bossTelegraphTargetX;
    spawnEnemyUnit(state, 'abyssal_knight', gx - 18);
    spawnEnemyUnit(state, 'abyssal_knight', gx + 14);
    spawnEnemyUnit(state, 'gate_fiend', gx - 36);
    spawnEnemyUnit(state, 'gate_fiend', gx - 8);
    state.floatingTexts.push({
      id: state.nextUid++,
      x: gx,
      y: roadCenterY - 86,
      text: 'THE BLACK GATE OPENS!',
      color: '#f43f5e',
      age: 0,
      duration: 1.3,
      isCrit: true,
    });
    state.cameraShake = 8;
    events?.onSound?.('revive_rise');
  } else if (kind === 'sovereign_dark_wave') {
    const wx = boss.bossTelegraphTargetX;
    const dmg = phase3 ? 46 : phase2 ? 40 : 34;
    for (const foe of hostiles) {
      if (foe.tags.includes('flying')) continue;
      if (Math.abs(foe.x - wx) <= 96 + foe.radius) {
        applyDamageToUnit(state, foe, dmg, -1, 52, {
          attackType: 'magic',
          isMagic: true,
          isAoE: true,
          events,
        });
      }
    }
    for (const turret of state.playerTurrets) {
      if (turret.isDestroyed || turret.hp <= 0) continue;
      if (Math.abs(turret.x - wx) <= 96 + turret.radius) {
        applyDamageToPlayerTurret(state, turret, dmg, {
          attackType: 'magic',
          isMagic: true,
          events,
        });
      }
    }
    state.effects.push({
      id: state.nextUid++,
      kind: 'slam_wave',
      x: wx,
      y: roadCenterY,
      radius: 96,
      color: '#dc2626',
      age: 0,
      duration: 0.42,
    });
    state.cameraShake = 6;
    events?.onSound?.('golem_slam');
  } else if (kind === 'sovereign_bolt_volley') {
    const shots = phase3 ? 3 : 2;
    const launchY = boss.laneY + boss.yOffset - 48;
    for (let i = 0; i < shots; i++) {
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'enemy_darkbolt',
        faction: 'enemy',
        x: boss.x - 22,
        y: launchY,
        startX: boss.x - 22,
        startY: launchY,
        startAltY: boss.yOffset,
        targetX: boss.bossTelegraphTargetX - i * 54,
        targetY: targetLaneY - 12,
        targetAltY: 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: 0.42 + i * 0.08,
        arcHeight: 22,
        damage: phase3 ? 28 : 24,
        splashRadius: 56,
        knockbackForce: 26,
        sourceCounters: [],
        attackType: 'magic',
        isMagic: true,
      });
    }
    events?.onSound?.('mage_cast');
  } else if (kind === 'eclipse_cataclysm') {
    const zones =
      boss.bossTelegraphTargetX2 !== undefined
        ? [boss.bossTelegraphTargetX, boss.bossTelegraphTargetX2]
        : [boss.bossTelegraphTargetX];
    const hitSet = new Set<number>();
    const dmg = 56;
    for (const zx of zones) {
      for (const foe of hostiles) {
        if (foe.tags.includes('flying') || hitSet.has(foe.uid)) continue;
        if (Math.abs(foe.x - zx) <= 96 + foe.radius) {
          hitSet.add(foe.uid);
          applyDamageToUnit(state, foe, dmg, -1, 56, {
            attackType: 'magic',
            isMagic: true,
            isAoE: true,
            events,
          });
        }
      }
      for (const turret of state.playerTurrets) {
        if (turret.isDestroyed || turret.hp <= 0) continue;
        if (Math.abs(turret.x - zx) <= 96 + turret.radius) {
          applyDamageToPlayerTurret(state, turret, dmg * 0.85, {
            attackType: 'magic',
            isMagic: true,
            events,
          });
        }
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'dark_cataclysm',
        x: zx,
        y: roadCenterY,
        radius: 98,
        color: '#ef4444',
        age: 0,
        duration: 0.6,
      });
    }
    state.cameraShake = 9.5;
    events?.onSound?.('lightning_strike');
  }
}

const FORMATION_CONFIG = {
  LEAD_CLUSTER_WINDOW: 175,
  ESCORT_LOOKBACK_MARCH: 340,
  ESCORT_LOOKBACK_COMBAT: 220,
  OFFSET_ASSASSIN_STANDBY: 72,
  OFFSET_ARCHER: 88,
  OFFSET_MAGE: 106,
  OFFSET_HEALER: 132,
  OFFSET_HEALER_MIDLINE_FALLBACK: 54,
  OFFSET_LONGBOW_FRONT: 185,
  OFFSET_LONGBOW_BEHIND_ARCHER: 82,
  OFFSET_SIEGE_FRONT: 218,
  OFFSET_SIEGE_MIDLINE_FALLBACK: 112,
  ASSASSIN_ENGAGE_PROXIMITY: 210,
} as const;

export interface FormationAnchors {
  dir: 1 | -1;
  hasFrontline: boolean;
  frontlineLeadX: number;
  frontlineAnchorX: number;
  frontlinePaceSpeed: number;
  frontlineStationary: boolean;
  hasMidline: boolean;
  midlineLeadX: number;
  midlineAnchorX: number;
  midlinePaceSpeed: number;
  midlineStationary: boolean;
  hasArcher: boolean;
  archerLeadX: number;
  archerAnchorX: number;
  archerPaceSpeed: number;
  archerStationary: boolean;
  frontlineUnits: UnitEntity[];
  archerUnits: UnitEntity[];
  midlineUnits: UnitEntity[];
}

export function isBacklineSniperUnit(unit: { defId?: TroopId; behavior: AttackBehavior }): boolean {
  return (
    unit.behavior === 'piercing_arrow' ||
    unit.defId === 'longbowman' ||
    unit.defId === 'albion_crossbow' ||
    unit.defId === 'whispering_bow'
  );
}

export function getUnitFormationRole(
  unit: Pick<
    UnitEntity,
    | 'behavior'
    | 'tags'
    | 'isStructure'
    | 'isBoss'
    | 'isNest'
    | 'teleportCooldown'
    | 'projectileSpeed'
  > & { defId?: TroopId },
  isSpecialTargetingActive = false
): FormationRole {
  if (
    unit.isStructure ||
    unit.isNest ||
    unit.isBoss ||
    unit.behavior === 'cavalry_charge' ||
    unit.tags.includes('cavalry') ||
    unit.teleportCooldown > 0
  ) {
    return 'special';
  }
  if (unit.behavior === 'assassin_strike') {
    return isSpecialTargetingActive ? 'special' : 'midline';
  }
  if (
    isBacklineSniperUnit(unit) ||
    unit.behavior === 'healer_support' ||
    unit.behavior === 'holy_cleric' ||
    unit.behavior === 'siege_artillery'
  ) {
    return 'backline';
  }
  if (
    unit.behavior === 'ranged_projectile' ||
    unit.behavior === 'aoe_magic' ||
    unit.behavior === 'frost_mage' ||
    unit.behavior === 'fire_mage' ||
    unit.behavior === 'storm_mage' ||
    unit.behavior === 'player_necromancer' ||
    unit.behavior === 'druid_root' ||
    unit.behavior === 'hex_caster' ||
    (unit.behavior === 'summoner' && (unit.tags.includes('ranged') || unit.projectileSpeed > 0))
  ) {
    return 'midline';
  }
  return 'frontline';
}

function summarizeFormationTier(
  units: UnitEntity[],
  dir: 1 | -1
): {
  has: boolean;
  leadX: number;
  anchorX: number;
  paceSpeed: number;
  stationary: boolean;
} {
  if (units.length === 0) {
    return { has: false, leadX: 0, anchorX: 0, paceSpeed: Infinity, stationary: false };
  }
  let leadX = units[0].x;
  for (let i = 1; i < units.length; i++) {
    if ((units[i].x - leadX) * dir > 0) {
      leadX = units[i].x;
    }
  }

  let sumX = 0;
  let count = 0;
  let minMarchSpeed = Infinity;
  let anyStationary = false;
  let anyMarching = false;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if ((leadX - u.x) * dir <= FORMATION_CONFIG.LEAD_CLUSTER_WINDOW) {
      sumX += u.x;
      count++;
      if (u.animState === 'march') {
        anyMarching = true;
        if (u.moveSpeed < minMarchSpeed) minMarchSpeed = u.moveSpeed;
      } else {
        anyStationary = true;
      }
    }
  }

  const anchorX = count > 0 ? sumX / count : leadX;
  return {
    has: true,
    leadX,
    anchorX,
    paceSpeed: anyMarching ? minMarchSpeed : 0,
    stationary: anyStationary && !anyMarching,
  };
}

export function buildFormationAnchors(allies: UnitEntity[], dir: 1 | -1): FormationAnchors {
  const frontlineUnits: UnitEntity[] = [];
  const archerUnits: UnitEntity[] = [];
  const midlineUnits: UnitEntity[] = [];

  for (let i = 0; i < allies.length; i++) {
    const u = allies[i];
    if (u.animState === 'dying' || u.hp <= 0 || u.isStructure || u.isNest || u.isBoss) continue;
    const role = getUnitFormationRole(u, false);
    if (role === 'frontline') {
      frontlineUnits.push(u);
    } else if (role === 'midline' && u.behavior !== 'assassin_strike') {
      midlineUnits.push(u);
      if (u.behavior === 'ranged_projectile') {
        archerUnits.push(u);
      }
    }
  }

  const front = summarizeFormationTier(frontlineUnits, dir);
  const mid = summarizeFormationTier(midlineUnits, dir);
  const arch = summarizeFormationTier(archerUnits, dir);

  return {
    dir,
    hasFrontline: front.has,
    frontlineLeadX: front.leadX,
    frontlineAnchorX: front.anchorX,
    frontlinePaceSpeed: front.paceSpeed,
    frontlineStationary: front.stationary,
    hasMidline: mid.has,
    midlineLeadX: mid.leadX,
    midlineAnchorX: mid.anchorX,
    midlinePaceSpeed: mid.paceSpeed,
    midlineStationary: mid.stationary,
    hasArcher: arch.has,
    archerLeadX: arch.leadX,
    archerAnchorX: arch.anchorX,
    archerPaceSpeed: arch.paceSpeed,
    archerStationary: arch.stationary,
    frontlineUnits,
    archerUnits,
    midlineUnits,
  };
}

function hasLocalFormationEscort(
  unit: UnitEntity,
  tierUnits: UnitEntity[],
  dir: 1 | -1,
  lookbackLimit: number
): boolean {
  for (let i = 0; i < tierUnits.length; i++) {
    const ally = tierUnits[i];
    if (ally.uid === unit.uid) continue;
    if ((ally.x - unit.x) * dir >= -lookbackLimit) {
      return true;
    }
  }
  return false;
}

interface FormationGuidance {
  role: FormationRole;
  hasAnchor: boolean;
  hasFrontlineProtection: boolean;
  desiredX: number;
  paceSpeed: number;
  anchorStationary: boolean;
}

function computeFormationGuidance(
  unit: UnitEntity,
  anchors: FormationAnchors,
  homeEdge: number,
  inCombat: boolean,
  isSpecialTargetingActive: boolean
): FormationGuidance {
  const role = getUnitFormationRole(unit, isSpecialTargetingActive);
  if (role === 'frontline' || role === 'special') {
    return {
      role,
      hasAnchor: false,
      hasFrontlineProtection: false,
      desiredX: unit.x,
      paceSpeed: Infinity,
      anchorStationary: false,
    };
  }

  const dir = anchors.dir;
  const lookback = inCombat
    ? FORMATION_CONFIG.ESCORT_LOOKBACK_COMBAT
    : FORMATION_CONFIG.ESCORT_LOOKBACK_MARCH;
  const stagger = ((unit.uid % 5) - 2) * 7;

  const frontEscortActive =
    anchors.hasFrontline &&
    hasLocalFormationEscort(unit, anchors.frontlineUnits, dir, lookback);
  const archerEscortActive =
    anchors.hasArcher &&
    hasLocalFormationEscort(unit, anchors.archerUnits, dir, lookback);
  const midlineEscortActive =
    anchors.hasMidline &&
    hasLocalFormationEscort(unit, anchors.midlineUnits, dir, lookback);

  let hasAnchor = false;
  let desiredX = unit.x;
  let paceSpeed = Infinity;
  let anchorStationary = false;

  if (isBacklineSniperUnit(unit)) {
    const candidates: number[] = [];
    if (frontEscortActive) {
      candidates.push(anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_LONGBOW_FRONT + stagger));
      paceSpeed = Math.min(paceSpeed, anchors.frontlinePaceSpeed);
      anchorStationary = anchorStationary || anchors.frontlineStationary;
    }
    if (archerEscortActive) {
      candidates.push(
        anchors.archerAnchorX - dir * (FORMATION_CONFIG.OFFSET_LONGBOW_BEHIND_ARCHER + stagger * 0.5)
      );
      paceSpeed = Math.min(paceSpeed, anchors.archerPaceSpeed);
      anchorStationary = anchorStationary || anchors.archerStationary;
    } else if (!frontEscortActive && midlineEscortActive) {
      candidates.push(
        anchors.midlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_LONGBOW_BEHIND_ARCHER + stagger * 0.5)
      );
      paceSpeed = Math.min(paceSpeed, anchors.midlinePaceSpeed);
      anchorStationary = anchorStationary || anchors.midlineStationary;
    }
    if (candidates.length > 0) {
      hasAnchor = true;
      desiredX = dir === 1 ? Math.min(...candidates) : Math.max(...candidates);
    }
  } else if (unit.behavior === 'siege_artillery') {
    const candidates: number[] = [];
    if (frontEscortActive) {
      candidates.push(anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_SIEGE_FRONT + stagger));
      paceSpeed = Math.min(paceSpeed, anchors.frontlinePaceSpeed);
      anchorStationary = anchorStationary || anchors.frontlineStationary;
    }
    if (midlineEscortActive) {
      candidates.push(
        anchors.midlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_SIEGE_MIDLINE_FALLBACK + stagger)
      );
      paceSpeed = Math.min(paceSpeed, anchors.midlinePaceSpeed);
      anchorStationary = anchorStationary || anchors.midlineStationary;
    }
    if (candidates.length > 0) {
      hasAnchor = true;
      desiredX = dir === 1 ? Math.min(...candidates) : Math.max(...candidates);
    }
  } else if (unit.behavior === 'healer_support' || unit.behavior === 'holy_cleric') {
    if (frontEscortActive) {
      hasAnchor = true;
      desiredX = anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_HEALER + stagger);
      paceSpeed = anchors.frontlinePaceSpeed;
      anchorStationary = anchors.frontlineStationary;
    } else if (midlineEscortActive) {
      hasAnchor = true;
      desiredX =
        anchors.midlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_HEALER_MIDLINE_FALLBACK + stagger * 0.7);
      paceSpeed = anchors.midlinePaceSpeed;
      anchorStationary = anchors.midlineStationary;
    }
  } else if (unit.behavior === 'ranged_projectile') {
    if (frontEscortActive) {
      hasAnchor = true;
      desiredX = anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_ARCHER + stagger);
      paceSpeed = anchors.frontlinePaceSpeed;
      anchorStationary = anchors.frontlineStationary;
    }
  } else if (unit.behavior === 'assassin_strike') {
    if (frontEscortActive) {
      hasAnchor = true;
      desiredX = anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_ASSASSIN_STANDBY + stagger * 0.5);
      paceSpeed = anchors.frontlinePaceSpeed;
      anchorStationary = anchors.frontlineStationary;
    }
  } else {
    // Mage / hex caster / ranged summoner
    if (frontEscortActive) {
      hasAnchor = true;
      desiredX = anchors.frontlineAnchorX - dir * (FORMATION_CONFIG.OFFSET_MAGE + stagger);
      paceSpeed = anchors.frontlinePaceSpeed;
      anchorStationary = anchors.frontlineStationary;
    }
  }

  const safeHomeFloor = homeEdge + dir * 38;
  if (dir === 1) {
    desiredX = Math.max(safeHomeFloor, desiredX);
  } else {
    desiredX = Math.min(safeHomeFloor, desiredX);
  }

  return {
    role,
    hasAnchor,
    hasFrontlineProtection: frontEscortActive,
    desiredX,
    paceSpeed,
    anchorStationary,
  };
}

function computeFormationMarchFactor(
  unit: UnitEntity,
  guidance: FormationGuidance,
  dir: 1 | -1,
  baseFactor: number
): { moveFactor: number; shouldHoldPosition: boolean } {
  if (!guidance.hasAnchor) {
    return { moveFactor: baseFactor, shouldHoldPosition: false };
  }

  const aheadOfDesired = (unit.x - guidance.desiredX) * dir;
  if (aheadOfDesired < -16) {
    // Behind formation slot: advance smoothly at full speed to catch up
    return { moveFactor: baseFactor, shouldHoldPosition: false };
  }

  if (guidance.anchorStationary && aheadOfDesired >= -14) {
    // Protecting rank ahead is stationary in battle; hold rank cleanly instead of pushing ahead
    return { moveFactor: 0, shouldHoldPosition: true };
  }

  if (aheadOfDesired > 46) {
    // Noticeably ahead of formation slot while marching: pause briefly so faster/forward ranks pass cleanly
    return { moveFactor: 0, shouldHoldPosition: true };
  }

  if (aheadOfDesired > 16) {
    // Slightly ahead of desired rank: slow smoothly so frontline/archers pull ahead
    return { moveFactor: Math.min(baseFactor, 0.2), shouldHoldPosition: false };
  }

  // Inside formation sweet spot [-16, +16]: match pace of the forward anchor (never exceed slowed baseFactor)
  if (Number.isFinite(guidance.paceSpeed) && guidance.paceSpeed > 0) {
    const matched = (guidance.paceSpeed * 0.96) / Math.max(1, unit.moveSpeed);
    return {
      moveFactor: Math.max(0, Math.min(baseFactor, Math.max(0.24, matched))),
      shouldHoldPosition: false,
    };
  }

  return { moveFactor: baseFactor, shouldHoldPosition: false };
}

function applySoftUnitSpacing(
  unit: UnitEntity,
  unitIdx: number,
  sortedAllies: UnitEntity[],
  snapX: number[],
  snapLaneY: number[],
  dir: number,
  moveFactor: number,
  dt: number,
  targetLaneY?: number | null
): { forwardSpeed: number; sepX: number; sepY: number } {
  const isMarching = unit.animState === 'march';
  const baseForward = isMarching ? unit.moveSpeed * moveFactor : 0;

  if (unit.isStructure || unit.isBoss || unitIdx < 0) {
    return { forwardSpeed: dir * baseForward, sepX: 0, sepY: 0 };
  }

  const selfX = snapX[unitIdx];
  const selfLaneY = snapLaneY[unitIdx];
  const maxSearchDist = 56;
  let sepX = 0;
  let sepY = 0;

  const isFlanker =
    unit.behavior === 'cavalry_charge' ||
    unit.behavior === 'assassin_strike' ||
    unit.enemyDefId === 'beast_runner' ||
    unit.enemyDefId === 'rift_creature';
  const [laneMinY, laneMaxY] = getUnitLaneBounds(unit);

  if (sortedAllies.length > 1) {
    const scanNeighbor = (ally: UnitEntity, allyIdx: number) => {
      if (ally.uid === unit.uid) return;
      const allyX = snapX[allyIdx];
      const allyLaneY = snapLaneY[allyIdx];
      const dx = selfX - allyX;
      const absDx = Math.abs(dx);
      const dy = selfLaneY - allyLaneY;
      const absDy = Math.abs(dy);
      const minGap = (unit.radius + ally.radius) * 0.78;
      const proximityY =
        unit.isBoss || ally.isBoss || unit.radius >= 20 || ally.radius >= 20 ? 42 : 34;

      if (absDx >= minGap || absDy >= proximityY) return;

      const overlapX = minGap - absDx;
      const allyAhead = (allyX - selfX) * dir > 0.5;
      let sideDir: number;
      if (absDy >= 0.6) {
        sideDir = dy > 0 ? 1 : -1;
      } else if (selfLaneY <= laneMinY + 6) {
        sideDir = 1;
      } else if (selfLaneY >= laneMaxY - 6) {
        sideDir = -1;
      } else {
        sideDir = unit.uid > ally.uid ? 1 : -1;
      }

      if (isMarching) {
        const nearOrAhead = (allyX - selfX) * dir > -minGap * 0.35;
        const shouldPassThrough =
          ally.isStructure ||
          ally.animState !== 'march' ||
          unit.moveSpeed > ally.moveSpeed + 3 ||
          unit.behavior === 'assassin_strike' ||
          unit.behavior === 'cavalry_charge';

        const allyOvertakingFromBehind =
          !allyAhead &&
          ally.animState === 'march' &&
          (ally.moveSpeed > unit.moveSpeed + 3 ||
            ally.behavior === 'assassin_strike' ||
            ally.behavior === 'cavalry_charge');

        if (
          ally.isStructure ||
          ally.animState !== 'march' ||
          (shouldPassThrough && nearOrAhead) ||
          allyOvertakingFromBehind
        ) {
          // Weave smoothly across the wide road band while maintaining normal forward speed.
          const weaveSpan = isFlanker ? 38 : 30;
          if (absDy < weaveSpan) {
            sepY += sideDir * (weaveSpan - absDy) * (isFlanker ? 1.85 : 1.5);
          }
          return;
        }

        if (absDx < 0.5) {
          // Deterministic spread if two allies share almost identical X
          const tieDir = unit.uid > ally.uid ? 1 : -1;
          sepX += tieDir * Math.min(12, unit.moveSpeed * 0.2);
          if (absDy < 32) sepY += sideDir * (32 - absDy) * 1.5;
        } else {
          const pushDir = dx > 0 ? 1 : -1;
          // Gently separate horizontally, but never slow or push backward past 25% of forward speed
          sepX += pushDir * overlapX * 1.15;
          if (absDy < 28) {
            sepY += sideDir * (28 - absDy) * 1.3;
          }
        }
      } else if (!ally.isStructure && ally.animState !== 'march') {
        // Stationary friendly units fan out smoothly in laneY across the widened warpath
        // (and preserve breathing room around bosses/large troops) without pushing out of range.
        const spreadXThreshold = Math.max(12, minGap * 0.75);
        const spreadYThreshold = ally.isBoss || ally.radius >= 20 ? 38 : 30;
        if (absDx < spreadXThreshold && absDy < spreadYThreshold) {
          sepY += sideDir * (spreadYThreshold - absDy) * 1.45;
        }
      }
    };

    for (let j = unitIdx - 1; j >= 0; j--) {
      const ally = sortedAllies[j];
      if (selfX - snapX[j] > maxSearchDist) break;
      scanNeighbor(ally, j);
    }
    for (let j = unitIdx + 1; j < sortedAllies.length; j++) {
      const ally = sortedAllies[j];
      if (snapX[j] - selfX > maxSearchDist) break;
      scanNeighbor(ally, j);
    }
  }

  // Soft lateral drift toward active melee engagement target's lane or unit's own preferred lane
  const hasExplicitTargetLane = targetLaneY !== undefined && targetLaneY !== null;
  const desiredY = hasExplicitTargetLane
    ? Math.max(laneMinY, Math.min(laneMaxY, targetLaneY))
    : unit.preferredLaneY;
  const latDiff = desiredY - selfLaneY;
  if (hasExplicitTargetLane && Math.abs(latDiff) > 2) {
    sepY += Math.max(-22, Math.min(22, latDiff * 1.35));
  } else if (isMarching && Math.abs(latDiff) > 3 && Math.abs(sepY) < 6) {
    sepY += Math.max(-8, Math.min(8, latDiff * 0.45));
  }

  if (isMarching) {
    // Guarantee separation NEVER stops or reverses a marching unit!
    const maxYieldBack = baseForward * 0.25;
    const maxBoostForward = Math.min(24, Math.max(8, baseForward * 0.35));
    const alongDir = sepX * dir;
    const clampedAlong = Math.max(-maxYieldBack, Math.min(maxBoostForward, alongDir));
    sepX = clampedAlong * dir;
  } else {
    sepX = 0;
  }

  sepY = Math.max(-44, Math.min(44, sepY));

  const forwardSpeed = dir * baseForward;
  if (sepY !== 0) {
    unit.laneY = Math.max(laneMinY, Math.min(laneMaxY, unit.laneY + sepY * dt));
  }

  return { forwardSpeed, sepX, sepY };
}

function updateHealerUnit(
  state: GameState,
  unit: UnitEntity,
  unitIdx: number,
  allies: UnitEntity[],
  allySnapX: number[],
  allySnapLaneY: number[],
  anchors: FormationAnchors,
  hostiles: UnitEntity[],
  dt: number,
  events?: EngineEvents
) {
  const dir = unit.faction === 'player' ? 1 : -1;
  const homeEdge = getFortressFrontEdge(
    unit.faction === 'player' ? state.playerFortress : state.enemyFortress
  );

  let bestPatient: UnitEntity | null = null;
  let lowestHpRatio = 0.995;

  for (const ally of allies) {
    if (ally.uid === unit.uid || ally.animState === 'dying' || ally.hp <= 0 || ally.hp >= ally.maxHp) {
      continue;
    }
    const edgeDist = Math.abs(ally.x - unit.x) - unit.radius - ally.radius;
    const activeSwingReach =
      unit.attackTimer > 0 && unit.targetUid === ally.uid ? unit.attackRange + 28 : unit.attackRange;
    if (edgeDist <= activeSwingReach) {
      const ratio = ally.hp / ally.maxHp;
      if (ratio < lowestHpRatio) {
        lowestHpRatio = ratio;
        bestPatient = ally;
      }
    }
  }

  let closestEnemy: UnitEntity | null = null;
  let closestEnemyDist = Infinity;
  for (const foe of hostiles) {
    if (foe.animState === 'dying' || foe.hp <= 0 || foe.tags.includes('flying')) continue;
    const d = Math.abs(foe.x - unit.x) - unit.radius - foe.radius;
    if (d < closestEnemyDist) {
      closestEnemyDist = d;
      closestEnemy = foe;
    }
  }

  const hasAlliedFrontlineAhead = allies.some(
    (ally) =>
      ally.uid !== unit.uid &&
      ally.animState !== 'dying' &&
      ally.hp > 0 &&
      ally.defId !== 'healer' &&
      ally.defId !== 'holy_staff' &&
      (ally.x - unit.x) * dir > 10 &&
      Math.abs(ally.x - unit.x) < 170
  );

  const guidance = computeFormationGuidance(
    unit,
    anchors,
    homeEdge,
    bestPatient !== null || (closestEnemy !== null && closestEnemyDist <= 185),
    false
  );
  const aheadOfDesired = (unit.x - guidance.desiredX) * dir;
  const distToHome = (unit.x - homeEdge) * dir;
  const enemyAhead = closestEnemy !== null && (closestEnemy.x - unit.x) * dir >= -unit.radius;

  const canStepBackSafely =
    distToHome > 40 &&
    (!bestPatient ||
      Math.abs(bestPatient.x - unit.x) - unit.radius - bestPatient.radius + 18 <= unit.attackRange);

  // Holy Staff Cleric burst Divine Light check (5/5 successful heals, holds until an injured ally is in range)
  if (
    unit.defId === 'holy_staff' &&
    unit.specialAttackChargeMax > 0 &&
    unit.specialAttackChargeCount >= unit.specialAttackChargeMax &&
    (unit.attackTimer <= 0 || unit.hasFiredThisSwing)
  ) {
    const castDivineLight = triggerHolyClericDivineLight(state, unit, allies, events);
    if (castDivineLight) {
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      return;
    }
  }

  if (unit.attackTimer > 0) {
    unit.attackTimer = Math.max(0, unit.attackTimer - dt);
    const elapsedRatio = 1 - unit.attackTimer / unit.attackCycleDuration;

    if (elapsedRatio < unit.windupRatio) {
      unit.animState = 'windup';
    } else {
      unit.animState = 'attack';
      if (!unit.hasFiredThisSwing) {
        unit.hasFiredThisSwing = true;
        if (bestPatient) {
          const healerSynMult =
            unit.faction === 'player'
              ? 1 + Math.min(SYNERGY_CAPS.MAX_HEAL_BONUS_PCT, unit.synergyBonuses?.healEffectivenessPct ?? 0)
              : 1;
          const patientIncomingMult =
            1 + Math.min(SYNERGY_CAPS.MAX_INCOMING_HEAL_BONUS_PCT, bestPatient.synergyBonuses?.incomingHealBonusPct ?? 0);
          const effectiveHealCap = Math.round(unit.healAmount * healerSynMult * patientIncomingMult);
          const heal = Math.min(effectiveHealCap, bestPatient.maxHp - bestPatient.hp);
          if (heal > 0) {
            bestPatient.hp += heal;
            const isEliteHealer = unit.defId === 'holy_staff';
            if (
              isEliteHealer &&
              unit.specialAttackChargeMax > 0 &&
              unit.specialAttackChargeCount < unit.specialAttackChargeMax
            ) {
              unit.specialAttackChargeCount += 1;
            }
            state.effects.push({
              id: state.nextUid++,
              kind: 'heal_beam',
              x: unit.x,
              y: unit.laneY - (isEliteHealer ? 34 : 24),
              targetX: bestPatient.x,
              targetY: bestPatient.laneY - 20,
              radius: isEliteHealer ? 30 : 18,
              color: isEliteHealer ? '#fde047' : '#34d399',
              age: 0,
              duration: isEliteHealer ? 0.48 : 0.35,
            });
            state.effects.push({
              id: state.nextUid++,
              kind: 'heal_ring',
              x: bestPatient.x,
              y: bestPatient.laneY,
              radius: isEliteHealer ? Math.max(28, bestPatient.radius * 1.9) : bestPatient.radius * 1.4,
              color: isEliteHealer ? '#facc15' : '#6ee7b7',
              age: 0,
              duration: isEliteHealer ? 0.54 : 0.4,
            });
            if (isEliteHealer) {
              state.effects.push({
                id: state.nextUid++,
                kind: 'divine_light_burst',
                x: bestPatient.x,
                y: bestPatient.laneY,
                radius: 56,
                color: '#fde047',
                age: 0,
                duration: 0.5,
              });
            }
            state.floatingTexts.push({
              id: state.nextUid++,
              x: bestPatient.x,
              y: bestPatient.laneY - 38,
              text: `+${Math.round(heal)}`,
              color: isEliteHealer ? '#fef08a' : '#6ee7b7',
              age: 0,
              duration: isEliteHealer ? 0.78 : 0.7,
            });
            events?.onSound?.('heal_cast');
            if (unit.faction === 'player') {
              const cleanseLvl = state.synergyRuntime.armyModifiers.cleanseWeakenLevel;
              if (cleanseLvl > 0 && bestPatient.weakenTimer > 0) {
                bestPatient.weakenTimer = cleanseLvl >= 2 ? 0 : bestPatient.weakenTimer * 0.5;
              }
              const supportTier = state.synergyRuntime.activeTiers.support;
              if (supportTier > 0 && bestPatient.supportShieldCooldownTimer <= 0) {
                const shieldPct = SYNERGY_BALANCE.support.shieldPct[supportTier - 1] ?? 0.02;
                grantSynergyShield(
                  state,
                  bestPatient,
                  shieldPct,
                  SYNERGY_CAPS.SUPPORT_SHIELD_DURATION
                );
                bestPatient.supportShieldCooldownTimer = SYNERGY_CAPS.SUPPORT_SHIELD_COOLDOWN;
              }
              if (
                state.synergyRuntime.activeTiers.sacred_vanguard >= 3 &&
                (bestPatient.defId === 'swordsman' || bestPatient.defId === 'tank') &&
                bestPatient.sacredShieldCooldownTimer <= 0
              ) {
                grantSynergyShield(
                  state,
                  bestPatient,
                  SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_PCT,
                  SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_DURATION
                );
                bestPatient.sacredShieldCooldownTimer = SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_COOLDOWN;
              }
            }

            // Healer Level 5 Area Mending Wave: restores 35% heal value to up to 2 nearby injured allies
            if (unit.healSplashRadius > 0) {
              const secondaryPatients = allies
                .filter(
                  (ally) =>
                    ally.uid !== unit.uid &&
                    ally.uid !== bestPatient.uid &&
                    ally.animState !== 'dying' &&
                    ally.hp > 0 &&
                    ally.hp < ally.maxHp &&
                    Math.abs(ally.x - bestPatient.x) <= unit.healSplashRadius
                )
                .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)
                .slice(0, 2);

              for (const ally of secondaryPatients) {
                const allyIncomingMult =
                  1 +
                  Math.min(
                    SYNERGY_CAPS.MAX_INCOMING_HEAL_BONUS_PCT,
                    ally.synergyBonuses?.incomingHealBonusPct ?? 0
                  );
                const splashHeal = Math.min(
                  Math.max(1, Math.round(unit.healAmount * 0.35 * healerSynMult * allyIncomingMult)),
                  ally.maxHp - ally.hp
                );
                if (splashHeal > 0) {
                  ally.hp += splashHeal;
                  const isEliteHealer = unit.defId === 'holy_staff';
                  if (isEliteHealer) {
                    state.effects.push({
                      id: state.nextUid++,
                      kind: 'heal_beam',
                      x: unit.x,
                      y: unit.laneY - 34,
                      targetX: ally.x,
                      targetY: ally.laneY - 20,
                      radius: 26,
                      color: '#fde047',
                      age: 0,
                      duration: 0.42,
                    });
                  }
                  state.effects.push({
                    id: state.nextUid++,
                    kind: 'heal_ring',
                    x: ally.x,
                    y: ally.laneY,
                    radius: isEliteHealer ? Math.max(24, ally.radius * 1.6) : ally.radius * 1.15,
                    color: isEliteHealer ? '#fde047' : '#6ee7b7',
                    age: 0,
                    duration: isEliteHealer ? 0.46 : 0.34,
                  });
                  state.floatingTexts.push({
                    id: state.nextUid++,
                    x: ally.x,
                    y: ally.laneY - 34,
                    text: `+${Math.round(splashHeal)}`,
                    color: isEliteHealer ? '#fef08a' : '#a7f3d0',
                    age: 0,
                    duration: 0.6,
                  });
                  if (unit.faction === 'player') {
                    const cleanseLvl = state.synergyRuntime.armyModifiers.cleanseWeakenLevel;
                    if (cleanseLvl > 0 && ally.weakenTimer > 0) {
                      ally.weakenTimer = cleanseLvl >= 2 ? 0 : ally.weakenTimer * 0.5;
                    }
                    const splashSupportTier = state.synergyRuntime.activeTiers.support;
                    if (splashSupportTier > 0 && ally.supportShieldCooldownTimer <= 0) {
                      const shieldPct =
                        SYNERGY_BALANCE.support.shieldPct[splashSupportTier - 1] ?? 0.02;
                      grantSynergyShield(
                        state,
                        ally,
                        shieldPct,
                        SYNERGY_CAPS.SUPPORT_SHIELD_DURATION
                      );
                      ally.supportShieldCooldownTimer = SYNERGY_CAPS.SUPPORT_SHIELD_COOLDOWN;
                    }
                    if (
                      state.synergyRuntime.activeTiers.sacred_vanguard >= 3 &&
                      (ally.defId === 'swordsman' || ally.defId === 'tank') &&
                      ally.sacredShieldCooldownTimer <= 0
                    ) {
                      grantSynergyShield(
                        state,
                        ally,
                        SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_PCT,
                        SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_DURATION
                      );
                      ally.sacredShieldCooldownTimer = SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_COOLDOWN;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    const shouldRepositionBack =
      canStepBackSafely &&
      elapsedRatio > unit.windupRatio + 0.04 &&
      ((guidance.hasAnchor && aheadOfDesired > 20) ||
        (closestEnemy !== null && closestEnemyDist < 105 && enemyAhead && (guidance.hasAnchor || hasAlliedFrontlineAhead)));

    if (shouldRepositionBack) {
      unit.x -= dir * unit.moveSpeed * 0.65 * dt;
      unit.walkPhase += dt * 7;
    }
    applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
    return;
  }

  if (bestPatient) {
    unit.targetUid = bestPatient.uid;
    unit.targetIsFortress = false;
    unit.attackTimer = unit.attackCycleDuration;
    unit.hasFiredThisSwing = false;
    unit.animState = 'windup';
    applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
    return;
  }

  const injuredAhead = allies.some(
    (ally) =>
      ally.uid !== unit.uid &&
      ally.animState !== 'dying' &&
      ally.hp > 0 &&
      ally.hp < ally.maxHp &&
      (ally.x - unit.x) * dir > 0
  );

  // If Healer is too far forward relative to active frontline/midline while threats are near or frontline is stationary, fall back smoothly
  if (
    guidance.hasAnchor &&
    aheadOfDesired > 20 &&
    ((closestEnemy && enemyAhead && closestEnemyDist < 185) || guidance.anchorStationary)
  ) {
    unit.animState = 'recover';
    if (distToHome > 40) {
      unit.x -= dir * unit.moveSpeed * 0.65 * dt;
      unit.walkPhase += dt * 7;
    }
    applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
    return;
  }

  if (!injuredAhead && closestEnemy && enemyAhead && closestEnemyDist < 145 && !hasAlliedFrontlineAhead && !guidance.hasAnchor) {
    unit.animState = 'recover';
    if (closestEnemyDist < 68 && distToHome > 46) {
      unit.x -= dir * unit.moveSpeed * 0.45 * dt;
      unit.walkPhase += dt * 6;
    }
    applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
    return;
  }
  if (closestEnemy && enemyAhead && closestEnemyDist < 120 && (hasAlliedFrontlineAhead || guidance.hasAnchor)) {
    unit.animState = 'recover';
    applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
    return;
  }

  const baseFactor = unit.speedBuffTimer > 0 ? 1.32 : 1.0;
  let moveFactor = baseFactor;
  if (!injuredAhead && guidance.hasAnchor) {
    const marchCtrl = computeFormationMarchFactor(unit, guidance, dir, baseFactor);
    if (marchCtrl.shouldHoldPosition) {
      unit.animState = 'recover';
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      return;
    }
    moveFactor = marchCtrl.moveFactor;
  }

  unit.animState = 'march';
  const { forwardSpeed, sepX } = applySoftUnitSpacing(
    unit,
    unitIdx,
    allies,
    allySnapX,
    allySnapLaneY,
    dir,
    moveFactor,
    dt
  );
  unit.x += (forwardSpeed + sepX) * dt;
  unit.walkPhase += dt * (unit.moveSpeed * moveFactor * 0.14);
}

function computeUnitEffectiveDamage(unit: UnitEntity): number {
  const dmgBuff =
    (unit.damageBuffTimer > 0 ? 1.22 : 1) *
    (unit.warCryTimer > 0 ? 1 + unit.warCryDamageBonus : 1);
  const weakenDebuff = unit.weakenTimer > 0 ? 0.75 : 1;
  const isPlayerUnit = unit.faction === 'player';
  const synDmgBonus = isPlayerUnit ? unit.synergyBonuses?.damageBonusPct ?? 0 : 0;
  const synMagicBonus =
    isPlayerUnit && unit.attackType === 'magic' ? unit.synergyBonuses?.magicDamageBonusPct ?? 0 : 0;
  const synSpecialBonus =
    isPlayerUnit && unit.behavior === 'golem_slam'
      ? unit.synergyBonuses?.specialAttackBonusPct ?? 0
      : 0;
  const synOutMult =
    1 +
    Math.min(
      SYNERGY_CAPS.MAX_OUTGOING_DAMAGE_BONUS_PCT,
      synDmgBonus + synMagicBonus + synSpecialBonus
    );
  return unit.damage * dmgBuff * weakenDebuff * synOutMult;
}

function triggerHolyClericDivineLight(
  state: GameState,
  unit: UnitEntity,
  allies: UnitEntity[],
  events?: EngineEvents
): boolean {
  const usesCharge = unit.specialAttackChargeMax > 0;
  if (usesCharge) {
    if (unit.specialAttackChargeCount < unit.specialAttackChargeMax) return false;
  } else {
    if (unit.abilityCooldown <= 0 || unit.abilityTimer > 0) return false;
  }

  const divineLightRadius = 210;
  const injuredAllies = allies
    .filter(
      (ally) =>
        ally.animState !== 'dying' &&
        ally.hp > 0 &&
        !ally.isStructure &&
        ally.hp < ally.maxHp - 0.5 &&
        Math.hypot(ally.x - unit.x, ally.laneY - unit.laneY) <= divineLightRadius
    )
    .sort((a, b) => {
      const ratioDiff = a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp);
      if (Math.abs(ratioDiff) > 0.03) return ratioDiff;
      return Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x);
    });

  // Hold accumulated 5/5 charge until injured allies inside Divine Light radius actually need healing
  if (injuredAllies.length === 0) return false;

  const burstCluster = injuredAllies;

  if (usesCharge) {
    unit.specialAttackChargeCount = 0;
  } else {
    unit.abilityTimer = unit.abilityCooldown;
  }
  unit.abilityAnimKind = 'divine_light';
  unit.abilityAnimDuration = 0.62;
  unit.abilityAnimTimer = 0.62;
  unit.attackTimer = Math.max(unit.attackTimer, 0.38);
  unit.hasFiredThisSwing = true;
  unit.animState = 'attack';

  const healerSynMult =
    unit.faction === 'player'
      ? 1 + Math.min(SYNERGY_CAPS.MAX_HEAL_BONUS_PCT, unit.synergyBonuses?.healEffectivenessPct ?? 0)
      : 1;

  for (let i = 0; i < burstCluster.length; i++) {
    const ally = burstCluster[i];
    const incomingMult =
      1 +
      Math.min(
        SYNERGY_CAPS.MAX_INCOMING_HEAL_BONUS_PCT,
        ally.synergyBonuses?.incomingHealBonusPct ?? 0
      );
    const healScale = i === 0 ? 1.25 : 0.75;
    const rawHeal = Math.round(unit.healAmount * healScale * healerSynMult * incomingMult);
    const actualHeal = Math.min(rawHeal, Math.max(0, ally.maxHp - ally.hp));
    if (actualHeal > 0) {
      ally.hp += actualHeal;
      state.effects.push({
        id: state.nextUid++,
        kind: 'heal_beam',
        x: unit.x,
        y: unit.laneY - 32,
        targetX: ally.x,
        targetY: ally.laneY - 18,
        radius: 18,
        color: '#fde047',
        age: 0,
        duration: 0.42,
      });
      state.effects.push({
        id: state.nextUid++,
        kind: 'heal_ring',
        x: ally.x,
        y: ally.laneY,
        radius: Math.max(22, ally.radius * 1.45),
        color: '#facc15',
        age: 0,
        duration: 0.48,
      });
      state.floatingTexts.push({
        id: state.nextUid++,
        x: ally.x,
        y: ally.laneY - 38,
        text: `+${Math.round(actualHeal)}`,
        color: '#fef08a',
        age: 0,
        duration: 0.72,
      });
    }

    if (unit.faction === 'player') {
      const cleanseLvl = state.synergyRuntime.armyModifiers.cleanseWeakenLevel;
      if (cleanseLvl > 0 && ally.weakenTimer > 0) {
        ally.weakenTimer = cleanseLvl >= 2 ? 0 : ally.weakenTimer * 0.5;
      }
      const supportTier = state.synergyRuntime.activeTiers.support;
      if (supportTier > 0 && ally.supportShieldCooldownTimer <= 0) {
        const shieldPct = SYNERGY_BALANCE.support.shieldPct[supportTier - 1] ?? 0.02;
        grantSynergyShield(state, ally, shieldPct, SYNERGY_CAPS.SUPPORT_SHIELD_DURATION);
        ally.supportShieldCooldownTimer = SYNERGY_CAPS.SUPPORT_SHIELD_COOLDOWN;
      }
      if (
        state.synergyRuntime.activeTiers.sacred_vanguard >= 3 &&
        (ally.defId === 'swordsman' || ally.defId === 'tank') &&
        ally.sacredShieldCooldownTimer <= 0
      ) {
        grantSynergyShield(
          state,
          ally,
          SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_PCT,
          SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_DURATION
        );
        ally.sacredShieldCooldownTimer = SYNERGY_CAPS.SACRED_VANGUARD_SHIELD_COOLDOWN;
      }
    }
  }

  state.effects.push({
    id: state.nextUid++,
    kind: 'divine_light_burst',
    x: unit.x,
    y: unit.laneY,
    radius: divineLightRadius,
    color: '#fde047',
    age: 0,
    duration: 0.58,
  });
  events?.onSound?.('heal_cast');

  return true;
}

function updateActiveSpecialistAbility(
  state: GameState,
  unit: UnitEntity,
  targetFortress: FortressEntity,
  minX: number,
  maxX: number,
  dt: number,
  events?: EngineEvents
): boolean {
  if (!unit.activeAbilityKind) return false;

  const isPlayerSide = unit.faction === 'player';
  const attackerDefId = isPlayerSide ? unit.defId : undefined;
  const effectiveDamage = computeUnitEffectiveDamage(unit);
  const synVsRanged = isPlayerSide ? unit.synergyBonuses?.damageVsRangedPct || undefined : undefined;
  const synVsSupport = isPlayerSide ? unit.synergyBonuses?.damageVsSupportPct || undefined : undefined;
  const synVsLargeEliteBoss = isPlayerSide
    ? unit.synergyBonuses?.damageVsLargeEliteBossPct || undefined
    : undefined;
  const synCombinedArms = isPlayerSide
    ? unit.synergyBonuses?.combinedArmsDamageBonusPct || undefined
    : undefined;
  const totalStructureDamageBonus =
    unit.structureDamageBonus +
    (isPlayerSide ? unit.synergyBonuses?.structureDamageBonusPct ?? 0 : 0);
  const targetFortressEdge = getFortressFrontEdge(targetFortress);

  unit.activeAbilityTimer += dt;
  const t = unit.activeAbilityTimer;
  const dir = unit.activeAbilityDir;

  if (unit.activeAbilityKind === 'ground_slam') {
    unit.animState = t < 0.38 ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= 0.38) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = true;

      const slamScale = unit.baseSplashRadius > 0 ? unit.splashRadius / unit.baseSplashRadius : 1;
      const slamRadius = Math.round(160 * slamScale);
      const impactX = Math.max(minX, Math.min(maxX, unit.x + dir * 26));
      const candidates: UnitEntity[] = [];
      for (const foe of state.units) {
        if (
          foe.faction === unit.faction ||
          foe.animState === 'dying' ||
          foe.hp <= 0 ||
          foe.isStructure ||
          foe.isNest
        ) {
          continue;
        }
        if (!canUnitHitTarget(unit, foe)) continue;
        if (Math.abs(foe.x - impactX) <= slamRadius + foe.radius) {
          candidates.push(foe);
        }
      }
      candidates.sort((a, b) => Math.abs(a.x - impactX) - Math.abs(b.x - impactX));

      // Crushing Ground Slam: 2.25s AoE stun (0.85s vs bosses) + modest area damage
      const slamDamage = effectiveDamage * 0.65;
      const slamHitUids = new Set<number>();
      for (let i = 0; i < candidates.length; i++) {
        const foe = candidates[i];
        if (slamHitUids.has(foe.uid)) continue;
        slamHitUids.add(foe.uid);
        const kbDir = foe.x === impactX ? dir : foe.x > impactX ? 1 : -1;
        applyDamageToUnit(state, foe, slamDamage, kbDir, foe.isBoss ? unit.knockbackForce * 0.35 : unit.knockbackForce * 0.9, {
          attackType: unit.attackType,
          isAoE: i > 0,
          aoeHitIndex: i,
          armorPenetration: unit.armorPenetration || undefined,
          aoeDamageBonus: unit.aoeDamageBonus || undefined,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        if (foe.hp > 0 && foe.animState !== 'dying') {
          const stunDuration = foe.isBoss ? 0.85 : 2.25;
          foe.stunTimer = Math.max(foe.stunTimer, stunDuration);
          if (i < 6) {
            state.floatingTexts.push({
              id: state.nextUid++,
              x: foe.x,
              y: foe.laneY + foe.yOffset - 46,
              text: foe.isBoss ? 'RESISTED STUN' : 'STUNNED',
              color: '#fde047',
              age: 0,
              duration: 0.85,
            });
          }
        }
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: foe.x,
          y: foe.laneY + foe.yOffset - 16,
          radius: 18,
          color: '#fde047',
          age: 0,
          duration: 0.24,
        });
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'ground_shockwave',
        x: impactX,
        y: unit.laneY,
        radius: slamRadius,
        color: '#fbbf24',
        age: 0,
        duration: 0.56,
      });
      state.cameraShake = Math.max(state.cameraShake, 5.2);
      events?.onSound?.('golem_slam');
    }
  } else if (unit.activeAbilityKind === 'savage_whirlwind') {
    unit.animState = 'attack';
    if (unit.rootTimer <= 0) {
      const nextX = unit.x + dir * 64 * dt;
      const stopBound =
        dir === 1
          ? Math.min(maxX, targetFortressEdge - unit.radius - 10)
          : Math.max(minX, targetFortressEdge + unit.radius + 10);
      unit.x = dir === 1 ? Math.min(stopBound, nextX) : Math.max(stopBound, nextX);
      unit.walkPhase += dt * 14;
    }

    if (!unit.activeAbilityAppliedUids) {
      unit.activeAbilityAppliedUids = [];
    }

    const doSpinSlash = (isSecondSpin: boolean) => {
      const whirlRadius = 68;
      const targets = state.units
        .filter(
          (foe) =>
            foe.faction !== unit.faction &&
            foe.animState !== 'dying' &&
            foe.hp > 0 &&
            canUnitHitTarget(unit, foe) &&
            Math.abs(foe.x - unit.x) <= whirlRadius + foe.radius
        )
        .sort((a, b) => Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x))
        .slice(0, 6);

      const bleedDps = Math.max(6, Math.round(effectiveDamage * 0.46));
      for (let i = 0; i < targets.length; i++) {
        const foe = targets[i];
        const kbDir = foe.x === unit.x ? dir : foe.x > unit.x ? 1 : -1;
        applyDamageToUnit(state, foe, effectiveDamage * 0.82, kbDir, unit.knockbackForce * 0.75, {
          attackType: unit.attackType,
          isAoE: i > 0,
          aoeHitIndex: i,
          isCritHit: isSecondSpin && i === 0,
          armorPenetration: unit.armorPenetration || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        // Prevent duplicate bleeding application on the same enemy during a single Whirlwind sequence
        if (
          foe.animState !== 'dying' &&
          foe.hp > 0 &&
          !foe.isStructure &&
          !foe.isNest &&
          !unit.activeAbilityAppliedUids!.includes(foe.uid)
        ) {
          unit.activeAbilityAppliedUids!.push(foe.uid);
          foe.bleedTimer = Math.max(foe.bleedTimer, 4.0);
          foe.bleedDps = Math.max(foe.bleedDps, bleedDps);
          foe.bleedSourceUid = unit.uid;
        }
      }

      if (!isSecondSpin && !targetFortress.isDestroyed && Math.abs(targetFortressEdge - unit.x) <= whirlRadius + 10) {
        applyDamageToFortress(
          state,
          targetFortress,
          effectiveDamage * 1.15,
          unit.counters,
          events,
          isPlayerSide ? unit.uid : undefined,
          totalStructureDamageBonus || undefined,
          unit.attackType
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'whirlwind_slash',
        x: unit.x,
        y: unit.laneY - 14,
        radius: whirlRadius,
        color: '#f87171',
        age: 0,
        duration: 0.3,
      });
      events?.onSound?.('whirlwind_slash');
    };

    if (unit.activeAbilityStep === 0 && t >= 0.16) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      doSpinSlash(false);
    }
    if (unit.activeAbilityStep === 1 && t >= 0.44) {
      unit.activeAbilityStep = 2;
      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = true;
      doSpinSlash(true);
    }
  } else if (unit.activeAbilityKind === 'super_arrow_volley') {
    const triggerTimes = [0.06, 0.2, 0.34, 0.48, 0.62];
    unit.animState = t < 0.06 ? 'windup' : 'attack';

    while (unit.activeAbilityStep < triggerTimes.length && t >= triggerTimes[unit.activeAbilityStep]) {
      const strikeIdx = unit.activeAbilityStep;
      unit.activeAbilityStep += 1;

      const reach = unit.attackRange + (strikeIdx > 0 ? 36 : 12);
      const hostileFaction: Faction = unit.faction === 'player' ? 'enemy' : 'player';
      let targetUnit: UnitEntity | null = null;
      if (unit.activeAbilityTargetUid !== null) {
        const prevTarget = state.units.find(
          (u) =>
            u.uid === unit.activeAbilityTargetUid &&
            u.faction === hostileFaction &&
            u.animState !== 'dying' &&
            u.hp > 0 &&
            canUnitHitTarget(unit, u) &&
            Math.abs(u.x - unit.x) - unit.radius - u.radius <= reach
        );
        if (prevTarget) {
          targetUnit = prevTarget;
        }
      }

      if (!targetUnit) {
        let bestScore = Infinity;
        for (let i = 0; i < state.units.length; i++) {
          const foe = state.units[i];
          if (foe.faction !== hostileFaction || foe.animState === 'dying' || foe.hp <= 0) continue;
          if (!canUnitHitTarget(unit, foe)) continue;
          const edgeDist = Math.abs(foe.x - unit.x) - unit.radius - foe.radius;
          if (edgeDist > reach) continue;
          const inFront = (foe.x - unit.x) * dir >= -unit.radius;
          const score = inFront ? edgeDist : edgeDist + 120;
          if (score < bestScore) {
            bestScore = score;
            targetUnit = foe;
          }
        }
      }

      const fortressEdgeDist = Math.abs(targetFortressEdge - unit.x) - unit.radius;
      const fortressValid =
        !targetFortress.isDestroyed &&
        fortressEdgeDist <= reach &&
        (isFortressDamageable(targetFortress) || targetUnit === null);

      if (!targetUnit && !fortressValid) {
        unit.activeAbilityKind = null;
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.abilityAnimKind = null;
        unit.abilityAnimTimer = 0;
        unit.abilityAnimDuration = 0;
        if (strikeIdx > 0) {
          if (unit.specialAttackChargeMax > 0) {
            unit.specialAttackChargeCount = 0;
          }
          unit.attackTimer = unit.attackCycleDuration;
          unit.hasFiredThisSwing = true;
        }
        unit.animState = 'recover';
        return true;
      }

      if (strikeIdx === 0 && unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }

      unit.activeAbilityTargetUid = targetUnit ? targetUnit.uid : null;
      const destX = targetUnit ? targetUnit.x : targetFortressEdge;
      const destY = targetUnit
        ? targetUnit.laneY + targetUnit.yOffset - 20
        : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
      const destAltY = targetUnit ? targetUnit.yOffset : 0;

      const launchDir = destX === unit.x ? dir : destX > unit.x ? 1 : -1;
      unit.activeAbilityDir = launchDir;
      const muz = getTroopMuzzleOffset(unit.defId, unit.summonSpriteKey);
      const startX = unit.x + launchDir * muz.x;
      const yStagger = (strikeIdx - 2) * 1.4;
      const startY = unit.laneY + unit.yOffset + muz.y + yStagger;
      const dist = Math.max(20, Math.hypot(destX - startX, destY - startY));
      const speed = Math.max(580, (unit.projectileSpeed || 610) * 1.12);
      const duration = Math.max(0.16, dist / speed);
      const initialProgress = Math.min(0.42, Math.max(0, (t - triggerTimes[strikeIdx]) / duration));
      const initialArc = Math.min(26, dist * 0.08);
      const initialX = startX + (destX - startX) * initialProgress;
      const initialY =
        startY + (destY - startY) * initialProgress - 4 * initialArc * initialProgress * (1 - initialProgress);

      state.projectiles.push({
        id: state.nextUid++,
        kind: 'whispering_super_arrow',
        faction: unit.faction,
        attackerUid: unit.uid,
        attackerLevel: unit.level,
        x: initialX,
        y: initialY,
        startX,
        startY,
        targetX: destX,
        targetY: destY,
        targetAltY: destAltY,
        targetUid: targetUnit ? targetUnit.uid : null,
        targetTurretUid: null,
        targetIsFortress: !targetUnit && fortressValid,
        progress: initialProgress,
        duration,
        arcHeight: initialArc,
        damage: effectiveDamage * 1.2,
        splashRadius: 0,
        knockbackForce: unit.knockbackForce * 1.25,
        sourceCounters: unit.counters,
        attackType: unit.attackType,
        isMagic: false,
        isCritHit: false,
        hitUids: [],
        armorPenetration: Math.max(unit.armorPenetration, 0.24),
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        countsForWhisperingVolley: false,
      });

      if (strikeIdx === 0) {
        events?.onSound?.('crit_hit');
      }
      events?.onSound?.('arrow_shot');

      if (strikeIdx === triggerTimes.length - 1) {
        unit.attackTimer = unit.attackCycleDuration;
        unit.hasFiredThisSwing = true;
      }
    }
  } else if (unit.activeAbilityKind === 'twin_execution') {
    unit.animState = 'attack';
    const triggerTimes = [0.08, 0.24, 0.4];
    while (unit.activeAbilityStep < triggerTimes.length && t >= triggerTimes[unit.activeAbilityStep]) {
      const strikeIdx = unit.activeAbilityStep;
      unit.activeAbilityStep += 1;

      const hostileFaction: Faction = unit.faction === 'player' ? 'enemy' : 'player';
      let locked =
        unit.activeAbilityTargetUid !== null
          ? state.units.find(
              (u) =>
                u.uid === unit.activeAbilityTargetUid &&
                u.faction === hostileFaction &&
                u.animState !== 'dying' &&
                u.hp > 0
            )
          : undefined;

      // Retarget nearby living enemy if initial target died mid-combo; abort cleanly if none exist
      if (!locked) {
        let bestDist = Infinity;
        for (const candidate of state.units) {
          if (candidate.faction !== hostileFaction || candidate.animState === 'dying' || candidate.hp <= 0) {
            continue;
          }
          if (!canUnitHitTarget(unit, candidate)) continue;
          const edgeDist = Math.abs(candidate.x - unit.x) - unit.radius - candidate.radius;
          if (edgeDist <= unit.attackRange + 38 && edgeDist < bestDist) {
            bestDist = edgeDist;
            locked = candidate;
          }
        }
        unit.activeAbilityTargetUid = locked ? locked.uid : null;
      }

      if (!locked) {
        unit.activeAbilityKind = null;
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.abilityAnimKind = null;
        unit.abilityAnimTimer = 0;
        unit.abilityAnimDuration = 0;
        if (strikeIdx > 0) {
          unit.attackTimer = unit.attackCycleDuration;
          unit.hasFiredThisSwing = true;
        }
        unit.animState = 'recover';
        return true;
      }

      if (strikeIdx === 0 && unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }

      const gap = Math.abs(locked.x - unit.x) - unit.radius - locked.radius;
      if (gap > unit.attackRange + 8 && unit.rootTimer <= 0) {
        const stepDir = locked.x >= unit.x ? 1 : -1;
        unit.x = Math.max(minX, Math.min(maxX, unit.x + stepDir * Math.min(26, gap - unit.attackRange)));
      }

      const strikeDir = locked.x >= unit.x ? 1 : -1;
      unit.activeAbilityDir = strikeDir;
      const isFinalStrike = strikeIdx === 2;
      const hpRatio = locked.hp / Math.max(1, locked.maxHp);
      const isBelowThreshold = hpRatio <= 0.5;
      const executeBonus =
        isFinalStrike && isBelowThreshold
          ? locked.isBoss || locked.armor >= 0.3
            ? 1.24
            : 1.55
          : 1;
      const execCritMult = getGuaranteedCritMultiplier(unit);
      const strikeScale = isFinalStrike ? 1.05 : 0.62;
      let strikeDmg = effectiveDamage * strikeScale * executeBonus * execCritMult;
      if (locked.isBoss) {
        const bossCap = Math.max(unit.damage * 1.1, Math.min(unit.damage * 2.2, locked.maxHp * 0.045));
        strikeDmg = Math.min(strikeDmg, bossCap);
      }

      applyDamageToUnit(state, locked, strikeDmg, strikeDir, isFinalStrike ? unit.knockbackForce : 4, {
        attackType: unit.attackType,
        isCritHit: true,
        armorPenetration: isFinalStrike ? Math.max(unit.armorPenetration, 0.35) : unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });

      if (isFinalStrike) {
        unit.attackTimer = unit.attackCycleDuration;
        unit.hasFiredThisSwing = true;
        state.effects.push({
          id: state.nextUid++,
          kind: 'twin_execute',
          x: locked.x,
          y: locked.laneY + locked.yOffset - 18,
          radius: 36,
          color: isBelowThreshold ? '#f43f5e' : '#e879f9',
          age: 0,
          duration: 0.36,
        });
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: locked.x,
          y: locked.laneY + locked.yOffset - 18,
          radius: 26,
          color: '#fde047',
          age: 0,
          duration: 0.24,
        });
        state.cameraShake = Math.max(state.cameraShake, 2.8);
        events?.onSound?.('deathblow_hit');
      } else {
        state.effects.push({
          id: state.nextUid++,
          kind: 'slash_arc',
          x: unit.x + strikeDir * (unit.radius + 10),
          y: unit.laneY - 18,
          targetX: strikeDir,
          radius: 28,
          color: '#fde047',
          age: 0,
          duration: 0.17,
        });
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: locked.x,
          y: locked.laneY + locked.yOffset - 18,
          radius: 19,
          color: '#e879f9',
          age: 0,
          duration: 0.18,
        });
        events?.onSound?.('assassin_strike');
      }
    }
  } else if (unit.activeAbilityKind === 'majestic_smash') {
    unit.animState = t < 0.42 ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= 0.42) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = true;

      const smashRadius = 114;
      const impactX = Math.max(minX, Math.min(maxX, unit.x + dir * 40));
      const candidates: UnitEntity[] = [];
      for (const foe of state.units) {
        if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
        if (!canUnitHitTarget(unit, foe)) continue;
        if (Math.abs(foe.x - impactX) <= smashRadius + foe.radius) {
          candidates.push(foe);
        }
      }
      candidates.sort((a, b) => Math.abs(a.x - impactX) - Math.abs(b.x - impactX));

      const hitUids = new Set<number>();
      const smashCritMult = Math.max(1.5, unit.critMultiplier || 1.5);
      for (let i = 0; i < candidates.length; i++) {
        const foe = candidates[i];
        if (hitUids.has(foe.uid)) continue;
        hitUids.add(foe.uid);
        const kbDir = foe.x === unit.x ? dir : foe.x > unit.x ? 1 : -1;
        const baseSmashScale = foe.isBoss ? (i === 0 ? 1.45 : 1.15) : i === 0 ? 1.85 : 1.4;
        const critSmashDmg = effectiveDamage * baseSmashScale * smashCritMult;
        const smashKb = foe.isBoss ? unit.knockbackForce * 0.45 : unit.knockbackForce * 2.4;
        applyDamageToUnit(state, foe, critSmashDmg, kbDir, smashKb, {
          attackType: unit.attackType,
          isAoE: i > 0,
          aoeHitIndex: i,
          isCritHit: true,
          armorPenetration: Math.max(unit.armorPenetration, 0.42),
          aoeDamageBonus: unit.aoeDamageBonus || undefined,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: foe.x,
          y: foe.laneY + foe.yOffset - 18,
          radius: i === 0 ? 24 : 20,
          color: '#fde047',
          age: 0,
          duration: 0.25,
        });
      }

      if (!targetFortress.isDestroyed && Math.abs(targetFortressEdge - impactX) <= smashRadius + 18) {
        applyDamageToFortress(
          state,
          targetFortress,
          effectiveDamage * 1.85,
          unit.counters,
          events,
          isPlayerSide ? unit.uid : undefined,
          totalStructureDamageBonus || undefined,
          unit.attackType
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'majestic_smash',
        x: impactX,
        y: unit.laneY,
        radius: smashRadius,
        color: '#facc15',
        age: 0,
        duration: 0.62,
      });
      state.cameraShake = Math.max(state.cameraShake, 7.8);
      events?.onSound?.('majestic_smash');
    }
  } else if (unit.activeAbilityKind === 'rapid_volley') {
    const triggerTimes = [0.08, 0.24, 0.4];
    unit.animState = t < 0.08 ? 'windup' : 'attack';

    while (unit.activeAbilityStep < triggerTimes.length && t >= triggerTimes[unit.activeAbilityStep]) {
      const strikeIdx = unit.activeAbilityStep;
      unit.activeAbilityStep += 1;

      const reach = unit.attackRange + (strikeIdx > 0 ? 28 : 8);
      const hostileFaction: Faction = unit.faction === 'player' ? 'enemy' : 'player';
      let targetUnit: UnitEntity | null = null;
      if (unit.activeAbilityTargetUid !== null) {
        const prevTarget = state.units.find(
          (u) =>
            u.uid === unit.activeAbilityTargetUid &&
            u.faction === hostileFaction &&
            u.animState !== 'dying' &&
            u.hp > 0 &&
            canUnitHitTarget(unit, u) &&
            Math.abs(u.x - unit.x) - unit.radius - u.radius <= reach
        );
        if (prevTarget) {
          targetUnit = prevTarget;
        }
      }

      if (!targetUnit) {
        let bestScore = Infinity;
        for (let i = 0; i < state.units.length; i++) {
          const foe = state.units[i];
          if (foe.faction !== hostileFaction || foe.animState === 'dying' || foe.hp <= 0) continue;
          if (!canUnitHitTarget(unit, foe)) continue;
          const edgeDist = Math.abs(foe.x - unit.x) - unit.radius - foe.radius;
          if (edgeDist > reach) continue;
          const inFront = (foe.x - unit.x) * dir >= -unit.radius;
          const score = inFront ? edgeDist : edgeDist + 120;
          if (score < bestScore) {
            bestScore = score;
            targetUnit = foe;
          }
        }
      }

      const fortressEdgeDist = Math.abs(targetFortressEdge - unit.x) - unit.radius;
      const fortressValid =
        !targetFortress.isDestroyed &&
        fortressEdgeDist <= reach &&
        (isFortressDamageable(targetFortress) || targetUnit === null);

      if (!targetUnit && !fortressValid) {
        unit.activeAbilityKind = null;
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.abilityAnimKind = null;
        unit.abilityAnimTimer = 0;
        unit.abilityAnimDuration = 0;
        if (strikeIdx > 0) {
          unit.crossbowBasicHitCount = 0;
          unit.specialAttackChargeCount = 0;
          unit.attackTimer = unit.attackCycleDuration;
          unit.hasFiredThisSwing = true;
        }
        unit.animState = 'recover';
        return true;
      }

      unit.activeAbilityTargetUid = targetUnit ? targetUnit.uid : null;
      const destX = targetUnit ? targetUnit.x : targetFortressEdge;
      const destY = targetUnit
        ? targetUnit.laneY + targetUnit.yOffset - 20
        : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
      const destAltY = targetUnit ? targetUnit.yOffset : 0;

      const launchDir = destX === unit.x ? dir : destX > unit.x ? 1 : -1;
      unit.activeAbilityDir = launchDir;
      const muz = getTroopMuzzleOffset(unit.defId, unit.summonSpriteKey);
      const startX = unit.x + launchDir * muz.x;
      const yStagger = strikeIdx === 0 ? -1.5 : strikeIdx === 1 ? 1.5 : 0;
      const startY = unit.laneY + unit.yOffset + muz.y + yStagger;
      const dist = Math.max(20, Math.hypot(destX - startX, destY - startY));
      const speed = Math.max(200, unit.projectileSpeed || 540);
      const duration = Math.max(0.16, dist / speed);

      const rapidVolleyCritMult = getGuaranteedCritMultiplier(unit, 1.3);
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'crossbow_bolt',
        faction: unit.faction,
        attackerUid: unit.uid,
        attackerLevel: unit.level,
        x: startX,
        y: startY,
        startX,
        startY,
        targetX: destX,
        targetY: destY,
        targetAltY: destAltY,
        targetUid: targetUnit ? targetUnit.uid : null,
        targetTurretUid: null,
        targetIsFortress: !targetUnit && fortressValid,
        progress: 0,
        duration,
        arcHeight: Math.min(40, dist * 0.12),
        damage: effectiveDamage * rapidVolleyCritMult,
        splashRadius: 0,
        knockbackForce: unit.knockbackForce,
        sourceCounters: unit.counters,
        attackType: unit.attackType,
        isMagic: false,
        isCritHit: true,
        critMultiplierOverride: 1.3,
        armorPenetration: unit.armorPenetration || undefined,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        countsForCrossbowRapidVolley: false,
        isRapidVolleyBolt: true,
      });

      events?.onSound?.('arrow_shot');

      if (strikeIdx === triggerTimes.length - 1) {
        unit.crossbowBasicHitCount = 0;
        unit.specialAttackChargeCount = 0;
        unit.attackTimer = unit.attackCycleDuration;
        unit.hasFiredThisSwing = true;
      }
    }
  } else if (unit.activeAbilityKind === 'sweeping_cleave') {
    unit.animState = t < 0.24 ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= 0.24) {
      unit.activeAbilityStep = 1;
      unit.halberdierBasicHitCount = 0;
      unit.specialAttackChargeCount = 0;
      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = true;

      const cleaveRadius = 110;
      const cleaveBaseDamage = effectiveDamage * Math.max(1.5, unit.critMultiplier || 1.5);
      const hitEnemyUids = new Set<number>();
      const candidates: UnitEntity[] = [];

      for (let i = 0; i < state.units.length; i++) {
        const foe = state.units[i];
        if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
        if (!canUnitHitTarget(unit, foe)) continue;
        if (hitEnemyUids.has(foe.uid)) continue;
        const dist = Math.hypot(foe.x - unit.x, foe.laneY - unit.laneY);
        if (dist <= cleaveRadius) {
          hitEnemyUids.add(foe.uid);
          candidates.push(foe);
        }
      }

      candidates.sort(
        (a, b) =>
          Math.hypot(a.x - unit.x, a.laneY - unit.laneY) -
          Math.hypot(b.x - unit.x, b.laneY - unit.laneY)
      );

      for (let i = 0; i < candidates.length; i++) {
        const foe = candidates[i];
        const isHeavilyArmored =
          foe.armorType === 'heavy' ||
          foe.armorType === 'fortified' ||
          foe.tags.includes('heavy_armor');
        const targetDamage = isHeavilyArmored ? cleaveBaseDamage * 1.15 : cleaveBaseDamage;
        const kbDir = foe.x === unit.x ? dir : foe.x > unit.x ? 1 : -1;

        applyDamageToUnit(state, foe, targetDamage, kbDir, unit.knockbackForce * 1.15, {
          attackType: unit.attackType,
          isMagic: false,
          isAoE: true,
          aoeHitIndex: i,
          isCritHit: true,
          armorPenetration: unit.armorPenetration || undefined,
          aoeDamageBonus: unit.aoeDamageBonus || undefined,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          counterBonusGain: unit.counterBonusGain || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });

        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: foe.x,
          y: foe.laneY + foe.yOffset - 18,
          radius: isHeavilyArmored ? 22 : 18,
          color: isHeavilyArmored ? '#fde047' : '#fb923c',
          age: 0,
          duration: 0.24,
        });
      }

      if (!targetFortress.isDestroyed && Math.abs(targetFortressEdge - unit.x) <= cleaveRadius) {
        applyDamageToFortress(
          state,
          targetFortress,
          cleaveBaseDamage,
          unit.counters,
          events,
          isPlayerSide ? unit.uid : undefined,
          totalStructureDamageBonus || undefined,
          unit.attackType
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'sweeping_cleave_arc',
        x: unit.x,
        y: unit.laneY,
        targetX: dir,
        radius: cleaveRadius,
        color: '#facc15',
        age: 0,
        duration: 0.4,
      });

      state.cameraShake = Math.max(state.cameraShake, 3.8);
      events?.onSound?.('halberd_cleave');
    }
  } else if (unit.activeAbilityKind === 'earthquake_smash') {
    const cfg = TROOP_ABILITY_CONFIG.STONE_GOLEM_EARTHQUAKE;
    unit.animState = t < cfg.impactRatio ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= cfg.impactRatio) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = true;

      const impactX = Math.max(minX, Math.min(maxX, unit.x + dir * 34));
      const candidates: UnitEntity[] = [];
      for (const foe of state.units) {
        if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
        if (!canUnitHitTarget(unit, foe)) continue;
        if (Math.abs(foe.x - impactX) <= cfg.radius + foe.radius) {
          candidates.push(foe);
        }
      }
      candidates.sort((a, b) => Math.abs(a.x - impactX) - Math.abs(b.x - impactX));

      for (let i = 0; i < candidates.length; i++) {
        const foe = candidates[i];
        const kbDir = foe.x === unit.x ? dir : foe.x > unit.x ? 1 : -1;
        const dmgMult = foe.isBoss ? cfg.bossDamageMultiplier : cfg.damageMultiplier;
        const kb = foe.isBoss
          ? unit.knockbackForce * cfg.bossKnockbackFactor
          : unit.knockbackForce * cfg.knockbackMultiplier;
        const hitRes = applyDamageToUnit(state, foe, effectiveDamage * dmgMult, kbDir, kb, {
          attackType: unit.attackType,
          isAoE: i > 0,
          aoeHitIndex: i,
          aoeDamageBonus: unit.aoeDamageBonus || undefined,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        if (!hitRes.evaded && !foe.isStructure && foe.hp > 0 && foe.animState !== 'dying') {
          const stunDur = foe.isBoss ? cfg.stunDuration * cfg.bossStunFactor : cfg.stunDuration;
          foe.stunTimer = Math.max(foe.stunTimer, stunDur);
        }
      }

      if (!targetFortress.isDestroyed && Math.abs(targetFortressEdge - impactX) <= cfg.radius + 16) {
        applyDamageToFortress(
          state,
          targetFortress,
          effectiveDamage * 1.15,
          unit.counters,
          events,
          isPlayerSide ? unit.uid : undefined,
          totalStructureDamageBonus || undefined,
          unit.attackType
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'earthquake_smash',
        x: impactX,
        y: unit.laneY,
        radius: cfg.radius,
        color: '#38bdf8',
        age: 0,
        duration: 0.72,
      });
      state.cameraShake = Math.max(state.cameraShake, 7.2);
      events?.onSound?.('golem_slam');
    }
  } else if (unit.activeAbilityKind === 'divine_fortress') {
    const cfg = TROOP_ABILITY_CONFIG.HOLY_TANK_DIVINE_FORTRESS;
    unit.animState = t < cfg.impactRatio ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= cfg.impactRatio) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      unit.attackTimer = Math.max(unit.attackTimer, 0.45);
      unit.hasFiredThisSwing = true;
      activateHolyTankDivineFortress(state, unit, events);
    }
  } else if (unit.activeAbilityKind === 'war_cry') {
    const cfg = TROOP_ABILITY_CONFIG.BATTLE_SUPPORT_WAR_CRY;
    unit.animState = t < cfg.impactRatio ? 'windup' : 'attack';
    if (unit.activeAbilityStep === 0 && t >= cfg.impactRatio) {
      unit.activeAbilityStep = 1;
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      }
      unit.attackTimer = Math.max(unit.attackTimer, 0.4);
      unit.hasFiredThisSwing = true;
      activateBattleSupportWarCry(state, unit, events);
    }
  }

  if (unit.activeAbilityTimer >= unit.activeAbilityDuration) {
    unit.activeAbilityKind = null;
    unit.activeAbilityTimer = 0;
    unit.activeAbilityDuration = 0;
    unit.activeAbilityStep = 0;
    unit.activeAbilityTargetUid = null;
    unit.activeAbilityAppliedUids = undefined;
    unit.animState = 'recover';
  }
  return true;
}

function updateUnits(state: GameState, dt: number, events?: EngineEvents) {
  const playerUnits: UnitEntity[] = [];
  const enemyUnits: UnitEntity[] = [];
  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.animState === 'dying') continue;
    if (u.faction === 'player') playerUnits.push(u);
    else enemyUnits.push(u);
  }
  playerUnits.sort((a, b) => a.x - b.x || a.uid - b.uid);
  enemyUnits.sort((a, b) => a.x - b.x || a.uid - b.uid);

  const playerAnchors = buildFormationAnchors(playerUnits, 1);
  const enemyAnchors = buildFormationAnchors(enemyUnits, -1);

  const playerIdxByUid = new Map<number, number>();
  const playerSnapX: number[] = new Array(playerUnits.length);
  const playerSnapLaneY: number[] = new Array(playerUnits.length);
  for (let i = 0; i < playerUnits.length; i++) {
    playerIdxByUid.set(playerUnits[i].uid, i);
    playerSnapX[i] = playerUnits[i].x;
    playerSnapLaneY[i] = playerUnits[i].laneY;
  }

  const enemyIdxByUid = new Map<number, number>();
  const enemySnapX: number[] = new Array(enemyUnits.length);
  const enemySnapLaneY: number[] = new Array(enemyUnits.length);
  for (let i = 0; i < enemyUnits.length; i++) {
    enemyIdxByUid.set(enemyUnits[i].uid, i);
    enemySnapX[i] = enemyUnits[i].x;
    enemySnapLaneY[i] = enemyUnits[i].laneY;
  }

  const minX = getFortressFrontEdge(state.playerFortress) + 4;
  const maxX = getFortressFrontEdge(state.enemyFortress) - 4;

  const clampUnitToBattlefield = (u: UnitEntity) => {
    if (u.isStructure) return;
    if (u.x < minX) {
      u.x = minX;
      if (u.knockbackVel < 0) u.knockbackVel = 0;
    } else if (u.x > maxX) {
      u.x = maxX;
      if (u.knockbackVel > 0) u.knockbackVel = 0;
    }
  };

  for (const unit of state.units) {
    if (unit.hitFlashTimer > 0) unit.hitFlashTimer = Math.max(0, unit.hitFlashTimer - dt);
    if (unit.spawnGlowTimer > 0) unit.spawnGlowTimer = Math.max(0, unit.spawnGlowTimer - dt);
    if (unit.kiteCooldown > 0) unit.kiteCooldown = Math.max(0, unit.kiteCooldown - dt);
    if (unit.chargeTimer > 0) unit.chargeTimer = Math.max(0, unit.chargeTimer - dt);
    if (unit.evadeTimer > 0) unit.evadeTimer = Math.max(0, unit.evadeTimer - dt);
    if (unit.evadeFlashTimer > 0) unit.evadeFlashTimer = Math.max(0, unit.evadeFlashTimer - dt);
    if (unit.teleportTimer > 0) unit.teleportTimer = Math.max(0, unit.teleportTimer - dt);
    if (unit.weakenTimer > 0) unit.weakenTimer = Math.max(0, unit.weakenTimer - dt);
    if (unit.chillTimer > 0) {
      unit.chillTimer = Math.max(0, unit.chillTimer - dt);
      if (unit.chillTimer <= 0) unit.chillSlowPct = 0;
    }
    if (unit.frostSlowTimer > 0) {
      unit.frostSlowTimer = Math.max(0, unit.frostSlowTimer - dt);
    }
    if (unit.freezeTimer > 0) unit.freezeTimer = Math.max(0, unit.freezeTimer - dt);
    if (unit.stunTimer > 0) unit.stunTimer = Math.max(0, unit.stunTimer - dt);
    if (unit.bloodrageTimer > 0) unit.bloodrageTimer = Math.max(0, unit.bloodrageTimer - dt);
    if (unit.abilityTimer > 0 && !unit.activeAbilityKind && unit.stunTimer <= 0 && unit.freezeTimer <= 0) {
      unit.abilityTimer = Math.max(0, unit.abilityTimer - dt);
    }
    if (unit.abilityAnimTimer > 0) {
      unit.abilityAnimTimer = Math.max(0, unit.abilityAnimTimer - dt);
      if (unit.abilityAnimTimer <= 0) {
        unit.abilityAnimKind = null;
        unit.abilityAnimDuration = 0;
      }
    }
    if (unit.speedBuffTimer > 0) unit.speedBuffTimer = Math.max(0, unit.speedBuffTimer - dt);
    if (unit.damageBuffTimer > 0) unit.damageBuffTimer = Math.max(0, unit.damageBuffTimer - dt);
    if (unit.armorBuffTimer > 0) unit.armorBuffTimer = Math.max(0, unit.armorBuffTimer - dt);
    if (unit.divineFortressTimer > 0) {
      unit.divineFortressTimer = Math.max(0, unit.divineFortressTimer - dt);
      if (unit.divineFortressTimer <= 0) {
        unit.divineFortressArmorBonus = 0;
      }
    }
    if (unit.warCryTimer > 0) {
      unit.warCryTimer = Math.max(0, unit.warCryTimer - dt);
      if (unit.warCryTimer <= 0) {
        unit.warCryDamageBonus = 0;
      }
    }
    if (unit.armorLockTimer > 0) unit.armorLockTimer = Math.max(0, unit.armorLockTimer - dt);
    if (unit.overheatTimer > 0) unit.overheatTimer = Math.max(0, unit.overheatTimer - dt);
    if (unit.rootTimer > 0) unit.rootTimer = Math.max(0, unit.rootTimer - dt);
    if (unit.executionMarkTimer > 0) unit.executionMarkTimer = Math.max(0, unit.executionMarkTimer - dt);
    if (unit.supportShieldCooldownTimer > 0) {
      unit.supportShieldCooldownTimer = Math.max(0, unit.supportShieldCooldownTimer - dt);
    }
    if (unit.sacredShieldCooldownTimer > 0) {
      unit.sacredShieldCooldownTimer = Math.max(0, unit.sacredShieldCooldownTimer - dt);
    }
    if (unit.synergyMoveSpdCooldownTimer > 0) {
      unit.synergyMoveSpdCooldownTimer = Math.max(0, unit.synergyMoveSpdCooldownTimer - dt);
    }
    if (unit.shieldDurationTimer > 0) {
      unit.shieldDurationTimer = Math.max(0, unit.shieldDurationTimer - dt);
      if (unit.shieldDurationTimer <= 0) {
        unit.shieldHp = 0;
        unit.maxShieldHp = 0;
        unit.shieldVisualKind = undefined;
      }
    }
    let needsStatRefresh = false;
    if (unit.focusBuffTimer > 0) {
      unit.focusBuffTimer = Math.max(0, unit.focusBuffTimer - dt);
      if (unit.focusBuffTimer <= 0) needsStatRefresh = true;
    }
    if (unit.synergyAtkSpdBuffTimer > 0) {
      unit.synergyAtkSpdBuffTimer = Math.max(0, unit.synergyAtkSpdBuffTimer - dt);
      if (unit.synergyAtkSpdBuffTimer <= 0) needsStatRefresh = true;
    }
    if (unit.synergyMoveSpdBuffTimer > 0) {
      unit.synergyMoveSpdBuffTimer = Math.max(0, unit.synergyMoveSpdBuffTimer - dt);
      if (unit.synergyMoveSpdBuffTimer <= 0) needsStatRefresh = true;
    }
    if (unit.synergyRallyBuffTimer > 0) {
      unit.synergyRallyBuffTimer = Math.max(0, unit.synergyRallyBuffTimer - dt);
      if (unit.synergyRallyBuffTimer <= 0) {
        unit.synergyRallyMoveSpdPct = 0;
        unit.synergyRallyAtkSpdPct = 0;
        needsStatRefresh = true;
      }
    }
    if (unit.faction === 'player' && unit.defId === 'siege_engine' && unit.animState !== 'dying') {
      const nextEscort =
        state.synergyRuntime.activeTiers.siege_escort >= 3 &&
        hasNearbyEscortAlly(playerUnits, unit, SYNERGY_CAPS.SIEGE_ESCORT_RADIUS);
      if (nextEscort !== unit.synergySiegeEscortActive) {
        unit.synergySiegeEscortActive = nextEscort;
        needsStatRefresh = true;
      }
    }
    if (needsStatRefresh && unit.faction === 'player' && unit.animState !== 'dying' && unit.hp > 0) {
      applyLevelStatsToUnit(unit, unit.level, false, true);
    }

    if (unit.animState === 'dying') {
      unit.deathTimer -= dt;
      continue;
    }

    // Fire Sorcerer burn DoT: level-scaled 6–9 damage once every 1.0s for 4 seconds (non-stacking)
    if (unit.burnTimer > 0 && unit.burnDps > 0) {
      unit.burnTimer = Math.max(0, unit.burnTimer - dt);
      unit.burnTickAccum += dt;
      if (unit.burnTickAccum >= 1.0) {
        unit.burnTickAccum -= 1.0;
        const canTick = unit.burnTicksRemaining === undefined ? true : unit.burnTicksRemaining > 0;
        if (canTick) {
          if (unit.burnTicksRemaining !== undefined) {
            unit.burnTicksRemaining = Math.max(0, unit.burnTicksRemaining - 1);
          }
          applyDamageToUnit(state, unit, unit.burnDps, 0, 0, {
            attackType: 'magic',
            isMagic: true,
            isHazard: true,
            isFixedDot: true,
            attackerUid: unit.burnSourceUid ?? undefined,
            events,
          });
          if (unit.hp <= 0 || (unit.animState as string) === 'dying') {
            unit.burnTimer = 0;
            unit.burnDps = 0;
            unit.burnTickAccum = 0;
            unit.burnTicksRemaining = 0;
            unit.burnSourceUid = null;
            if ((unit.animState as string) === 'dying') unit.deathTimer -= dt;
            continue;
          }
        }
      }
      if (unit.burnTimer <= 0) {
        if ((unit.burnTicksRemaining ?? 0) > 0 && unit.burnTickAccum >= 0.85) {
          unit.burnTicksRemaining = 0;
          applyDamageToUnit(state, unit, unit.burnDps, 0, 0, {
            attackType: 'magic',
            isMagic: true,
            isHazard: true,
            isFixedDot: true,
            attackerUid: unit.burnSourceUid ?? undefined,
            events,
          });
          if (unit.hp <= 0 || (unit.animState as string) === 'dying') {
            unit.burnTimer = 0;
            unit.burnDps = 0;
            unit.burnTickAccum = 0;
            unit.burnTicksRemaining = 0;
            unit.burnSourceUid = null;
            if ((unit.animState as string) === 'dying') unit.deathTimer -= dt;
            continue;
          }
        }
        unit.burnDps = 0;
        unit.burnTickAccum = 0;
        unit.burnTicksRemaining = 0;
        unit.burnSourceUid = null;
      }
    }

    // Bear Paws / Axe Paw Warrior bleed DoT ticking every 0.5s
    if (unit.bleedTimer > 0 && unit.bleedDps > 0) {
      unit.bleedTimer = Math.max(0, unit.bleedTimer - dt);
      unit.bleedTickAccum += dt;
      if (unit.bleedTickAccum >= 0.5) {
        unit.bleedTickAccum -= 0.5;
        applyDamageToUnit(state, unit, unit.bleedDps * 0.5, 0, 0, {
          attackType: 'normal',
          isMagic: false,
          isHazard: true,
          attackerUid: unit.bleedSourceUid ?? undefined,
          events,
        });
        if (unit.hp <= 0 || (unit.animState as string) === 'dying') {
          if ((unit.animState as string) === 'dying') unit.deathTimer -= dt;
          continue;
        }
      }
      if (unit.bleedTimer <= 0) {
        unit.bleedDps = 0;
        unit.bleedTickAccum = 0;
        unit.bleedSourceUid = null;
      }
    }

    // Frozen or Stunned units cannot act or move until CC wears off
    if (unit.freezeTimer > 0 || unit.stunTimer > 0) {
      if (unit.activeAbilityKind === 'rapid_volley' && unit.activeAbilityStep >= 1) {
        unit.crossbowBasicHitCount = 0;
        unit.specialAttackChargeCount = 0;
      }
      unit.activeAbilityKind = null;
      unit.activeAbilityTimer = 0;
      unit.activeAbilityStep = 0;
      unit.activeAbilityTargetUid = null;
      unit.activeAbilityAppliedUids = undefined;
      unit.abilityAnimKind = null;
      unit.abilityAnimTimer = 0;
      unit.abilityAnimDuration = 0;
      unit.attackTimer = 0;
      unit.hasFiredThisSwing = false;
      unit.animState = 'recover';
      clampUnitToBattlefield(unit);
      continue;
    }

    // Temporary reclaimed undead / summoned Skeleton Warriors fade cleanly after lifetime
    if (unit.temporaryLifetime > 0) {
      unit.temporaryLifetime -= dt;
      if (unit.temporaryLifetime <= 0) {
        unit.hp = 0;
        unit.animState = 'dying';
        unit.deathTimer = 0.45;
        state.effects.push({
          id: state.nextUid++,
          kind: 'necrotic_rise',
          x: unit.x,
          y: unit.laneY,
          radius: 20,
          color: '#2dd4bf',
          age: 0,
          duration: 0.45,
        });
        state.floatingTexts.push({
          id: state.nextUid++,
          x: unit.x,
          y: unit.laneY - 34,
          text: 'FADED',
          color: '#99f6e4',
          age: 0,
          duration: 0.65,
        });
        continue;
      }
    }

    // Brood Queen's Demonic Larvae mature into stronger Horde units if left alive
    if (unit.larvaMatureTimer > 0 && unit.larvaMatureInto) {
      unit.larvaMatureTimer -= dt;
      if (unit.larvaMatureTimer <= 0) {
        const matureTarget: EnemyUnitId =
          enemyUnits.length < 18 ? unit.larvaMatureInto : 'goblin_raider';
        unit.hp = 0;
        unit.animState = 'dying';
        unit.deathTimer = 0.15;
        const activeStage = getStageById(state.stageId);
        const stageHpScale =
          DIFFICULTY_PRESETS[state.difficulty].enemyHpScale * (activeStage.enemyWaveHpMultiplier ?? 1);
        const stageDmgScale = activeStage.enemyWaveDamageMultiplier ?? 1;
        const hatched = spawnEnemyUnit(state, matureTarget, unit.x, stageHpScale, stageDmgScale);
        state.effects.push({
          id: state.nextUid++,
          kind: 'aoe_ring',
          x: hatched.x,
          y: hatched.laneY,
          radius: 26,
          color: '#84cc16',
          age: 0,
          duration: 0.4,
        });
        state.floatingTexts.push({
          id: state.nextUid++,
          x: hatched.x,
          y: hatched.laneY - 40,
          text: 'HATCHED!',
          color: '#bef264',
          age: 0,
          duration: 0.8,
        });
        events?.onSound?.('revive_rise');
        continue;
      }
    }

    // Apply knockback decay (structures are firmly anchored)
    if (!unit.isStructure && Math.abs(unit.knockbackVel) > 0.5) {
      unit.x += unit.knockbackVel * dt;
      unit.knockbackVel *= Math.pow(0.002, dt);
    } else {
      unit.knockbackVel = 0;
    }

    const dir = unit.faction === 'player' ? 1 : -1;
    const hostiles = unit.faction === 'player' ? enemyUnits : playerUnits;
    const allies = unit.faction === 'player' ? playerUnits : enemyUnits;
    const allyAnchors = unit.faction === 'player' ? playerAnchors : enemyAnchors;
    const allySnapX = unit.faction === 'player' ? playerSnapX : enemySnapX;
    const allySnapLaneY = unit.faction === 'player' ? playerSnapLaneY : enemySnapLaneY;
    const unitIdx =
      (unit.faction === 'player' ? playerIdxByUid.get(unit.uid) : enemyIdxByUid.get(unit.uid)) ?? -1;
    const targetFortress = unit.faction === 'player' ? state.enemyFortress : state.playerFortress;
    const enemyFortressEdge = getFortressFrontEdge(targetFortress);

    // Nest spawner structure (stationary) with soft population throttling
    if (unit.behavior === 'nest_spawner') {
      unit.summonTimer -= dt;
      if (unit.summonTimer <= 0 && unit.summonId) {
        const enemyCount = enemyUnits.length;
        if (enemyCount >= 32) {
          unit.summonTimer = 2.0;
        } else {
          const activeStage = getStageById(state.stageId);
          const stageHpScale =
            DIFFICULTY_PRESETS[state.difficulty].enemyHpScale *
            (activeStage.enemyWaveHpMultiplier ?? 1);
          const stageDmgScale = activeStage.enemyWaveDamageMultiplier ?? 1;
          unit.summonTimer = enemyCount >= 22 ? unit.summonCooldown * 1.8 : unit.summonCooldown;
          spawnEnemyUnit(state, unit.summonId, unit.x - 16, stageHpScale, stageDmgScale);
        }
      }
      continue;
    }

    // Player Necromancer periodic allied Skeleton Warrior summoning (scales with Necromancer class level 1-5)
    if (
      unit.faction === 'player' &&
      unit.behavior === 'player_necromancer' &&
      unit.summonCooldown > 0
    ) {
      unit.summonTimer -= dt;
      if (unit.summonTimer <= 0) {
        unit.summonTimer = unit.summonCooldown;
        const ownSkeletons = state.units.filter(
          (u) =>
            u.faction === 'player' &&
            u.isTemporarySummon &&
            u.summonerUid === unit.uid &&
            u.animState !== 'dying' &&
            u.hp > 0
        ).length;
        const totalPlayerSkeletons = state.units.filter(
          (u) =>
            u.faction === 'player' &&
            u.isTemporarySummon &&
            u.animState !== 'dying' &&
            u.hp > 0
        ).length;
        const profile = getNecromancerSummonProfile(unit.barracksLevel);
        const spawnSlots = Math.min(profile.count, 3 - ownSkeletons, 10 - totalPlayerSkeletons);
        if (spawnSlots > 0) {
          const [minLaneY, maxLaneY] = getUnitLaneBounds(unit);
          for (let sIdx = 0; sIdx < spawnSlots; sIdx++) {
            const offsetX = Math.min(maxX, unit.x + 20 + sIdx * 16);
            const offsetY = Math.max(
              minLaneY,
              Math.min(maxLaneY, unit.laneY + (sIdx === 0 ? 0 : sIdx % 2 === 1 ? -12 : 12))
            );
            spawnPlayerSkeletonWarrior(state, unit, offsetX, offsetY, profile);
          }
          events?.onSound?.('revive_rise');
        }
      }
    }

    // Periodic enemy unit summoners (Swarm Beast, Undead Necromancer, Bone Obelisk) with soft throttling
    if (unit.faction === 'enemy' && unit.summonCooldown > 0 && unit.summonId) {
      unit.summonTimer -= dt;
      if (unit.summonTimer <= 0) {
        const enemyCount = enemyUnits.length;
        if (enemyCount >= 30) {
          unit.summonTimer = 2.2;
        } else {
          const activeStage = getStageById(state.stageId);
          const stageHpScale =
            DIFFICULTY_PRESETS[state.difficulty].enemyHpScale *
            (activeStage.enemyWaveHpMultiplier ?? 1);
          const stageDmgScale = activeStage.enemyWaveDamageMultiplier ?? 1;
          const spawnCount = enemyCount >= 20 ? 1 : unit.summonCount;
          unit.summonTimer = enemyCount >= 20 ? unit.summonCooldown * 1.7 : unit.summonCooldown;
          for (let i = 0; i < spawnCount; i++) {
            spawnEnemyUnit(
              state,
              unit.summonId,
              unit.x - 18 - i * 16,
              stageHpScale,
              stageDmgScale
            );
          }
          events?.onSound?.('revive_rise');
        }
      }
    }

    // Healer support loop
    if (unit.behavior === 'healer_support') {
      updateHealerUnit(
        state,
        unit,
        unitIdx,
        allies,
        allySnapX,
        allySnapLaneY,
        allyAnchors,
        hostiles,
        dt,
        events
      );
      clampUnitToBattlefield(unit);
      continue;
    }

    // Boss special ability / telegraph loop
    if (unit.isBoss) {
      const busy = updateBossBehavior(state, unit, hostiles, dt, events);
      if (busy) {
        clampUnitToBattlefield(unit);
        continue;
      }
    }

    // Target selection
    let bestEnemy: UnitEntity | null = null;
    let bestTurret: PlayerTurretEntity | null = null;
    let bestScore = Infinity;
    let bestEdgeDist = Infinity;

    for (const enemy of hostiles) {
      if (enemy.animState === 'dying' || enemy.hp <= 0) continue;
      if (!canUnitHitTarget(unit, enemy)) continue;
      const edgeDist = Math.abs(enemy.x - unit.x) - unit.radius - enemy.radius;
      const inFront = (enemy.x - unit.x) * dir >= -unit.radius;

      let score = inFront ? edgeDist : edgeDist + 120;
      if (unit.targetUid !== null && enemy.uid === unit.targetUid) {
        score -= 14;
      }
      if ((unit.attackRange <= 70 || unit.behavior === 'spear_melee') && !unit.isBoss && !enemy.tags.includes('flying')) {
        score += Math.abs(enemy.laneY - unit.laneY) * 0.42;
      }

      if (unit.behavior === 'assassin_strike') {
        const isHighValue =
          enemy.tags.includes('ranged') ||
          (enemy.tags.includes('support') && !enemy.tags.includes('melee')) ||
          enemy.tags.includes('siege');
        if (isHighValue && edgeDist <= unit.attackRange + 245) {
          score -= 290;
        }
      } else if (unit.behavior === 'cavalry_charge') {
        const isRangedOrSupport =
          enemy.tags.includes('ranged') ||
          (enemy.tags.includes('support') && !enemy.tags.includes('melee'));
        if (isRangedOrSupport && edgeDist <= unit.attackRange + 85) {
          score -= 45;
        }
      } else if (unit.behavior === 'golem_slam') {
        let nearbyEnemies = 0;
        for (let j = 0; j < hostiles.length; j++) {
          const h = hostiles[j];
          if (h.animState === 'dying' || h.hp <= 0) continue;
          if (Math.abs(h.x - enemy.x) < 60) {
            nearbyEnemies++;
          }
        }
        score -= nearbyEnemies * 8;
      } else if (unit.behavior === 'siege_artillery') {
        if (edgeDist < unit.minRange) {
          score += 260;
        }
        if ((enemy.isNest || enemy.isStructure) && edgeDist <= unit.attackRange) {
          score -= 140;
        }
        if (enemy.tags.includes('flying')) {
          score += 45;
        }
      }

      if (score < bestScore) {
        bestScore = score;
        bestEnemy = enemy;
        bestTurret = null;
        bestEdgeDist = edgeDist;
      }
    }

    if (unit.faction === 'enemy') {
      for (const turret of state.playerTurrets) {
        if (turret.isDestroyed || turret.hp <= 0) continue;
        const edgeDist = Math.abs(turret.x - unit.x) - unit.radius - turret.radius;
        const inFront = (turret.x - unit.x) * dir >= -unit.radius;
        let score = inFront ? edgeDist : edgeDist + 120;
        if (unit.targetTurretUid === turret.uid) {
          score -= 14;
        }
        if (unit.behavior === 'siege_artillery') {
          if (edgeDist < unit.minRange) {
            score += 260;
          }
          if (edgeDist <= unit.attackRange) {
            score -= 140;
          }
        }
        if (score < bestScore) {
          bestScore = score;
          bestEnemy = null;
          bestTurret = turret;
          bestEdgeDist = edgeDist;
        }
      }
    }

    // Rift Creature short teleport forward!
    if (
      unit.teleportCooldown > 0 &&
      unit.teleportTimer <= 0 &&
      (bestEnemy || bestTurret) &&
      bestEdgeDist > 60 &&
      bestEdgeDist < 220
    ) {
      unit.teleportTimer = unit.teleportCooldown;
      state.effects.push({
        id: state.nextUid++,
        kind: 'rift_blink',
        x: unit.x,
        y: unit.laneY - 18,
        radius: 24,
        color: '#a855f7',
        age: 0,
        duration: 0.35,
      });
      unit.x += dir * 92;
      const targetPos = bestEnemy ?? bestTurret!;
      const [blinkMinY, blinkMaxY] = getUnitLaneBounds(unit);
      const shiftedLaneY = Math.max(
        blinkMinY,
        Math.min(blinkMaxY, unit.laneY + (targetPos.laneY - unit.laneY) * 0.45)
      );
      unit.laneY = shiftedLaneY;
      unit.preferredLaneY = shiftedLaneY;
      clampUnitToBattlefield(unit);
      state.effects.push({
        id: state.nextUid++,
        kind: 'rift_blink',
        x: unit.x,
        y: unit.laneY - 18,
        radius: 26,
        color: '#c084fc',
        age: 0,
        duration: 0.35,
      });
      state.floatingTexts.push({
        id: state.nextUid++,
        x: unit.x,
        y: unit.laneY - 40,
        text: 'BLINK',
        color: '#d8b4fe',
        age: 0,
        duration: 0.55,
      });
      events?.onSound?.('rift_blink');
      bestEdgeDist = Math.abs(targetPos.x - unit.x) - unit.radius - targetPos.radius;
    }

    const fortressEdgeDist = Math.abs(enemyFortressEdge - unit.x) - unit.radius;
    const enemyInRange = (bestEnemy !== null || bestTurret !== null) && bestEdgeDist <= unit.attackRange;
    const fortressInRange = !targetFortress.isDestroyed && fortressEdgeDist <= unit.attackRange;
    const fortressDamageable = isFortressDamageable(targetFortress);

    const assassinSlippingPast =
      unit.behavior === 'assassin_strike' &&
      bestEnemy !== null &&
      bestEdgeDist > unit.attackRange &&
      (bestEnemy.tags.includes('ranged') ||
        (bestEnemy.tags.includes('support') && !bestEnemy.tags.includes('melee')) ||
        bestEnemy.tags.includes('siege')) &&
      bestEdgeDist <= unit.attackRange + 245;

    const hasCloserStructure =
      ((bestEnemy !== null && Boolean(bestEnemy.isStructure || bestEnemy.isNest)) ||
        bestTurret !== null) &&
      enemyInRange;
    const siegePreferFortress =
      unit.behavior === 'siege_artillery' &&
      fortressInRange &&
      fortressDamageable &&
      !hasCloserStructure;

    // Holy Staff Cleric burst Divine Light check (5/5 heals, holds until an injured ally needs healing)
    if (
      (unit.defId === 'holy_staff' || unit.behavior === 'holy_cleric') &&
      (unit.attackTimer <= 0 || unit.hasFiredThisSwing) &&
      ((unit.specialAttackChargeMax > 0 &&
        unit.specialAttackChargeCount >= unit.specialAttackChargeMax) ||
        (unit.specialAttackChargeMax <= 0 && unit.abilityCooldown > 0 && unit.abilityTimer <= 0))
    ) {
      const castDivineLight = triggerHolyClericDivineLight(state, unit, allies, events);
      if (castDivineLight) {
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
    }

    const isRanged =
      unit.behavior === 'ranged_projectile' ||
      unit.behavior === 'piercing_arrow' ||
      unit.behavior === 'aoe_magic' ||
      unit.behavior === 'frost_mage' ||
      unit.behavior === 'fire_mage' ||
      unit.behavior === 'storm_mage' ||
      unit.behavior === 'player_necromancer' ||
      unit.behavior === 'druid_root' ||
      unit.behavior === 'hex_caster' ||
      unit.behavior === 'holy_cleric' ||
      unit.behavior === 'siege_artillery' ||
      (unit.behavior === 'summoner' && unit.projectileSpeed > 0);

    const homeEdge = getFortressFrontEdge(
      unit.faction === 'player' ? state.playerFortress : state.enemyFortress
    );
    const distToHome = (unit.x - homeEdge) * dir;

    let assassinSpecialActive = assassinSlippingPast || enemyInRange;
    if (unit.behavior === 'assassin_strike' && !assassinSpecialActive) {
      if (!allyAnchors.hasFrontline) {
        assassinSpecialActive = true;
      } else if ((enemyFortressEdge - allyAnchors.frontlineAnchorX) * dir <= 230) {
        assassinSpecialActive = true;
      } else {
        for (let hi = 0; hi < hostiles.length; hi++) {
          const foe = hostiles[hi];
          if (foe.animState === 'dying' || foe.hp <= 0 || !canUnitHitTarget(unit, foe)) continue;
          const distFromFront = (foe.x - allyAnchors.frontlineAnchorX) * dir - foe.radius;
          if (distFromFront <= FORMATION_CONFIG.ASSASSIN_ENGAGE_PROXIMITY) {
            assassinSpecialActive = true;
            break;
          }
        }
      }
    }

    const formationGuidance = computeFormationGuidance(
      unit,
      allyAnchors,
      homeEdge,
      enemyInRange || fortressInRange,
      assassinSpecialActive
    );
    const aheadOfDesired = (unit.x - formationGuidance.desiredX) * dir;
    const isBacklineSniper = isBacklineSniperUnit(unit);
    const hasProtectionAhead =
      formationGuidance.hasAnchor &&
      ((isBacklineSniper &&
        (formationGuidance.hasFrontlineProtection ||
          hasLocalFormationEscort(unit, allyAnchors.archerUnits, dir, FORMATION_CONFIG.ESCORT_LOOKBACK_COMBAT))) ||
        formationGuidance.hasFrontlineProtection ||
        (unit.behavior === 'siege_artillery' &&
          hasLocalFormationEscort(unit, allyAnchors.midlineUnits, dir, FORMATION_CONFIG.ESCORT_LOOKBACK_COMBAT)));

    const safeStandOffDist = isBacklineSniper
      ? hasProtectionAhead
        ? 155
        : 86
      : unit.behavior === 'siege_artillery'
        ? hasProtectionAhead
          ? 135
          : 112
        : hasProtectionAhead
          ? 92
          : 72;

    const enemyTooClose =
      isRanged &&
      (bestEnemy !== null || bestTurret !== null) &&
      bestEdgeDist < safeStandOffDist &&
      (((bestEnemy ?? bestTurret)!.x - unit.x) * dir >= 0);

    // Abort or cleanly redirect an unfired windup if the locked target died before impact
    if (unit.attackTimer > 0 && !unit.hasFiredThisSwing) {
      const preRatio = 1 - unit.attackTimer / unit.attackCycleDuration;
      if (preRatio < unit.windupRatio && (unit.targetUid !== null || unit.targetTurretUid || unit.targetIsFortress)) {
        const currentLocked =
          unit.targetUid !== null
            ? hostiles.find(
                (h) =>
                  h.uid === unit.targetUid &&
                  h.animState !== 'dying' &&
                  h.hp > 0 &&
                  canUnitHitTarget(unit, h) &&
                  Math.abs(h.x - unit.x) - unit.radius - h.radius <= unit.attackRange + 24
              )
            : undefined;
        const currentLockedTurret =
          unit.targetTurretUid
            ? state.playerTurrets.find(
                (t) =>
                  t.uid === unit.targetTurretUid &&
                  !t.isDestroyed &&
                  t.hp > 0 &&
                  Math.abs(t.x - unit.x) - unit.radius - t.radius <= unit.attackRange + 24
              )
            : undefined;
        const currentLockedFortressValid =
          unit.targetIsFortress &&
          !targetFortress.isDestroyed &&
          !unit.isStructure &&
          fortressEdgeDist <= unit.attackRange + 24 &&
          (fortressDamageable || (bestEnemy === null && bestTurret === null));
        if (!currentLocked && !currentLockedTurret && !currentLockedFortressValid) {
          if (enemyInRange && bestEnemy) {
            unit.targetUid = bestEnemy.uid;
            unit.targetTurretUid = null;
            unit.targetIsFortress = false;
          } else if (enemyInRange && bestTurret) {
            unit.targetUid = null;
            unit.targetTurretUid = bestTurret.uid;
            unit.targetIsFortress = false;
          } else if (!(fortressInRange && !unit.isStructure && (fortressDamageable || (bestEnemy === null && bestTurret === null)))) {
            unit.attackTimer = 0;
            unit.hasFiredThisSwing = false;
            unit.targetUid = null;
            unit.targetTurretUid = null;
            unit.targetIsFortress = false;
            unit.animState = 'recover';
          } else {
            unit.targetUid = null;
            unit.targetTurretUid = null;
            unit.targetIsFortress = true;
          }
        }
      }
    }

    // Active multi-phase abilities (Page 2 & Page 3 charge/combo specials)
    if (unit.activeAbilityKind) {
      updateActiveSpecialistAbility(state, unit, targetFortress, minX, maxX, dt, events);
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      clampUnitToBattlefield(unit);
      continue;
    }

    // Page 2 Crossbowman: Rapid Volley triggers after 5 completed successful basic attacks
    if (
      unit.faction === 'player' &&
      unit.defId === 'crossbowman' &&
      unit.crossbowBasicHitCount >= 5 &&
      (unit.attackTimer <= 0 || unit.hasFiredThisSwing) &&
      ((enemyInRange && (bestEnemy !== null || bestTurret !== null)) ||
        (fortressInRange && !unit.isStructure && (fortressDamageable || (bestEnemy === null && bestTurret === null))))
    ) {
      const targetEntity = enemyInRange ? (bestEnemy ?? bestTurret) : null;
      unit.activeAbilityKind = 'rapid_volley';
      unit.activeAbilityTimer = 0;
      unit.activeAbilityDuration = 0.54;
      unit.activeAbilityStep = 0;
      unit.activeAbilityTargetUid = bestEnemy && enemyInRange ? bestEnemy.uid : null;
      unit.activeAbilityDir = targetEntity ? (targetEntity.x >= unit.x ? 1 : -1) : dir;
      unit.abilityAnimKind = 'rapid_volley';
      unit.abilityAnimTimer = 0.54;
      unit.abilityAnimDuration = 0.54;
      unit.attackTimer = 0;
      unit.hasFiredThisSwing = false;
      unit.animState = 'windup';
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      clampUnitToBattlefield(unit);
      continue;
    }

    // Page 3 Whispering Bow Ranger: Super Arrow Volley triggers after 5 completed successful basic attacks
    if (
      unit.faction === 'player' &&
      unit.defId === 'whispering_bow' &&
      unit.specialAttackChargeMax > 0 &&
      unit.specialAttackChargeCount >= unit.specialAttackChargeMax &&
      unit.attackTimer <= 0 &&
      ((enemyInRange && (bestEnemy !== null || bestTurret !== null)) ||
        (fortressInRange && !unit.isStructure && (fortressDamageable || (bestEnemy === null && bestTurret === null))))
    ) {
      const targetEntity = enemyInRange ? (bestEnemy ?? bestTurret) : null;
      unit.activeAbilityKind = 'super_arrow_volley';
      unit.activeAbilityTimer = 0;
      unit.activeAbilityDuration = 0.72;
      unit.activeAbilityStep = 0;
      unit.activeAbilityTargetUid = bestEnemy && enemyInRange ? bestEnemy.uid : null;
      unit.activeAbilityDir = targetEntity ? (targetEntity.x >= unit.x ? 1 : -1) : dir;
      unit.abilityAnimKind = 'super_arrow_volley';
      unit.abilityAnimTimer = 0.72;
      unit.abilityAnimDuration = 0.72;
      unit.attackTimer = 0;
      unit.hasFiredThisSwing = false;
      unit.animState = 'windup';
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      clampUnitToBattlefield(unit);
      continue;
    }

    // Page 2 Halberdier: Sweeping Cleave triggers after 5 completed successful basic attacks
    if (
      unit.faction === 'player' &&
      unit.defId === 'halberdier' &&
      unit.halberdierBasicHitCount >= 5 &&
      unit.attackTimer <= 0 &&
      ((enemyInRange && (bestEnemy !== null || bestTurret !== null)) ||
        (fortressInRange && !unit.isStructure && (fortressDamageable || (bestEnemy === null && bestTurret === null))))
    ) {
      const targetEntity = enemyInRange ? (bestEnemy ?? bestTurret) : null;
      unit.activeAbilityKind = 'sweeping_cleave';
      unit.activeAbilityTimer = 0;
      unit.activeAbilityDuration = 0.56;
      unit.activeAbilityStep = 0;
      unit.activeAbilityTargetUid = null;
      unit.activeAbilityDir = targetEntity ? (targetEntity.x >= unit.x ? 1 : -1) : dir;
      unit.abilityAnimKind = 'sweeping_cleave';
      unit.abilityAnimTimer = 0.56;
      unit.abilityAnimDuration = 0.56;
      unit.attackTimer = 0;
      unit.hasFiredThisSwing = false;
      unit.animState = 'windup';
      applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
      clampUnitToBattlefield(unit);
      continue;
    }

    const readyByCharge =
      unit.specialAttackChargeMax > 0 &&
      unit.specialAttackChargeCount >= unit.specialAttackChargeMax;
    const readyByLegacyCd =
      unit.specialAttackChargeMax <= 0 &&
      unit.abilityCooldown > 0 &&
      unit.abilityTimer <= 0;

    if ((readyByCharge || readyByLegacyCd) && unit.attackTimer <= 0) {
      if (
        unit.defId === 'hammer_warrior' &&
        bestEnemy !== null &&
        !bestEnemy.isStructure &&
        !bestEnemy.isNest &&
        bestEdgeDist <= 62
      ) {
        const castTarget = bestEnemy ?? bestTurret;
        unit.activeAbilityKind = 'ground_slam';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0.72;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityDir = castTarget ? (castTarget.x >= unit.x ? 1 : -1) : dir;
        if (readyByLegacyCd) unit.abilityTimer = unit.abilityCooldown;
        unit.abilityAnimKind = 'ground_slam';
        unit.abilityAnimTimer = 0.72;
        unit.abilityAnimDuration = 0.72;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'windup';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (
        unit.defId === 'bear_paws' &&
        ((bestEnemy !== null && bestEdgeDist <= 58) ||
          (bestTurret !== null && bestEdgeDist <= 58) ||
          fortressInRange)
      ) {
        const castTarget = bestEnemy ?? bestTurret;
        unit.activeAbilityKind = 'savage_whirlwind';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0.68;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityAppliedUids = [];
        unit.activeAbilityDir = castTarget ? (castTarget.x >= unit.x ? 1 : -1) : dir;
        if (readyByLegacyCd) unit.abilityTimer = unit.abilityCooldown;
        unit.abilityAnimKind = 'savage_whirlwind';
        unit.abilityAnimTimer = 0.68;
        unit.abilityAnimDuration = 0.68;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'attack';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (unit.defId === 'dagger_pair' && bestEnemy && bestEdgeDist <= unit.attackRange + 26) {
        unit.activeAbilityKind = 'twin_execution';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0.48;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = bestEnemy.uid;
        unit.activeAbilityDir = bestEnemy.x >= unit.x ? 1 : -1;
        if (readyByLegacyCd) unit.abilityTimer = unit.abilityCooldown;
        unit.abilityAnimKind = 'twin_execution';
        unit.abilityAnimTimer = 0.48;
        unit.abilityAnimDuration = 0.48;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'attack';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (
        unit.defId === 'kingmaker' &&
        ((bestEnemy !== null && bestEdgeDist <= 64) ||
          (bestTurret !== null && bestEdgeDist <= 64) ||
          fortressInRange)
      ) {
        const castTarget = bestEnemy ?? bestTurret;
        unit.activeAbilityKind = 'majestic_smash';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = 0.78;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityDir = castTarget ? (castTarget.x >= unit.x ? 1 : -1) : dir;
        if (readyByLegacyCd) unit.abilityTimer = unit.abilityCooldown;
        unit.abilityAnimKind = 'majestic_smash';
        unit.abilityAnimTimer = 0.78;
        unit.abilityAnimDuration = 0.78;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'windup';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (
        unit.defId === 'stone_golem' &&
        ((bestEnemy !== null && bestEdgeDist <= 68) ||
          (bestTurret !== null && bestEdgeDist <= 68) ||
          fortressInRange)
      ) {
        const cfg = TROOP_ABILITY_CONFIG.STONE_GOLEM_EARTHQUAKE;
        const castTarget = bestEnemy ?? bestTurret;
        unit.activeAbilityKind = 'earthquake_smash';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = cfg.duration;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityDir = castTarget ? (castTarget.x >= unit.x ? 1 : -1) : dir;
        unit.abilityAnimKind = 'earthquake_smash';
        unit.abilityAnimTimer = cfg.duration;
        unit.abilityAnimDuration = cfg.duration;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'windup';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (unit.defId === 'holy_tank') {
        const cfg = TROOP_ABILITY_CONFIG.HOLY_TANK_DIVINE_FORTRESS;
        unit.activeAbilityKind = 'divine_fortress';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = cfg.animDuration;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityDir = dir;
        unit.abilityAnimKind = 'divine_fortress';
        unit.abilityAnimTimer = cfg.animDuration;
        unit.abilityAnimDuration = cfg.animDuration;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'windup';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
      if (unit.defId === 'battle_support') {
        const cfg = TROOP_ABILITY_CONFIG.BATTLE_SUPPORT_WAR_CRY;
        unit.activeAbilityKind = 'war_cry';
        unit.activeAbilityTimer = 0;
        unit.activeAbilityDuration = cfg.animDuration;
        unit.activeAbilityStep = 0;
        unit.activeAbilityTargetUid = null;
        unit.activeAbilityDir = dir;
        unit.abilityAnimKind = 'war_cry';
        unit.abilityAnimTimer = cfg.animDuration;
        unit.abilityAnimDuration = cfg.animDuration;
        unit.attackTimer = 0;
        unit.hasFiredThisSwing = false;
        unit.animState = 'windup';
        applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
        clampUnitToBattlefield(unit);
        continue;
      }
    }

    const chillMult = unit.chillTimer > 0 ? Math.max(0.45, 1 - unit.chillSlowPct) : 1;
    const frostShotMoveMult = unit.frostSlowTimer > 0 ? 0.45 : 1;
    const moveChillMult = Math.max(0, Math.min(chillMult, frostShotMoveMult));
    const rageAtkMult = unit.bloodrageTimer > 0 ? 1.38 : 1;
    const rageMoveMult = unit.bloodrageTimer > 0 ? 1.22 : 1;

    if (unit.attackTimer > 0) {
      unit.attackTimer = Math.max(0, unit.attackTimer - dt * chillMult * rageAtkMult);
      const elapsedRatio = 1 - unit.attackTimer / unit.attackCycleDuration;
      const isPostSpecialCooldown =
        unit.faction === 'player' &&
        !unit.summonSpriteKey &&
        BASIC_MELEE_VARIANT_TROOP_IDS.has(unit.defId) &&
        unit.animState === 'recover' &&
        unit.hasFiredThisSwing;

      if (isPostSpecialCooldown) {
        unit.animState = 'recover';
      } else if (elapsedRatio < unit.windupRatio) {
        unit.animState = 'windup';
        if (
          unit.faction === 'player' &&
          unit.defId === 'frost_archer' &&
          unit.frostArcherBasicHitCount >= 5 &&
          unit.abilityAnimKind !== 'absolute_zero'
        ) {
          unit.abilityAnimKind = 'absolute_zero';
          unit.abilityAnimDuration = unit.attackCycleDuration;
          unit.abilityAnimTimer = Math.max(0.15, unit.attackTimer);
        }
      } else {
        unit.animState = 'attack';
        if (!unit.hasFiredThisSwing) {
          unit.hasFiredThisSwing = true;
          const didStrike = executeUnitStrike(
            state,
            unit,
            bestEnemy,
            bestTurret,
            enemyInRange,
            fortressInRange,
            targetFortress,
            events
          );
          if (!didStrike) {
            unit.attackTimer = 0;
            unit.hasFiredThisSwing = false;
            unit.targetUid = null;
            unit.targetTurretUid = null;
            unit.targetIsFortress = false;
            unit.animState = 'recover';
          }
        }
      }

      if (!unit.isStructure && unit.rootTimer <= 0 && isRanged && elapsedRatio > unit.windupRatio + 0.04 && distToHome > 40) {
        const targetStillReachableAfterStep =
          unit.targetIsFortress
            ? fortressEdgeDist + 24 <= unit.attackRange
            : (bestEnemy !== null || bestTurret !== null) &&
              bestEdgeDist + 26 <= unit.attackRange;

        const outOfFormationForward =
          hasProtectionAhead &&
          aheadOfDesired > 20 &&
          targetStillReachableAfterStep;

        const kiteWhenExposed =
          enemyTooClose &&
          (hasProtectionAhead
            ? targetStillReachableAfterStep || bestEdgeDist < 85
            : distToHome > 46 && bestEdgeDist < unit.attackRange * 0.6);

        if (outOfFormationForward || kiteWhenExposed) {
          const stepRate = unit.behavior === 'siege_artillery' ? 0.72 : 0.65;
          unit.x -= dir * unit.moveSpeed * stepRate * moveChillMult * dt;
          unit.walkPhase += dt * 7;
        }
      }
      const meleeTargetLaneY =
        bestEnemy && (unit.attackRange <= 70 || unit.behavior === 'spear_melee') && !unit.isBoss
          ? bestEnemy.laneY
          : null;
      if (unit.rootTimer <= 0) {
        applySoftUnitSpacing(
          unit,
          unitIdx,
          allies,
          allySnapX,
          allySnapLaneY,
          dir,
          1,
          dt,
          meleeTargetLaneY
        );
      }
    } else if (
      !assassinSlippingPast &&
      (enemyInRange || (fortressInRange && !unit.isStructure && (fortressDamageable || (bestEnemy === null && bestTurret === null))))
    ) {
      if (siegePreferFortress) {
        unit.targetUid = null;
        unit.targetTurretUid = null;
        unit.targetIsFortress = true;
      } else if (enemyInRange && bestEnemy) {
        unit.targetUid = bestEnemy.uid;
        unit.targetTurretUid = null;
        unit.targetIsFortress = false;
      } else if (enemyInRange && bestTurret) {
        unit.targetUid = null;
        unit.targetTurretUid = bestTurret.uid;
        unit.targetIsFortress = false;
      } else {
        unit.targetUid = null;
        unit.targetTurretUid = null;
        unit.targetIsFortress = true;
      }

      unit.attackTimer = unit.attackCycleDuration;
      unit.hasFiredThisSwing = false;
      unit.animState = 'windup';
      const isBlockingSpecialOverlay =
        unit.abilityAnimTimer > 0 &&
        unit.abilityAnimKind !== 'bloodrage' &&
        unit.abilityAnimKind !== 'divine_protection' &&
        unit.abilityAnimKind !== 'whirling_blades' &&
        unit.abilityAnimKind !== 'deathblow' &&
        unit.abilityAnimKind !== 'piercing_thrust';
      if (
        unit.faction === 'player' &&
        !unit.summonSpriteKey &&
        BASIC_MELEE_VARIANT_TROOP_IDS.has(unit.defId) &&
        !unit.activeAbilityKind &&
        !isBlockingSpecialOverlay
      ) {
        const prevVariant = unit.visualBasicAttackVariant ?? (((unit.uid + 2) % 3) as 0 | 1 | 2);
        unit.visualBasicAttackVariant = ((prevVariant + 1) % 3) as 0 | 1 | 2;
      }
      if (
        unit.faction === 'player' &&
        unit.defId === 'frost_archer' &&
        unit.frostArcherBasicHitCount >= 5
      ) {
        unit.abilityAnimKind = 'absolute_zero';
        unit.abilityAnimDuration = unit.attackCycleDuration;
        unit.abilityAnimTimer = unit.attackCycleDuration;
      }
      const meleeTargetLaneY =
        bestEnemy && (unit.attackRange <= 70 || unit.behavior === 'spear_melee') && !unit.isBoss
          ? bestEnemy.laneY
          : null;
      if (unit.rootTimer <= 0) {
        applySoftUnitSpacing(
          unit,
          unitIdx,
          allies,
          allySnapX,
          allySnapLaneY,
          dir,
          1,
          dt,
          meleeTargetLaneY
        );
      }
    } else if (unit.isStructure || unit.rootTimer > 0) {
      // Stationary defensive structures or rooted troops hold position while still able to attack targets in range
      unit.targetUid = null;
      unit.targetTurretUid = null;
      unit.targetIsFortress = false;
      unit.animState = 'recover';
    } else {
      unit.targetUid = null;
      unit.targetTurretUid = null;
      unit.targetIsFortress = false;
      unit.animState = 'march';

      let marchDir = dir;
      if (bestEnemy && (bestEnemy.x - unit.x) * dir < -unit.radius) {
        const hasValidHostileAhead = hostiles.some(
          (h) =>
            h.animState !== 'dying' &&
            h.hp > 0 &&
            canUnitHitTarget(unit, h) &&
            (h.x - unit.x) * dir >= -unit.radius
        );
        if (!hasValidHostileAhead && (!fortressDamageable || bestEdgeDist <= 150)) {
          marchDir = bestEnemy.x >= unit.x ? 1 : -1;
        }
      }

      let moveFactor = Math.max(0, (unit.speedBuffTimer > 0 ? 1.32 : 1.0) * moveChillMult * rageMoveMult);

      if (unit.behavior === 'cavalry_charge' && unit.chargeTimer <= 0 && marchDir === dir) {
        unit.chargeDistance += unit.moveSpeed * moveChillMult * dt;
        if (unit.chargeDistance >= 46) {
          unit.isCharging = true;
          moveFactor = Math.max(0, 1.36 * moveChillMult * rageMoveMult);
        }
      } else if (assassinSlippingPast) {
        moveFactor = Math.max(0, 1.15 * moveChillMult * rageMoveMult);
      } else if (
        marchDir === dir &&
        (formationGuidance.role === 'midline' || formationGuidance.role === 'backline') &&
        formationGuidance.hasAnchor
      ) {
        const marchCtrl = computeFormationMarchFactor(unit, formationGuidance, dir, moveFactor);
        if (marchCtrl.shouldHoldPosition) {
          // If an enemy is already approaching close while protected by a frontline, smoothly take a step back toward desired rank
          if (
            isRanged &&
            hasProtectionAhead &&
            aheadOfDesired > 22 &&
            bestEnemy !== null &&
            bestEdgeDist < unit.attackRange + 95 &&
            distToHome > 42
          ) {
            unit.animState = 'recover';
            unit.x -= dir * unit.moveSpeed * 0.58 * moveChillMult * dt;
            unit.walkPhase += dt * 7;
            applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
            clampUnitToBattlefield(unit);
            continue;
          }
          unit.animState = 'recover';
          applySoftUnitSpacing(unit, unitIdx, allies, allySnapX, allySnapLaneY, dir, 1, dt);
          clampUnitToBattlefield(unit);
          continue;
        }
        moveFactor = marchCtrl.moveFactor;
      }

      const meleeTargetLaneY =
        bestEnemy && (unit.attackRange <= 70 || unit.behavior === 'spear_melee') && !unit.isBoss
          ? bestEnemy.laneY
          : null;
      const { forwardSpeed, sepX } = applySoftUnitSpacing(
        unit,
        unitIdx,
        allies,
        allySnapX,
        allySnapLaneY,
        marchDir,
        moveFactor,
        dt,
        meleeTargetLaneY
      );
      unit.x += (forwardSpeed + sepX) * dt;
      unit.walkPhase += dt * (unit.moveSpeed * moveFactor * 0.14);

      // Subtle, performance-capped sprint/heavy stride dust puffs
      if (
        unit.yOffset >= -8 &&
        Math.abs(forwardSpeed) > 65 &&
        (unit.dustEmitTimer ?? 0) <= 0 &&
        state.effects.length < 110
      ) {
        const isFastOrHeavy =
          unit.isCharging ||
          unit.bloodrageTimer > 0 ||
          unit.moveSpeed >= 95 ||
          unit.defId === 'cavalry' ||
          unit.defId === 'golem' ||
          unit.defId === 'siege_engine';
        if (isFastOrHeavy) {
          unit.dustEmitTimer = unit.isCharging ? 0.18 : 0.36;
          state.effects.push({
            id: state.nextUid++,
            kind: 'dust_puff',
            x: unit.x - marchDir * (unit.radius * 0.55),
            y: unit.laneY + 1,
            radius: unit.defId === 'cavalry' || unit.defId === 'golem' ? 9 : 6.5,
            color: '#94a3b8',
            age: 0,
            duration: 0.32,
          });
        }
      }
    }

    clampUnitToBattlefield(unit);
  }

  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    advanceUnitVisualAnimation(u, dt);

    let faceTargetX: number | null = null;
    let faceTargetUid: number | null = null;

    if (u.activeAbilityKind !== null) {
      faceTargetUid = u.activeAbilityTargetUid;
      if (faceTargetUid !== null) {
        for (let j = 0; j < state.units.length; j++) {
          const cand = state.units[j];
          if (cand.uid === faceTargetUid && cand.animState !== 'dying' && cand.hp > 0) {
            faceTargetX = cand.x;
            break;
          }
        }
      }
      if (faceTargetX === null) {
        faceTargetX = u.x + u.activeAbilityDir * 100;
      }
    } else if (u.targetUid !== null) {
      const wantsAlly = u.behavior === 'healer_support';
      for (let j = 0; j < state.units.length; j++) {
        const cand = state.units[j];
        if (
          cand.uid === u.targetUid &&
          cand.animState !== 'dying' &&
          cand.hp > 0 &&
          (wantsAlly ? cand.faction === u.faction : cand.faction !== u.faction)
        ) {
          faceTargetX = cand.x;
          faceTargetUid = cand.uid;
          break;
        }
      }
    }

    if (faceTargetX === null && u.faction === 'enemy' && u.targetTurretUid) {
      for (let j = 0; j < state.playerTurrets.length; j++) {
        const turret = state.playerTurrets[j];
        if (turret.uid === u.targetTurretUid && !turret.isDestroyed && turret.hp > 0) {
          faceTargetX = turret.x;
          faceTargetUid = turret.uid;
          break;
        }
      }
    }

    if (faceTargetX === null && u.targetIsFortress) {
      const oppFort = u.faction === 'player' ? state.enemyFortress : state.playerFortress;
      if (!oppFort.isDestroyed) {
        faceTargetX = getFortressFrontEdge(oppFort);
        faceTargetUid = null;
      }
    }

    updateUnitVisualFacing(u, faceTargetX, faceTargetUid, dt);
  }

  const hadDyingRemoved = state.units.some((u) => u.animState === 'dying' && u.deathTimer <= 0);
  if (hadDyingRemoved) {
    state.units = state.units.filter((u) => !(u.animState === 'dying' && u.deathTimer <= 0));
  }
}

function executeUnitStrike(
  state: GameState,
  unit: UnitEntity,
  nearestEnemy: UnitEntity | null,
  nearestTurret: PlayerTurretEntity | null,
  enemyInRange: boolean,
  fortressInRange: boolean,
  targetFortress: FortressEntity,
  events?: EngineEvents
): boolean {
  const dir = unit.faction === 'player' ? 1 : -1;
  const dmgBuff =
    (unit.damageBuffTimer > 0 ? 1.22 : 1) *
    (unit.warCryTimer > 0 ? 1 + unit.warCryDamageBonus : 1);
  const weakenDebuff = unit.weakenTimer > 0 ? 0.75 : 1;
  const isPlayerUnit = unit.faction === 'player';
  const synDmgBonus = isPlayerUnit ? unit.synergyBonuses?.damageBonusPct ?? 0 : 0;
  const synMagicBonus =
    isPlayerUnit && unit.attackType === 'magic' ? unit.synergyBonuses?.magicDamageBonusPct ?? 0 : 0;
  const synSpecialBonus =
    isPlayerUnit && unit.behavior === 'golem_slam'
      ? unit.synergyBonuses?.specialAttackBonusPct ?? 0
      : 0;
  const synOutMult =
    1 +
    Math.min(
      SYNERGY_CAPS.MAX_OUTGOING_DAMAGE_BONUS_PCT,
      synDmgBonus + synMagicBonus + synSpecialBonus
    );
  const effectiveDamage = unit.damage * dmgBuff * weakenDebuff * synOutMult;
  const totalStructureDamageBonus =
    unit.structureDamageBonus +
    (isPlayerUnit ? unit.synergyBonuses?.structureDamageBonusPct ?? 0 : 0);
  const synVsRanged = isPlayerUnit ? unit.synergyBonuses?.damageVsRangedPct || undefined : undefined;
  const synVsSupport = isPlayerUnit ? unit.synergyBonuses?.damageVsSupportPct || undefined : undefined;
  const synVsLargeEliteBoss = isPlayerUnit
    ? unit.synergyBonuses?.damageVsLargeEliteBossPct || undefined
    : undefined;
  const synCombinedArms = isPlayerUnit
    ? unit.synergyBonuses?.combinedArmsDamageBonusPct || undefined
    : undefined;

  let targetUnit: UnitEntity | null = null;
  if (unit.targetUid !== null) {
    targetUnit =
      state.units.find(
        (u) =>
          u.uid === unit.targetUid &&
          u.faction !== unit.faction &&
          u.animState !== 'dying' &&
          u.hp > 0 &&
          canUnitHitTarget(unit, u) &&
          Math.abs(u.x - unit.x) - u.radius - unit.radius <= unit.attackRange + 24
      ) ?? null;
  }

  let targetTurret: PlayerTurretEntity | null = null;
  if (!targetUnit && unit.faction === 'enemy' && unit.targetTurretUid) {
    targetTurret =
      state.playerTurrets.find(
        (t) =>
          t.uid === unit.targetTurretUid &&
          !t.isDestroyed &&
          t.hp > 0 &&
          Math.abs(t.x - unit.x) - t.radius - unit.radius <= unit.attackRange + 24
      ) ?? null;
  }

  if (
    !targetUnit &&
    !targetTurret &&
    enemyInRange &&
    nearestEnemy &&
    nearestEnemy.animState !== 'dying' &&
    nearestEnemy.hp > 0 &&
    canUnitHitTarget(unit, nearestEnemy)
  ) {
    targetUnit = nearestEnemy;
  } else if (
    !targetUnit &&
    !targetTurret &&
    unit.faction === 'enemy' &&
    enemyInRange &&
    nearestTurret &&
    !nearestTurret.isDestroyed &&
    nearestTurret.hp > 0
  ) {
    targetTurret = nearestTurret;
  }

  const targetFortressEdge = getFortressFrontEdge(targetFortress);
  const canHitFortress =
    !targetFortress.isDestroyed &&
    (unit.targetIsFortress || fortressInRange) &&
    Math.abs(targetFortressEdge - unit.x) - unit.radius <= unit.attackRange + 24;

  if (!targetUnit && !targetTurret && !canHitFortress) return false;

  if (targetUnit) {
    unit.targetUid = targetUnit.uid;
    unit.targetTurretUid = null;
    unit.targetIsFortress = false;
  } else if (targetTurret) {
    unit.targetUid = null;
    unit.targetTurretUid = targetTurret.uid;
    unit.targetIsFortress = false;
  } else {
    unit.targetUid = null;
    unit.targetTurretUid = null;
    unit.targetIsFortress = true;
  }

  const isPlayerSide = unit.faction === 'player';
  const attackerDefId = isPlayerSide ? unit.defId : undefined;
  const isMeleeSummoner = unit.behavior === 'summoner' && unit.projectileSpeed <= 0;

  const strikeDir = targetUnit
    ? targetUnit.x >= unit.x
      ? 1
      : -1
    : targetTurret
      ? targetTurret.x >= unit.x
        ? 1
        : -1
      : targetFortressEdge >= unit.x
        ? 1
        : -1;

  if (unit.behavior === 'berserker_fury') {
    const rageDmgMult = unit.bloodrageTimer > 0 ? 1.28 : 1;
    const isCritHit = unit.critChance > 0 && Math.random() < unit.critChance;
    const strikeDamage = (isCritHit ? effectiveDamage * unit.critMultiplier : effectiveDamage) * rageDmgMult;
    let landedAttack = false;

    if (targetUnit) {
      const res = applyDamageToUnit(state, targetUnit, strikeDamage, strikeDir, unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: false,
        isCritHit,
        armorPenetration: unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      landedAttack = !res.evaded && res.actualDamage > 0;

      if (unit.bloodrageTimer > 0) {
        let cleaveIdx = 1;
        for (const foe of state.units) {
          if (
            foe.uid === targetUnit.uid ||
            foe.faction === unit.faction ||
            foe.animState === 'dying' ||
            foe.hp <= 0 ||
            !canUnitHitTarget(unit, foe)
          ) {
            continue;
          }
          if (Math.abs(foe.x - targetUnit.x) <= 44 + foe.radius) {
            const kbDir = foe.x >= unit.x ? 1 : -1;
            applyDamageToUnit(state, foe, strikeDamage * 0.52, kbDir, unit.knockbackForce * 0.6, {
              attackType: unit.attackType,
              isAoE: true,
              aoeHitIndex: cleaveIdx++,
              sourceCounters: unit.counters,
              attackerX: unit.x,
              attackerDefId,
              attackerUid: unit.uid,
              events,
            });
          }
        }
      }
    } else if (targetTurret) {
      applyDamageToPlayerTurret(state, targetTurret, strikeDamage, {
        attackType: unit.attackType,
        sourceCounters: unit.counters,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        events,
      });
      landedAttack = true;
    } else if (canHitFortress) {
      applyDamageToFortress(
        state,
        targetFortress,
        strikeDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      landedAttack = true;
    }

    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: unit.x + strikeDir * (unit.radius + 14),
      y: unit.laneY - 18,
      targetX: strikeDir,
      radius: unit.bloodrageTimer > 0 ? 32 : 25,
      color: unit.bloodrageTimer > 0 ? '#f87171' : '#fca5a5',
      age: 0,
      duration: 0.18,
    });
    events?.onSound?.('sword_hit');

    if (landedAttack && unit.specialAttackChargeMax > 0) {
      unit.specialAttackChargeCount += 1;
      if (unit.specialAttackChargeCount >= unit.specialAttackChargeMax) {
        unit.specialAttackChargeCount = 0;
        unit.bloodrageTimer = 4.8;
        unit.abilityAnimKind = 'bloodrage';
        unit.abilityAnimDuration = 0.45;
        unit.abilityAnimTimer = 0.45;
        const selfHeal = Math.max(6, Math.round(unit.maxHp * 0.065));
        unit.hp = Math.min(unit.maxHp, unit.hp + selfHeal);

        let rageHitIdx = 0;
        for (const foe of state.units) {
          if (
            foe.faction === unit.faction ||
            foe.animState === 'dying' ||
            foe.hp <= 0 ||
            !canUnitHitTarget(unit, foe)
          ) {
            continue;
          }
          if (Math.abs(foe.x - unit.x) <= 58 + foe.radius) {
            const kbDir = foe.x >= unit.x ? 1 : -1;
            applyDamageToUnit(state, foe, effectiveDamage * 1.45, kbDir, unit.knockbackForce * 1.4, {
              attackType: unit.attackType,
              isAoE: rageHitIdx > 0,
              aoeHitIndex: rageHitIdx++,
              sourceCounters: unit.counters,
              attackerX: unit.x,
              attackerDefId,
              attackerUid: unit.uid,
              synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
              events,
            });
          }
        }
        if (canHitFortress && Math.abs(targetFortressEdge - unit.x) <= 64) {
          applyDamageToFortress(
            state,
            targetFortress,
            effectiveDamage * 1.25,
            unit.counters,
            events,
            isPlayerSide ? unit.uid : undefined,
            totalStructureDamageBonus || undefined,
            unit.attackType
          );
        }

        state.effects.push({
          id: state.nextUid++,
          kind: 'bloodrage_burst',
          x: unit.x,
          y: unit.laneY - 12,
          radius: 56,
          color: '#ef4444',
          age: 0,
          duration: 0.42,
        });
        if (selfHeal > 0) {
          state.floatingTexts.push({
            id: state.nextUid++,
            x: unit.x,
            y: unit.laneY - 38,
            text: `+${selfHeal}`,
            color: '#86efac',
            age: 0,
            duration: 0.72,
          });
        }
        events?.onSound?.('bloodrage_roar');
      }
    }
  } else if (unit.behavior === 'blade_dancer') {
    const isCritHit = unit.critChance > 0 && Math.random() < unit.critChance;
    const strikeDamage = isCritHit ? effectiveDamage * unit.critMultiplier : effectiveDamage;
    let landedAttack = false;

    if (targetUnit) {
      const res = applyDamageToUnit(state, targetUnit, strikeDamage, strikeDir, unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: false,
        isCritHit,
        armorPenetration: unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      landedAttack = !res.evaded && res.actualDamage > 0;
    } else if (targetTurret) {
      applyDamageToPlayerTurret(state, targetTurret, strikeDamage, {
        attackType: unit.attackType,
        sourceCounters: unit.counters,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        events,
      });
      landedAttack = true;
    } else if (canHitFortress) {
      applyDamageToFortress(
        state,
        targetFortress,
        strikeDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      landedAttack = true;
    }

    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: unit.x + strikeDir * (unit.radius + 12),
      y: unit.laneY - 18,
      targetX: strikeDir,
      radius: isCritHit ? 28 : 22,
      color: isCritHit ? '#fde047' : '#bae6fd',
      age: 0,
      duration: 0.15,
    });
    events?.onSound?.('assassin_strike');

    if (landedAttack && unit.specialAttackChargeMax > 0) {
      unit.specialAttackChargeCount += 1;
      if (unit.specialAttackChargeCount >= unit.specialAttackChargeMax) {
        unit.specialAttackChargeCount = 0;
        unit.abilityAnimKind = 'whirling_blades';
        unit.abilityAnimDuration = 0.42;
        unit.abilityAnimTimer = 0.42;
        const whirlRadius = 66;
        const whirlTargets = state.units
          .filter(
            (foe) =>
              foe.faction !== unit.faction &&
              foe.animState !== 'dying' &&
              foe.hp > 0 &&
              canUnitHitTarget(unit, foe) &&
              Math.abs(foe.x - unit.x) <= whirlRadius + foe.radius
          )
          .sort((a, b) => Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x))
          .slice(0, 6);

        const whirlCritMult = Math.min(1.45, getGuaranteedCritMultiplier(unit));
        whirlTargets.forEach((foe, idx) => {
          const kbDir = foe.x >= unit.x ? 1 : -1;
          applyDamageToUnit(state, foe, effectiveDamage * 1.15 * whirlCritMult, kbDir, unit.knockbackForce * 1.1, {
            attackType: unit.attackType,
            isAoE: idx > 0,
            aoeHitIndex: idx,
            isCritHit: true,
            armorPenetration: Math.max(unit.armorPenetration, 0.2),
            sourceCounters: unit.counters,
            attackerX: unit.x,
            attackerDefId,
            attackerUid: unit.uid,
            synergyVsRangedPct: synVsRanged,
            synergyVsSupportPct: synVsSupport,
            events,
          });
          state.effects.push({
            id: state.nextUid++,
            kind: 'hit_spark',
            x: foe.x,
            y: foe.laneY + foe.yOffset - 18,
            radius: 20,
            color: '#fde047',
            age: 0,
            duration: 0.22,
          });
        });

        if (canHitFortress && Math.abs(targetFortressEdge - unit.x) <= whirlRadius + 10) {
          applyDamageToFortress(
            state,
            targetFortress,
            effectiveDamage * 1.25 * whirlCritMult,
            unit.counters,
            events,
            isPlayerSide ? unit.uid : undefined,
            totalStructureDamageBonus || undefined,
            unit.attackType
          );
        }

        state.effects.push({
          id: state.nextUid++,
          kind: 'whirlwind_slash',
          x: unit.x,
          y: unit.laneY - 14,
          radius: whirlRadius,
          color: '#7dd3fc',
          age: 0,
          duration: 0.38,
        });
        events?.onSound?.('whirlwind_slash');
      }
    }
  } else if (unit.behavior === 'executioner_cleave') {
    const willTriggerDeathblow =
      unit.specialAttackChargeMax > 0 &&
      unit.specialAttackChargeCount + 1 >= unit.specialAttackChargeMax;
    const cleaveReach = willTriggerDeathblow
      ? Math.max(unit.attackRange + 36, 84)
      : Math.max(unit.attackRange + 22, unit.splashRadius || 58);
    const primaryUid = targetUnit?.uid ?? null;
    const isWeakened = (foe: UnitEntity): boolean =>
      foe.weakenTimer > 0 ||
      foe.chillTimer > 0 ||
      foe.freezeTimer > 0 ||
      foe.rootTimer > 0 ||
      foe.burnTimer > 0 ||
      foe.hp <= foe.maxHp * 0.45;

    const cleaveCandidates: UnitEntity[] = [];
    const seenExecUids = new Set<number>();
    for (let i = 0; i < state.units.length; i++) {
      const foe = state.units[i];
      if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
      if (seenExecUids.has(foe.uid)) continue;
      if (!canUnitHitTarget(unit, foe)) continue;
      const forwardDist = (foe.x - unit.x) * strikeDir;
      const inForwardArc = forwardDist >= -18 - foe.radius && forwardDist <= cleaveReach + foe.radius;
      const isExplicitPrimary = primaryUid !== null && foe.uid === primaryUid;
      if (!inForwardArc && !isExplicitPrimary) continue;
      seenExecUids.add(foe.uid);
      cleaveCandidates.push(foe);
    }

    if (cleaveCandidates.length > 1) {
      cleaveCandidates.sort((a, b) => {
        if (primaryUid !== null) {
          if (a.uid === primaryUid) return -1;
          if (b.uid === primaryUid) return 1;
        }
        return Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x);
      });
    }
    const maxExecTargets = willTriggerDeathblow ? 6 : 4;
    if (cleaveCandidates.length > maxExecTargets) {
      cleaveCandidates.length = maxExecTargets;
    }

    const triggerDeathblowNow =
      willTriggerDeathblow && (cleaveCandidates.length > 0 || canHitFortress);

    const deathblowCritMult = getGuaranteedCritMultiplier(unit);
    let cleaveHitIndex = 0;
    let landedAttack = false;

    for (const foe of cleaveCandidates) {
      const isPrimaryHit = (primaryUid !== null && foe.uid === primaryUid) || cleaveHitIndex === 0;
      const weakBonus = isWeakened(foe)
        ? foe.isBoss
          ? 1.12
          : triggerDeathblowNow
            ? 1.28
            : 1.3
        : 1.0;
      // Balanced for 5-hit Deathblow activation with boss damage cap
      const baseMult = triggerDeathblowNow
        ? isPrimaryHit
          ? 1.18 * deathblowCritMult
          : 0.92 * deathblowCritMult
        : isPrimaryHit
          ? 1.0
          : 0.72;
      let cleaveDmg = effectiveDamage * baseMult * weakBonus;
      if (triggerDeathblowNow && foe.isBoss) {
        cleaveDmg = Math.min(cleaveDmg, Math.max(unit.damage * 2.5, foe.maxHp * 0.06));
      }
      const foeKbDir = foe.x === unit.x ? strikeDir : foe.x > unit.x ? 1 : -1;

      const res = applyDamageToUnit(state, foe, cleaveDmg, foeKbDir, triggerDeathblowNow ? unit.knockbackForce * 1.25 : unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: false,
        isAoE: cleaveHitIndex > 0,
        aoeHitIndex: cleaveHitIndex,
        isCritHit: triggerDeathblowNow || weakBonus > 1,
        armorPenetration: triggerDeathblowNow
          ? Math.max(unit.armorPenetration, 0.32)
          : unit.armorPenetration || undefined,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      if (!res.evaded && res.actualDamage > 0) {
        landedAttack = true;
        if (triggerDeathblowNow) {
          state.effects.push({
            id: state.nextUid++,
            kind: 'hit_spark',
            x: foe.x,
            y: foe.laneY + foe.yOffset - 18,
            radius: 22,
            color: '#f43f5e',
            age: 0,
            duration: 0.24,
          });
        }
      }
      cleaveHitIndex += 1;
    }

    const fortressForwardDist = (targetFortressEdge - unit.x) * strikeDir;
    const fortressInCleave =
      !targetFortress.isDestroyed &&
      ((canHitFortress && cleaveCandidates.length === 0) ||
        (canHitFortress && fortressForwardDist >= -12 && fortressForwardDist <= cleaveReach));
    if (fortressInCleave) {
      const fortMult = triggerDeathblowNow ? 1.15 * deathblowCritMult : cleaveCandidates.length === 0 ? 1.0 : 0.75;
      applyDamageToFortress(
        state,
        targetFortress,
        effectiveDamage * fortMult,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      landedAttack = true;
    }

    if (triggerDeathblowNow && landedAttack) {
      unit.specialAttackChargeCount = 0;
      unit.abilityAnimKind = 'deathblow';
      unit.abilityAnimDuration = 0.48;
      unit.abilityAnimTimer = 0.48;
      state.effects.push({
        id: state.nextUid++,
        kind: 'execution_strike',
        x: unit.x + strikeDir * 34,
        y: unit.laneY - 16,
        targetX: strikeDir,
        radius: cleaveReach,
        color: '#e11d48',
        age: 0,
        duration: 0.42,
      });
      state.cameraShake = Math.max(state.cameraShake, 4.0);
      events?.onSound?.('deathblow_hit');
    } else {
      if (landedAttack && unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount += 1;
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'slash_arc',
        x: unit.x + strikeDir * Math.min(36, cleaveReach * 0.48),
        y: unit.laneY - 19,
        targetX: strikeDir,
        radius: 36,
        color: '#fda4af',
        age: 0,
        duration: 0.22,
      });
      events?.onSound?.('sword_hit');
    }
  } else if (
    unit.behavior === 'melee' ||
    unit.behavior === 'spear_melee' ||
    unit.behavior === 'assassin_strike' ||
    isMeleeSummoner
  ) {
    // Spear Vanguard: Piercing Thrust straight-line special on 5 basic attack charges
    const spearSpecialReady =
      (unit.specialAttackChargeMax > 0 &&
        unit.specialAttackChargeCount >= unit.specialAttackChargeMax) ||
      (unit.specialAttackChargeMax <= 0 &&
        unit.abilityCooldown > 0 &&
        unit.abilityTimer <= 0);
    if (unit.defId === 'spear_vanguard' && spearSpecialReady) {
      const lineReach = 165;
      const primaryUid = targetUnit?.uid ?? null;
      const seenLineUids = new Set<number>();
      const lineTargets = state.units
        .filter((foe) => {
          if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) return false;
          if (!canUnitHitTarget(unit, foe)) return false;
          if (seenLineUids.has(foe.uid)) return false;
          const isExplicitPrimary = primaryUid !== null && foe.uid === primaryUid;
          if (!isExplicitPrimary) {
            if (Math.abs(foe.yOffset - unit.yOffset) > 38) return false;
            if (Math.abs(foe.laneY - unit.laneY) > 48) return false;
            const forwardDist = (foe.x - unit.x) * strikeDir;
            if (forwardDist < -12 - foe.radius || forwardDist > lineReach + foe.radius) return false;
          }
          seenLineUids.add(foe.uid);
          return true;
        })
        .sort((a, b) => {
          if (primaryUid !== null) {
            if (a.uid === primaryUid) return -1;
            if (b.uid === primaryUid) return 1;
          }
          return Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x);
        })
        .slice(0, 5);

      if (lineTargets.length > 0 || canHitFortress) {
        if (unit.specialAttackChargeMax > 0) {
          unit.specialAttackChargeCount = 0;
        } else {
          unit.abilityTimer = unit.abilityCooldown;
        }
        unit.abilityAnimKind = 'piercing_thrust';
        unit.abilityAnimDuration = 0.46;
        unit.abilityAnimTimer = 0.46;

      const spearCritMult = getGuaranteedCritMultiplier(unit);
      for (let idx = 0; idx < lineTargets.length; idx++) {
        const foe = lineTargets[idx];
        const largeMult = foe.tags.includes('large') ? 1.35 : 1;
        const pierceFalloff = Math.max(0.72, 1 - idx * 0.08);
        applyDamageToUnit(state, foe, effectiveDamage * 1.2 * largeMult * spearCritMult * pierceFalloff, strikeDir, unit.knockbackForce * 1.25, {
          attackType: unit.attackType,
          isAoE: idx > 0,
          aoeHitIndex: idx,
          isCritHit: true,
          armorPenetration: Math.max(unit.armorPenetration, 0.36),
          structureDamageBonus: totalStructureDamageBonus || undefined,
          counterBonusGain: unit.counterBonusGain || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: foe.x,
          y: foe.laneY + foe.yOffset - 19,
          radius: 20,
          color: '#fde047',
          age: 0,
          duration: 0.24,
        });
      }

      if (canHitFortress && Math.abs(targetFortressEdge - unit.x) <= lineReach + 12) {
        applyDamageToFortress(
          state,
          targetFortress,
          effectiveDamage * 1.3 * spearCritMult,
          unit.counters,
          events,
          isPlayerSide ? unit.uid : undefined,
          totalStructureDamageBonus || undefined,
          unit.attackType
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'piercing_spear_line',
        x: unit.x + strikeDir * 20,
        y: unit.laneY - 19,
        targetX: unit.x + strikeDir * lineReach,
        targetY: unit.laneY - 19,
        radius: 36,
        color: '#f87171',
        age: 0,
        duration: 0.38,
      });
      state.cameraShake = Math.max(state.cameraShake, 2.8);
      events?.onSound?.('spear_thrust');
      return true;
      }
    }

    unit.normalAttackComboCount = (unit.normalAttackComboCount + 1) % 2;
    const isCritHit = unit.critChance > 0 && Math.random() < unit.critChance;
    const strikeDamage = isCritHit ? effectiveDamage * unit.critMultiplier : effectiveDamage;

    let landedBasicHit = false;
    if (targetUnit) {
      const targetAliveBeforeHit = targetUnit.hp > 0 && targetUnit.animState !== 'dying';
      const hitRes = applyDamageToUnit(state, targetUnit, strikeDamage, strikeDir, unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: unit.attackType === 'magic',
        isCritHit,
        armorPenetration: unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      landedBasicHit = targetAliveBeforeHit && !hitRes.evaded;
    } else if (targetTurret) {
      applyDamageToPlayerTurret(state, targetTurret, strikeDamage, {
        attackType: unit.attackType,
        isMagic: unit.attackType === 'magic',
        sourceCounters: unit.counters,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        events,
      });
    } else if (canHitFortress) {
      const fortDmg = applyDamageToFortress(
        state,
        targetFortress,
        strikeDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      landedBasicHit = fortDmg > 0;
    }

    if (unit.behavior === 'spear_melee') {
      if (unit.defId === 'spear_vanguard' && unit.rootTimer <= 0) {
        const minLunge = getFortressFrontEdge(state.playerFortress) + 4;
        const maxLunge = getFortressFrontEdge(state.enemyFortress) - 4;
        unit.x = Math.max(minLunge, Math.min(maxLunge, unit.x + strikeDir * 4));
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'spear_thrust',
        x: unit.x + strikeDir * (unit.radius + 10),
        y: unit.laneY - 18,
        targetX: unit.x + strikeDir * (unit.attackRange + 14),
        targetY: unit.laneY - 18,
        radius: 26,
        color: unit.defId === 'spear_vanguard' ? '#fca5a5' : '#bae6fd',
        age: 0,
        duration: 0.18,
      });
      events?.onSound?.('spear_thrust');
      if (isPlayerSide && unit.defId === 'halberdier' && landedBasicHit && unit.halberdierBasicHitCount < 5) {
        unit.halberdierBasicHitCount += 1;
        unit.specialAttackChargeCount = unit.halberdierBasicHitCount;
      }
    } else if (unit.behavior === 'assassin_strike') {
      state.effects.push({
        id: state.nextUid++,
        kind: 'slash_arc',
        x: unit.x + strikeDir * (unit.radius + 12),
        y: unit.laneY - 18,
        targetX: strikeDir,
        radius: isCritHit ? 28 : 22,
        color: unit.defId === 'dagger_pair'
          ? unit.normalAttackComboCount === 0
            ? '#e879f9'
            : '#c084fc'
          : isPlayerSide
            ? isCritHit
              ? '#fde047'
              : '#c4b5fd'
            : '#a3e635',
        age: 0,
        duration: 0.16,
      });
      events?.onSound?.('assassin_strike');
    } else if (unit.defId === 'bear_paws') {
      state.effects.push({
        id: state.nextUid++,
        kind: 'slash_arc',
        x: unit.x + strikeDir * (unit.radius + 12),
        y: unit.laneY - (unit.normalAttackComboCount === 0 ? 21 : 14),
        targetX: strikeDir,
        radius: 26,
        color: unit.normalAttackComboCount === 0 ? '#fca5a5' : '#f87171',
        age: 0,
        duration: 0.17,
      });
      events?.onSound?.('sword_hit');
    } else {
      state.effects.push({
        id: state.nextUid++,
        kind: 'slash_arc',
        x: unit.x + strikeDir * (unit.radius + 14),
        y: unit.laneY - 18,
        targetX: strikeDir,
        radius: 24,
        color: isPlayerSide ? '#e0f2fe' : '#fecaca',
        age: 0,
        duration: 0.18,
      });
      events?.onSound?.('sword_hit');
    }

    if (
      isPlayerSide &&
      (unit.defId === 'bear_paws' ||
        unit.defId === 'dagger_pair' ||
        unit.defId === 'spear_vanguard' ||
        unit.defId === 'battle_support') &&
      landedBasicHit &&
      unit.specialAttackChargeMax > 0 &&
      unit.specialAttackChargeCount < unit.specialAttackChargeMax
    ) {
      unit.specialAttackChargeCount += 1;
    }

    if (isPlayerSide && unit.defId === 'paladin' && landedBasicHit) {
      unit.paladinBasicHitCount += 1;
      unit.specialAttackChargeCount = unit.paladinBasicHitCount;
      if (unit.paladinBasicHitCount >= 5) {
        unit.paladinBasicHitCount = 0;
        unit.specialAttackChargeCount = 0;
        activatePaladinDivineProtection(state, unit, events);
      }
    }
  } else if (unit.behavior === 'cavalry_charge') {
    const charging = unit.isCharging;
    const hitDamage = charging ? effectiveDamage * unit.chargeMultiplier : effectiveDamage;
    const hitKb = charging
      ? unit.knockbackForce * 1.55 * (1 + unit.chargeKnockbackBonus)
      : unit.knockbackForce;

    if (targetUnit) {
      applyDamageToUnit(state, targetUnit, hitDamage, strikeDir, hitKb, {
        attackType: unit.attackType,
        isChargeImpact: charging,
        armorPenetration: unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
    } else if (targetTurret) {
      applyDamageToPlayerTurret(state, targetTurret, hitDamage, {
        attackType: unit.attackType,
        sourceCounters: unit.counters,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        events,
      });
    } else if (canHitFortress) {
      applyDamageToFortress(
        state,
        targetFortress,
        hitDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
    }

    if (charging) {
      state.effects.push({
        id: state.nextUid++,
        kind: 'charge_burst',
        x: unit.x + strikeDir * 20,
        y: unit.laneY - 16,
        radius: 34,
        color: '#fde047',
        age: 0,
        duration: 0.28,
      });
      events?.onSound?.('cavalry_charge');
    } else {
      events?.onSound?.('sword_hit');
    }

    unit.isCharging = false;
    unit.chargeDistance = 0;
    unit.chargeTimer = unit.chargeCooldown;
  } else if (
    unit.behavior === 'heavy_melee' ||
    unit.behavior === 'golem_slam' ||
    unit.behavior === 'boss_juggernaut' ||
    unit.behavior === 'boss_ashen_hound' ||
    unit.behavior === 'boss_abyssal_tyrant'
  ) {
    const isGolem =
      unit.behavior === 'golem_slam' ||
      unit.behavior === 'boss_juggernaut' ||
      unit.behavior === 'boss_abyssal_tyrant';
    const impactX = targetUnit ? targetUnit.x : targetTurret ? targetTurret.x : targetFortressEdge;
    const hasSplash = unit.splashRadius > 0;
    const splashR = hasSplash ? unit.splashRadius : 24;

    let hitSomeone = false;
    let landedHeavyHit = false;
    if (hasSplash) {
      const splashCandidates: UnitEntity[] = [];
      for (let i = 0; i < state.units.length; i++) {
        const foe = state.units[i];
        if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
        if (!canUnitHitTarget(unit, foe)) continue;
        if (Math.abs(foe.x - impactX) <= splashR + foe.radius) {
          splashCandidates.push(foe);
        }
      }
      if (targetUnit) {
        splashCandidates.sort((a, b) => {
          if (a.uid === targetUnit.uid) return -1;
          if (b.uid === targetUnit.uid) return 1;
          return Math.abs(a.x - impactX) - Math.abs(b.x - impactX);
        });
      }
      for (let idx = 0; idx < splashCandidates.length; idx++) {
        const foe = splashCandidates[idx];
        const foeKbDir = foe.x === unit.x ? strikeDir : foe.x > unit.x ? 1 : -1;
        const hitRes = applyDamageToUnit(state, foe, effectiveDamage, foeKbDir, unit.knockbackForce, {
          attackType: unit.attackType,
          isMagic: unit.attackType === 'magic',
          isAoE: idx > 0,
          aoeHitIndex: idx,
          armorPenetration: unit.armorPenetration || undefined,
          aoeDamageBonus: unit.aoeDamageBonus || undefined,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          sourceCounters: unit.counters,
          attackerX: unit.x,
          attackerDefId,
          attackerUid: unit.uid,
          synergyVsRangedPct: synVsRanged,
          synergyVsSupportPct: synVsSupport,
          synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
          synergyCombinedArmsPct: synCombinedArms,
          events,
        });
        hitSomeone = true;
        if (!hitRes.evaded) landedHeavyHit = true;
      }
      if (unit.faction === 'enemy') {
        for (const turret of state.playerTurrets) {
          if (turret.isDestroyed || turret.hp <= 0) continue;
          if (Math.abs(turret.x - impactX) <= splashR + turret.radius) {
            applyDamageToPlayerTurret(state, turret, effectiveDamage, {
              attackType: unit.attackType,
              isMagic: unit.attackType === 'magic',
              sourceCounters: unit.counters,
              structureDamageBonus: totalStructureDamageBonus || undefined,
              events,
            });
            hitSomeone = true;
          }
        }
      }
    } else if (targetUnit) {
      const hitRes = applyDamageToUnit(state, targetUnit, effectiveDamage, strikeDir, unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: unit.attackType === 'magic',
        isAoE: false,
        armorPenetration: unit.armorPenetration || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      hitSomeone = true;
      if (!hitRes.evaded) landedHeavyHit = true;
    } else if (targetTurret) {
      applyDamageToPlayerTurret(state, targetTurret, effectiveDamage, {
        attackType: unit.attackType,
        isMagic: unit.attackType === 'magic',
        sourceCounters: unit.counters,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        events,
      });
      hitSomeone = true;
    }

    if (!hitSomeone && canHitFortress) {
      const fortDmg = applyDamageToFortress(
        state,
        targetFortress,
        effectiveDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      if (fortDmg > 0) landedHeavyHit = true;
    } else if (hasSplash && canHitFortress && Math.abs(targetFortressEdge - impactX) <= splashR) {
      const fortDmg = applyDamageToFortress(
        state,
        targetFortress,
        effectiveDamage * 0.75,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      if (fortDmg > 0) landedHeavyHit = true;
    }

    // Count +1 charge per completed successful basic swing (not per splash target)
    if (
      isPlayerSide &&
      (unit.defId === 'hammer_warrior' ||
        unit.defId === 'stone_golem' ||
        unit.defId === 'holy_tank') &&
      landedHeavyHit &&
      unit.specialAttackChargeMax > 0 &&
      unit.specialAttackChargeCount < unit.specialAttackChargeMax
    ) {
      unit.specialAttackChargeCount += 1;
    }

    if (hasSplash) {
      state.effects.push({
        id: state.nextUid++,
        kind: 'slam_wave',
        x: impactX,
        y: unit.laneY,
        radius: splashR,
        color: isPlayerSide ? '#38bdf8' : '#f97316',
        age: 0,
        duration: isGolem ? 0.38 : 0.28,
      });
      state.cameraShake = Math.max(state.cameraShake, isGolem ? 3.5 : 1.8);
      events?.onSound?.(isGolem ? 'golem_slam' : 'tank_slam');
    } else {
      state.effects.push({
        id: state.nextUid++,
        kind: 'slash_arc',
        x: unit.x + strikeDir * (unit.radius + 14),
        y: unit.laneY - 18,
        targetX: strikeDir,
        radius: 24,
        color: isPlayerSide ? '#e0f2fe' : '#fecaca',
        age: 0,
        duration: 0.18,
      });
      events?.onSound?.('tank_slam');
    }
  } else if (
    unit.behavior === 'cleave_melee' ||
    unit.behavior === 'boss_oathbreaker' ||
    unit.behavior === 'boss_hollow_reaper' ||
    unit.behavior === 'boss_black_gate_sovereign'
  ) {
    const cleaveReach = Math.max(unit.attackRange + 26, unit.splashRadius || 75);
    const cleaveSynergyMult =
      isPlayerSide && unit.defId === 'greatsword'
        ? 1 +
          Math.min(
            SYNERGY_CAPS.MAX_CLEAVE_DAMAGE_BONUS_PCT,
            unit.synergyBonuses?.cleaveDamageBonusPct ?? 0
          )
        : 1;
    const hitUids = new Set<number>();
    const primaryUid = targetUnit?.uid ?? null;
    let hitSomeone = false;
    let landedCleaveHit = false;

    const cleaveCandidates: UnitEntity[] = [];
    for (let i = 0; i < state.units.length; i++) {
      const foe = state.units[i];
      if (foe.faction === unit.faction || foe.animState === 'dying' || foe.hp <= 0) continue;
      if (!canUnitHitTarget(unit, foe)) continue;

      const forwardDist = (foe.x - unit.x) * strikeDir;
      const inForwardArc = forwardDist >= -14 - foe.radius && forwardDist <= cleaveReach + foe.radius;
      const isExplicitPrimary = primaryUid !== null && foe.uid === primaryUid;
      if (!inForwardArc && !isExplicitPrimary) continue;
      cleaveCandidates.push(foe);
    }

    if (cleaveCandidates.length > 1) {
      cleaveCandidates.sort((a, b) => {
        if (primaryUid !== null) {
          if (a.uid === primaryUid) return -1;
          if (b.uid === primaryUid) return 1;
        }
        return Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x);
      });
    }
    if (isPlayerSide && unit.defId === 'greatsword' && cleaveCandidates.length > 5) {
      cleaveCandidates.length = 5;
    }

    const secondaryCleaveMult = isPlayerSide && unit.defId === 'greatsword' ? 0.75 : 0.85;
    let cleaveHitIndex = 0;
    for (const foe of cleaveCandidates) {
      if (hitUids.has(foe.uid)) continue;
      hitUids.add(foe.uid);
      const isPrimaryHit = (primaryUid !== null && foe.uid === primaryUid) || !hitSomeone;
      const cleaveDmg =
        (isPrimaryHit ? effectiveDamage : effectiveDamage * secondaryCleaveMult) * cleaveSynergyMult;
      const foeKbDir = foe.x === unit.x ? strikeDir : foe.x > unit.x ? 1 : -1;

      const hitRes = applyDamageToUnit(state, foe, cleaveDmg, foeKbDir, unit.knockbackForce, {
        attackType: unit.attackType,
        isMagic: false,
        isAoE: cleaveHitIndex > 0,
        aoeHitIndex: cleaveHitIndex,
        armorPenetration: unit.armorPenetration || undefined,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        counterBonusGain: unit.counterBonusGain || undefined,
        sourceCounters: unit.counters,
        attackerX: unit.x,
        attackerDefId,
        attackerUid: unit.uid,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        events,
      });
      cleaveHitIndex += 1;
      hitSomeone = true;
      if (!hitRes.evaded) landedCleaveHit = true;
    }

    if (unit.faction === 'enemy') {
      for (const turret of state.playerTurrets) {
        if (turret.isDestroyed || turret.hp <= 0) continue;
        const forwardDist = (turret.x - unit.x) * strikeDir;
        const inForwardArc =
          forwardDist >= -14 - turret.radius && forwardDist <= cleaveReach + turret.radius;
        if (!inForwardArc && turret.uid !== targetTurret?.uid) continue;
        const cleaveDmg = !hitSomeone ? effectiveDamage : effectiveDamage * 0.85;
        applyDamageToPlayerTurret(state, turret, cleaveDmg, {
          attackType: unit.attackType,
          isMagic: false,
          sourceCounters: unit.counters,
          structureDamageBonus: totalStructureDamageBonus || undefined,
          events,
        });
        hitSomeone = true;
      }
    }

    const fortressForwardDist = (targetFortressEdge - unit.x) * strikeDir;
    const fortressInCleave =
      !targetFortress.isDestroyed &&
      ((canHitFortress && !hitSomeone) ||
        (canHitFortress && fortressForwardDist >= -12 && fortressForwardDist <= cleaveReach));
    if (fortressInCleave) {
      const fortDmg = applyDamageToFortress(
        state,
        targetFortress,
        hitSomeone ? effectiveDamage * 0.75 : effectiveDamage,
        unit.counters,
        events,
        isPlayerSide ? unit.uid : undefined,
        totalStructureDamageBonus || undefined,
        unit.attackType
      );
      if (fortDmg > 0) landedCleaveHit = true;
    }

    if (unit.defId === 'kingmaker') {
      unit.normalAttackComboCount = (unit.normalAttackComboCount + 1) % 2;
      // Kingmaker counts +1 charge per completed successful basic cleave swing (not per enemy hit)
      if (
        isPlayerSide &&
        landedCleaveHit &&
        unit.specialAttackChargeMax > 0 &&
        unit.specialAttackChargeCount < unit.specialAttackChargeMax
      ) {
        unit.specialAttackChargeCount += 1;
      }
    }

    state.effects.push({
      id: state.nextUid++,
      kind: 'slash_arc',
      x: unit.x + strikeDir * Math.min(40, cleaveReach * 0.45),
      y: unit.laneY - 19,
      targetX: strikeDir,
      radius: Math.max(36, Math.min(54, cleaveReach * 0.62)),
      color: isPlayerSide ? '#fde68a' : '#fda4af',
      age: 0,
      duration: 0.22,
    });
    events?.onSound?.('sword_hit');
  } else if (unit.behavior === 'piercing_arrow') {
    const destX = targetUnit ? targetUnit.x : targetFortressEdge;
    const destY = targetUnit
      ? targetUnit.laneY + targetUnit.yOffset - 20
      : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
    const launchDir = destX === unit.x ? strikeDir : destX > unit.x ? 1 : -1;
    const muzzle = isPlayerSide
      ? getTroopMuzzleOffset(unit.defId, unit.summonSpriteKey)
      : { x: 14, y: -23 };
    const startX = unit.x + launchDir * muzzle.x;
    const startY = unit.laneY + unit.yOffset + muzzle.y;

    const consumeCoordinatedVolley =
      isPlayerSide &&
      (unit.defId === 'archer' ||
        unit.defId === 'longbowman' ||
        unit.defId === 'crossbowman' ||
        unit.defId === 'frost_archer' ||
        unit.defId === 'albion_crossbow' ||
        unit.defId === 'whispering_bow') &&
      Boolean(unit.coordinatedVolleyReady) &&
      state.synergyRuntime.activeTiers.ranged >= 3;
    const volleyMult = consumeCoordinatedVolley
      ? 1 + SYNERGY_CAPS.COORDINATED_VOLLEY_DAMAGE_BONUS
      : 1;
    if (consumeCoordinatedVolley) {
      unit.coordinatedVolleyReady = false;
    }
    const piercingDamage = effectiveDamage * volleyMult;

    const dx = destX - startX;
    const dy = destY - startY;
    const rawDist = Math.max(24, Math.hypot(dx, dy));
    const ux = dx / rawDist;
    const uy = dy / rawDist;
    const lineDist = Math.max(unit.attackRange + 42, rawDist + 48);
    let endX = startX + ux * lineDist;
    if (endX < 0 || endX > state.worldWidth) {
      const clampedEndX = Math.max(0, Math.min(state.worldWidth, endX));
      const ratio = Math.abs(ux) > 1e-4 ? (clampedEndX - startX) / (ux * lineDist) : 1;
      endX = clampedEndX;
      const clampedDist = Math.max(24, lineDist * Math.max(0.05, ratio));
      const endY = startY + uy * clampedDist;
      const speed = Math.max(240, unit.projectileSpeed || 650);
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'piercing_arrow',
        faction: unit.faction,
        attackerUid: unit.uid,
        x: startX,
        y: startY,
        startX,
        startY,
        startAltY: unit.yOffset,
        targetX: endX,
        targetY: endY,
        targetAltY: targetUnit ? targetUnit.yOffset : 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: Math.max(0.12, clampedDist / speed),
        arcHeight: 0,
        damage: piercingDamage,
        splashRadius: 0,
        knockbackForce: unit.knockbackForce,
        sourceCounters: unit.counters,
        attackType: unit.attackType,
        isMagic: false,
        armorPenetration: unit.armorPenetration || undefined,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        isCoordinatedVolley: consumeCoordinatedVolley || undefined,
        piercing: true,
        hitUids: [],
        pierceHitFortress: false,
        lastX: startX,
      });
    } else {
      const endY = startY + uy * lineDist;
      const speed = Math.max(240, unit.projectileSpeed || 650);
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'piercing_arrow',
        faction: unit.faction,
        attackerUid: unit.uid,
        x: startX,
        y: startY,
        startX,
        startY,
        startAltY: unit.yOffset,
        targetX: endX,
        targetY: endY,
        targetAltY: targetUnit ? targetUnit.yOffset : 0,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: Math.max(0.12, lineDist / speed),
        arcHeight: 0,
        damage: piercingDamage,
        splashRadius: 0,
        knockbackForce: unit.knockbackForce,
        sourceCounters: unit.counters,
        attackType: unit.attackType,
        isMagic: false,
        armorPenetration: unit.armorPenetration || undefined,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        isCoordinatedVolley: consumeCoordinatedVolley || undefined,
        piercing: true,
        hitUids: [],
        pierceHitFortress: false,
        lastX: startX,
      });
    }

    events?.onSound?.('arrow_shot');
  } else {
    // Ranged / Magic / Hex / Summoner ranged / Siege / Ranged Bosses
    const isMagic = unit.attackType === 'magic';
    const isSiege = unit.behavior === 'siege_artillery';
    const isHex = unit.behavior === 'hex_caster';
    const isVenom = unit.behavior === 'boss_brood_queen';
    const isStorm = unit.behavior === 'boss_storm_wyrm';
    const isSoul = unit.behavior === 'boss_grave_king';

    const fortressDamageable = isFortressDamageable(targetFortress);
    const hasCloserStructure =
      (targetUnit !== null && Boolean(targetUnit.isStructure || targetUnit.isNest)) ||
      targetTurret !== null;
    const hitFortressPriority =
      isSiege &&
      canHitFortress &&
      (fortressDamageable || (!targetUnit && !targetTurret)) &&
      !hasCloserStructure;
    const destX = hitFortressPriority
      ? targetFortressEdge
      : targetUnit
        ? targetUnit.x
        : targetTurret
          ? targetTurret.x
          : targetFortressEdge;
    const destY = hitFortressPriority
      ? BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y
      : targetUnit
        ? targetUnit.laneY + targetUnit.yOffset - 20
        : targetTurret
          ? targetTurret.laneY - 38
          : BATTLE_ROAD_CONFIG.FORTRESS_TARGET_Y;
    const destAltY = hitFortressPriority || !targetUnit ? 0 : targetUnit.yOffset;

    let shotDamage = effectiveDamage;
    if (isSiege && !hitFortressPriority && (targetUnit || targetTurret)) {
      const targetEntity = (targetUnit ?? targetTurret)!;
      const distToTarget = Math.abs(targetEntity.x - unit.x) - unit.radius - targetEntity.radius;
      if (distToTarget < unit.minRange) {
        shotDamage = effectiveDamage * 0.45;
      }
    }

    const consumeCoordinatedVolley =
      isPlayerSide &&
      (unit.defId === 'archer' ||
        unit.defId === 'longbowman' ||
        unit.defId === 'crossbowman' ||
        unit.defId === 'frost_archer' ||
        unit.defId === 'albion_crossbow' ||
        unit.defId === 'whispering_bow') &&
      !isMagic &&
      !isSiege &&
      Boolean(unit.coordinatedVolleyReady) &&
      state.synergyRuntime.activeTiers.ranged >= 3;
    if (consumeCoordinatedVolley) {
      shotDamage *= 1 + SYNERGY_CAPS.COORDINATED_VOLLEY_DAMAGE_BONUS;
      unit.coordinatedVolleyReady = false;
    }

    const launchDir = destX === unit.x ? strikeDir : destX > unit.x ? 1 : -1;
    const muzzle = isPlayerSide
      ? getTroopMuzzleOffset(unit.defId, unit.summonSpriteKey)
      : { x: isSiege ? 16 : 12, y: isSiege ? -30 : -24 };
    const startX = unit.x + launchDir * muzzle.x;
    const startY = unit.laneY + unit.yOffset + muzzle.y;
    const dist = Math.max(20, Math.hypot(destX - startX, destY - startY));
    const speed = Math.max(200, unit.projectileSpeed || 340);
    const duration = Math.max(0.18, dist / speed);

    // Crossbow Specialist: Explosive Energy Bomb after 5 successful basic attacks (detonates on first enemy hit, no piercing)
    const energyBombReady =
      (unit.specialAttackChargeMax > 0 &&
        unit.specialAttackChargeCount >= unit.specialAttackChargeMax) ||
      (unit.specialAttackChargeMax <= 0 &&
        unit.abilityCooldown > 0 &&
        unit.abilityTimer <= 0);
    if (unit.defId === 'albion_crossbow' && energyBombReady) {
      if (unit.specialAttackChargeMax > 0) {
        unit.specialAttackChargeCount = 0;
      } else {
        unit.abilityTimer = unit.abilityCooldown;
      }
      unit.abilityAnimKind = 'piercing_bolt';
      unit.abilityAnimDuration = 0.5;
      unit.abilityAnimTimer = 0.5;
      const dx = destX - startX;
      const dy = destY - startY;
      const rawDist = Math.max(24, Math.hypot(dx, dy));
      const ux = dx / rawDist;
      const uy = dy / rawDist;
      const lineDist = Math.max(unit.attackRange + 95, rawDist + 80);
      let endX = startX + ux * lineDist;
      let clampedDist = lineDist;
      if (endX < 0 || endX > state.worldWidth) {
        const clampedEndX = Math.max(0, Math.min(state.worldWidth, endX));
        const ratio = Math.abs(ux) > 1e-4 ? (clampedEndX - startX) / (ux * lineDist) : 1;
        endX = clampedEndX;
        clampedDist = Math.max(24, lineDist * Math.max(0.05, ratio));
      }
      const endY = startY + uy * clampedDist;
      const bombSpeed = 620;
      const bombCritMult = getGuaranteedCritMultiplier(unit);
      state.projectiles.push({
        id: state.nextUid++,
        kind: 'albion_energy_bomb',
        faction: unit.faction,
        attackerUid: unit.uid,
        attackerLevel: unit.level,
        x: startX,
        y: startY,
        startX,
        startY,
        startAltY: unit.yOffset,
        targetX: endX,
        targetY: endY,
        targetAltY: destAltY,
        targetUid: null,
        targetIsFortress: false,
        progress: 0,
        duration: Math.max(0.14, clampedDist / bombSpeed),
        arcHeight: 0,
        damage: shotDamage * 1.25 * Math.min(1.45, bombCritMult),
        splashRadius: 88,
        bombSplashRadius: 88,
        knockbackForce: unit.knockbackForce * 1.6,
        sourceCounters: unit.counters,
        attackType: unit.attackType,
        isMagic: false,
        isCritHit: true,
        isEnergyBomb: true,
        armorPenetration: 0.3,
        aoeDamageBonus: unit.aoeDamageBonus || undefined,
        structureDamageBonus: totalStructureDamageBonus || undefined,
        synergyVsRangedPct: synVsRanged,
        synergyVsSupportPct: synVsSupport,
        synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
        synergyCombinedArmsPct: synCombinedArms,
        isCoordinatedVolley: consumeCoordinatedVolley || undefined,
        hitUids: [],
        lastX: startX,
        bonusVsHeavyArmorMult: 1.35,
        countsForAlbionPiercingBolt: false,
      });
      events?.onSound?.('arrow_shot');
      events?.onSound?.('siege_launch');
      return true;
    }

    let projKind: ProjectileEntity['kind'] = 'arrow';
    let projSplashRadius = unit.splashRadius;
    if (isSiege) {
      projKind = isPlayerSide
        ? unit.defId === 'fire_siege'
          ? 'fire_siege_bolt'
          : 'siege_boulder'
        : 'enemy_mortar';
    }
    else if (isVenom) projKind = 'enemy_venom';
    else if (isStorm) projKind = 'enemy_lightning';
    else if (isSoul) projKind = 'enemy_soulbolt';
    else if (unit.behavior === 'boss_thornbound_matriarch') projKind = 'enemy_thorn';
    else if (unit.behavior === 'frost_mage') projKind = 'frost_bolt';
    else if (unit.behavior === 'fire_mage') {
      projKind = 'fireball';
      projSplashRadius = Math.max(90, unit.splashRadius) + Math.max(0, unit.level - 1) * 6;
    } else if (unit.behavior === 'storm_mage') {
      projKind = 'lightning_bolt';
      projSplashRadius = 0;
    } else if (unit.behavior === 'player_necromancer') {
      projKind = 'shadow_bolt';
      projSplashRadius = 0;
    } else if (unit.behavior === 'druid_root') {
      projKind = 'druid_thorn';
      projSplashRadius = unit.splashRadius + Math.max(0, unit.level - 1) * 7;
    } else if (unit.behavior === 'holy_cleric') {
      projKind = 'holy_bolt';
      projSplashRadius = 0;
    } else if (isMagic) {
      projKind = isPlayerSide ? 'arcane_orb' : 'enemy_hex';
    } else if (!isPlayerSide) {
      projKind = unit.enemyDefId === 'bone_archer' ? 'enemy_bone' : 'enemy_bolt';
    } else if (unit.defId === 'crossbowman' || unit.defId === 'albion_crossbow') {
      projKind = 'crossbow_bolt';
    } else if (unit.defId === 'whispering_bow') {
      projKind = 'whispering_arrow';
    } else if (unit.defId === 'frost_archer') {
      projKind = 'frost_arrow';
    } else if (unit.defId === 'longbowman') {
      projKind = 'piercing_arrow';
    }

    const isFrostArcher = isPlayerSide && unit.defId === 'frost_archer';
    const isAbsoluteZeroShot = isFrostArcher && unit.frostArcherBasicHitCount >= 5;
    if (isAbsoluteZeroShot) {
      unit.frostArcherBasicHitCount = 0;
      unit.specialAttackChargeCount = 0;
      unit.abilityAnimKind = 'absolute_zero';
      unit.abilityAnimDuration = Math.max(0.28, unit.attackCycleDuration);
      unit.abilityAnimTimer = Math.max(0.28, unit.attackTimer > 0 ? unit.attackTimer : 0.28);
    } else if (isPlayerSide && !unit.abilityAnimKind) {
      if (unit.behavior === 'fire_mage') {
        unit.abilityAnimKind = 'fire_burst';
        unit.abilityAnimDuration = 0.34;
        unit.abilityAnimTimer = 0.34;
      } else if (unit.behavior === 'storm_mage') {
        unit.abilityAnimKind = 'chain_lightning';
        unit.abilityAnimDuration = 0.34;
        unit.abilityAnimTimer = 0.34;
      } else if (unit.behavior === 'druid_root') {
        unit.abilityAnimKind = 'root_eruption';
        unit.abilityAnimDuration = 0.36;
        unit.abilityAnimTimer = 0.36;
      } else if (unit.behavior === 'frost_mage') {
        unit.abilityAnimKind = 'frost_burst';
        unit.abilityAnimDuration = 0.34;
        unit.abilityAnimTimer = 0.34;
      } else if (unit.behavior === 'player_necromancer') {
        unit.abilityAnimKind = 'shadow_summon';
        unit.abilityAnimDuration = 0.34;
        unit.abilityAnimTimer = 0.34;
      }
    }

    const isGuaranteedCritProj =
      isAbsoluteZeroShot ||
      projKind === 'fireball' ||
      projKind === 'lightning_bolt';
    const finalShotDamage = isGuaranteedCritProj
      ? shotDamage * getGuaranteedCritMultiplier(unit)
      : shotDamage;

    const flatBolt = unit.defId === 'albion_crossbow' || unit.defId === 'longbowman';
    state.projectiles.push({
      id: state.nextUid++,
      kind: projKind,
      faction: unit.faction,
      attackerUid: unit.uid,
      attackerLevel: unit.level,
      x: startX,
      y: startY,
      startX,
      startY,
      targetX: destX,
      targetY: destY,
      targetAltY: destAltY,
      targetUid: hitFortressPriority || !targetUnit ? null : targetUnit.uid,
      targetTurretUid: hitFortressPriority || targetUnit ? null : targetTurret?.uid ?? null,
      targetIsFortress: hitFortressPriority || (!targetUnit && !targetTurret && canHitFortress),
      progress: 0,
      duration,
      arcHeight: isSiege
        ? Math.min(115, dist * 0.32)
        : flatBolt
          ? 0
          : isAbsoluteZeroShot
            ? Math.min(34, dist * 0.1)
            : projKind === 'lightning_bolt'
              ? 12
              : projKind === 'holy_bolt'
                ? Math.min(16, dist * 0.06)
                : isMagic || isStorm
                  ? 26
                  : Math.min(48, dist * 0.14),
      damage: finalShotDamage,
      splashRadius: projSplashRadius,
      knockbackForce: unit.knockbackForce,
      sourceCounters: unit.counters,
      attackType: unit.attackType,
      isMagic,
      isCritHit: isGuaranteedCritProj || undefined,
      armorPenetration: unit.armorPenetration || undefined,
      aoeDamageBonus: unit.aoeDamageBonus || undefined,
      structureDamageBonus: totalStructureDamageBonus || undefined,
      buildingDamageMultiplier:
        isPlayerSide && unit.defId === 'fire_siege'
          ? TROOP_ABILITY_CONFIG.FIRE_SIEGE_FLAMEBREAKER.buildingDamageMultiplier
          : undefined,
      appliesWeakenDuration: isHex ? unit.weakenDuration : undefined,
      synergyVsRangedPct: synVsRanged,
      synergyVsSupportPct: synVsSupport,
      synergyVsLargeEliteBossPct: synVsLargeEliteBoss,
      synergyCombinedArmsPct: synCombinedArms,
      isCoordinatedVolley: consumeCoordinatedVolley || undefined,
      countsForCrossbowRapidVolley: isPlayerSide && unit.defId === 'crossbowman',
      countsForFrostArcherAbsoluteZero: isFrostArcher && !isAbsoluteZeroShot,
      isAbsoluteZero: isAbsoluteZeroShot || undefined,
      countsForAlbionPiercingBolt: isPlayerSide && unit.defId === 'albion_crossbow',
      countsForWhisperingVolley: isPlayerSide && unit.defId === 'whispering_bow',
      countsForHolyClericDivineLight: false,
    });

    const castSound: SoundEvent = isSiege
      ? 'siege_launch'
      : unit.behavior === 'frost_mage' || isAbsoluteZeroShot
        ? 'frost_cast'
        : isMagic
          ? 'mage_cast'
          : 'arrow_shot';
    events?.onSound?.(castSound);
  }
  return true;
}

function updateProjectiles(state: GameState, dt: number, events?: EngineEvents) {
  const remaining: ProjectileEntity[] = [];
  const livingByUid = new Map<number, UnitEntity>();
  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.animState !== 'dying') {
      livingByUid.set(u.uid, u);
    }
  }

  for (const proj of state.projectiles) {
    // Crossbow Specialist Explosive Energy Bomb: straight-line non-piercing projectile that detonates immediately on FIRST valid enemy impact
    if (proj.isEnergyBomb) {
      const prevX = proj.lastX ?? proj.x;
      proj.progress = Math.min(1, proj.progress + dt / proj.duration);
      const nextX = proj.startX + (proj.targetX - proj.startX) * proj.progress;
      const nextY = proj.startY + (proj.targetY - proj.startY) * proj.progress;
      proj.x = nextX;
      proj.y = nextY;
      proj.lastX = nextX;

      const dir = proj.faction === 'player' ? 1 : -1;
      const projDir = proj.targetX === proj.startX ? dir : proj.targetX > proj.startX ? 1 : -1;
      const hostileFaction: Faction = proj.faction === 'player' ? 'enemy' : 'player';
      const targetFortress = proj.faction === 'player' ? state.enemyFortress : state.playerFortress;
      const fortressEdge = getFortressFrontEdge(targetFortress);
      const segMinX = Math.min(prevX, nextX);
      const segMaxX = Math.max(prevX, nextX);
      const bombAltY =
        (proj.startAltY ?? 0) + ((proj.targetAltY ?? 0) - (proj.startAltY ?? 0)) * proj.progress;

      let firstHitEnemy: UnitEntity | null = null;
      let firstHitDist = Infinity;
      for (let i = 0; i < state.units.length; i++) {
        const u = state.units[i];
        if (u.faction !== hostileFaction || u.animState === 'dying' || u.hp <= 0) continue;
        const pad = u.radius + 10;
        if (segMaxX < u.x - pad || segMinX > u.x + pad) continue;
        if (Math.abs(bombAltY - u.yOffset) > 44) continue;
        const d = (u.x - prevX) * projDir;
        if (d < firstHitDist) {
          firstHitDist = d;
          firstHitEnemy = u;
        }
      }

      let hitFort = false;
      if (!firstHitEnemy && !targetFortress.isDestroyed) {
        if (fortressEdge >= segMinX - 8 && fortressEdge <= segMaxX + 8) {
          hitFort = true;
        }
      }

      if (firstHitEnemy || hitFort || proj.progress >= 1) {
        const impactX = firstHitEnemy ? firstHitEnemy.x : hitFort ? fortressEdge : proj.x;
        const impactY = firstHitEnemy ? firstHitEnemy.laneY + firstHitEnemy.yOffset : proj.y;
        const impactAltY = firstHitEnemy ? firstHitEnemy.yOffset : 0;
        const blastRadius = proj.bombSplashRadius ?? proj.splashRadius ?? 100;
        const altTolerance = Math.min(60, Math.max(40, blastRadius * 0.6));
        const bombHitUids = new Set<number>();

        const targets: UnitEntity[] = [];
        for (let i = 0; i < state.units.length; i++) {
          const foe = state.units[i];
          if (foe.faction !== hostileFaction || foe.animState === 'dying' || foe.hp <= 0) continue;
          if (bombHitUids.has(foe.uid)) continue;
          if (foe.uid !== firstHitEnemy?.uid && Math.abs(foe.yOffset - impactAltY) > altTolerance) {
            continue;
          }
          if (Math.abs(foe.x - impactX) <= blastRadius + foe.radius) {
            bombHitUids.add(foe.uid);
            targets.push(foe);
          }
        }
        targets.sort((a, b) => Math.abs(a.x - impactX) - Math.abs(b.x - impactX));

        for (let i = 0; i < targets.length; i++) {
          const foe = targets[i];
          const isHeavyTarget =
            foe.armorType === 'heavy' ||
            foe.armorType === 'fortified' ||
            foe.tags.includes('heavy_armor');
          const heavyBonusMult =
            proj.bonusVsHeavyArmorMult && isHeavyTarget
              ? foe.isBoss
                ? Math.min(proj.bonusVsHeavyArmorMult, 1.25)
                : proj.bonusVsHeavyArmorMult
              : 1;
          const distRatio = Math.abs(foe.x - impactX) / (blastRadius + foe.radius);
          const falloff = 1 - Math.min(0.28, distRatio * 0.28);
          const kbDir = foe.x === impactX ? projDir : foe.x > impactX ? 1 : -1;
          applyDamageToUnit(state, foe, proj.damage * heavyBonusMult * falloff, kbDir, proj.knockbackForce, {
            attackType: proj.attackType ?? 'piercing',
            isMagic: false,
            isAoE: i > 0,
            aoeHitIndex: i,
            isCritHit: true,
            armorPenetration: proj.armorPenetration,
            aoeDamageBonus: proj.aoeDamageBonus,
            structureDamageBonus: proj.structureDamageBonus,
            sourceCounters: proj.sourceCounters,
            attackerUid: proj.attackerUid,
            impactX,
            impactY,
            synergyVsRangedPct: proj.synergyVsRangedPct,
            synergyVsSupportPct: proj.synergyVsSupportPct,
            synergyVsLargeEliteBossPct: proj.synergyVsLargeEliteBossPct,
            synergyCombinedArmsPct: proj.synergyCombinedArmsPct,
            events,
          });
          state.effects.push({
            id: state.nextUid++,
            kind: 'hit_spark',
            x: foe.x,
            y: foe.laneY + foe.yOffset - 18,
            radius: 22,
            color: '#fde047',
            age: 0,
            duration: 0.24,
          });
        }

        if (
          !targetFortress.isDestroyed &&
          (hitFort || Math.abs(fortressEdge - impactX) <= blastRadius + 24)
        ) {
          applyDamageToFortress(
            state,
            targetFortress,
            proj.damage * 0.9,
            proj.sourceCounters,
            events,
            proj.attackerUid,
            proj.structureDamageBonus,
            proj.attackType ?? 'piercing'
          );
        }

        state.effects.push({
          id: state.nextUid++,
          kind: 'energy_bomb_blast',
          x: impactX,
          y: impactY,
          radius: blastRadius,
          color: '#38bdf8',
          age: 0,
          duration: 0.52,
        });
        state.cameraShake = Math.max(state.cameraShake, 6.4);
        events?.onSound?.('siege_boom');
        events?.onSound?.('crit_hit');
        continue;
      }

      remaining.push(proj);
      continue;
    }

    if (proj.piercing) {
      const prevX = proj.lastX ?? proj.x;
      proj.progress = Math.min(1, proj.progress + dt / proj.duration);
      const nextX = proj.startX + (proj.targetX - proj.startX) * proj.progress;
      const nextY = proj.startY + (proj.targetY - proj.startY) * proj.progress;
      proj.x = nextX;
      proj.y = nextY;
      proj.lastX = nextX;

      const dir = proj.faction === 'player' ? 1 : -1;
      const projDir = proj.targetX === proj.startX ? dir : proj.targetX > proj.startX ? 1 : -1;
      const hostileFaction: Faction = proj.faction === 'player' ? 'enemy' : 'player';
      const targetFortress = proj.faction === 'player' ? state.enemyFortress : state.playerFortress;
      const fortressEdge = getFortressFrontEdge(targetFortress);

      if (!proj.hitUids) proj.hitUids = [];
      const hitSet = new Set(proj.hitUids);

      const segMinX = Math.min(prevX, nextX);
      const segMaxX = Math.max(prevX, nextX);

      type PierceHitEvent =
        | { kind: 'unit'; travelDist: number; unit: UnitEntity }
        | { kind: 'fortress'; travelDist: number };

      const hitEvents: PierceHitEvent[] = [];

      for (let i = 0; i < state.units.length; i++) {
        const u = state.units[i];
        if (u.faction !== hostileFaction || u.animState === 'dying' || u.hp <= 0) continue;
        if (hitSet.has(u.uid)) continue;

        const pad = u.radius + 7;
        if (segMaxX < u.x - pad || segMinX > u.x + pad) continue;

        // Vertical altitude check along the arrow ray: separates flying units (yOffset=-66) from grounded units across both movement lanes
        const arrowAltY =
          (proj.startAltY ?? 0) + ((proj.targetAltY ?? 0) - (proj.startAltY ?? 0)) * proj.progress;
        if (Math.abs(arrowAltY - u.yOffset) > 38) continue;

        const travelDist = (u.x - prevX) * projDir;
        hitEvents.push({ kind: 'unit', travelDist, unit: u });
      }

      if (!targetFortress.isDestroyed && !proj.pierceHitFortress) {
        const fortMin = Math.min(prevX, nextX) - 6;
        const fortMax = Math.max(prevX, nextX) + 6;
        if (fortressEdge >= fortMin && fortressEdge <= fortMax) {
          hitEvents.push({
            kind: 'fortress',
            travelDist: (fortressEdge - prevX) * projDir,
          });
        }
      }

      hitEvents.sort((a, b) => a.travelDist - b.travelDist);

      const PIERCE_FALLOFF = proj.customPierceFalloff ?? [1.0, 0.72, 0.52, 0.38, 0.28];
      let blocked = false;
      for (const ev of hitEvents) {
        if (ev.kind === 'fortress') {
          proj.pierceHitFortress = true;
          const fortMult = proj.hitUids.length === 0 ? 1 : 0.65;
          applyDamageToFortress(
            state,
            targetFortress,
            proj.damage * fortMult,
            proj.sourceCounters,
            events,
            proj.attackerUid,
            proj.structureDamageBonus,
            proj.attackType ?? 'piercing'
          );
          state.effects.push({
            id: state.nextUid++,
            kind: 'hit_spark',
            x: fortressEdge,
            y: -30,
            radius: 16,
            color: '#fde047',
            age: 0,
            duration: 0.2,
          });
          blocked = true;
          break;
        }

        const hitUnit = ev.unit;
        if (hitSet.has(hitUnit.uid)) continue;
        const pierceIndex = proj.hitUids.length;
        const pierceFalloff = PIERCE_FALLOFF[Math.min(pierceIndex, PIERCE_FALLOFF.length - 1)];
        const isHeavyTarget =
          hitUnit.armorType === 'heavy' ||
          hitUnit.armorType === 'fortified' ||
          hitUnit.tags.includes('heavy_armor');
        const heavyBonusMult =
          proj.bonusVsHeavyArmorMult && isHeavyTarget
            ? hitUnit.isBoss
              ? Math.min(proj.bonusVsHeavyArmorMult, 1.25)
              : proj.bonusVsHeavyArmorMult
            : 1;
        hitSet.add(hitUnit.uid);
        proj.hitUids.push(hitUnit.uid);

        applyDamageToUnit(state, hitUnit, proj.damage * pierceFalloff * heavyBonusMult, projDir, proj.knockbackForce, {
          attackType: proj.attackType ?? 'piercing',
          isMagic: false,
          isAoE: pierceIndex > 0,
          aoeHitIndex: pierceIndex,
          isCritHit: heavyBonusMult > 1,
          armorPenetration: proj.armorPenetration,
          aoeDamageBonus: proj.aoeDamageBonus,
          structureDamageBonus: proj.structureDamageBonus,
          sourceCounters: proj.sourceCounters,
          attackerUid: proj.attackerUid,
          impactX: proj.x,
          impactY: proj.y,
          synergyVsRangedPct: proj.synergyVsRangedPct,
          synergyVsSupportPct: proj.synergyVsSupportPct,
          synergyVsLargeEliteBossPct: proj.synergyVsLargeEliteBossPct,
          synergyCombinedArmsPct: proj.synergyCombinedArmsPct,
          events,
        });
        events?.onSound?.('arrow_hit');
        state.effects.push({
          id: state.nextUid++,
          kind: 'hit_spark',
          x: hitUnit.x,
          y: hitUnit.laneY + hitUnit.yOffset - 20,
          radius: proj.kind === 'albion_pierce_bolt' ? 20 : 13,
          color: proj.kind === 'albion_pierce_bolt' ? '#38bdf8' : '#bae6fd',
          age: 0,
          duration: proj.kind === 'albion_pierce_bolt' ? 0.22 : 0.16,
        });

        const maxPierceCount = proj.kind === 'albion_pierce_bolt' ? 8 : 5;
        // Walls, towers, nests, or reaching max pierced targets stops the shot
        if (hitUnit.isStructure || hitUnit.isNest || proj.hitUids.length >= maxPierceCount) {
          blocked = true;
          break;
        }
      }

      if (!blocked && proj.progress < 1) {
        remaining.push(proj);
      }
      continue;
    }

    if (proj.targetUid !== null) {
      const tracked = livingByUid.get(proj.targetUid);
      if (tracked && tracked.animState !== 'dying' && tracked.hp > 0) {
        proj.targetX = tracked.x;
        proj.targetY = tracked.laneY + tracked.yOffset - 20;
        proj.targetAltY = tracked.yOffset;
      }
    } else if (proj.targetTurretUid) {
      const trackedTurret = state.playerTurrets.find(
        (t) => t.uid === proj.targetTurretUid && !t.isDestroyed && t.hp > 0
      );
      if (trackedTurret) {
        proj.targetX = trackedTurret.x;
        proj.targetY = trackedTurret.laneY - 38;
        proj.targetAltY = 0;
      }
    }

    proj.progress += dt / proj.duration;

    if (proj.progress >= 1) {
      const dir = proj.faction === 'player' ? 1 : -1;
      const projDir = proj.targetX === proj.startX ? dir : proj.targetX > proj.startX ? 1 : -1;
      const hostileFaction: Faction = proj.faction === 'player' ? 'enemy' : 'player';
      const targetFortress = proj.faction === 'player' ? state.enemyFortress : state.playerFortress;
      const fortressEdge = getFortressFrontEdge(targetFortress);
      const isFireSiegeBolt = proj.kind === 'fire_siege_bolt';
      const isSiege =
        proj.kind === 'siege_boulder' || isFireSiegeBolt || proj.kind === 'enemy_mortar';
      const impactAltY = proj.targetIsFortress ? 0 : (proj.targetAltY ?? (proj.targetY < -42 ? -66 : 0));

      if (proj.spawnsPoisonPool) {
        state.hazards.push({
          id: state.nextUid++,
          x: proj.targetX,
          y: Math.max(
            BATTLE_ROAD_CONFIG.WALK_MIN_Y + 4,
            Math.min(BATTLE_ROAD_CONFIG.WALK_MAX_Y - 4, proj.targetY + 8)
          ),
          radius: 62,
          dps: 11,
          age: 0,
          duration: 2.8,
          tickAccum: 0.25,
        });
      }

      if (proj.splashRadius > 0) {
        const altTolerance = Math.min(54, Math.max(30, proj.splashRadius * 0.65));
        const splashTargets: UnitEntity[] = [];
        for (let i = 0; i < state.units.length; i++) {
          const foe = state.units[i];
          if (foe.faction !== hostileFaction || foe.animState === 'dying' || foe.hp <= 0) continue;
          if (foe.uid !== proj.targetUid && Math.abs(foe.yOffset - impactAltY) > altTolerance) {
            continue;
          }
          if (Math.abs(foe.x - proj.targetX) <= proj.splashRadius + foe.radius) {
            splashTargets.push(foe);
          }
        }
        splashTargets.sort((a, b) => {
          if (proj.targetUid !== null) {
            if (a.uid === proj.targetUid) return -1;
            if (b.uid === proj.targetUid) return 1;
          }
          return Math.abs(a.x - proj.targetX) - Math.abs(b.x - proj.targetX);
        });
        const lvl = Math.max(1, proj.attackerLevel ?? 1);
        const splashHitUids = new Set<number>();
        for (let sIdx = 0; sIdx < splashTargets.length; sIdx++) {
          const foe = splashTargets[sIdx];
          if (splashHitUids.has(foe.uid)) continue;
          splashHitUids.add(foe.uid);
          const distRatio = Math.abs(foe.x - proj.targetX) / (proj.splashRadius + foe.radius);
          const falloff = 1 - distRatio * 0.25;
          const turretHeavyMult = resolveTurretHeavyBonus(proj, foe);
          const splashHitRes = applyDamageToUnit(
            state,
            foe,
            proj.damage * falloff * turretHeavyMult,
            projDir,
            proj.knockbackForce,
            {
              attackType: proj.attackType,
              isAoE: sIdx > 0,
              aoeHitIndex: sIdx,
              isSynergyBonusAttack: proj.isSynergyBonus,
              isMagic: proj.isMagic,
              isCritHit: proj.isCritHit,
              armorPenetration: proj.armorPenetration,
              aoeDamageBonus: proj.aoeDamageBonus,
              structureDamageBonus: proj.structureDamageBonus,
              buildingDamageMultiplier: proj.buildingDamageMultiplier,
              sourceCounters: proj.sourceCounters,
              attackerUid: proj.attackerUid,
              synergyVsRangedPct: proj.synergyVsRangedPct,
              synergyVsSupportPct: proj.synergyVsSupportPct,
              synergyVsLargeEliteBossPct: proj.synergyVsLargeEliteBossPct,
              synergyCombinedArmsPct: proj.synergyCombinedArmsPct,
              events,
            }
          );
          if (proj.isTurretArrow) {
            applyTurretArrowHitEffects(state, proj, foe, splashHitRes.evaded, events);
          }
          if (proj.appliesWeakenDuration) {
            foe.weakenTimer = Math.max(foe.weakenTimer, proj.appliesWeakenDuration);
          }
          if (proj.kind === 'fireball' && foe.animState !== 'dying' && foe.hp > 0) {
            const scaledBurnDps = Math.round(6 + (lvl - 1) * 0.75);
            if (foe.burnTimer <= 0) {
              foe.burnTickAccum = 0;
            }
            foe.burnTimer = 4.0;
            foe.burnDps = Math.max(foe.burnDps, scaledBurnDps);
            foe.burnTicksRemaining = 4;
            foe.burnSourceUid = proj.attackerUid ?? foe.burnSourceUid;
          } else if (proj.kind === 'druid_thorn' && foe.animState !== 'dying' && foe.hp > 0) {
            const rootDur = Math.min(1.8, 1.4 + (lvl - 1) * 0.1) * (foe.isBoss ? 0.35 : 1);
            foe.rootTimer = Math.max(foe.rootTimer, rootDur);
          } else if (proj.kind === 'frost_bolt' && foe.animState !== 'dying' && foe.hp > 0) {
            const slowPct = Math.min(0.4, 0.24 + (lvl - 1) * 0.04);
            foe.chillTimer = Math.max(foe.chillTimer, 3.0 + (lvl - 1) * 0.25);
            foe.chillSlowPct = Math.max(foe.chillSlowPct, slowPct);
            if (lvl >= 2) {
              const baseFreeze = lvl === 2 ? 0.45 : lvl === 3 ? 0.65 : lvl === 4 ? 0.85 : 1.0;
              foe.freezeTimer = Math.max(
                foe.freezeTimer,
                foe.isBoss ? Math.min(0.4, baseFreeze * 0.4) : baseFreeze
              );
            }
          }
        }
        if (proj.faction === 'enemy') {
          for (const turret of state.playerTurrets) {
            if (turret.isDestroyed || turret.hp <= 0) continue;
            if (Math.abs(turret.x - proj.targetX) <= proj.splashRadius + turret.radius) {
              const distRatio = Math.abs(turret.x - proj.targetX) / (proj.splashRadius + turret.radius);
              const falloff = 1 - distRatio * 0.25;
              applyDamageToPlayerTurret(state, turret, proj.damage * falloff, {
                attackType: proj.attackType,
                isMagic: proj.isMagic,
                sourceCounters: proj.sourceCounters,
                structureDamageBonus: proj.structureDamageBonus,
                events,
              });
            }
          }
        }
        if (
          !targetFortress.isDestroyed &&
          (proj.targetIsFortress || Math.abs(fortressEdge - proj.targetX) <= proj.splashRadius + 28)
        ) {
          applyDamageToFortress(
            state,
            targetFortress,
            proj.damage * (isSiege ? 1 : 0.85),
            proj.sourceCounters,
            events,
            proj.attackerUid,
            proj.structureDamageBonus,
            proj.attackType ?? (proj.isMagic ? 'magic' : 'normal'),
            proj.buildingDamageMultiplier
          );
        }

        if (proj.isTurretBarrage) {
          events?.onSound?.('arrow_hit');
        }
        const fxKind = isFireSiegeBolt
          ? 'fire_siege_blast'
          : isSiege
            ? 'siege_crater'
            : proj.kind === 'fireball' || (proj.isTurretBarrage && proj.turretElement === 'flame')
              ? 'burn_burst'
              : proj.kind === 'druid_thorn'
                ? 'root_eruption'
                : proj.kind === 'frost_bolt' || (proj.isTurretBarrage && proj.turretElement === 'frost')
                  ? 'frost_shatter'
                  : 'aoe_ring';
        state.effects.push({
          id: state.nextUid++,
          kind: fxKind,
          x: proj.targetX,
          y: proj.targetY + 12,
          radius: proj.splashRadius,
          color: isSiege
            ? '#f97316'
            : proj.isTurretBarrage && proj.turretElement === 'flame'
              ? '#f97316'
              : proj.isTurretBarrage && proj.turretElement === 'frost'
                ? '#7dd3fc'
                : proj.kind === 'fireball'
                  ? '#fb7185'
                  : proj.kind === 'druid_thorn'
                    ? '#4ade80'
                    : proj.kind === 'frost_bolt'
                      ? '#7dd3fc'
                      : proj.kind === 'enemy_venom'
                        ? '#84cc16'
                        : proj.kind === 'enemy_soulbolt'
                          ? '#2dd4bf'
                          : proj.kind === 'enemy_lightning'
                            ? '#38bdf8'
                            : proj.faction === 'player'
                              ? '#fbbf24'
                              : '#c084fc',
          age: 0,
          duration: isSiege ? 0.45 : proj.kind === 'fireball' ? 0.5 : proj.isTurretBarrage ? 0.32 : 0.4,
        });
        if (proj.kind === 'fireball') {
          state.cameraShake = Math.max(state.cameraShake, 3.2);
        }
        events?.onSound?.(
          isSiege
            ? 'siege_boom'
            : proj.kind === 'fireball'
              ? 'fire_boom'
              : proj.kind === 'druid_thorn'
                ? 'druid_root'
                : proj.kind === 'frost_bolt'
                  ? 'frost_hit'
                  : 'mage_boom'
        );
      } else {
        const trackedTarget =
          proj.targetUid !== null ? livingByUid.get(proj.targetUid) ?? null : null;
        let hitTarget =
          trackedTarget && trackedTarget.animState !== 'dying' && trackedTarget.hp > 0
            ? trackedTarget
            : null;
        let hitTurret =
          !hitTarget && proj.faction === 'enemy' && proj.targetTurretUid
            ? state.playerTurrets.find(
                (t) => t.uid === proj.targetTurretUid && !t.isDestroyed && t.hp > 0
              ) ?? null
            : null;

        if (!hitTarget && !hitTurret && !proj.targetIsFortress) {
          const attacker =
            proj.attackerUid !== undefined ? livingByUid.get(proj.attackerUid) : undefined;
          let bestFallbackDist = Infinity;
          for (let i = 0; i < state.units.length; i++) {
            const u = state.units[i];
            if (u.faction !== hostileFaction || u.animState === 'dying' || u.hp <= 0) continue;
            if (Math.abs(u.yOffset - impactAltY) > 38) continue;
            if (attacker && !canUnitHitTarget(attacker, u)) continue;
            const dx = Math.abs(u.x - proj.targetX);
            if (dx <= u.radius + 18 && dx < bestFallbackDist) {
              bestFallbackDist = dx;
              hitTarget = u;
            }
          }
          if (!hitTarget && proj.faction === 'enemy') {
            for (const turret of state.playerTurrets) {
              if (turret.isDestroyed || turret.hp <= 0) continue;
              const dx = Math.abs(turret.x - proj.targetX);
              if (dx <= turret.radius + 18 && dx < bestFallbackDist) {
                bestFallbackDist = dx;
                hitTurret = turret;
              }
            }
          }
        }

        const lvl = Math.max(1, proj.attackerLevel ?? 1);

        if (hitTarget) {
          const targetAliveBeforeHit = hitTarget.hp > 0 && hitTarget.animState !== 'dying';
          const turretHeavyMult = resolveTurretHeavyBonus(proj, hitTarget);
          const hitRes = applyDamageToUnit(
            state,
            hitTarget,
            proj.damage * turretHeavyMult,
            projDir,
            proj.knockbackForce,
            {
              attackType: proj.attackType,
              isMagic: proj.isMagic,
              isCritHit: proj.isCritHit,
              isSynergyBonusAttack: proj.isSynergyBonus,
              armorPenetration: proj.armorPenetration,
              aoeDamageBonus: proj.aoeDamageBonus,
              structureDamageBonus: proj.structureDamageBonus,
              buildingDamageMultiplier: proj.buildingDamageMultiplier,
              sourceCounters: proj.sourceCounters,
              attackerUid: proj.attackerUid,
              impactX: proj.x,
              impactY: proj.y,
              synergyVsRangedPct: proj.synergyVsRangedPct,
              synergyVsSupportPct: proj.synergyVsSupportPct,
              synergyVsLargeEliteBossPct: proj.synergyVsLargeEliteBossPct,
              synergyCombinedArmsPct: proj.synergyCombinedArmsPct,
              events,
            }
          );
          if (
            proj.countsForCrossbowRapidVolley &&
            targetAliveBeforeHit &&
            !hitRes.evaded &&
            proj.attackerUid !== undefined
          ) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (
              shooter &&
              shooter.faction === 'player' &&
              shooter.defId === 'crossbowman' &&
              shooter.hp > 0 &&
              shooter.animState !== 'dying' &&
              shooter.activeAbilityKind !== 'rapid_volley' &&
              shooter.crossbowBasicHitCount < 5
            ) {
              shooter.crossbowBasicHitCount += 1;
              shooter.specialAttackChargeCount = shooter.crossbowBasicHitCount;
            }
          }
          if (
            proj.countsForFrostArcherAbsoluteZero &&
            targetAliveBeforeHit &&
            !hitRes.evaded &&
            proj.attackerUid !== undefined
          ) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (
              shooter &&
              shooter.faction === 'player' &&
              shooter.defId === 'frost_archer' &&
              shooter.hp > 0 &&
              shooter.animState !== 'dying' &&
              shooter.frostArcherBasicHitCount < 5
            ) {
              shooter.frostArcherBasicHitCount += 1;
              shooter.specialAttackChargeCount = shooter.frostArcherBasicHitCount;
            }
          }
          if (targetAliveBeforeHit && !hitRes.evaded && proj.attackerUid !== undefined) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (shooter && shooter.faction === 'player' && shooter.hp > 0 && shooter.animState !== 'dying') {
              if (
                proj.countsForAlbionPiercingBolt &&
                shooter.defId === 'albion_crossbow' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              } else if (
                proj.countsForWhisperingVolley &&
                shooter.defId === 'whispering_bow' &&
                shooter.activeAbilityKind !== 'super_arrow_volley' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              } else if (
                proj.countsForHolyClericDivineLight &&
                shooter.defId === 'holy_staff' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              }
            }
          }
          if (proj.appliesWeakenDuration) {
            hitTarget.weakenTimer = Math.max(hitTarget.weakenTimer, proj.appliesWeakenDuration);
          }

          if (proj.kind === 'frost_bolt') {
            if (hitTarget.animState !== 'dying' && hitTarget.hp > 0) {
              const slowPct = Math.min(0.4, 0.24 + (lvl - 1) * 0.04);
              hitTarget.chillTimer = Math.max(hitTarget.chillTimer, 3.0 + (lvl - 1) * 0.25);
              hitTarget.chillSlowPct = Math.max(hitTarget.chillSlowPct, slowPct);
              if (lvl >= 2) {
                const baseFreeze = lvl === 2 ? 0.45 : lvl === 3 ? 0.65 : lvl === 4 ? 0.85 : 1.0;
                hitTarget.freezeTimer = Math.max(
                  hitTarget.freezeTimer,
                  hitTarget.isBoss ? Math.min(0.4, baseFreeze * 0.4) : baseFreeze
                );
              }
            }
            events?.onSound?.('frost_hit');
            state.effects.push({
              id: state.nextUid++,
              kind: 'frost_shatter',
              x: hitTarget.x,
              y: hitTarget.laneY + hitTarget.yOffset - 18,
              radius: lvl >= 2 ? 26 : 18,
              color: '#7dd3fc',
              age: 0,
              duration: 0.34,
            });
          } else if (proj.kind === 'lightning_bolt') {
            const extraJumps = Math.min(5, lvl + 1); // Lv1 -> 2 jumps (3 total), Lv4–5 -> 5 jumps (6 total cap)
            const chainHitUids = new Set<number>([hitTarget.uid]);
            let prevX = hitTarget.x;
            let prevY = hitTarget.laneY + hitTarget.yOffset - 20;
            const attackerUnit =
              proj.attackerUid !== undefined ? livingByUid.get(proj.attackerUid) : undefined;

            for (let hop = 1; hop <= extraJumps; hop++) {
              let nextTarget: UnitEntity | null = null;
              let bestDist = Infinity;
              for (const candidate of state.units) {
                if (
                  candidate.faction !== hostileFaction ||
                  candidate.animState === 'dying' ||
                  candidate.hp <= 0 ||
                  chainHitUids.has(candidate.uid)
                ) {
                  continue;
                }
                if (attackerUnit && !canUnitHitTarget(attackerUnit, candidate)) continue;
                const cDist = Math.abs(candidate.x - prevX);
                if (cDist <= 195 && cDist < bestDist) {
                  bestDist = cDist;
                  nextTarget = candidate;
                }
              }
              if (!nextTarget) break;
              chainHitUids.add(nextTarget.uid);
              const hopFalloff = Math.max(0.45, 0.85 - (hop - 1) * 0.1);
              const hopX = nextTarget.x;
              const hopY = nextTarget.laneY + nextTarget.yOffset - 20;

              applyDamageToUnit(
                state,
                nextTarget,
                proj.damage * hopFalloff,
                hopX >= prevX ? 1 : -1,
                proj.knockbackForce * 0.5,
                {
                  attackType: proj.attackType,
                  isAoE: true,
                  aoeHitIndex: hop,
                  isMagic: true,
                  isCritHit: true,
                  armorPenetration: proj.armorPenetration,
                  sourceCounters: proj.sourceCounters,
                  attackerUid: proj.attackerUid,
                  synergyVsRangedPct: proj.synergyVsRangedPct,
                  synergyVsSupportPct: proj.synergyVsSupportPct,
                  synergyVsLargeEliteBossPct: proj.synergyVsLargeEliteBossPct,
                  synergyCombinedArmsPct: proj.synergyCombinedArmsPct,
                  events,
                }
              );

              state.effects.push({
                id: state.nextUid++,
                kind: 'chain_lightning',
                x: prevX,
                y: prevY,
                targetX: hopX,
                targetY: hopY,
                radius: 26,
                color: '#38bdf8',
                age: 0,
                duration: 0.32,
              });
              state.effects.push({
                id: state.nextUid++,
                kind: 'hit_spark',
                x: hopX,
                y: hopY,
                radius: 20,
                color: '#fde047',
                age: 0,
                duration: 0.24,
              });
              prevX = hopX;
              prevY = hopY;
            }
            events?.onSound?.('lightning_strike');
            state.effects.push({
              id: state.nextUid++,
              kind: 'hit_spark',
              x: hitTarget.x,
              y: hitTarget.laneY + hitTarget.yOffset - 20,
              radius: 22,
              color: '#fde047',
              age: 0,
              duration: 0.26,
            });
          } else if (proj.kind === 'frost_arrow') {
            if (proj.isAbsoluteZero) {
              if (!proj.absoluteZeroApplied) {
                proj.absoluteZeroApplied = true;
                if (hitTarget.animState !== 'dying' && hitTarget.hp > 0 && !hitRes.evaded) {
                  // Freeze replaces normal slow while active; respects existing boss CC duration protection
                  hitTarget.frostSlowTimer = 0;
                  const freezeDur = 1.75 * (hitTarget.isBoss ? 0.32 : 1);
                  hitTarget.freezeTimer = Math.max(hitTarget.freezeTimer, freezeDur);
                  state.effects.push({
                    id: state.nextUid++,
                    kind: 'absolute_zero_freeze',
                    x: hitTarget.x,
                    y: hitTarget.laneY + hitTarget.yOffset - 18,
                    radius: Math.max(30, hitTarget.radius * 1.6),
                    color: '#e0f2fe',
                    age: 0,
                    duration: 0.46,
                  });
                  state.floatingTexts.push({
                    id: state.nextUid++,
                    x: hitTarget.x,
                    y: hitTarget.laneY + hitTarget.yOffset - 46,
                    text: 'FROZEN!',
                    color: '#bae6fd',
                    age: 0,
                    duration: 0.72,
                    isCrit: true,
                  });
                }
                events?.onSound?.('frost_hit');
                state.effects.push({
                  id: state.nextUid++,
                  kind: 'frost_shatter',
                  x: hitTarget.x,
                  y: hitTarget.laneY + hitTarget.yOffset - 18,
                  radius: Math.max(26, hitTarget.radius * 1.3),
                  color: '#7dd3fc',
                  age: 0,
                  duration: 0.36,
                });
              }
            } else {
              if (
                hitTarget.animState !== 'dying' &&
                hitTarget.hp > 0 &&
                !hitRes.evaded &&
                hitTarget.freezeTimer <= 0
              ) {
                // Frost Shot: 55% movement speed reduction for 1.5s, refreshed on each new basic hit
                hitTarget.frostSlowTimer = 1.5;
              }
              events?.onSound?.('arrow_hit');
              state.effects.push({
                id: state.nextUid++,
                kind: 'frost_shatter',
                x: hitTarget.x,
                y: hitTarget.laneY + hitTarget.yOffset - 20,
                radius: 15,
                color: '#bae6fd',
                age: 0,
                duration: 0.24,
              });
            }
          } else {
            if (!proj.isMagic) {
              events?.onSound?.('arrow_hit');
            }
            if (proj.isTurretArrow && (proj.isCritHit || proj.turretElement === 'flame' || proj.turretElement === 'frost' || proj.isHeavyTurretArrow)) {
              applyTurretArrowHitEffects(state, proj, hitTarget, hitRes.evaded, events);
            } else {
              const isSuperArrow = proj.kind === 'whispering_super_arrow';
              const isRapidCritBolt = Boolean(proj.isRapidVolleyBolt);
              state.effects.push({
                id: state.nextUid++,
                kind: 'hit_spark',
                x: hitTarget.x,
                y: hitTarget.laneY + hitTarget.yOffset - 20,
                radius: isSuperArrow ? 24 : isRapidCritBolt ? 20 : 14,
                color: isSuperArrow
                  ? '#34d399'
                  : isRapidCritBolt
                    ? '#fde047'
                    : proj.kind === 'shadow_bolt'
                      ? '#5eead4'
                      : proj.kind === 'fortress_bolt'
                        ? '#fde047'
                        : '#ffffff',
                age: 0,
                duration: isSuperArrow || isRapidCritBolt ? 0.24 : 0.18,
              });
            }
          }
        } else if (hitTurret) {
          applyDamageToPlayerTurret(state, hitTurret, proj.damage, {
            attackType: proj.attackType,
            isMagic: proj.isMagic,
            sourceCounters: proj.sourceCounters,
            structureDamageBonus: proj.structureDamageBonus,
            events,
          });
          state.effects.push({
            id: state.nextUid++,
            kind: 'hit_spark',
            x: hitTurret.x,
            y: hitTurret.laneY - 38,
            radius: 15,
            color: '#fca5a5',
            age: 0,
            duration: 0.18,
          });
        } else if (
          (proj.targetIsFortress || Math.abs(fortressEdge - proj.targetX) < 35) &&
          !targetFortress.isDestroyed
        ) {
          const fortDmg = applyDamageToFortress(
            state,
            targetFortress,
            proj.damage,
            proj.sourceCounters,
            events,
            proj.attackerUid,
            proj.structureDamageBonus,
            proj.attackType ?? (proj.isMagic ? 'magic' : 'normal'),
            proj.buildingDamageMultiplier
          );
          if (proj.countsForCrossbowRapidVolley && fortDmg > 0 && proj.attackerUid !== undefined) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (
              shooter &&
              shooter.faction === 'player' &&
              shooter.defId === 'crossbowman' &&
              shooter.hp > 0 &&
              shooter.animState !== 'dying' &&
              shooter.activeAbilityKind !== 'rapid_volley' &&
              shooter.crossbowBasicHitCount < 5
            ) {
              shooter.crossbowBasicHitCount += 1;
              shooter.specialAttackChargeCount = shooter.crossbowBasicHitCount;
            }
          }
          if (
            proj.countsForFrostArcherAbsoluteZero &&
            fortDmg > 0 &&
            proj.attackerUid !== undefined
          ) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (
              shooter &&
              shooter.faction === 'player' &&
              shooter.defId === 'frost_archer' &&
              shooter.hp > 0 &&
              shooter.animState !== 'dying' &&
              shooter.frostArcherBasicHitCount < 5
            ) {
              shooter.frostArcherBasicHitCount += 1;
              shooter.specialAttackChargeCount = shooter.frostArcherBasicHitCount;
            }
          }
          if (fortDmg > 0 && proj.attackerUid !== undefined) {
            const shooter = livingByUid.get(proj.attackerUid);
            if (shooter && shooter.faction === 'player' && shooter.hp > 0 && shooter.animState !== 'dying') {
              if (
                proj.countsForAlbionPiercingBolt &&
                shooter.defId === 'albion_crossbow' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              } else if (
                proj.countsForWhisperingVolley &&
                shooter.defId === 'whispering_bow' &&
                shooter.activeAbilityKind !== 'super_arrow_volley' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              } else if (
                proj.countsForHolyClericDivineLight &&
                shooter.defId === 'holy_staff' &&
                shooter.specialAttackChargeMax > 0 &&
                shooter.specialAttackChargeCount < shooter.specialAttackChargeMax
              ) {
                shooter.specialAttackChargeCount += 1;
              }
            }
          }
          state.effects.push({
            id: state.nextUid++,
            kind: proj.kind === 'frost_arrow' ? 'frost_shatter' : 'hit_spark',
            x: fortressEdge,
            y: -32,
            radius: proj.isAbsoluteZero ? 26 : 18,
            color:
              proj.kind === 'frost_bolt' || proj.kind === 'frost_arrow'
                ? '#7dd3fc'
                : proj.kind === 'lightning_bolt'
                  ? '#38bdf8'
                  : '#fde047',
            age: 0,
            duration: proj.isAbsoluteZero ? 0.34 : 0.22,
          });
        }
      }
      continue;
    }

    const t = proj.progress;
    proj.x = proj.startX + (proj.targetX - proj.startX) * t;
    const linearY = proj.startY + (proj.targetY - proj.startY) * t;
    const arcOffset = -4 * proj.arcHeight * t * (1 - t);
    proj.y = linearY + arcOffset;

    remaining.push(proj);
  }

  state.projectiles = remaining;
}

function updateEffectsAndMotes(state: GameState, dt: number) {
  let fxWrite = 0;
  for (let i = 0; i < state.effects.length; i++) {
    const fx = state.effects[i];
    fx.age += dt;
    if (fx.age < fx.duration) {
      state.effects[fxWrite++] = fx;
    }
  }
  if (fxWrite > 160) {
    const drop = fxWrite - 160;
    for (let i = 0; i < 160; i++) {
      state.effects[i] = state.effects[i + drop];
    }
    fxWrite = 160;
  }
  state.effects.length = fxWrite;

  let ftWrite = 0;
  for (let i = 0; i < state.floatingTexts.length; i++) {
    const ft = state.floatingTexts[i];
    ft.age += dt;
    if (ft.age < ft.duration) {
      ft.y -= 28 * dt;
      state.floatingTexts[ftWrite++] = ft;
    }
  }
  if (ftWrite > 120) {
    const drop = ftWrite - 120;
    for (let i = 0; i < 120; i++) {
      state.floatingTexts[i] = state.floatingTexts[i + drop];
    }
    ftWrite = 120;
  }
  state.floatingTexts.length = ftWrite;

  state.synergyNotifications = state.synergyNotifications.filter((n) => {
    n.age += dt;
    return n.age < n.duration;
  });

  if (state.cameraShake > 0) {
    state.cameraShake = Math.max(0, state.cameraShake - dt * 22);
  }

  for (const mote of state.ambientMotes) {
    mote.x += mote.vx * dt;
    mote.y += mote.vy * dt;
    mote.phase += dt * 2.2;
    if (mote.x > state.worldWidth + 20) mote.x = -20;
    if (mote.y < 0.05) {
      mote.y = 0.72 + Math.random() * 0.12;
      mote.x = Math.random() * state.worldWidth;
    }
  }
}

function launchSynergyBonusProjectile(
  state: GameState,
  shooter: UnitEntity,
  target: UnitEntity,
  damageScale: number,
  maxDamageCap?: number
) {
  const isMagic = shooter.attackType === 'magic';
  const synDmgBonus = shooter.synergyBonuses?.damageBonusPct ?? 0;
  const synMagicBonus = isMagic ? shooter.synergyBonuses?.magicDamageBonusPct ?? 0 : 0;
  const synOutMult =
    1 + Math.min(SYNERGY_CAPS.MAX_OUTGOING_DAMAGE_BONUS_PCT, synDmgBonus + synMagicBonus);
  const rawBonusDmg = shooter.damage * synOutMult * damageScale;
  const finalDmg =
    maxDamageCap !== undefined ? Math.min(maxDamageCap, rawBonusDmg) : rawBonusDmg;

  const muz = getTroopMuzzleOffset(shooter.defId, shooter.summonSpriteKey);
  const launchDir = target.x === shooter.x ? 1 : target.x > shooter.x ? 1 : -1;
  const startX = shooter.x + launchDir * muz.x;
  const startY = shooter.laneY + shooter.yOffset + muz.y;
  const destX = target.x;
  const destY = target.laneY + target.yOffset - 20;
  const dist = Math.max(20, Math.hypot(destX - startX, destY - startY));
  const speed = Math.max(220, shooter.projectileSpeed || 360);

  state.projectiles.push({
    id: state.nextUid++,
    kind: isMagic ? 'arcane_orb' : 'arrow',
    faction: 'player',
    attackerUid: shooter.uid,
    x: startX,
    y: startY,
    startX,
    startY,
    targetX: destX,
    targetY: destY,
    targetAltY: target.yOffset,
    targetUid: target.uid,
    targetIsFortress: false,
    progress: 0,
    duration: Math.max(0.16, dist / speed),
    arcHeight: isMagic ? 24 : Math.min(44, dist * 0.13),
    damage: Math.max(3, finalDmg),
    splashRadius: shooter.splashRadius,
    knockbackForce: shooter.knockbackForce * 0.5,
    sourceCounters: shooter.counters,
    attackType: shooter.attackType,
    isMagic,
    armorPenetration: shooter.armorPenetration || undefined,
    aoeDamageBonus: shooter.aoeDamageBonus || undefined,
    structureDamageBonus:
      shooter.structureDamageBonus + (shooter.synergyBonuses?.structureDamageBonusPct ?? 0) ||
      undefined,
    synergyVsRangedPct: shooter.synergyBonuses?.damageVsRangedPct || undefined,
    synergyVsSupportPct: shooter.synergyBonuses?.damageVsSupportPct || undefined,
    synergyVsLargeEliteBossPct: shooter.synergyBonuses?.damageVsLargeEliteBossPct || undefined,
    synergyCombinedArmsPct: shooter.synergyBonuses?.combinedArmsDamageBonusPct || undefined,
    isSynergyBonus: true,
  });
}

function updateSynergyPeriodicEffects(state: GameState, dt: number, events?: EngineEvents) {
  const rt = state.synergyRuntime;
  if (rt.rangedVolleyTimer > 0) rt.rangedVolleyTimer = Math.max(0, rt.rangedVolleyTimer - dt);
  if (rt.arcaneBarrageTimer > 0) rt.arcaneBarrageTimer = Math.max(0, rt.arcaneBarrageTimer - dt);
  if (rt.monsterSlayersTimer > 0) rt.monsterSlayersTimer = Math.max(0, rt.monsterSlayersTimer - dt);
  if (rt.ancientCovenantTimer > 0) rt.ancientCovenantTimer = Math.max(0, rt.ancientCovenantTimer - dt);
  if (rt.combinedArmsCooldown > 0) rt.combinedArmsCooldown = Math.max(0, rt.combinedArmsCooldown - dt);

  const playerUnits: UnitEntity[] = [];
  const enemyUnits: UnitEntity[] = [];
  for (let i = 0; i < state.units.length; i++) {
    const u = state.units[i];
    if (u.animState === 'dying' || u.hp <= 0) continue;
    if (u.faction === 'player') {
      if (!u.isTemporarySummon) playerUnits.push(u);
    } else {
      enemyUnits.push(u);
    }
  }

  // Army Utility: Rallying Banner periodic temporary movement & attack speed surge
  const armyMods = rt.armyModifiers;
  const ledger = rt.economyLedger;
  if (
    armyMods.rallyBannerInterval > 0 &&
    armyMods.rallyBannerDuration > 0 &&
    playerUnits.length > 0
  ) {
    ledger.rallyBannerTimer += dt;
    if (ledger.rallyBannerTimer >= armyMods.rallyBannerInterval) {
      ledger.rallyBannerTimer -= armyMods.rallyBannerInterval;
      let leadUnit: UnitEntity = playerUnits[0];
      for (const p of playerUnits) {
        p.synergyRallyBuffTimer = armyMods.rallyBannerDuration;
        p.synergyRallyMoveSpdPct = armyMods.rallyBannerMoveSpeedPct;
        p.synergyRallyAtkSpdPct = armyMods.rallyBannerAttackSpeedPct;
        applyLevelStatsToUnit(p, p.level, false, true);
        if (p.x > leadUnit.x) leadUnit = p;
      }
      state.effects.push({
        id: state.nextUid++,
        kind: 'aoe_ring',
        x: leadUnit.x,
        y: leadUnit.laneY,
        radius: 68,
        color: '#f59e0b',
        age: 0,
        duration: 0.45,
      });
      state.floatingTexts.push({
        id: state.nextUid++,
        x: leadUnit.x,
        y: leadUnit.laneY - 48,
        text: 'RALLY BANNER!',
        color: '#fde047',
        age: 0,
        duration: 0.9,
      });
    }
  }

  // 1. Ranged Tier 3 (6 Ranged Marksmen): Coordinated Volley every 10s
  // Grants +15% damage on the next normal projectile per living Archer/Longbowman/Crossbowman/Frost Archer (no extra shots).
  if (rt.activeTiers.ranged >= 3) {
    if (rt.rangedVolleyTimer <= 0 && playerUnits.length > 0) {
      let leadShooter: UnitEntity | null = null;
      for (let i = 0; i < playerUnits.length; i++) {
        const u = playerUnits[i];
        if (
          u.defId !== 'archer' &&
          u.defId !== 'longbowman' &&
          u.defId !== 'crossbowman' &&
          u.defId !== 'frost_archer' &&
          u.defId !== 'albion_crossbow' &&
          u.defId !== 'whispering_bow'
        ) {
          continue;
        }
        u.coordinatedVolleyReady = true;
        if (!leadShooter || u.x > leadShooter.x) leadShooter = u;
      }
      if (leadShooter) {
        rt.rangedVolleyTimer = SYNERGY_CAPS.RANGED_VOLLEY_COOLDOWN;
        state.floatingTexts.push({
          id: state.nextUid++,
          x: leadShooter.x,
          y: leadShooter.laneY - 46,
          text: 'COORDINATED VOLLEY!',
          color: '#6ee7b7',
          age: 0,
          duration: 0.9,
        });
      }
    }
  } else {
    for (let i = 0; i < state.units.length; i++) {
      if (state.units[i].coordinatedVolleyReady) {
        state.units[i].coordinatedVolleyReady = false;
      }
    }
  }

  if (playerUnits.length === 0 || enemyUnits.length === 0) return;

  // 2. Arcane Barrage Tier 3 (4 Mages + 4 Archers): Coordinated Attack every 18s
  if (rt.activeTiers.arcane_barrage >= 3 && rt.arcaneBarrageTimer <= 0) {
    const participants = playerUnits.filter((u) => u.defId === 'mage' || u.defId === 'archer');
    let bestTarget: UnitEntity | null = null;
    let bestHits = 0;
    let bestDist = Infinity;

    for (const enemy of enemyUnits) {
      let inRangeCount = 0;
      let minDist = Infinity;
      for (const p of participants) {
        if (!canUnitHitTarget(p, enemy)) continue;
        const dist = Math.abs(enemy.x - p.x) - p.radius - enemy.radius;
        if (dist <= p.attackRange + 55) {
          inRangeCount++;
          minDist = Math.min(minDist, dist);
        }
      }
      if (inRangeCount > bestHits || (inRangeCount === bestHits && inRangeCount > 0 && minDist < bestDist)) {
        bestHits = inRangeCount;
        bestTarget = enemy;
        bestDist = minDist;
      }
    }

    if (bestTarget && bestHits > 0) {
      let leadUnit: UnitEntity | null = null;
      for (const p of participants) {
        if (!canUnitHitTarget(p, bestTarget)) continue;
        const dist = Math.abs(bestTarget.x - p.x) - p.radius - bestTarget.radius;
        if (dist <= p.attackRange + 55) {
          launchSynergyBonusProjectile(
            state,
            p,
            bestTarget,
            SYNERGY_CAPS.ARCANE_BARRAGE_DAMAGE_SCALE
          );
          if (!leadUnit || p.x > leadUnit.x) leadUnit = p;
        }
      }
      rt.arcaneBarrageTimer = SYNERGY_CAPS.ARCANE_BARRAGE_COOLDOWN;
      events?.onSound?.('mage_cast');
      if (leadUnit) {
        state.floatingTexts.push({
          id: state.nextUid++,
          x: leadUnit.x,
          y: leadUnit.laneY - 48,
          text: 'ARCANE BARRAGE!',
          color: '#fde047',
          age: 0,
          duration: 0.9,
        });
      }
    }
  }

  // 3. Combined Arms Tier 3 (4/4/4): +7% Attack Speed for 4s when multi-type army engages same enemy (20s CD)
  if (rt.activeTiers.combined_arms >= 3 && rt.combinedArmsCooldown <= 0) {
    const participants = playerUnits.filter(
      (u) => u.defId === 'spearman' || u.defId === 'cavalry' || u.defId === 'archer'
    );
    const engagedMultiType =
      participants.length > 0 &&
      enemyUnits.some(
        (enemy) =>
          hasMultiTypePlayerEngagement(playerUnits, enemy) &&
          participants.some(
            (p) =>
              canUnitHitTarget(p, enemy) &&
              Math.abs(enemy.x - p.x) - p.radius - enemy.radius <= Math.max(p.attackRange + 35, 95)
          )
      );
    if (engagedMultiType) {
      rt.combinedArmsCooldown = SYNERGY_CAPS.COMBINED_ARMS_COOLDOWN;
      let lead: UnitEntity = participants[0];
      for (const p of participants) {
        p.synergyAtkSpdBuffTimer = SYNERGY_CAPS.COMBINED_ARMS_BUFF_DURATION;
        applyLevelStatsToUnit(p, p.level, false, true);
        if (p.x > lead.x) lead = p;
      }
      state.floatingTexts.push({
        id: state.nextUid++,
        x: lead.x,
        y: lead.laneY - 48,
        text: 'COMBINED ARMS!',
        color: '#fbbf24',
        age: 0,
        duration: 0.9,
      });
    }
  }

  // 4. Monster Slayers Tier 3 (4/4/4): Focused Attack every 20s vs strongest nearby Large/Elite/Boss enemy
  if (rt.activeTiers.monster_slayers >= 3 && rt.monsterSlayersTimer <= 0) {
    const participants = playerUnits.filter(
      (u) => u.defId === 'spearman' || u.defId === 'archer' || u.defId === 'mage'
    );
    let strongestLarge: UnitEntity | null = null;
    for (const enemy of enemyUnits) {
      if (!isLargeEliteOrBoss(enemy)) continue;
      const withinRange = participants.some(
        (p) =>
          canUnitHitTarget(p, enemy) &&
          Math.abs(enemy.x - p.x) - p.radius - enemy.radius <= Math.max(p.attackRange + 55, 240)
      );
      if (!withinRange) continue;
      if (!strongestLarge || enemy.hp > strongestLarge.hp) {
        strongestLarge = enemy;
      }
    }

    if (strongestLarge) {
      const capPerHit = strongestLarge.isBoss ? SYNERGY_CAPS.MONSTER_SLAYERS_BOSS_DAMAGE_CAP : undefined;
      let triggered = false;
      for (const p of participants) {
        if (!canUnitHitTarget(p, strongestLarge)) continue;
        const dist = Math.abs(strongestLarge.x - p.x) - p.radius - strongestLarge.radius;
        if (p.defId === 'archer' || p.defId === 'mage') {
          if (dist <= p.attackRange + 65) {
            launchSynergyBonusProjectile(
              state,
              p,
              strongestLarge,
              SYNERGY_CAPS.MONSTER_SLAYERS_RANGED_SCALE,
              capPerHit
            );
            triggered = true;
          }
        } else if (p.defId === 'spearman' && dist <= p.attackRange + 45) {
          const strikeDir = strongestLarge.x >= p.x ? 1 : -1;
          const synMult =
            1 +
            Math.min(
              SYNERGY_CAPS.MAX_OUTGOING_DAMAGE_BONUS_PCT,
              p.synergyBonuses?.damageBonusPct ?? 0
            );
          const rawDmg = p.damage * synMult * SYNERGY_CAPS.MONSTER_SLAYERS_MELEE_SCALE;
          const cappedDmg = capPerHit !== undefined ? Math.min(capPerHit, rawDmg) : rawDmg;
          applyDamageToUnit(state, strongestLarge, cappedDmg, strikeDir, 0, {
            attackType: p.attackType,
            isSynergyBonusAttack: true,
            sourceCounters: p.counters,
            attackerX: p.x,
            attackerDefId: p.defId,
            attackerUid: p.uid,
            synergyVsLargeEliteBossPct: p.synergyBonuses?.damageVsLargeEliteBossPct || undefined,
            events,
          });
          triggered = true;
        }
      }
      if (triggered) {
        rt.monsterSlayersTimer = SYNERGY_CAPS.MONSTER_SLAYERS_COOLDOWN;
        state.effects.push({
          id: state.nextUid++,
          kind: 'aoe_ring',
          x: strongestLarge.x,
          y: strongestLarge.laneY + strongestLarge.yOffset,
          radius: strongestLarge.radius * 1.7,
          color: '#f97316',
          age: 0,
          duration: 0.45,
        });
        state.floatingTexts.push({
          id: state.nextUid++,
          x: strongestLarge.x,
          y: strongestLarge.laneY + strongestLarge.yOffset - 50,
          text: 'MONSTER SLAYER!',
          color: '#fb923c',
          age: 0,
          duration: 0.9,
        });
      }
    }
  }

  // 5. Ancient Covenant Tier 3 (4 Golems + 4 Mages + 4 Healers): Defensive Shockwave every 22s
  if (rt.activeTiers.ancient_covenant >= 3 && rt.ancientCovenantTimer <= 0) {
    const golems = playerUnits.filter((u) => u.defId === 'golem');
    const shockRadius = SYNERGY_CAPS.ANCIENT_COVENANT_SHOCKWAVE_RADIUS;
    let triggered = false;

    for (const golem of golems) {
      const nearbyFoes = enemyUnits.filter(
        (foe) =>
          !foe.tags.includes('flying') && Math.abs(foe.x - golem.x) <= shockRadius + foe.radius
      );
      if (nearbyFoes.length === 0) continue;
      triggered = true;
      const golemSpecMult =
        1 +
        Math.min(
          SYNERGY_CAPS.MAX_SPECIAL_ATTACK_BONUS_PCT,
          golem.synergyBonuses?.specialAttackBonusPct ?? 0
        );

      for (let fIdx = 0; fIdx < nearbyFoes.length; fIdx++) {
        const foe = nearbyFoes[fIdx];
        const kbDir = foe.x >= golem.x ? 1 : -1;
        // Bosses are immune to shockwave displacement/stun
        const kbForce = foe.isBoss ? 0 : SYNERGY_CAPS.ANCIENT_COVENANT_KNOCKBACK;
        applyDamageToUnit(
          state,
          foe,
          golem.damage * SYNERGY_CAPS.ANCIENT_COVENANT_DAMAGE_SCALE * golemSpecMult,
          kbDir,
          kbForce,
          {
            attackType: 'normal',
            isAoE: fIdx > 0,
            aoeHitIndex: fIdx,
            isSynergyBonusAttack: true,
            sourceCounters: golem.counters,
            attackerX: golem.x,
            attackerDefId: golem.defId,
            attackerUid: golem.uid,
            events,
          }
        );
      }

      state.effects.push({
        id: state.nextUid++,
        kind: 'slam_wave',
        x: golem.x,
        y: golem.laneY,
        radius: shockRadius,
        color: '#2dd4bf',
        age: 0,
        duration: 0.42,
      });
    }

    if (triggered) {
      rt.ancientCovenantTimer = SYNERGY_CAPS.ANCIENT_COVENANT_COOLDOWN;
      events?.onSound?.('golem_slam');
      if (golems[0]) {
        state.floatingTexts.push({
          id: state.nextUid++,
          x: golems[0].x,
          y: golems[0].laneY - 54,
          text: 'ANCIENT SHOCKWAVE!',
          color: '#5eead4',
          age: 0,
          duration: 0.9,
        });
      }
    }
  }
}

export function updateGameState(state: GameState, rawDt: number, events?: EngineEvents) {
  const dt = Math.min(rawDt, 0.05) * state.timeScale;

  if (state.phase === 'PAUSED') return;

  updateEffectsAndMotes(state, dt);

  if (state.phase === 'MENU' || state.phase === 'VICTORY' || state.phase === 'DEFEAT') {
    if (state.playerFortress.hitFlashTimer > 0) {
      state.playerFortress.hitFlashTimer = Math.max(0, state.playerFortress.hitFlashTimer - dt);
    }
    if (state.enemyFortress.hitFlashTimer > 0) {
      state.enemyFortress.hitFlashTimer = Math.max(0, state.enemyFortress.hitFlashTimer - dt);
    }
    return;
  }

  if (state.phase === 'COUNTDOWN') {
    const prevCeil = Math.ceil(state.countdownTimer);
    state.countdownTimer -= dt;
    const nextCeil = Math.ceil(state.countdownTimer);

    if (nextCeil < prevCeil && nextCeil > 0) {
      events?.onSound?.('countdown_tick');
    }

    if (state.countdownTimer <= 0) {
      state.countdownTimer = 0;
      state.phase = 'BATTLE';
      events?.onSound?.('battle_start');
    }
    return;
  }

  state.stats.elapsedTime += dt;

  // Continuous Command Energy regeneration capped at dynamic maxEnergy (preserves starting Trade Network reserve above maxEnergy until spent)
  const effectiveRegenRate =
    state.energyRegenRate + state.synergyRuntime.armyModifiers.energyRegenBonus;
  if (state.energy < state.maxEnergy) {
    state.energy = Math.min(state.maxEnergy, state.energy + effectiveRegenRate * dt);
  }

  // Independent per-troop deployment cooldowns
  for (const id of Object.keys(state.cooldowns) as TroopId[]) {
    if (state.cooldowns[id] > 0) {
      const remaining = state.cooldowns[id] - dt;
      state.cooldowns[id] = remaining <= 1e-4 ? 0 : remaining;
    }
  }

  // Independent per-structure construction cooldowns
  for (const id of Object.keys(state.constructionCooldowns) as ConstructionStructureId[]) {
    if (state.constructionCooldowns[id] > 0) {
      const remaining = state.constructionCooldowns[id] - dt;
      state.constructionCooldowns[id] = remaining <= 1e-4 ? 0 : remaining;
    }
  }

  updateWaveDirector(state, dt, events);
  updateEnemyAuras(state);
  updateHazards(state, dt);
  updateFortressDefense(state, state.playerFortress, dt, events);
  updateFortressDefense(state, state.enemyFortress, dt, events);
  updatePlayerTurrets(state, dt, events);
  updateUnits(state, dt, events);
  updateProjectiles(state, dt, events);
  updateSynergyPeriodicEffects(state, dt, events);

  if (state.synergyRuntime.dirty) {
    recalculateArmySynergies(state, {
      emitNotifications: state.phase === 'BATTLE',
      events,
    });
  }
}

export function buildBattleOutcomeSummary(
  state: GameState,
  unlockedNextLevel: number | null
): BattleOutcomeSummary {
  const stage = getStageById(state.stageId);
  return {
    levelNumber: stage.stageNumber,
    stageId: stage.id,
    levelName: stage.name,
    isVictory: state.phase === 'VICTORY',
    unlockedNextLevel,
  };
}
