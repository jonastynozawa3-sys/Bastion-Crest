import {
  ALL_VISUAL_ANIM_STATES,
  getTroopAnimationManifest,
  isTroopSpriteSheetEnabled,
  SpriteAnimClipConfig,
  TROOP_ANIMATION_MANIFEST,
  TroopRenderMode,
  VisualAnimState,
} from './troopAnimationManifest';
import { TroopId, UnitEntity } from './types';

export type SpriteAssetStatus = 'idle' | 'loading' | 'ready' | 'missing';

interface CachedSpriteEntry {
  src: string;
  status: SpriteAssetStatus;
  image: HTMLImageElement | null;
}

const spriteAssetCache = new Map<string, CachedSpriteEntry>();
const BLEND_DURATION = 0.11;

// Per-unit render-mode lock so a living unit never flips between procedural and sprite mid-life
let unitRenderModeLock = new WeakMap<UnitEntity, TroopRenderMode>();

// Precomputed lookup from manifest clip src -> owning troopId so even direct loadSpriteAsset calls
// refuse to fetch or render disabled/obsolete troop sprite paths.
const SPRITE_SRC_OWNER = new Map<string, TroopId | 'skeleton_warrior'>();
for (const key of Object.keys(TROOP_ANIMATION_MANIFEST) as Array<TroopId | 'skeleton_warrior'>) {
  const entry = TROOP_ANIMATION_MANIFEST[key];
  for (let i = 0; i < ALL_VISUAL_ANIM_STATES.length; i++) {
    SPRITE_SRC_OWNER.set(entry.animations[ALL_VISUAL_ANIM_STATES[i]].src, key);
  }
}

function disposeCachedEntry(entry: CachedSpriteEntry): void {
  if (entry.image) {
    entry.image.onload = null;
    entry.image.onerror = null;
    entry.image.src = '';
    entry.image = null;
  }
}

function isSpriteSrcDisabled(src: string): boolean {
  const owner = SPRITE_SRC_OWNER.get(src);
  return owner !== undefined && !isTroopSpriteSheetEnabled(owner);
}

function areAllTroopClipsReady(troopId: TroopId | 'skeleton_warrior'): boolean {
  if (!isTroopSpriteSheetEnabled(troopId)) return false;
  const manifest = TROOP_ANIMATION_MANIFEST[troopId];
  if (!manifest) return false;
  for (let i = 0; i < ALL_VISUAL_ANIM_STATES.length; i++) {
    const clip = manifest.animations[ALL_VISUAL_ANIM_STATES[i]];
    const entry = spriteAssetCache.get(clip.src);
    if (!entry || entry.status !== 'ready' || !entry.image) {
      return false;
    }
  }
  return true;
}

export interface VisualAnimSnapshot {
  state: VisualAnimState;
  prevState: VisualAnimState;
  stateTime: number;
  blend: number; // 0 -> 1 smooth transition from prevState into state
  idleBreath: number; // -1 -> 1 gentle breathing oscillation
  runIntensity: number; // 0 -> 1 sprint lean & stride boost
  hitRecoil: number; // 0 -> 1 spring hit stagger
  deathCollapse: number; // 0 -> 1 grounded collapse progression
  specialProgress: number; // 0 -> 1 normalized special clip progress
}

// Single reusable scratch snapshot for render passes so drawUnit performs zero heap allocations per frame
const RENDER_SNAPSHOT_SCRATCH: VisualAnimSnapshot = {
  state: 'idle',
  prevState: 'idle',
  stateTime: 0,
  blend: 1,
  idleBreath: 0,
  runIntensity: 0,
  hitRecoil: 0,
  deathCollapse: 0,
  specialProgress: 0,
};

function canLoadDomImages(): boolean {
  return typeof window !== 'undefined' && typeof Image !== 'undefined';
}

