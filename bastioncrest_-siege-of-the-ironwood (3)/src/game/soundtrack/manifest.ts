import type { BossId } from '../types';

export type MusicIntensityStage = 'A' | 'B' | 'C';

export type SoundtrackTrackId =
  // Screen & State Tracks
  | 'screen_menu'
  | 'screen_vanguard'
  | 'screen_victory'
  | 'screen_defeat'
  // 20 Campaign Level Tracks
  | 'level_1'
  | 'level_2'
  | 'level_3'
  | 'level_4'
  | 'level_5'
  | 'level_6'
  | 'level_7'
  | 'level_8'
  | 'level_9'
  | 'level_10'
  | 'level_11'
  | 'level_12'
  | 'level_13'
  | 'level_14'
  | 'level_15'
  | 'level_16'
  | 'level_17'
  | 'level_18'
  | 'level_19'
  | 'level_20'
  // 10 Unique Boss Tracks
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

export type SoundtrackCategory = 'screen' | 'level' | 'boss';

export interface SoundtrackStemManifest {
  /** Base loopable stem (Stage A: Opening battle / full mix for single-layer tracks) */
  stageA: string;
  /** Developing battle additive stem (Stage B: drums, bass, inner orchestra) */
  stageB?: string;
  /** Major confrontation additive stem (Stage C: brass, soaring leads, full percussion) */
  stageC?: string;
}

export interface SoundtrackAssetEntry {
  id: SoundtrackTrackId;
  title: string;
  subtitle: string;
  category: SoundtrackCategory;
  stageNumber?: number;
  bossId?: BossId;
  keySignature: string;
  bpm: number;
  beatsPerBar: 3 | 4;
  loopBars: number;
  loopDurationSec: number;
  /** Seamless loop start offset in seconds (for optional intro tails on recorded masters) */
  loopStartSec: number;
  /** Target streaming format when external studio masters are supplied */
  preferredFormat: 'ogg' | 'm4a';
  /** Suggested production asset directory relative to public/ */
  basePath: string;
  /** Whether this track supports synchronized 3-stage dynamic layers */
  dynamicLayers: boolean;
  /** Expected stem filenames if real recorded masters are produced */
  stems: SoundtrackStemManifest;
  /** Whether pre-recorded audio masters are currently bundled in the repo */
  bundledAssetAvailable: false;
  /** Active runtime playback source used today */
  activeSource: 'procedural_orchestral_synth';
  creativeBrief: string;
}

function makeDuration(bpm: number, beatsPerBar: 3 | 4, loopBars: number): number {
  return Number((((60 / bpm) * beatsPerBar) * loopBars).toFixed(2));
}

function levelEntry(
  stageNumber: number,
  title: string,
  subtitle: string,
  keySignature: string,
  bpm: number,
  beatsPerBar: 3 | 4,
  loopBars: number,
  creativeBrief: string
): SoundtrackAssetEntry {
  const id = `level_${stageNumber}` as SoundtrackTrackId;
  const padded = String(stageNumber).padStart(2, '0');
  const basePath = `/audio/music/levels/lvl_${padded}`;
  return {
    id,
    title,
    subtitle,
    category: 'level',
    stageNumber,
    keySignature,
    bpm,
    beatsPerBar,
    loopBars,
    loopDurationSec: makeDuration(bpm, beatsPerBar, loopBars),
    loopStartSec: 0,
    preferredFormat: 'ogg',
    basePath,
    dynamicLayers: true,
    stems: {
      stageA: `${basePath}_stage_a.ogg`,
      stageB: `${basePath}_stage_b.ogg`,
      stageC: `${basePath}_stage_c.ogg`,
    },
    bundledAssetAvailable: false,
    activeSource: 'procedural_orchestral_synth',
    creativeBrief,
  };
}

