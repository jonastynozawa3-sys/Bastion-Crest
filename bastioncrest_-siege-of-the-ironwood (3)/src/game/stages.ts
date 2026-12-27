import {
  BossId,
  DifficultyId,
  EnemyFactionId,
  InitialStructureSpawn,
  StageDefinition,
  StageRewards,
  StageTheme,
  TroopId,
  WaveDefinition,
} from './types';
import { WORLD_CONFIG } from './config';

export const TOTAL_LEVELS = 20;

const THEMES: Record<EnemyFactionId, StageTheme> = {
  iron_legion: {
    skyTop: '#121b2e',
    skyMid: '#233554',
    skyHorizon: '#c98e5b',
    mountainColor: '#24314a',
    hillColor: '#1f2b3a',
    forestColor: '#172826',
    grassTop: '#27492f',
    grassBottom: '#39633a',
    roadTop: '#6a5640',
    roadMid: '#7c664d',
    roadBottom: '#584735',
    fogColor: 'rgba(215, 166, 128, 0.24)',
    moteColor: '255, 224, 150',
    keepPrimary: '#475569',
    keepDark: '#1e293b',
    keepTrim: '#d97706',
    keepBanner: '#b91c1c',
  },
  wild_horde: {
    skyTop: '#11221d',
    skyMid: '#244032',
    skyHorizon: '#b97e48',
    mountainColor: '#1f362c',
    hillColor: '#1d3024',
    forestColor: '#112116',
    grassTop: '#29532b',
    grassBottom: '#3e6e35',
    roadTop: '#5e4c36',
    roadMid: '#6f5a40',
    roadBottom: '#4b3b2a',
    fogColor: 'rgba(176, 198, 130, 0.20)',
    moteColor: '200, 240, 150',
    keepPrimary: '#4d3b2b',
    keepDark: '#2b2017',
    keepTrim: '#84cc16',
    keepBanner: '#65a30d',
  },
  undead: {
    skyTop: '#0b1120',
    skyMid: '#172536',
    skyHorizon: '#4b6b78',
    mountainColor: '#17202c',
    hillColor: '#141c24',
    forestColor: '#0e191c',
    grassTop: '#1f3633',
    grassBottom: '#2b4742',
    roadTop: '#4a4e57',
    roadMid: '#585d68',
    roadBottom: '#393d45',
    fogColor: 'rgba(110, 210, 200, 0.18)',
    moteColor: '140, 245, 225',
    keepPrimary: '#334155',
    keepDark: '#171d29',
    keepTrim: '#2dd4bf',
    keepBanner: '#0f766e',
  },
  arcane_order: {
    skyTop: '#140f2d',
    skyMid: '#2a2257',
    skyHorizon: '#8a5a8c',
    mountainColor: '#221c42',
    hillColor: '#1b1736',
    forestColor: '#17152e',
    grassTop: '#262b4d',
    grassBottom: '#333b63',
    roadTop: '#4e4866',
    roadMid: '#5e587a',
    roadBottom: '#3c3752',
    fogColor: 'rgba(180, 140, 255, 0.20)',
    moteColor: '216, 180, 254',
    keepPrimary: '#3b3363',
    keepDark: '#1e1938',
    keepTrim: '#a855f7',
    keepBanner: '#7e22ce',
  },
};

const FACTION_TITLES: Record<EnemyFactionId, string> = {
  iron_legion: 'The Iron Legion',
  wild_horde: 'The Wild Horde',
  undead: 'The Undead',
  arcane_order: 'The Arcane Order',
};

interface LevelBlueprint {
  levelNumber: number;
  name: string;
  subtitle: string;
  enemyFaction: EnemyFactionId;
  difficultyLabel: string;
  difficultyPreset: DifficultyId;
  enemyFortressHp: number;
  enemyFortressDefenseDamage: number;
  enemyFortressDefenseCooldown: number;
  enemyFortressDefenseRange: number;
  enemyWaveHpMultiplier: number;
  enemyWaveDamageMultiplier: number;
  initialStructures?: InitialStructureSpawn[];
  recommendedHint: string;
  bossId?: BossId | null;
  waves: WaveDefinition[];
  fragments: Partial<Record<TroopId, number>>;
  relic?: {
    relicName: string;
    relicDescription: string;
    bonusTroopFragment: { troopId: TroopId; amount: number };
  };
}

function buildRewards(bp: LevelBlueprint): StageRewards {
  const n = bp.levelNumber;
  const isBoss = Boolean(bp.bossId);
  const ironIngots = 6 + Math.floor(n * 0.65) + (isBoss ? 4 : 0);
  const arcaneShards = 3 + Math.floor(n * 0.6) + (isBoss ? 4 : 0);
  const firstBonusTroop = (Object.keys(bp.fragments)[0] as TroopId | undefined) ?? 'swordsman';

  return {
    ironIngots,
    arcaneShards,
    fragments: bp.fragments,
    firstClearBonus: {
      ironIngots: 4 + Math.floor(n * 0.45),
      arcaneShards: 3 + Math.floor(n * 0.45),
      relicName: bp.relic?.relicName ?? '',
      relicDescription: bp.relic?.relicDescription ?? '',
      bonusTroopFragment: bp.relic?.bonusTroopFragment ?? {
        troopId: firstBonusTroop,
        amount: 3 + Math.floor(n / 5),
      },
    },
  };
}

function createLevel(bp: LevelBlueprint): StageDefinition {
  const n = bp.levelNumber;
  return {
    id: `level_${n}`,
    stageNumber: n,
    name: bp.name,
    subtitle: bp.subtitle,
    enemyFaction: bp.enemyFaction,
    factionName: FACTION_TITLES[bp.enemyFaction],
    difficultyLabel: `Level ${n} · ${bp.difficultyLabel}`,
    difficultyPreset: bp.difficultyPreset,
    enemyFortressHp: bp.enemyFortressHp,
    enemyFortressDefenseDamage: bp.enemyFortressDefenseDamage,
    enemyFortressDefenseCooldown: bp.enemyFortressDefenseCooldown,
    enemyFortressDefenseRange: bp.enemyFortressDefenseRange,
    enemyWaveHpMultiplier: bp.enemyWaveHpMultiplier,
    enemyWaveDamageMultiplier: bp.enemyWaveDamageMultiplier,
    initialStructures: bp.initialStructures?.map((s) => {
      const legacyMinX = 180;
      const legacySpan = 1070;
      const playerFront = WORLD_CONFIG.PLAYER_FORTRESS_X + WORLD_CONFIG.FORTRESS_WIDTH * 0.5;
      const enemyFront = WORLD_CONFIG.ENEMY_FORTRESS_X - WORLD_CONFIG.FORTRESS_WIDTH * 0.5;
      const ratio = Math.max(0.05, Math.min(0.95, (s.x - legacyMinX) / legacySpan));
      return {
        ...s,
        x: Math.round(playerFront + ratio * (enemyFront - playerFront)),
      };
    }),
    recommendedHint: bp.recommendedHint,
    theme: THEMES[bp.enemyFaction],
    bossId: bp.bossId ?? null,
    waves: bp.waves,
    rewards: buildRewards(bp),
  };
}

