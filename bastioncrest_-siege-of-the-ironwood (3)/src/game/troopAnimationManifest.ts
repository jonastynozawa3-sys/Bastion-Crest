import { PLAYER_TROOPS } from './config';
import { TroopId } from './types';

export type VisualAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'special'
  | 'hit'
  | 'death';

export type TroopWeightClass = 'light' | 'medium' | 'heavy';

export type TroopRenderMode = 'procedural' | 'sprite';

export type DeathCollapseStyle =
  | 'bone_scatter'
  | 'stone_shatter'
  | 'timber_tip'
  | 'ethereal_dissolve'
  | 'heavy_crash'
  | 'agile_tumble';

export interface SpecialAbilityTimingConfig {
  prepEndNorm: number; // 0 -> 1 end of preparation/charge phase
  impactNorm: number; // 0 -> 1 peak release/impact activation moment
  recoveryStartNorm: number; // 0 -> 1 start of smooth return to combat stance
  durationSec: number;
}

export interface DeathAnimationBehaviorConfig {
  durationSec: number; // Matches engine.ts deathTimer (0.45s standard)
  holdLastFrame: boolean;
  fadeStartNorm: number; // Holds solid opacity until this normalized progress
  collapseStyle: DeathCollapseStyle;
}

export interface SpriteAnimClipConfig {
  state: VisualAnimState;
  src: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  frameDuration: number;
  playbackSpeed: number;
  loop: boolean;
  holdLastFrame?: boolean;
  impactFrame?: number; // 0-indexed frame for attack/special contact synchronization
}

export interface TroopAnimationManifestEntry {
  troopId: TroopId | 'skeleton_warrior';
  displayName: string;
  assetBasePath: string;
  transparentBackground: true;
  /**
   * Explicitly enables loading and drawing PNG sprite sheets for this troop.
   * Keep false for procedural troops and any troop without verified PNG assets on disk.
   */
  spriteSheetEnabled: boolean;
  /** Deterministic default rendering backend for this troop ('procedural' or 'sprite'). */
  renderMode: TroopRenderMode;
  facing: 'right';
  weightClass: TroopWeightClass;
  displayWidth: number;
  displayHeight: number;
  anchor: {
    x: number; // Normalized horizontal anchor (0.5 = centered)
    y: number; // Normalized vertical ground-contact anchor (0.88-0.91 = feet)
  };
  asymmetricFacing: 'mirror_safe' | 'baked_flip_allowed';
  weaponSide: 'right' | 'center';
  muzzleOffset: {
    x: number; // Local forward offset from ground center in unscaled troop coordinates
    y: number; // Local vertical offset from ground (negative = up)
  };
  attackImpactFrame: number; // 0-indexed frame aligned to combat windupRatio
  specialTiming: SpecialAbilityTimingConfig;
  deathBehavior: DeathAnimationBehaviorConfig;
  animations: Record<VisualAnimState, SpriteAnimClipConfig>;
}

export const ALL_VISUAL_ANIM_STATES: readonly VisualAnimState[] = [
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit',
  'death',
];

function resolveDefaultCollapseStyle(
  troopId: TroopId | 'skeleton_warrior'
): DeathCollapseStyle {
  if (troopId === 'skeleton_warrior') return 'bone_scatter';
  if (troopId === 'golem' || troopId === 'stone_golem') return 'stone_shatter';
  if (troopId === 'siege_engine' || troopId === 'fire_siege') return 'timber_tip';
  if (
    troopId === 'mage' ||
    troopId === 'healer' ||
    troopId === 'ice_mage' ||
    troopId === 'fire_sorcerer' ||
    troopId === 'stormcaller' ||
    troopId === 'necromancer' ||
    troopId === 'druid' ||
    troopId === 'holy_staff'
  ) {
    return 'ethereal_dissolve';
  }
  if (
    troopId === 'greatsword' ||
    troopId === 'hammer_warrior' ||
    troopId === 'executioner' ||
    troopId === 'kingmaker' ||
    troopId === 'berserker' ||
    troopId === 'tank' ||
    troopId === 'holy_tank' ||
    troopId === 'paladin' ||
    troopId === 'halberdier' ||
    troopId === 'cavalry' ||
    troopId === 'battle_support'
  ) {
    return 'heavy_crash';
  }
  return 'agile_tumble';
}