export function loadSpriteAsset(src: string): CachedSpriteEntry {
  if (isSpriteSrcDisabled(src)) {
    const stale = spriteAssetCache.get(src);
    if (stale) {
      disposeCachedEntry(stale);
      spriteAssetCache.delete(src);
    }
    return { src, status: 'missing', image: null };
  }

  const existing = spriteAssetCache.get(src);
  if (existing) return existing;

  if (!canLoadDomImages()) {
    const entry: CachedSpriteEntry = { src, status: 'missing', image: null };
    spriteAssetCache.set(src, entry);
    return entry;
  }

  const entry: CachedSpriteEntry = {
    src,
    status: 'loading',
    image: null,
  };
  spriteAssetCache.set(src, entry);

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (isSpriteSrcDisabled(src)) {
      disposeCachedEntry(entry);
      spriteAssetCache.delete(src);
      return;
    }
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      entry.image = img;
      entry.status = 'ready';
    } else {
      entry.image = null;
      entry.status = 'missing';
    }
  };
  img.onerror = () => {
    entry.image = null;
    entry.status = 'missing';
  };
  img.src = src;

  return entry;
}

export function getSpriteAssetStatus(src: string): SpriteAssetStatus {
  if (isSpriteSrcDisabled(src)) return 'missing';
  const cached = spriteAssetCache.get(src);
  return cached ? cached.status : 'idle';
}

export function evictTroopSpriteCache(troopId: TroopId | 'skeleton_warrior'): void {
  const entry = TROOP_ANIMATION_MANIFEST[troopId];
  if (!entry) return;
  for (let i = 0; i < ALL_VISUAL_ANIM_STATES.length; i++) {
    const src = entry.animations[ALL_VISUAL_ANIM_STATES[i]].src;
    const cached = spriteAssetCache.get(src);
    if (cached) {
      disposeCachedEntry(cached);
      spriteAssetCache.delete(src);
    }
  }
}

export function preloadTroopSprites(
  troopIds: ReadonlyArray<TroopId | 'skeleton_warrior'>,
  states: ReadonlyArray<VisualAnimState> = ALL_VISUAL_ANIM_STATES
): void {
  for (let i = 0; i < troopIds.length; i++) {
    const troopId = troopIds[i];
    const entry = TROOP_ANIMATION_MANIFEST[troopId];
    if (!entry) continue;
    if (!isTroopSpriteSheetEnabled(troopId)) {
      evictTroopSpriteCache(troopId);
      continue;
    }
    for (let j = 0; j < states.length; j++) {
      loadSpriteAsset(entry.animations[states[j]].src);
    }
  }
}

export function preloadPriorityTroopSprites(
  priorityIds: ReadonlyArray<TroopId>,
  secondaryIds: ReadonlyArray<TroopId> = []
): void {
  // Load active combat essentials first, then remaining library smoothly
  preloadTroopSprites(priorityIds, ['idle', 'walk', 'run', 'attack', 'special']);
  preloadTroopSprites(priorityIds, ['hit', 'death']);
  if (priorityIds.includes('necromancer')) {
    preloadTroopSprites(['skeleton_warrior']);
  }
  if (secondaryIds.length > 0) {
    preloadTroopSprites(secondaryIds, ALL_VISUAL_ANIM_STATES);
  }
}

export function clearTroopSpriteCache(): void {
  spriteAssetCache.forEach((entry) => {
    disposeCachedEntry(entry);
  });
  spriteAssetCache.clear();
  unitRenderModeLock = new WeakMap<UnitEntity, TroopRenderMode>();
}

export function getSpriteAssetStatusSummary(): {
  totalExpected: number;
  ready: number;
  loading: number;
  missing: number;
  unloaded: number;
} {
  let totalExpected = 0;
  let ready = 0;
  let loading = 0;
  let missing = 0;
  let unloaded = 0;

  for (const key of Object.keys(TROOP_ANIMATION_MANIFEST) as Array<TroopId | 'skeleton_warrior'>) {
    const manifest = TROOP_ANIMATION_MANIFEST[key];
    for (let i = 0; i < ALL_VISUAL_ANIM_STATES.length; i++) {
      totalExpected++;
      const status = getSpriteAssetStatus(manifest.animations[ALL_VISUAL_ANIM_STATES[i]].src);
      if (status === 'ready') ready++;
      else if (status === 'loading') loading++;
      else if (status === 'missing') missing++;
      else unloaded++;
    }
  }
  return { totalExpected, ready, loading, missing, unloaded };
}