export const GAME_LEVELS: StageDefinition[] = [
  // ===========================================================================
  // CHAPTER 1 (LEVELS 1–4): EARLY INVASION
  // ===========================================================================
  createLevel({
    levelNumber: 1,
    name: 'Ironwood Gate',
    subtitle: 'Disciplined Iron Soldiers test your frontline outside the outer palisade.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Frontier Skirmish',
    difficultyPreset: 'skirmish',
    enemyFortressHp: 1350,
    enemyFortressDefenseDamage: 12,
    enemyFortressDefenseCooldown: 2.55,
    enemyFortressDefenseRange: 235,
    enemyWaveHpMultiplier: 0.90,
    enemyWaveDamageMultiplier: 0.86,
    recommendedHint: 'Hold the gate with Swordsmen & Tanks while Archers & Mages thin Shieldbearers.',
    fragments: { swordsman: 4, archer: 3 },
    waves: [
      {
        waveNumber: 1,
        title: 'Legion Advance',
        subtitle: 'Iron Soldiers march down the border road.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'iron_soldier', count: 3, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'shieldbearer', count: 1, interval: 2.0, delayBeforeGroup: 2.8 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Shield Formation',
        subtitle: 'Shieldbearers brace ahead of fresh infantry.',
        pauseBeforeWave: 4.5,
        groups: [
          { enemyId: 'shieldbearer', count: 1, interval: 2.4, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 4, interval: 1.8, delayBeforeGroup: 1.2 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Captain’s Push',
        subtitle: 'An Iron Commander rallies the final assault.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_commander', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'shieldbearer', count: 1, interval: 2.2, delayBeforeGroup: 1.2 },
          { enemyId: 'iron_soldier', count: 3, interval: 1.7, delayBeforeGroup: 2.0 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 2,
    name: 'Outrider Crossing',
    subtitle: 'Boss Encounter: Repel the Wild Horde and slay The Ashen Hound at the timber bridge.',
    enemyFaction: 'wild_horde',
    difficultyLabel: 'Boss Vanguard',
    difficultyPreset: 'skirmish',
    enemyFortressHp: 1520,
    enemyFortressDefenseDamage: 13,
    enemyFortressDefenseCooldown: 2.48,
    enemyFortressDefenseRange: 240,
    enemyWaveHpMultiplier: 0.92,
    enemyWaveDamageMultiplier: 0.88,
    recommendedHint: 'Protect Archers with Tanks & Spearmen when The Ashen Hound telegraphs Shadow Pounce!',
    bossId: 'boss_ashen_hound',
    fragments: { spearman: 5, cavalry: 4, archer: 3, berserker: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Goblin Vanguard',
        subtitle: 'Fast raiders sprint toward your bastion.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'goblin_raider', count: 5, interval: 1.2, delayBeforeGroup: 0 },
          { enemyId: 'beast_runner', count: 2, interval: 2.2, delayBeforeGroup: 1.8 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Pack Stampede',
        subtitle: 'A Pack Leader drives Ravagers across the bridge.',
        pauseBeforeWave: 4.5,
        groups: [
          { enemyId: 'pack_leader', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'goblin_raider', count: 5, interval: 1.1, delayBeforeGroup: 0.9 },
          { enemyId: 'ravager', count: 3, interval: 2.0, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Ashen Hound',
        subtitle: 'Watch for Shadow Pounce warnings on your ranged ranks!',
        isBossWave: true,
        bossId: 'boss_ashen_hound',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'boss_ashen_hound', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'goblin_raider', count: 4, interval: 2.2, delayBeforeGroup: 2.2 },
          { enemyId: 'beast_runner', count: 1, interval: 2.0, delayBeforeGroup: 4.0 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 3,
    name: 'Legion Watchroad',
    subtitle: 'A forward Ballista Watchtower covers approaching War Machines.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Fortified Approach',
    difficultyPreset: 'skirmish',
    enemyFortressHp: 1700,
    enemyFortressDefenseDamage: 15,
    enemyFortressDefenseCooldown: 2.4,
    enemyFortressDefenseRange: 250,
    enemyWaveHpMultiplier: 0.94,
    enemyWaveDamageMultiplier: 0.90,
    initialStructures: [{ enemyId: 'legion_bastion', x: 891 }],
    recommendedHint: 'Siege Carts demolish the Legion Watchtower rapidly; shield them with Tanks.',
    fragments: { siege_engine: 4, mage: 4, ice_mage: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Tower Garrison',
        subtitle: 'Soldiers march ahead of the fortified watchtower.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 1, interval: 2.4, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 4, interval: 1.8, delayBeforeGroup: 1.4 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Siege Battery',
        subtitle: 'A War Machine shells your vanguard from behind a Brute.',
        pauseBeforeWave: 4.8,
        groups: [
          { enemyId: 'iron_brute', count: 1, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 4, interval: 1.6, delayBeforeGroup: 1.2 },
          { enemyId: 'war_machine', count: 1, interval: 2.8, delayBeforeGroup: 2.2 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Armored Column',
        subtitle: 'An Iron Commander rallies heavy armor down the causeway.',
        pauseBeforeWave: 5.2,
        groups: [
          { enemyId: 'iron_commander', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 1, interval: 2.8, delayBeforeGroup: 0.8 },
          { enemyId: 'shieldbearer', count: 1, interval: 2.2, delayBeforeGroup: 1.5 },
          { enemyId: 'iron_soldier', count: 3, interval: 1.7, delayBeforeGroup: 2.2 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 4,
    name: 'Ironwood Bastion',
    subtitle: 'Boss Encounter: Topple the Legion Watchtower and defeat The Iron Juggernaut.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Boss Siege',
    difficultyPreset: 'skirmish',
    enemyFortressHp: 1900,
    enemyFortressDefenseDamage: 16,
    enemyFortressDefenseCooldown: 2.34,
    enemyFortressDefenseRange: 258,
    enemyWaveHpMultiplier: 0.96,
    enemyWaveDamageMultiplier: 0.92,
    initialStructures: [{ enemyId: 'legion_bastion', x: 914 }],
    recommendedHint: 'Mages shatter the Juggernaut’s armor; punish it during Overheat openings!',
    bossId: 'boss_iron_juggernaut',
    fragments: { tank: 5, mage: 5, swordsman: 5, blade_dancer: 4 },
    relic: {
      relicName: 'Legionbreaker Crest',
      relicDescription: 'Valorian Bastion gains +10% structural durability.',
      bonusTroopFragment: { troopId: 'mage', amount: 6 },
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Vanguard Probe',
        subtitle: 'Shieldbearers and Soldiers defend the forward watchtower.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.2, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 4, interval: 1.7, delayBeforeGroup: 1.2 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Siege Battery',
        subtitle: 'An Iron Brute shields a supporting War Machine.',
        pauseBeforeWave: 4.8,
        groups: [
          { enemyId: 'iron_brute', count: 1, interval: 2.6, delayBeforeGroup: 0 },
          { enemyId: 'iron_commander', count: 1, interval: 1.0, delayBeforeGroup: 1.2 },
          { enemyId: 'iron_soldier', count: 3, interval: 1.7, delayBeforeGroup: 1.8 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 2.6 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Iron Juggernaut',
        subtitle: 'Brace for Cataclysm Hammer and strike during Overheat!',
        isBossWave: true,
        bossId: 'boss_iron_juggernaut',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_iron_juggernaut', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'shieldbearer', count: 1, interval: 3.0, delayBeforeGroup: 2.4 },
          { enemyId: 'iron_soldier', count: 3, interval: 2.6, delayBeforeGroup: 4.4 },
        ],
      },
    ],
  }),

  // ===========================================================================
  // CHAPTER 2 (LEVELS 5–8): GROWING THREAT
  // ===========================================================================
  createLevel({
    levelNumber: 5,
    name: 'Ashpine Necropolis',
    subtitle: 'Necromancers raise Skeleton ranks behind Grave Knight shields and Revenants.',
    enemyFaction: 'undead',
    difficultyLabel: 'Risen Patrol',
    difficultyPreset: 'standard',
    enemyFortressHp: 1960,
    enemyFortressDefenseDamage: 18,
    enemyFortressDefenseCooldown: 2.28,
    enemyFortressDefenseRange: 262,
    enemyWaveHpMultiplier: 0.97,
    enemyWaveDamageMultiplier: 0.94,
    recommendedHint: 'Assassins & Cavalry slip past Grave Knights to snipe Necromancers.',
    fragments: { assassin: 5, healer: 5, greatsword: 3, druid: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Barrow Patrol',
        subtitle: 'Skeleton Warriors and Bone Archers emerge from the mist.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'skeleton_warrior', count: 5, interval: 1.5, delayBeforeGroup: 0 },
          { enemyId: 'bone_archer', count: 3, interval: 1.9, delayBeforeGroup: 1.8 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Necromancer Choir',
        subtitle: 'Grave Knights escort Necromancers raising fresh bones.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'grave_knight', count: 2, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'skeleton_warrior', count: 4, interval: 1.5, delayBeforeGroup: 1.2 },
          { enemyId: 'necromancer', count: 2, interval: 2.5, delayBeforeGroup: 2.2 },
          { enemyId: 'bone_archer', count: 2, interval: 2.0, delayBeforeGroup: 3.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Undying Guard',
        subtitle: 'Revenants rise a second time after their first defeat.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'revenant', count: 3, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'grave_knight', count: 2, interval: 2.7, delayBeforeGroup: 1.4 },
          { enemyId: 'necromancer', count: 2, interval: 2.6, delayBeforeGroup: 2.5 },
          { enemyId: 'bone_archer', count: 3, interval: 1.8, delayBeforeGroup: 3.2 },
        ],
      },
    ],
  }),

  // ===========================================================================
  // TIER 2: LEVELS 6–10
  // ===========================================================================
  createLevel({
    levelNumber: 6,
    name: 'Thornwild Warpath',
    subtitle: 'Boss Encounter: Burn the Brood Nest and confront The Thornbound Matriarch.',
    enemyFaction: 'wild_horde',
    difficultyLabel: 'Boss Briar',
    difficultyPreset: 'standard',
    enemyFortressHp: 2100,
    enemyFortressDefenseDamage: 19,
    enemyFortressDefenseCooldown: 2.22,
    enemyFortressDefenseRange: 265,
    enemyWaveHpMultiplier: 0.99,
    enemyWaveDamageMultiplier: 0.96,
    initialStructures: [{ enemyId: 'brood_nest', x: 868 }],
    recommendedHint: 'Longbowmen & Healers support rooted troops while Tanks absorb Grasping Roots.',
    bossId: 'boss_thornbound_matriarch',
    fragments: { golem: 4, spearman: 5, longbowman: 4, berserker: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Skirmish Pack',
        subtitle: 'Goblin Raiders sprint ahead of the Brood Nest.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'goblin_raider', count: 6, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'beast_runner', count: 2, interval: 2.2, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Spawning Tide',
        subtitle: 'Swarm Beasts release Broodlings alongside Ravagers.',
        pauseBeforeWave: 4.8,
        groups: [
          { enemyId: 'swarm_beast', count: 2, interval: 3.2, delayBeforeGroup: 0 },
          { enemyId: 'pack_leader', count: 1, interval: 1.0, delayBeforeGroup: 1.0 },
          { enemyId: 'ravager', count: 3, interval: 1.8, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Thornbound Matriarch',
        subtitle: 'Watch for ground warnings before Grasping Roots erupt!',
        isBossWave: true,
        bossId: 'boss_thornbound_matriarch',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_thornbound_matriarch', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'ravager', count: 2, interval: 3.0, delayBeforeGroup: 2.4 },
          { enemyId: 'goblin_raider', count: 4, interval: 2.2, delayBeforeGroup: 4.2 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 7,
    name: 'Shattered Causeway',
    subtitle: 'Iron Legion shields escort Arcane Order Apprentices behind a Legion Watchtower.',
    enemyFaction: 'arcane_order',
    difficultyLabel: 'Combined Arms',
    difficultyPreset: 'standard',
    enemyFortressHp: 2250,
    enemyFortressDefenseDamage: 20,
    enemyFortressDefenseCooldown: 2.15,
    enemyFortressDefenseRange: 270,
    enemyWaveHpMultiplier: 1.01,
    enemyWaveDamageMultiplier: 0.98,
    initialStructures: [{ enemyId: 'legion_bastion', x: 861 }],
    recommendedHint: 'Use Cavalry or Assassins to dive Arcane casters behind Spellguards.',
    fragments: { cavalry: 5, archer: 4, greatsword: 4, executioner: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Steel & Runes',
        subtitle: 'Shieldbearers march ahead of Arcane Apprentices.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.2, delayBeforeGroup: 0 },
          { enemyId: 'arcane_apprentice', count: 3, interval: 1.7, delayBeforeGroup: 1.5 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Hexed Phalanx',
        subtitle: 'Spellguards block Mages while Hex Witches sap your damage.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'spellguard', count: 2, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 1, interval: 2.8, delayBeforeGroup: 1.2 },
          { enemyId: 'hex_witch', count: 2, interval: 2.6, delayBeforeGroup: 2.2 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Bastion Volley',
        subtitle: 'A War Machine and Arcane Warden bombard from range.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'spellguard', count: 1, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 1.4 },
          { enemyId: 'arcane_warden', count: 1, interval: 3.0, delayBeforeGroup: 2.4 },
          { enemyId: 'iron_commander', count: 1, interval: 1.0, delayBeforeGroup: 3.0 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 8,
    name: 'Broodmother Hollow',
    subtitle: 'Boss Encounter: Burn her Brood Nest and eliminate larvae before The Brood Queen’s swarm matures.',
    enemyFaction: 'wild_horde',
    difficultyLabel: 'Boss Swarm',
    difficultyPreset: 'standard',
    enemyFortressHp: 2400,
    enemyFortressDefenseDamage: 21,
    enemyFortressDefenseCooldown: 2.1,
    enemyFortressDefenseRange: 270,
    enemyWaveHpMultiplier: 1.03,
    enemyWaveDamageMultiplier: 1.00,
    initialStructures: [{ enemyId: 'brood_nest', x: 891 }],
    recommendedHint: 'Destroy Demonic Larvae quickly before they mature into fierce Ravagers!',
    bossId: 'boss_brood_queen',
    fragments: { spearman: 5, cavalry: 5, golem: 4, fire_sorcerer: 4 },
    relic: {
      relicName: 'Wildheart Banner',
      relicDescription: 'Troop deployment cooldowns recharge +12% faster in battle.',
      bonusTroopFragment: { troopId: 'spearman', amount: 6 },
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Hatchery Vanguard',
        subtitle: 'Raiders and Beast Runners defend the Queen’s outer nest.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'goblin_raider', count: 6, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'beast_runner', count: 3, interval: 1.9, delayBeforeGroup: 1.5 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Brood Escalation',
        subtitle: 'Swarm Beasts and Pack Leaders surge ahead of the Queen.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'pack_leader', count: 2, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'swarm_beast', count: 2, interval: 3.2, delayBeforeGroup: 1.0 },
          { enemyId: 'ravager', count: 3, interval: 1.8, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Brood Queen',
        subtitle: 'Slay maturing Demonic Larvae before they hatch into Ravagers!',
        isBossWave: true,
        bossId: 'boss_brood_queen',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_brood_queen', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'goblin_raider', count: 4, interval: 2.4, delayBeforeGroup: 2.5 },
          { enemyId: 'beast_runner', count: 2, interval: 3.4, delayBeforeGroup: 4.5 },
        ],
      },
    ],
  }),

  // ===========================================================================
  // CHAPTER 3 (LEVELS 9–12): DEMON ASSAULT
  // ===========================================================================
  createLevel({
    levelNumber: 9,
    name: 'Feral Ambush',
    subtitle: 'Twin Brood Nests and charging Beast Runners threaten your backline.',
    enemyFaction: 'wild_horde',
    difficultyLabel: 'Twin Nests',
    difficultyPreset: 'standard',
    enemyFortressHp: 2560,
    enemyFortressDefenseDamage: 22,
    enemyFortressDefenseCooldown: 2.04,
    enemyFortressDefenseRange: 275,
    enemyWaveHpMultiplier: 1.05,
    enemyWaveDamageMultiplier: 1.02,
    initialStructures: [
      { enemyId: 'brood_nest', x: 815 },
      { enemyId: 'brood_nest', x: 944 },
    ],
    recommendedHint: 'Protect Healers & Archers with Spearmen against Beast Runner flanks.',
    fragments: { spearman: 5, cavalry: 4, golem: 4, blade_dancer: 4 },
    waves: [
      {
        waveNumber: 1,
        title: 'Ambush Claws',
        subtitle: 'Beast Runners dash past early raiders.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'goblin_raider', count: 6, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'beast_runner', count: 3, interval: 1.8, delayBeforeGroup: 1.4 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Swarm Packs',
        subtitle: 'Pack Leaders sprint with Swarm Beasts and Ravagers.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'pack_leader', count: 2, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'swarm_beast', count: 2, interval: 3.2, delayBeforeGroup: 1.0 },
          { enemyId: 'ravager', count: 4, interval: 1.6, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Horde Stampede',
        subtitle: 'An overwhelming rush tests your frontline sustain.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'swarm_beast', count: 3, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'pack_leader', count: 2, interval: 2.6, delayBeforeGroup: 1.0 },
          { enemyId: 'beast_runner', count: 4, interval: 1.6, delayBeforeGroup: 2.0 },
          { enemyId: 'ravager', count: 3, interval: 1.7, delayBeforeGroup: 3.0 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 10,
    name: 'Oathbreaker’s Bastion',
    subtitle: 'Boss Encounter: Break the Iron Gate and defeat the fallen six-horned knight, The Oathbreaker.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Boss Knight',
    difficultyPreset: 'standard',
    enemyFortressHp: 2720,
    enemyFortressDefenseDamage: 24,
    enemyFortressDefenseCooldown: 1.98,
    enemyFortressDefenseRange: 278,
    enemyWaveHpMultiplier: 1.07,
    enemyWaveDamageMultiplier: 1.04,
    initialStructures: [{ enemyId: 'legion_bastion', x: 891 }],
    recommendedHint: 'Heal or shield troops targeted by Execution Mark; Tanks nearby reduce the impact!',
    bossId: 'boss_oathbreaker',
    fragments: { greatsword: 6, healer: 5, tank: 5, executioner: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Fallen Vanguard',
        subtitle: 'Shieldbearers and Soldiers lock the outer gate.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 5, interval: 1.5, delayBeforeGroup: 1.2 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Iron Phalanx',
        subtitle: 'A Commander rallies Brutes and War Machines across the road.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_commander', count: 1, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 2, interval: 2.6, delayBeforeGroup: 1.0 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Oathbreaker',
        subtitle: 'Guard marked allies when the Execution Mark flares!',
        isBossWave: true,
        bossId: 'boss_oathbreaker',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_oathbreaker', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'shieldbearer', count: 1, interval: 3.2, delayBeforeGroup: 2.5 },
          { enemyId: 'iron_soldier', count: 2, interval: 2.8, delayBeforeGroup: 4.5 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 11,
    name: 'Obsidian Bastion',
    subtitle: 'Twin Legion Ballista Towers guard heavy Brutes and siege batteries.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Double Watchtowers',
    difficultyPreset: 'standard',
    enemyFortressHp: 2880,
    enemyFortressDefenseDamage: 25,
    enemyFortressDefenseCooldown: 1.92,
    enemyFortressDefenseRange: 280,
    enemyWaveHpMultiplier: 1.09,
    enemyWaveDamageMultiplier: 1.06,
    initialStructures: [
      { enemyId: 'legion_bastion', x: 793 },
      { enemyId: 'legion_bastion', x: 940 },
    ],
    recommendedHint: 'Pair Siege Carts with Tanks & Mages to break both towers.',
    fragments: { tank: 5, siege_engine: 5, swordsman: 5, ice_mage: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Outer Curtain',
        subtitle: 'Shieldbearers lock shields in front of the twin towers.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'iron_soldier', count: 5, interval: 1.5, delayBeforeGroup: 1.2 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Heavy Siege Line',
        subtitle: 'Commanders boost Brutes and War Machines.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_commander', count: 1, interval: 3.0, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 2, interval: 2.6, delayBeforeGroup: 1.0 },
          { enemyId: 'war_machine', count: 1, interval: 2.7, delayBeforeGroup: 2.2 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Citadel Counterattack',
        subtitle: 'A dense column of armored Legionnaires marches out.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'iron_brute', count: 2, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'shieldbearer', count: 2, interval: 2.1, delayBeforeGroup: 1.0 },
          { enemyId: 'iron_commander', count: 1, interval: 1.0, delayBeforeGroup: 2.0 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 2.8 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 12,
    name: 'Ashen Barrow',
    subtitle: 'Boss Encounter: Shatter the Bone Obelisk and overthrow The Grave King.',
    enemyFaction: 'undead',
    difficultyLabel: 'Boss Dreadguard',
    difficultyPreset: 'standard',
    enemyFortressHp: 3040,
    enemyFortressDefenseDamage: 26,
    enemyFortressDefenseCooldown: 1.88,
    enemyFortressDefenseRange: 282,
    enemyWaveHpMultiplier: 1.11,
    enemyWaveDamageMultiplier: 1.08,
    initialStructures: [{ enemyId: 'bone_obelisk', x: 895 }],
    recommendedHint: 'Burst down The Grave King cleanly; his reclaimed undead fade after a short time.',
    bossId: 'boss_grave_king',
    fragments: { assassin: 6, healer: 5, mage: 5, necromancer: 5 },
    relic: {
      relicName: 'Sunfire Ward',
      relicDescription: 'Bastion rampart ballista deals +15% defensive damage.',
      bonusTroopFragment: { troopId: 'assassin', amount: 6 },
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Restless Bones',
        subtitle: 'Skeleton Warriors and Bone Archers guard the Barrow.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'skeleton_warrior', count: 5, interval: 1.5, delayBeforeGroup: 0 },
          { enemyId: 'bone_archer', count: 3, interval: 1.8, delayBeforeGroup: 1.8 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Undying Phalanx',
        subtitle: 'Grave Knights and Revenants shield Necromancers.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'grave_knight', count: 2, interval: 2.6, delayBeforeGroup: 0 },
          { enemyId: 'revenant', count: 2, interval: 2.6, delayBeforeGroup: 1.2 },
          { enemyId: 'necromancer', count: 2, interval: 2.5, delayBeforeGroup: 2.4 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Grave King',
        subtitle: 'Shatter Soul Aegis and withstand Soul Reclamation!',
        isBossWave: true,
        bossId: 'boss_grave_king',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_grave_king', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'grave_knight', count: 1, interval: 3.4, delayBeforeGroup: 2.8 },
          { enemyId: 'bone_archer', count: 2, interval: 3.0, delayBeforeGroup: 4.8 },
        ],
      },
    ],
  }),

  // ===========================================================================
  // CHAPTER 4 (LEVELS 13–16): UNDERWORLD INVASION
  // ===========================================================================
  createLevel({
    levelNumber: 13,
    name: 'Blighted Ossuary',
    subtitle: 'Twin Bone Obelisks raise an endless skeletal host backed by Revenants.',
    enemyFaction: 'undead',
    difficultyLabel: 'Twin Obelisks',
    difficultyPreset: 'siege',
    enemyFortressHp: 3100,
    enemyFortressDefenseDamage: 27,
    enemyFortressDefenseCooldown: 1.84,
    enemyFortressDefenseRange: 285,
    enemyWaveHpMultiplier: 1.12,
    enemyWaveDamageMultiplier: 1.10,
    initialStructures: [
      { enemyId: 'bone_obelisk', x: 796 },
      { enemyId: 'bone_obelisk', x: 948 },
    ],
    recommendedHint: 'Siege Carts shred both Bone Obelisks before their skeletal summons overwhelm you.',
    fragments: { mage: 5, siege_engine: 5, tank: 5, necromancer: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Awakened Crypt',
        subtitle: 'Skeletons and Bone Archers march between the obelisks.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'skeleton_warrior', count: 5, interval: 1.4, delayBeforeGroup: 0 },
          { enemyId: 'bone_archer', count: 3, interval: 1.8, delayBeforeGroup: 1.6 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Dread Knights',
        subtitle: 'Armored Grave Knights protect dual Necromancers.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'grave_knight', count: 2, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'necromancer', count: 2, interval: 2.6, delayBeforeGroup: 1.5 },
          { enemyId: 'revenant', count: 2, interval: 2.8, delayBeforeGroup: 2.6 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Endless Barrow',
        subtitle: 'Revenants march alongside raised skeletons and marksmen.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'revenant', count: 3, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'grave_knight', count: 2, interval: 2.6, delayBeforeGroup: 1.4 },
          { enemyId: 'necromancer', count: 1, interval: 2.5, delayBeforeGroup: 2.4 },
          { enemyId: 'bone_archer', count: 3, interval: 1.6, delayBeforeGroup: 3.0 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 14,
    name: 'Reaper’s Crossing',
    subtitle: 'Boss Encounter: Breach the Iron-and-Bone towers and survive The Hollow Reaper’s sweeping scythe.',
    enemyFaction: 'undead',
    difficultyLabel: 'Boss Scythe',
    difficultyPreset: 'siege',
    enemyFortressHp: 3200,
    enemyFortressDefenseDamage: 28,
    enemyFortressDefenseCooldown: 1.8,
    enemyFortressDefenseRange: 286,
    enemyWaveHpMultiplier: 1.14,
    enemyWaveDamageMultiplier: 1.12,
    initialStructures: [
      { enemyId: 'legion_bastion', x: 800 },
      { enemyId: 'bone_obelisk', x: 937 },
    ],
    recommendedHint: 'Tanks & Longbowmen spacing reduce damage from The Hollow Reaper’s lane-wide Reaping Sweep!',
    bossId: 'boss_hollow_reaper',
    fragments: { healer: 6, cavalry: 6, longbowman: 5, stormcaller: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Grim Vanguard',
        subtitle: 'Shieldbearers and Skeleton Warriors advance together.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.2, delayBeforeGroup: 0 },
          { enemyId: 'skeleton_warrior', count: 5, interval: 1.5, delayBeforeGroup: 1.0 },
          { enemyId: 'bone_archer', count: 3, interval: 1.8, delayBeforeGroup: 2.2 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Siege of Dread',
        subtitle: 'A War Machine shells your line behind Revenants and Brutes.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_brute', count: 2, interval: 2.6, delayBeforeGroup: 0 },
          { enemyId: 'revenant', count: 2, interval: 2.5, delayBeforeGroup: 1.2 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 2.2 },
          { enemyId: 'necromancer', count: 1, interval: 1.0, delayBeforeGroup: 3.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Hollow Reaper',
        subtitle: 'Brace heavy shields when the crimson lane sweep winds up!',
        isBossWave: true,
        bossId: 'boss_hollow_reaper',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_hollow_reaper', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'grave_knight', count: 1, interval: 3.2, delayBeforeGroup: 2.5 },
          { enemyId: 'bone_archer', count: 2, interval: 3.0, delayBeforeGroup: 4.8 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 15,
    name: 'Hexed Marsh',
    subtitle: 'An Arcane Rift Pylon blasts AoE bolts while Rift Creatures blink onto your backline.',
    enemyFaction: 'arcane_order',
    difficultyLabel: 'Rift & Horde',
    difficultyPreset: 'siege',
    enemyFortressHp: 3320,
    enemyFortressDefenseDamage: 29,
    enemyFortressDefenseCooldown: 1.76,
    enemyFortressDefenseRange: 290,
    enemyWaveHpMultiplier: 1.15,
    enemyWaveDamageMultiplier: 1.14,
    initialStructures: [
      { enemyId: 'arcane_pylon', x: 815 },
      { enemyId: 'brood_nest', x: 944 },
    ],
    recommendedHint: 'Keep Spearmen & Greatswords near your midline to punish blinking Rift Creatures.',
    fragments: { assassin: 6, archer: 6, greatsword: 5, druid: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Rift Skirmish',
        subtitle: 'Rift Creatures blink forward alongside Goblin Raiders.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'goblin_raider', count: 5, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'rift_creature', count: 2, interval: 2.3, delayBeforeGroup: 1.5 },
          { enemyId: 'arcane_apprentice', count: 3, interval: 1.7, delayBeforeGroup: 2.5 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Hexing Tide',
        subtitle: 'Hex Witches curse frontliners while Ravagers cleave.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'spellguard', count: 2, interval: 2.3, delayBeforeGroup: 0 },
          { enemyId: 'ravager', count: 3, interval: 1.9, delayBeforeGroup: 1.2 },
          { enemyId: 'hex_witch', count: 2, interval: 2.4, delayBeforeGroup: 2.0 },
          { enemyId: 'rift_creature', count: 2, interval: 2.5, delayBeforeGroup: 3.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Arcane Stampede',
        subtitle: 'Arcane Wardens and Pack Leaders coordinate a relentless push.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'pack_leader', count: 2, interval: 2.6, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 2.2, delayBeforeGroup: 0.9 },
          { enemyId: 'arcane_warden', count: 2, interval: 2.6, delayBeforeGroup: 1.8 },
          { enemyId: 'rift_creature', count: 3, interval: 2.2, delayBeforeGroup: 2.6 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 16,
    name: 'Riftgate Approach',
    subtitle: 'Boss Encounter: Shatter twin Arcane Pylons and endure The Abyssal Tyrant’s Gravitational Rupture.',
    enemyFaction: 'arcane_order',
    difficultyLabel: 'Boss Abyssal',
    difficultyPreset: 'siege',
    enemyFortressHp: 3450,
    enemyFortressDefenseDamage: 30,
    enemyFortressDefenseCooldown: 1.72,
    enemyFortressDefenseRange: 290,
    enemyWaveHpMultiplier: 1.16,
    enemyWaveDamageMultiplier: 1.16,
    initialStructures: [
      { enemyId: 'arcane_pylon', x: 796 },
      { enemyId: 'arcane_pylon', x: 948 },
    ],
    recommendedHint: 'Golems & Tanks anchor against Gravitational Rupture while Longbowmen fire safely from afar.',
    bossId: 'boss_abyssal_tyrant',
    fragments: { archer: 6, cavalry: 7, golem: 5, stormcaller: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Astral Screen',
        subtitle: 'Spellguards shield Arcane Apprentices beneath the pylons.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'spellguard', count: 3, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'arcane_apprentice', count: 5, interval: 1.4, delayBeforeGroup: 1.4 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Void Flanking',
        subtitle: 'Rift Creatures blink forward while Hex Witches weaken your tanks.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'rift_creature', count: 4, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 2.4, delayBeforeGroup: 1.2 },
          { enemyId: 'hex_witch', count: 2, interval: 2.4, delayBeforeGroup: 2.4 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Abyssal Tyrant',
        subtitle: 'Watch the purple gravity well before his core detonates!',
        isBossWave: true,
        bossId: 'boss_abyssal_tyrant',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_abyssal_tyrant', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 3.2, delayBeforeGroup: 2.8 },
          { enemyId: 'arcane_apprentice', count: 3, interval: 3.0, delayBeforeGroup: 4.8 },
        ],
      },
    ],
  }),

  // ===========================================================================
  // CHAPTER 5 (LEVELS 17–20): FINAL WAR
  // ===========================================================================
  createLevel({
    levelNumber: 17,
    name: 'Iron & Sorcery',
    subtitle: 'War Machines and Arcane Wardens bombard from behind Legion & Arcane towers.',
    enemyFaction: 'iron_legion',
    difficultyLabel: 'Siege Conclave',
    difficultyPreset: 'siege',
    enemyFortressHp: 3580,
    enemyFortressDefenseDamage: 31,
    enemyFortressDefenseCooldown: 1.68,
    enemyFortressDefenseRange: 292,
    enemyWaveHpMultiplier: 1.18,
    enemyWaveDamageMultiplier: 1.18,
    initialStructures: [
      { enemyId: 'legion_bastion', x: 789 },
      { enemyId: 'arcane_pylon', x: 940 },
    ],
    recommendedHint: 'Balance Mages for Iron Brutes and Archers/Assassins for Arcane Wardens.',
    fragments: { tank: 6, golem: 5, swordsman: 7, fire_sorcerer: 5 },
    waves: [
      {
        waveNumber: 1,
        title: 'Ward & Shield',
        subtitle: 'Shieldbearers and Spellguards interlock shields.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 2.4, delayBeforeGroup: 1.2 },
          { enemyId: 'arcane_apprentice', count: 4, interval: 1.5, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Artillery Barrage',
        subtitle: 'Iron Brutes and Rift Creatures clear space for War Machines.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_brute', count: 2, interval: 2.5, delayBeforeGroup: 0 },
          { enemyId: 'rift_creature', count: 3, interval: 2.2, delayBeforeGroup: 1.2 },
          { enemyId: 'war_machine', count: 1, interval: 2.5, delayBeforeGroup: 2.2 },
          { enemyId: 'hex_witch', count: 2, interval: 2.4, delayBeforeGroup: 3.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Legion Conclave',
        subtitle: 'Commanders boost armored ranks while Wardens rain AoE spells.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'iron_commander', count: 2, interval: 2.8, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 2, interval: 2.5, delayBeforeGroup: 1.0 },
          { enemyId: 'arcane_warden', count: 2, interval: 2.5, delayBeforeGroup: 1.8 },
          { enemyId: 'war_machine', count: 1, interval: 2.6, delayBeforeGroup: 2.8 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 18,
    name: 'Astral Spire',
    subtitle: 'Boss Encounter: Shatter twin Rift Pylons and survive The Storm Wyrm’s Tempest Beam!',
    enemyFaction: 'arcane_order',
    difficultyLabel: 'Boss Wyrm',
    difficultyPreset: 'siege',
    enemyFortressHp: 3720,
    enemyFortressDefenseDamage: 32,
    enemyFortressDefenseCooldown: 1.64,
    enemyFortressDefenseRange: 295,
    enemyWaveHpMultiplier: 1.19,
    enemyWaveDamageMultiplier: 1.20,
    initialStructures: [
      { enemyId: 'arcane_pylon', x: 819 },
      { enemyId: 'arcane_pylon', x: 956 },
    ],
    recommendedHint: 'Archers & Turrets hit The Storm Wyrm mid-air; punish it when it lands and read Tempest Beam lines!',
    bossId: 'boss_storm_wyrm',
    fragments: { archer: 6, longbowman: 6, healer: 5, stormcaller: 6 },
    waves: [
      {
        waveNumber: 1,
        title: 'Astral Threshold',
        subtitle: 'Spellguards shield Arcane Apprentices beneath twin pylons.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'spellguard', count: 3, interval: 2.0, delayBeforeGroup: 0 },
          { enemyId: 'arcane_apprentice', count: 5, interval: 1.4, delayBeforeGroup: 1.2 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Rift Conclave',
        subtitle: 'Rift Creatures blink forward while Arcane Wardens and Hex Witches cast.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'spellguard', count: 2, interval: 2.3, delayBeforeGroup: 0 },
          { enemyId: 'rift_creature', count: 4, interval: 2.0, delayBeforeGroup: 1.0 },
          { enemyId: 'arcane_warden', count: 2, interval: 2.5, delayBeforeGroup: 2.0 },
          { enemyId: 'hex_witch', count: 2, interval: 2.2, delayBeforeGroup: 3.0 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Storm Wyrm',
        subtitle: 'Read the charged lightning corridor before Tempest Beam fires!',
        isBossWave: true,
        bossId: 'boss_storm_wyrm',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_storm_wyrm', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 3.2, delayBeforeGroup: 2.8 },
          { enemyId: 'arcane_apprentice', count: 3, interval: 3.0, delayBeforeGroup: 4.8 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 19,
    name: 'Dread Conclave',
    subtitle: 'All three defensive towers stand guard ahead of the final citadel.',
    enemyFaction: 'undead',
    difficultyLabel: 'Three-Tower Gauntlet',
    difficultyPreset: 'siege',
    enemyFortressHp: 3900,
    enemyFortressDefenseDamage: 32,
    enemyFortressDefenseCooldown: 1.6,
    enemyFortressDefenseRange: 298,
    enemyWaveHpMultiplier: 1.21,
    enemyWaveDamageMultiplier: 1.22,
    initialStructures: [
      { enemyId: 'legion_bastion', x: 747 },
      { enemyId: 'bone_obelisk', x: 865 },
      { enemyId: 'arcane_pylon', x: 978 },
    ],
    recommendedHint: 'Siege Carts, Tanks, Healers & Mages are vital to break all three towers.',
    fragments: { siege_engine: 7, mage: 5, healer: 6, necromancer: 6 },
    waves: [
      {
        waveNumber: 1,
        title: 'Outer Sentinels',
        subtitle: 'Shieldbearers, Skeletons, and Spellguards defend the first tower.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'shieldbearer', count: 2, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 2.1, delayBeforeGroup: 1.0 },
          { enemyId: 'skeleton_warrior', count: 4, interval: 1.5, delayBeforeGroup: 1.6 },
          { enemyId: 'bone_archer', count: 3, interval: 1.7, delayBeforeGroup: 2.5 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Undying Siege',
        subtitle: 'Revenants, Iron Brutes, and Necromancers surge from the monolith.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'iron_brute', count: 2, interval: 2.4, delayBeforeGroup: 0 },
          { enemyId: 'revenant', count: 2, interval: 2.3, delayBeforeGroup: 1.0 },
          { enemyId: 'necromancer', count: 2, interval: 2.4, delayBeforeGroup: 2.0 },
          { enemyId: 'war_machine', count: 1, interval: 2.5, delayBeforeGroup: 2.8 },
        ],
      },
      {
        waveNumber: 3,
        title: 'High Conclave',
        subtitle: 'Iron Commanders rally Grave Knights, Rift Creatures, and Wardens.',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'iron_commander', count: 2, interval: 2.6, delayBeforeGroup: 0 },
          { enemyId: 'grave_knight', count: 2, interval: 2.4, delayBeforeGroup: 1.0 },
          { enemyId: 'rift_creature', count: 3, interval: 2.1, delayBeforeGroup: 1.8 },
          { enemyId: 'arcane_warden', count: 2, interval: 2.4, delayBeforeGroup: 2.6 },
        ],
      },
    ],
  }),

  createLevel({
    levelNumber: 20,
    name: 'The Black Gate',
    subtitle: 'Final Boss: Shatter the twin Rift Pylons and overthrow The Sovereign of the Black Gate across three phases!',
    enemyFaction: 'arcane_order',
    difficultyLabel: 'Final Boss Apex',
    difficultyPreset: 'siege',
    enemyFortressHp: 4080,
    enemyFortressDefenseDamage: 33,
    enemyFortressDefenseCooldown: 1.58,
    enemyFortressDefenseRange: 300,
    enemyWaveHpMultiplier: 1.22,
    enemyWaveDamageMultiplier: 1.24,
    initialStructures: [
      { enemyId: 'arcane_pylon', x: 819 },
      { enemyId: 'arcane_pylon', x: 956 },
    ],
    recommendedHint: 'Hold Healers & Tanks for Phase 2 Black Gate summons and Phase 3 Eclipse Cataclysm!',
    bossId: 'boss_black_gate_sovereign',
    fragments: { greatsword: 6, longbowman: 6, golem: 5, healer: 5, executioner: 6, fire_sorcerer: 6 },
    relic: {
      relicName: 'Stormforged Crown',
      relicDescription: 'All Vanguard troops gain +6% Max HP across every battle.',
      bonusTroopFragment: { troopId: 'golem', amount: 8 },
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Outer Gatekeepers',
        subtitle: 'Spellguards and Iron Brutes defend the approaches to the Black Gate.',
        pauseBeforeWave: 1.2,
        groups: [
          { enemyId: 'spellguard', count: 2, interval: 2.1, delayBeforeGroup: 0 },
          { enemyId: 'iron_brute', count: 2, interval: 2.4, delayBeforeGroup: 1.2 },
          { enemyId: 'arcane_apprentice', count: 4, interval: 1.5, delayBeforeGroup: 2.0 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Abyssal Vanguard',
        subtitle: 'Rift Creatures and Arcane Wardens herald the Overlord’s arrival.',
        pauseBeforeWave: 5.0,
        groups: [
          { enemyId: 'spellguard', count: 2, interval: 2.3, delayBeforeGroup: 0 },
          { enemyId: 'rift_creature', count: 3, interval: 2.1, delayBeforeGroup: 1.0 },
          { enemyId: 'arcane_warden', count: 2, interval: 2.4, delayBeforeGroup: 2.0 },
          { enemyId: 'hex_witch', count: 2, interval: 2.3, delayBeforeGroup: 2.8 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Sovereign of the Black Gate',
        subtitle: 'Three-phase final confrontation: beware the Black Gate and Eclipse Cataclysm!',
        isBossWave: true,
        bossId: 'boss_black_gate_sovereign',
        pauseBeforeWave: 5.5,
        groups: [
          { enemyId: 'boss_black_gate_sovereign', count: 1, interval: 1.0, delayBeforeGroup: 0 },
          { enemyId: 'spellguard', count: 2, interval: 3.0, delayBeforeGroup: 2.5 },
          { enemyId: 'arcane_apprentice', count: 2, interval: 3.0, delayBeforeGroup: 4.5 },
        ],
      },
    ],
  }),
];

export const CAMPAIGN_STAGES: StageDefinition[] = GAME_LEVELS;

const LEGACY_STAGE_MAP: Record<string, number> = {
  stage_iron_legion: 4,
  stage_wild_horde: 8,
  stage_undead: 12,
  stage_arcane_order: 20,
};

export function getLevelByNumber(levelNumber: number): StageDefinition {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelNumber)));
  return GAME_LEVELS[clamped - 1] ?? GAME_LEVELS[0];
}

export function getStageById(stageId: string): StageDefinition {
  const direct = GAME_LEVELS.find((s) => s.id === stageId);
  if (direct) return direct;
  const legacyNum = LEGACY_STAGE_MAP[stageId];
  if (legacyNum) return getLevelByNumber(legacyNum);
  return GAME_LEVELS[0];
}