function buildStandardClips(
  troopId: TroopId | 'skeleton_warrior',
  frameWidth: number,
  frameHeight: number,
  attackImpactFrame: number,
  specialImpactFrame: number,
  timings?: Partial<Record<VisualAnimState, { count?: number; duration?: number; speed?: number }>>
): Record<VisualAnimState, SpriteAnimClipConfig> {
  const mk = (
    state: VisualAnimState,
    defaultCount: number,
    defaultDuration: number,
    loop: boolean,
    holdLastFrame = false,
    impactFrame?: number
  ): SpriteAnimClipConfig => {
    const override = timings?.[state];
    const count = override?.count ?? defaultCount;
    return {
      state,
      src: `/assets/troops/${troopId}/${state}.png`,
      frameWidth,
      frameHeight,
      frameCount: count,
      frameDuration: override?.duration ?? defaultDuration,
      playbackSpeed: override?.speed ?? 1,
      loop,
      holdLastFrame,
      ...(impactFrame !== undefined
        ? { impactFrame: Math.max(0, Math.min(count - 1, impactFrame)) }
        : {}),
    };
  };

  return {
    idle: mk('idle', 6, 0.15, true),
    walk: mk('walk', 8, 0.095, true),
    run: mk('run', 8, 0.068, true),
    attack: mk('attack', 8, 0.065, false, false, attackImpactFrame),
    special: mk('special', 10, 0.07, false, false, specialImpactFrame),
    hit: mk('hit', 4, 0.055, false),
    death: mk('death', 8, 0.075, false, true),
  };
}

function createEntry(
  troopId: TroopId | 'skeleton_warrior',
  displayName: string,
  weightClass: TroopWeightClass,
  options?: {
    displayWidth?: number;
    displayHeight?: number;
    frameWidth?: number;
    frameHeight?: number;
    anchor?: { x: number; y: number };
    asymmetricFacing?: 'mirror_safe' | 'baked_flip_allowed';
    weaponSide?: 'right' | 'center';
    muzzleOffset?: { x: number; y: number };
    specialDurationSec?: number;
    spriteSheetEnabled?: boolean;
    timings?: Partial<Record<VisualAnimState, { count?: number; duration?: number; speed?: number }>>;
  }
): TroopAnimationManifestEntry {
  const defaultFrame =
    weightClass === 'heavy' ? 112 : weightClass === 'medium' ? 96 : 96;
  const defaultDisplayW =
    weightClass === 'heavy' ? 58 : weightClass === 'medium' ? 50 : 48;
  const defaultDisplayH =
    weightClass === 'heavy' ? 58 : weightClass === 'medium' ? 52 : 50;

  const attackCount = options?.timings?.attack?.count ?? 8;
  const specialCount = options?.timings?.special?.count ?? 10;
  const windupRatio =
    troopId === 'skeleton_warrior'
      ? 0.35
      : (PLAYER_TROOPS[troopId]?.windupRatio ?? 0.35);
  const attackImpactFrame = Math.max(
    1,
    Math.min(attackCount - 2, Math.round(windupRatio * (attackCount - 1)))
  );
  const specialImpactFrame = Math.max(1, Math.min(specialCount - 2, Math.round(0.45 * (specialCount - 1))));

  // No /assets/troops/* PNG sheets currently exist in the workspace, so default to procedural.
  const spriteSheetEnabled = options?.spriteSheetEnabled === true;

  return {
    troopId,
    displayName,
    assetBasePath: `/assets/troops/${troopId}`,
    transparentBackground: true,
    spriteSheetEnabled,
    renderMode: spriteSheetEnabled ? 'sprite' : 'procedural',
    facing: 'right',
    weightClass,
    displayWidth: options?.displayWidth ?? defaultDisplayW,
    displayHeight: options?.displayHeight ?? defaultDisplayH,
    anchor: options?.anchor ?? { x: 0.5, y: 0.88 },
    asymmetricFacing: options?.asymmetricFacing ?? 'mirror_safe',
    weaponSide: options?.weaponSide ?? 'right',
    muzzleOffset: options?.muzzleOffset ?? { x: 12, y: -24 },
    attackImpactFrame,
    specialTiming: {
      prepEndNorm: 0.22,
      impactNorm: 0.45,
      recoveryStartNorm: 0.68,
      durationSec: options?.specialDurationSec ?? 0.5,
    },
    deathBehavior: {
      durationSec: 0.45,
      holdLastFrame: true,
      fadeStartNorm: 0.45,
      collapseStyle: resolveDefaultCollapseStyle(troopId),
    },
    animations: buildStandardClips(
      troopId,
      options?.frameWidth ?? defaultFrame,
      options?.frameHeight ?? defaultFrame,
      attackImpactFrame,
      specialImpactFrame,
      options?.timings
    ),
  };
}