/**
 * Resolves the active high-level visual state strictly from gameplay state without mutating gameplay logic.
 */
export function resolveDesiredVisualState(unit: UnitEntity): VisualAnimState {
  if (unit.animState === 'dying') return 'death';
  if (unit.abilityAnimTimer > 0 && unit.abilityAnimKind !== null) return 'special';
  if (unit.animState === 'windup' || unit.animState === 'attack') return 'attack';
  if ((unit.hitReactTimer ?? 0) > 0) return 'hit';

  if (unit.animState === 'march') {
    const isHeavyChassis =
      unit.defId === 'siege_engine' ||
      unit.defId === 'fire_siege' ||
      unit.defId === 'golem' ||
      unit.defId === 'stone_golem' ||
      unit.defId === 'tank' ||
      unit.defId === 'holy_tank';
    const isSprinting =
      unit.isCharging ||
      unit.bloodrageTimer > 0 ||
      unit.speedBuffTimer > 0 ||
      unit.synergyMoveSpdBuffTimer > 0 ||
      unit.synergyRallyMoveSpdPct > 0 ||
      (!isHeavyChassis && unit.moveSpeed >= 95);
    return isSprinting ? 'run' : 'walk';
  }

  return 'idle';
}

const TURN_DEADZONE = 6;
const TURN_MIN_SCALE_ABS = 0.16; // Guards against degenerate near-zero scale if set externally

export function getUnitVisualFacing(unit: UnitEntity): 1 | -1 {
  return unit.visualFacing ?? (unit.faction === 'player' ? 1 : -1);
}

export function getUnitVisualFacingScale(unit: UnitEntity): number {
  const defaultFacing: 1 | -1 = unit.faction === 'player' ? 1 : -1;
  const raw = unit.visualFacingScale ?? unit.visualFacing ?? defaultFacing;
  if (Math.abs(raw) < TURN_MIN_SCALE_ABS) {
    return (unit.visualFacing ?? defaultFacing) * TURN_MIN_SCALE_ABS;
  }
  return raw;
}

/**
 * Updates a unit's visual-only facing direction immediately toward its actual selected target X.
 * Uses a small horizontal deadzone to prevent flickering when targets overlap, freezes facing
 * once dying, and reverts immediately to default faction facing when no valid target exists.
 */
export function updateUnitVisualFacing(
  unit: UnitEntity,
  targetX: number | null,
  targetUid: number | null,
  _dt: number
): void {
  const defaultFacing: 1 | -1 = unit.faction === 'player' ? 1 : -1;
  const currentFacing: 1 | -1 = unit.visualFacing ?? defaultFacing;
  let desiredFacing: 1 | -1 = currentFacing;

  if (unit.animState === 'dying') {
    // Freeze facing once dying so corpses never flip during collapse
    unit.visualFacing = currentFacing;
    unit.visualFacingScale = unit.visualFacingScale ?? currentFacing;
    return;
  } else if (unit.activeAbilityKind !== null) {
    desiredFacing = unit.activeAbilityDir;
    unit.visualFacingTargetUid = targetUid;
  } else if (targetX !== null) {
    const dx = targetX - unit.x;
    if (Math.abs(dx) <= TURN_DEADZONE) {
      desiredFacing = currentFacing;
    } else {
      desiredFacing = dx > 0 ? 1 : -1;
    }
    unit.visualFacingTargetUid = targetUid;
  } else {
    desiredFacing = defaultFacing;
    unit.visualFacingTargetUid = null;
  }

  unit.visualFacing = desiredFacing;
  unit.visualFacingScale = desiredFacing;
}

/**
 * Advances the per-unit animation state machine cleanly each simulation step.
 */