function bossEntry(
  bossId: BossId,
  stageNumber: number,
  title: string,
  subtitle: string,
  keySignature: string,
  bpm: number,
  beatsPerBar: 3 | 4,
  loopBars: number,
  creativeBrief: string
): SoundtrackAssetEntry {
  const basePath = `/audio/music/bosses/${bossId}`;
  return {
    id: bossId,
    title,
    subtitle,
    category: 'boss',
    stageNumber,
    bossId,
    keySignature,
    bpm,
    beatsPerBar,
    loopBars,
    loopDurationSec: makeDuration(bpm, beatsPerBar, loopBars),
    loopStartSec: 0,
    preferredFormat: 'ogg',
    basePath,
    dynamicLayers: false,
    stems: {
      stageA: `${basePath}_loop.ogg`,
    },
    bundledAssetAvailable: false,
    activeSource: 'procedural_orchestral_synth',
    creativeBrief,
  };
}

function screenEntry(
  id: Extract<SoundtrackTrackId, 'screen_menu' | 'screen_vanguard' | 'screen_victory' | 'screen_defeat'>,
  title: string,
  subtitle: string,
  keySignature: string,
  bpm: number,
  beatsPerBar: 3 | 4,
  loopBars: number,
  creativeBrief: string
): SoundtrackAssetEntry {
  const slug = id.replace('screen_', '');
  const basePath = `/audio/music/screens/${slug}`;
  return {
    id,
    title,
    subtitle,
    category: 'screen',
    keySignature,
    bpm,
    beatsPerBar,
    loopBars,
    loopDurationSec: makeDuration(bpm, beatsPerBar, loopBars),
    loopStartSec: 0,
    preferredFormat: 'ogg',
    basePath,
    dynamicLayers: false,
    stems: {
      stageA: `${basePath}_loop.ogg`,
    },
    bundledAssetAvailable: false,
    activeSource: 'procedural_orchestral_synth',
    creativeBrief,
  };
}

/**
 * Authoritative Soundtrack Manifest for all 34 Bastioncrest instrumental tracks:
 * - 4 Screen Themes (Main Menu, Vanguard, Victory, Defeat)
 * - 20 Unique Campaign Level Themes (each with 3 dynamic battle intensity layers)
 * - 10 Unique Boss Encounter Themes
 *
 * NOTE: No pre-recorded .ogg/.m4a master files are bundled in this repository yet.
 * At runtime, SoundtrackEngine synthesizes every track as an original layered
 * modern Japanese fantasy RPG orchestral arrangement. Drop matching studio stems
 * at the basePath filenames below to enable seamless hybrid file streaming.
 */
