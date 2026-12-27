import {
  EnemyCombatRole,
  EnemyFactionId,
  EnemyRankTier,
  EnemyUnitDefinition,
  EnemyUnitId,
} from './types';

export interface EnemyFactionInfo {
  id: EnemyFactionId;
  name: string;
  tagline: string;
  color: string;
}

export const ENEMY_FACTIONS: Record<EnemyFactionId, EnemyFactionInfo> = {
  iron_legion: {
    id: 'iron_legion',
    name: 'The Iron Legion',
    tagline: 'Heavy armor, interlocking shields, and war-machine sieges.',
    color: '#d97706',
  },
  wild_horde: {
    id: 'wild_horde',
    name: 'The Wild Horde',
    tagline: 'Relentless speed, pack war-drums, and swarming beasts.',
    color: '#84cc16',
  },
  undead: {
    id: 'undead',
    name: 'The Undead',
    tagline: 'Risen bone legions, necromancy, and undying revenants.',
    color: '#2dd4bf',
  },
  arcane_order: {
    id: 'arcane_order',
    name: 'The Arcane Order',
    tagline: 'Rift teleporters, weakening hexes, and storm sorcery.',
    color: '#a855f7',
  },
};

export const ENEMY_UNITS: Record<EnemyUnitId, EnemyUnitDefinition> = {
  // ===========================================================================
  // FACTION 1: THE IRON LEGION
  // ===========================================================================
  iron_soldier: {
    id: 'iron_soldier',
    enemyFaction: 'iron_legion',
    name: 'Iron Soldier',
    role: 'Legion Infantry',
    maxHp: 145,
    damage: 15,
    attackSpeed: 1.0,
    attackRange: 34,
    moveSpeed: 68,
    radius: 15,
    behavior: 'melee',
    tags: ['melee'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 16,
    knockbackResistance: 0.1,
    projectileSpeed: 0,
    windupRatio: 0.42,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0.1,
  },
  shieldbearer: {
    id: 'shieldbearer',
    enemyFaction: 'iron_legion',
    name: 'Shieldbearer',
    role: 'Frontal Bulwark',
    maxHp: 270,
    damage: 13,
    attackSpeed: 0.78,
    attackRange: 36,
    moveSpeed: 50,
    radius: 18,
    behavior: 'heavy_melee',
    tags: ['melee', 'heavy_armor'],
    counters: [{ targetTag: 'cavalry', multiplier: 1.3 }],
    splashRadius: 0,
    knockbackForce: 20,
    knockbackResistance: 0.55,
    projectileSpeed: 0,
    windupRatio: 0.45,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.24,
    auraType: 'armor',
    auraRadius: 110,
  },
  iron_brute: {
    id: 'iron_brute',
    enemyFaction: 'iron_legion',
    name: 'Iron Brute',
    role: 'Heavy Bruiser',
    maxHp: 390,
    damage: 23,
    attackSpeed: 0.65,
    attackRange: 42,
    moveSpeed: 42,
    radius: 21,
    behavior: 'heavy_melee',
    tags: ['melee', 'heavy_armor', 'large'],
    counters: [{ targetTag: 'large', multiplier: 1.25 }],
    splashRadius: 50,
    knockbackForce: 40,
    knockbackResistance: 0.65,
    projectileSpeed: 0,
    windupRatio: 0.52,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.18,
  },
  war_machine: {
    id: 'war_machine',
    enemyFaction: 'iron_legion',
    name: 'War Machine',
    role: 'Siege Artillery',
    maxHp: 220,
    damage: 22,
    attackSpeed: 0.38,
    attackRange: 310,
    moveSpeed: 32,
    radius: 22,
    behavior: 'siege_artillery',
    tags: ['ranged', 'siege', 'heavy_armor', 'large'],
    counters: [
      { targetTag: 'structure', multiplier: 1.85 },
      { targetTag: 'heavy_armor', multiplier: 1.15 },
    ],
    splashRadius: 44,
    knockbackForce: 26,
    knockbackResistance: 0.65,
    projectileSpeed: 295,
    windupRatio: 0.58,
    attackType: 'siege',
    armorType: 'heavy',
    armor: 0.12,
    armorPenetration: 0.35,
  },
  iron_commander: {
    id: 'iron_commander',
    enemyFaction: 'iron_legion',
    name: 'Iron Commander',
    role: 'Aura Captain',
    maxHp: 280,
    damage: 20,
    attackSpeed: 0.9,
    attackRange: 38,
    moveSpeed: 62,
    radius: 17,
    behavior: 'melee',
    tags: ['melee', 'heavy_armor'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 22,
    knockbackResistance: 0.3,
    projectileSpeed: 0,
    windupRatio: 0.42,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.18,
    auraType: 'damage',
    auraRadius: 145,
  },

  // ===========================================================================
  // FACTION 2: THE WILD HORDE
  // ===========================================================================
  goblin_raider: {
    id: 'goblin_raider',
    enemyFaction: 'wild_horde',
    name: 'Goblin Raider',
    role: 'Swarm Skirmisher',
    maxHp: 88,
    damage: 14,
    attackSpeed: 1.25,
    attackRange: 30,
    moveSpeed: 102,
    radius: 12,
    behavior: 'melee',
    tags: ['melee', 'fast'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 10,
    knockbackResistance: 0,
    projectileSpeed: 0,
    windupRatio: 0.36,
    attackType: 'normal',
    armorType: 'light',
    armor: 0,
  },
  beast_runner: {
    id: 'beast_runner',
    enemyFaction: 'wild_horde',
    name: 'Beast Runner',
    role: 'Backline Flanker',
    maxHp: 135,
    damage: 18,
    attackSpeed: 1.06,
    attackRange: 35,
    moveSpeed: 116,
    radius: 15,
    behavior: 'assassin_strike',
    tags: ['cavalry', 'fast', 'melee'],
    counters: [
      { targetTag: 'ranged', multiplier: 1.25 },
      { targetTag: 'support', multiplier: 1.3 },
      { targetTag: 'siege', multiplier: 1.3 },
    ],
    splashRadius: 0,
    knockbackForce: 22,
    knockbackResistance: 0.1,
    projectileSpeed: 0,
    windupRatio: 0.35,
    attackType: 'piercing',
    armorType: 'light',
    armor: 0.03,
  },
  ravager: {
    id: 'ravager',
    enemyFaction: 'wild_horde',
    name: 'Ravager',
    role: 'Glass Berserker',
    maxHp: 170,
    damage: 24,
    attackSpeed: 1.1,
    attackRange: 36,
    moveSpeed: 88,
    radius: 16,
    behavior: 'melee',
    tags: ['melee', 'fast'],
    counters: [
      { targetTag: 'siege', multiplier: 1.25 },
      { targetTag: 'large', multiplier: 1.2 },
    ],
    splashRadius: 0,
    knockbackForce: 20,
    knockbackResistance: 0.05,
    projectileSpeed: 0,
    windupRatio: 0.38,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0,
    armorPenetration: 0.25,
  },
  swarm_beast: {
    id: 'swarm_beast',
    enemyFaction: 'wild_horde',
    name: 'Swarm Beast',
    role: 'Brood Spawner',
    maxHp: 310,
    damage: 18,
    attackSpeed: 0.8,
    attackRange: 40,
    moveSpeed: 54,
    radius: 20,
    behavior: 'summoner',
    tags: ['large', 'melee'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 26,
    knockbackResistance: 0.45,
    projectileSpeed: 0,
    windupRatio: 0.45,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0.08,
    summonId: 'broodling',
    summonCount: 2,
    summonCooldown: 7.2,
  },
  pack_leader: {
    id: 'pack_leader',
    enemyFaction: 'wild_horde',
    name: 'Pack Leader',
    role: 'Speed Banner',
    maxHp: 235,
    damage: 20,
    attackSpeed: 0.98,
    attackRange: 38,
    moveSpeed: 82,
    radius: 17,
    behavior: 'melee',
    tags: ['melee'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 22,
    knockbackResistance: 0.25,
    projectileSpeed: 0,
    windupRatio: 0.4,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0.06,
    auraType: 'speed',
    auraRadius: 165,
  },
  broodling: {
    id: 'broodling',
    enemyFaction: 'wild_horde',
    name: 'Broodling',
    role: 'Swarm Critter',
    maxHp: 46,
    damage: 8,
    attackSpeed: 1.35,
    attackRange: 26,
    moveSpeed: 110,
    radius: 10,
    behavior: 'melee',
    tags: ['melee', 'fast'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 6,
    knockbackResistance: 0,
    projectileSpeed: 0,
    windupRatio: 0.34,
    attackType: 'normal',
    armorType: 'light',
    armor: 0,
  },

  // ===========================================================================
  // FACTION 3: THE UNDEAD
  // ===========================================================================
  skeleton_warrior: {
    id: 'skeleton_warrior',
    enemyFaction: 'undead',
    name: 'Skeleton Warrior',
    role: 'Bone Infantry',
    maxHp: 128,
    damage: 15,
    attackSpeed: 1.02,
    attackRange: 34,
    moveSpeed: 68,
    radius: 14,
    behavior: 'melee',
    tags: ['melee'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 14,
    knockbackResistance: 0,
    projectileSpeed: 0,
    windupRatio: 0.42,
    attackType: 'normal',
    armorType: 'light',
    armor: 0.06,
  },
  bone_archer: {
    id: 'bone_archer',
    enemyFaction: 'undead',
    name: 'Bone Archer',
    role: 'Skeletal Marksman',
    maxHp: 88,
    damage: 16,
    attackSpeed: 0.92,
    attackRange: 235,
    moveSpeed: 64,
    radius: 13,
    behavior: 'ranged_projectile',
    tags: ['ranged'],
    counters: [{ targetTag: 'flying', multiplier: 1.35 }],
    splashRadius: 0,
    knockbackForce: 8,
    knockbackResistance: 0,
    projectileSpeed: 440,
    windupRatio: 0.48,
    attackType: 'piercing',
    armorType: 'light',
    armor: 0,
  },
  grave_knight: {
    id: 'grave_knight',
    enemyFaction: 'undead',
    name: 'Grave Knight',
    role: 'Armored Dreadguard',
    maxHp: 355,
    damage: 20,
    attackSpeed: 0.72,
    attackRange: 40,
    moveSpeed: 46,
    radius: 20,
    behavior: 'heavy_melee',
    tags: ['melee', 'heavy_armor', 'large'],
    counters: [{ targetTag: 'large', multiplier: 1.2 }],
    splashRadius: 34,
    knockbackForce: 30,
    knockbackResistance: 0.55,
    projectileSpeed: 0,
    windupRatio: 0.5,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.16,
  },
  necromancer: {
    id: 'necromancer',
    enemyFaction: 'undead',
    name: 'Necromancer',
    role: 'Undead Summoner',
    maxHp: 136,
    damage: 15,
    attackSpeed: 0.65,
    attackRange: 225,
    moveSpeed: 54,
    radius: 14,
    behavior: 'summoner',
    tags: ['ranged', 'support'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 8,
    knockbackResistance: 0,
    projectileSpeed: 330,
    windupRatio: 0.5,
    attackType: 'magic',
    armorType: 'light',
    armor: 0,
    summonId: 'skeleton_warrior',
    summonCount: 1,
    summonCooldown: 9.0,
  },
  revenant: {
    id: 'revenant',
    enemyFaction: 'undead',
    name: 'Revenant',
    role: 'Undying Champion',
    maxHp: 200,
    damage: 19,
    attackSpeed: 0.92,
    attackRange: 38,
    moveSpeed: 70,
    radius: 16,
    behavior: 'melee',
    tags: ['melee', 'heavy_armor'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 20,
    knockbackResistance: 0.3,
    projectileSpeed: 0,
    windupRatio: 0.44,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.1,
    revivesOnce: true,
  },

  // ===========================================================================
  // FACTION 4: THE ARCANE ORDER
  // ===========================================================================
  arcane_apprentice: {
    id: 'arcane_apprentice',
    enemyFaction: 'arcane_order',
    name: 'Arcane Apprentice',
    role: 'Ranged Caster',
    maxHp: 94,
    damage: 17,
    attackSpeed: 0.88,
    attackRange: 220,
    moveSpeed: 62,
    radius: 13,
    behavior: 'ranged_projectile',
    tags: ['ranged'],
    counters: [{ targetTag: 'heavy_armor', multiplier: 1.15 }],
    splashRadius: 0,
    knockbackForce: 8,
    knockbackResistance: 0,
    projectileSpeed: 380,
    windupRatio: 0.48,
    attackType: 'magic',
    armorType: 'light',
    armor: 0,
  },
  spellguard: {
    id: 'spellguard',
    enemyFaction: 'arcane_order',
    name: 'Spellguard',
    role: 'Arcane Warder',
    maxHp: 280,
    damage: 17,
    attackSpeed: 0.84,
    attackRange: 38,
    moveSpeed: 56,
    radius: 18,
    behavior: 'melee',
    tags: ['melee', 'heavy_armor'],
    counters: [{ targetTag: 'cavalry', multiplier: 1.3 }],
    splashRadius: 0,
    knockbackForce: 18,
    knockbackResistance: 0.4,
    projectileSpeed: 0,
    windupRatio: 0.44,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.12,
    magicResist: 0.4,
  },
  rift_creature: {
    id: 'rift_creature',
    enemyFaction: 'arcane_order',
    name: 'Rift Creature',
    role: 'Void Teleporter',
    maxHp: 150,
    damage: 19,
    attackSpeed: 1.0,
    attackRange: 36,
    moveSpeed: 84,
    radius: 15,
    behavior: 'assassin_strike',
    tags: ['fast', 'melee'],
    counters: [
      { targetTag: 'ranged', multiplier: 1.2 },
      { targetTag: 'siege', multiplier: 1.3 },
    ],
    splashRadius: 0,
    knockbackForce: 14,
    knockbackResistance: 0.1,
    projectileSpeed: 0,
    windupRatio: 0.36,
    attackType: 'magic',
    armorType: 'light',
    armor: 0.04,
    teleportCooldown: 6.0,
  },
  hex_witch: {
    id: 'hex_witch',
    enemyFaction: 'arcane_order',
    name: 'Hex Witch',
    role: 'Weakening Caster',
    maxHp: 118,
    damage: 14,
    attackSpeed: 0.64,
    attackRange: 230,
    moveSpeed: 58,
    radius: 14,
    behavior: 'hex_caster',
    tags: ['ranged', 'support'],
    counters: [{ targetTag: 'heavy_armor', multiplier: 1.12 }],
    splashRadius: 52,
    knockbackForce: 8,
    knockbackResistance: 0,
    projectileSpeed: 340,
    windupRatio: 0.52,
    attackType: 'magic',
    armorType: 'light',
    armor: 0,
    weakenDuration: 3.5,
  },
  arcane_warden: {
    id: 'arcane_warden',
    enemyFaction: 'arcane_order',
    name: 'Arcane Warden',
    role: 'Elite Battle-Mage',
    maxHp: 255,
    damage: 23,
    attackSpeed: 0.52,
    attackRange: 210,
    moveSpeed: 52,
    radius: 17,
    behavior: 'aoe_magic',
    tags: ['ranged', 'heavy_armor'],
    counters: [{ targetTag: 'heavy_armor', multiplier: 1.15 }],
    splashRadius: 58,
    knockbackForce: 22,
    knockbackResistance: 0.25,
    projectileSpeed: 335,
    windupRatio: 0.54,
    attackType: 'magic',
    armorType: 'heavy',
    armor: 0.08,
    magicResist: 0.3,
  },

  // ===========================================================================
  // BOSSES & CONSTRUCTS
  // ===========================================================================
  brood_nest: {
    id: 'brood_nest',
    enemyFaction: 'wild_horde',
    name: 'Brood Nest',
    role: 'Spawn Structure',
    isNest: true,
    isStructure: true,
    maxHp: 220,
    damage: 0,
    attackSpeed: 0.28,
    attackRange: 0,
    moveSpeed: 0,
    radius: 20,
    behavior: 'nest_spawner',
    tags: ['structure', 'large'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 0,
    knockbackResistance: 1,
    projectileSpeed: 0,
    windupRatio: 0.5,
    attackType: 'normal',
    armorType: 'fortified',
    armor: 0.08,
    summonId: 'broodling',
    summonCount: 1,
    summonCooldown: 3.4,
  },
  legion_bastion: {
    id: 'legion_bastion',
    enemyFaction: 'iron_legion',
    name: 'Legion Ballista Tower',
    role: 'Defensive Watchtower',
    isStructure: true,
    maxHp: 390,
    damage: 21,
    attackSpeed: 0.72,
    attackRange: 255,
    moveSpeed: 0,
    radius: 22,
    behavior: 'ranged_projectile',
    tags: ['structure', 'heavy_armor', 'large'],
    counters: [{ targetTag: 'large', multiplier: 1.18 }],
    splashRadius: 0,
    knockbackForce: 14,
    knockbackResistance: 1,
    projectileSpeed: 460,
    windupRatio: 0.45,
    attackType: 'piercing',
    armorType: 'fortified',
    armor: 0.16,
  },
  bone_obelisk: {
    id: 'bone_obelisk',
    enemyFaction: 'undead',
    name: 'Bone Obelisk',
    role: 'Necrotic Monolith',
    isStructure: true,
    maxHp: 360,
    damage: 16,
    attackSpeed: 0.55,
    attackRange: 235,
    moveSpeed: 0,
    radius: 21,
    behavior: 'summoner',
    tags: ['structure', 'large'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 10,
    knockbackResistance: 1,
    projectileSpeed: 360,
    windupRatio: 0.5,
    attackType: 'magic',
    armorType: 'fortified',
    armor: 0.1,
    summonId: 'skeleton_warrior',
    summonCount: 1,
    summonCooldown: 9.5,
  },
  arcane_pylon: {
    id: 'arcane_pylon',
    enemyFaction: 'arcane_order',
    name: 'Arcane Rift Pylon',
    role: 'Runic Turret',
    isStructure: true,
    maxHp: 365,
    damage: 21,
    attackSpeed: 0.58,
    attackRange: 245,
    moveSpeed: 0,
    radius: 21,
    behavior: 'aoe_magic',
    tags: ['structure', 'large'],
    counters: [{ targetTag: 'heavy_armor', multiplier: 1.12 }],
    splashRadius: 52,
    knockbackForce: 18,
    knockbackResistance: 1,
    projectileSpeed: 350,
    windupRatio: 0.5,
    attackType: 'magic',
    armorType: 'fortified',
    armor: 0.08,
    magicResist: 0.25,
  },
  // Boss Add Units
  brood_larva: {
    id: 'brood_larva',
    enemyFaction: 'wild_horde',
    name: 'Demonic Larva',
    role: 'Maturing Brood',
    maxHp: 74,
    damage: 7,
    attackSpeed: 0.85,
    attackRange: 20,
    moveSpeed: 28,
    radius: 12,
    behavior: 'melee',
    tags: ['melee', 'fast'],
    counters: [],
    splashRadius: 0,
    knockbackForce: 4,
    knockbackResistance: 0.1,
    projectileSpeed: 0,
    windupRatio: 0.4,
    attackType: 'normal',
    armorType: 'light',
    armor: 0,
    larvaMatureInto: 'ravager',
    larvaMatureSeconds: 6.5,
  },
  abyssal_knight: {
    id: 'abyssal_knight',
    enemyFaction: 'arcane_order',
    name: 'Abyssal Vanguard',
    role: 'Black Gate Guard',
    maxHp: 245,
    damage: 20,
    attackSpeed: 0.72,
    attackRange: 30,
    moveSpeed: 42,
    radius: 17,
    behavior: 'heavy_melee',
    tags: ['melee', 'heavy_armor'],
    counters: [{ targetTag: 'ranged', multiplier: 1.18 }],
    splashRadius: 24,
    knockbackForce: 22,
    knockbackResistance: 0.5,
    projectileSpeed: 0,
    windupRatio: 0.45,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.12,
    magicResist: 0.08,
  },
  gate_fiend: {
    id: 'gate_fiend',
    enemyFaction: 'arcane_order',
    name: 'Gate Fiend',
    role: 'Demonic Skirmisher',
    maxHp: 135,
    damage: 16,
    attackSpeed: 0.96,
    attackRange: 26,
    moveSpeed: 68,
    radius: 14,
    behavior: 'melee',
    tags: ['melee', 'fast'],
    counters: [{ targetTag: 'support', multiplier: 1.25 }],
    splashRadius: 0,
    knockbackForce: 12,
    knockbackResistance: 0.2,
    projectileSpeed: 0,
    windupRatio: 0.38,
    attackType: 'normal',
    armorType: 'light',
    armor: 0.02,
  },

  // 10 Scheduled Demon Bosses (Even Levels 2–20)
  boss_ashen_hound: {
    id: 'boss_ashen_hound',
    enemyFaction: 'wild_horde',
    name: 'The Ashen Hound',
    role: 'Charred Hellhound Demon',
    isBoss: true,
    maxHp: 860,
    damage: 22,
    attackSpeed: 0.8,
    attackRange: 42,
    moveSpeed: 56,
    radius: 26,
    behavior: 'boss_ashen_hound',
    tags: ['boss', 'fast', 'large', 'melee'],
    counters: [{ targetTag: 'ranged', multiplier: 1.2 }],
    splashRadius: 34,
    knockbackForce: 32,
    knockbackResistance: 0.75,
    projectileSpeed: 0,
    windupRatio: 0.44,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0.05,
    magicResist: 0.04,
  },
  boss_iron_juggernaut: {
    id: 'boss_iron_juggernaut',
    enemyFaction: 'iron_legion',
    name: 'The Iron Juggernaut',
    role: 'Horned Siege Demon',
    isBoss: true,
    maxHp: 1240,
    damage: 30,
    attackSpeed: 0.56,
    attackRange: 54,
    moveSpeed: 36,
    radius: 32,
    behavior: 'boss_juggernaut',
    tags: ['boss', 'heavy_armor', 'large', 'melee'],
    counters: [{ targetTag: 'structure', multiplier: 1.55 }],
    splashRadius: 82,
    knockbackForce: 72,
    knockbackResistance: 0.9,
    projectileSpeed: 0,
    windupRatio: 0.55,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.15,
    magicResist: 0.04,
  },
  boss_thornbound_matriarch: {
    id: 'boss_thornbound_matriarch',
    enemyFaction: 'wild_horde',
    name: 'The Thornbound Matriarch',
    role: 'Blighted Briar Demon',
    isBoss: true,
    maxHp: 1480,
    damage: 26,
    attackSpeed: 0.6,
    attackRange: 200,
    moveSpeed: 38,
    radius: 28,
    behavior: 'boss_thornbound_matriarch',
    tags: ['boss', 'large', 'ranged'],
    counters: [],
    splashRadius: 42,
    knockbackForce: 20,
    knockbackResistance: 0.82,
    projectileSpeed: 340,
    windupRatio: 0.5,
    attackType: 'magic',
    armorType: 'medium',
    armor: 0.09,
    magicResist: 0.15,
  },
  boss_brood_queen: {
    id: 'boss_brood_queen',
    enemyFaction: 'wild_horde',
    name: 'The Brood Queen',
    role: 'Matriarch of Swarms',
    isBoss: true,
    maxHp: 1720,
    damage: 28,
    attackSpeed: 0.64,
    attackRange: 215,
    moveSpeed: 40,
    radius: 30,
    behavior: 'boss_brood_queen',
    tags: ['boss', 'large', 'ranged'],
    counters: [],
    splashRadius: 68,
    knockbackForce: 24,
    knockbackResistance: 0.8,
    projectileSpeed: 320,
    windupRatio: 0.5,
    attackType: 'piercing',
    armorType: 'medium',
    armor: 0.1,
    magicResist: 0.08,
  },
  boss_oathbreaker: {
    id: 'boss_oathbreaker',
    enemyFaction: 'iron_legion',
    name: 'The Oathbreaker',
    role: 'Fallen Six-Horned Knight',
    isBoss: true,
    maxHp: 1980,
    damage: 35,
    attackSpeed: 0.68,
    attackRange: 56,
    moveSpeed: 44,
    radius: 28,
    behavior: 'boss_oathbreaker',
    tags: ['boss', 'heavy_armor', 'large', 'melee'],
    counters: [{ targetTag: 'heavy_armor', multiplier: 1.2 }],
    splashRadius: 36,
    knockbackForce: 38,
    knockbackResistance: 0.86,
    projectileSpeed: 0,
    windupRatio: 0.48,
    attackType: 'normal',
    armorType: 'heavy',
    armor: 0.16,
    magicResist: 0.08,
    armorPenetration: 0.22,
  },
  boss_grave_king: {
    id: 'boss_grave_king',
    enemyFaction: 'undead',
    name: 'The Grave King',
    role: 'Sovereign of Ashes',
    isBoss: true,
    maxHp: 2240,
    damage: 30,
    attackSpeed: 0.62,
    attackRange: 195,
    moveSpeed: 40,
    radius: 28,
    behavior: 'boss_grave_king',
    tags: ['boss', 'heavy_armor', 'large'],
    counters: [],
    splashRadius: 54,
    knockbackForce: 28,
    knockbackResistance: 0.85,
    projectileSpeed: 360,
    windupRatio: 0.52,
    attackType: 'magic',
    armorType: 'heavy',
    armor: 0.12,
    magicResist: 0.16,
  },
  boss_hollow_reaper: {
    id: 'boss_hollow_reaper',
    enemyFaction: 'undead',
    name: 'The Hollow Reaper',
    role: 'Winged Scythe Demon',
    isBoss: true,
    maxHp: 2520,
    damage: 38,
    attackSpeed: 0.66,
    attackRange: 66,
    moveSpeed: 46,
    radius: 29,
    behavior: 'boss_hollow_reaper',
    tags: ['boss', 'large', 'melee'],
    counters: [{ targetTag: 'ranged', multiplier: 1.22 }],
    splashRadius: 58,
    knockbackForce: 34,
    knockbackResistance: 0.84,
    projectileSpeed: 0,
    windupRatio: 0.5,
    attackType: 'normal',
    armorType: 'medium',
    armor: 0.12,
    magicResist: 0.15,
  },
  boss_abyssal_tyrant: {
    id: 'boss_abyssal_tyrant',
    enemyFaction: 'arcane_order',
    name: 'The Abyssal Tyrant',
    role: 'Obsidian Core Behemoth',
    isBoss: true,
    maxHp: 2840,
    damage: 40,
    attackSpeed: 0.6,
    attackRange: 64,
    moveSpeed: 37,
    radius: 33,
    behavior: 'boss_abyssal_tyrant',
    tags: ['boss', 'heavy_armor', 'large', 'melee'],
    counters: [{ targetTag: 'structure', multiplier: 1.35 }],
    splashRadius: 68,
    knockbackForce: 54,
    knockbackResistance: 0.92,
    projectileSpeed: 0,
    windupRatio: 0.54,
    attackType: 'magic',
    armorType: 'heavy',
    armor: 0.17,
    magicResist: 0.14,
  },
  boss_storm_wyrm: {
    id: 'boss_storm_wyrm',
    enemyFaction: 'arcane_order',
    name: 'The Storm Wyrm',
    role: 'Sky-Sovereign Drake',
    isBoss: true,
    isFlying: true,
    maxHp: 3120,
    damage: 34,
    attackSpeed: 0.66,
    attackRange: 235,
    moveSpeed: 50,
    radius: 31,
    behavior: 'boss_storm_wyrm',
    tags: ['boss', 'flying', 'large'],
    counters: [],
    splashRadius: 34,
    knockbackForce: 22,
    knockbackResistance: 0.85,
    projectileSpeed: 400,
    windupRatio: 0.52,
    attackType: 'magic',
    armorType: 'medium',
    armor: 0.13,
    magicResist: 0.15,
  },
  boss_black_gate_sovereign: {
    id: 'boss_black_gate_sovereign',
    enemyFaction: 'arcane_order',
    name: 'The Sovereign of the Black Gate',
    role: 'Supreme Demon Overlord',
    isBoss: true,
    maxHp: 3360,
    damage: 42,
    attackSpeed: 0.68,
    attackRange: 72,
    moveSpeed: 42,
    radius: 34,
    behavior: 'boss_black_gate_sovereign',
    tags: ['boss', 'heavy_armor', 'large', 'melee'],
    counters: [{ targetTag: 'structure', multiplier: 1.35 }],
    splashRadius: 64,
    knockbackForce: 50,
    knockbackResistance: 0.92,
    projectileSpeed: 380,
    windupRatio: 0.5,
    attackType: 'magic',
    armorType: 'heavy',
    armor: 0.17,
    magicResist: 0.16,
  },
};

export const ENEMY_RANK_TIERS: readonly EnemyRankTier[] = [
  { rank: 1, label: 'Basic', minLevel: 1, maxLevel: 2 },
  { rank: 2, label: 'Trained', minLevel: 3, maxLevel: 4 },
  { rank: 3, label: 'Veteran', minLevel: 5, maxLevel: 6 },
  { rank: 4, label: 'Elite', minLevel: 7, maxLevel: 8 },
  { rank: 5, label: 'Champion', minLevel: 9, maxLevel: 10 },
  { rank: 6, label: 'Hardened', minLevel: 11, maxLevel: 12 },
  { rank: 7, label: 'Master', minLevel: 13, maxLevel: 14 },
  { rank: 8, label: 'Elite Veteran', minLevel: 15, maxLevel: 16 },
  { rank: 9, label: 'Legendary', minLevel: 17, maxLevel: 18 },
  { rank: 10, label: 'Apex', minLevel: 19, maxLevel: 20 },
];

export function getEnemyRankForLevel(levelNumber: number): EnemyRankTier {
  const clampedLevel = Math.max(1, Math.min(20, Math.floor(levelNumber || 1)));
  const rankIndex = Math.min(ENEMY_RANK_TIERS.length - 1, Math.floor((clampedLevel - 1) / 2));
  return ENEMY_RANK_TIERS[rankIndex];
}

export function classifyEnemyCombatRole(def: EnemyUnitDefinition): EnemyCombatRole {
  if (def.isBoss) return 'boss';
  if (def.isStructure) return 'structure';
  if (def.behavior === 'summoner' || def.behavior === 'hex_caster') return 'summoner';
  if (
    def.behavior === 'siege_artillery' ||
    def.behavior === 'ranged_projectile' ||
    def.behavior === 'aoe_magic'
  ) {
    return 'ranged';
  }
  if (def.behavior === 'heavy_melee') return 'heavy';
  if (
    def.behavior === 'assassin_strike' ||
    def.id === 'ravager' ||
    def.id === 'pack_leader' ||
    def.id === 'iron_commander' ||
    def.id === 'revenant' ||
    def.id === 'spellguard'
  ) {
    return 'specialist';
  }
  return 'basic_infantry';
}

interface RoleRankScalingProfile {
  hpPerRank: number;
  damagePerRank: number;
  armorPerRank: number;
  maxArmorBonus: number;
  maxTotalArmor: number;
  attackSpeedPerRank: number;
  maxAttackSpeedBonus: number;
  moveSpeedPerRank: number;
  maxMoveSpeedBonus: number;
}

const ROLE_RANK_SCALING: Record<EnemyCombatRole, RoleRankScalingProfile> = {
  basic_infantry: {
    hpPerRank: 0.038,
    damagePerRank: 0.028,
    armorPerRank: 0.008,
    maxArmorBonus: 0.072,
    maxTotalArmor: 0.24,
    attackSpeedPerRank: 0.009,
    maxAttackSpeedBonus: 0.08,
    moveSpeedPerRank: 0.006,
    maxMoveSpeedBonus: 0.055,
  },
  ranged: {
    hpPerRank: 0.028,
    damagePerRank: 0.026,
    armorPerRank: 0.003,
    maxArmorBonus: 0.027,
    maxTotalArmor: 0.2,
    attackSpeedPerRank: 0.011,
    maxAttackSpeedBonus: 0.1,
    moveSpeedPerRank: 0,
    maxMoveSpeedBonus: 0,
  },
  heavy: {
    hpPerRank: 0.044,
    damagePerRank: 0.024,
    armorPerRank: 0.012,
    maxArmorBonus: 0.108,
    maxTotalArmor: 0.38,
    attackSpeedPerRank: 0.004,
    maxAttackSpeedBonus: 0.036,
    moveSpeedPerRank: 0,
    maxMoveSpeedBonus: 0,
  },
  specialist: {
    hpPerRank: 0.034,
    damagePerRank: 0.03,
    armorPerRank: 0.006,
    maxArmorBonus: 0.054,
    maxTotalArmor: 0.26,
    attackSpeedPerRank: 0.012,
    maxAttackSpeedBonus: 0.108,
    moveSpeedPerRank: 0.008,
    maxMoveSpeedBonus: 0.072,
  },
  summoner: {
    hpPerRank: 0.028,
    damagePerRank: 0.02,
    armorPerRank: 0.004,
    maxArmorBonus: 0.036,
    maxTotalArmor: 0.16,
    attackSpeedPerRank: 0.006,
    maxAttackSpeedBonus: 0.054,
    moveSpeedPerRank: 0,
    maxMoveSpeedBonus: 0,
  },
  structure: {
    hpPerRank: 0.036,
    damagePerRank: 0.022,
    armorPerRank: 0.008,
    maxArmorBonus: 0.072,
    maxTotalArmor: 0.32,
    attackSpeedPerRank: 0,
    maxAttackSpeedBonus: 0,
    moveSpeedPerRank: 0,
    maxMoveSpeedBonus: 0,
  },
  boss: {
    hpPerRank: 0.022,
    damagePerRank: 0.015,
    armorPerRank: 0.004,
    maxArmorBonus: 0.036,
    maxTotalArmor: 0.24,
    attackSpeedPerRank: 0.005,
    maxAttackSpeedBonus: 0.045,
    moveSpeedPerRank: 0,
    maxMoveSpeedBonus: 0,
  },
};

export interface ScaledEnemyStats {
  rank: number;
  rankLabel: string;
  role: EnemyCombatRole;
  maxHp: number;
  damage: number;
  armor: number;
  magicResist: number;
  attackSpeed: number;
  moveSpeed: number;
}

export function computeScaledEnemyStats(
  def: EnemyUnitDefinition,
  levelNumber: number,
  stageHpFactor = 1,
  stageDamageFactor = 1
): ScaledEnemyStats {
  const tier = getEnemyRankForLevel(levelNumber);
  const role = classifyEnemyCombatRole(def);
  const profile = ROLE_RANK_SCALING[role];
  const steps = Math.max(0, tier.rank - 1);

  const rankHpMult = 1 + steps * profile.hpPerRank;
  const rankDmgMult = 1 + steps * profile.damagePerRank;
  const effectiveHpMult = def.isBoss ? rankHpMult : stageHpFactor * rankHpMult;
  const effectiveDmgMult = def.isBoss ? rankDmgMult : stageDamageFactor * rankDmgMult;

  const maxHp = Math.max(15, Math.round(def.maxHp * effectiveHpMult));
  const damage = def.damage <= 0 ? 0 : Math.max(4, Math.round(def.damage * effectiveDmgMult));
  const armorBonus = Math.min(profile.maxArmorBonus, steps * profile.armorPerRank);
  const armor = Number(Math.min(profile.maxTotalArmor, def.armor + armorBonus).toFixed(3));
  const baseMr = def.magicResist ?? 0;
  const mrGrowth = role === 'ranged' || role === 'summoner' || role === 'boss' ? steps * 0.003 : 0;
  const magicResist = Number(Math.min(0.45, baseMr + mrGrowth).toFixed(3));
  const atkSpdBonus = Math.min(profile.maxAttackSpeedBonus, steps * profile.attackSpeedPerRank);
  const attackSpeed = Number((def.attackSpeed * (1 + atkSpdBonus)).toFixed(3));
  const moveSpdBonus = Math.min(profile.maxMoveSpeedBonus, steps * profile.moveSpeedPerRank);
  const moveSpeed =
    def.moveSpeed <= 0 ? 0 : Number((def.moveSpeed * (1 + moveSpdBonus)).toFixed(2));

  return {
    rank: tier.rank,
    rankLabel: tier.label,
    role,
    maxHp,
    damage,
    armor,
    magicResist,
    attackSpeed,
    moveSpeed,
  };
}

export interface FactionReinforcementPools {
  basic: EnemyUnitId[];
  ranged: EnemyUnitId[];
  heavy: EnemyUnitId[];
  specialist: EnemyUnitId[];
}

export const ENEMY_REINFORCEMENT_POOLS: Record<EnemyFactionId, FactionReinforcementPools> = {
  iron_legion: {
    basic: ['iron_soldier'],
    ranged: ['war_machine'],
    heavy: ['shieldbearer', 'iron_brute'],
    specialist: ['iron_commander', 'iron_brute'],
  },
  wild_horde: {
    basic: ['goblin_raider', 'broodling'],
    ranged: ['beast_runner'],
    heavy: ['ravager', 'swarm_beast'],
    specialist: ['beast_runner', 'pack_leader', 'swarm_beast'],
  },
  undead: {
    basic: ['skeleton_warrior'],
    ranged: ['bone_archer'],
    heavy: ['grave_knight', 'revenant'],
    specialist: ['revenant', 'necromancer'],
  },
  arcane_order: {
    basic: ['arcane_apprentice', 'spellguard'],
    ranged: ['arcane_apprentice', 'arcane_warden'],
    heavy: ['spellguard', 'arcane_warden'],
    specialist: ['rift_creature', 'hex_witch'],
  },
};

export function buildReinforcementSquad(
  faction: EnemyFactionId,
  cycle: number,
  levelNumber: number,
  rng: () => number = Math.random
): EnemyUnitId[] {
  const pool = ENEMY_REINFORCEMENT_POOLS[faction];
  const squad: EnemyUnitId[] = [];
  const pick = (arr: EnemyUnitId[]) => arr[Math.floor(rng() * arr.length) % arr.length];
  const tier = Math.max(1, cycle);

  // Build balanced, faction-authentic formations that gradually deepen over reinforcement cycles
  if (faction === 'iron_legion') {
    if (tier <= 2) {
      squad.push('iron_soldier', 'iron_soldier', 'shieldbearer');
      if (levelNumber >= 10) squad.push('iron_soldier');
    } else if (tier <= 4) {
      squad.push('shieldbearer', 'iron_soldier', 'iron_soldier');
      squad.push(levelNumber >= 5 ? 'iron_brute' : 'shieldbearer');
      if (levelNumber >= 8 || tier >= 4) squad.push('war_machine');
    } else {
      squad.push('shieldbearer', 'iron_brute', 'iron_soldier', 'iron_soldier');
      squad.push(tier % 2 === 1 ? 'iron_commander' : 'war_machine');
      if (levelNumber >= 11 && tier >= 6) squad.push('war_machine');
    }
  } else if (faction === 'wild_horde') {
    if (tier <= 2) {
      squad.push('goblin_raider', 'goblin_raider', 'broodling', 'beast_runner');
    } else if (tier <= 4) {
      squad.push('goblin_raider', 'beast_runner', 'ravager', 'goblin_raider');
      if (levelNumber >= 6 || tier >= 4) squad.push('swarm_beast');
    } else {
      squad.push('ravager', 'beast_runner', 'goblin_raider', 'goblin_raider');
      squad.push(tier % 2 === 1 ? 'pack_leader' : 'swarm_beast');
      if (levelNumber >= 9) squad.push('broodling');
    }
  } else if (faction === 'undead') {
    if (tier <= 2) {
      squad.push('skeleton_warrior', 'skeleton_warrior', 'bone_archer');
      if (levelNumber >= 8) squad.push('skeleton_warrior');
    } else if (tier <= 4) {
      squad.push('skeleton_warrior', 'grave_knight', 'bone_archer', 'bone_archer');
      if (levelNumber >= 9 || tier >= 4) squad.push('revenant');
    } else {
      squad.push('grave_knight', 'revenant', 'skeleton_warrior', 'bone_archer');
      squad.push(tier % 2 === 1 ? 'necromancer' : 'bone_archer');
      if (levelNumber >= 13) squad.push('skeleton_warrior');
    }
  } else {
    if (tier <= 2) {
      squad.push('spellguard', 'arcane_apprentice', 'arcane_apprentice');
      if (levelNumber >= 12) squad.push('rift_creature');
    } else if (tier <= 4) {
      squad.push('spellguard', 'rift_creature', 'arcane_apprentice', 'hex_witch');
    } else {
      squad.push('spellguard', 'rift_creature', 'arcane_warden', 'arcane_apprentice');
      squad.push(tier % 2 === 1 ? 'hex_witch' : 'rift_creature');
      if (levelNumber >= 15) squad.push('arcane_apprentice');
    }
  }

  // Fallback safeguard + absolute guarantee no boss or structure ever enters reinforcements
  const safeSquad = squad.filter((id) => {
    const def = ENEMY_UNITS[id];
    return Boolean(def && !def.isBoss && !def.isStructure);
  });
  if (safeSquad.length === 0) {
    safeSquad.push(pick(pool.basic));
  }
  return safeSquad;
}

export function getReinforcementBaseInterval(cycle: number, levelNumber: number): number {
  const levelTighten = Math.min(1.6, Math.max(0, (levelNumber - 1) * 0.085));
  const cycleTighten = Math.min(1.4, Math.max(0, (cycle - 1) * 0.16));
  return Number(Math.max(4.6, 8.2 - levelTighten - cycleTighten).toFixed(2));
}