export function advanceUnitVisualAnimation(unit: UnitEntity, dt: number): void {
  if (unit.hitReactTimer !== undefined && unit.hitReactTimer > 0) {
    unit.hitReactTimer = Math.max(0, unit.hitReactTimer - dt);
  }
  if (unit.dustEmitTimer !== undefined && unit.dustEmitTimer > 0) {
    unit.dustEmitTimer = Math.max(0, unit.dustEmitTimer - dt);
  }

  const desired = resolveDesiredVisualState(unit);
  const current = unit.visualAnimState ?? desired;

  if (desired !== current) {
    unit.visualAnimPrevState = current;
    unit.visualAnimState = desired;
    unit.visualAnimTime = dt;
    unit.visualAnimBlend = Math.min(1, dt / BLEND_DURATION);
  } else {
    unit.visualAnimState = current;
    unit.visualAnimTime = (unit.visualAnimTime ?? 0) + dt;
    const prevBlend = unit.visualAnimBlend ?? 1;
    unit.visualAnimBlend =
      prevBlend < 1 ? Math.min(1, prevBlend + dt / BLEND_DURATION) : 1;
  }
}

function easeOutCubic(x: number): number {
  const clamped = x < 0 ? 0 : x > 1 ? 1 : x;
  const inv = 1 - clamped;
  return 1 - inv * inv * inv;
}

/**
 * Populates a reusable VisualAnimSnapshot with zero heap allocations for the renderer.
 */
export function resolveUnitVisualSnapshot(
  unit: UnitEntity,
  time: number,
  out: VisualAnimSnapshot = RENDER_SNAPSHOT_SCRATCH
): VisualAnimSnapshot {
  const state = resolveDesiredVisualState(unit);
  const prevState = unit.visualAnimPrevState ?? state;
  const rawBlend = unit.visualAnimBlend ?? 1;
  const blend = easeOutCubic(rawBlend);

  let stateTime = unit.visualAnimTime ?? time;
  const deathDuration = unit.isBoss
    ? 0.85
    : getTroopAnimationManifest(unit.defId, unit.summonSpriteKey).deathBehavior.durationSec;
  if (state === 'death') {
    stateTime = Math.max(0, deathDuration - unit.deathTimer);
  } else if (state === 'special' && unit.abilityAnimDuration > 0) {
    stateTime = Math.max(0, unit.abilityAnimDuration - unit.abilityAnimTimer);
  } else if (state === 'attack' && unit.attackCycleDuration > 0) {
    stateTime = Math.max(0, unit.attackCycleDuration - unit.attackTimer);
  }

  const runTarget = state === 'run' ? 1 : 0;
  const prevWasRun = prevState === 'run' ? 1 : 0;
  const runIntensity = prevWasRun + (runTarget - prevWasRun) * blend;

  const hitDuration = 0.16;
  const hitReactLeft = unit.hitReactTimer ?? (unit.hitFlashTimer > 0 ? 0.12 : 0);
  const hitT = hitReactLeft > 0 ? Math.min(1, hitReactLeft / hitDuration) : 0;
  // Crisp fast-out, gentle-settle hit recoil curve (no jittery oscillation)
  const hitRecoil = hitT > 0 ? hitT * Math.sin(Math.min(1, hitT * 1.15) * Math.PI * 0.65) : 0;

  const deathProgress =
    unit.animState === 'dying'
      ? Math.max(0, Math.min(1, 1 - Math.max(0, unit.deathTimer) / deathDuration))
      : 0;
  const deathCollapse = easeOutCubic(deathProgress);

  const specialProgress =
    unit.abilityAnimTimer > 0 && unit.abilityAnimDuration > 0
      ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / unit.abilityAnimDuration))
      : 0;

  out.state = state;
  out.prevState = prevState;
  out.stateTime = stateTime;
  out.blend = blend;
  out.idleBreath = Math.sin(time * 2.75 + unit.uid * 1.13);
  out.runIntensity = runIntensity;
  out.hitRecoil = hitRecoil;
  out.deathCollapse = deathCollapse;
  out.specialProgress = specialProgress;

  return out;
}

function computeClipFrameIndex(clip: SpriteAnimClipConfig, stateTime: number): number {
  const totalFrames = Math.max(1, clip.frameCount);
  const stepDuration = Math.max(0.016, clip.frameDuration / Math.max(0.1, clip.playbackSpeed));
  const rawFrame = Math.floor(Math.max(0, stateTime) / stepDuration);
  if (clip.loop) {
    return rawFrame % totalFrames;
  }
  if (clip.holdLastFrame) {
    return Math.min(totalFrames - 1, rawFrame);
  }
  return Math.min(totalFrames - 1, rawFrame);
}