export const SOUNDTRACK_MANIFEST: Readonly<Record<SoundtrackTrackId, SoundtrackAssetEntry>> = {
  // === SCREEN THEMES ===
  screen_menu: screenEntry(
    'screen_menu',
    'Legacy of the Ironwood',
    'Main Menu Theme',
    'F Major / D Minor',
    86,
    4,
    8,
    'Majestic modern Japanese fantasy RPG main theme with warm piano, soaring strings, shimmering celesta, and noble horn swells.'
  ),
  screen_vanguard: screenEntry(
    'screen_vanguard',
    'The Call to Arms',
    'Vanguard Roster Theme',
    'D Major',
    118,
    4,
    8,
    'Confident orchestral preparation theme with energetic modern pulse, warm piano chords, bright string ostinatos, and heroic brass.'
  ),
  screen_victory: screenEntry(
    'screen_victory',
    'A Kingdom Reborn',
    'Victory Theme',
    'G Major',
    98,
    4,
    8,
    'Uplifting emotional orchestral resolution with glowing piano, sweeping strings, radiant bells, and triumphant warm brass.'
  ),
  screen_defeat: screenEntry(
    'screen_defeat',
    'Fallen Banners',
    'Defeat Theme',
    'C Minor',
    68,
    4,
    8,
    'Restrained emotional solo piano, mournful low strings, and soft shimmering atmosphere — solemn without despair.'
  ),

  // === 20 UNIQUE CAMPAIGN LEVEL THEMES ===
  level_1: levelEntry(
    1,
    'A New Beginning',
    'Level 1 · Ironwood Gate',
    'C Major / A Minor',
    108,
    4,
    8,
    'Warm piano, delicate strings, atmospheric synthesizers, and a welcoming fantasy adventure melody.'
  ),
  level_2: levelEntry(
    2,
    'The Forgotten Frontier',
    'Level 2 · Outrider Crossing',
    'G Major / E Minor',
    116,
    4,
    8,
    'Flowing orchestral strings, rhythmic piano arpeggios, and subtle modern percussion.'
  ),
  level_3: levelEntry(
    3,
    'Beyond the Mountains',
    'Level 3 · Legion Watchroad',
    'D Major / B Minor',
    122,
    4,
    8,
    'Expansive strings, pulsing modern synthesizers, and a bright cinematic melodic progression.'
  ),
  level_4: levelEntry(
    4,
    'Whispers in the Dark',
    'Level 4 · Ironwood Bastion',
    'A Minor',
    102,
    4,
    8,
    'Mysterious piano motifs, brooding low strings, and airy electronic textures.'
  ),
  level_5: levelEntry(
    5,
    'The First Great War',
    'Level 5 · Ashpine Necropolis',
    'E Minor',
    128,
    4,
    8,
    'Powerful orchestral strings, heroic melodies, and rhythmic cinematic drums.'
  ),
  level_6: levelEntry(
    6,
    'Kingdom of Ash',
    'Level 6 · Thornwild Warpath',
    'D Minor',
    98,
    4,
    8,
    'Emotional piano, darker orchestral harmony, and restrained electronic percussion.'
  ),
  level_7: levelEntry(
    7,
    'The Crimson Horizon',
    'Level 7 · Shattered Causeway',
    'F Minor',
    124,
    4,
    8,
    'Dark synthesizers, dramatic strings, and progressively stronger cinematic percussion.'
  ),
  level_8: levelEntry(
    8,
    'Shadows of the Fallen',
    'Level 8 · Broodmother Hollow',
    'B Minor',
    92,
    4,
    8,
    'Haunting piano, echoing atmospheric layers, and mysterious orchestral harmonies.'
  ),
  level_9: levelEntry(
    9,
    'March of the Iron Kingdom',
    'Level 9 · Feral Ambush',
    'C Minor',
    130,
    4,
    8,
    'Driving orchestral rhythms, heroic brass fanfares, and tight low string ostinatos.'
  ),
  level_10: levelEntry(
    10,
    'The Last Stronghold',
    'Level 10 · Oathbreaker’s Bastion',
    'G Minor',
    120,
    4,
    8,
    'Grand cinematic orchestration, emotional JRPG melody, and powerful battle percussion.'
  ),
  level_11: levelEntry(
    11,
    'Frozen Memories',
    'Level 11 · Obsidian Bastion',
    'E Major / C# Minor',
    96,
    4,
    8,
    'Crystal-clear emotional piano, shimmering electronic bell textures, and sweeping strings.'
  ),
  level_12: levelEntry(
    12,
    'The Cursed Dominion',
    'Level 12 · Ashen Barrow',
    'C# Minor',
    114,
    4,
    8,
    'Dark orchestral textures, ominous synth/cello bass, and dramatic cinematic hits.'
  ),
  level_13: levelEntry(
    13,
    'Echoes of Eternity',
    'Level 13 · Blighted Ossuary',
    'A Major / F# Minor',
    104,
    4,
    8,
    'Emotional flowing piano, layered strings, and nostalgic atmospheric electronics.'
  ),
  level_14: levelEntry(
    14,
    'The Demon Gate',
    'Level 14 · Reaper’s Crossing',
    'D Phrygian / D Minor',
    134,
    4,
    8,
    'Powerful percussion, dark pulsing synthesizers, and aggressive orchestral string movement.'
  ),
  level_15: levelEntry(
    15,
    'The Crown of Kings',
    'Level 15 · Hexed Marsh',
    'Bb Major / G Minor',
    116,
    4,
    8,
    'Majestic brass, emotional sweeping strings, and confident cinematic rhythms.'
  ),
  level_16: levelEntry(
    16,
    'Storm of Destruction',
    'Level 16 · Riftgate Approach',
    'Eb Minor',
    138,
    4,
    8,
    'Pulsing modern electronic rhythms, urgent dramatic strings, and powerful drums.'
  ),
  level_17: levelEntry(
    17,
    'Into the Abyss',
    'Level 17 · Iron & Sorcery',
    'G# Minor',
    94,
    4,
    8,
    'Deep atmospheric synthesizers, haunting sparse piano, and dark cavernous orchestration.'
  ),
  level_18: levelEntry(
    18,
    'The Eternal Conflict',
    'Level 18 · Astral Spire',
    'F# Minor',
    132,
    4,
    8,
    'Epic anime-RPG orchestral melodies, energetic percussion, and heroic climbing harmonies.'
  ),
  level_19: levelEntry(
    19,
    'Edge of Oblivion',
    'Level 19 · Dread Conclave',
    'Bb Minor',
    112,
    4,
    8,
    'Dark emotional piano, dramatic surging strings, and ominous electronic sub-bass.'
  ),
  level_20: levelEntry(
    20,
    'The Dawn of Bastioncrest',
    'Level 20 · The Black Gate',
    'Eb Major / C Minor',
    126,
    4,
    8,
    'Grand cinematic finale featuring emotional piano, soaring orchestral strings, powerful brass, and enormous percussion.'
  ),

  // === 10 UNIQUE BOSS THEMES ===
  boss_ashen_hound: bossEntry(
    'boss_ashen_hound',
    2,
    'Ashen Hound',
    'Level 2 Boss · Predatory Chase',
    'E Phrygian Minor',
    138,
    4,
    8,
    'Dark, predatory orchestration with snapping low-string chase ostinatos and stalking brass.'
  ),
  boss_iron_juggernaut: bossEntry(
    'boss_iron_juggernaut',
    4,
    'Iron Juggernaut',
    'Level 4 Boss · Siege Colossus',
    'C Minor',
    116,
    4,
    8,
    'Heavy metallic anvil percussion, grinding industrial pulses, and crushing low strings.'
  ),
  boss_thornbound_matriarch: bossEntry(
    'boss_thornbound_matriarch',
    6,
    'Thornbound Matriarch',
    'Level 6 Boss · Briar Sorceress',
    'D Harmonic Minor',
    106,
    4,
    8,
    'Mysterious, magical, and unsettling harp-like bells, weaving harmonic-minor strings, and mystic pads.'
  ),
  boss_brood_queen: bossEntry(
    'boss_brood_queen',
    8,
    'Brood Queen',
    'Level 8 Boss · Swarm Sovereign',
    'F# Minor',
    126,
    4,
    8,
    'Eerie pulsing electronic textures, skittering high arpeggios, and venomous dark strings.'
  ),
  boss_oathbreaker: bossEntry(
    'boss_oathbreaker',
    10,
    'Oathbreaker',
    'Level 10 Boss · Fallen Champion',
    'A Minor',
    134,
    4,
    8,
    'Tragic and heroic orchestral warfare — soaring melancholy strings colliding with relentless war brass.'
  ),
  boss_grave_king: bossEntry(
    'boss_grave_king',
    12,
    'Grave King',
    'Level 12 Boss · Monarch of Ash',
    'G Minor',
    98,
    4,
    8,
    'Gothic cathedral piano, solemn choir-like organ pads, and ominous slow-marching orchestration.'
  ),
  boss_hollow_reaper: bossEntry(
    'boss_hollow_reaper',
    14,
    'Hollow Reaper',
    'Level 14 Boss · Spectral Harbinger',
    'B Phrygian / B Minor',
    144,
    4,
    8,
    'Intense supernatural orchestration with slashing rapid string runs, spectral bells, and breathless drums.'
  ),
  boss_abyssal_tyrant: bossEntry(
    'boss_abyssal_tyrant',
    16,
    'Abyssal Tyrant',
    'Level 16 Boss · Rift Overlord',
    'D# Minor',
    122,
    4,
    8,
    'Massive sub-bass, towering dark brass stabs, and aggressive modern cinematic percussion.'
  ),
  boss_storm_wyrm: bossEntry(
    'boss_storm_wyrm',
    18,
    'Storm Wyrm',
    'Level 18 Boss · Tempest Dragon',
    'E Minor / G Major',
    146,
    4,
    8,
    'Thunderous rolling drums, flashing lightning arpeggios, and soaring sky-high orchestral strings.'
  ),
  boss_black_gate_sovereign: bossEntry(
    'boss_black_gate_sovereign',
    20,
    'Black Gate Sovereign',
    'Level 20 Final Boss · Apex Finale',
    'C Minor → Eb Major',
    140,
    4,
    8,
    'Enormous final-boss symphony with a dramatic heroic-tragic climactic melody, choir-pad harmonies, full brass, and thunderous percussion.'
  ),
};