export const TROOP_ANIMATION_MANIFEST: Record<
  TroopId | 'skeleton_warrior',
  TroopAnimationManifestEntry
> = {
  // PAGE 1 — CORE VANGUARD (12)
  // Swordsman uses the approved procedural renderer; removed custom sprite sheet stays disabled.
  swordsman: createEntry('swordsman', 'Swordsman', 'medium', {
    spriteSheetEnabled: false,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 14, y: -24 },
  }),
  spearman: createEntry('spearman', 'Spearman', 'medium', {
    displayWidth: 54,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 18, y: -24 },
  }),
  archer: createEntry('archer', 'Archer', 'light', {
    muzzleOffset: { x: 13, y: -23 },
  }),
  cavalry: createEntry('cavalry', 'Cavalry', 'heavy', {
    displayWidth: 66,
    displayHeight: 62,
    frameWidth: 128,
    frameHeight: 112,
    anchor: { x: 0.5, y: 0.9 },
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 22, y: -29 },
    timings: { run: { count: 8, duration: 0.06, speed: 1.15 } },
  }),
  healer: createEntry('healer', 'Healer', 'light', {
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 11, y: -31 },
  }),
  assassin: createEntry('assassin', 'Assassin', 'light', {
    muzzleOffset: { x: 12, y: -21 },
    timings: { run: { count: 8, duration: 0.058, speed: 1.15 } },
  }),
  mage: createEntry('mage', 'Mage', 'light', {
    muzzleOffset: { x: 13, y: -34 },
  }),
  tank: createEntry('tank', 'Shieldbearer', 'heavy', {
    displayWidth: 58,
    displayHeight: 58,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 14, y: -24 },
  }),
  siege_engine: createEntry('siege_engine', 'Siege Engine', 'heavy', {
    displayWidth: 74,
    displayHeight: 64,
    frameWidth: 128,
    frameHeight: 128,
    anchor: { x: 0.5, y: 0.91 },
    weaponSide: 'center',
    muzzleOffset: { x: 17, y: -31 },
    timings: {
      walk: { count: 8, duration: 0.12, speed: 0.9 },
      run: { count: 8, duration: 0.11, speed: 0.95 },
      attack: { count: 10, duration: 0.075, speed: 1 },
    },
  }),
  golem: createEntry('golem', 'Stone Golem', 'heavy', {
    displayWidth: 68,
    displayHeight: 68,
    frameWidth: 128,
    frameHeight: 128,
    anchor: { x: 0.5, y: 0.91 },
    weaponSide: 'center',
    muzzleOffset: { x: 16, y: -27 },
    timings: {
      walk: { count: 8, duration: 0.125, speed: 0.9 },
      attack: { count: 8, duration: 0.085, speed: 0.95 },
    },
  }),
  greatsword: createEntry('greatsword', 'Greatsword', 'heavy', {
    displayWidth: 60,
    displayHeight: 58,
    muzzleOffset: { x: 18, y: -25 },
  }),
  longbowman: createEntry('longbowman', 'Longbowman', 'light', {
    displayHeight: 54,
    muzzleOffset: { x: 15, y: -22 },
  }),

  // PAGE 2 — SPECIALISTS & ELEMENTALISTS (11)
  berserker: createEntry('berserker', 'Berserker', 'medium', {
    displayWidth: 54,
    displayHeight: 54,
    muzzleOffset: { x: 15, y: -25 },
    timings: { run: { count: 8, duration: 0.06, speed: 1.15 } },
  }),
  blade_dancer: createEntry('blade_dancer', 'Blade Dancer', 'light', {
    muzzleOffset: { x: 14, y: -24 },
    timings: {
      run: { count: 8, duration: 0.058, speed: 1.15 },
      attack: { count: 8, duration: 0.055, speed: 1.1 },
    },
  }),
  fire_sorcerer: createEntry('fire_sorcerer', 'Fire Sorcerer', 'light', {
    muzzleOffset: { x: 12, y: -39 },
  }),
  stormcaller: createEntry('stormcaller', 'Stormcaller', 'light', {
    muzzleOffset: { x: 12, y: -39 },
  }),
  druid: createEntry('druid', 'Druid', 'light', {
    muzzleOffset: { x: 12, y: -39 },
  }),
  crossbowman: createEntry('crossbowman', 'Crossbowman', 'medium', {
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 15, y: -25 },
  }),
  frost_archer: createEntry('frost_archer', 'Frost Archer', 'light', {
    muzzleOffset: { x: 13, y: -23 },
  }),
  halberdier: createEntry('halberdier', 'Halberdier', 'heavy', {
    displayWidth: 62,
    displayHeight: 58,
    muzzleOffset: { x: 20, y: -26 },
  }),
  spear_vanguard: createEntry('spear_vanguard', 'Spear Vanguard', 'medium', {
    displayWidth: 68,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 28, y: -24 },
  }),
  bear_paws: createEntry('bear_paws', 'Axe Paw Warrior', 'heavy', {
    displayWidth: 58,
    displayHeight: 58,
    muzzleOffset: { x: 16, y: -25 },
  }),
  dagger_pair: createEntry('dagger_pair', 'Dagger Pair Assassin', 'light', {
    muzzleOffset: { x: 13, y: -23 },
    timings: { run: { count: 8, duration: 0.058, speed: 1.15 } },
  }),

  // PAGE 3 — ALBION CHAMPIONS & HIGH CASTERS (9)
  hammer_warrior: createEntry('hammer_warrior', 'Hammer Warrior', 'heavy', {
    displayWidth: 60,
    displayHeight: 58,
    muzzleOffset: { x: 17, y: -26 },
  }),
  albion_crossbow: createEntry('albion_crossbow', 'Crossbow Specialist', 'medium', {
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 16, y: -25 },
  }),
  whispering_bow: createEntry('whispering_bow', 'Whispering Bow Ranger', 'light', {
    displayHeight: 54,
    muzzleOffset: { x: 15, y: -24 },
  }),
  holy_staff: createEntry('holy_staff', 'Holy Staff Cleric', 'light', {
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 13, y: -33 },
  }),
  kingmaker: createEntry('kingmaker', 'Kingmaker Champion', 'heavy', {
    displayWidth: 62,
    displayHeight: 60,
    muzzleOffset: { x: 19, y: -26 },
  }),
  executioner: createEntry('executioner', 'Executioner', 'heavy', {
    displayWidth: 60,
    displayHeight: 58,
    muzzleOffset: { x: 18, y: -25 },
  }),
  paladin: createEntry('paladin', 'Paladin', 'heavy', {
    displayWidth: 58,
    displayHeight: 58,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 15, y: -25 },
  }),
  necromancer: createEntry('necromancer', 'Necromancer', 'light', {
    muzzleOffset: { x: 12, y: -39 },
  }),
  ice_mage: createEntry('ice_mage', 'Ice Mage', 'light', {
    muzzleOffset: { x: 12, y: -39 },
  }),
  battle_support: createEntry('battle_support', 'Battle Support', 'medium', {
    displayWidth: 62,
    displayHeight: 62,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 16, y: -28 },
  }),
  stone_golem: createEntry('stone_golem', 'Stone Golem', 'heavy', {
    displayWidth: 74,
    displayHeight: 74,
    muzzleOffset: { x: 20, y: -26 },
  }),
  holy_tank: createEntry('holy_tank', 'Holy Tank', 'heavy', {
    displayWidth: 68,
    displayHeight: 66,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 18, y: -26 },
  }),
  fire_siege: createEntry('fire_siege', 'Fire Siege', 'heavy', {
    displayWidth: 76,
    displayHeight: 62,
    asymmetricFacing: 'baked_flip_allowed',
    muzzleOffset: { x: 18, y: -34 },
  }),

  // SUMMONED ALLY
  skeleton_warrior: createEntry('skeleton_warrior', 'Skeleton Warrior', 'light', {
    displayWidth: 46,
    displayHeight: 46,
    muzzleOffset: { x: 12, y: -22 },
  }),
};