function drawReadySpriteFrame(
  ctx: CanvasRenderingContext2D,
  entry: CachedSpriteEntry,
  clip: SpriteAnimClipConfig,
  frameIndex: number,
  drawW: number,
  drawH: number,
  anchorX: number,
  anchorY: number
): void {
  if (!entry.image) return;
  const cols = Math.max(1, Math.floor(entry.image.naturalWidth / clip.frameWidth));
  const sx = (frameIndex % cols) * clip.frameWidth;
  const sy = Math.floor(frameIndex / cols) * clip.frameHeight;
  ctx.drawImage(
    entry.image,
    sx,
    sy,
    clip.frameWidth,
    clip.frameHeight,
    -drawW * anchorX,
    -drawH * anchorY,
    drawW,
    drawH
  );
}

/**
 * Resolves and locks a single deterministic rendering backend per unit instance.
 * A troop uses 'sprite' only when explicitly enabled in the manifest AND all of its
 * animation clips are ready at spawn/first draw; otherwise it stays 'procedural' for life.
 */
export function resolveUnitRenderMode(unit: UnitEntity): TroopRenderMode {
  const manifest = getTroopAnimationManifest(unit.defId, unit.summonSpriteKey);
  if (!isTroopSpriteSheetEnabled(manifest.troopId)) {
    unitRenderModeLock.set(unit, 'procedural');
    return 'procedural';
  }
  const locked = unitRenderModeLock.get(unit);
  if (locked === 'procedural') {
    return 'procedural';
  }
  if (locked === 'sprite') {
    return areAllTroopClipsReady(manifest.troopId) ? 'sprite' : 'procedural';
  }
  const decided: TroopRenderMode = areAllTroopClipsReady(manifest.troopId) ? 'sprite' : 'procedural';
  unitRenderModeLock.set(unit, decided);
  return decided;
}

/**
 * Attempts to render a unit from decoded PNG sprite sheets.
 * Only renders when the unit is deterministically locked to 'sprite' mode with all clips ready;
 * otherwise returns false immediately so the caller renders the procedural character consistently.
 */
export function tryDrawTroopSpriteSheet(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  snapshot: VisualAnimSnapshot,
  hitFlash: boolean
): boolean {
  if (resolveUnitRenderMode(unit) !== 'sprite') {
    return false;
  }

  const manifest = getTroopAnimationManifest(unit.defId, unit.summonSpriteKey);
  const clip = manifest.animations[snapshot.state];
  const entry = spriteAssetCache.get(clip.src);
  if (!entry || entry.status !== 'ready' || !entry.image) {
    return false;
  }

  const drawW = manifest.displayWidth;
  const drawH = manifest.displayHeight;
  const anchorX = manifest.anchor.x;
  const anchorY = manifest.anchor.y;
  const frameIndex = computeClipFrameIndex(clip, snapshot.stateTime);

  const prevAlpha = ctx.globalAlpha;

  // Smooth crossfade blend when transitioning between two ready sprite states
  if (snapshot.blend < 0.99 && snapshot.prevState !== snapshot.state) {
    const prevClip = manifest.animations[snapshot.prevState];
    const prevEntry = spriteAssetCache.get(prevClip.src);
    if (prevEntry && prevEntry.status === 'ready' && prevEntry.image) {
      const prevFrame = computeClipFrameIndex(prevClip, 0);
      ctx.globalAlpha = prevAlpha * (1 - snapshot.blend);
      drawReadySpriteFrame(
        ctx,
        prevEntry,
        prevClip,
        prevFrame,
        drawW,
        drawH,
        anchorX,
        anchorY
      );
    }
  }

  ctx.globalAlpha = prevAlpha * (snapshot.blend < 0.99 ? snapshot.blend : 1);
  drawReadySpriteFrame(
    ctx,
    entry,
    clip,
    frameIndex,
    drawW,
    drawH,
    anchorX,
    anchorY
  );

  if (hitFlash) {
    // Safe additive highlight pulse over the sprite area (avoids source-atop bleeding onto background canvas)
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.ellipse(
      0,
      -drawH * (anchorY - 0.5),
      drawW * 0.34,
      drawH * 0.42,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.globalAlpha = prevAlpha;
  return true;
}