export const ALL_SOUNDTRACK_IDS: readonly SoundtrackTrackId[] = Object.keys(
  SOUNDTRACK_MANIFEST
) as SoundtrackTrackId[];

export const LEVEL_SOUNDTRACK_IDS: readonly SoundtrackTrackId[] = [
  'level_1',
  'level_2',
  'level_3',
  'level_4',
  'level_5',
  'level_6',
  'level_7',
  'level_8',
  'level_9',
  'level_10',
  'level_11',
  'level_12',
  'level_13',
  'level_14',
  'level_15',
  'level_16',
  'level_17',
  'level_18',
  'level_19',
  'level_20',
];

export const BOSS_SOUNDTRACK_IDS: readonly BossId[] = [
  'boss_ashen_hound',
  'boss_iron_juggernaut',
  'boss_thornbound_matriarch',
  'boss_brood_queen',
  'boss_oathbreaker',
  'boss_grave_king',
  'boss_hollow_reaper',
  'boss_abyssal_tyrant',
  'boss_storm_wyrm',
  'boss_black_gate_sovereign',
];

const BOSS_TO_TRACK: Record<BossId, SoundtrackTrackId> = {
  boss_ashen_hound: 'boss_ashen_hound',
  boss_iron_juggernaut: 'boss_iron_juggernaut',
  boss_thornbound_matriarch: 'boss_thornbound_matriarch',
  boss_brood_queen: 'boss_brood_queen',
  boss_oathbreaker: 'boss_oathbreaker',
  boss_grave_king: 'boss_grave_king',
  boss_hollow_reaper: 'boss_hollow_reaper',
  boss_abyssal_tyrant: 'boss_abyssal_tyrant',
  boss_storm_wyrm: 'boss_storm_wyrm',
  boss_black_gate_sovereign: 'boss_black_gate_sovereign',
};