export function getTroopAnimationManifest(
  defId: TroopId,
  summonSpriteKey?: 'skeleton_warrior'
): TroopAnimationManifestEntry {
  if (summonSpriteKey === 'skeleton_warrior') {
    return TROOP_ANIMATION_MANIFEST.skeleton_warrior;
  }
  return TROOP_ANIMATION_MANIFEST[defId] ?? TROOP_ANIMATION_MANIFEST.swordsman;
}

export function isTroopSpriteSheetEnabled(
  troopId: TroopId | 'skeleton_warrior'
): boolean {
  const entry = TROOP_ANIMATION_MANIFEST[troopId];
  return Boolean(entry && entry.spriteSheetEnabled && entry.renderMode === 'sprite');
}

export function getTroopMuzzleOffset(
  defId: TroopId,
  summonSpriteKey?: 'skeleton_warrior'
): { x: number; y: number } {
  return getTroopAnimationManifest(defId, summonSpriteKey).muzzleOffset;
}

export interface ExpectedSpriteAssetRef {
  troopId: TroopId | 'skeleton_warrior';
  state: VisualAnimState;
  path: string;
}

export function listAllExpectedSpriteAssets(): ExpectedSpriteAssetRef[] {
  const out: ExpectedSpriteAssetRef[] = [];
  for (const key of Object.keys(TROOP_ANIMATION_MANIFEST) as Array<TroopId | 'skeleton_warrior'>) {
    const entry = TROOP_ANIMATION_MANIFEST[key];
    for (const state of ALL_VISUAL_ANIM_STATES) {
      out.push({
        troopId: key,
        state,
        path: entry.animations[state].src,
      });
    }
  }
  return out;
}