export function resolveLevelTrackId(stageIdOrNumber: string | number): SoundtrackTrackId {
  if (typeof stageIdOrNumber === 'number') {
    const clamped = Math.max(1, Math.min(20, Math.round(stageIdOrNumber)));
    return `level_${clamped}` as SoundtrackTrackId;
  }
  const match = /^level_(\d+)$/.exec(stageIdOrNumber);
  if (match) {
    const n = Math.max(1, Math.min(20, Number(match[1])));
    return `level_${n}` as SoundtrackTrackId;
  }
  return 'level_1';
}

export function resolveBossTrackId(bossId: BossId | string | null | undefined): SoundtrackTrackId | null {
  if (!bossId) return null;
  if (bossId in BOSS_TO_TRACK) {
    return BOSS_TO_TRACK[bossId as BossId];
  }
  return null;
}

export function getNextLikelyTrackId(
  currentTrackId: SoundtrackTrackId,
  stageId: string,
  stageBossId?: BossId | null
): SoundtrackTrackId {
  if (currentTrackId === 'screen_menu' || currentTrackId === 'screen_vanguard') {
    return resolveLevelTrackId(stageId);
  }
  if (currentTrackId.startsWith('level_') && stageBossId) {
    return stageBossId;
  }
  return 'screen_victory';
}