export interface ManifestIntegrityReport {
  troopCount: number;
  expectedAssetCount: number;
  valid: boolean;
  issues: string[];
}

export function validateManifestIntegrity(): ManifestIntegrityReport {
  const keys = Object.keys(TROOP_ANIMATION_MANIFEST) as Array<TroopId | 'skeleton_warrior'>;
  const issues: string[] = [];
  let expectedAssetCount = 0;

  for (const key of keys) {
    const entry = TROOP_ANIMATION_MANIFEST[key];
    if (entry.troopId !== key) {
      issues.push(`${key}: troopId mismatch (${entry.troopId})`);
    }
    if (entry.assetBasePath !== `/assets/troops/${key}`) {
      issues.push(`${key}: unexpected assetBasePath (${entry.assetBasePath})`);
    }
    if (!entry.transparentBackground) {
      issues.push(`${key}: transparentBackground must be true`);
    }
    if (entry.spriteSheetEnabled !== (entry.renderMode === 'sprite')) {
      issues.push(`${key}: spriteSheetEnabled (${entry.spriteSheetEnabled}) conflicts with renderMode (${entry.renderMode})`);
    }
    if (entry.facing !== 'right') {
      issues.push(`${key}: facing must be right`);
    }
    if (entry.attackImpactFrame < 0 || entry.attackImpactFrame >= entry.animations.attack.frameCount) {
      issues.push(`${key}: attackImpactFrame out of range (${entry.attackImpactFrame})`);
    }
    if (entry.deathBehavior.durationSec <= 0) {
      issues.push(`${key}: invalid deathBehavior.durationSec`);
    }
    for (const state of ALL_VISUAL_ANIM_STATES) {
      expectedAssetCount++;
      const clip = entry.animations[state];
      if (!clip) {
        issues.push(`${key}: missing clip for state ${state}`);
        continue;
      }
      if (clip.state !== state) {
        issues.push(`${key}/${state}: clip.state mismatch (${clip.state})`);
      }
      if (clip.src !== `/assets/troops/${key}/${state}.png`) {
        issues.push(`${key}/${state}: unexpected src (${clip.src})`);
      }
      if (clip.frameWidth <= 0 || clip.frameHeight <= 0 || clip.frameCount <= 0) {
        issues.push(`${key}/${state}: invalid frame dimensions/count`);
      }
      if (clip.frameDuration <= 0 || clip.playbackSpeed <= 0) {
        issues.push(`${key}/${state}: invalid playback timing`);
      }
      if (state === 'death' && (clip.loop || !clip.holdLastFrame)) {
        issues.push(`${key}/death: death clip must not loop and must holdLastFrame`);
      }
      if ((state === 'idle' || state === 'walk' || state === 'run') && !clip.loop) {
        issues.push(`${key}/${state}: locomotion/idle clip must loop`);
      }
    }
  }

  return {
    troopCount: keys.length,
    expectedAssetCount,
    valid: issues.length === 0,
    issues,
  };
}
