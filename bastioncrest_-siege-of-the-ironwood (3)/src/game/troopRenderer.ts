import {
  drawArmorFiligree,
  drawArticulatedGauntlet,
  drawChainmailTexture,
  drawClothFolds,
  drawDetailedHood,
  drawDetailedWizardHat,
  drawEngravedBelt,
  drawFacetedGem,
  drawFacetedRect,
  drawMedievalArrow,
  drawMiniEmblem,
  drawPolishedBlade,
  drawRealisticArm,
  drawRealisticCloak,
  drawRealisticHead,
  drawRealisticHelmet,
  drawRealisticLeg,
  drawRealisticPauldron,
  drawRealisticQuiver,
  drawRealisticShield,
  drawRivetedPlateOverlay,
  drawRivetRow,
  drawRobeHemTrim,
  drawStitchedStrap,
  drawStoneCracks,
  drawStonePlateSlab,
  drawTaperedTorso,
  drawWeaponHilt,
  drawWoodBeam,
  drawWrappedGrip,
  RTS_INK,
  RTS_MATERIALS,
} from './artHelpers';
import { BASIC_MELEE_VARIANT_TROOP_IDS, UnitEntity, UnitVisualAnimState } from './types';
import { resolveCombatAnimArchetype } from './unitMetrics';

export interface TroopRenderContext {
  ctx: CanvasRenderingContext2D;
  unit: UnitEntity;
  stride: number;
  attackProgress: number; // 0 -> 1 across entire attack cycle (0 when marching/idle)
  time: number;
  hitFlash: boolean;
  visualState?: UnitVisualAnimState;
  idleBreath?: number;
  runIntensity?: number;
  hitRecoil?: number;
  deathCollapse?: number;
  specialProgress?: number;
  attackVariant?: 0 | 1 | 2;
}

function getCasterEffectColor(defId: UnitEntity['defId']): string {
  switch (defId) {
    case 'fire_sorcerer':
      return '#fb923c';
    case 'ice_mage':
      return '#7dd3fc';
    case 'stormcaller':
      return '#fde047';
    case 'necromancer':
      return '#2dd4bf';
    case 'druid':
      return '#4ade80';
    case 'healer':
      return '#86efac';
    case 'holy_staff':
      return '#fde047';
    default:
      return '#a78bfa';
  }
}

type SpecialAbilitySchool =
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'nature'
  | 'holy'
  | 'necromancy'
  | 'blood'
  | 'physical_heavy'
  | 'physical_blade'
  | 'physical_pierce'
  | 'physical_ranged';

interface SpecialAbilityTheme {
  school: SpecialAbilitySchool;
  primary: string;
  secondary: string;
  core: string;
  groundTint: string;
  accentR: number;
}

const SPECIAL_THEME_FIRE: SpecialAbilityTheme = {
  school: 'fire',
  primary: '#f97316',
  secondary: '#ef4444',
  core: '#fef08a',
  groundTint: 'rgba(249, 115, 22, 0.24)',
  accentR: 22,
};
const SPECIAL_THEME_ICE: SpecialAbilityTheme = {
  school: 'ice',
  primary: '#7dd3fc',
  secondary: '#0284c7',
  core: '#f0f9ff',
  groundTint: 'rgba(125, 211, 252, 0.24)',
  accentR: 22,
};
const SPECIAL_THEME_LIGHTNING: SpecialAbilityTheme = {
  school: 'lightning',
  primary: '#38bdf8',
  secondary: '#fde047',
  core: '#ffffff',
  groundTint: 'rgba(56, 189, 248, 0.22)',
  accentR: 23,
};
const SPECIAL_THEME_NATURE: SpecialAbilityTheme = {
  school: 'nature',
  primary: '#4ade80',
  secondary: '#15803d',
  core: '#dcfce7',
  groundTint: 'rgba(34, 197, 94, 0.24)',
  accentR: 23,
};
const SPECIAL_THEME_HOLY: SpecialAbilityTheme = {
  school: 'holy',
  primary: '#facc15',
  secondary: '#f59e0b',
  core: '#fefce8',
  groundTint: 'rgba(250, 204, 21, 0.24)',
  accentR: 24,
};
const SPECIAL_THEME_NECRO: SpecialAbilityTheme = {
  school: 'necromancy',
  primary: '#2dd4bf',
  secondary: '#7e22ce',
  core: '#ccfbf1',
  groundTint: 'rgba(126, 34, 206, 0.22)',
  accentR: 23,
};
const SPECIAL_THEME_BLOOD: SpecialAbilityTheme = {
  school: 'blood',
  primary: '#ef4444',
  secondary: '#991b1b',
  core: '#fecaca',
  groundTint: 'rgba(220, 38, 38, 0.24)',
  accentR: 22,
};
const SPECIAL_THEME_HEAVY: SpecialAbilityTheme = {
  school: 'physical_heavy',
  primary: '#fbbf24',
  secondary: '#a8a29e',
  core: '#fef3c7',
  groundTint: 'rgba(168, 162, 158, 0.24)',
  accentR: 24,
};
const SPECIAL_THEME_BLADE: SpecialAbilityTheme = {
  school: 'physical_blade',
  primary: '#e0f2fe',
  secondary: '#38bdf8',
  core: '#ffffff',
  groundTint: 'rgba(56, 189, 248, 0.18)',
  accentR: 21,
};
const SPECIAL_THEME_PIERCE: SpecialAbilityTheme = {
  school: 'physical_pierce',
  primary: '#fde047',
  secondary: '#94a3b8',
  core: '#ffffff',
  groundTint: 'rgba(253, 224, 71, 0.18)',
  accentR: 21,
};
const SPECIAL_THEME_RANGED: SpecialAbilityTheme = {
  school: 'physical_ranged',
  primary: '#fde047',
  secondary: '#f59e0b',
  core: '#ffffff',
  groundTint: 'rgba(250, 204, 21, 0.18)',
  accentR: 20,
};

function getSpecialAbilityTheme(
  kind: UnitEntity['abilityAnimKind'],
  defId: UnitEntity['defId']
): SpecialAbilityTheme | null {
  switch (kind) {
    case 'fire_burst':
      return SPECIAL_THEME_FIRE;
    case 'frost_burst':
    case 'absolute_zero':
      return SPECIAL_THEME_ICE;
    case 'chain_lightning':
      return SPECIAL_THEME_LIGHTNING;
    case 'root_eruption':
      return SPECIAL_THEME_NATURE;
    case 'divine_light':
    case 'divine_protection':
    case 'divine_fortress':
    case 'war_cry':
      return SPECIAL_THEME_HOLY;
    case 'shadow_summon':
    case 'deathblow':
      return SPECIAL_THEME_NECRO;
    case 'bloodrage':
      return SPECIAL_THEME_BLOOD;
    case 'ground_slam':
    case 'majestic_smash':
    case 'sweeping_cleave':
    case 'earthquake_smash':
      return SPECIAL_THEME_HEAVY;
    case 'whirling_blades':
    case 'savage_whirlwind':
    case 'twin_execution':
      return SPECIAL_THEME_BLADE;
    case 'piercing_thrust':
      return SPECIAL_THEME_PIERCE;
    case 'rapid_volley':
    case 'piercing_bolt':
    case 'super_arrow_volley':
    case 'whispering_focus':
      return defId === 'whispering_bow' ? SPECIAL_THEME_NATURE : SPECIAL_THEME_RANGED;
    default:
      return null;
  }
}

/**
 * Draws the pre-body ground sigil / gathering preparation ring for any active special ability.
 */
function drawSpecialAbilityGroundAura(
  ctx: CanvasRenderingContext2D,
  theme: SpecialAbilityTheme,
  p: number,
  time: number
): void {
  // 5-phase envelope: 0..0.22 gather, 0.22..0.44 cast, 0.44..0.68 impact peak, 0.68..1.0 smooth recovery
  let intensity = 0;
  if (p < 0.22) {
    intensity = p / 0.22;
  } else if (p < 0.68) {
    intensity = 1;
  } else {
    const rec = (p - 0.68) / 0.32;
    intensity = 1 - rec * rec;
  }
  if (intensity <= 0.02) return;

  const isPeak = p >= 0.32 && p <= 0.72;
  const rx = theme.accentR * (0.68 + 0.38 * Math.min(1, p * 1.6));
  const ry = rx * 0.3;

  ctx.save();
  ctx.globalAlpha *= intensity * 0.85;

  // Soft tinted ground circle
  ctx.fillStyle = theme.groundTint;
  ctx.beginPath();
  ctx.ellipse(0, 1.5, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer charging ring
  ctx.strokeStyle = isPeak ? theme.primary : theme.secondary;
  ctx.lineWidth = isPeak ? 2.2 : 1.55;
  ctx.beginPath();
  ctx.ellipse(0, 1.5, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner counter-rotating sacred / elemental runic ring for JRPG polish
  const innerRx = rx * 0.64;
  const innerRy = ry * 0.64;
  ctx.save();
  ctx.globalAlpha *= 0.72;
  ctx.strokeStyle = theme.core;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  const cSpin = -time * 3.4 - p * 2.4;
  ctx.ellipse(0, 1.5, innerRx, innerRy, 0, cSpin, cSpin + Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  // Rotating sacred/elemental tick marks during preparation & cast
  const tickCount = theme.school === 'holy' || theme.school === 'necromancy' ? 6 : 4;
  ctx.strokeStyle = theme.core;
  ctx.lineWidth = 1.3;
  const spin = time * 4.5 + p * 3.8;
  for (let i = 0; i < tickCount; i++) {
    const ang = spin + (i * Math.PI * 2) / tickCount;
    const x0 = Math.cos(ang) * rx * 0.72;
    const y0 = 1.5 + Math.sin(ang) * ry * 0.72;
    const x1 = Math.cos(ang) * rx * 1.08;
    const y1 = 1.5 + Math.sin(ang) * ry * 1.08;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws the post-body 5-phase special ability release crest / elemental flare & recovery wisps.
 */
function drawSpecialAbilityBurstOverlay(
  ctx: CanvasRenderingContext2D,
  theme: SpecialAbilityTheme,
  p: number
): void {
  ctx.save();
  ctx.lineCap = 'round';

  // Phase 1 (0..0.28): Preparation energy convergence sparks
  if (p < 0.28) {
    const gt = p / 0.28;
    const pull = 1 - gt;
    ctx.globalAlpha *= (0.35 + gt * 0.55);
    ctx.fillStyle = theme.core;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + gt * 2.1;
      const dist = 8 + pull * 16;
      const px = Math.cos(ang) * dist;
      const py = -25 + Math.sin(ang) * dist * 0.72;
      ctx.beginPath();
      ctx.arc(px, py, 1.4 + gt * 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Phase 2-4 (0.28..0.92): Elemental or physical peak activation burst + smooth recovery
  if (p >= 0.92) {
    ctx.restore();
    return;
  }
  const rt = (p - 0.28) / 0.64; // 0 -> 1
  const burstAlpha = rt < 0.28 ? rt / 0.28 : Math.pow(1 - (rt - 0.28) / 0.72, 1.6);
  ctx.globalAlpha *= Math.max(0, burstAlpha);

  if (theme.school === 'fire') {
    // Rising licking flame wreath + bright ember crest & core flash
    const h = 11 + Math.sin(rt * Math.PI) * 14;
    ctx.fillStyle = theme.primary;
    for (let i = -1; i <= 1; i++) {
      const fx = i * 9.5;
      const fy = -8 - rt * 18;
      ctx.beginPath();
      ctx.moveTo(fx - 4.4, fy);
      ctx.quadraticCurveTo(fx + i * 2.2, fy - h * 0.65, fx, fy - h);
      ctx.quadraticCurveTo(fx - i * 2.2, fy - h * 0.65, fx + 4.4, fy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.core;
      ctx.beginPath();
      ctx.moveTo(fx - 1.8, fy - 1);
      ctx.quadraticCurveTo(fx, fy - h * 0.45, fx, fy - h * 0.62);
      ctx.quadraticCurveTo(fx, fy - h * 0.45, fx + 1.8, fy - 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.primary;
    }
    ctx.strokeStyle = theme.core;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -24, 11 + rt * 13, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
  } else if (theme.school === 'ice') {
    // Orbiting sharp glacial ice shards & frost crystal ring
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -24, 11 + rt * 13, 5 + rt * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = theme.core;
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 1.05;
    for (let i = 0; i < 4; i++) {
      const ang = -Math.PI * 0.85 + i * 0.78 + rt * 0.7;
      const dist = 12 + rt * 15;
      const sx = Math.cos(ang) * dist;
      const sy = -24 + Math.sin(ang) * dist * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5.0);
      ctx.lineTo(sx + 2.6, sy);
      ctx.lineTo(sx, sy + 5.0);
      ctx.lineTo(sx - 2.6, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (theme.school === 'lightning') {
    // Crackling jagged mini-arcs snapping around caster
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.6;
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(side * 6, -34);
      ctx.lineTo(side * (14 + rt * 6), -26);
      ctx.lineTo(side * (9 + rt * 5), -18);
      ctx.lineTo(side * (18 + rt * 8), -11);
      ctx.stroke();
    }
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-12 - rt * 5, -30);
    ctx.lineTo(-4, -36 - rt * 4);
    ctx.lineTo(5, -32);
    ctx.lineTo(13 + rt * 6, -38 - rt * 3);
    ctx.stroke();
    ctx.strokeStyle = theme.core;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(0, -26, 9 + rt * 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme.school === 'nature') {
    // Swirling emerald leaf specks & rising organic curl
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -18, 12 + rt * 11, Math.PI * 0.12, Math.PI * 0.98);
    ctx.stroke();
    ctx.fillStyle = theme.primary;
    for (let i = 0; i < 4; i++) {
      const ang = i * 1.57 + rt * 2.9;
      const lx = Math.cos(ang) * (12 + rt * 13);
      const ly = -16 - rt * 17 + Math.sin(ang) * 5;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 3.5, 1.55, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = theme.core;
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.arc(i * (10 + rt * 8), -26 - rt * 12, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.school === 'holy') {
    // Luminous golden halo crest & rising divine cross-sparkles
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(0, -44 - rt * 4, 10 + rt * 9, 3.5 + rt * 1.9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = theme.core;
    ctx.lineWidth = 1.55;
    for (let i = -1; i <= 1; i += 2) {
      const px = i * (13 + rt * 10);
      const py = -24 - rt * 15;
      ctx.beginPath();
      ctx.moveTo(px, py - 4.0);
      ctx.lineTo(px, py + 4.0);
      ctx.moveTo(px - 4.0, py);
      ctx.lineTo(px + 4.0, py);
      ctx.stroke();
    }
  } else if (theme.school === 'necromancy') {
    // Rising spectral teal & deep violet soul wisps
    for (let i = 0; i < 4; i++) {
      const ang = i * 1.57 + rt * 3.5;
      const wx = Math.cos(ang) * (10 + rt * 12);
      const wy = -14 - rt * 22 + Math.sin(ang) * 4;
      ctx.fillStyle = i % 2 === 0 ? theme.primary : theme.secondary;
      ctx.beginPath();
      ctx.arc(wx, wy, 2.9 * (1 - rt * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.ellipse(0, -18 - rt * 8, 12 + rt * 11, 4.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme.school === 'blood') {
    // Aggressive crimson battle-aura burst & radiating slashes
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -24, 10 + rt * 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = theme.core;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -24, 12 + rt * 15, -0.7, 0.7);
    ctx.stroke();
    ctx.fillStyle = theme.core;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      const bx = Math.cos(a) * (10 + rt * 16);
      const by = -24 + Math.sin(a) * (8 + rt * 12);
      ctx.beginPath();
      ctx.arc(bx, by, 1.9 * (1 - rt * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Crisp physical kinetic shock-ring & double impact glint
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.35 * (1 - rt * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, -22, 11 + rt * 17, 7 + rt * 9.5, 0, -Math.PI * 0.85, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = theme.core;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(8, -24, 4.5 + rt * 9, -0.75, 0.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11 + rt * 8, -24);
    ctx.lineTo(17 + rt * 11, -24);
    ctx.stroke();
  }

  ctx.restore();
}

const PAGE_1_BASIC_ONLY_IDS = new Set<UnitEntity['defId']>([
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
]);

/**
 * 5-phase MapleStory-inspired weapon swing curve with weapon-weight tuning:
 * 1) Preparation settle -> 2) Coiled wind-up -> 3) Explosive execution through impact
 * 4) Brief overshoot hold -> 5) Smooth cubic recovery back to neutral ready stance (0).
 */
function computeSwingAngle(
  animState: UnitEntity['animState'],
  attackProgress: number,
  windupRatio: number,
  weight: 'light' | 'medium' | 'heavy' = 'medium'
): number {
  const prepShift = weight === 'heavy' ? 0.16 : weight === 'light' ? 0.08 : 0.12;
  const coilPeak = weight === 'heavy' ? -1.18 : weight === 'light' ? -0.82 : -0.96;
  const overshoot = weight === 'heavy' ? 1.32 : weight === 'light' ? 1.08 : 1.22;
  const settle = weight === 'heavy' ? 1.08 : weight === 'light' ? 0.86 : 1.0;
  const snapEnd = weight === 'heavy' ? 0.38 : weight === 'light' ? 0.28 : 0.34;
  const holdEnd = weight === 'heavy' ? 0.62 : weight === 'light' ? 0.50 : 0.56;

  if (animState === 'windup') {
    const t = Math.max(0, Math.min(1, attackProgress / Math.max(0.08, windupRatio)));
    if (t < 0.24) {
      // Subtle forward weight-shift preparation
      const p = t / 0.24;
      return prepShift * Math.sin(p * Math.PI);
    }
    // Deep expressive coil back into power pose
    const w = (t - 0.24) / 0.76;
    const easeOut = 1 - Math.pow(1 - w, weight === 'heavy' ? 2.5 : 2.1);
    return coilPeak * easeOut;
  }
  if (animState === 'attack') {
    const t = Math.max(
      0,
      Math.min(1, (attackProgress - windupRatio) / Math.max(0.08, 1 - windupRatio))
    );
    if (t < snapEnd) {
      // Fast blazing snap through the impact frame
      const p = t / snapEnd;
      const snap = 1 - Math.pow(1 - p, weight === 'heavy' ? 3.1 : 2.7);
      return coilPeak + (overshoot - coilPeak) * snap;
    }
    if (t < holdEnd) {
      // Weighty impact follow-through settle
      const p = (t - snapEnd) / Math.max(0.05, holdEnd - snapEnd);
      return overshoot - (overshoot - settle) * p;
    }
    // Smooth cubic recovery all the way back to 0 ready pose (no jerky snap to idle!)
    const p = (t - holdEnd) / Math.max(0.05, 1 - holdEnd);
    const inv = 1 - p;
    return settle * (inv * inv * (3 - 2 * inv));
  }
  return 0;
}

function computeBasicVariantMotion(
  unit: UnitEntity,
  attackProgress: number,
  weight: 'light' | 'medium' | 'heavy' = 'medium'
): {
  windupT: number;
  attackT: number;
  coil: number;
  snap: number;
  thrustNorm: number;
  env: number;
  holdEnd: number;
} {
  const wr = Math.max(0.08, unit.windupRatio);
  const snapEnd = weight === 'heavy' ? 0.3 : weight === 'light' ? 0.19 : 0.24;
  const holdEnd = weight === 'heavy' ? 0.5 : weight === 'light' ? 0.36 : 0.44;
  const coilFade = weight === 'heavy' ? 0.28 : weight === 'light' ? 0.18 : 0.22;
  const snapPeakT = weight === 'heavy' ? 0.34 : weight === 'light' ? 0.23 : 0.28;
  const windupExp = weight === 'heavy' ? 2.2 : weight === 'light' ? 1.5 : 1.85;
  const decayExp = weight === 'heavy' ? 1.45 : weight === 'light' ? 1.85 : 1.6;

  if (unit.animState === 'windup') {
    const windupT = Math.max(0, Math.min(1, attackProgress / wr));
    const s = windupT * windupT * (3 - 2 * windupT);
    const coil = Math.pow(s, windupExp * 0.5);
    return { windupT, attackT: 0, coil, snap: 0, thrustNorm: -coil, env: s, holdEnd };
  }
  if (unit.animState === 'attack') {
    const attackT = Math.max(0, Math.min(1, (attackProgress - wr) / Math.max(0.08, 1 - wr)));
    const coilLin = Math.max(0, 1 - attackT / coilFade);
    const coil = coilLin * coilLin * (3 - 2 * coilLin);

    let thrustNorm = 0;
    if (attackT < snapEnd) {
      const p = attackT / snapEnd;
      const easeOut = 1 - Math.pow(1 - p, weight === 'heavy' ? 2.8 : weight === 'light' ? 2.2 : 2.5);
      thrustNorm = -1 + 2.0 * easeOut;
    } else if (attackT < holdEnd) {
      const p = (attackT - snapEnd) / Math.max(0.04, holdEnd - snapEnd);
      thrustNorm = 1 - 0.14 * (p * p * (3 - 2 * p));
    } else {
      const p = (attackT - holdEnd) / Math.max(0.05, 1 - holdEnd);
      const inv = 1 - p;
      thrustNorm = 0.86 * (inv * inv * (3 - 2 * inv));
    }

    let snap = 0;
    if (attackT < snapPeakT) {
      snap = Math.sin((attackT / snapPeakT) * Math.PI * 0.5);
    } else {
      const d = Math.max(0, 1 - (attackT - snapPeakT) / Math.max(0.08, 1 - snapPeakT));
      snap = Math.pow(d, decayExp);
    }

    let env = 1;
    if (attackT >= holdEnd) {
      const p = (attackT - holdEnd) / Math.max(0.05, 1 - holdEnd);
      const inv = 1 - p;
      env = inv * inv * (3 - 2 * inv);
    }
    return { windupT: 1, attackT, coil, snap, thrustNorm, env, holdEnd };
  }
  return { windupT: 0, attackT: 0, coil: 0, snap: 0, thrustNorm: 0, env: 0, holdEnd };
}

export function drawPlayerTroopSprite(rc: TroopRenderContext) {
  const { ctx, unit } = rc;
  const archetype = resolveCombatAnimArchetype(unit);
  const isHeavyMachine = archetype === 'siege' || archetype === 'golem';
  const idleBreath = rc.idleBreath ?? 0;
  const runIntensity = rc.runIntensity ?? 0;
  const deathCollapse = rc.deathCollapse ?? 0;
  const visualState = rc.visualState;
  const isPage1BasicOnly = PAGE_1_BASIC_ONLY_IDS.has(unit.defId);
  const isSpecial = !isPage1BasicOnly && (visualState === 'special' || unit.abilityAnimTimer > 0);
  const isBlockingSpecialSwing =
    isSpecial &&
    unit.abilityAnimKind !== 'bloodrage' &&
    unit.abilityAnimKind !== 'divine_protection';
  const hasMeleeVariant =
    !isBlockingSpecialSwing &&
    !unit.summonSpriteKey &&
    unit.faction === 'player' &&
    BASIC_MELEE_VARIANT_TROOP_IDS.has(unit.defId);
  const attackVariant: 0 | 1 | 2 = hasMeleeVariant
    ? ((rc.attackVariant ?? unit.visualBasicAttackVariant ?? ((unit.uid % 3) as 0 | 1 | 2)) as 0 | 1 | 2)
    : 0;
  const specialProg =
    rc.specialProgress !== undefined && rc.specialProgress > 0
      ? rc.specialProgress
      : unit.abilityAnimTimer > 0 && unit.abilityAnimDuration > 0
        ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / unit.abilityAnimDuration))
        : 0;
  const specialTheme =
    isSpecial && deathCollapse <= 0.001
      ? getSpecialAbilityTheme(unit.abilityAnimKind, unit.defId)
      : null;
  const hitRecoil = rc.hitRecoil ?? 0;

  // Compute normalized attack execution phase once for body kinematics & VFX
  let windupT = 0;
  let attackT = 0;
  let execSnap = 0;
  if (unit.animState === 'windup') {
    windupT = Math.max(0, Math.min(1, rc.attackProgress / Math.max(0.08, unit.windupRatio)));
  } else if (unit.animState === 'attack') {
    attackT = Math.max(
      0,
      Math.min(1, (rc.attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio))
    );
    execSnap = attackT < 0.65 ? Math.sin((attackT / 0.65) * Math.PI) : 0;
  }

  // Compute kinetic stride context without mutating caller's object
  const boostedStride =
    runIntensity > 0.05 && !isHeavyMachine
      ? rc.stride * (1 + runIntensity * 0.22)
      : rc.stride;
  const effectiveRc: TroopRenderContext =
    boostedStride === rc.stride && rc.attackVariant === attackVariant
      ? rc
      : { ...rc, stride: boostedStride, attackVariant };

  // Pre-body 5-phase special ability preparation sigil OR standard caster rune circle
  if (specialTheme && !rc.hitFlash) {
    drawSpecialAbilityGroundAura(ctx, specialTheme, specialProg, rc.time);
  } else if (
    archetype === 'magic' &&
    deathCollapse <= 0.001 &&
    !rc.hitFlash &&
    (unit.animState === 'windup' || unit.animState === 'attack' || isSpecial)
  ) {
    const runeColor = getCasterEffectColor(unit.defId);
    const charge = unit.animState === 'windup' ? windupT : Math.max(0.2, 1 - attackT * 0.8);
    ctx.save();
    ctx.globalAlpha *= 0.28 + 0.42 * charge;
    ctx.strokeStyle = runeColor;
    ctx.lineWidth = isSpecial ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 13.5 + charge * 5.0, 4.2 + charge * 1.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();

  // ---------------- CHARACTER-APPROPRIATE DEATH KINEMATICS ----------------
  if (deathCollapse > 0.001) {
    if (unit.summonSpriteKey === 'skeleton_warrior') {
      // Collapse swiftly downward so scattered bones pop cleanly off the road
      ctx.translate(-deathCollapse * 2.0, deathCollapse * 7.5);
      ctx.rotate(-deathCollapse * 1.05);
      ctx.scale(1 + deathCollapse * 0.22, Math.max(0.28, 1 - deathCollapse * 0.72));
    } else if (archetype === 'golem') {
      // Massive seismic slump with heavy vertical drop
      ctx.translate(0, deathCollapse * 11.0);
      ctx.rotate(deathCollapse * 0.22);
      ctx.scale(1 + deathCollapse * 0.22, Math.max(0.45, 1 - deathCollapse * 0.52));
    } else if (archetype === 'siege') {
      // Heavy timber chassis tips nose-first into the road
      ctx.translate(deathCollapse * 4.5, deathCollapse * 4.5);
      ctx.rotate(deathCollapse * 0.36);
      ctx.scale(1 + deathCollapse * 0.08, Math.max(0.65, 1 - deathCollapse * 0.35));
    } else if (archetype === 'magic') {
      // Ethereal levitation rise before dissolving into elemental motes
      ctx.translate(-deathCollapse * 1.5, -deathCollapse * 10.5);
      ctx.scale(Math.max(0.68, 1 - deathCollapse * 0.26), 1 + deathCollapse * 0.14);
    } else if (archetype === 'heavy_cleave' || unit.defId === 'paladin' || unit.defId === 'halberdier' || unit.defId === 'cavalry') {
      // Weighty knee-drop & heavy grounded armor crash
      ctx.translate(-deathCollapse * 3.8, deathCollapse * 4.2);
      ctx.rotate(-deathCollapse * 0.92);
      ctx.scale(1 + deathCollapse * 0.14, Math.max(0.46, 1 - deathCollapse * 0.52));
    } else {
      // Snappy agile knockback arc & natural collapse onto the road
      const hop = Math.sin(Math.min(1, deathCollapse * 1.35) * Math.PI) * -7.5;
      ctx.translate(-deathCollapse * 8.5, hop + deathCollapse * 3.0);
      ctx.rotate(-deathCollapse * 1.18);
      ctx.scale(1 + deathCollapse * 0.12, Math.max(0.44, 1 - deathCollapse * 0.52));
    }
  } else if (archetype === 'golem') {
    // Lumbering stone titan anticipation & ground slam smash (3 distinct basic variations)
    let tx = 0;
    let ty = 0;
    let rot = 0;
    if (unit.animState === 'windup') {
      const sW = windupT * windupT * (3 - 2 * windupT);
      const coil = Math.pow(sW, 1.1);
      if (hasMeleeVariant && attackVariant === 1) {
        rot = -coil * 0.14;
        tx = -coil * 3.8;
        ty = -coil * 0.8;
      } else if (hasMeleeVariant && attackVariant === 2) {
        rot = -coil * 0.08;
        ty = -coil * 4.5;
      } else {
        rot = -coil * 0.11;
        ty = -coil * 2.5;
      }
    } else if (unit.animState === 'attack') {
      const wLinear = hasMeleeVariant ? Math.max(0, 1 - attackT / 0.28) : 0;
      const wCarry = wLinear * wLinear * (3 - 2 * wLinear);
      if (hasMeleeVariant && attackVariant === 1) {
        rot = -wCarry * 0.14 + execSnap * 0.12;
        tx = -wCarry * 3.8 + execSnap * 7.8;
        ty = -wCarry * 0.8 + execSnap * 0.6;
      } else if (hasMeleeVariant && attackVariant === 2) {
        rot = -wCarry * 0.08 + execSnap * 0.24;
        tx = execSnap * 4.2;
        ty = -wCarry * 4.5 + execSnap * 4.2;
      } else {
        rot = -wCarry * 0.11 + execSnap * 0.16;
        tx = execSnap * 5.2;
        ty = -wCarry * 2.5 + execSnap * 2.2;
      }
    }
    ctx.translate(tx, ty);
    ctx.rotate(rot);
  } else if (archetype === 'siege') {
    // Subtle chassis kickback recoil on trebuchet launch
    if (unit.animState === 'attack') {
      ctx.translate(-execSnap * 2.8, 0);
      ctx.rotate(-execSnap * 0.045);
    }
  } else {
    // MapleStory-inspired archetype-specific body choreography
    const absStride = Math.abs(rc.stride);
    let sx = 1;
    let sy = 1;
    let tx = 0;
    let ty = 0;
    let rot = 0;

    if (runIntensity > 0.04) {
      const leanFactor = archetype === 'heavy_cleave' ? 0.075 : archetype === 'dual_blade' ? 0.14 : 0.11;
      const bounceFactor = archetype === 'heavy_cleave' ? 1.65 : 2.35;
      rot += runIntensity * leanFactor + rc.stride * 0.025 * runIntensity;
      ty -= absStride * bounceFactor;
      sx *= 1 - absStride * 0.032;
      sy *= 1 + absStride * 0.052;
    } else if (unit.animState === 'march') {
      const marchLean = archetype === 'heavy_cleave' ? 0.025 : archetype === 'dual_blade' ? 0.06 : 0.042;
      const marchBounce = archetype === 'heavy_cleave' ? 0.9 : 1.35;
      rot += marchLean + rc.stride * (archetype === 'heavy_cleave' ? 0.026 : 0.018);
      ty -= absStride * marchBounce;
      sx *= 1 - absStride * 0.022;
      sy *= 1 + absStride * 0.038;
    } else if (visualState === 'idle' || unit.animState === 'recover') {
      // Phase-offset dual-harmonic breathing & subtle organic weight shift so squads stay alive
      const phase = unit.uid * 1.37;
      const breathWave = idleBreath + Math.sin(rc.time * 4.1 + phase) * 0.14;
      const sway = Math.sin(rc.time * 1.85 + phase * 0.7) * 0.014;
      rot += idleBreath * 0.011 + sway;
      ty -= Math.max(0, idleBreath) * 0.45;
      sx *= 1 - breathWave * 0.016;
      sy *= 1 + breathWave * 0.028;
    }

    if (unit.animState === 'windup') {
      const sW = windupT * windupT * (3 - 2 * windupT);
      const coil =
        archetype === 'heavy_cleave'
          ? Math.pow(sW, 1.1)
          : archetype === 'dual_blade'
            ? Math.pow(sW, 0.75)
            : Math.pow(sW, 0.925);
      if (archetype === 'heavy_cleave') {
        if (hasMeleeVariant && attackVariant === 1) {
          // Overhead hoist
          rot -= coil * 0.18;
          ty -= coil * 2.2;
          sx *= 1 - coil * 0.04;
          sy *= 1 + coil * 0.06;
        } else if (hasMeleeVariant && attackVariant === 2) {
          // Low rising coil / shield brace
          rot -= coil * 0.06;
          tx -= coil * 3.0;
          ty += coil * 1.4;
          sx *= 1 + coil * 0.12;
          sy *= 1 - coil * 0.12;
        } else {
          rot -= coil * 0.14;
          tx -= coil * 2.4;
          sx *= 1 + coil * 0.11;
          sy *= 1 - coil * 0.11;
        }
      } else if (archetype === 'thrust') {
        if (hasMeleeVariant && attackVariant === 1) {
          // High angled upward thrust windup
          rot -= coil * 0.12;
          tx -= coil * 2.2;
          ty -= coil * 1.2;
        } else if (hasMeleeVariant && attackVariant === 2) {
          // Deep low sweeping lunge windup
          rot += coil * 0.05;
          tx -= coil * 4.2;
          ty += coil * 1.2;
          sx *= 1 + coil * 0.09;
          sy *= 1 - coil * 0.07;
        } else {
          rot -= coil * 0.09;
          tx -= coil * 3.0;
          sx *= 1 + coil * 0.08;
          sy *= 1 - coil * 0.06;
        }
      } else if (archetype === 'dual_blade') {
        if (hasMeleeVariant && attackVariant === 2) {
          // Deep crouch coil for sweeping/double lunge
          rot += coil * 0.14;
          tx -= coil * 2.6;
          ty += coil * 1.8;
          sx *= 1 + coil * 0.12;
          sy *= 1 - coil * 0.12;
        } else if (hasMeleeVariant && attackVariant === 1) {
          rot -= coil * 0.06;
          tx -= coil * 1.4;
          sx *= 1 + coil * 0.07;
          sy *= 1 - coil * 0.07;
        } else {
          rot += coil * 0.08;
          tx -= coil * 1.8;
          sx *= 1 + coil * 0.1;
          sy *= 1 - coil * 0.1;
        }
      } else if (archetype === 'ranged') {
        rot -= coil * 0.06;
        tx -= coil * 1.2;
        sx *= 1 + coil * 0.035;
        sy *= 1 - coil * 0.025;
      } else if (archetype === 'magic') {
        // Levitation hover lift while channeling spell
        ty -= coil * 4.4;
        sx *= 1 - coil * 0.04;
        sy *= 1 + coil * 0.08;
      } else {
        if (hasMeleeVariant && attackVariant === 1) {
          // Diagonal overhead raise
          rot -= coil * 0.13;
          ty -= coil * 1.4;
          sx *= 1 + coil * 0.06;
          sy *= 1 - coil * 0.03;
        } else if (hasMeleeVariant && attackVariant === 2) {
          // Low reverse-side crouch coil
          rot += coil * 0.05;
          tx -= coil * 2.2;
          ty += coil * 1.2;
          sx *= 1 + coil * 0.09;
          sy *= 1 - coil * 0.08;
        } else {
          rot -= coil * 0.1;
          tx -= coil * 1.6;
          sx *= 1 + coil * 0.08;
          sy *= 1 - coil * 0.07;
        }
      }
    } else if (unit.animState === 'attack') {
      const wFade =
        archetype === 'heavy_cleave' ? 0.28 : archetype === 'dual_blade' ? 0.18 : 0.22;
      const wLinear = hasMeleeVariant ? Math.max(0, 1 - attackT / wFade) : 0;
      const wCarry = wLinear * wLinear * (3 - 2 * wLinear);
      if (archetype === 'heavy_cleave') {
        if (hasMeleeVariant && attackVariant === 1) {
          rot += -wCarry * 0.18 + execSnap * 0.22;
          tx += execSnap * 3.8;
          ty += -wCarry * 2.2 + execSnap * 1.8;
          sx *= (1 - wCarry * 0.04) * (1 - execSnap * 0.05);
          sy *= (1 + wCarry * 0.06) * (1 + execSnap * 0.06);
        } else if (hasMeleeVariant && attackVariant === 2) {
          rot += -wCarry * 0.06 + execSnap * 0.11;
          tx += -wCarry * 3.0 + execSnap * 5.8;
          ty += wCarry * 1.4 - execSnap * 1.2;
          sx *= (1 + wCarry * 0.12) * (1 + execSnap * 0.04);
          sy *= (1 - wCarry * 0.12) * (1 - execSnap * 0.03);
        } else {
          rot += -wCarry * 0.14 + execSnap * 0.16;
          tx += -wCarry * 2.4 + execSnap * 4.6;
          sx *= (1 + wCarry * 0.11) * (1 - execSnap * 0.06);
          sy *= (1 - wCarry * 0.11) * (1 + execSnap * 0.09);
        }
      } else if (archetype === 'thrust') {
        if (hasMeleeVariant && attackVariant === 1) {
          rot += -wCarry * 0.12 + execSnap * 0.06;
          tx += -wCarry * 2.2 + execSnap * (unit.defId === 'cavalry' ? 4.8 : 4.2);
          ty += -wCarry * 1.2 - execSnap * 1.8;
          sx *= 1 + execSnap * 0.05;
          sy *= 1 - execSnap * 0.02;
        } else if (hasMeleeVariant && attackVariant === 2) {
          rot += wCarry * 0.05 + execSnap * 0.16;
          tx += -wCarry * 4.2 + execSnap * (unit.defId === 'cavalry' ? 7.2 : 6.6);
          ty += wCarry * 1.2 + execSnap * 1.0;
          sx *= (1 + wCarry * 0.09) * (1 + execSnap * 0.08);
          sy *= (1 - wCarry * 0.07) * (1 - execSnap * 0.06);
        } else {
          rot += -wCarry * 0.09 + execSnap * 0.12;
          tx += -wCarry * 3.0 + execSnap * (unit.defId === 'cavalry' ? 6.5 : 4.8);
          sx *= (1 + wCarry * 0.08) * (1 + execSnap * 0.06);
          sy *= (1 - wCarry * 0.06) * (1 - execSnap * 0.05);
        }
      } else if (archetype === 'dual_blade') {
        if (hasMeleeVariant && attackVariant === 2) {
          rot += wCarry * 0.14 + execSnap * 0.22;
          tx += -wCarry * 2.6 + execSnap * 6.8;
          ty += wCarry * 1.8 + execSnap * 0.8;
          sx *= (1 + wCarry * 0.12) * (1 + execSnap * 0.05);
          sy *= (1 - wCarry * 0.12) * (1 - execSnap * 0.04);
        } else if (hasMeleeVariant && attackVariant === 1) {
          rot += -wCarry * 0.06 + execSnap * 0.12;
          tx += -wCarry * 1.4 + execSnap * 3.2;
          ty -= execSnap * 1.2;
          sx *= (1 + wCarry * 0.07) * (1 - execSnap * 0.05);
          sy *= (1 - wCarry * 0.07) * (1 + execSnap * 0.09);
        } else {
          rot += wCarry * 0.08 + execSnap * 0.18;
          tx += -wCarry * 1.8 + execSnap * 4.2;
          sx *= (1 + wCarry * 0.1) * (1 - execSnap * 0.04);
          sy *= (1 - wCarry * 0.1) * (1 + execSnap * 0.07);
        }
      } else if (archetype === 'ranged') {
        // Crisp bow/crossbow release kickback brace
        rot -= execSnap * 0.075;
        tx -= execSnap * 2.4;
        sx *= 1 + execSnap * 0.04;
        sy *= 1 - execSnap * 0.02;
      } else if (archetype === 'magic') {
        // Elevated spell release flourish
        ty -= execSnap * 4.8;
        rot += execSnap * 0.06;
        sx *= 1 + execSnap * 0.06;
        sy *= 1 + execSnap * 0.04;
      } else {
        if (hasMeleeVariant && attackVariant === 1) {
          rot += -wCarry * 0.13 + execSnap * 0.17;
          tx += execSnap * 3.6;
          ty += -wCarry * 1.4 + execSnap * 1.0;
          sx *= (1 + wCarry * 0.06) * (1 - execSnap * 0.04);
          sy *= (1 - wCarry * 0.03) * (1 + execSnap * 0.05);
        } else if (hasMeleeVariant && attackVariant === 2) {
          rot += wCarry * 0.05 + execSnap * 0.08;
          tx += -wCarry * 2.2 + execSnap * 4.4;
          ty += wCarry * 1.2 - execSnap * 1.2;
          sx *= (1 + wCarry * 0.09) * (1 + execSnap * 0.03);
          sy *= (1 - wCarry * 0.08) * (1 + execSnap * 0.08);
        } else {
          rot += -wCarry * 0.1 + execSnap * 0.13;
          tx += -wCarry * 1.6 + execSnap * 3.2;
          sx *= (1 + wCarry * 0.08) * (1 - execSnap * 0.055);
          sy *= (1 - wCarry * 0.07) * (1 + execSnap * 0.075);
        }
      }
    }

    if (hitRecoil > 0.01) {
      rot -= hitRecoil * 0.085;
      tx -= hitRecoil * 1.45;
      sx *= 1 + hitRecoil * 0.095;
      sy *= 1 - hitRecoil * 0.075;
    }

    if (tx !== 0 || ty !== 0) ctx.translate(tx, ty);
    if (rot !== 0) ctx.rotate(rot);
    ctx.scale(sx, sy);
  }

  if (unit.summonSpriteKey === 'skeleton_warrior') {
    drawPlayerSkeletonWarrior(effectiveRc);
    ctx.restore();
    return;
  }

  switch (unit.defId) {
    case 'swordsman':
      drawSwordsman(effectiveRc);
      break;
    case 'spearman':
      drawSpearman(effectiveRc);
      break;
    case 'archer':
      drawArcher(effectiveRc);
      break;
    case 'cavalry':
      drawCavalry(effectiveRc);
      break;
    case 'healer':
      drawHealer(effectiveRc);
      break;
    case 'assassin':
      drawAssassin(effectiveRc);
      break;
    case 'mage':
      drawMage(effectiveRc);
      break;
    case 'tank':
      drawTank(effectiveRc);
      break;
    case 'siege_engine':
      drawSiegeEngine(effectiveRc);
      break;
    case 'golem':
      drawGolem(effectiveRc);
      break;
    case 'greatsword':
      drawGreatsword(effectiveRc);
      break;
    case 'longbowman':
      drawLongbowman(effectiveRc);
      break;
    case 'berserker':
      drawBerserker(effectiveRc);
      break;
    case 'blade_dancer':
      drawBladeDancer(effectiveRc);
      break;
    case 'executioner':
      drawExecutioner(effectiveRc);
      break;
    case 'ice_mage':
      drawIceMage(effectiveRc);
      break;
    case 'fire_sorcerer':
      drawFireSorcerer(effectiveRc);
      break;
    case 'stormcaller':
      drawStormcaller(effectiveRc);
      break;
    case 'necromancer':
      drawPlayerNecromancer(effectiveRc);
      break;
    case 'druid':
      drawDruid(effectiveRc);
      break;
    case 'crossbowman':
      drawCrossbowman(effectiveRc);
      break;
    case 'frost_archer':
      drawFrostArcher(effectiveRc);
      break;
    case 'paladin':
      drawPaladin(effectiveRc);
      break;
    case 'halberdier':
      drawHalberdier(effectiveRc);
      break;
    case 'hammer_warrior':
      drawHammerWarrior(effectiveRc);
      break;
    case 'bear_paws':
      drawBearPaws(effectiveRc);
      break;
    case 'albion_crossbow':
      drawAlbionCrossbow(effectiveRc);
      break;
    case 'whispering_bow':
      drawWhisperingBow(effectiveRc);
      break;
    case 'dagger_pair':
      drawDaggerPair(effectiveRc);
      break;
    case 'holy_staff':
      drawHolyStaff(effectiveRc);
      break;
    case 'spear_vanguard':
      drawSpearVanguard(effectiveRc);
      break;
    case 'kingmaker':
      drawKingmaker(effectiveRc);
      break;
    case 'battle_support':
      drawBattleSupport(effectiveRc);
      break;
    case 'stone_golem':
      drawStoneGolem(effectiveRc);
      break;
    case 'holy_tank':
      drawHolyTank(effectiveRc);
      break;
    case 'fire_siege':
      drawFireSiege(effectiveRc);
      break;
  }

  // --------------- SIGNATURE ATTACK RELEASE & IMPACT VFX ---------------
  if (deathCollapse <= 0.001 && !rc.hitFlash && unit.animState === 'attack' && attackT > 0.02 && attackT < 0.72) {
    const arcAlpha = Math.sin((attackT / 0.72) * Math.PI);
    ctx.lineCap = 'round';

    if (archetype === 'thrust') {
      // Kinetic piercing wind-cone, speed streaks & spear/lance-tip starburst (3 distinct angles/arcs)
      const len = 15 + attackT * 21;
      const tipX = (unit.defId === 'cavalry' ? 29 : 25) + attackT * 12;
      const tipY = unit.defId === 'cavalry' ? -30 : -24;
      ctx.save();
      if (hasMeleeVariant && attackVariant === 1) {
        ctx.translate(tipX - 18, tipY);
        ctx.rotate(-0.28);
        ctx.translate(-(tipX - 18), -tipY);
      } else if (hasMeleeVariant && attackVariant === 2) {
        ctx.translate(tipX - 18, tipY + 2);
        ctx.rotate(0.14);
        ctx.translate(-(tipX - 18), -(tipY + 2));
      }
      ctx.strokeStyle = isSpecial
        ? `rgba(253, 224, 71, ${(arcAlpha * 0.94).toFixed(2)})`
        : `rgba(224, 242, 254, ${(arcAlpha * 0.82).toFixed(2)})`;
      ctx.lineWidth = isSpecial ? 3.0 : hasMeleeVariant && attackVariant === 2 ? 2.6 : 2.1;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 2 && unit.defId === 'spear_vanguard') {
        ctx.arc(10, -24, 26, -0.78, 0.52);
      } else if (hasMeleeVariant && attackVariant === 2 && unit.defId === 'cavalry') {
        ctx.ellipse(18, -29, 26, 8.5, -0.1, -0.75, 0.65);
      } else {
        ctx.moveTo(tipX - len, tipY);
        ctx.lineTo(tipX + (hasMeleeVariant && attackVariant === 2 ? 11 : 7), tipY);
        ctx.moveTo(tipX - len * 0.72, tipY - 5);
        ctx.lineTo(tipX - 2, tipY - 5);
        ctx.moveTo(tipX - len * 0.72, tipY + 5);
        ctx.lineTo(tipX - 2, tipY + 5);
      }
      ctx.stroke();

      // Piercing lance-tip starburst glint
      ctx.strokeStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.88).toFixed(2)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(tipX + 3, tipY - 4.5);
      ctx.lineTo(tipX + 3, tipY + 4.5);
      ctx.moveTo(tipX - 1.5, tipY);
      ctx.lineTo(tipX + 7.5, tipY);
      ctx.stroke();
      ctx.restore();
    } else if (archetype === 'dual_blade') {
      // Silky double-layered slash smear arcs varying distinctly per attack variant
      const cMain =
        unit.defId === 'blade_dancer'
          ? `rgba(56, 189, 248, ${(arcAlpha * 0.88).toFixed(2)})`
          : unit.defId === 'bear_paws'
            ? `rgba(248, 113, 113, ${(arcAlpha * 0.85).toFixed(2)})`
            : `rgba(192, 132, 252, ${(arcAlpha * 0.86).toFixed(2)})`;
      ctx.strokeStyle = cMain;
      ctx.lineWidth = isSpecial ? 3.5 : 2.6;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 0) {
        ctx.arc(8, -24, 16.5, -1.15, 0.35);
      } else if (hasMeleeVariant && attackVariant === 1) {
        ctx.arc(9, -22, 15.8, -0.35, 1.15);
      } else {
        ctx.arc(8, -23, 16.5, -1.08, 0.48);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9, -24, 14.5, -0.48, 1.08);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.82).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 1) {
        ctx.arc(9.5, -22.5, 14.2, -0.22, 0.96);
      } else {
        ctx.arc(8.5, -23.5, 15.2, -0.82, 0.62);
      }
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.9).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(21.5, -16.5, 1.45, 0, Math.PI * 2);
      ctx.arc(20, -31.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (archetype === 'heavy_cleave' || archetype === 'golem') {
      // Sweeping cleave crescent varied per strike (0: horizontal, 1: overhead vertical, 2: rising/ground)
      const primaryColor =
        unit.defId === 'kingmaker'
          ? `rgba(250, 204, 21, ${(arcAlpha * 0.96).toFixed(2)})`
          : unit.defId === 'executioner' || unit.defId === 'berserker'
            ? `rgba(244, 63, 94, ${(arcAlpha * 0.9).toFixed(2)})`
            : isSpecial
              ? `rgba(253, 224, 71, ${(arcAlpha * 0.94).toFixed(2)})`
              : `rgba(226, 232, 240, ${(arcAlpha * 0.78).toFixed(2)})`;
      const radius = archetype === 'golem' ? 24.5 : 22;
      const cx = archetype === 'golem' ? 10 : 8;
      const cy = archetype === 'golem' ? -28 : -25;
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = unit.defId === 'kingmaker' || isSpecial ? 4.8 : 3.6;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 0) {
        // Wide flattened horizontal cleave arc
        ctx.ellipse(cx + 3, cy + 2, radius + 3.5, radius * 0.42, 0.04, -1.05, 0.98);
      } else if (hasMeleeVariant && attackVariant === 1) {
        // Tall vertical overhead smash arc
        ctx.arc(cx, cy - 3, radius + 1.5, -1.52, 0.85);
      } else if (hasMeleeVariant && attackVariant === 2) {
        // Rising diagonal or heavy low ground slam arc
        ctx.ellipse(cx + 2, cy + 1, radius + 1.5, radius * 0.72, -0.42, -0.95, 1.15);
      } else {
        ctx.arc(cx, cy, radius, -1.2, 0.98);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.88).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 0) {
        ctx.ellipse(cx + 3.5, cy + 2, radius + 1.2, radius * 0.34, 0.04, -0.88, 0.8);
      } else if (hasMeleeVariant && attackVariant === 1) {
        ctx.arc(cx + 0.6, cy - 3, radius - 0.8, -1.32, 0.68);
      } else if (hasMeleeVariant && attackVariant === 2) {
        ctx.ellipse(cx + 2.4, cy + 1, radius - 0.8, radius * 0.6, -0.42, -0.78, 0.95);
      } else {
        ctx.arc(cx + 0.6, cy, radius - 2.2, -0.98, 0.8);
      }
      ctx.stroke();
      if (attackT > 0.25 && (!hasMeleeVariant || attackVariant !== 0 || archetype === 'golem')) {
        ctx.strokeStyle = `rgba(241, 245, 249, ${(arcAlpha * 0.52).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx + 12, -1, 7 + attackT * 10, 2.2 + attackT * 1.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (archetype === 'balanced_melee') {
      // Crisp double-layered blade arc varied per strike (0: horizontal, 1: diagonal down, 2: reverse/bash)
      const cArc =
        unit.defId === 'paladin' || unit.defId === 'holy_tank' || unit.defId === 'battle_support'
          ? `rgba(253, 224, 71, ${(arcAlpha * 0.9).toFixed(2)})`
          : unit.summonSpriteKey === 'skeleton_warrior'
            ? `rgba(45, 212, 191, ${(arcAlpha * 0.84).toFixed(2)})`
            : isSpecial
              ? `rgba(253, 224, 71, ${(arcAlpha * 0.92).toFixed(2)})`
              : `rgba(224, 242, 254, ${(arcAlpha * 0.8).toFixed(2)})`;
      ctx.strokeStyle = cArc;
      ctx.lineWidth = isSpecial ? 3.4 : 2.65;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 0) {
        // Horizontal chest-level slash
        ctx.ellipse(9, -23, 19.5, 6.8, 0.04, -1.05, 0.95);
      } else if (hasMeleeVariant && attackVariant === 1) {
        // Steep diagonal downward slash
        ctx.arc(8, -26, 18.8, -1.32, 0.65);
      } else if (hasMeleeVariant && attackVariant === 2) {
        // Reverse upward / shield-bash forward shock arc
        ctx.ellipse(8.5, -22, 18.2, 11.2, -0.42, -0.78, 1.15);
      } else {
        ctx.arc(8, -24, 17.8, -0.98, 0.86);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.82).toFixed(2)})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      if (hasMeleeVariant && attackVariant === 0) {
        ctx.ellipse(9.4, -23, 17.6, 5.4, 0.04, -0.84, 0.78);
      } else if (hasMeleeVariant && attackVariant === 1) {
        ctx.arc(8.5, -26, 16.8, -1.1, 0.5);
      } else if (hasMeleeVariant && attackVariant === 2) {
        ctx.ellipse(8.9, -22, 16.4, 9.4, -0.42, -0.62, 0.96);
      } else {
        ctx.arc(8.5, -24, 16.0, -0.8, 0.7);
      }
      ctx.stroke();
    } else if (archetype === 'ranged' && attackT < 0.48) {
      // Bowstring release / crossbow muzzle snap ring + slipstream wisps
      const rT = attackT / 0.48;
      const rAlpha = (1 - rT) * 0.86;
      const rCol =
        unit.defId === 'frost_archer'
          ? `rgba(125, 211, 252, ${rAlpha.toFixed(2)})`
          : unit.defId === 'whispering_bow'
            ? `rgba(52, 211, 153, ${rAlpha.toFixed(2)})`
            : `rgba(254, 240, 138, ${rAlpha.toFixed(2)})`;
      ctx.strokeStyle = rCol;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(16 + rT * 8, -23, 2.5 + rT * 5.2, 5.5 + rT * 4.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(14 + rT * 4, -27);
      ctx.lineTo(24 + rT * 11, -27);
      ctx.moveTo(14 + rT * 4, -19);
      ctx.lineTo(24 + rT * 11, -19);
      ctx.stroke();
    } else if (archetype === 'siege' && attackT < 0.55) {
      // Warm timber launch dust puff or blazing ember burst on siege firing
      const sT = attackT / 0.55;
      const sAlpha = (1 - sT) * 0.78;
      if (unit.defId === 'fire_siege') {
        ctx.fillStyle = `rgba(251, 146, 60, ${sAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(10 + sT * 8, -32 - sT * 10, 4.5 + sT * 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${(sAlpha * 0.9).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(10 + sT * 8, -32 - sT * 10, 2.2 + sT * 2.0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(214, 211, 209, ${(sAlpha * 0.75).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-8 - sT * 10, -4 - sT * 6, 3.2 + sT * 4.8, 0, Math.PI * 2);
        ctx.arc(4 + sT * 6, -30 - sT * 8, 2.8 + sT * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (unit.defId === 'healer' || unit.defId === 'holy_staff') {
      // Pure restorative healing aura rings & gentle cross sparkles (NO offensive spell burst)
      const isHoly = unit.defId === 'holy_staff';
      const ringColor = isHoly ? '#fde047' : '#86efac';
      const coreColor = isHoly ? '#fef9c3' : '#dcfce7';
      const cy = isHoly ? -42 : -33;
      const cx = isHoly ? 7.5 : 10.5;
      ctx.save();
      ctx.globalAlpha *= arcAlpha * (isHoly ? 0.9 : 0.78);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = isHoly ? 2.2 : 1.65;
      ctx.beginPath();
      ctx.arc(cx, cy, (isHoly ? 6.5 : 4.5) + attackT * (isHoly ? 11.5 : 8.5), 0, Math.PI * 2);
      ctx.stroke();

      // Rising gentle healing cross sparkles
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = isHoly ? 1.55 : 1.25;
      const crossCount = isHoly ? 2 : 1;
      for (let i = 0; i < crossCount; i++) {
        const px = cx + (i === 0 ? 5.5 : -6.5);
        const py = cy - 4 - attackT * 11 - i * 4;
        const sz = isHoly ? 3.2 : 2.5;
        ctx.beginPath();
        ctx.moveTo(px, py - sz);
        ctx.lineTo(px, py + sz);
        ctx.moveTo(px - sz, py);
        ctx.lineTo(px + sz, py);
        ctx.stroke();
      }
      ctx.restore();
    } else if (archetype === 'magic') {
      // Elemental offensive spell-release energy ring & orbiting arcane motes
      const c = getCasterEffectColor(unit.defId);
      ctx.save();
      ctx.globalAlpha *= arcAlpha * 0.88;
      ctx.strokeStyle = c;
      ctx.lineWidth = isSpecial ? 2.75 : 2.0;
      ctx.beginPath();
      ctx.arc(10.5, -39.5, 5.5 + attackT * 11.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) {
        const a = rc.time * 7 + (i * Math.PI * 2) / 3;
        const rr = 6 + attackT * 10;
        ctx.beginPath();
        ctx.arc(10.5 + Math.cos(a) * rr, -39.5 + Math.sin(a) * rr, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Defensive shield-block glint arc for shield-bearers taking hits
  if (
    deathCollapse <= 0.001 &&
    hitRecoil > 0.35 &&
    !rc.hitFlash &&
    (unit.defId === 'swordsman' ||
      unit.defId === 'tank' ||
      unit.defId === 'paladin' ||
      unit.defId === 'holy_tank')
  ) {
    const bp = (hitRecoil - 0.35) / 0.65;
    ctx.save();
    ctx.globalAlpha *= bp * 0.9;
    ctx.strokeStyle = unit.defId === 'paladin' || unit.defId === 'holy_tank' ? '#fef08a' : '#e0f2fe';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(9, -21, 9 + (1 - bp) * 4, -0.95, 0.95);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle crisp hit-reaction spark crossflash on impact (no shaky jitter!)
  if (deathCollapse <= 0.001 && hitRecoil > 0.45 && !rc.hitFlash) {
    const sp = (hitRecoil - 0.45) / 0.55;
    ctx.save();
    ctx.globalAlpha *= sp * 0.85;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, -26 - 6 * sp);
    ctx.lineTo(2, -26 + 6 * sp);
    ctx.moveTo(2 - 6 * sp, -26);
    ctx.lineTo(2 + 6 * sp, -26);
    ctx.stroke();
    ctx.restore();
  }

  // Post-body 5-phase special ability release flare & smooth recovery wisps
  if (specialTheme && !rc.hitFlash) {
    drawSpecialAbilityBurstOverlay(ctx, specialTheme, specialProg);
  }

  ctx.restore();

  // ---------------- CHARACTER-APPROPRIATE THEMED DEATH VFX ----------------
  if (deathCollapse > 0.01) {
    const d = deathCollapse;
    ctx.save();
    if (unit.summonSpriteKey === 'skeleton_warrior') {
      // Bouncing bone shards + rising spectral teal soul wisp
      const boneAlpha = Math.max(0, 1 - d * 0.72);
      ctx.globalAlpha *= boneAlpha;
      ctx.fillStyle = '#e5e0d5';
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.85;
      const shards: Array<[number, number, number]> = [
        [-d * 14, -Math.sin(d * Math.PI) * 18 - 2, 0.8 + d * 2.8],
        [d * 13, -Math.sin(d * Math.PI) * 14 - 3, -0.4 - d * 2.5],
        [d * 5, -Math.sin(d * Math.PI) * 24 - 1, 1.1 + d * 3.1],
      ];
      for (const [bx, by, rot] of shards) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rot);
        ctx.fillRect(-3.5, -1.2, 7.0, 2.4);
        ctx.strokeRect(-3.5, -1.2, 7.0, 2.4);
        ctx.restore();
      }
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.arc(0, -14 - d * 28, Math.max(0.5, 4.5 * (1 - d * 0.6)), 0, Math.PI * 2);
      ctx.fill();
    } else if (archetype === 'golem') {
      // Shattering glowing cyan boulder chunks & heavy ground dust wave
      ctx.strokeStyle = `rgba(214, 211, 209, ${(Math.max(0, 1 - d) * 0.78).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 + d * 24, 4 + d * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5f676e';
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.9;
      for (const [dx, peak, sz] of [
        [-18, 22, 5.5],
        [16, 20, 5.0],
        [-7, 30, 4.2],
        [9, 26, 4.5],
      ] as const) {
        const px = dx * d;
        const py = -Math.sin(d * Math.PI) * peak - 3;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        ctx.strokeRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
    } else if (archetype === 'magic') {
      // Rising themed elemental dissolution motes
      const c = getCasterEffectColor(unit.defId);
      ctx.fillStyle = c;
      ctx.globalAlpha *= Math.max(0, 1 - d * 0.85);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + d * 2.4;
        const rx = Math.cos(a) * (6 + d * 12);
        const ry = -14 - d * 28 + Math.sin(a) * 5;
        ctx.beginPath();
        ctx.arc(rx, ry, Math.max(0.6, 2.8 * (1 - d * 0.65)), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (archetype === 'heavy_cleave' || archetype === 'siege') {
      // Grounded dust shockwave ring on heavy armor/timber crash
      ctx.strokeStyle = `rgba(226, 232, 240, ${(Math.max(0, 1 - d) * 0.68).toFixed(2)})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(-2, 1, 8 + d * 18, 2.5 + d * 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Subtle road dust puff for agile humanoids
      ctx.fillStyle = `rgba(226, 232, 240, ${(Math.max(0, 1 - d) * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-d * 9, -2 - d * 4, 3 + d * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/* -------------------------------------------------------------------------- */
/* 1. SWORDSMAN — Balanced professional infantry with mail, plate & heater    */
/* -------------------------------------------------------------------------- */
function drawSwordsman({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'medium');
  // 0: horizontal slash, 1: diagonal downward slash, 2: reverse-side upward slash (zero resting snap!)
  const armRot =
    attackVariant === 1
      ? swing * 1.18 - 0.14 * vm.env
      : attackVariant === 2
        ? -swing * 1.02 + 0.12 * vm.env
        : swing * 0.86;
  const swordWristRot =
    attackVariant === 1
      ? 0.24 + 0.38 * vm.env + 0.16 * vm.snap
      : attackVariant === 2
        ? 0.24 - 0.52 * vm.env + 0.26 * vm.snap
        : 0.24 + 0.1 * vm.snap;
  const armPushX =
    attackVariant === 0
      ? vm.snap * 3.8
      : attackVariant === 2
        ? vm.snap * 2.2
        : vm.snap * 1.2;
  const armPushY =
    attackVariant === 1
      ? -vm.coil * 3.4 + vm.snap * 2.6
      : attackVariant === 2
        ? vm.coil * 2.8 - vm.snap * 3.0
        : 0;
  const lean =
    unit.animState === 'windup'
      ? attackVariant === 2
        ? 0.04 * vm.coil
        : swing * (attackVariant === 1 ? 0.11 : 0.07)
      : unit.animState === 'attack'
        ? attackVariant === 2
          ? vm.snap * 0.05 + vm.coil * 0.04
          : swing * (attackVariant === 1 ? 0.11 : 0.07)
        : unit.animState === 'march'
          ? 0.028 + stride * 0.015
          : 0;

  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelHi = lvl >= 4 ? '#d4dde6' : RTS_MATERIALS.steelLight;
  const steelDark = RTS_MATERIALS.steelDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.steelMid;
  const tunic = RTS_MATERIALS.blueMid;
  const tunicHi = RTS_MATERIALS.blueLight;
  const tunicDark = RTS_MATERIALS.blueDark;

  ctx.save();
  if (lean !== 0) ctx.rotate(lean);

  // Veteran shoulder mantle (Lv.3+) with natural stride flutter
  if (lvl >= 3) {
    const capeFlow = Math.abs(stride) * 2.8 + vm.snap * 2.2;
    drawRealisticCloak(
      ctx,
      -4.2,
      -29.5,
      -10.5 - capeFlow,
      -11 - stride * 0.9,
      8.5,
      lvl >= 5 ? RTS_MATERIALS.crimsonMid : RTS_MATERIALS.blueDark,
      RTS_MATERIALS.slateDark,
      lvl >= 5 ? RTS_MATERIALS.bronzeMid : undefined,
      hitFlash
    );
  }

  // Natural articulated legs (17.5u tall: ~45% of body height)
  drawRealisticLeg(
    ctx,
    -2.2,
    -17.5,
    -3.2 - stride * 4.6,
    0,
    RTS_MATERIALS.slateDark,
    lvl >= 4 ? steelDark : RTS_MATERIALS.leatherDark,
    lvl >= 4 ? steelDark : RTS_MATERIALS.leatherDark,
    3.5,
    2.9,
    lvl >= 3 ? steel : undefined,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.2,
    -17.5,
    3.2 + stride * 4.6,
    0,
    RTS_MATERIALS.slateCloth,
    lvl >= 4 ? steel : RTS_MATERIALS.leatherMid,
    lvl >= 4 ? steel : RTS_MATERIALS.leatherMid,
    3.5,
    2.9,
    lvl >= 3 ? steelHi : undefined,
    hitFlash
  );

  // Gambeson / mail surcoat hem below belt (-18 to -13)
  ctx.fillStyle = hf(tunicDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-4.6, -18);
  ctx.lineTo(4.6, -18);
  ctx.lineTo(5.4 + Math.abs(stride) * 0.8, -13);
  ctx.lineTo(-5.4 - Math.abs(stride) * 0.8, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    drawChainmailTexture(ctx, -4.4, -17.5, 8.8, 4.0);
    drawClothFolds(ctx, -4.8 - Math.abs(stride) * 0.5, 4.8 + Math.abs(stride) * 0.5, -17.8, -13.2, 2, 'rgba(130, 170, 225, 0.28)', 'rgba(12, 18, 32, 0.35)', false);
  }

  // Athletic tapered torso (-30.5 to -17.5)
  drawTaperedTorso(
    ctx,
    -30.5,
    -17.5,
    5.4,
    4.3,
    tunic,
    tunicHi,
    tunicDark,
    hitFlash
  );

  // Chainmail chest texture at Lv.1, layered steel breastplate + plackart + fauld at Lv.2+
  if (lvl >= 2) {
    drawTaperedTorso(
      ctx,
      -30.2,
      -21.5,
      5.2,
      4.5,
      steel,
      steelHi,
      steelDark,
      hitFlash
    );
    // Layered waist plackart with rivets & bevel highlight
    drawRivetedPlateOverlay(ctx, 0, -25.2, -20.6, 4.9, 4.2, steel, steelHi, steelDark, trim, 3, hitFlash);
  } else {
    if (!hitFlash) {
      drawChainmailTexture(ctx, -4.5, -29.5, 9, 10);
    }
    // Starter riveted steel chest band / demi-cuirass so Lv.1 reads as crisp Albion steel armor
    drawRivetedPlateOverlay(ctx, 0, -28.8, -22.8, 4.6, 4.0, steel, steelHi, steelDark, trim, 2, hitFlash);
  }
  // Sculpted steel gorget collar at neckline
  drawRivetedPlateOverlay(ctx, 0, -30.6, -28.2, 3.6, 4.2, steel, steelHi, steelDark, lvl >= 3 ? trim : undefined, 2, hitFlash);

  // Diagonal stitched leather baldric strap across chest
  drawStitchedStrap(ctx, -4.4, -29.2, 4.0, -19.6, 1.45, RTS_MATERIALS.leatherMid, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);

  // Engraved breastplate filigree (Lv.2+), leather sword belt with hollow buckle, pouch & gilded scabbard
  if (lvl >= 2) {
    drawArmorFiligree(ctx, 0, -29.8, 4.6, 7.6, trim, hitFlash);
  }
  drawEngravedBelt(ctx, -4.8, -19.4, 9.6, 2.2, RTS_MATERIALS.leatherDark, trim, hitFlash, 'right');
  // Articulated hip tassets protecting upper thighs below belt
  drawRivetedPlateOverlay(ctx, -3.1, -17.6, -14.2, 1.9, 2.1, steelDark, steel, '#1e242c', lvl >= 3 ? trim : undefined, 2, hitFlash);
  drawRivetedPlateOverlay(ctx, 3.1, -17.6, -14.2, 1.9, 2.1, steel, steelHi, steelDark, lvl >= 3 ? trim : undefined, 2, hitFlash);
  // Scabbard trailing left hip with brass locket & chape
  if (!hitFlash) {
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-3.5, -18);
    ctx.lineTo(-8.5, -9.5);
    ctx.stroke();
    ctx.strokeStyle = RTS_MATERIALS.leatherDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Upper brass locket ring & lower chape tip
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-4.1, -17.0);
    ctx.lineTo(-4.9, -15.6);
    ctx.moveTo(-7.6, -11.0);
    ctx.lineTo(-8.6, -9.3);
    ctx.stroke();
  }

  // Pauldrons (Lv.2+ leather/iron, Lv.3+ steel, Lv.4+ 2-lame)
  if (lvl >= 2) {
    const lames = lvl >= 4 ? 2 : 1;
    drawRealisticPauldron(
      ctx,
      -4.5,
      -29.2,
      3.5,
      2.6,
      lames,
      lvl >= 3 ? steel : RTS_MATERIALS.leatherMid,
      steelHi,
      steelDark,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
    drawRealisticPauldron(
      ctx,
      4.5,
      -29.2,
      3.5,
      2.6,
      lames,
      lvl >= 3 ? steel : RTS_MATERIALS.leatherMid,
      steelHi,
      steelDark,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
  }

  // Natural head + functional medieval helmet
  drawRealisticHead(ctx, 0.3, -33.2, 3.0, 3.45, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  const helmStyle = lvl >= 4 ? 'sallet' : lvl >= 3 ? 'nasal' : 'kettle';
  drawRealisticHelmet(
    ctx,
    0.2,
    -34.2,
    helmStyle,
    0.95,
    steel,
    steelHi,
    steelDark,
    trim,
    true,
    hitFlash
  );

  // Heroic crimson crest at Lv.5 cleanly perched atop chibi helm
  if (lvl >= 5) {
    ctx.fillStyle = hf(RTS_MATERIALS.crimsonLight);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-0.5, -40.2);
    ctx.quadraticCurveTo(-7.2, -42.5, -11.2, -37.2);
    ctx.lineTo(-3.2, -37.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Sword arm + bold stylized arming sword (3 distinct basic slash trajectories)
  ctx.save();
  ctx.translate(4.8 + armPushX, -28.0 + armPushY);
  ctx.rotate(armRot);
  drawRealisticArm(
    ctx,
    0,
    0,
    1.2,
    3.6,
    2.6,
    6.4,
    tunicDark,
    lvl >= 3 ? steel : RTS_MATERIALS.leatherMid,
    lvl >= 4 ? steelHi : RTS_MATERIALS.leatherLight,
    2.7,
    hitFlash
  );

  // Oversized polished two-tone arming sword gripped at hand (2.6, 6.4)
  ctx.save();
  ctx.translate(2.6, 6.4);
  ctx.rotate(swordWristRot);
  const bladeLen = lvl >= 4 ? 21.5 : 19.0;
  drawPolishedBlade(
    ctx,
    2.1,
    1.75,
    bladeLen - 1.6,
    3.9,
    1.6,
    lvl >= 5 ? '#f8fafc' : '#e8f0f9',
    lvl >= 5 ? '#cbd5e1' : '#9fb2c8',
    RTS_MATERIALS.steelDark,
    hitFlash
  );
  // Crisp diagonal blade specular glint
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(bladeLen * 0.42, -1.2);
    ctx.lineTo(bladeLen * 0.56, 0.9);
    ctx.stroke();
  }
  drawWeaponHilt(ctx, 8.8, 2.0, 3.8, trim, RTS_MATERIALS.leatherDark, trim, hitFlash, true);
  // Cross-wrapped leather grip cord over hilt handle
  drawWrappedGrip(ctx, 0.3, 0, 5.2, 0, 2.1, RTS_MATERIALS.leatherDark, '#8f6544', trim, hitFlash);
  ctx.restore();
  // Articulated steel gauntlet cuff gripping the sword handle
  drawArticulatedGauntlet(ctx, 2.4, 6.2, swordWristRot + 0.08, 1.0, steel, steelHi, steelDark, trim, hitFlash);
  ctx.restore();

  // Heater shield on lead forearm with natural guard sway & variation-aware brace
  const marchShieldSway = unit.animState === 'march' ? -stride * 1.15 : 0;
  const braceX =
    unit.animState === 'attack'
      ? attackVariant === 2
        ? 1.2 * vm.coil + 0.4 * vm.snap
        : attackVariant === 1
          ? -1.1 * vm.coil - 0.6 * vm.snap
          : -1.1 * vm.coil + 2.2 * vm.snap
      : unit.animState === 'windup'
        ? (attackVariant === 2 ? 1.2 : -1.1) * vm.coil
        : marchShieldSway;
  const braceY =
    unit.animState === 'march'
      ? Math.abs(stride) * 0.7
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? 1.8 : -0.6) * vm.snap
        : 0;
  drawRealisticShield(
    ctx,
    6.4 + braceX,
    -22.0 + braceY,
    'heater',
    lvl >= 4 ? 8.8 : 7.8,
    lvl >= 4 ? 15.5 : 14.0,
    tunic,
    tunicDark,
    trim,
    lvl >= 3 ? RTS_MATERIALS.linenLight : undefined,
    hitFlash
  );
  // Crisp shield corner rivets & central crest chevron for extra Albion craft
  drawRivetRow(ctx, 3.6 + braceX, -27.2 + braceY, 9.2 + braceX, -27.2 + braceY, 3, 0.48, trim, '#ffffff', hitFlash);
  drawMiniEmblem(ctx, 6.4 + braceX, -21.8 + braceY, 2.1, 'chevron', RTS_MATERIALS.linenLight, RTS_INK, hitFlash);

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 2. SPEARMAN — Upright polearm stance, long spear, round shield, lighter armor */
/* -------------------------------------------------------------------------- */
function drawSpearman({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  // 0: forward level thrust, 1: high angled upward thrust, 2: extended low sweeping lunge thrust
  let thrustOffset = 0;
  let spearAngle = -0.26;
  let spearPivotY = -24.0;
  if (unit.animState === 'windup' || unit.animState === 'attack') {
    if (attackVariant === 1) {
      thrustOffset = vm.thrustNorm < 0 ? vm.thrustNorm * 4.8 : vm.thrustNorm * 12.2;
      spearAngle = -0.26 - vm.coil * 0.3 - vm.snap * 0.26;
      spearPivotY = -24.0 - vm.snap * 3.0;
    } else if (attackVariant === 2) {
      thrustOffset = vm.thrustNorm < 0 ? vm.thrustNorm * 8.0 : vm.thrustNorm * 16.8;
      spearAngle = -0.26 + vm.coil * 0.16 + vm.snap * 0.38;
      spearPivotY = -24.0 + vm.snap * 2.8;
    } else {
      thrustOffset = vm.thrustNorm < 0 ? vm.thrustNorm * 5.6 : vm.thrustNorm * 12.2;
      spearAngle = -0.26 - vm.coil * 0.08 + vm.snap * 0.18;
    }
  }

  const stanceLean =
    unit.animState === 'attack'
      ? (attackVariant === 1 ? -0.06 : attackVariant === 2 ? 0.02 : -0.04) * vm.coil +
        (attackVariant === 2 ? 0.11 : attackVariant === 1 ? 0.01 : 0.05) * vm.snap
      : unit.animState === 'windup'
        ? (attackVariant === 1 ? -0.06 : attackVariant === 2 ? 0.02 : -0.04) * vm.coil
        : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelDark = RTS_MATERIALS.steelDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.steelDark;
  const cloth = '#284a63';
  const clothHi = '#3a6585';
  const clothDark = '#193042';

  ctx.save();
  if (stanceLean !== 0) ctx.rotate(stanceLean);

  if (lvl >= 4) {
    drawRealisticCloak(
      ctx,
      -4.0,
      -30,
      -10 - Math.abs(stride) * 2,
      -11,
      8,
      clothDark,
      RTS_MATERIALS.slateDark,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
  }

  // Upright planted infantry legs (lighter leather/cloth than Swordsman's plate)
  drawRealisticLeg(
    ctx,
    -2.2,
    -18,
    -3.8 - stride * 4.5,
    0,
    RTS_MATERIALS.slateDark,
    RTS_MATERIALS.leatherDark,
    RTS_MATERIALS.leatherDark,
    3.3,
    2.7,
    undefined,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.2,
    -18,
    3.8 + stride * 4.5,
    0,
    RTS_MATERIALS.slateCloth,
    lvl >= 4 ? steelDark : RTS_MATERIALS.leatherMid,
    RTS_MATERIALS.leatherMid,
    3.3,
    2.7,
    lvl >= 4 ? steel : undefined,
    hitFlash
  );

  // Mail & padded cloth skirt
  ctx.fillStyle = hf(clothDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.fillRect(-4.4, -18.5, 8.8, 4.6);
  ctx.strokeRect(-4.4, -18.5, 8.8, 4.6);
  if (!hitFlash) {
    drawChainmailTexture(ctx, -4.1, -18, 8.2, 3.8);
    drawClothFolds(ctx, -4.1, 4.1, -18.2, -14.2, 2, 'rgba(120, 165, 200, 0.25)', 'rgba(10, 20, 30, 0.35)', false);
  }

  // Lighter reinforced leather-and-mail torso (leaner than Swordsman/Tank)
  drawTaperedTorso(ctx, -31.0, -18.0, 5.0, 4.1, cloth, clothHi, clothDark, hitFlash);
  // Boiled leather cuirass harness over mail chest
  drawTaperedTorso(
    ctx,
    -30.6,
    -20.5,
    4.7,
    4.0,
    RTS_MATERIALS.leatherMid,
    RTS_MATERIALS.leatherLight,
    RTS_MATERIALS.leatherDark,
    hitFlash
  );
  // Riveted breastplate brigandine reinforcement & steel gorget collar
  drawRivetedPlateOverlay(ctx, 0, -29.2, -23.6, 4.4, 3.9, steel, RTS_MATERIALS.steelLight, steelDark, trim, 2, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -31.0, -28.8, 3.3, 3.9, steel, RTS_MATERIALS.steelLight, steelDark, lvl >= 3 ? trim : undefined, 2, hitFlash);
  if (!hitFlash) {
    drawChainmailTexture(ctx, -3.5, -23.2, 7, 3.2);
  }

  // Stitched cross-chest shoulder strap + engraved chest harness trim + hollow-buckle belt
  drawStitchedStrap(ctx, 3.9, -29.4, -3.8, -19.8, 1.35, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);
  drawArmorFiligree(ctx, 0, -30.0, 4.2, 7.2, trim, hitFlash);
  drawEngravedBelt(ctx, -4.5, -19.6, 9.0, 2.1, RTS_MATERIALS.leatherDark, trim, hitFlash, 'left');
  if (lvl >= 3 && !hitFlash) {
    drawRivetRow(ctx, -2.5, -27.2, 2.5, -27.2, 2, 0.55, trim, '#ffffff', false);
    drawRivetRow(ctx, -2.1, -24.4, 2.1, -24.4, 2, 0.55, trim, '#ffffff', false);
  }

  if (lvl >= 3) {
    drawRealisticPauldron(
      ctx,
      -4.3,
      -29.8,
      3.1,
      2.3,
      1,
      steel,
      RTS_MATERIALS.steelLight,
      steelDark,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
  }

  // Head & Conical Nasal Helm (distinct vertical spearman silhouette, cleanly below HP bar)
  drawRealisticHead(ctx, 0.2, -33.6, 2.9, 3.4, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  drawRealisticHelmet(
    ctx,
    0.2,
    -34.5,
    'nasal',
    0.92,
    steel,
    RTS_MATERIALS.steelLight,
    steelDark,
    trim,
    true,
    hitFlash
  );

  // Rear gripping arm + Long War Spear
  ctx.save();
  ctx.translate(thrustOffset, spearPivotY);
  ctx.rotate(spearAngle);

  // Long ash-wood shaft (-20 to +38 = 58u total spear!)
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 1.5);
  ctx.lineTo(32, -1.5);
  ctx.stroke();

  ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-20, 1.5);
  ctx.lineTo(32, -1.5);
  ctx.stroke();

  // Iron butt-spike & corded leather hand-grip shaft wrapping
  ctx.fillStyle = hf(steelDark);
  ctx.fillRect(-21.5, 0.6, 2.8, 1.9);
  drawWrappedGrip(ctx, -5.2, 0.55, 3.8, 0.05, 2.35, RTS_MATERIALS.leatherDark, '#9e704a', trim, hitFlash);
  drawWrappedGrip(ctx, 18.0, -0.75, 23.0, -1.05, 2.25, clothDark, clothHi, trim, hitFlash);

  // Forged spear socket collar & brass rivets
  ctx.fillStyle = hf(trim);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.65;
  ctx.fillRect(25.2, -2.55, 4.2, 2.6);
  ctx.strokeRect(25.2, -2.55, 4.2, 2.6);
  drawRivetRow(ctx, 26.2, -1.25, 28.4, -1.25, 2, 0.4, RTS_MATERIALS.steelLight, '#ffffff', hitFlash);

  // Small weathered cloth pennant (Lv.3+)
  if (lvl >= 3) {
    ctx.fillStyle = hf(lvl >= 5 ? RTS_MATERIALS.crimsonMid : cloth);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(27.5, -0.4);
    ctx.lineTo(18.5, 4.2);
    ctx.lineTo(21.5, 0.6);
    ctx.lineTo(19.0, -1.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Polished two-tone leaf-shaped forged steel spearhead with raised central ridge & glint
  ctx.fillStyle = hf('#9fb2c8');
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(29, -4.1);
  ctx.lineTo(41.8, -1.8);
  ctx.lineTo(29, 0.7);
  ctx.closePath();
  ctx.fill();
  if (!hitFlash) {
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(29, -4.1);
    ctx.lineTo(41.8, -1.8);
    ctx.lineTo(29, -1.75);
    ctx.closePath();
    ctx.fill();
    // Central forged spine & crisp specular edge flash
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(29.3, -1.75);
    ctx.lineTo(39.8, -1.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(31.5, -3.5);
    ctx.lineTo(39.2, -2.0);
    ctx.stroke();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(29, -4.1);
  ctx.lineTo(41.8, -1.8);
  ctx.lineTo(29, 0.7);
  ctx.closePath();
  ctx.stroke();

  if (lvl >= 4) {
    // Halberd / winged spear lugs
    ctx.fillStyle = hf(steel);
    ctx.beginPath();
    ctx.moveTo(27.5, -1.8);
    ctx.lineTo(29.8, -6.2);
    ctx.lineTo(31.8, -2.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Right rear arm gripping spear shaft + cuffed gauntlet
  drawRealisticArm(
    ctx,
    -1.2,
    -3.5,
    -2.2,
    -1.2,
    -1.0,
    0.5,
    clothDark,
    RTS_MATERIALS.leatherMid,
    RTS_MATERIALS.skin,
    2.5,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, -1.0, 0.4, 0.05, 0.92, RTS_MATERIALS.leatherMid, RTS_MATERIALS.leatherLight, RTS_MATERIALS.leatherDark, trim, hitFlash);
  ctx.restore();

  // Practical wooden round infantry shield with iron rim & boss studs
  drawRealisticShield(
    ctx,
    4.6,
    -22.5,
    'round',
    lvl >= 4 ? 12.0 : 10.8,
    lvl >= 4 ? 12.0 : 10.8,
    cloth,
    clothDark,
    lvl >= 3 ? steel : trim,
    undefined,
    hitFlash
  );
  drawRivetRow(ctx, 1.4, -22.5, 7.8, -22.5, 2, 0.45, trim, '#ffffff', hitFlash);

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 3. ARCHER — Agile crouched hunter, compact bow, cloth hood, short quiver   */
/* -------------------------------------------------------------------------- */
function drawArcher({ ctx, unit, stride, attackProgress, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const forest = lvl >= 4 ? RTS_MATERIALS.forestLight : RTS_MATERIALS.forestMid;
  const forestDark = RTS_MATERIALS.forestDark;
  const leather = RTS_MATERIALS.leatherMid;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.leatherLight;

  ctx.save();
  // Dynamic ranger lean: agile forward march, braced pullback on bow draw, crisp recoil on release
  const archerLean =
    unit.animState === 'windup'
      ? 0.045 - 0.065 * Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio))
      : unit.animState === 'attack'
        ? -0.04 * Math.max(0, 1 - Math.max(0, attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio))
        : unit.animState === 'march'
          ? 0.085 + stride * 0.015
          : 0.055;
  ctx.rotate(archerLean);

  // Bent athletic legs (mobile crouched stance, ~15.5u span)
  drawRealisticLeg(
    ctx,
    -2.4,
    -15.5,
    -4.6 - stride * 4.8,
    0,
    RTS_MATERIALS.slateDark,
    leather,
    RTS_MATERIALS.leatherDark,
    3.1,
    2.5,
    undefined,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.2,
    -15.5,
    3.6 + stride * 4.8,
    0,
    RTS_MATERIALS.slateCloth,
    RTS_MATERIALS.leatherLight,
    RTS_MATERIALS.leatherDark,
    3.1,
    2.5,
    undefined,
    hitFlash
  );

  // Compact hip/low-back quiver with short feathered arrows (distinct from Longbowman's huge war-quiver)
  drawRealisticQuiver(
    ctx,
    -5.4,
    -20.5,
    -0.42,
    4.0,
    9.5,
    3,
    3.4,
    leather,
    lvl >= 4 ? RTS_MATERIALS.linenLight : '#8c9c7d',
    lvl >= 4 ? trim : undefined,
    hitFlash
  );

  // Short woodland ranger capelet
  drawRealisticCloak(
    ctx,
    -3.8,
    -27.5,
    -9.2 - Math.abs(stride) * 1.8,
    -12.5,
    7.2,
    forest,
    forestDark,
    lvl >= 5 ? trim : undefined,
    hitFlash
  );

  // Agile tapered torso & stitched leather jerkin
  drawTaperedTorso(ctx, -28.0, -15.5, 4.6, 3.8, forest, RTS_MATERIALS.forestLight, forestDark, hitFlash);
  drawClothFolds(ctx, -4.0, 4.0, -18.5, -15.8, 2, 'rgba(130, 195, 130, 0.25)', 'rgba(10, 26, 16, 0.35)', hitFlash);
  drawTaperedTorso(ctx, -27.2, -18.5, 4.3, 3.6, leather, RTS_MATERIALS.leatherLight, RTS_MATERIALS.leatherDark, hitFlash);
  // Stitched ranger cross-strap supporting the hip quiver + subtle chest lacing
  drawStitchedStrap(ctx, -3.9, -26.8, 3.5, -18.2, 1.25, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);
  // Engraved ranger belt with hollow buckle & side pouch
  drawEngravedBelt(ctx, -4.3, -17.6, 8.6, 1.9, RTS_MATERIALS.leatherDark, trim, hitFlash, 'left');
  if (!hitFlash) {
    drawRivetRow(ctx, -2.5, -24.4, 2.5, -24.4, 2, 0.42, trim, '#fef3c7', false);
  }

  if (lvl >= 2) {
    drawRealisticPauldron(
      ctx,
      -4.0,
      -26.8,
      3.1,
      2.2,
      1,
      RTS_MATERIALS.leatherLight,
      RTS_MATERIALS.bronzeMid,
      RTS_MATERIALS.leatherDark,
      lvl >= 4 ? trim : undefined,
      hitFlash
    );
  }

  // Chibi Head + Sculpted Multi-Tone Woodland Hood + Glossy Ranger Bangs
  drawRealisticHead(ctx, 0.8, -31.8, 2.8, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, forestDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#5c3a21';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.5, -34.2);
    ctx.lineTo(0.8, -33.2);
    ctx.lineTo(2.4, -34.4);
    ctx.lineTo(4.2, -32.8);
    ctx.lineTo(4.8, -34.8);
    ctx.quadraticCurveTo(1.2, -36.5, -2.5, -34.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle sunlit hair sheen
    ctx.strokeStyle = '#9c6b42';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-0.4, -34.7);
    ctx.quadraticCurveTo(1.4, -35.2, 3.1, -34.4);
    ctx.stroke();
  }
  drawDetailedHood(ctx, -0.2, -32.4, 6.0, forest, RTS_MATERIALS.forestLight, forestDark, lvl >= 3 ? trim : '#7cc48e', hitFlash);

  // Brass ranger mantle cloak clasp (visible even at Lv.1, upgraded at Lv.3+)
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(1.2, -26.5, lvl >= 3 ? 1.55 : 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (lvl >= 3) {
      drawMiniEmblem(ctx, 1.2, -26.5, 0.9, 'diamond', '#fef3c7', undefined, false);
    }
  }

  // Compact Hunting / Recurve Bow Draw & Release (~19px height — much shorter than Longbowman's 40px warbow!)
  let drawAmount = 0;
  if (unit.animState === 'windup') {
    drawAmount = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
  } else if (unit.animState === 'attack') {
    const t = Math.max(
      0,
      (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)
    );
    drawAmount = Math.max(0, 1 - t * 4);
  }
  const bowX = 8.4;
  const bowTopY = -30.5;
  const bowBotY = -12.0;
  const bowMidY = -21.25;
  const bowFlex = drawAmount * 1.35;
  const stringPullX = bowX - 1.2 - drawAmount * 5.2;

  // Lead bow arm with leather bracer (hand aligned directly on bow stave grip)
  drawRealisticArm(
    ctx,
    1.5,
    -26.2,
    4.8,
    -23.5,
    bowX + 2.5 - bowFlex * 0.5,
    bowMidY,
    forestDark,
    RTS_MATERIALS.leatherMid,
    RTS_MATERIALS.skin,
    2.4,
    hitFlash
  );

  // Compact recurve stave with sunlit wood bevel, leather grip wrap & ivory tips
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY);
  ctx.quadraticCurveTo(bowX + 5.2, bowMidY, bowX - bowFlex, bowBotY);
  ctx.stroke();

  ctx.strokeStyle = hf(lvl >= 5 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.woodLight);
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY);
  ctx.quadraticCurveTo(bowX + 5.2, bowMidY, bowX - bowFlex, bowBotY);
  ctx.stroke();

  if (!hitFlash) {
    // Cord-wrapped leather grip, sunlit limb edge & carved ivory bow tips
    drawWrappedGrip(ctx, bowX + 2.5 - bowFlex * 0.5, bowMidY - 2.6, bowX + 2.5 - bowFlex * 0.5, bowMidY + 2.6, 2.2, RTS_MATERIALS.leatherDark, '#b0845e', trim, false);
    ctx.fillStyle = RTS_MATERIALS.linenLight;
    ctx.beginPath();
    ctx.arc(bowX - bowFlex, bowTopY, 1.15, 0, Math.PI * 2);
    ctx.arc(bowX - bowFlex, bowBotY, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bowstring
  ctx.strokeStyle = hf('#d6cfc2');
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY + 0.5);
  ctx.lineTo(stringPullX, bowMidY);
  ctx.lineTo(bowX - bowFlex, bowBotY - 0.5);
  ctx.stroke();

  // Drawing arm + archer's leather shooting glove
  drawRealisticArm(
    ctx,
    -1.0,
    -25.8,
    0.8,
    -22.4,
    stringPullX,
    bowMidY,
    forest,
    leather,
    RTS_MATERIALS.skin,
    2.3,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, stringPullX, bowMidY, 0, 0.78, leather, RTS_MATERIALS.leatherLight, RTS_MATERIALS.leatherDark, trim, hitFlash);

  // Nocked detailed hunting arrow with feathered fletching & faceted broadhead
  if (unit.animState === 'windup') {
    drawMedievalArrow(ctx, stringPullX, bowMidY, 13.0, '#d4c5a3', '#a3e635', RTS_MATERIALS.steelLight, 1.9, hitFlash);
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 4. CAVALRY — Realistic warhorse, saddle, bridle, reins & charging lancer   */
/* -------------------------------------------------------------------------- */
function drawCavalry({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const coat = '#633722';
  const coatHi = '#7d4930';
  const coatShade = '#3d2013';
  const maneColor = '#1c1714';
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelDark = RTS_MATERIALS.steelDark;
  const caparison = RTS_MATERIALS.blueMid;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.steelMid;

  ctx.save();
  const horseGallopPitch = unit.animState === 'march' ? stride * (unit.isCharging ? 0.045 : 0.028) : 0;
  if (unit.isCharging || horseGallopPitch !== 0) {
    ctx.rotate((unit.isCharging ? 0.05 : 0) + horseGallopPitch);
  }
  if (unit.isCharging) {
    if (!hitFlash) {
      ctx.strokeStyle = 'rgba(218, 224, 232, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-24, -24);
      ctx.lineTo(-37, -24);
      ctx.moveTo(-21, -16);
      ctx.lineTo(-34, -16);
      ctx.stroke();
    }
  }

  // Far-side horse legs (hind-left & fore-left)
  drawRealisticLeg(ctx, -10.5, -16, -14.5 - stride * 6.5, 0, coatShade, coatShade, maneColor, 3.1, 2.1, undefined, hitFlash);
  drawRealisticLeg(ctx, 8.5, -16, 12.5 + stride * 6.5, 0, coatShade, coatShade, maneColor, 3.0, 2.0, undefined, hitFlash);

  // Flowing horse tail with natural movement
  ctx.strokeStyle = hf(maneColor);
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14.5, -22.5);
  ctx.quadraticCurveTo(-22.5, -18 + stride * 1.8, -21.5, -9.5);
  ctx.stroke();

  // Anatomically sculpted equine body (deeper chest, slight waist tuck, rounded croup)
  ctx.fillStyle = hf(coat);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-14.5, -21.5);
  ctx.quadraticCurveTo(-11, -27.5, -2, -25.8); // Croup -> saddle hollow
  ctx.quadraticCurveTo(8, -28.0, 13.5, -23.5); // Withers -> chest shoulder
  ctx.quadraticCurveTo(16.5, -18.5, 11.5, -14.5); // Deep equine chest
  ctx.quadraticCurveTo(1, -14.2, -9.5, -15.5); // Ribcage -> flank
  ctx.quadraticCurveTo(-15.5, -16.8, -14.5, -21.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Muscular chest/rump highlight
    ctx.fillStyle = coatHi;
    ctx.beginPath();
    ctx.ellipse(9.5, -21, 4.2, 3.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(-9.5, -21.5, 4.0, 2.8, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Woven saddle blanket / caparison with embroidered border & fabric folds (Lv.3+ full quartered caparison)
  const blanketH = lvl >= 3 ? 11.5 : 8.2;
  drawFacetedRect(
    ctx,
    -11.5,
    -26.2,
    21.5,
    blanketH,
    hf(caparison),
    hf(RTS_MATERIALS.blueLight),
    hf(RTS_MATERIALS.blueDark),
    lvl >= 3 ? hf(trim) : RTS_INK,
    2
  );
  if (!hitFlash) {
    drawClothFolds(ctx, -10.8, 9.2, -25.6, -26.2 + blanketH - 0.8, 4, 'rgba(160, 200, 250, 0.28)', 'rgba(12, 22, 42, 0.34)', false);
    drawRobeHemTrim(ctx, -11.0, 9.5, -26.2 + blanketH, trim, RTS_MATERIALS.linenLight, hitFlash);
    // Decorative heraldic diamond badge on caparison flank
    drawMiniEmblem(ctx, -6.2, -26.2 + blanketH * 0.52, 2.2, 'diamond', trim, RTS_INK, false);
    drawMiniEmblem(ctx, 4.8, -26.2 + blanketH * 0.52, 2.2, 'diamond', trim, RTS_INK, false);
  }

  // Near-side horse legs (hind-right & fore-right)
  drawRealisticLeg(ctx, -8.5, -16, -6.5 + stride * 5.8, 0, coat, coatShade, maneColor, 3.2, 2.2, undefined, hitFlash);
  drawRealisticLeg(ctx, 6.5, -16, 6.5 - stride * 5.2, 0, coat, coatShade, maneColor, 3.1, 2.1, undefined, hitFlash);

  // Horse arched neck + sculpted muzzle/jaw + ears
  ctx.fillStyle = hf(coat);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(8.5, -24.5);
  ctx.quadraticCurveTo(12.5, -33.5, 17.5, -36.5); // Crested neck
  ctx.lineTo(18.5, -38.8); // Ear
  ctx.lineTo(20.0, -35.8); // Forehead
  ctx.lineTo(25.8, -28.8); // Tapered bridge of nose
  ctx.lineTo(24.0, -26.4); // Muzzle/chin
  ctx.lineTo(19.5, -28.0); // Jaw cheek
  ctx.quadraticCurveTo(15.5, -21.5, 13.5, -16.8); // Lower throat -> chest
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horse mane + expressive eye & stitched bridle hardware
  if (!hitFlash) {
    ctx.strokeStyle = maneColor;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(9.0, -25.5);
    ctx.quadraticCurveTo(12.5, -33.0, 16.5, -35.5);
    ctx.stroke();
    // Expressive equine eye glint & bridle cheekpiece
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(19.6, -32.2, 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(19.3, -32.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // Leather noseband & cheek bridle strap
  drawStitchedStrap(ctx, 18.2, -33.8, 22.8, -27.4, 1.0, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', undefined, hitFlash);
  drawStitchedStrap(ctx, 21.8, -29.2, 24.4, -27.0, 0.95, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', undefined, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.arc(22.6, -27.5, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Stitched leather chest breastplate strap + steel peytral barding plate
  drawStitchedStrap(ctx, 7.6, -24.8, 14.8, -19.2, 1.9, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);
  // Crinet neck armor plates (Lv.3+) for unmistakable armored warhorse silhouette
  if (lvl >= 3) {
    drawRivetedPlateOverlay(ctx, 12.8, -29.2, -26.4, 2.2, 2.6, steel, RTS_MATERIALS.steelLight, steelDark, trim, 2, hitFlash);
    drawRivetedPlateOverlay(ctx, 15.2, -32.6, -29.8, 2.0, 2.4, steel, RTS_MATERIALS.steelLight, steelDark, trim, 2, hitFlash);
  }
  if (lvl >= 4) {
    drawRealisticPauldron(ctx, 11.5, -21.5, 4.6, 3.8, 2, steel, RTS_MATERIALS.steelLight, steelDark, trim, hitFlash);
  } else {
    drawRivetedPlateOverlay(ctx, 11.6, -23.0, -19.8, 2.6, 2.2, steel, RTS_MATERIALS.steelLight, steelDark, trim, 2, hitFlash);
  }

  // Steel Chamfron on horse brow (Lv.2+ enhanced with central ridge)
  if (lvl >= 2) {
    ctx.fillStyle = hf(lvl >= 5 ? trim : steel);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(17.5, -35.2);
    ctx.lineTo(24.8, -29.2);
    ctx.lineTo(20.5, -27.2);
    ctx.lineTo(17.2, -31.8);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(17.8, -34.6);
      ctx.lineTo(23.8, -29.4);
      ctx.stroke();
    }
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  // High-cantled medieval war saddle + stitched girth & stirrup leather
  ctx.fillStyle = hf(RTS_MATERIALS.leatherMid);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6.2, -29.2); // High rear cantle
  ctx.lineTo(-3.2, -26.2);
  ctx.lineTo(3.5, -26.2);
  ctx.lineTo(5.2, -28.4); // Front pommel
  ctx.lineTo(4.2, -24.8);
  ctx.lineTo(-5.4, -24.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawRivetRow(ctx, -5.2, -26.0, 4.0, -26.0, 3, 0.42, trim, '#ffffff', false);
  }
  drawStitchedStrap(ctx, 1.0, -24.8, 0.8, -15.4, 1.25, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);

  // Flowing dark-red / slate rider cloak at Lv.5
  if (lvl >= 5) {
    drawRealisticCloak(
      ctx,
      -4.0,
      -36.0,
      -16.5 - Math.abs(stride) * 2.2,
      -22,
      8.5,
      RTS_MATERIALS.crimsonMid,
      RTS_MATERIALS.crimsonDark,
      trim,
      hitFlash
    );
  }

  // Rider torso (leans dynamically into mounted lance attacks while keeping charge stance intact)
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const riderAttackLean = unit.isCharging
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.1 : attackVariant === 2 ? 0.05 : -0.06) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.1 : attackVariant === 2 ? 0.05 : -0.06) * vm.coil +
          (attackVariant === 1 ? 0.12 : attackVariant === 2 ? 0.08 : 0.1) * vm.snap
        : 0;
  ctx.save();
  ctx.translate(0.5, -25.4);
  ctx.rotate((unit.isCharging ? 0.14 : 0.06) + riderAttackLean);

  drawTaperedTorso(
    ctx,
    -11.5,
    0,
    4.9,
    4.0,
    lvl >= 4 ? steel : caparison,
    lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.blueLight,
    lvl >= 4 ? steelDark : RTS_MATERIALS.blueDark,
    hitFlash
  );
  // Layered knight breastplate plackart & gorget on rider
  drawRivetedPlateOverlay(ctx, 0, -9.8, -3.8, 4.4, 3.8, steel, RTS_MATERIALS.steelLight, steelDark, trim, 2, hitFlash);
  drawEngravedBelt(ctx, -4.2, -2.6, 8.4, 1.8, RTS_MATERIALS.leatherDark, trim, hitFlash, 'none');
  if (lvl < 4 && !hitFlash) {
    drawChainmailTexture(ctx, -4.0, -4.2, 8.0, 2.2);
  }

  // Rider armored leg in leather stirrup + steel stirrup iron
  drawRealisticLeg(
    ctx,
    -1.0,
    -1.0,
    2.8,
    10.4,
    steelDark,
    RTS_MATERIALS.leatherDark,
    RTS_MATERIALS.steelMid,
    3.4,
    2.7,
    steel,
    hitFlash
  );
  if (!hitFlash) {
    ctx.strokeStyle = steel;
    ctx.lineWidth = 0.85;
    ctx.strokeRect(1.2, 8.6, 3.0, 2.1);
  }

  // Left arm holding leather reins connected to horse bit + armored gauntlet
  drawRealisticArm(
    ctx,
    2.2,
    -10.2,
    4.6,
    -7.4,
    6.4,
    -6.4,
    caparison,
    steel,
    RTS_MATERIALS.leatherMid,
    2.4,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, 6.4, -6.4, 0.2, 0.85, steel, RTS_MATERIALS.steelLight, steelDark, trim, hitFlash);

  // Double leather bridle & reins with sunlit highlight
  if (!hitFlash) {
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(6.4, -6.4);
    ctx.quadraticCurveTo(13, -3.5, 22.8, -1.5);
    ctx.stroke();
    ctx.strokeStyle = RTS_MATERIALS.leatherMid;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(6.4, -6.4);
    ctx.quadraticCurveTo(13, -3.5, 22.8, -1.5);
    ctx.stroke();
  }

  // Rider Pauldron & Bascinet Helm
  drawRealisticPauldron(
    ctx,
    0,
    -10.8,
    4.2,
    2.8,
    lvl >= 4 ? 2 : 1,
    steel,
    RTS_MATERIALS.steelLight,
    steelDark,
    lvl >= 4 ? trim : undefined,
    hitFlash
  );

  drawRealisticHelmet(
    ctx,
    0.6,
    -14.6,
    'bascinet',
    0.94,
    steel,
    RTS_MATERIALS.steelLight,
    steelDark,
    trim,
    true,
    hitFlash
  );

  // Flowing horsehair helm plume (Lv.3+) above enlarged chibi bascinet
  if (lvl >= 3) {
    ctx.fillStyle = hf(lvl >= 5 ? RTS_MATERIALS.crimsonLight : RTS_MATERIALS.linenLight);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-1.0, -21.0);
    ctx.quadraticCurveTo(-10.8, -23.8, -14.8, -16.2);
    ctx.lineTo(-4.2, -17.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rider kite/heater shield slung on off-arm
  drawRealisticShield(
    ctx,
    2.6,
    -6.2,
    'heater',
    7.2,
    12.5,
    caparison,
    RTS_MATERIALS.blueDark,
    trim,
    lvl >= 3 ? RTS_MATERIALS.linenLight : undefined,
    hitFlash
  );

  ctx.restore();

  // Couched Medieval Lance + 3 Distinct Mounted Strikes
  // 0: straight forward lance lunge, 1: angled downward mounted strike, 2: sweeping mounted strike
  let thrust = 0;
  let lanceRot = 0;
  let lanceY = 0;
  if (unit.isCharging) {
    thrust = 6.5;
  } else if (unit.animState === 'windup' || unit.animState === 'attack') {
    if (attackVariant === 1) {
      thrust = vm.thrustNorm < 0 ? vm.thrustNorm * 3.2 : vm.thrustNorm * 9.8;
      lanceRot = -vm.coil * 0.34 + vm.snap * 0.28;
      lanceY = -vm.coil * 3.5 + vm.snap * 1.8;
    } else if (attackVariant === 2) {
      thrust = vm.thrustNorm < 0 ? vm.thrustNorm * 5.2 : vm.thrustNorm * 12.6;
      lanceRot = vm.coil * 0.24 - vm.snap * 0.32;
      lanceY = vm.coil * 1.8 - vm.snap * 2.2;
    } else {
      thrust = vm.thrustNorm < 0 ? vm.thrustNorm * 4.5 : vm.thrustNorm * 11.0;
    }
  }

  ctx.save();
  ctx.translate(thrust, lanceY);
  if (lanceRot !== 0) {
    ctx.translate(2.0, -30.5);
    ctx.rotate(lanceRot);
    ctx.translate(-2.0, 30.5);
  }
  // Tapered ash lance shaft
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-11, -30.5);
  ctx.lineTo(28, -30.5);
  ctx.stroke();

  ctx.strokeStyle = hf(RTS_MATERIALS.woodLight);
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-11, -30.5);
  ctx.lineTo(28, -30.5);
  ctx.stroke();

  // Wrapped leather grip band behind vamplate + iron butt cap
  drawWrappedGrip(ctx, -1.5, -30.5, 6.2, -30.5, 2.5, RTS_MATERIALS.leatherDark, '#9e704a', trim, hitFlash);
  // Steel vamplate cone hand-guard with specular bevel & rim
  ctx.fillStyle = hf(lvl >= 4 ? trim : steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(6.5, -33.7);
  ctx.lineTo(11.8, -30.5);
  ctx.lineTo(6.5, -27.3);
  ctx.closePath();
  ctx.fill();
  if (!hitFlash) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(6.8, -33.1);
    ctx.lineTo(11.1, -30.5);
    ctx.lineTo(6.8, -30.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.stroke();

  // Polished two-tone tempered steel lance point
  ctx.fillStyle = hf('#9fb2c8');
  ctx.beginPath();
  ctx.moveTo(27.5, -33.2);
  ctx.lineTo(38.5, -30.5);
  ctx.lineTo(27.5, -27.8);
  ctx.closePath();
  ctx.fill();
  if (!hitFlash) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(27.5, -33.2);
    ctx.lineTo(38.5, -30.5);
    ctx.lineTo(27.5, -30.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(27.5, -33.2);
  ctx.lineTo(38.5, -30.5);
  ctx.lineTo(27.5, -27.8);
  ctx.closePath();
  ctx.stroke();

  // Swallowtail heraldic pennon
  ctx.fillStyle = hf(lvl >= 5 ? RTS_MATERIALS.crimsonMid : caparison);
  ctx.beginPath();
  ctx.moveTo(23.5, -30.5);
  ctx.lineTo(13.5, -26.2);
  ctx.lineTo(16.5, -29.8);
  ctx.lineTo(13.0, -31.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 5. HEALER — Field chirurgeon / cleric with satchel, robes & practical staff */
/* -------------------------------------------------------------------------- */
function drawHealer({ ctx, unit, stride, attackProgress, time, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const linen = RTS_MATERIALS.linenMid;
  const linenHi = RTS_MATERIALS.linenLight;
  const linenDark = RTS_MATERIALS.linenDark;
  const sage = '#2f594f';
  const sageDark = '#1d3a33';
  const leather = RTS_MATERIALS.leatherMid;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.bronzeMid;

  // Mantle cloak behind shoulders (Lv.3+)
  if (lvl >= 3) {
    drawRealisticCloak(
      ctx,
      -4.2,
      -29.5,
      -9.5 - Math.abs(stride) * 1.4,
      -10.5,
      8.5,
      sage,
      sageDark,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
  }

  // Visible dark field boots stepping softly beneath robe hem
  drawRealisticLeg(ctx, -2.1, -13, -2.8 - stride * 3.4, 0, linenDark, leather, RTS_MATERIALS.leatherDark, 2.9, 2.4, undefined, hitFlash);
  drawRealisticLeg(ctx, 2.1, -13, 2.8 + stride * 3.4, 0, linenDark, leather, RTS_MATERIALS.leatherDark, 2.9, 2.4, undefined, hitFlash);

  // Layered medieval wool & linen robes (distinct natural fold lines)
  ctx.fillStyle = hf(linen);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-4.8, -29.5);
  ctx.lineTo(4.8, -29.5);
  ctx.lineTo(7.4 + stride * 1.2, -3.5);
  ctx.lineTo(-7.4 - stride * 1.2, -3.5);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Left sunlit fold & right shaded fold
    ctx.fillStyle = linenHi;
    ctx.beginPath();
    ctx.moveTo(-4.6, -29.2);
    ctx.lineTo(-0.5, -29.2);
    ctx.lineTo(-1.2, -3.8);
    ctx.lineTo(-7.1 - stride * 1.2, -3.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = linenDark;
    ctx.beginPath();
    ctx.moveTo(1.2, -29.2);
    ctx.lineTo(4.6, -29.2);
    ctx.lineTo(7.1 + stride * 1.2, -3.8);
    ctx.lineTo(1.6, -3.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-4.8, -29.5);
  ctx.lineTo(4.8, -29.5);
  ctx.lineTo(7.4 + stride * 1.2, -3.5);
  ctx.lineTo(-7.4 - stride * 1.2, -3.5);
  ctx.closePath();
  ctx.stroke();

  // Ornate sage/gold embroidered robe hem & painterly fabric folds
  drawClothFolds(ctx, -6.4 - stride * 0.9, 6.4 + stride * 0.9, -27.0, -4.6, 4, 'rgba(255, 255, 255, 0.42)', 'rgba(92, 86, 72, 0.24)', hitFlash);
  drawRobeHemTrim(ctx, -7.2 - stride * 1.2, 7.2 + stride * 1.2, -3.6, trim, '#fef9c3', hitFlash);
  // White-and-gold cleric stole with crisp healing emblem & gold piping
  ctx.fillStyle = hf(sage);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.fillRect(-2.6, -29.5, 5.2, 24.5);
  ctx.strokeRect(-2.6, -29.5, 5.2, 24.5);

  if (!hitFlash) {
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.85;
    ctx.strokeRect(-2.0, -29.0, 4.0, 23.5);
    // Crisp white-and-gold sacred healing cross on stole
    drawMiniEmblem(ctx, 0, -23.5, 2.2, 'cross', '#fef9c3', undefined, false);
    drawMiniEmblem(ctx, 0, -10.8, 1.5, 'sun', trim, undefined, false);
  }

  // Engraved leather belt, hollow brass buckle & stitched diagonal satchel strap
  drawEngravedBelt(ctx, -5.4, -19.2, 10.8, 2.0, RTS_MATERIALS.leatherDark, trim, hitFlash, 'none');
  drawStitchedStrap(ctx, 4.0, -29.2, -4.8, -18.5, 1.45, leather, RTS_MATERIALS.leatherLight, '#fef3c7', trim, hitFlash);

  // Stitched leather apothecary satchel on hip with rolled white bandage & brass studs
  drawFacetedRect(ctx, -7.2, -18.5, 5.4, 5.6, hf(leather), hf(RTS_MATERIALS.leatherLight), hf(RTS_MATERIALS.leatherDark), RTS_INK, 1.2);
  if (!hitFlash) {
    ctx.fillStyle = linenHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.55;
    ctx.fillRect(-6.6, -19.8, 2.9, 1.7);
    ctx.strokeRect(-6.6, -19.8, 2.9, 1.7);
    drawRivetRow(ctx, -6.2, -17.3, -2.8, -17.3, 2, 0.42, trim, '#ffffff', false);
    ctx.fillStyle = trim;
    ctx.fillRect(-5.0, -16.1, 1.4, 1.4);
  }

  // Protective boiled-leather shoulder guards (Lv.2+)
  if (lvl >= 2) {
    drawRealisticPauldron(
      ctx,
      -4.5,
      -28.8,
      3.3,
      2.3,
      1,
      lvl >= 4 ? RTS_MATERIALS.steelMid : leather,
      RTS_MATERIALS.linenLight,
      RTS_MATERIALS.leatherDark,
      lvl >= 4 ? trim : undefined,
      hitFlash
    );
    drawRealisticPauldron(
      ctx,
      4.5,
      -28.8,
      3.3,
      2.3,
      1,
      lvl >= 4 ? RTS_MATERIALS.steelMid : leather,
      RTS_MATERIALS.linenLight,
      RTS_MATERIALS.leatherDark,
      lvl >= 4 ? trim : undefined,
      hitFlash
    );
  }

  // Expressive chibi face + sculpted linen wimple & monastic cowl
  drawRealisticHead(ctx, 0.2, -33.2, 2.9, 3.45, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, linenDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#8b5e3c';
    ctx.beginPath();
    ctx.moveTo(-2.8, -35.8);
    ctx.quadraticCurveTo(0.8, -35.0, 4.2, -35.6);
    ctx.quadraticCurveTo(1.2, -38.2, -2.8, -35.8);
    ctx.closePath();
    ctx.fill();
  }
  drawDetailedHood(
    ctx,
    -0.4,
    -33.8,
    6.2,
    lvl >= 3 ? sage : linenHi,
    lvl >= 3 ? '#4c8072' : '#ffffff',
    lvl >= 3 ? sageDark : linenDark,
    trim,
    hitFlash
  );

  // Off-hand blessing arm tucked gracefully at chest/side with subtle white-gold collar cuff
  drawRealisticArm(ctx, -3.8, -27.2, -6.2, -23.2, -4.6, -20.2, sageDark, linenHi, RTS_MATERIALS.skin, 2.25, hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-6.2, -22.2);
    ctx.lineTo(-4.2, -21.2);
    ctx.stroke();
    // Tiny resting emerald/gold healing talisman in off-hand
    drawFacetedGem(ctx, -4.6, -19.4, 1.1, 1.4, '#86efac', '#047857', '#fefce8', false);
  }

  // Front hand gripping practical ash staff
  let staffTilt = 0.04;
  if (unit.animState === 'windup') {
    staffTilt = -0.28 * Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
  } else if (unit.animState === 'attack') {
    staffTilt = 0.14;
  }

  ctx.save();
  ctx.translate(5.5, -21.0);
  ctx.rotate(staffTilt);

  drawRealisticArm(ctx, -1.8, -6.5, 0.2, -3.0, 0.4, 0, sageDark, linen, RTS_MATERIALS.skin, 2.4, hitFlash);

  // Turned ash wood walking staff with iron ferrule & corded grip wrap
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0.2, 18.5);
  ctx.lineTo(0.9, -13.5);
  ctx.stroke();

  ctx.strokeStyle = hf(lvl >= 4 ? RTS_MATERIALS.woodLight : RTS_MATERIALS.woodMid);
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(0.2, 18.5);
  ctx.lineTo(0.9, -13.5);
  ctx.stroke();
  drawWrappedGrip(ctx, 0.4, 2.6, 0.6, -2.6, 2.3, RTS_MATERIALS.leatherDark, '#fef3c7', trim, hitFlash);

  // Ornate gold staff collar & crook + hanging apothecary lantern/censer with glass highlight
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.6;
    ctx.fillRect(-0.8, -13.6, 3.2, 1.8);
    ctx.strokeRect(-0.8, -13.6, 3.2, 1.8);
  }
  ctx.strokeStyle = hf(trim);
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(0.9, -13.2);
  ctx.quadraticCurveTo(3.2, -17.4, 5.2, -13.6);
  ctx.stroke();

  const isCasting = unit.animState === 'windup' || unit.animState === 'attack';
  const pulse = isCasting ? 0.85 + Math.sin(time * 8) * 0.15 : 0.35;
  ctx.fillStyle = hf(isCasting ? '#a7f3d0' : '#589c78');
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.fillRect(3.6, -13.2, 3.0, 4.0);
  ctx.strokeRect(3.6, -13.2, 3.0, 4.0);
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.fillRect(3.2, -13.6, 3.8, 1.0);
    ctx.fillRect(3.2, -9.4, 3.8, 0.9);
    // Thin vertical brass cage ribs on lantern
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(5.1, -13.2);
    ctx.lineTo(5.1, -9.4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.fillRect(4.0, -12.4, 0.85, 2.4);
  }

  // Restrained herbal shimmer & rising emerald cross sparkle strictly during heal cast
  if (isCasting && !hitFlash) {
    ctx.strokeStyle = `rgba(134, 211, 165, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(5.1, -11.2, 4.1, 0, Math.PI * 2);
    ctx.stroke();

    const rise = (time * 10) % 6;
    ctx.strokeStyle = `rgba(220, 252, 231, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(5.1, -16.5 - rise - 2.0);
    ctx.lineTo(5.1, -16.5 - rise + 2.0);
    ctx.moveTo(3.1, -16.5 - rise);
    ctx.lineTo(7.1, -16.5 - rise);
    ctx.stroke();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 6. ASSASSIN — Fitted dark leather, hood/mask, dual daggers, low crouch     */
/* -------------------------------------------------------------------------- */
function drawAssassin({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'light');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'light');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const cloth = RTS_MATERIALS.slateDark;
  const clothMid = RTS_MATERIALS.slateCloth;
  const leather = '#382418';
  const leatherHi = '#543826';
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.steelMid;

  ctx.save();
  // Low predatory crouched stance (0: quick diagonal, 1: reverse backhand, 2: low sweeping crouch)
  const crouchLean =
    unit.animState === 'attack'
      ? attackVariant === 2
        ? 0.14 + 0.08 * vm.coil + 0.18 * vm.snap
        : attackVariant === 1
          ? 0.14 + swing * 0.05 - 0.06 * vm.snap
          : 0.14 + swing * 0.05 * vm.coil + Math.max(-0.08, swing) * 0.09 * (1 - vm.coil)
      : unit.animState === 'windup'
        ? attackVariant === 2
          ? 0.14 + 0.08 * vm.coil
          : 0.14 + swing * 0.05
        : unit.animState === 'march'
          ? 0.18 + stride * 0.02
          : 0.14;
  if (attackVariant === 2 && (unit.animState === 'windup' || unit.animState === 'attack')) {
    ctx.translate(vm.snap * 3.0, Math.max(vm.coil, vm.snap) * 2.2);
  }
  ctx.rotate(crouchLean);

  // Wide split crouched boots (low center of gravity)
  drawRealisticLeg(
    ctx,
    -2.5,
    -13.5,
    -5.8 - stride * 5.2,
    0,
    cloth,
    leather,
    RTS_MATERIALS.leatherDark,
    3.1,
    2.5,
    undefined,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.2,
    -13.5,
    5.6 + stride * 5.2,
    0,
    clothMid,
    leather,
    RTS_MATERIALS.leatherDark,
    3.1,
    2.5,
    undefined,
    hitFlash
  );

  // Short compact dark traveling cloak (no neon scarves)
  drawRealisticCloak(
    ctx,
    -3.2,
    -25.0,
    -11.5 - Math.abs(stride) * 2.5 - (lvl >= 3 ? 2 : 0),
    -12.5,
    6.8,
    clothMid,
    cloth,
    lvl >= 5 ? trim : undefined,
    hitFlash
  );

  // Fitted layered dark leather vest & wool tunic (-25.5 to -13.5)
  drawTaperedTorso(ctx, -25.5, -13.5, 4.7, 3.8, leather, leatherHi, RTS_MATERIALS.leatherDark, hitFlash);
  // Secondary dark-leather shoulder yoke & subtle metal studs for layered rogue craft
  drawRivetedPlateOverlay(ctx, 0, -25.3, -21.2, 4.4, 3.7, RTS_MATERIALS.leatherDark, leatherHi, '#1b1410', trim, 2, hitFlash);

  // Diagonal stitched throwing-knife leather bandolier with shaped steel daggers
  drawStitchedStrap(ctx, -3.8, -24.8, 3.6, -14.5, 1.65, leather, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, hitFlash);
  if (!hitFlash) {
    for (const [kx, ky] of [
      [-2.0, -22.2],
      [-0.2, -19.8],
      [1.5, -17.4],
    ] as const) {
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(-0.68);
      ctx.fillStyle = RTS_MATERIALS.steelLight;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(0, -1.6);
      ctx.lineTo(0.85, 0.3);
      ctx.lineTo(-0.85, 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(-0.55, 0.3, 1.1, 1.2);
      ctx.restore();
    }
  }

  // Single asymmetric dark steel/leather pauldron on lead shoulder (Lv.3+)
  if (lvl >= 3) {
    drawRealisticPauldron(
      ctx,
      3.8,
      -24.6,
      3.1,
      2.1,
      1,
      lvl >= 4 ? RTS_MATERIALS.steelDark : leather,
      RTS_MATERIALS.steelMid,
      cloth,
      lvl >= 5 ? trim : undefined,
      hitFlash
    );
  }

  // Engraved assassin belt with hollow buckle & pouch
  drawEngravedBelt(ctx, -4.1, -15.4, 8.2, 1.8, RTS_MATERIALS.leatherDark, trim, hitFlash, 'left');

  // Chibi Head + Sculpted Cloth Half-Mask & Multi-Tone Hood (eyes clearly visible!)
  drawRealisticHead(ctx, 0.8, -28.6, 2.8, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, cloth, hitFlash);
  // Draped lower cloth face mask with subtle crease fold
  ctx.fillStyle = hf(cloth);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-2.6, -27.0);
  ctx.quadraticCurveTo(1.6, -27.6, 5.2, -26.8);
  ctx.lineTo(4.7, -23.5);
  ctx.quadraticCurveTo(1.0, -22.8, -2.5, -23.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1.2, -25.8);
    ctx.quadraticCurveTo(1.6, -26.3, 4.2, -25.6);
    ctx.stroke();
  }
  drawDetailedHood(ctx, 0.0, -29.4, 5.9, clothMid, '#525f75', cloth, lvl >= 4 ? trim : undefined, hitFlash);

  // Off-hand reverse-grip polished parrying dagger (leads on variant 1 reverse slash; zero resting snap!)
  const offRot =
    attackVariant === 1
      ? -0.25 + swing * 1.25
      : attackVariant === 2
        ? -0.25 + vm.env * 0.43 + vm.snap * 0.65 - vm.coil * 0.45
        : -0.25 - 0.1 * vm.env - swing * 0.55;
  const leadRot =
    attackVariant === 1
      ? -0.25 * vm.env - swing * 0.62
      : attackVariant === 2
        ? 0.35 * vm.env - vm.coil * 0.55 + vm.snap * 0.85
        : swing * 1.15;
  const offReachX = attackVariant === 1 ? vm.snap * 5.2 : 0;
  const leadReachX = attackVariant === 2 ? vm.snap * 4.4 : 0;
  const offWristRot = attackVariant === 1 ? 2.2 - 0.7 * vm.env : 2.2;
  const leadWristRot = attackVariant === 2 ? 1.1 - 0.55 * vm.env : 1.1;

  ctx.save();
  ctx.translate(-3.8 + offReachX, -22.5 + (attackVariant === 2 ? vm.snap * 2.2 : 0));
  ctx.rotate(offRot);
  drawRealisticArm(ctx, 0, 0, -1.6, 3.2, -3.2, 5.6, cloth, leather, leatherHi, 2.2, hitFlash);
  ctx.save();
  ctx.translate(-3.2, 5.6);
  ctx.rotate(offWristRot);
  drawPolishedBlade(ctx, 1.35, 0.95, 8.2, 3.0, 0.2, '#f1f5f9', '#8fa2b8', RTS_MATERIALS.steelDark, hitFlash);
  drawWeaponHilt(ctx, 4.8, 1.4, 2.4, trim, RTS_MATERIALS.leatherDark, trim, hitFlash, false);
  ctx.restore();
  drawArticulatedGauntlet(ctx, -3.1, 5.4, offWristRot + 0.1, 0.8, leather, leatherHi, RTS_MATERIALS.leatherDark, trim, hitFlash);
  ctx.restore();

  // Lead-hand forward-grip curved polished steel dagger
  ctx.save();
  ctx.translate(4.4 + leadReachX, -23.0 + (attackVariant === 2 ? vm.snap * 2.4 : 0));
  ctx.rotate(leadRot);
  drawRealisticArm(ctx, 0, 0, 1.6, 3.0, 3.8, 5.0, clothMid, leather, leatherHi, 2.3, hitFlash);
  ctx.save();
  ctx.translate(3.8, 5.0);
  ctx.rotate(leadWristRot);
  drawPolishedBlade(ctx, 1.55, 1.1, 10.6, 3.6, 0.8, lvl >= 4 ? '#f8fafc' : '#e8f0f9', '#94a7be', RTS_MATERIALS.steelDark, hitFlash, 1.3);
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(4.0, -0.9);
    ctx.lineTo(8.2, -0.2);
    ctx.stroke();
  }
  drawWeaponHilt(ctx, 5.4, 1.6, 2.8, trim, RTS_MATERIALS.leatherDark, trim, hitFlash, true);
  ctx.restore();
  drawArticulatedGauntlet(ctx, 3.7, 4.9, leadWristRot + 0.05, 0.82, leather, leatherHi, RTS_MATERIALS.leatherDark, trim, hitFlash);
  ctx.restore();

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 7. MAGE — Dignified battle-arcanist, indigo robes, peaked hat, brass staff  */
/* -------------------------------------------------------------------------- */
function drawMage({ ctx, unit, stride, attackProgress, time, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const robe = RTS_MATERIALS.arcaneMid;
  const robeHi = RTS_MATERIALS.arcaneLight;
  const robeDark = RTS_MATERIALS.arcaneDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.bronzeMid;

  // Scholar mantle behind shoulders (Lv.3+)
  if (lvl >= 3) {
    drawRealisticCloak(
      ctx,
      -4.5,
      -29.5,
      -10.2 - Math.abs(stride) * 1.6,
      -10,
      9.2,
      robeDark,
      '#121022',
      trim,
      hitFlash
    );
  }

  // Dark strapped boots glimpsed beneath split coat hem
  drawRealisticLeg(ctx, -2.1, -13, -2.6 - stride * 3.0, 0, robeDark, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherDark, 2.9, 2.3, undefined, hitFlash);
  drawRealisticLeg(ctx, 2.1, -13, 2.6 + stride * 3.0, 0, robeDark, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherDark, 2.9, 2.3, undefined, hitFlash);

  // Heavy layered medieval battle-arcanist gown (-30.5 to -2.5)
  ctx.fillStyle = hf(robe);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.0, -30.5);
  ctx.lineTo(5.0, -30.5);
  ctx.lineTo(7.8 + stride * 1.4, -2.5);
  ctx.lineTo(-7.8 - stride * 1.4, -2.5);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    ctx.fillStyle = robeHi;
    ctx.beginPath();
    ctx.moveTo(-4.8, -30.2);
    ctx.lineTo(-0.4, -30.2);
    ctx.lineTo(-1.0, -2.8);
    ctx.lineTo(-7.4 - stride * 1.4, -2.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = robeDark;
    ctx.beginPath();
    ctx.moveTo(1.2, -30.2);
    ctx.lineTo(4.8, -30.2);
    ctx.lineTo(7.4 + stride * 1.4, -2.8);
    ctx.lineTo(1.8, -2.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.0, -30.5);
  ctx.lineTo(5.0, -30.5);
  ctx.lineTo(7.8 + stride * 1.4, -2.5);
  ctx.lineTo(-7.8 - stride * 1.4, -2.5);
  ctx.closePath();
  ctx.stroke();

  // Ornate embroidered arcane robe hem trim & painterly fabric folds
  drawClothFolds(ctx, -6.6 - stride * 1.1, 6.6 + stride * 1.1, -26.8, -3.8, 4, 'rgba(180, 165, 250, 0.28)', 'rgba(16, 12, 38, 0.42)', hitFlash);
  drawRobeHemTrim(ctx, -7.5 - stride * 1.4, 7.5 + stride * 1.4, -2.6, trim, '#c4b5fd', hitFlash);

  // Structured beveled collar mantle + embroidered bronze center sash + engraved belt & scroll case
  drawRivetedPlateOverlay(ctx, 0, -30.6, -27.2, 5.2, 5.8, robeDark, robeHi, '#121022', trim, 2, hitFlash);

  if (!hitFlash) {
    if (lvl >= 3) {
      ctx.fillStyle = trim;
      ctx.fillRect(-1.4, -27.0, 2.8, 22.0);
      drawMiniEmblem(ctx, 0, -11.5, 1.6, 'diamond', '#c4b5fd', RTS_INK, false);
    }
    drawEngravedBelt(ctx, -5.6, -19.2, 11.2, 2.0, RTS_MATERIALS.leatherDark, trim, hitFlash, 'none');
    drawFacetedRect(ctx, -6.4, -19.5, 2.6, 6.2, RTS_MATERIALS.leatherMid, RTS_MATERIALS.leatherLight, RTS_MATERIALS.leatherDark, RTS_INK, 0.8);
    ctx.fillStyle = trim;
    ctx.fillRect(-6.4, -19.5, 2.6, 1.2);
    // Collar arcane gem clasp
    drawFacetedGem(ctx, 0, -28.0, 1.3, 1.55, '#a78bfa', '#4c1d95', '#f5f3ff', hitFlash);
  }

  if (lvl >= 4) {
    drawRealisticPauldron(ctx, -4.6, -29.2, 3.4, 2.4, 1, RTS_MATERIALS.steelMid, RTS_MATERIALS.steelLight, RTS_MATERIALS.steelDark, trim, hitFlash);
    drawRealisticPauldron(ctx, 4.6, -29.2, 3.4, 2.4, 1, RTS_MATERIALS.steelMid, RTS_MATERIALS.steelLight, RTS_MATERIALS.steelDark, trim, hitFlash);
  }

  // Chibi Head + Sculpted Peaked Wizard Hat with Buckled Band & Arcane Gem + Contoured Hair
  drawRealisticHead(ctx, 0.3, -32.6, 2.8, 3.25, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, robeDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-4.0, -34.8);
    ctx.quadraticCurveTo(-5.0, -32.4, -3.4, -30.2);
    ctx.quadraticCurveTo(-2.2, -31.8, -2.0, -34.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  drawDetailedWizardHat(ctx, 0.1, -35.8, 10.6, 8.8, robe, robeHi, robeDark, lvl >= 2 ? trim : robeDark, RTS_MATERIALS.bronzeLight, hitFlash, -0.04);
  if (!hitFlash) {
    // Hat band arcane gemstone accent
    drawFacetedGem(ctx, 1.6, -37.2, 1.15, 1.4, '#c4b5fd', '#4c1d95', '#ffffff', false);
  }

  // Off-hand casting arm channeling a subtle arcane crystal focus
  drawRealisticArm(ctx, -4.0, -26.8, -6.8, -23.0, -5.8, -19.6, robeDark, robe, RTS_MATERIALS.skin, 2.25, hitFlash);
  if (!hitFlash) {
    const orbPulse = Math.sin(time * 4.2) * 0.45;
    drawFacetedGem(ctx, -6.2, -21.2 + orbPulse, 1.5, 1.9, '#a78bfa', '#4c1d95', '#f5f3ff', false);
  }

  // Staff motion
  let staffRot = 0.04;
  let castGlow = 0;
  if (unit.animState === 'windup') {
    const t = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    staffRot = -0.32 * t;
    castGlow = t;
  } else if (unit.animState === 'attack') {
    const t = Math.max(
      0,
      (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)
    );
    staffRot = -0.32 + 0.65 * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5);
    castGlow = 1 - t;
  }

  ctx.save();
  ctx.translate(6.0, -20.5);
  ctx.rotate(staffRot);

  drawRealisticArm(ctx, -1.5, -6.5, 0.2, -3.0, 0.6, 0, robeDark, robe, RTS_MATERIALS.skin, 2.4, hitFlash);

  // Ironwood arcane staff
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.3;
  ctx.beginPath();
  ctx.moveTo(0.2, 17.5);
  ctx.lineTo(1.2, -13.5);
  ctx.stroke();

  ctx.strokeStyle = hf(RTS_MATERIALS.woodDark);
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0.2, 17.5);
  ctx.lineTo(1.2, -13.5);
  ctx.stroke();
  drawWrappedGrip(ctx, 0.5, 2.5, 0.7, -2.5, 2.4, RTS_MATERIALS.leatherDark, '#a78bfa', trim, hitFlash);

  // Brass armillary double-ring cradle holding restrained faceted sunstone crystal
  ctx.strokeStyle = hf(trim);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-1.4, -12.6);
  ctx.quadraticCurveTo(1.2, -17.6, 3.8, -12.6);
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(1.2, -16.4, 4.1, 1.35, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  const cr = 2.7 + Math.sin(time * 3.5) * 0.25 + castGlow * 0.8;
  drawFacetedGem(
    ctx,
    1.2,
    -16.4,
    cr * 0.78,
    cr,
    castGlow > 0.2 ? '#facc15' : '#d49d35',
    '#854d0e',
    '#fefce8',
    hitFlash
  );

  // Subtle magic cast telegraph strictly during windup/attack
  if (castGlow > 0.08 && !hitFlash) {
    ctx.strokeStyle = `rgba(218, 165, 64, ${(0.35 + castGlow * 0.4).toFixed(2)})`;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(1.2, -16.4, cr + 2.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 8. TANK — Heavy plate armor, greathelm, flanged mace & towering pavise     */
/* -------------------------------------------------------------------------- */
function drawTank({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const plate = lvl >= 4 ? '#6e7885' : '#535c68';
  const plateHi = lvl >= 4 ? '#b7c2ce' : '#8e98a6';
  const plateDark = '#2d343d';
  const blue = RTS_MATERIALS.blueDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : '#87919e';

  ctx.save();
  // 0: shield-assisted bash + mace check, 1: wide side mace swing, 2: heavy overhead forward strike
  const tankLean =
    unit.animState === 'march'
      ? stride * 0.026
      : unit.animState === 'windup'
        ? (attackVariant === 2 ? -0.09 : -0.04) * vm.coil
        : unit.animState === 'attack'
          ? attackVariant === 0
            ? -0.04 * vm.coil + 0.095 * vm.snap
            : attackVariant === 2
              ? -0.09 * vm.coil + 0.12 * vm.snap
              : -0.04 * vm.coil + 0.055 * vm.snap
          : 0;
  if (tankLean !== 0) ctx.rotate(tankLean);

  // Thick armored greaves & steel sabatons (-19 to 0)
  drawRealisticLeg(
    ctx,
    -4.8,
    -19.0,
    -5.8 - stride * 4.0,
    0,
    plateDark,
    plate,
    plateDark,
    4.6,
    4.0,
    plateHi,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    4.8,
    -19.0,
    5.8 + stride * 4.0,
    0,
    plate,
    plateHi,
    plate,
    4.6,
    4.0,
    plateHi,
    hitFlash
  );

  // Segmented mail skirt & armored tassets over thighs (-20 to -13)
  ctx.fillStyle = hf(blue);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.fillRect(-8.6, -20.5, 17.2, 6.2);
  ctx.strokeRect(-8.6, -20.5, 17.2, 6.2);
  if (!hitFlash) drawChainmailTexture(ctx, -8.2, -19.8, 16.4, 5.2);

  // Left & right hinged steel thigh tassets with rivets
  drawFacetedRect(ctx, -9.0, -20.0, 6.4, 6.5, hf(plateDark), hf(plate), hf('#1c2128'), RTS_INK, 1.2);
  drawFacetedRect(ctx, 2.6, -20.0, 6.4, 6.5, hf(plate), hf(plateHi), hf(plateDark), RTS_INK, 1.2);
  drawRivetRow(ctx, -7.8, -18.8, -3.8, -18.8, 3, 0.45, trim, '#ffffff', hitFlash);
  drawRivetRow(ctx, 3.8, -18.8, 7.8, -18.8, 3, 0.45, trim, '#ffffff', hitFlash);

  // Broad reinforced plate cuirass & layered beveled plackart + heavy gorget (-36.5 to -19)
  drawTaperedTorso(ctx, -36.5, -19.0, 9.6, 8.2, plate, plateHi, plateDark, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -30.5, -20.0, 8.8, 7.8, plateDark, plate, '#1c2128', trim, 4, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -36.6, -33.2, 6.2, 7.2, plate, plateHi, plateDark, trim, 3, hitFlash);

  if (!hitFlash) {
    // Blue heraldic chest trim, engraved steel chevron filigree & heavy buckled war-belt
    ctx.fillStyle = blue;
    ctx.fillRect(-4.5, -34.0, 9.0, 5.8);
    drawMiniEmblem(ctx, 0, -31.1, 1.9, 'chevron', trim, RTS_INK, false);
    drawArmorFiligree(ctx, 0, -34.5, 6.8, 10.2, trim, hitFlash);
    if (lvl >= 3) {
      ctx.fillStyle = trim;
      ctx.fillRect(-1.3, -35.5, 2.6, 15.0);
    }
    drawEngravedBelt(ctx, -8.6, -22.2, 17.2, 2.4, RTS_MATERIALS.leatherDark, trim, hitFlash, 'none');
    drawRivetRow(ctx, -7.2, -26.8, 7.2, -26.8, 4, 0.48, trim, '#ffffff', false);
  }

  // Massive 3-lame fluted shoulder pauldrons with rivet rims
  const lames: 2 | 3 = lvl >= 3 ? 3 : 2;
  drawRealisticPauldron(
    ctx,
    -9.2,
    -34.5,
    6.4,
    4.6,
    lames,
    plate,
    plateHi,
    plateDark,
    lvl >= 3 ? trim : undefined,
    hitFlash
  );
  drawRealisticPauldron(
    ctx,
    9.2,
    -34.5,
    6.4,
    4.6,
    lames,
    plate,
    plateHi,
    plateDark,
    lvl >= 3 ? trim : undefined,
    hitFlash
  );
  drawRivetRow(ctx, -12.6, -32.2, -6.2, -32.2, 2, 0.48, trim, '#ffffff', hitFlash);
  drawRivetRow(ctx, 6.2, -32.2, 12.6, -32.2, 2, 0.48, trim, '#ffffff', hitFlash);

  // Heavy stylized medieval Greathelm perched proudly over broad pauldrons
  drawRealisticHelmet(
    ctx,
    0,
    -42.0,
    'greathelm',
    1.04,
    plate,
    plateHi,
    plateDark,
    trim,
    false,
    hitFlash
  );

  // Bold crest at Lv.4+
  if (lvl >= 4) {
    ctx.fillStyle = hf(lvl >= 5 ? RTS_MATERIALS.crimsonLight : RTS_MATERIALS.slateCloth);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-3.2, -48.6);
    ctx.lineTo(-6.2, -53.2);
    ctx.lineTo(2.0, -48.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Heavy flanged steel war-mace / warhammer (3 distinct heavy attacks; zero resting snap!)
  const maceRot =
    attackVariant === 0
      ? swing * 0.45 + 0.15 * vm.snap
      : attackVariant === 1
        ? swing * 0.85 + 0.25 * vm.snap
        : swing * 1.18 - 0.18 * vm.env;
  const maceX = attackVariant === 1 ? vm.snap * 4.2 : attackVariant === 0 ? vm.snap * 2.2 : 0;
  const maceY = attackVariant === 2 ? -vm.coil * 3.8 + vm.snap * 1.6 : 0;
  ctx.save();
  ctx.translate(3.0 + maceX, -31.5 + maceY);
  ctx.rotate(maceRot);
  drawRealisticArm(ctx, 0, 0, 2.0, 2.8, 4.4, 2.4, plateDark, plate, plateHi, 3.6, hitFlash);

  ctx.save();
  ctx.translate(4.4, 2.4);
  ctx.rotate(attackVariant === 1 ? -0.2 + 0.55 * vm.env : -0.2);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(0, 4.5);
  ctx.lineTo(1.5, -19.5);
  ctx.stroke();
  ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 4.5);
  ctx.lineTo(1.5, -19.5);
  ctx.stroke();
  // Leather cord-wrapped mace handle & iron ferrule collar
  drawWrappedGrip(ctx, 0.05, 3.6, 0.6, -4.6, 3.0, RTS_MATERIALS.leatherDark, '#9e704a', trim, hitFlash);

  // Chunky beveled flanged mace / crow's-beak hammer head
  drawFacetedRect(
    ctx,
    -3.8,
    -25.8,
    11.4,
    8.4,
    hf(lvl >= 5 ? trim : plateHi),
    hf('#f1f5f9'),
    hf(plateDark),
    RTS_INK,
    1.5
  );
  if (!hitFlash) {
    // Flanged steel rib ridges & metal rivets for heavy mace readability
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-0.4, -25.4);
    ctx.lineTo(-0.4, -17.8);
    ctx.moveTo(3.6, -25.4);
    ctx.lineTo(3.6, -17.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.8, -24.5);
    ctx.lineTo(6.4, -24.5);
    ctx.stroke();
    drawRivetRow(ctx, -2.2, -19.2, 6.2, -19.2, 3, 0.45, trim, '#ffffff', false);
  }
  // Back spike / beak
  ctx.fillStyle = hf(plateHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-3.8, -23.6);
  ctx.lineTo(-8.2, -21.6);
  ctx.lineTo(-3.8, -19.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // Heavy articulated steel gauntlet gripping the war-mace
  drawArticulatedGauntlet(ctx, 4.4, 2.3, -0.1, 1.18, plate, plateHi, plateDark, trim, hitFlash);
  ctx.restore();

  // Towering steel-rimmed oak Pavise Fortress Shield (surges forward as a ram on variant 0!)
  const shieldBrace =
    unit.animState === 'attack'
      ? attackVariant === 0
        ? -2.2 * vm.coil + 8.6 * vm.snap
        : attackVariant === 1
          ? 1.6 * vm.coil - 1.2 * vm.snap
          : 1.6 * vm.coil + 2.2 * vm.snap
      : unit.animState === 'windup'
        ? (attackVariant === 0 ? -2.2 : 1.6) * vm.coil
        : unit.animState === 'march'
          ? -stride * 0.65
          : 0;
  const shieldBraceY =
    unit.animState === 'march'
      ? Math.abs(stride) * 0.55
      : unit.animState === 'attack' && attackVariant === 0
        ? -vm.snap * 1.4
        : 0;
  // Off-hand heavy steel gauntlet bracing behind the pavise fortress shield
  drawArticulatedGauntlet(ctx, 6.2 + shieldBrace, -24.2 + shieldBraceY, 0.15, 1.05, plateDark, plate, '#1c2128', trim, hitFlash);
  drawRealisticShield(
    ctx,
    10.4 + shieldBrace,
    -20.5 + shieldBraceY,
    'pavise',
    lvl >= 4 ? 13.5 : 12.2,
    lvl >= 4 ? 33.5 : 30.5,
    RTS_MATERIALS.blueMid,
    RTS_MATERIALS.blueDark,
    trim,
    lvl >= 3 ? RTS_MATERIALS.linenMid : undefined,
    hitFlash
  );
  // Heavy bolted shield reinforcement bars & fortress rivets
  drawRivetRow(ctx, 6.0 + shieldBrace, -33.2 + shieldBraceY, 14.8 + shieldBrace, -33.2 + shieldBraceY, 3, 0.55, plateHi, '#ffffff', hitFlash);
  drawRivetRow(ctx, 6.0 + shieldBrace, -8.5 + shieldBraceY, 14.8 + shieldBrace, -8.5 + shieldBraceY, 3, 0.55, plateHi, '#ffffff', hitFlash);
  drawMiniEmblem(ctx, 10.4 + shieldBrace, -20.5 + shieldBraceY, 3.0, 'cross', trim, RTS_INK, hitFlash);
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 9. SIEGE CART — Timber & wrought-iron trebuchet with 8-spoke wheels        */
/* -------------------------------------------------------------------------- */
function drawSiegeEngine({ ctx, unit, attackProgress, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const timber = RTS_MATERIALS.woodMid;
  const timberHi = RTS_MATERIALS.woodLight;
  const timberDark = RTS_MATERIALS.woodDark;
  const iron = RTS_MATERIALS.ironDark;
  const steel = RTS_MATERIALS.steelMid;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeMid : lvl >= 3 ? RTS_MATERIALS.steelLight : iron;

  let armAngle = -0.35;
  if (unit.animState === 'windup') {
    const t = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    armAngle = -0.35 - 0.7 * t;
  } else if (unit.animState === 'attack') {
    const t = Math.max(
      0,
      (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)
    );
    armAngle = -1.05 + 1.65 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5);
  }

  // Throwing arm & counterweight basket (behind front frame upright)
  ctx.save();
  ctx.translate(-2, -27.5);
  ctx.rotate(armAngle);

  // Long tapered beveled ash throwing arm with iron end-caps & bolts
  drawWoodBeam(ctx, -10.5, 9.2, 13.2, -18.6, 4.1, timber, timberHi, timberDark, iron, trim, hitFlash);
  // Rope sling cord connecting tip to counterweight cradle
  if (!hitFlash) {
    ctx.strokeStyle = '#c8b28d';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(11.8, -16.8);
    ctx.lineTo(13.0, -18.5);
    ctx.stroke();
  }

  // Iron-strapped counterweight trough loaded with chiseled stone blocks
  drawFacetedRect(
    ctx,
    -16.5,
    5,
    10.5,
    8.5,
    hf(timberDark),
    hf(timber),
    hf('#24180c'),
    hf(trim),
    1.2
  );
  if (!hitFlash) {
    // Visible piled counterweight stones peeking out of trough
    ctx.fillStyle = '#7c828a';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(-13.4, 5.1, 2.2, Math.PI, 0);
    ctx.arc(-9.2, 5.2, 2.1, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = steel;
    ctx.fillRect(-16.5, 8.2, 10.5, 2.0);
    drawRivetRow(ctx, -15.2, 9.2, -7.2, 9.2, 3, 0.45, trim, '#ffffff', false);
  }

  // Forged iron sling cradle + rough stone boulder during windup
  ctx.fillStyle = hf(iron);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.arc(13, -18.5, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (unit.animState === 'windup') {
    ctx.fillStyle = hf('#6c6b66');
    ctx.beginPath();
    ctx.arc(13, -18.5, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  const recoilX = unit.animState === 'attack' ? -1.6 : 0;
  ctx.save();
  ctx.translate(recoilX, 0);

  // Heavy oak chassis beam with plank seams, grain highlights & iron corner gussets
  drawFacetedRect(ctx, -24, -21, 48, 12, hf(timber), hf(timberHi), hf(timberDark), RTS_INK, 1.5);
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(23, 25, 32, 0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-23, -15);
    ctx.lineTo(23, -15);
    ctx.stroke();

    // Subtle sunlit timber grain striations
    ctx.strokeStyle = 'rgba(255, 232, 198, 0.25)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-16, -18.2);
    ctx.lineTo(14, -18.2);
    ctx.moveTo(-13, -12.4);
    ctx.lineTo(11, -12.4);
    ctx.stroke();

    // Wrought iron corner strap brackets & center reinforcement band + bolt rows
    ctx.fillStyle = iron;
    ctx.fillRect(-21.2, -21, 4.0, 12);
    ctx.fillRect(-2.0, -21, 4.0, 12);
    ctx.fillRect(17.2, -21, 4.0, 12);
    drawRivetRow(ctx, -19.2, -19.2, -19.2, -11.2, 3, 0.5, trim, '#ffffff', false);
    drawRivetRow(ctx, 0, -19.2, 0, -11.2, 3, 0.5, trim, '#ffffff', false);
    drawRivetRow(ctx, 19.2, -19.2, 19.2, -11.2, 3, 0.5, trim, '#ffffff', false);
  }

  // A-frame heavy beveled timber trestle + diagonal mortise cross-bracing
  drawWoodBeam(ctx, -15, -19, -2, -35.5, 4.2, timber, timberHi, timberDark, iron, trim, hitFlash);
  drawWoodBeam(ctx, 12, -19, -2, -35.5, 4.2, timber, timberHi, timberDark, iron, trim, hitFlash);
  drawWoodBeam(ctx, -9.5, -26.5, 6.5, -26.5, 3.0, timberDark, timber, '#24180c', iron, trim, hitFlash);

  // Iron trunnion bearing cap & brass hub bolt at top apex
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(-2, -35.5, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(-2, -35.5, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mechanical windlass drum & toothed iron ratchet gear (Lv.2+)
  if (lvl >= 2 && !hitFlash) {
    ctx.fillStyle = iron;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(8, -16.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = steel;
    ctx.lineWidth = 0.8;
    for (let g = 0; g < 6; g++) {
      const a = (g * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(8 + Math.cos(a) * 2.4, -16.5 + Math.sin(a) * 2.4);
      ctx.lineTo(8 + Math.cos(a) * 4.6, -16.5 + Math.sin(a) * 4.6);
      ctx.stroke();
    }
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(8, -16.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Weathered Bastioncrest canvas side apron with folds & emblem (Lv.3+)
  if (lvl >= 3) {
    drawFacetedRect(
      ctx,
      -13,
      -18,
      26,
      6.5,
      hf(RTS_MATERIALS.blueMid),
      hf(RTS_MATERIALS.blueLight),
      hf(RTS_MATERIALS.blueDark),
      hf(trim),
      1
    );
    drawClothFolds(ctx, -11.5, 11.5, -17.5, -12.0, 4, 'rgba(180, 210, 250, 0.25)', 'rgba(10, 20, 42, 0.35)', hitFlash);
    drawMiniEmblem(ctx, 0, -14.8, 2.0, 'diamond', trim, RTS_INK, hitFlash);
  }

  // Frontal oak & iron arrow-mantlet shield with bolt rows (Lv.4+)
  if (lvl >= 4) {
    drawFacetedRect(
      ctx,
      18,
      -31,
      6.5,
      20,
      hf(timberDark),
      hf(steel),
      hf(iron),
      hf(trim),
      1.5
    );
    drawRivetRow(ctx, 21.2, -29.0, 21.2, -13.0, 4, 0.52, trim, '#ffffff', hitFlash);
  }

  // Rear Bastioncrest battle standard with heraldic trim (Lv.5)
  if (lvl >= 5) {
    ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-19, -21);
    ctx.lineTo(-19, -41);
    ctx.stroke();
    ctx.fillStyle = hf(RTS_MATERIALS.blueMid);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-19, -40);
    ctx.lineTo(-30, -40);
    ctx.lineTo(-27.2, -36.5);
    ctx.lineTo(-30, -33);
    ctx.lineTo(-19, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawMiniEmblem(ctx, -23.5, -36.5, 1.8, 'diamond', trim, undefined, hitFlash);
  }

  // 8-Spoked timber artillery wheels with iron tire rims
  for (const wx of [-14.5, 14.5]) {
    ctx.save();
    ctx.translate(wx, -7.8);
    ctx.rotate(unit.walkPhase * 0.45);

    // Outer wrought-iron tire ring
    ctx.fillStyle = hf(timberDark);
    ctx.strokeStyle = hf(iron);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner oak felloe ring
    ctx.strokeStyle = hf(timberHi);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 6.6, 0, Math.PI * 2);
    ctx.stroke();

    // 8 radial wooden spokes
    ctx.strokeStyle = hf(timber);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 4;
      const cx = Math.cos(a) * 6.2;
      const cy = Math.sin(a) * 6.2;
      ctx.moveTo(-cx, -cy);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Outer ink contour
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    ctx.stroke();

    // Iron / bronze axle hub boss with rivets
    ctx.fillStyle = hf(lvl >= 3 ? trim : steel);
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawRivetRow(ctx, -1.1, 0, 1.1, 0, 2, 0.35, RTS_INK, '#ffffff', hitFlash);
    ctx.restore();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 10. GOLEM — Irregular craggy stone blocks, ancient carvings, heavy fists   */
/* -------------------------------------------------------------------------- */
function drawGolem({ ctx, unit, stride, attackProgress, time, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const stone = '#5f676e';
  const stoneHi = '#889199';
  const stoneDark = '#3a4046';
  const crack = '#23282c';
  const moss = '#47573f';
  const runeBase = '#5496a0';
  const bronze = lvl >= 5 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.bronzeMid;

  // Rear/off-hand stone arm balancing the golem's silhouette (counter-swings with stride/attack!)
  ctx.save();
  ctx.translate(-14.0, -37.0);
  ctx.rotate(-swing * 0.25 + stride * 0.08);
  drawStonePlateSlab(ctx, -6.2, -3.5, 9.6, 12.2, stoneDark, stone, crack, crack, undefined, hitFlash);
  drawStonePlateSlab(ctx, -7.2, 7.6, 11.0, 12.4, stoneDark, stone, crack, crack, undefined, hitFlash);
  ctx.restore();

  // Craggy granite pillar legs with layered stone knee slabs (-17 to 0)
  for (const [lx, shift] of [
    [-11.5, -stride * 3.0],
    [2.5, stride * 3.0],
  ] as const) {
    ctx.fillStyle = hf(stoneDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + shift, -17);
    ctx.lineTo(lx + 9.5 + shift, -16);
    ctx.lineTo(lx + 10.5 + shift, -2);
    ctx.lineTo(lx + 8.5 + shift, 0);
    ctx.lineTo(lx + 0.5 + shift, 0);
    ctx.lineTo(lx - 1.0 + shift, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Individual carved stone shin/knee armor plate on each leg
    drawStonePlateSlab(ctx, lx + 0.2 + shift, -14.8, 8.8, 7.2, stone, stoneHi, stoneDark, crack, undefined, hitFlash);
    drawStonePlateSlab(ctx, lx - 0.3 + shift, -6.8, 9.6, 6.2, stoneDark, stone, crack, undefined, undefined, hitFlash);
  }

  // Massive irregular polygonal basalt & granite monolith torso (-53 to -15)
  ctx.fillStyle = hf(stone);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(-17.5, -42);
  ctx.lineTo(-12.5, -51);
  ctx.lineTo(-3.0, -54);
  ctx.lineTo(8.5, -52);
  ctx.lineTo(17.5, -41);
  ctx.lineTo(15.5, -24);
  ctx.lineTo(12.0, -15);
  ctx.lineTo(-12.5, -15);
  ctx.lineTo(-15.5, -26);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Upper-left chiseled sunlit rock facet
    ctx.fillStyle = stoneHi;
    ctx.beginPath();
    ctx.moveTo(-17.5, -42);
    ctx.lineTo(-12.5, -51);
    ctx.lineTo(-3.0, -54);
    ctx.lineTo(3.5, -52);
    ctx.lineTo(-3.0, -37);
    ctx.lineTo(-14.5, -35);
    ctx.closePath();
    ctx.fill();

    // Lower-right shadow stone slab
    ctx.fillStyle = stoneDark;
    ctx.beginPath();
    ctx.moveTo(17.5, -41);
    ctx.lineTo(15.5, -24);
    ctx.lineTo(12.0, -15);
    ctx.lineTo(0.5, -15);
    ctx.lineTo(5.5, -33);
    ctx.closePath();
    ctx.fill();

    // Organic rounded moss pockets instead of flat rectangles
    ctx.fillStyle = moss;
    ctx.beginPath();
    ctx.ellipse(-11.2, -46.2, 3.6, 1.5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(9.2, -21.2, 3.4, 1.35, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Extra chiseled granite fractures & weathered lichen sheen
    drawStoneCracks(
      ctx,
      -14,
      -50,
      28,
      32,
      unit.animState === 'windup' || unit.animState === 'attack' ? '#7dd3fc' : '#4a8f9b',
      '#566d4a',
      hitFlash
    );
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-17.5, -42);
  ctx.lineTo(-12.5, -51);
  ctx.lineTo(-3.0, -54);
  ctx.lineTo(8.5, -52);
  ctx.lineTo(17.5, -41);
  ctx.lineTo(15.5, -24);
  ctx.lineTo(12.0, -15);
  ctx.lineTo(-12.5, -15);
  ctx.lineTo(-15.5, -26);
  ctx.closePath();
  ctx.stroke();

  // Layered individual carved stone chest plates flanking the rune core
  drawStonePlateSlab(ctx, -12.6, -45.5, 9.6, 10.5, stone, stoneHi, stoneDark, crack, undefined, hitFlash);
  drawStonePlateSlab(ctx, 3.8, -45.0, 9.8, 10.2, stoneDark, stone, crack, crack, undefined, hitFlash);
  drawStonePlateSlab(ctx, -10.2, -27.5, 20.6, 7.6, stoneDark, stone, crack, crack, undefined, hitFlash);

  // Heavy bronze/iron mason's tie-bands bracing cracked monolith (Lv.3+)
  if (lvl >= 3 && !hitFlash) {
    ctx.fillStyle = bronze;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.fillRect(-14.2, -23.5, 28.4, 2.6);
    ctx.strokeRect(-14.2, -23.5, 28.4, 2.6);
    drawRivetRow(ctx, -12.2, -22.2, 12.2, -22.2, 4, 0.5, '#fef3c7', '#ffffff', false);
  }

  // Carved multi-layer stone shoulder buttresses
  drawStonePlateSlab(ctx, -19.8, -47.8, 11.2, 8.6, stone, stoneHi, stoneDark, crack, undefined, hitFlash);
  drawStonePlateSlab(ctx, 8.8, -47.2, 11.2, 8.6, stoneDark, stone, crack, crack, undefined, hitFlash);
  drawRealisticPauldron(
    ctx,
    -13.5,
    -43,
    6.4,
    4.6,
    lvl >= 4 ? 2 : 1,
    stoneDark,
    stoneHi,
    crack,
    lvl >= 4 ? bronze : undefined,
    hitFlash
  );
  drawRealisticPauldron(
    ctx,
    13.5,
    -42,
    6.4,
    4.6,
    lvl >= 4 ? 2 : 1,
    stoneDark,
    stoneHi,
    crack,
    lvl >= 4 ? bronze : undefined,
    hitFlash
  );

  // Sunken rough-hewn granite brow / head (-59 to -49, cleanly under -64 bar)
  ctx.fillStyle = hf(stoneDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-7.5, -49);
  ctx.lineTo(-6.2, -58.5);
  ctx.lineTo(2.0, -59.5);
  ctx.lineTo(7.2, -57.2);
  ctx.lineTo(7.8, -49);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (lvl >= 5 && !hitFlash) {
    ctx.fillStyle = bronze;
    ctx.fillRect(-6.8, -59.5, 14.0, 2.2);
  }

  // Subtle carved ancient mineral rune inlay & eyes (flares gently on slam windup/attack)
  const activeSlam = unit.animState === 'windup' || unit.animState === 'attack';
  const pulse = activeSlam ? 1.0 : 0.68 + Math.sin(time * 3.5) * 0.16;
  if (!hitFlash) {
    ctx.save();
    ctx.globalAlpha *= pulse;
    ctx.strokeStyle = activeSlam ? '#93d5de' : runeBase;
    ctx.fillStyle = activeSlam ? '#83cdd8' : runeBase;
    ctx.lineWidth = activeSlam ? 1.5 : 1.1;
    // Carved geometric monolith diamond glyph
    ctx.beginPath();
    ctx.moveTo(0.5, -42.5);
    ctx.lineTo(5.8, -35.5);
    ctx.lineTo(0.5, -28.5);
    ctx.lineTo(-4.8, -35.5);
    ctx.closePath();
    ctx.stroke();
    ctx.fillRect(-0.8, -37.2, 2.6, 3.4);
    // Deep recessed mineral eyes
    ctx.fillRect(0.2, -54.8, 5.2, 2.2);
    // Floating faceted shoulder crystal shards for unmistakable mythic titan silhouette
    const floatY = Math.sin(time * 2.8 + unit.uid) * 1.4;
    drawFacetedGem(
      ctx,
      -15.5,
      -51.5 + floatY,
      2.7,
      4.4,
      activeSlam ? '#a5f3fc' : '#67e8f9',
      '#0e7490',
      '#ecfeff',
      false
    );
    drawFacetedGem(
      ctx,
      15.8,
      -49.5 - floatY,
      2.4,
      3.9,
      activeSlam ? '#a5f3fc' : '#67e8f9',
      '#0e7490',
      '#ecfeff',
      false
    );
    ctx.restore();
  }

  // Colossal multi-slab slamming forearm & knuckled boulder fist (zero resting snap!)
  // 0: overhead stone-arm strike, 1: sideways sweeping boulder smash, 2: downward ground strike
  const armX =
    attackVariant === 1
      ? -vm.coil * 4.5 + vm.snap * 10.5
      : attackVariant === 2
        ? vm.snap * 3.0
        : 0;
  const armY =
    attackVariant === 0
      ? -vm.coil * 5.0
      : attackVariant === 2
        ? -vm.coil * 6.5 + vm.snap * 5.8
        : 0;
  const armRot =
    attackVariant === 1
      ? -0.35 * vm.env + swing * 0.65 + vm.snap * 0.42
      : attackVariant === 2
        ? -vm.coil * 1.45 + vm.snap * 1.55
        : swing * 1.12;
  ctx.save();
  ctx.translate(10.5 + armX, -35.0 + armY);
  ctx.rotate(armRot);

  ctx.fillStyle = hf(stoneDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-4.5, -4);
  ctx.lineTo(9.5, -2.5);
  ctx.lineTo(11.5, 11.5);
  ctx.lineTo(9.8, 22.0);
  ctx.lineTo(-3.5, 22.0);
  ctx.lineTo(-5.8, 9.5);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    ctx.fillStyle = stoneHi;
    ctx.beginPath();
    ctx.moveTo(-4.0, -3.5);
    ctx.lineTo(3.5, -2.8);
    ctx.lineTo(1.5, 19.5);
    ctx.lineTo(-3.2, 19.5);
    ctx.lineTo(-5.2, 9.5);
    ctx.closePath();
    ctx.fill();

    // Individual knuckle stone ridges + articulated stone finger slabs + rune strip
    ctx.strokeStyle = crack;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-4.5, 13.0);
    ctx.lineTo(10.5, 13.0);
    ctx.moveTo(-0.2, 13.0);
    ctx.lineTo(-0.2, 21.6);
    ctx.moveTo(4.2, 13.0);
    ctx.lineTo(4.2, 21.6);
    ctx.stroke();

    ctx.fillStyle = activeSlam ? '#93d5de' : runeBase;
    ctx.fillRect(0.5, 8.2, 5.2, 3.0);

    // Chiseled upper forearm stone collar plate
    drawStonePlateSlab(ctx, -4.8, -2.5, 14.5, 7.0, stone, stoneHi, stoneDark, crack, undefined, false);

    if (lvl >= 4) {
      ctx.strokeStyle = bronze;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-4.2, 3.0, 14.2, 3.4);
    }
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-4.5, -4);
  ctx.lineTo(9.5, -2.5);
  ctx.lineTo(11.5, 11.5);
  ctx.lineTo(9.8, 22.0);
  ctx.lineTo(-3.5, 22.0);
  ctx.lineTo(-5.8, 9.5);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 11. GREATSWORD WARRIOR — Broad plate, oxblood tabard, huge Zweihänder      */
/* -------------------------------------------------------------------------- */
function drawGreatsword({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  // 0: wide horizontal swing, 1: overhead heavy vertical slash, 2: rising diagonal cleave
  let bladeAngle = -1.04;
  let cleaveLean = 0;
  let sweepReach = 0;
  let gripLiftY = 0;
  if (unit.animState === 'windup') {
    const ease = vm.coil;
    if (attackVariant === 1) {
      bladeAngle = -1.04 - 1.38 * ease;
      cleaveLean = -0.15 * ease;
      gripLiftY = -3.8 * ease;
    } else if (attackVariant === 2) {
      bladeAngle = -1.04 + 1.98 * ease;
      cleaveLean = 0.08 * ease;
      gripLiftY = 3.2 * ease;
    } else {
      bladeAngle = -1.04 - 0.85 * ease;
      cleaveLean = -0.1 * ease;
    }
  } else if (unit.animState === 'attack') {
    const t = vm.attackT;
    if (attackVariant === 1) {
      // Heavy overhead chop
      if (t < 0.36) {
        const snap = 1 - Math.pow(1 - t / 0.36, 2.8);
        bladeAngle = -2.42 + 3.65 * snap;
        cleaveLean = -0.15 + 0.37 * snap;
        gripLiftY = -3.8 + 5.8 * snap;
        sweepReach = 3.0 * snap;
      } else if (t < 0.58) {
        const holdP = (t - 0.36) / 0.22;
        bladeAngle = 1.23 - 0.14 * holdP;
        cleaveLean = 0.22 * (1 - holdP * 0.25);
        gripLiftY = 2.0 * (1 - holdP * 0.35);
        sweepReach = 3.0 * (1 - holdP * 0.3);
      } else {
        const rec = (t - 0.58) / 0.42;
        const smoothBack = rec * rec * (3 - 2 * rec);
        bladeAngle = 1.09 + (-1.04 - 1.09) * smoothBack;
        cleaveLean = 0.165 * (1 - smoothBack);
        gripLiftY = 1.3 * (1 - smoothBack);
        sweepReach = 2.1 * (1 - smoothBack);
      }
    } else if (attackVariant === 2) {
      // Rising diagonal cleave (low coil -> high sweeping upward arc)
      if (t < 0.38) {
        const snap = 1 - Math.pow(1 - t / 0.38, 2.6);
        bladeAngle = 0.94 - 2.95 * snap;
        cleaveLean = 0.08 - 0.14 * snap;
        gripLiftY = 3.2 - 6.6 * snap;
        sweepReach = 4.6 * snap;
      } else if (t < 0.58) {
        const holdP = (t - 0.38) / 0.2;
        bladeAngle = -2.01 + 0.18 * holdP;
        cleaveLean = -0.06 * (1 - holdP * 0.25);
        gripLiftY = -3.4 * (1 - holdP * 0.25);
        sweepReach = 4.6 * (1 - holdP * 0.3);
      } else {
        const rec = (t - 0.58) / 0.42;
        const smoothBack = rec * rec * (3 - 2 * rec);
        bladeAngle = -1.83 + (-1.04 + 1.83) * smoothBack;
        cleaveLean = -0.045 * (1 - smoothBack);
        gripLiftY = -2.55 * (1 - smoothBack);
        sweepReach = 3.22 * (1 - smoothBack);
      }
    } else {
      if (t < 0.42) {
        const snap = 1 - Math.pow(1 - t / 0.42, 2.8);
        bladeAngle = -1.89 + 3.18 * snap;
        cleaveLean = -0.1 + 0.24 * snap;
        sweepReach = 4.2 * Math.sin((t / 0.42) * Math.PI * 0.5);
      } else if (t < 0.62) {
        const holdP = (t - 0.42) / 0.2;
        bladeAngle = 1.29 - 0.18 * holdP;
        cleaveLean = 0.14 * (1 - holdP * 0.25);
        sweepReach = 4.2 * (1 - holdP * 0.35);
      } else {
        const rec = (t - 0.62) / 0.38;
        const smoothBack = rec * rec * (3 - 2 * rec);
        bladeAngle = 1.11 + (-1.04 - 1.11) * smoothBack;
        cleaveLean = 0.105 * (1 - smoothBack);
        sweepReach = 2.73 * (1 - smoothBack);
      }
    }
  }

  const surcoat = RTS_MATERIALS.crimsonMid;
  const surcoatHi = RTS_MATERIALS.crimsonLight;
  const surcoatDark = RTS_MATERIALS.crimsonDark;
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelHi = '#d4dde6';
  const steelDark = RTS_MATERIALS.steelDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : RTS_MATERIALS.steelLight;

  ctx.save();
  if (cleaveLean !== 0) ctx.rotate(cleaveLean);

  // Heavy vanguard shoulder cloak
  drawRealisticCloak(
    ctx,
    -5.5,
    -32.0,
    -12.5 - Math.abs(stride) * 2.2,
    -11,
    10.5,
    lvl >= 4 ? surcoatDark : RTS_MATERIALS.slateDark,
    '#111319',
    lvl >= 5 ? trim : undefined,
    hitFlash
  );

  // Heavy plated greaves, knee-cops & cuffed leather-and-steel vanguard boots (-18.5 to 0)
  drawRealisticLeg(
    ctx,
    -3.1,
    -18.5,
    -4.5 - stride * 5.0,
    0,
    RTS_MATERIALS.slateDark,
    steelDark,
    RTS_MATERIALS.leatherDark,
    4.0,
    3.5,
    steel,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    3.1,
    -18.5,
    4.5 + stride * 5.0,
    0,
    RTS_MATERIALS.slateCloth,
    steel,
    RTS_MATERIALS.leatherMid,
    4.0,
    3.5,
    steelHi,
    hitFlash
  );

  // Slashed oxblood crimson surcoat skirt + mail hem (-19 to -12) with fabric folds
  ctx.fillStyle = hf(surcoat);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-6.2, -19);
  ctx.lineTo(6.2, -19);
  ctx.lineTo(7.2 + Math.abs(stride) * 0.9, -12);
  ctx.lineTo(-7.2 - Math.abs(stride) * 0.9, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawClothFolds(ctx, -5.8 - Math.abs(stride) * 0.5, 5.8 + Math.abs(stride) * 0.5, -18.5, -12.4, 3, 'rgba(255, 165, 165, 0.25)', 'rgba(32, 8, 12, 0.42)', hitFlash);
  // Heavy riveted steel hip tassets flanking surcoat
  drawRivetedPlateOverlay(ctx, -4.6, -18.8, -14.2, 2.5, 2.9, steelDark, steel, '#1e242c', trim, 2, hitFlash);
  drawRivetedPlateOverlay(ctx, 4.6, -18.8, -14.2, 2.5, 2.9, steel, steelHi, steelDark, trim, 2, hitFlash);

  // Broad imposing plate cuirass (wider 7.2 shoulder half-width vs Swordsman's 5.4, no shield!)
  drawTaperedTorso(ctx, -32.5, -18.5, 7.2, 5.7, steel, steelHi, steelDark, hitFlash);
  // Layered heavy chest plackart & high bevelled gorget
  drawRivetedPlateOverlay(ctx, 0, -29.8, -21.2, 6.4, 5.5, steel, steelHi, steelDark, trim, 3, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -32.6, -29.8, 4.5, 5.2, steel, steelHi, steelDark, trim, 2, hitFlash);
  // Crimson tabard drape down chest center, engraved filigree, gold emblem & heavy buckled belt
  if (!hitFlash) {
    ctx.fillStyle = surcoat;
    ctx.fillRect(-2.5, -31.8, 5.0, 12.6);
    ctx.fillStyle = surcoatHi;
    ctx.fillRect(-2.5, -31.8, 2.0, 12.6);
    drawMiniEmblem(ctx, 0, -26.2, 1.9, 'cross', trim, RTS_INK, false);
    drawArmorFiligree(ctx, 0, -31.8, 6.2, 9.2, trim, hitFlash);
    drawEngravedBelt(ctx, -6.2, -20.2, 12.4, 2.4, RTS_MATERIALS.leatherDark, trim, hitFlash, 'left');
  }

  // Broad multi-lame flared vanguard pauldrons with extra rivet rows
  const lames: 2 | 3 = lvl >= 3 ? 3 : 2;
  drawRealisticPauldron(
    ctx,
    -7.0,
    -31.2,
    5.8,
    4.0,
    lames,
    steel,
    steelHi,
    steelDark,
    lvl >= 3 ? trim : undefined,
    hitFlash
  );
  drawRealisticPauldron(
    ctx,
    7.0,
    -31.2,
    5.8,
    4.0,
    lames,
    steel,
    steelHi,
    steelDark,
    lvl >= 3 ? trim : undefined,
    hitFlash
  );
  drawRivetRow(ctx, -9.8, -29.2, -4.6, -29.2, 2, 0.45, trim, '#ffffff', hitFlash);
  drawRivetRow(ctx, 4.6, -29.2, 9.8, -29.2, 2, 0.45, trim, '#ffffff', hitFlash);

  // Heavy closed barbute / armet helm
  drawRealisticHelmet(
    ctx,
    0.2,
    -37.2,
    'barbute',
    1.0,
    steel,
    steelHi,
    steelDark,
    trim,
    true,
    hitFlash
  );

  // Veteran oxblood horsehair crest (Lv.3+) perched atop enlarged barbute
  if (lvl >= 3) {
    ctx.fillStyle = hf(lvl >= 5 ? trim : surcoatHi);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -43.2);
    ctx.quadraticCurveTo(-9.4, -46.8, -13.6, -39.2);
    ctx.lineTo(-3.2, -40.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Two-Handed Zweihänder / Greatsword & Both Gripping Gauntlets
  ctx.save();
  ctx.translate(3.5 + sweepReach, -25.5 + gripLiftY);
  ctx.rotate(bladeAngle);

  // Rear & lead arms reaching to grip the long two-handed leather hilt
  drawRealisticArm(ctx, -4.5, -3.5, -3.0, 1.5, -0.4, 5.8, surcoatDark, steelDark, steel, 2.9, hitFlash);
  drawRealisticArm(ctx, 1.8, -3.2, 2.2, -0.4, 0.2, 1.2, steelDark, steel, steelHi, 3.0, hitFlash);

  // Long cross-wrapped two-handed grip & elaborate weighted ringed pommel
  drawWrappedGrip(ctx, 0, -0.6, 0, 9.2, 2.9, RTS_MATERIALS.leatherDark, '#9e704a', trim, hitFlash);
  ctx.fillStyle = hf(trim);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(0, 10.6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawFacetedGem(ctx, 0, 10.6, 1.1, 1.2, surcoatHi, surcoatDark, '#fef2f2', hitFlash);

  // Wide elaborate horned crossguard with forged center collar & side rings
  ctx.fillStyle = hf(trim);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-7.8, -3.1);
  ctx.lineTo(-4.6, -2.2);
  ctx.lineTo(0, -3.3);
  ctx.lineTo(4.6, -2.2);
  ctx.lineTo(7.8, -3.1);
  ctx.lineTo(6.2, -0.1);
  ctx.lineTo(-6.2, -0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6.6, -2.5);
    ctx.lineTo(6.6, -2.5);
    ctx.stroke();
  }

  // Massive polished two-tone Zweihänder blade (31–34px + ricasso & prominent twin parrying lugs!)
  const bladeLen = lvl >= 4 ? 33.5 : 30.5;
  ctx.fillStyle = hf(lvl >= 5 ? '#b6c6d9' : '#9fb2c8');
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-2.4, -2.5);
  ctx.lineTo(-2.4, -9.2);
  ctx.lineTo(-4.8, -10.8);
  ctx.lineTo(-2.2, -12.4);
  ctx.lineTo(-1.9, -bladeLen);
  ctx.lineTo(0, -bladeLen - 4.8);
  ctx.lineTo(1.9, -bladeLen);
  ctx.lineTo(2.2, -12.4);
  ctx.lineTo(4.8, -10.8);
  ctx.lineTo(2.4, -9.2);
  ctx.lineTo(2.4, -2.5);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Bright sunlit cutting bevel half for razor-sharp metallic gleam
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-2.2, -12.4);
    ctx.lineTo(-1.9, -bladeLen);
    ctx.lineTo(0, -bladeLen - 4.8);
    ctx.lineTo(0, -12.4);
    ctx.closePath();
    ctx.fill();

    // Cord-wrapped leather ricasso + deep double-edged fuller + cross-blade specular gleam
    drawWrappedGrip(ctx, 0, -8.8, 0, -3.0, 3.8, RTS_MATERIALS.leatherMid, '#d6b692', trim, false);
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(0, -12.5);
    ctx.lineTo(0, -bladeLen + 1.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-1.4, -bladeLen + 5.0);
    ctx.lineTo(-1.3, -bladeLen);
    ctx.lineTo(0, -bladeLen - 4.0);
    ctx.moveTo(-1.7, -bladeLen * 0.62);
    ctx.lineTo(1.5, -bladeLen * 0.56);
    ctx.stroke();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-2.4, -2.5);
  ctx.lineTo(-2.4, -9.2);
  ctx.lineTo(-4.8, -10.8);
  ctx.lineTo(-2.2, -12.4);
  ctx.lineTo(-1.9, -bladeLen);
  ctx.lineTo(0, -bladeLen - 4.8);
  ctx.lineTo(1.9, -bladeLen);
  ctx.lineTo(2.2, -12.4);
  ctx.lineTo(4.8, -10.8);
  ctx.lineTo(2.4, -9.2);
  ctx.lineTo(2.4, -2.5);
  ctx.closePath();
  ctx.stroke();

  // Dual reinforced steel gauntlets locked onto the long greatsword grip
  drawArticulatedGauntlet(ctx, -0.3, 5.8, Math.PI * 0.5, 1.05, steelDark, steel, '#1e242c', trim, hitFlash);
  drawArticulatedGauntlet(ctx, 0.2, 1.2, Math.PI * 0.5, 1.12, steel, steelHi, steelDark, trim, hitFlash);

  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 12. LONGBOWMAN — Tall English warbow, kettle helm, quilted gambeson        */
/* -------------------------------------------------------------------------- */
function drawLongbowman({ ctx, unit, stride, attackProgress, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const coat = '#273c57';
  const coatHi = '#3a5578';
  const coatDark = '#192738';
  const gambeson = '#7d7362';
  const leather = RTS_MATERIALS.leatherMid;
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelDark = RTS_MATERIALS.steelDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : steel;

  // Upright, planted tall field legs (-18 to 0 — clearly taller & straighter than crouched Archer!)
  drawRealisticLeg(
    ctx,
    -2.5,
    -18.0,
    -3.8 - stride * 4.4,
    0,
    RTS_MATERIALS.slateDark,
    leather,
    RTS_MATERIALS.leatherDark,
    3.4,
    2.8,
    undefined,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.5,
    -18.0,
    3.8 + stride * 4.4,
    0,
    RTS_MATERIALS.slateCloth,
    leather,
    RTS_MATERIALS.leatherDark,
    3.4,
    2.8,
    undefined,
    hitFlash
  );

  // Large back war-quiver packed with long bodkin arrows (distinctly larger than Archer's!)
  drawRealisticQuiver(
    ctx,
    -5.8,
    -23.5,
    -0.36,
    5.2,
    13.8,
    4,
    5.2,
    leather,
    lvl >= 5 ? RTS_MATERIALS.linenLight : '#a3b3c4',
    lvl >= 3 ? trim : undefined,
    hitFlash
  );

  // Muted woodland/slate shoulder cloak
  drawRealisticCloak(
    ctx,
    -4.0,
    -30.5,
    -9.8 - Math.abs(stride) * 1.8,
    -11,
    8.5,
    RTS_MATERIALS.forestDark,
    '#141c15',
    lvl >= 5 ? trim : undefined,
    hitFlash
  );

  // Long quilted gambeson & reinforced jack-of-plate coat (-31 to -14) with cloth folds
  ctx.fillStyle = hf(coatDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(-4.6, -18.5, 9.2, 5.0);
  ctx.strokeRect(-4.6, -18.5, 9.2, 5.0);
  drawClothFolds(ctx, -4.3, 4.3, -18.0, -14.0, 3, 'rgba(130, 165, 210, 0.24)', 'rgba(10, 16, 26, 0.42)', hitFlash);

  drawTaperedTorso(ctx, -31.0, -18.0, 5.2, 4.4, coat, coatHi, coatDark, hitFlash);
  // Quilted vertical-stitched buff gambeson chest vest
  drawTaperedTorso(ctx, -30.2, -19.8, 4.6, 4.0, gambeson, RTS_MATERIALS.linenMid, '#544d41', hitFlash);
  // Riveted steel chest reinforcement band (jack-of-plate)
  drawRivetedPlateOverlay(ctx, 0, -28.4, -24.2, 4.2, 3.9, steel, RTS_MATERIALS.steelLight, steelDark, trim, 3, hitFlash);

  if (!hitFlash) {
    // Vertical quilted gambeson stitching lines
    ctx.strokeStyle = 'rgba(23, 25, 32, 0.42)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-2.0, -29.8);
    ctx.lineTo(-1.8, -20.2);
    ctx.moveTo(0, -29.8);
    ctx.lineTo(0, -20.2);
    ctx.moveTo(2.0, -29.8);
    ctx.lineTo(1.8, -20.2);
    ctx.stroke();

    // Engraved leather belt, pouch & stitched quiver baldric
    drawStitchedStrap(ctx, -4.4, -29.8, 4.1, -19.6, 1.35, RTS_MATERIALS.leatherDark, RTS_MATERIALS.leatherLight, '#d6cbb8', trim, false);
    drawEngravedBelt(ctx, -4.8, -19.5, 9.6, 2.0, RTS_MATERIALS.leatherDark, trim, hitFlash, 'right');
    if (lvl >= 3) {
      drawRivetRow(ctx, -2.6, -26.5, 2.6, -26.5, 2, 0.55, trim, '#ffffff', false);
      drawRivetRow(ctx, -2.3, -23.4, 2.3, -23.4, 2, 0.55, trim, '#ffffff', false);
    }
  }

  if (lvl >= 2) {
    drawRealisticPauldron(
      ctx,
      -4.6,
      -29.8,
      3.5,
      2.4,
      lvl >= 4 ? 2 : 1,
      lvl >= 3 ? steel : leather,
      RTS_MATERIALS.steelLight,
      steelDark,
      lvl >= 4 ? trim : undefined,
      hitFlash
    );
  }

  // Head + Open Steel Kettle Hat (unmistakably distinct from Archer's soft cloth hood!)
  drawRealisticHead(
    ctx,
    0.4,
    -33.6,
    2.85,
    3.4,
    RTS_MATERIALS.skin,
    RTS_MATERIALS.skinShadow,
    lvl >= 3 ? RTS_MATERIALS.mail : coatDark,
    hitFlash
  );
  drawRealisticHelmet(
    ctx,
    0.3,
    -34.4,
    'kettle',
    0.96,
    steel,
    RTS_MATERIALS.steelLight,
    steelDark,
    trim,
    lvl >= 3,
    hitFlash
  );

  // Bold cap feather on master marksman (Lv.4+)
  if (lvl >= 4) {
    ctx.fillStyle = hf(lvl >= 5 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.linenLight);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-3.2, -39.2);
    ctx.lineTo(-10.2, -43.8);
    ctx.lineTo(-4.4, -37.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tall English Yew Warbow (37px tall! spanning y = -39.2 down to y = -2.0 — 2x Archer's bow)
  let drawAmount = 0;
  if (unit.animState === 'windup') {
    drawAmount = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
  } else if (unit.animState === 'attack') {
    const t = Math.max(
      0,
      (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)
    );
    drawAmount = Math.max(0, 1 - t * 4.5);
  }
  const bowX = 9.0;
  const bowTopY = -39.2;
  const bowBotY = -2.0;
  const bowMidY = -21.5;
  const bowFlex = drawAmount * 2.1;
  const stringPullX = bowX - 1.4 - drawAmount * 7.4;

  // Extended bow arm with tall riveted leather shooting bracer (hand aligned directly on stave grip)
  drawRealisticArm(
    ctx,
    1.8,
    -28.5,
    5.4,
    -25.0,
    bowX + 3.3 - bowFlex * 0.5,
    bowMidY,
    coatDark,
    leather,
    RTS_MATERIALS.leatherLight,
    2.6,
    hitFlash
  );

  // Massive English longbow stave
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY);
  ctx.quadraticCurveTo(bowX + 6.8, bowMidY, bowX - bowFlex, bowBotY);
  ctx.stroke();

  ctx.strokeStyle = hf(lvl >= 5 ? '#875c2d' : RTS_MATERIALS.woodMid);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY);
  ctx.quadraticCurveTo(bowX + 6.8, bowMidY, bowX - bowFlex, bowBotY);
  ctx.stroke();

  // Horn bow nocks & corded leather shooting grip wrap
  if (!hitFlash) {
    drawWrappedGrip(ctx, bowX + 3.3 - bowFlex * 0.5, bowMidY - 3.6, bowX + 3.3 - bowFlex * 0.5, bowMidY + 3.6, 2.5, RTS_MATERIALS.leatherDark, '#b0845e', trim, false);
    ctx.fillStyle = RTS_MATERIALS.linenLight;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(bowX - bowFlex, bowTopY, 1.45, 0, Math.PI * 2);
    ctx.arc(bowX - bowFlex, bowBotY, 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Bowstring
  ctx.strokeStyle = hf('#e2dcd0');
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex, bowTopY + 0.5);
  ctx.lineTo(stringPullX, bowMidY);
  ctx.lineTo(bowX - bowFlex, bowBotY - 0.5);
  ctx.stroke();

  // Drawing arm pulling bowstring right to cheek/jaw level + archer glove
  drawRealisticArm(
    ctx,
    -1.0,
    -28.0,
    0.5,
    -24.2,
    stringPullX,
    bowMidY,
    coat,
    leather,
    RTS_MATERIALS.skin,
    2.5,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, stringPullX, bowMidY, 0, 0.85, leather, RTS_MATERIALS.leatherLight, RTS_MATERIALS.leatherDark, trim, hitFlash);

  // Long heavy steel-bodkin war-arrow during windup with crisp feathered fletching
  if (unit.animState === 'windup') {
    drawMedievalArrow(ctx, stringPullX, bowMidY, 19.0, '#dfd2b6', '#f8fafc', '#dce4ec', 2.2, hitFlash);
  }
}

/* -------------------------------------------------------------------------- */
/* PAGE 2: SPECIALISTS, MAGICAL CASTERS & ALLIED SKELETON WARRIOR             */
/* -------------------------------------------------------------------------- */

function drawPlayerSkeletonWarrior({ ctx, unit, stride, attackProgress, hitFlash }: TroopRenderContext) {
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio);
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const bone = '#e5e0d5';
  const boneHi = '#faf6ee';
  const boneDark = '#8b8378';
  const rustIron = '#525864';
  const rustHi = '#848e9e';
  const rustDark = '#292e36';
  const shroud = '#134e4a';
  const accent = '#2dd4bf';

  // Tattered spectral shoulder cloak
  drawRealisticCloak(
    ctx,
    -3.6,
    -26.8,
    -10.8 - Math.abs(stride) * 2.4,
    -9.2,
    7.8,
    shroud,
    '#042f2e',
    accent,
    hitFlash
  );

  // Skeletal tibia legs & iron-shod boots
  drawRealisticLeg(ctx, -2.1, -15.5, -3.4 - stride * 4.5, 0, boneDark, rustDark, rustDark, 2.5, 2.4, rustIron, hitFlash);
  drawRealisticLeg(ctx, 2.1, -15.5, 3.4 + stride * 4.5, 0, bone, rustIron, rustDark, 2.5, 2.4, rustHi, hitFlash);

  // Ribcage torso with dark spine cavity & leather war-belt
  drawTaperedTorso(ctx, -27.4, -15.6, 4.7, 3.5, '#1f2429', rustDark, '#0f1216', hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = boneHi;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    for (const ry of [-25.0, -22.6, -20.2]) {
      ctx.beginPath();
      ctx.moveTo(-3.4, ry);
      ctx.quadraticCurveTo(0.2, ry + 0.8, 3.6, ry);
      ctx.stroke();
    }
    drawEngravedBelt(ctx, -4.2, -17.6, 8.4, 2.2, RTS_MATERIALS.leatherDark, RTS_MATERIALS.bronzeMid, hitFlash, 'none');
  }

  // Asymmetric rusty iron shoulder guard
  drawRealisticPauldron(ctx, -4.4, -26.8, 3.4, 2.3, 1, rustIron, rustHi, rustDark, '#78716c', hitFlash);

  // Weapon arm + polished notched medieval broadsword with crossguard & pommel
  ctx.save();
  ctx.translate(2.4, -24.5);
  ctx.rotate(swing);
  drawRealisticArm(ctx, 0, 0, 3.0, 2.4, 6.8, 1.0, boneDark, bone, boneHi, 2.0, hitFlash);

  ctx.save();
  ctx.translate(6.8, 1.0);
  ctx.rotate(0.45);
  drawPolishedBlade(ctx, 1.9, 1.55, 15.0, 3.4, 1.6, '#e2e8f0', '#8fa0b2', rustDark, hitFlash);
  drawWeaponHilt(ctx, 7.8, 1.8, 3.4, rustIron, RTS_MATERIALS.leatherDark, rustHi, hitFlash, true);
  ctx.restore();
  ctx.restore();

  // Sculpted Chibi Skull with jawline/teeth, glowing teal soul eyes & rusted iron nasal helm
  ctx.fillStyle = hf(bone);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0.4, -31.8, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cheek & toothed mandible jaw
  ctx.fillStyle = hf(bone);
  ctx.beginPath();
  ctx.roundRect(-2.6, -28.4, 6.4, 3.0, 1.1);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Highlight crown dome
    ctx.strokeStyle = boneHi;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(-0.4, -32.4, 3.8, Math.PI * 1.08, Math.PI * 1.65);
    ctx.stroke();
    // Teeth marks
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 0.7;
    for (const tx of [-0.6, 0.8, 2.2]) {
      ctx.beginPath();
      ctx.moveTo(tx, -27.8);
      ctx.lineTo(tx, -25.8);
      ctx.stroke();
    }
    // Recessed dark eye sockets + bright teal soul-fire pupils
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-0.6, -31.4, 1.45, 1.6, 0, 0, Math.PI * 2);
    ctx.ellipse(3.1, -31.4, 1.5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-0.3, -31.4, 0.72, 0, Math.PI * 2);
    ctx.arc(3.3, -31.4, 0.76, 0, Math.PI * 2);
    ctx.fill();
    // Nasal bone notch
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(1.1, -30.1);
    ctx.lineTo(0.4, -28.8);
    ctx.lineTo(1.8, -28.8);
    ctx.closePath();
    ctx.fill();
  }

  // Rusted iron skullcap dome + riveted brow & nasal bar perched on chibi skull
  ctx.fillStyle = hf(rustIron);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.arc(0.4, -32.8, 5.8, Math.PI * 0.96, Math.PI * 2.04);
  ctx.lineTo(6.2, -33.2);
  ctx.lineTo(-5.4, -33.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hf(rustHi);
  ctx.fillRect(0.6, -34.2, 1.4, 2.2);

  // Rusted iron spiked round buckler on lead forearm
  drawRealisticShield(
    ctx,
    5.8,
    -21.8,
    'round',
    9.8,
    9.8,
    rustDark,
    '#1c1f26',
    rustHi,
    accent,
    hitFlash
  );
}

function drawBerserker({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const isRaging = unit.bloodrageTimer > 0;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'medium');
  // 0: aggressive dual horizontal cleave, 1: overhead double-axe smash, 2: powerful diagonal dual cross-slash
  // Both axes stay cleanly visible in front of the torso & clear of the face across every phase!
  const isAttackActive = unit.animState === 'windup' || unit.animState === 'attack';
  // Identical resting angles across all 3 variants so switching variations never pops at idle/recovery
  const offAxeRot =
    attackVariant === 1
      ? -0.22 - vm.coil * 1.12 + vm.snap * 1.48 - 0.12 * vm.env
      : attackVariant === 2
        ? -0.22 - vm.coil * 0.68 + vm.snap * 1.42 + 0.12 * vm.env
        : -0.22 - vm.coil * 0.78 + vm.snap * 1.32 - 0.06 * vm.env;
  const mainAxeRot =
    attackVariant === 1
      ? 0.04 - vm.coil * 1.24 + vm.snap * 1.54 - 0.14 * vm.env
      : attackVariant === 2
        ? 0.04 + vm.coil * 0.76 - vm.snap * 1.22 + 0.14 * vm.env
        : 0.04 - vm.coil * 0.86 + vm.snap * 1.26 - 0.06 * vm.env;
  // Smooth continuous return on v0 without lingering swing snap
  void swing;
  // Tight, anchored shoulder surge (never detaches arm from torso!)
  const offShoulderX = isAttackActive
    ? attackVariant === 0
      ? -vm.coil * 0.8 + vm.snap * 2.0
      : attackVariant === 2
        ? -vm.coil * 1.0 + vm.snap * 1.6
        : -vm.coil * 0.6 + vm.snap * 1.2
    : 0;
  const mainShoulderX = isAttackActive
    ? attackVariant === 0
      ? -vm.coil * 0.9 + vm.snap * 1.9
      : attackVariant === 2
        ? -vm.coil * 0.8 + vm.snap * 1.6
        : -vm.coil * 0.5 + vm.snap * 1.0
    : 0;
  const offAxeY = attackVariant === 1 ? -vm.coil * 2.6 + vm.snap * 2.0 : attackVariant === 2 ? vm.coil * 0.8 - vm.snap * 1.0 : 0;
  const mainAxeY = attackVariant === 1 ? -vm.coil * 2.8 + vm.snap * 2.2 : attackVariant === 2 ? -vm.coil * 0.8 + vm.snap * 1.0 : 0;
  const hopY = attackVariant === 1 ? -vm.coil * 2.2 : 0;
  const lean =
    unit.animState === 'windup'
      ? 0.03 + (attackVariant === 1 ? -0.15 : -0.09) * vm.coil
      : unit.animState === 'attack'
        ? 0.03 +
          (attackVariant === 1
            ? -0.15 * vm.coil + 0.14 * vm.snap
            : attackVariant === 2
              ? -0.09 * vm.coil + 0.09 * vm.snap
              : -0.09 * vm.coil + 0.07 * vm.snap)
        : 0.03;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const steel = isRaging ? '#cbd5e1' : '#8a99ad';
  const steelHi = isRaging ? '#fee2e2' : '#e2ecfa';
  const steelDark = '#3a4659';
  const ironDark = '#222834';
  const fur = '#593b28';
  const furHi = '#8c6244';
  const furDark = '#2e1c11';
  const leather = isRaging ? '#6b1c1c' : '#633722';
  const leatherHi = isRaging ? '#992d2d' : '#8f573a';
  const leatherDark = '#361c10';
  const trim = isRaging ? '#f87171' : lvl >= 4 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.bronzeMid;

  // Detailed bearded battle-axe drawer anchored at the palm grip (0, 0) pointing up-right
  const drawBattleAxe = (scale: number, enraged: boolean) => {
    ctx.save();
    ctx.scale(scale, scale);

    // Reinforced oak shaft with iron back-butt pommel
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.2, 8.6);
    ctx.lineTo(0.2, -16.2);
    ctx.stroke();

    ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
    ctx.lineWidth = 2.9;
    ctx.stroke();

    if (!hitFlash) {
      // Sunlit wood grain edge
      ctx.strokeStyle = RTS_MATERIALS.woodLight;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-2.6, 7.6);
      ctx.lineTo(-0.3, -15.2);
      ctx.stroke();

      // Leather cord-wrapped grip centered straight through the fist (0,0)
      drawWrappedGrip(ctx, -1.0, -3.4, -0.4, 4.0, 3.2, leatherDark, leatherHi, trim, hitFlash);

      // Lower bronze pommel cap & upper socket reinforcement ring
      ctx.fillStyle = trim;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(-2.2, 8.8, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(-2.6, 8.3, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy iron socket collar gripping the axe head
    ctx.fillStyle = hf(steelDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(-2.2, -16.8, 4.6, 6.8, 0.8);
    ctx.fill();
    ctx.stroke();

    // Top iron spike cap
    ctx.fillStyle = hf(steel);
    ctx.beginPath();
    ctx.moveTo(-1.3, -16.6);
    ctx.lineTo(0.2, -21.2);
    ctx.lineTo(1.7, -16.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rear balancing poll lug / spike
    ctx.fillStyle = hf(steelDark);
    ctx.beginPath();
    ctx.moveTo(-2.0, -15.6);
    ctx.lineTo(-5.2, -14.2);
    ctx.lineTo(-5.2, -12.0);
    ctx.lineTo(-2.0, -10.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Large sweeping bearded fantasy axe blade
    ctx.fillStyle = hf(enraged ? '#fca5a5' : steel);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.08;
    ctx.beginPath();
    ctx.moveTo(1.9, -15.8);
    ctx.quadraticCurveTo(6.2, -17.6, 10.6, -21.2);
    ctx.quadraticCurveTo(14.8, -13.0, 11.4, -3.4);
    ctx.quadraticCurveTo(7.4, -6.4, 5.8, -9.2);
    ctx.lineTo(1.9, -10.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Dark forged steel inner fuller recess
      ctx.fillStyle = enraged ? '#991b1b' : steelDark;
      ctx.beginPath();
      ctx.moveTo(2.4, -14.9);
      ctx.quadraticCurveTo(5.8, -16.0, 8.2, -17.8);
      ctx.quadraticCurveTo(9.8, -13.0, 8.0, -8.2);
      ctx.lineTo(2.4, -11.1);
      ctx.closePath();
      ctx.fill();

      // Broad razor-honed bright cutting bevel along the curved edge
      ctx.fillStyle = enraged ? '#fef08a' : steelHi;
      ctx.beginPath();
      ctx.moveTo(8.5, -19.2);
      ctx.lineTo(10.5, -20.8);
      ctx.quadraticCurveTo(14.3, -13.0, 11.1, -3.9);
      ctx.lineTo(9.0, -5.8);
      ctx.quadraticCurveTo(11.6, -12.6, 8.5, -19.2);
      ctx.closePath();
      ctx.fill();

      // Razor edge glint line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(10.4, -20.1);
      ctx.quadraticCurveTo(13.8, -12.8, 10.9, -4.6);
      ctx.stroke();

      // Battle-wear notches along cutting edge & bronze socket rivets
      ctx.strokeStyle = steelDark;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(12.2, -14.8);
      ctx.lineTo(11.1, -14.2);
      ctx.moveTo(11.8, -8.8);
      ctx.lineTo(10.8, -9.2);
      ctx.stroke();
      drawRivetRow(ctx, -0.4, -15.2, -0.4, -11.4, 3, 0.56, trim, '#fef3c7', hitFlash);
      // Crossed iron binding strap
      ctx.strokeStyle = steelHi;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-2.1, -13.2);
      ctx.lineTo(2.2, -13.2);
      ctx.stroke();
    }

    ctx.restore();
  };

  ctx.save();
  if (hopY !== 0) ctx.translate(0, hopY);
  ctx.rotate(lean);

  // Flowing dark warrior fur-hemmed battle cloak (Lv3+ or fierce back pelt at Lv1+)
  if (lvl >= 3) {
    drawRealisticCloak(
      ctx,
      -5.4,
      -30.8,
      -12.5 - Math.abs(stride) * 2.4,
      -9.5,
      10.2,
      isRaging ? '#7f1d1d' : '#42251d',
      '#1a100e',
      trim,
      hitFlash
    );
  } else {
    drawRealisticCloak(
      ctx,
      -5.0,
      -30.2,
      -10.2 - Math.abs(stride) * 1.8,
      -16.5,
      7.4,
      fur,
      furDark,
      undefined,
      hitFlash
    );
  }

  // Thick, muscular armored legs with iron shin guards & heavy fur-cuffed boots
  drawRealisticLeg(
    ctx,
    -3.3,
    -17.6,
    -4.6 - stride * 5.0,
    0,
    '#3d271e',
    steelDark,
    leatherDark,
    4.5,
    3.7,
    steel,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    3.3,
    -17.6,
    4.6 + stride * 5.0,
    0,
    '#523529',
    steel,
    leatherDark,
    4.5,
    3.7,
    steelHi,
    hitFlash
  );

  // Layered studded battle-kilt / waist fauld strips over thighs
  ctx.fillStyle = hf(leatherDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6.2, -18.5);
  ctx.lineTo(6.2, -18.5);
  ctx.lineTo(7.0, -13.0);
  ctx.lineTo(3.2, -14.2);
  ctx.lineTo(0.2, -12.6);
  ctx.lineTo(-3.4, -14.0);
  ctx.lineTo(-7.0, -12.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawClothFolds(ctx, -5.8, 5.8, -18.0, -13.4, 3, 'rgba(143, 87, 58, 0.48)', 'rgba(20, 12, 8, 0.55)', hitFlash);
    // Fur rim tufts peeking under kilt
    ctx.fillStyle = furHi;
    ctx.fillRect(-5.6, -15.2, 2.2, 1.4);
    ctx.fillRect(3.4, -15.2, 2.2, 1.4);
    drawRivetRow(ctx, -4.8, -16.8, 4.8, -16.8, 5, 0.55, trim, '#fef3c7', hitFlash);
  }

  // Broad, thick muscular torso with layered iron pectoral guard & barbarian leather harness
  drawTaperedTorso(
    ctx,
    -32.4,
    -17.2,
    7.6,
    5.6,
    isRaging ? '#7a2520' : '#b88360',
    isRaging ? '#b5453c' : '#dda782',
    isRaging ? '#471512' : '#7a5138',
    hitFlash
  );
  if (!hitFlash) {
    // Sculpted chest muscle shadows & battle scar across torso
    ctx.strokeStyle = 'rgba(72, 34, 20, 0.55)';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-4.8, -26.2);
    ctx.quadraticCurveTo(-2.2, -24.8, 0.2, -26.0);
    ctx.quadraticCurveTo(2.8, -24.8, 5.2, -26.2);
    ctx.moveTo(0.2, -26.0);
    ctx.lineTo(0.2, -20.2);
    ctx.stroke();
    // Diagonal chest battle scar
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-3.4, -29.2);
    ctx.lineTo(2.4, -24.4);
    ctx.stroke();

    // Heavy iron abdominal brigandine plate strapped at midsection
    drawFacetedRect(ctx, -5.8, -23.6, 11.6, 5.4, steelDark, steelHi, ironDark, RTS_INK, 1.2);
    drawRivetedPlateOverlay(ctx, 0, -23.2, -19.2, 4.9, 4.4, steelDark, steelHi, ironDark, trim, 4, hitFlash);
    drawRivetRow(ctx, -4.4, -19.6, 4.4, -19.6, 4, 0.48, trim, '#fef3c7', hitFlash);

    // Thick barbarian stitched leather cross-baldrics over bare muscular chest
    drawStitchedStrap(ctx, -6.2, -30.8, 5.6, -18.8, 2.3, leather, leatherHi, '#e7d5b8', trim, hitFlash);
    drawStitchedStrap(ctx, 6.2, -30.8, -5.6, -18.8, 2.3, leather, leatherHi, '#e7d5b8', undefined, hitFlash);
    // Bronze skull-rivet chest medallion boss
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, -25.0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(-0.6, -25.5, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  drawEngravedBelt(ctx, -6.4, -19.8, 12.8, 2.6, leatherDark, trim, hitFlash, 'left');

  // Thick shaggy fur mantle hugging upper back/shoulders
  ctx.fillStyle = hf(fur);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-9.4, -29.0);
  ctx.quadraticCurveTo(-5.5, -34.2, 0.2, -33.2);
  ctx.quadraticCurveTo(6.0, -34.2, 9.2, -28.8);
  ctx.lineTo(6.6, -26.4);
  ctx.lineTo(3.2, -28.2);
  ctx.lineTo(0, -26.8);
  ctx.lineTo(-3.4, -28.2);
  ctx.lineTo(-6.8, -26.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = furHi;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-7.2, -30.5);
    ctx.quadraticCurveTo(-3.0, -32.6, 0.2, -31.4);
    ctx.quadraticCurveTo(3.4, -32.6, 7.2, -30.2);
    ctx.stroke();
  }

  // Heavy asymmetric spiked iron pauldrons
  drawRealisticPauldron(ctx, -7.8, -30.6, 4.4, 3.0, 2, steelDark, steelHi, ironDark, trim, hitFlash);
  drawRealisticPauldron(ctx, 7.6, -30.6, 3.9, 2.8, 2, steel, steelHi, steelDark, trim, hitFlash);
  if (!hitFlash) {
    drawRivetRow(ctx, -10.0, -30.1, -5.6, -30.1, 3, 0.48, trim, '#fef3c7', hitFlash);
    drawRivetRow(ctx, 5.7, -30.1, 9.6, -30.1, 3, 0.48, trim, '#fef3c7', hitFlash);
    ctx.fillStyle = steelHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-8.8, -32.5);
    ctx.lineTo(-11.6, -36.8);
    ctx.lineTo(-6.8, -33.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = steelHi;
    ctx.beginPath();
    ctx.moveTo(8.5, -32.4);
    ctx.lineTo(10.8, -35.8);
    ctx.lineTo(6.8, -33.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Off-hand arm & battle-axe anchored to left shoulder clearing the face/beard in idle & sweeping forward in attacks
  const offElbowX = -3.8 - vm.coil * 1.4 + vm.snap * 8.4;
  const offElbowY = 2.6 - vm.coil * 1.6 + vm.snap * 0.6;
  const offHandX = -7.8 - vm.coil * 1.8 + vm.snap * (attackVariant === 1 ? 15.8 : 17.2);
  const offHandY = 1.4 - vm.coil * 3.0 + vm.snap * (attackVariant === 1 ? -0.8 : 1.2);
  const offWristRot =
    attackVariant === 1
      ? -0.08 + vm.snap * 0.42 - vm.coil * 0.14
      : attackVariant === 2
        ? -0.10 + vm.snap * 0.48 - vm.coil * 0.18
        : -0.10 + vm.snap * 0.36 - vm.coil * 0.12;

  // Fierce scarred chibi head + rugged braided beard + horned iron Viking helm
  drawRealisticHead(ctx, 0.5, -35.2, 3.2, 3.6, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, '#2c1d18', hitFlash);
  if (!hitFlash) {
    // Fierce vertical cheek battle scar
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(2.4, -36.2);
    ctx.lineTo(1.8, -32.8);
    ctx.stroke();
    // Thick braided warrior beard with bronze clasp rings
    ctx.fillStyle = '#7c3a14';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.0, -32.0);
    ctx.lineTo(-1.0, -26.4);
    ctx.lineTo(1.8, -25.2);
    ctx.lineTo(4.2, -26.8);
    ctx.lineTo(5.2, -31.8);
    ctx.lineTo(2.4, -30.6);
    ctx.lineTo(0.2, -30.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Braided highlight lines & bronze beard ring
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0.2, -30.4);
    ctx.lineTo(0.6, -26.2);
    ctx.moveTo(2.6, -30.4);
    ctx.lineTo(2.8, -26.4);
    ctx.stroke();
    ctx.fillStyle = trim;
    ctx.fillRect(0.5, -28.0, 2.4, 1.4);
    // Glowing fierce rage eyes when Bloodrage is active
    if (isRaging) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0.9, -35.8, 1.4, 1.1);
      ctx.fillRect(3.4, -35.8, 1.4, 1.1);
    }
  }
  drawRealisticHelmet(
    ctx,
    0.4,
    -36.2,
    'nasal',
    0.96,
    steelDark,
    steelHi,
    ironDark,
    trim,
    lvl >= 2,
    hitFlash
  );
  // Heavy curved ivory horns with iron socket ferrules
  for (const side of [-1, 1]) {
    ctx.fillStyle = hf(steelDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0.4 + side * 4.4, -39.2, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hf(RTS_MATERIALS.linenLight);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(0.4 + side * 4.1, -38.4);
    ctx.quadraticCurveTo(0.4 + side * 10.6, -42.2, 0.4 + side * 9.0, -47.2);
    ctx.quadraticCurveTo(0.4 + side * 6.8, -42.8, 0.4 + side * 3.0, -40.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.moveTo(0.4 + side * 8.1, -44.6);
      ctx.quadraticCurveTo(0.4 + side * 9.6, -45.8, 0.4 + side * 9.0, -47.2);
      ctx.quadraticCurveTo(0.4 + side * 7.8, -45.8, 0.4 + side * 7.5, -44.2);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Off-hand battle-axe drawn cleanly in front of torso/pauldron & clear of the face so BOTH axes always read clearly
  ctx.save();
  ctx.translate(-5.2 + offShoulderX, -26.8 + offAxeY);
  ctx.rotate(offAxeRot);
  drawRealisticArm(ctx, 0, 0, offElbowX, offElbowY, offHandX, offHandY, '#9f6d4c', steelDark, leatherDark, 3.3, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(offElbowX + (offHandX - offElbowX) * 0.68, offElbowY + (offHandY - offElbowY) * 0.68, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  drawArticulatedGauntlet(ctx, offHandX, offHandY, Math.atan2(offHandY - offElbowY, offHandX - offElbowX), 1.0, steelDark, steelHi, ironDark, trim, hitFlash);
  ctx.save();
  ctx.translate(offHandX, offHandY);
  ctx.rotate(offWristRot);
  drawBattleAxe(0.94, isRaging);
  ctx.restore();
  ctx.restore();

  // Main-hand heavy bearded battleaxe + muscular iron-bracer arm (anchored tightly to shoulder)
  const mainElbowX = 4.2 + vm.snap * 1.4 - vm.coil * 0.8;
  const mainElbowY = 2.8 - vm.coil * 1.6 + vm.snap * 0.6;
  const mainHandX = 9.0 + vm.snap * 2.2 - vm.coil * 1.0;
  const mainHandY = 0.8 - vm.coil * 2.2 + vm.snap * 2.4;
  const mainWristRot =
    attackVariant === 1
      ? 0.36 + vm.snap * 0.32 - vm.coil * 0.16
      : attackVariant === 2
        ? 0.56 - vm.snap * 0.38 + vm.coil * 0.20
        : 0.44 + vm.snap * 0.22 - vm.coil * 0.14;
  ctx.save();
  ctx.translate(4.8 + mainShoulderX, -26.8 + mainAxeY);
  ctx.rotate(mainAxeRot);
  drawRealisticArm(ctx, 0, 0, mainElbowX, mainElbowY, mainHandX, mainHandY, '#b88360', steel, leatherDark, 3.5, hitFlash);
  if (!hitFlash) {
    // Studded iron forearm cuff band
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(mainElbowX + (mainHandX - mainElbowX) * 0.68, mainElbowY + (mainHandY - mainElbowY) * 0.68, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  drawArticulatedGauntlet(ctx, mainHandX, mainHandY, Math.atan2(mainHandY - mainElbowY, mainHandX - mainElbowX), 1.05, steel, steelHi, steelDark, trim, hitFlash);
  ctx.save();
  ctx.translate(mainHandX, mainHandY);
  ctx.rotate(mainWristRot);
  drawBattleAxe(1.04, isRaging);
  ctx.restore();
  ctx.restore();

  // Subtle paired dual-axe wind streak during active attack snap
  if (!hitFlash && unit.animState === 'attack' && vm.snap > 0.32) {
    const a = Math.min(0.62, (vm.snap - 0.32) * 1.05);
    ctx.save();
    ctx.strokeStyle = isRaging ? `rgba(252, 165, 165, ${a.toFixed(2)})` : `rgba(226, 236, 250, ${a.toFixed(2)})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.arc(10, -29, 17, -0.95, 0.28);
    ctx.stroke();
    ctx.strokeStyle = isRaging ? `rgba(254, 240, 138, ${(a * 0.85).toFixed(2)})` : `rgba(248, 250, 252, ${(a * 0.85).toFixed(2)})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(11, -24, 15.5, -0.45, 0.78);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawBladeDancer({ ctx, unit, stride, attackProgress, time, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'light');
  const isWhirling = unit.abilityAnimKind === 'whirling_blades' && unit.abilityAnimTimer > 0;
  const whirlProg = isWhirling
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const isEvading = unit.evadeFlashTimer > 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'light');
  // 0: quick left-hand (off-hand) slash, 1: quick right-hand (lead-hand) slash, 2: alternating dual-scimitar cross-combo
  const lean = isWhirling
    ? Math.sin(whirlProg * Math.PI * 2) * 0.22
    : isEvading
      ? -0.22
      : unit.animState === 'windup'
        ? 0.06 + (attackVariant === 2 ? -0.2 : attackVariant === 0 ? -0.02 : -0.14) * vm.coil
        : unit.animState === 'attack'
          ? 0.06 +
            (attackVariant === 2
              ? -0.2 * vm.coil + 0.16 * vm.snap
              : attackVariant === 0
                ? -0.02 * vm.coil + 0.04 * vm.snap
                : -0.14 * vm.coil + 0.1 * vm.snap)
          : 0.06;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const silk = '#06b6d4';
  const silkHi = '#67e8f9';
  const silkDark = '#0e7490';
  const navy = '#15304b';
  const leather = '#5e3a24';
  const leatherDark = '#361f12';
  const gold = lvl >= 4 ? '#fde047' : '#eab308';
  const goldDark = '#a16207';

  ctx.save();
  if (isWhirling) {
    ctx.translate(0, -24);
    ctx.scale(Math.cos(whirlProg * Math.PI * 4) >= 0 ? 1 : -1, 1);
    ctx.translate(0, 24);
  } else if (isEvading) {
    ctx.translate(-3.5, -2.5);
  }
  ctx.rotate(lean);

  // Twin flowing desert-tempest silk sash ribbons trailing behind
  const flutter = Math.sin(time * 9 + unit.uid) * 2.2;
  ctx.fillStyle = hf(silkDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-2.8, -24.5);
  ctx.quadraticCurveTo(-11.8 - Math.abs(stride) * 2.1, -28 + flutter * 0.7, -18.2, -21.0 + flutter * 0.8);
  ctx.lineTo(-16.0, -18.6 + flutter * 0.8);
  ctx.quadraticCurveTo(-10.0, -24.5, -2.0, -22.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = hf(silk);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-3.2, -26.5);
  ctx.quadraticCurveTo(-12.5 - Math.abs(stride) * 2.4, -22 + flutter, -19.5, -13.5 + flutter);
  ctx.lineTo(-16.2, -10.8 + flutter);
  ctx.quadraticCurveTo(-10.0, -18, -2.2, -23.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-3.8, -25.4);
    ctx.quadraticCurveTo(-11.8 - Math.abs(stride) * 2.0, -21.2 + flutter, -18.1, -12.6 + flutter);
    ctx.stroke();
  }

  // Flowing layered duelist sash skirt with cloth folds
  drawRealisticCloak(ctx, -3.8, -24.5, -11.2 - Math.abs(stride) * 2.8, -10.2, 9.6, silkDark, '#083344', gold, hitFlash);
  drawClothFolds(ctx, -9.2, -3.2, -22.2, -11.4, 3, 'rgba(103, 232, 249, 0.35)', 'rgba(8, 51, 68, 0.55)', hitFlash);

  // Agile layered leather duelist boots with shin wraps & gold cuffs
  drawRealisticLeg(ctx, -2.2, -17.0, -4.0 - stride * 5.6, 0, navy, leatherDark, '#141a24', 3.1, 2.6, gold, hitFlash);
  drawRealisticLeg(ctx, 2.2, -17.0, 4.0 + stride * 5.6, 0, silkDark, leather, '#1c2432', 3.1, 2.6, gold, hitFlash);

  // Side armored leather hip-tasset panels (agile layered look)
  ctx.fillStyle = hf(leatherDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-4.8, -18.5);
  ctx.lineTo(4.8, -18.5);
  ctx.lineTo(6.2, -12.6);
  ctx.lineTo(1.8, -13.8);
  ctx.lineTo(-1.8, -13.6);
  ctx.lineTo(-6.2, -12.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawClothFolds(ctx, -4.6, 4.6, -18.0, -13.6, 2, 'rgba(140, 90, 60, 0.4)', 'rgba(20, 12, 8, 0.5)', hitFlash);
    drawRivetRow(ctx, -4.0, -17.2, 4.0, -17.2, 4, 0.45, gold, '#fef08a', hitFlash);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-5.5, -13.1);
    ctx.lineTo(-1.8, -14.1);
    ctx.moveTo(1.8, -14.3);
    ctx.lineTo(5.6, -13.2);
    ctx.stroke();
  }

  // Sleek layered cyan silk, navy vest & fitted leather duelist bodice
  drawTaperedTorso(ctx, -29.8, -17.0, 5.2, 3.8, navy, silk, '#0f172a', hitFlash);
  if (!hitFlash) {
    // Fitted leather waist corset overlay with brass rivets & stitched strap
    drawFacetedRect(ctx, -4.3, -24.0, 8.6, 5.5, leather, '#8c5a3c', leatherDark, RTS_INK, 0.9);
    drawRivetedPlateOverlay(ctx, 0, -23.6, -19.8, 3.7, 3.4, leather, '#8c5a3c', leatherDark, gold, 3, hitFlash);
    drawStitchedStrap(ctx, -4.4, -28.6, 0.2, -22.6, 1.35, leather, '#8c5a3c', '#fde68a', undefined, hitFlash);
    drawStitchedStrap(ctx, 4.6, -28.6, 0.2, -22.6, 1.35, leather, '#8c5a3c', '#fde68a', undefined, hitFlash);
    // Glowing azure brooch clasp
    drawFacetedGem(ctx, 0.2, -22.6, 1.35, 1.5, '#38bdf8', '#0284c7', '#e0f2fe', hitFlash);
  }
  drawEngravedBelt(ctx, -4.6, -19.2, 9.2, 2.2, silkDark, gold, hitFlash, 'left');

  // Lightweight sculpted leather-and-gold shoulder epaulettes
  drawRealisticPauldron(ctx, -5.0, -28.4, 2.8, 2.0, 1, silkDark, silkHi, '#083344', gold, hitFlash);
  drawRealisticPauldron(ctx, 5.0, -28.4, 2.8, 2.0, 1, silk, silkHi, silkDark, gold, hitFlash);
  drawRivetRow(ctx, -6.5, -28.1, -3.5, -28.1, 2, 0.42, gold, '#fef08a', hitFlash);
  drawRivetRow(ctx, 3.5, -28.1, 6.5, -28.1, 2, 0.42, gold, '#fef08a', hitFlash);

  // Unmistakable Curved Scimitar (longer, wider crescent blade, engraved fuller, ornate S-guard & hawk pommel)
  const drawScimitar = (hx: number, hy: number, rot: number, bright: string, mid: string, dark: string) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(rot);

    // Cord-wrapped leather grip centered inside hand (0,0) with brass ferrule & curved pommel
    drawWrappedGrip(ctx, -4.8, 0, 0.2, 0, 2.2, leatherDark, gold, goldDark, hitFlash);
    // Curved hawk-head gold pommel with tiny azure gem
    ctx.fillStyle = hf(gold);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4.8, -0.9);
    ctx.quadraticCurveTo(-6.4, -0.7, -6.5, 0.7);
    ctx.quadraticCurveTo(-6.0, 1.9, -4.6, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-5.5, 0.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swept ornate S-curve golden crossguard & slim curved knuckle bow
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.2, -4.3);
    ctx.quadraticCurveTo(1.6, -0.6, 0.7, 3.6);
    ctx.stroke();
    ctx.strokeStyle = hf(gold);
    ctx.lineWidth = 1.85;
    ctx.stroke();
    if (!hitFlash) {
      // Quillon highlight dot
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0.25, -4.1, 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0.5, 3.3);
      ctx.quadraticCurveTo(-2.2, 4.3, -4.9, 1.7);
      ctx.stroke();
    }

    // Longer, wider sweeping curved scimitar steel blade (graceful crescent, NOT a greatsword)
    ctx.fillStyle = hf(mid);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.02;
    ctx.beginPath();
    ctx.moveTo(0.9, -1.4);
    ctx.quadraticCurveTo(9.2, -3.2, 17.4, -12.6);
    ctx.quadraticCurveTo(21.8, -17.8, 23.0, -22.2); // crisp longer curved tip
    ctx.quadraticCurveTo(22.4, -14.2, 17.6, -6.2); // noticeably wider sweeping belly
    ctx.quadraticCurveTo(11.0, 2.2, 1.1, 2.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Dark tempered inner spine along concave back curve
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(1.2, -1.0);
      ctx.quadraticCurveTo(9.2, -2.9, 17.1, -12.1);
      ctx.lineTo(22.0, -19.8);
      ctx.quadraticCurveTo(16.8, -10.8, 9.6, -1.7);
      ctx.lineTo(1.4, 0.4);
      ctx.closePath();
      ctx.fill();

      // Gleaming wider razor outer convex cutting bevel
      ctx.fillStyle = bright;
      ctx.beginPath();
      ctx.moveTo(1.5, 2.1);
      ctx.quadraticCurveTo(10.6, 1.5, 16.8, -6.2);
      ctx.quadraticCurveTo(21.1, -12.9, 22.4, -20.5);
      ctx.quadraticCurveTo(19.4, -11.4, 14.2, -4.4);
      ctx.quadraticCurveTo(8.2, 1.4, 1.5, 2.1);
      ctx.closePath();
      ctx.fill();

      // Engraved curved fuller groove running inside blade body
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.72;
      ctx.beginPath();
      ctx.moveTo(3.4, 0.05);
      ctx.quadraticCurveTo(10.4, -1.4, 16.8, -9.6);
      ctx.stroke();

      // Subtle gilded forte inlay near guard (exotic duelist craftsmanship)
      ctx.strokeStyle = gold;
      ctx.lineWidth = 0.72;
      ctx.beginPath();
      ctx.moveTo(1.8, -0.35);
      ctx.quadraticCurveTo(4.2, -0.5, 6.2, -1.75);
      ctx.moveTo(2.0, 0.95);
      ctx.quadraticCurveTo(3.8, 0.75, 5.2, -0.1);
      ctx.stroke();

      // Crisp specular edge glint tracing the wide curved cutting edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(4.6, 1.6);
      ctx.quadraticCurveTo(14.0, -0.8, 21.6, -17.6);
      ctx.stroke();
    }
    ctx.restore();
  };

  const offScimitarRot = isWhirling
    ? -swing * 1.15 - 0.65
    : attackVariant === 0
      ? -0.25 + swing * 1.48 + 0.15 * vm.env
      : attackVariant === 1
        ? -0.25 - 0.3 * vm.env - vm.coil * 0.35
        : -0.25 - swing * 1.38 + 0.05 * vm.env;
  const offScimitarX = !isWhirling && attackVariant === 0 ? vm.snap * 5.8 : !isWhirling && attackVariant === 2 ? vm.snap * 3.4 : 0;
  const offWristRot = !isWhirling && attackVariant === 0 ? -0.2 + 0.4 * vm.env : -0.2;
  ctx.save();
  ctx.translate(-2.4 + offScimitarX, -26.0);
  ctx.rotate(offScimitarRot);
  drawRealisticArm(ctx, 0, 0, -2.8, 2.8, 3.0, 4.6, navy, leatherDark, RTS_MATERIALS.skin, 2.5, hitFlash);
  drawArticulatedGauntlet(ctx, 3.0, 4.6, Math.atan2(4.6 - 2.8, 3.0 + 2.8), 0.78, silkDark, silkHi, '#083344', gold, hitFlash);
  drawScimitar(3.0, 4.6, offWristRot, '#e0f2fe', '#94a3b8', '#475569');
  ctx.restore();

  // Flowing dark navy duelist ponytail (behind head)
  if (!hitFlash) {
    ctx.fillStyle = '#0f2136';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-3.2, -36.0);
    ctx.quadraticCurveTo(-12.2 - Math.abs(stride) * 2, -39.2 + flutter * 0.5, -13.6, -28.0 + flutter * 0.6);
    ctx.quadraticCurveTo(-8.4, -30.5, -4.0, -31.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.fillRect(-4.6, -35.8, 2.0, 1.5);
  }

  // Expressive chibi head + sweeping hair bangs + golden brow circlet + silk face veil
  drawRealisticHead(ctx, 0.4, -33.2, 2.85, 3.25, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, '#0f2136', hitFlash);
  if (!hitFlash) {
    // Silk turquoise dancer veil over lower cheek/mouth with fold highlight
    ctx.fillStyle = silk;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-2.4, -30.6, 7.6, 3.3, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = silkHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1.4, -29.8);
    ctx.quadraticCurveTo(1.8, -29.0, 4.4, -29.8);
    ctx.stroke();
    // Hair crown + side bangs
    ctx.fillStyle = '#132a45';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0.1, -34.4, 5.5, Math.PI * 0.95, Math.PI * 2.08);
    ctx.lineTo(5.7, -34.2);
    ctx.lineTo(2.4, -35.0);
    ctx.lineTo(-1.2, -33.4);
    ctx.lineTo(-4.8, -32.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle sunlit hair sheen arc
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(-0.3, -35.0, 3.9, Math.PI * 1.15, Math.PI * 1.72);
    ctx.stroke();
    // Golden forehead tiara circlet & faceted gem
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-4.2, -35.0);
    ctx.quadraticCurveTo(0.8, -36.5, 5.4, -34.8);
    ctx.stroke();
    drawFacetedGem(ctx, 2.6, -35.6, 1.4, 1.7, '#38bdf8', '#0284c7', '#e0f2fe', hitFlash);
  }

  // Forward crescent scimitar + tempest whirl arc during attack
  const leadScimitarRot = isWhirling
    ? swing * 1.28
    : attackVariant === 0
      ? -0.15 - 0.23 * vm.env - swing * 0.35
      : attackVariant === 1
        ? -0.15 + swing * 1.42 + 0.23 * vm.env
        : -0.15 + swing * 1.38;
  const leadScimitarX = !isWhirling && attackVariant === 1 ? vm.snap * 4.8 : !isWhirling && attackVariant === 2 ? vm.snap * 4.2 : 0;
  ctx.save();
  ctx.translate(2.4 + leadScimitarX, -25.8 + (!isWhirling && attackVariant === 2 ? vm.snap * 1.6 : 0));
  ctx.rotate(leadScimitarRot);
  drawRealisticArm(ctx, 0, 0, 3.4, 2.3, 7.6, 0.9, silkDark, leather, RTS_MATERIALS.skin, 2.6, hitFlash);
  drawArticulatedGauntlet(ctx, 7.6, 0.9, Math.atan2(0.9 - 2.3, 7.6 - 3.4), 0.8, silk, silkHi, silkDark, gold, hitFlash);
  drawScimitar(7.6, 0.9, 0.1, '#f8fafc', '#cbd5e1', '#475569');
  ctx.restore();

  if (isWhirling && !hitFlash) {
    const spinAng = whirlProg * Math.PI * 6;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -23, 22, 8.5, 0.08, spinAng, spinAng + Math.PI * 1.45);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -23, 18, 7, -0.08, spinAng + Math.PI, spinAng + Math.PI * 2.35);
    ctx.stroke();
  } else if (unit.animState === 'attack' && !hitFlash && vm.snap > 0.04) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, vm.snap * 1.15);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    if (attackVariant === 0) {
      // Sweeping left-hand high-to-low crescent
      ctx.ellipse(3.5, -24, 21.5, 9.6, -0.35, -1.1, 0.9);
    } else if (attackVariant === 1) {
      // Sweeping right-hand low-to-high crescent
      ctx.ellipse(4.5, -22, 22.0, 9.6, 0.35, -0.6, 1.45);
    } else {
      // Alternating X-combo twin crescents
      ctx.ellipse(3.5, -24, 22.0, 7.6, -0.45, -1.0, 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.ellipse(4.5, -22, 20.5, 7.4, 0.48, -0.8, 1.15);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawExecutioner({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const isDeathblow = unit.abilityAnimKind === 'deathblow' && unit.abilityAnimTimer > 0;
  const dbProg = isDeathblow
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  // 0: heavy overhead guillotine chop, 1: diagonal execution slash, 2: wide horizontal cleave (zero resting snap!)
  const swordAngle = isDeathblow
    ? dbProg < 0.34
      ? -1.45 * (dbProg / 0.34)
      : -1.45 + 2.85 * Math.min(1, (dbProg - 0.34) / 0.28)
    : attackVariant === 0
      ? -0.14 + swing * 1.18 - 0.08 * vm.env
      : attackVariant === 1
        ? -0.14 + swing * 0.94 + 0.28 * vm.env
        : -0.14 - 0.11 * vm.env + swing * 0.68 + vm.snap * 0.35;
  const swordOffsetX = isDeathblow ? 0 : attackVariant === 2 ? vm.snap * 6.0 : attackVariant === 1 ? vm.snap * 3.8 : 0;
  const swordOffsetY = isDeathblow ? 0 : attackVariant === 0 ? -vm.coil * 5.2 + vm.snap * 3.6 : 0;
  const lean = isDeathblow
    ? dbProg < 0.34
      ? -0.22 * (dbProg / 0.34)
      : 0.26 * Math.min(1, (dbProg - 0.34) / 0.28)
    : unit.animState === 'windup'
      ? 0.02 + (attackVariant === 0 ? -0.17 : attackVariant === 2 ? -0.07 : -0.1) * vm.coil
      : unit.animState === 'attack'
        ? 0.02 +
          (attackVariant === 0
            ? -0.17 * vm.coil + 0.16 * vm.snap
            : attackVariant === 2
              ? -0.07 * vm.coil + 0.1 * vm.snap
              : -0.1 * vm.coil + 0.08 * vm.snap)
        : 0.02;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const iron = '#343945';
  const ironHi = '#768296';
  const ironDark = '#171a22';
  const steelBlade = '#475569';
  const steelEdge = isDeathblow ? '#fecaca' : '#dbe7f5';
  const hoodDark = '#1b161d';
  const blood = '#991b1b';
  const trim = lvl >= 4 ? RTS_MATERIALS.bronzeLight : '#f43f5e';

  ctx.save();
  ctx.rotate(lean);

  // Heavy tattered crimson-hemmed executioner back mantle
  drawRealisticCloak(ctx, -5.2, -31.8, -12.6 - Math.abs(stride) * 2.0, -7.8, 11.4, hoodDark, '#09090b', blood, hitFlash);

  // Thick iron-shod greaves, poleyns & heavy dark sabatons
  drawRealisticLeg(ctx, -3.4, -18.5, -4.4 - stride * 4.4, 0, '#18181b', ironDark, '#0f1116', 4.6, 3.9, ironHi, hitFlash);
  drawRealisticLeg(ctx, 3.4, -18.5, 4.4 + stride * 4.4, 0, '#27272a', iron, '#0f1116', 4.6, 3.9, trim, hitFlash);

  // Layered armored hip tassets flanking tattered crimson butcher apron
  drawFacetedRect(ctx, -7.6, -19.2, 4.2, 6.2, hf(ironDark), hf(ironHi), hf('#09090b'), RTS_INK, 0.9);
  drawFacetedRect(ctx, 3.4, -19.2, 4.2, 6.2, hf(ironDark), hf(ironHi), hf('#09090b'), RTS_INK, 0.9);
  drawRivetRow(ctx, -6.7, -18.2, -4.3, -18.2, 2, 0.45, trim, '#fef2f2', hitFlash);
  drawRivetRow(ctx, 4.3, -18.2, 6.7, -18.2, 2, 0.45, trim, '#fef2f2', hitFlash);

  // Substantial dark gunmetal cuirass harness & layered chest plate
  drawTaperedTorso(ctx, -33.2, -18.0, 7.8, 5.9, '#232730', ironHi, '#0d0f14', hitFlash);
  if (!hitFlash) {
    // Tattered crimson butcher apron center drape
    ctx.fillStyle = blood;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.88;
    ctx.beginPath();
    ctx.moveTo(-4.0, -29.8);
    ctx.lineTo(4.0, -29.8);
    ctx.lineTo(5.4, -11.2);
    ctx.lineTo(1.2, -13.4);
    ctx.lineTo(-0.6, -10.8);
    ctx.lineTo(-5.2, -12.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawClothFolds(ctx, -3.4, 3.4, -24.5, -12.8, 3, 'rgba(248, 113, 113, 0.25)', 'rgba(69, 10, 10, 0.52)', hitFlash);

    // Layered horizontal chest armor lame over crimson drape
    drawFacetedRect(ctx, -6.8, -31.8, 13.6, 6.4, iron, ironHi, ironDark, RTS_INK, 1.3);
    drawRivetedPlateOverlay(ctx, 0, -31.2, -26.4, 6.0, 5.6, iron, ironHi, ironDark, trim, 4, hitFlash);
    drawArmorFiligree(ctx, 0, -31.4, 5.6, 5.6, trim, hitFlash);

    // Stitched leather backing under diagonal heavy iron chain baldric
    drawStitchedStrap(ctx, -6.8, -31.6, 6.2, -19.2, 2.5, '#18181b', iron, '#64748b', undefined, hitFlash);
    ctx.strokeStyle = ironHi;
    ctx.lineWidth = 2.0;
    ctx.setLineDash([2.3, 1.7]);
    ctx.beginPath();
    ctx.moveTo(-6.8, -31.6);
    ctx.lineTo(6.2, -19.2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Thick bolted belt with detailed skull buckle
    ctx.fillStyle = RTS_MATERIALS.leatherDark;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.fillRect(-6.4, -20.0, 12.8, 2.8);
    ctx.strokeRect(-6.4, -20.0, 12.8, 2.8);
    ctx.fillStyle = '#e5e7eb';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(0.4, -18.6, 2.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = RTS_INK;
    ctx.fillRect(-0.5, -19.0, 0.65, 0.65);
    ctx.fillRect(0.8, -19.0, 0.65, 0.65);
    ctx.fillRect(0.15, -17.6, 0.5, 0.6);
  }

  // Massive asymmetric spiked multi-lame dark-steel pauldrons
  drawRealisticPauldron(ctx, -7.8, -31.6, 5.2, 3.6, 3, ironDark, ironHi, '#09090b', trim, hitFlash);
  drawRealisticPauldron(ctx, 7.2, -31.4, 4.0, 2.9, 2, iron, ironHi, ironDark, trim, hitFlash);
  drawRivetRow(ctx, -10.2, -31.1, -5.2, -31.1, 3, 0.48, trim, '#fef2f2', hitFlash);
  drawRivetRow(ctx, 5.2, -30.9, 9.2, -30.9, 3, 0.45, trim, '#fef2f2', hitFlash);
  if (!hitFlash) {
    // Twin forged shoulder spikes
    ctx.fillStyle = ironHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-8.8, -33.6);
    ctx.lineTo(-12.2, -39.6);
    ctx.lineTo(-6.6, -34.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6.0, -34.0);
    ctx.lineTo(-7.8, -38.8);
    ctx.lineTo(-4.2, -34.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Menacing Peaked Executioner Hood + Riveted Iron Half-Mask + Glowing Crimson Slits
  drawRealisticHead(ctx, 0.3, -36.4, 3.15, 3.55, '#18181b', '#09090b', hoodDark, hitFlash);
  ctx.fillStyle = hf(hoodDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-6.6, -32.4);
  ctx.quadraticCurveTo(-7.2, -43.2, -1.6, -46.2);
  ctx.lineTo(4.0, -42.0);
  ctx.lineTo(6.0, -34.6);
  ctx.lineTo(4.4, -30.8);
  ctx.lineTo(-5.0, -30.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Sunlit hood crown fold highlight & crimson stitch edge
    ctx.strokeStyle = '#4a414f';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-5.0, -37.6);
    ctx.quadraticCurveTo(-3.5, -43.0, -1.2, -44.8);
    ctx.stroke();
    ctx.strokeStyle = blood;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(4.6, -35.8);
    ctx.lineTo(4.0, -41.2);
    ctx.stroke();

    // Layered riveted iron jaw half-mask with vent slits
    ctx.fillStyle = iron;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-2.6, -34.2, 8.0, 3.8, 1.0);
    ctx.fill();
    ctx.stroke();
    drawRivetRow(ctx, -1.6, -32.6, 4.2, -32.6, 2, 0.48, ironHi, '#ffffff', hitFlash);
    ctx.strokeStyle = ironDark;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0.2, -33.4);
    ctx.lineTo(0.2, -31.1);
    ctx.moveTo(1.6, -33.4);
    ctx.lineTo(1.6, -31.1);
    ctx.moveTo(2.9, -33.4);
    ctx.lineTo(2.9, -31.1);
    ctx.stroke();

    // Fierce glowing crimson eyes beneath shadowed hood brow
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-0.8, -36.8, 2.3, 1.35);
    ctx.fillRect(2.6, -36.8, 2.3, 1.35);
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(0.0, -36.5, 0.95, 0.7);
    ctx.fillRect(3.4, -36.5, 0.95, 0.7);
  }

  // Signature Oversized Fantasy Executioner Sword (wide dark-steel cleaver-greatsword silhouette!)
  ctx.save();
  ctx.translate(2.5 + swordOffsetX, -27.2 + swordOffsetY);
  ctx.rotate(swordAngle);

  // Transform weapon assembly along shaft axis so both gloved hands weld straight onto the long wrapped grip
  ctx.save();
  ctx.translate(6.6, -1.2);
  ctx.rotate(0.76);

  // Heavy iron pommel ring (chain-link motif)
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 12.6, 2.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = hf(ironHi);
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Long thick cord-wrapped two-handed grip
  drawWrappedGrip(ctx, 0, -3.6, 0, 10.2, 3.6, RTS_MATERIALS.leatherDark, '#a8363a', ironHi, hitFlash);

  // Heavy beveled iron cross-collar guard
  ctx.fillStyle = hf(iron);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-6.8, -5.8);
  ctx.lineTo(7.4, -5.8);
  ctx.lineTo(6.2, -2.6);
  ctx.lineTo(-5.8, -2.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = trim;
    ctx.fillRect(-1.4, -5.0, 2.8, 1.8);
    ctx.fillStyle = ironHi;
    ctx.fillRect(-5.6, -5.2, 3.2, 0.9);
    ctx.fillRect(2.8, -5.2, 3.2, 0.9);
  }

  // MASSIVE WIDE ASYMMETRICAL EXECUTIONER BLADE (clipped cleaver-greatsword silhouette!)
  ctx.fillStyle = hf(isDeathblow ? '#991b1b' : steelBlade);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-3.8, -5.6); // thick heavy back spine base
  ctx.lineTo(4.6, -5.6); // wide sweeping cutting edge base
  ctx.lineTo(5.6, -24.5); // broad flaring belly near upper blade
  ctx.lineTo(6.4, -36.8); // dramatic wide carving peak
  ctx.lineTo(-0.4, -44.2); // aggressive angled executioner clipped tip
  ctx.lineTo(-4.6, -34.2); // heavy clipped back shoulder
  ctx.lineTo(-3.8, -26.5); // subtle tactical notch recess on spine
  ctx.lineTo(-4.8, -25.0);
  ctx.lineTo(-4.2, -16.5);
  ctx.lineTo(-3.6, -15.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Deep gunmetal dark-steel tempered flat / spine side
    ctx.fillStyle = isDeathblow ? '#450a0a' : '#1f2633';
    ctx.beginPath();
    ctx.moveTo(-3.4, -6.2);
    ctx.lineTo(0.8, -6.2);
    ctx.lineTo(1.2, -39.0);
    ctx.lineTo(-0.3, -43.0);
    ctx.lineTo(-4.1, -34.0);
    ctx.lineTo(-3.4, -26.5);
    ctx.lineTo(-4.3, -25.0);
    ctx.lineTo(-3.8, -16.6);
    ctx.lineTo(-3.2, -15.2);
    ctx.closePath();
    ctx.fill();

    // Wide gleaming sharpened razor bevel along the entire front sweeping edge
    ctx.fillStyle = steelEdge;
    ctx.beginPath();
    ctx.moveTo(1.0, -6.2);
    ctx.lineTo(4.2, -6.2);
    ctx.lineTo(5.2, -24.5);
    ctx.lineTo(5.9, -36.4);
    ctx.lineTo(-0.2, -43.2);
    ctx.lineTo(1.8, -35.6);
    ctx.lineTo(1.5, -24.2);
    ctx.closePath();
    ctx.fill();

    // Recessed darker fuller groove + tasteful crimson/silver engraved executioner runes
    ctx.strokeStyle = isDeathblow ? '#fb7185' : '#64748b';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-1.2, -8.8);
    ctx.lineTo(-0.8, -32.8);
    ctx.stroke();
    ctx.strokeStyle = isDeathblow ? '#fef08a' : trim;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    // Subtle carved geometric sigil ticks along spine flat
    ctx.moveTo(-2.8, -12.0);
    ctx.lineTo(-0.8, -13.6);
    ctx.moveTo(-2.8, -19.5);
    ctx.lineTo(-0.6, -21.2);
    ctx.moveTo(-2.8, -28.0);
    ctx.lineTo(-0.6, -29.6);
    ctx.stroke();

    // Diagonal metallic sheen bands & razor white edge highlight
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(4.1, -13.0);
    ctx.lineTo(5.1, -24.5);
    ctx.lineTo(5.8, -36.0);
    ctx.lineTo(0.2, -42.4);
    ctx.stroke();
  }

  ctx.restore();

  // Both heavy iron-gauntleted hands firmly gripping the oversized sword handle
  drawRealisticArm(ctx, -3.5, -3.2, -1.0, 2.0, 2.0, 2.2, '#18181b', ironDark, ironDark, 3.2, hitFlash);
  drawArticulatedGauntlet(ctx, 2.0, 2.2, 0.08, 0.94, ironDark, ironHi, '#09090b', trim, hitFlash);
  drawRealisticArm(ctx, 2.6, -2.4, 5.8, 0.4, 8.6, -2.6, '#27272a', ironHi, ironDark, 3.4, hitFlash);
  drawArticulatedGauntlet(ctx, 8.6, -2.6, -0.78, 0.96, iron, ironHi, ironDark, trim, hitFlash);
  ctx.restore();

  if (isDeathblow && dbProg >= 0.3 && !hitFlash) {
    const slashAlpha = Math.max(0, 1 - (dbProg - 0.3) / 0.55);
    ctx.save();
    ctx.globalAlpha *= slashAlpha * 0.9;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5.0 * slashAlpha + 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(4, -22, 39, -1.65, 0.78);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.0 * slashAlpha;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* BESPOKE CASTER CHARACTERS (Zero shared generic base robe model!)           */
/* -------------------------------------------------------------------------- */

function drawIceMage({ ctx, unit, stride, attackProgress, time, hitFlash, visualState }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const castSwing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio) * 0.6;
  const isCasting = unit.animState === 'windup' || unit.animState === 'attack' || visualState === 'special';
  const robe = '#1e4e8c';
  const robeHi = '#60a5fa';
  const robeDark = '#102a52';
  const fur = '#f1f5f9';
  const crystal = '#bae6fd';
  const crystalHi = '#e0f2fe';

  // Flowing frost mantle with jagged icicle tail points
  ctx.fillStyle = hf(robeDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-4.0, -29.0);
  ctx.lineTo(-11.8 - Math.abs(stride) * 2, -13.0);
  ctx.lineTo(-8.2, -9.5);
  ctx.lineTo(-5.8, -14.0);
  ctx.lineTo(0.8, -10.5);
  ctx.lineTo(1.5, -26.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawRealisticLeg(ctx, -1.8, -14.0, -2.6 - stride * 3.6, 0, robeDark, '#cbd5e1', '#1e3a8a', 2.8, 2.4, crystal, hitFlash);
  drawRealisticLeg(ctx, 1.8, -14.0, 2.6 + stride * 3.6, 0, robe, '#f1f5f9', '#1e3a8a', 2.8, 2.4, crystal, hitFlash);

  // Layered asymmetric glacier coat with crystalline diamond hem
  ctx.fillStyle = hf(robe);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-4.8, -22.5);
  ctx.lineTo(4.8, -22.5);
  ctx.lineTo(7.4 + Math.abs(stride) * 1.1, -6.5);
  ctx.lineTo(3.2, -9.2);
  ctx.lineTo(0.2, -5.0);
  ctx.lineTo(-3.4, -8.8);
  ctx.lineTo(-7.2 - Math.abs(stride) * 1.1, -6.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawRobeHemTrim(ctx, -6.8 - Math.abs(stride) * 0.9, 7.0 + Math.abs(stride) * 0.9, -7.2, crystal, robeHi, hitFlash);
  drawClothFolds(ctx, -6.0 - Math.abs(stride) * 0.7, 6.0 + Math.abs(stride) * 0.7, -21.8, -9.2, 4, 'rgba(186, 230, 253, 0.34)', 'rgba(8, 22, 48, 0.42)', hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = robeHi;
    ctx.fillRect(-1.8, -22.0, 3.6, 15.0);
    drawFacetedGem(ctx, 0, -15.5, 2.5, 4.8, crystal, '#0284c7', '#ffffff', hitFlash);
    // Subtle frost chevron embroidery flanking central panel
    drawMiniEmblem(ctx, -4.0, -14.2, 1.35, 'diamond', crystal, undefined, false);
    drawMiniEmblem(ctx, 4.0, -14.2, 1.35, 'diamond', crystal, undefined, false);
  }

  drawTaperedTorso(ctx, -30.5, -20.0, 5.1, 4.1, robe, robeHi, robeDark, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -28.0, -23.0, 4.4, 3.9, robeDark, robeHi, '#0a1b36', crystal, 2, hitFlash);
  drawEngravedBelt(ctx, -4.6, -21.2, 9.2, 1.95, robeDark, crystalHi, hitFlash, 'none');

  // Sculpted scalloped silver-white arctic fur high collar & faceted crystal shoulder shard
  ctx.fillStyle = hf(fur);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-6.8, -29.2);
  ctx.quadraticCurveTo(-5.2, -32.2, -2.6, -30.6);
  ctx.quadraticCurveTo(0, -32.5, 2.6, -30.6);
  ctx.quadraticCurveTo(5.2, -32.2, 6.8, -29.2);
  ctx.quadraticCurveTo(4.2, -26.4, 0, -27.2);
  ctx.quadraticCurveTo(-4.2, -26.4, -6.8, -29.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-4.2, -28.5);
    ctx.quadraticCurveTo(-1.8, -27.8, 0.2, -28.6);
    ctx.moveTo(1.8, -28.6);
    ctx.quadraticCurveTo(3.8, -27.9, 5.0, -28.8);
    ctx.stroke();
  }
  if (lvl >= 2 && !hitFlash) {
    ctx.fillStyle = crystal;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5.8, -29.8);
    ctx.lineTo(-9.2, -35.8);
    ctx.lineTo(-4.0, -32.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Expressive chibi head + icy blue swept hair + faceted Glacial Tiara Crown (no generic hood!)
  drawRealisticHead(ctx, 0.3, -33.6, 2.9, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, robeDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#dbeafe';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0.1, -34.6, 5.4, Math.PI * 0.92, Math.PI * 2.1);
    ctx.lineTo(5.6, -33.8);
    ctx.lineTo(2.2, -35.0);
    ctx.lineTo(-2.0, -32.8);
    ctx.lineTo(-5.2, -30.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Tall crystalline 3-spire ice crown with facet highlights & central jewel
  ctx.fillStyle = hf(crystal);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-4.8, -36.8);
  ctx.lineTo(-5.8, -42.5);
  ctx.lineTo(-2.2, -38.8);
  ctx.lineTo(0.2, -45.2);
  ctx.lineTo(2.6, -38.8);
  ctx.lineTo(6.0, -42.2);
  ctx.lineTo(5.0, -36.8);
  ctx.closePath();
  ctx.fill();
  if (!hitFlash) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-1.0, -38.4);
    ctx.lineTo(0.2, -44.6);
    ctx.lineTo(0.3, -38.4);
    ctx.closePath();
    ctx.fill();
    drawFacetedGem(ctx, 0.2, -38.5, 1.15, 1.4, '#38bdf8', '#0369a1', '#ffffff', false);
  }
  ctx.stroke();

  // Off-hand frost casting arm cradling a floating glacier shard
  drawRealisticArm(ctx, -4.0, -26.8, -6.8, -23.0, -5.6, -19.8, robeDark, fur, RTS_MATERIALS.skin, 2.2, hitFlash);
  if (!hitFlash) {
    const fBob = Math.sin(time * 4.5 + unit.uid) * 0.65;
    drawFacetedGem(ctx, -6.0, -21.8 + fBob, 1.5, 2.2, crystalHi, '#0284c7', '#ffffff', false);
  }

  // Forked Glacier Spire Staff + rotating faceted diamond core
  ctx.save();
  ctx.translate(2.2, -25.4);
  ctx.rotate(castSwing);
  drawRealisticArm(ctx, 0, 0, 3.2, 2.4, 7.2, 0.8, robe, fur, RTS_MATERIALS.skin, 2.3, hitFlash);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(7.4, 10.5);
  ctx.lineTo(9.2, -12.0);
  ctx.stroke();
  ctx.strokeStyle = hf('#cbd5e1');
  ctx.lineWidth = 2.0;
  ctx.stroke();
  drawWrappedGrip(ctx, 7.6, 4.6, 8.1, -1.6, 2.4, robeDark, crystalHi, '#e2e8f0', hitFlash);
  // Forked silver prongs
  ctx.strokeStyle = hf('#38bdf8');
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(9.2, -11.5);
  ctx.quadraticCurveTo(5.2, -14.5, 6.2, -19.2);
  ctx.moveTo(9.2, -11.5);
  ctx.quadraticCurveTo(13.2, -14.5, 12.2, -19.2);
  ctx.stroke();
  const pulse = (isCasting ? 1.25 : 1) + Math.sin(time * 7 + unit.uid) * 0.14;
  const r = 4.6 * pulse;
  drawFacetedGem(ctx, 9.2, -16.8, r * 0.72, r, crystalHi, '#0284c7', '#ffffff', hitFlash);
  if (!hitFlash) {
    // Subtle orbiting frost motes around staff crystal
    const mA = time * 2.4 + unit.uid;
    ctx.fillStyle = crystalHi;
    ctx.beginPath();
    ctx.arc(9.2 + Math.cos(mA) * 5.6, -16.8 + Math.sin(mA) * 2.4, 0.9, 0, Math.PI * 2);
    ctx.arc(9.2 - Math.cos(mA) * 5.4, -16.8 - Math.sin(mA) * 2.2, 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFireSorcerer({ ctx, unit, stride, attackProgress, time, hitFlash, visualState }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const castSwing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio) * 0.62;
  const isCasting = unit.animState === 'windup' || unit.animState === 'attack' || visualState === 'special';
  const coat = '#991b1b';
  const coatHi = '#ef4444';
  const coatDark = '#450a0a';
  const obsidian = '#1f161a';
  const gold = '#fbbf24';
  const flame = '#fb923c';
  const flicker = Math.sin(time * 14 + unit.uid) * 1.4;

  // Billowing flame-hem battle coat tails
  ctx.fillStyle = hf(coatDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-4.0, -29.0);
  ctx.quadraticCurveTo(-11.5 - Math.abs(stride) * 2.2, -20.5, -13.5, -10.0 + flicker * 0.4);
  ctx.lineTo(-8.5, -13.5);
  ctx.lineTo(-5.8, -8.0);
  ctx.lineTo(-0.5, -14.0);
  ctx.lineTo(1.2, -26.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawRealisticLeg(ctx, -1.9, -14.5, -2.8 - stride * 3.8, 0, obsidian, '#3f1d1d', '#18181b', 2.9, 2.5, gold, hitFlash);
  drawRealisticLeg(ctx, 1.9, -14.5, 2.8 + stride * 3.8, 0, coatDark, '#7f1d1d', '#18181b', 2.9, 2.5, gold, hitFlash);

  // Split front crimson-and-obsidian battle-mage skirt (open front stride silhouette!)
  ctx.fillStyle = hf(coat);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-5.0, -21.5);
  ctx.lineTo(-1.0, -21.5);
  ctx.lineTo(-2.4, -7.2);
  ctx.lineTo(-7.2 - Math.abs(stride) * 1.0, -9.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.0, -21.5);
  ctx.lineTo(5.0, -21.5);
  ctx.lineTo(7.4 + Math.abs(stride) * 1.0, -9.2);
  ctx.lineTo(2.4, -7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawRobeHemTrim(ctx, -6.8 - Math.abs(stride) * 0.9, -2.2, -8.4, gold, flame, hitFlash);
  drawRobeHemTrim(ctx, 2.2, 7.0 + Math.abs(stride) * 0.9, -8.4, gold, flame, hitFlash);
  drawClothFolds(ctx, -6.2 - Math.abs(stride) * 0.6, -2.0, -20.8, -9.8, 2, 'rgba(252, 165, 165, 0.25)', 'rgba(69, 10, 10, 0.45)', hitFlash);
  drawClothFolds(ctx, 2.0, 6.4 + Math.abs(stride) * 0.6, -20.8, -9.8, 2, 'rgba(252, 165, 165, 0.25)', 'rgba(69, 10, 10, 0.45)', hitFlash);

  drawTaperedTorso(ctx, -30.5, -19.8, 5.2, 4.1, coat, coatHi, obsidian, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = gold;
    ctx.fillRect(-1.2, -29.2, 2.4, 8.8);
    drawMiniEmblem(ctx, 0, -25.2, 1.5, 'diamond', flame, RTS_INK, false);
  }
  drawEngravedBelt(ctx, -4.8, -21.2, 9.6, 2.0, obsidian, gold, hitFlash, 'none');

  // Towering flared high pyromancer collar with beveled gold trim & inner crimson lining
  ctx.fillStyle = hf(obsidian);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-5.6, -28.0);
  ctx.lineTo(-8.2, -37.2);
  ctx.lineTo(-3.2, -32.2);
  ctx.lineTo(3.2, -32.2);
  ctx.lineTo(7.2, -36.5);
  ctx.lineTo(5.4, -28.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-7.6, -36.2);
    ctx.lineTo(-3.2, -32.0);
    ctx.moveTo(6.6, -35.6);
    ctx.lineTo(3.2, -32.0);
    ctx.stroke();
  }
  if (lvl >= 4) {
    drawRealisticPauldron(ctx, -5.2, -29.2, 3.2, 2.1, 1, obsidian, coatHi, '#0f0a0c', gold, hitFlash);
    drawRealisticPauldron(ctx, 5.2, -29.2, 3.2, 2.1, 1, obsidian, coatHi, '#0f0a0c', gold, hitFlash);
  }

  // Wild ember hair + Horned Phoenix Gold Diadem
  drawRealisticHead(ctx, 0.3, -33.6, 2.9, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, coatDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#c2410c';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-5.4, -33.2);
    ctx.lineTo(-6.2, -39.5);
    ctx.lineTo(-2.8, -37.8);
    ctx.lineTo(-0.4, -42.2 + flicker * 0.5);
    ctx.lineTo(2.4, -38.0);
    ctx.lineTo(5.6, -40.2);
    ctx.lineTo(5.4, -33.8);
    ctx.lineTo(2.0, -35.2);
    ctx.lineTo(-2.4, -33.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sunlit orange hair highlight streaks
    ctx.strokeStyle = flame;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.2, -36.8);
    ctx.lineTo(-0.8, -40.5 + flicker * 0.4);
    ctx.moveTo(1.8, -36.8);
    ctx.lineTo(3.8, -39.0);
    ctx.stroke();
    // Glowing golden diadem
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4.4, -35.4);
    ctx.lineTo(0.4, -37.2);
    ctx.lineTo(4.8, -35.2);
    ctx.stroke();
    if (lvl >= 3) {
      drawFacetedGem(ctx, 0.4, -37.6, 1.7, 2.2, flame, '#b91c1c', '#fef08a', hitFlash);
    }
  }

  // Off-hand flame-channeling arm cradling a flickering ember orb
  drawRealisticArm(ctx, -4.0, -26.8, -6.8, -23.0, -5.6, -19.8, obsidian, coatHi, RTS_MATERIALS.skin, 2.2, hitFlash);
  if (!hitFlash) {
    const oBob = Math.sin(time * 9 + unit.uid) * 0.55;
    drawFacetedGem(ctx, -6.0, -21.8 + oBob, 1.45, 2.0, flame, '#b91c1c', '#fef08a', false);
  }

  // Iron-Caged Brazier Pyromancer Staff with roaring flame plume
  ctx.save();
  ctx.translate(2.2, -25.4);
  ctx.rotate(castSwing);
  drawRealisticArm(ctx, 0, 0, 3.2, 2.4, 7.2, 0.8, obsidian, coatHi, RTS_MATERIALS.skin, 2.3, hitFlash);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(7.4, 10.5);
  ctx.lineTo(9.4, -12.0);
  ctx.stroke();
  ctx.strokeStyle = hf('#78350f');
  ctx.lineWidth = 2.0;
  ctx.stroke();
  drawWrappedGrip(ctx, 7.9, 3.6, 8.5, -2.4, 2.5, obsidian, gold, gold, hitFlash);

  // Ornate brazier cage bowl with vertical iron ribs around flame
  ctx.fillStyle = hf(obsidian);
  ctx.strokeStyle = hf(gold);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(5.2, -13.5);
  ctx.lineTo(13.6, -13.5);
  ctx.lineTo(11.6, -9.8);
  ctx.lineTo(7.2, -9.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Multi-layered roaring fire orb inside brazier
  const fScale = isCasting ? 1.32 : 1.0;
  ctx.fillStyle = hf(flame);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(6.2, -13.2);
  ctx.quadraticCurveTo(5.2, -19.0, 9.4 + flicker * 0.4, -22.2 * fScale + 2.5);
  ctx.quadraticCurveTo(13.6, -19.0, 12.6, -13.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(9.4, -15.6, 2.5 * fScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(9.0, -16.2, 1.05 * fScale, 0, Math.PI * 2);
    ctx.fill();
    // Thin vertical gold/iron brazier cage ribs
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(7.6, -13.5);
    ctx.lineTo(8.2, -10.2);
    ctx.moveTo(11.2, -13.5);
    ctx.lineTo(10.6, -10.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStormcaller({ ctx, unit, stride, attackProgress, time, hitFlash, visualState }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const castSwing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio) * 0.58;
  const isCasting = unit.animState === 'windup' || unit.animState === 'attack' || visualState === 'special';
  const cobalt = '#1d4ed8';
  const cobaltDark = '#172554';
  const cobaltHi = '#3b82f6';
  const stormDark = '#0f172a';
  const silver = '#cbd5e1';
  const silverHi = '#f1f5f9';
  const spark = '#7dd3fc';
  const gold = '#facc15';
  const goldHi = '#fef08a';
  const goldDark = '#a16207';

  // Layered billowing storm-mage mantle trailing behind
  drawRealisticCloak(ctx, -4.4, -29.8, -12.4 - Math.abs(stride) * 2.4, -10.2, 9.4, '#1e3a8a', stormDark, gold, hitFlash);

  // Armored storm battlemage greaves & boots
  drawRealisticLeg(ctx, -2.2, -15.5, -3.2 - stride * 4.0, 0, stormDark, '#475569', '#1e293b', 3.2, 2.7, silver, hitFlash);
  drawRealisticLeg(ctx, 2.2, -15.5, 3.2 + stride * 4.0, 0, cobalt, silver, '#1e293b', 3.2, 2.7, gold, hitFlash);

  // Layered split storm-blue robe skirt with draped folds & refined gold/silver hem trim
  ctx.fillStyle = hf(cobaltDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-5.2, -21.8);
  ctx.lineTo(5.2, -21.8);
  ctx.lineTo(6.9, -8.3);
  ctx.lineTo(0.2, -11.4);
  ctx.lineTo(-6.9, -8.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Outer cobalt robe panels layered over dark under-robe
    ctx.fillStyle = cobalt;
    ctx.beginPath();
    ctx.moveTo(-4.8, -21.5);
    ctx.lineTo(-1.2, -21.5);
    ctx.lineTo(-1.8, -10.9);
    ctx.lineTo(-6.2, -8.9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1.2, -21.5);
    ctx.lineTo(4.8, -21.5);
    ctx.lineTo(6.2, -8.9);
    ctx.lineTo(1.8, -10.9);
    ctx.closePath();
    ctx.fill();
    drawClothFolds(ctx, -6.0, -1.6, -20.8, -9.8, 2, 'rgba(125, 211, 252, 0.35)', 'rgba(15, 23, 42, 0.55)', hitFlash);
    drawClothFolds(ctx, 1.6, 6.0, -20.8, -9.8, 2, 'rgba(125, 211, 252, 0.35)', 'rgba(15, 23, 42, 0.55)', hitFlash);
    // Center hanging storm stole with gold lightning chevron trim
    ctx.fillStyle = stormDark;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-1.85, -21.4);
    ctx.lineTo(1.85, -21.4);
    ctx.lineTo(2.15, -10.5);
    ctx.lineTo(0.0, -8.6);
    ctx.lineTo(-2.15, -10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-0.9, -15.6);
    ctx.lineTo(0.4, -14.2);
    ctx.lineTo(-0.6, -12.8);
    ctx.lineTo(0.8, -11.4);
    ctx.stroke();
  }
  drawRobeHemTrim(ctx, -6.4, 6.4, -9.4, gold, silverHi, hitFlash);

  // Silver battlemage cuirass over layered royal-blue robe tunic
  drawTaperedTorso(ctx, -30.8, -19.5, 5.7, 4.5, '#64748b', silverHi, '#334155', hitFlash);
  drawArmorFiligree(ctx, 0.2, -30.2, 4.7, 8.2, gold, hitFlash);
  if (!hitFlash) {
    // Beveled breastplate side shading & collar gold band
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.78;
    ctx.beginPath();
    ctx.moveTo(-4.8, -24.0);
    ctx.quadraticCurveTo(0.2, -22.2, 4.8, -24.0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(2.2, -29.2);
    ctx.quadraticCurveTo(3.4, -27.2, 2.5, -24.8);
    ctx.stroke();
    // Crisp sculpted gold lightning emblem on chest
    ctx.fillStyle = goldHi;
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0.5, -29.0);
    ctx.lineTo(-1.8, -24.6);
    ctx.lineTo(0.4, -24.6);
    ctx.lineTo(-1.0, -20.8);
    ctx.lineTo(2.7, -25.8);
    ctx.lineTo(0.4, -25.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  drawRivetedPlateOverlay(ctx, 0.2, -23.0, -20.8, 4.6, 4.3, '#64748b', silverHi, '#334155', gold, 4, hitFlash);
  drawEngravedBelt(ctx, -4.8, -21.2, 9.6, 2.0, stormDark, gold, hitFlash, 'both');

  // Brass-and-silver tempest shoulder pauldrons with rivets & lightning trim
  drawRealisticPauldron(ctx, -5.4, -29.6, 3.9, 2.6, 2, silver, silverHi, '#334155', gold, hitFlash);
  drawRealisticPauldron(ctx, 5.4, -29.6, 3.9, 2.6, 2, silver, silverHi, '#334155', gold, hitFlash);
  drawRivetRow(ctx, -7.2, -29.2, -3.6, -29.2, 3, 0.45, gold, goldHi, hitFlash);
  drawRivetRow(ctx, 3.6, -29.2, 7.2, -29.2, 3, 0.45, gold, goldHi, hitFlash);

  // Layered shoulder cowl collar beneath the hood (natural drape transition)
  ctx.fillStyle = hf(cobaltDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6.2, -30.2);
  ctx.quadraticCurveTo(0.0, -27.0, 6.2, -30.2);
  ctx.lineTo(5.0, -32.2);
  ctx.lineTo(-5.0, -32.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-5.6, -30.2);
    ctx.quadraticCurveTo(0.0, -27.6, 5.6, -30.2);
    ctx.stroke();
  }

  // Properly Shaped Layered Mage Hood framing well-proportioned head & face (NOT covering face)
  // Rear hood shell & soft pointed draped tail behind head
  ctx.fillStyle = hf(cobaltDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-5.8, -30.8);
  ctx.quadraticCurveTo(-7.2, -37.2, -3.4, -41.6);
  ctx.quadraticCurveTo(-0.4, -43.4, 3.4, -41.2);
  ctx.quadraticCurveTo(5.8, -38.8, 5.8, -34.2);
  ctx.lineTo(3.2, -30.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Well-proportioned chibi head & face cleanly visible inside hood opening
  drawRealisticHead(ctx, 0.45, -33.6, 2.85, 3.25, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, stormDark, hitFlash);
  if (!hitFlash) {
    // Neat swept silver hair bangs tucked naturally inside the hood opening
    ctx.fillStyle = '#dbeafe';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.6, -35.0);
    ctx.quadraticCurveTo(0.2, -38.2, 3.4, -36.2);
    ctx.lineTo(2.4, -35.4);
    ctx.lineTo(0.2, -36.3);
    ctx.lineTo(-1.8, -34.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Front draped hood folds framing forehead, temple & cheek naturally
  ctx.fillStyle = hf(cobalt);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-4.8, -31.0);
  ctx.quadraticCurveTo(-6.2, -35.2, -5.0, -39.2);
  ctx.quadraticCurveTo(-3.2, -42.6, 0.8, -42.4);
  ctx.quadraticCurveTo(4.2, -41.8, 5.6, -37.6);
  ctx.lineTo(4.4, -36.6);
  ctx.quadraticCurveTo(2.8, -39.0, 0.2, -38.8);
  ctx.quadraticCurveTo(-2.2, -38.6, -2.6, -35.2);
  ctx.quadraticCurveTo(-2.8, -32.6, -1.8, -30.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Draped hood rear point highlight & cloth fold crease
    ctx.fillStyle = cobaltHi;
    ctx.beginPath();
    ctx.moveTo(-4.4, -38.6);
    ctx.quadraticCurveTo(-2.2, -42.0, 1.2, -41.8);
    ctx.quadraticCurveTo(3.4, -41.2, 4.4, -38.4);
    ctx.quadraticCurveTo(1.2, -40.2, -4.4, -38.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cobaltDark;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(-4.2, -33.4);
    ctx.quadraticCurveTo(-5.0, -36.8, -3.2, -39.4);
    ctx.stroke();
    // Crisp gold lightning-accent trim bordering hood opening rim
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-2.0, -31.2);
    ctx.quadraticCurveTo(-2.8, -34.8, -2.4, -36.2);
    ctx.quadraticCurveTo(-1.0, -38.8, 1.4, -38.8);
    ctx.quadraticCurveTo(3.4, -38.6, 4.9, -36.9);
    ctx.stroke();
    // Small subtle golden lightning brow clasp at hood peak (replaces awkward spike crown!)
    ctx.fillStyle = lvl >= 3 ? goldHi : gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(0.8, -42.6);
    ctx.lineTo(-0.3, -40.3);
    ctx.lineTo(0.9, -40.3);
    ctx.lineTo(0.3, -38.4);
    ctx.lineTo(2.4, -41.1);
    ctx.lineTo(1.0, -41.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Off-hand tempest-channeling arm cradling a hovering storm orb
  const offBob = Math.sin(time * 4.6 + unit.uid) * 1.1;
  drawRealisticArm(ctx, -4.2, -26.2, -7.6, -23.0, -9.8, -25.4 + offBob, cobaltDark, silver, RTS_MATERIALS.skin, 2.25, hitFlash);
  drawArticulatedGauntlet(ctx, -9.8, -25.4 + offBob, -1.9, 0.78, stormDark, silverHi, '#1e293b', gold, hitFlash);
  if (!hitFlash) {
    drawFacetedGem(ctx, -10.5, -28.0 + offBob, 1.85, 2.35, isCasting ? '#e0f2fe' : spark, '#0284c7', '#ffffff', false);
  }

  // Sculpted Storm-Mage Short Staff / Wand (clean & crisp at idle, crackling only during cast!)
  ctx.save();
  ctx.translate(2.2, -25.4);
  ctx.rotate(castSwing);
  drawRealisticArm(ctx, 0, 0, 3.2, 2.4, 7.2, 0.8, cobalt, silver, RTS_MATERIALS.skin, 2.45, hitFlash);

  // Polished dark-walnut & steel-inlaid wand shaft with tapered silhouette
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(7.4, 10.6);
  ctx.lineTo(9.2, -12.6);
  ctx.stroke();
  ctx.strokeStyle = hf('#475569');
  ctx.lineWidth = 2.2;
  ctx.stroke();
  if (!hitFlash) {
    // Silver specular shaft ridge
    ctx.strokeStyle = silverHi;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(8.1, 8.6);
    ctx.lineTo(9.5, -10.8);
    ctx.stroke();
    // Insulated cobalt cross-wrapped leather grip centered under hand
    drawWrappedGrip(ctx, 7.8, 3.8, 8.4, -2.6, 2.7, cobalt, gold, goldDark, hitFlash);
    // Fluted brass pommel butt-cap finial
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(6.1, 10.2);
    ctx.lineTo(8.8, 10.0);
    ctx.lineTo(7.3, 13.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Articulated armored casting gauntlet gripping the wand wrap
    drawArticulatedGauntlet(ctx, 7.9, 0.8, -0.15, 0.86, stormDark, silverHi, '#1e293b', gold, hitFlash);
  }

  // Engraved brass & silver socket collar anchoring the conductor cradle
  ctx.fillStyle = hf(gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(6.6, -13.2, 5.4, 2.8, 0.7);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = silverHi;
    ctx.fillRect(7.4, -12.4, 3.8, 0.85);
    ctx.fillStyle = goldDark;
    ctx.fillRect(7.4, -11.4, 3.8, 0.65);
  }

  // Sculpted Curved Brass Lightning-Conductor Cradle Prongs (refined ornate silhouette)
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(7.4, -12.6);
  ctx.quadraticCurveTo(4.2, -15.6, 5.8, -21.2);
  ctx.moveTo(11.2, -12.6);
  ctx.quadraticCurveTo(14.4, -15.6, 12.8, -21.2);
  ctx.stroke();
  ctx.strokeStyle = hf(gold);
  ctx.lineWidth = 1.85;
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(6.9, -13.2);
    ctx.quadraticCurveTo(4.9, -15.8, 6.1, -20.5);
    ctx.moveTo(11.7, -13.2);
    ctx.quadraticCurveTo(13.7, -15.8, 12.5, -20.5);
    ctx.stroke();
  }

  // Prominent Faceted Storm-Gold Focus Crystal (readable & crisp at battlefield scale, calm at idle)
  ctx.fillStyle = hf(isCasting ? '#e0f2fe' : gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(9.3, -22.2); // sharp upper point
  ctx.lineTo(12.2, -17.6);
  ctx.lineTo(9.3, -13.4); // lower point seated cleanly in collar
  ctx.lineTo(6.4, -17.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Crisp lower-right shadow facet & upper-left specular facet
    ctx.fillStyle = isCasting ? spark : goldDark;
    ctx.beginPath();
    ctx.moveTo(9.3, -22.0);
    ctx.lineTo(12.0, -17.6);
    ctx.lineTo(9.3, -13.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = isCasting ? '#ffffff' : goldHi;
    ctx.beginPath();
    ctx.moveTo(9.3, -21.4);
    ctx.lineTo(7.1, -17.6);
    ctx.lineTo(9.3, -16.8);
    ctx.closePath();
    ctx.fill();
  }

  // Dynamic crackling lightning arcs strictly when CASTING (zero distracting idle lightning!)
  if (isCasting && !hitFlash) {
    const zig = Math.sin(time * 24 + unit.uid) * 1.9;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(5.9, -20.6);
    ctx.lineTo(9.3, -17.4 + zig);
    ctx.lineTo(12.7, -20.6);
    ctx.stroke();
    ctx.strokeStyle = spark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(6.0, -19.8);
    ctx.lineTo(9.3, -16.0 - zig * 0.7);
    ctx.lineTo(12.6, -19.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlayerNecromancer({ ctx, unit, stride, attackProgress, time, hitFlash, visualState }: TroopRenderContext) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const castSwing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio) * 0.62;
  const isCasting = unit.animState === 'windup' || unit.animState === 'attack' || visualState === 'special';
  const shroud = '#111827';
  const shroudDark = '#06090f';
  const teal = '#2dd4bf';
  const bone = '#d6d3d1';

  // Tall tattered reaper mantle trailing low
  ctx.fillStyle = hf(shroudDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-4.8, -30.5);
  ctx.lineTo(-13.2 - Math.abs(stride) * 2.2, -5.0);
  ctx.lineTo(-9.0, -8.5);
  ctx.lineTo(-6.2, -2.5);
  ctx.lineTo(-1.8, -7.2);
  ctx.lineTo(2.0, -24.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Floating tattered robe skirt (eerie hovering feet silhouette!)
  ctx.fillStyle = hf(shroud);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.2, -22.5);
  ctx.lineTo(5.2, -22.5);
  ctx.lineTo(7.4, -2.5);
  ctx.lineTo(3.4, -6.5);
  ctx.lineTo(0.2, -1.5);
  ctx.lineTo(-3.2, -6.2);
  ctx.lineTo(-7.2, -2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawRobeHemTrim(ctx, -6.5, 6.5, -3.5, teal, '#99f6e4', hitFlash);
  drawClothFolds(ctx, -5.8, 5.8, -21.5, -5.5, 4, 'rgba(45, 212, 191, 0.22)', 'rgba(2, 6, 16, 0.55)', hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = teal;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-1.6, -21.5);
    ctx.lineTo(-1.6, -5.5);
    ctx.moveTo(1.6, -21.5);
    ctx.lineTo(1.6, -5.5);
    ctx.stroke();
  }

  drawTaperedTorso(ctx, -30.5, -20.5, 5.2, 4.2, shroud, '#1f2937', shroudDark, hitFlash);
  drawEngravedBelt(ctx, -4.6, -21.6, 9.2, 1.9, shroudDark, teal, hitFlash, 'none');

  // Sculpted rib-bone necromantic shoulder mantle with sternum clasp
  if (!hitFlash) {
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6.8, -29.2);
    ctx.quadraticCurveTo(0, -25.8, 6.8, -29.2);
    ctx.moveTo(-5.5, -26.8);
    ctx.quadraticCurveTo(0, -23.6, 5.5, -26.8);
    ctx.stroke();
    ctx.strokeStyle = bone;
    ctx.lineWidth = 1.85;
    ctx.stroke();
    drawFacetedGem(ctx, 0, -27.2, 1.4, 1.8, teal, '#0f766e', '#ccfbf1', false);
  }

  // Deep shadowy reaper cowl + sculpted glowing-eyed chibi skull visage
  ctx.fillStyle = hf(shroudDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-7.6, -29.2);
  ctx.quadraticCurveTo(-6.8, -42.8, -0.8, -45.2);
  ctx.quadraticCurveTo(5.8, -41.5, 6.6, -32.2);
  ctx.lineTo(3.2, -29.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = teal;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5.6, -30.5);
    ctx.quadraticCurveTo(-4.8, -40.2, -0.8, -43.0);
    ctx.stroke();
  }

  // Sculpted chibi skull face with cheekbones, jaw & teeth inside cowl shadow
  ctx.fillStyle = hf(bone);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(1.2, -33.6, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hf(bone);
  ctx.beginPath();
  ctx.roundRect(-1.4, -30.4, 5.4, 2.5, 0.9);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Eye sockets + spectral teal soul-fire pupils + teeth ticks
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(0.0, -33.8, 1.35, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(3.0, -33.8, 1.35, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = teal;
    ctx.beginPath();
    ctx.arc(0.2, -33.8, 0.72, 0, Math.PI * 2);
    ctx.arc(3.2, -33.8, 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 0.65;
    for (const tx of [0.2, 1.4, 2.6]) {
      ctx.beginPath();
      ctx.moveTo(tx, -30.0);
      ctx.lineTo(tx, -28.2);
      ctx.stroke();
    }
  }

  // Off-hand casting arm cradling a floating necrotic soul-gem
  drawRealisticArm(ctx, -4.0, -26.8, -6.8, -23.0, -5.6, -19.8, shroudDark, '#334155', bone, 2.2, hitFlash);
  if (!hitFlash) {
    const sBob = Math.sin(time * 4.8 + unit.uid) * 0.65;
    drawFacetedGem(ctx, -6.2, -21.8 + sBob, 1.45, 2.0, teal, '#0f766e', '#ccfbf1', false);
  }

  // Curved Iron Scythe-Staff + Wrapped Grip + Dangling Glowing Soul Lantern
  ctx.save();
  ctx.translate(2.4, -25.4);
  ctx.rotate(castSwing);
  drawRealisticArm(ctx, 0, 0, 3.2, 2.4, 7.2, 0.8, shroud, '#334155', bone, 2.2, hitFlash);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(7.4, 11.5);
  ctx.lineTo(9.4, -15.0);
  ctx.stroke();
  ctx.strokeStyle = hf('#475569');
  ctx.lineWidth = 2.0;
  ctx.stroke();
  drawWrappedGrip(ctx, 7.7, 4.4, 8.3, -2.2, 2.4, shroudDark, bone, teal, hitFlash);
  // Bone collar ferrule below scythe blade
  if (!hitFlash) {
    ctx.fillStyle = bone;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.6;
    ctx.fillRect(7.4, -12.6, 3.8, 2.0);
    ctx.strokeRect(7.4, -12.6, 3.8, 2.0);
  }
  // Curved scythe blade with sunlit steel bevel edge
  ctx.fillStyle = hf('#94a3b8');
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(9.4, -15.2);
  ctx.quadraticCurveTo(18.5, -18.5, 22.8, -9.2);
  ctx.quadraticCurveTo(16.8, -13.2, 9.4, -11.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(10.8, -14.8);
    ctx.quadraticCurveTo(18.2, -17.6, 22.0, -9.8);
    ctx.stroke();
  }
  // Dangling teal soul orb below scythe hook
  const bob = Math.sin(time * 5 + unit.uid) * 1.4;
  drawFacetedGem(ctx, 15.2, -7.8 + bob, isCasting ? 3.5 : 2.7, isCasting ? 4.2 : 3.2, teal, '#0f766e', '#ccfbf1', hitFlash);
  ctx.restore();
}

function drawDruid({ ctx, unit, stride, attackProgress, time, hitFlash, visualState }: TroopRenderContext) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const castSwing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio) * 0.56;
  const isCasting = unit.animState === 'windup' || unit.animState === 'attack' || visualState === 'special';
  const leaf = '#166534';
  const leafHi = '#4ade80';
  const leafDark = '#052e16';
  const bark = '#713f12';
  const antler = '#eab308';

  // Scalloped moss-and-leaf druid cloak
  drawRealisticCloak(ctx, -4.4, -29.0, -11.5 - Math.abs(stride) * 2.0, -9.5, 9.6, leaf, leafDark, leafHi, hitFlash);

  drawRealisticLeg(ctx, -2.0, -14.5, -2.8 - stride * 3.8, 0, leafDark, bark, '#422006', 3.0, 2.5, leafHi, hitFlash);
  drawRealisticLeg(ctx, 2.0, -14.5, 2.8 + stride * 3.8, 0, leaf, bark, '#422006', 3.0, 2.5, leafHi, hitFlash);

  // Overlapping veined forest leaf petal kilt
  ctx.lineWidth = 0.95;
  for (const [ox, w, h] of [
    [-4.5, 4.6, 12.2],
    [-0.5, 5.2, 14.0],
    [3.0, 4.2, 11.8],
  ] as const) {
    ctx.fillStyle = hf(leaf);
    ctx.strokeStyle = RTS_INK;
    ctx.beginPath();
    ctx.moveTo(ox - 1.5, -21.2);
    ctx.lineTo(ox + w - 1.5, -21.2);
    ctx.lineTo(ox + w * 0.5 - 1.5, -21.2 + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      // Sunlit center leaf vein & edge highlight
      ctx.strokeStyle = leafHi;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(ox + w * 0.5 - 1.5, -20.8);
      ctx.lineTo(ox + w * 0.5 - 1.5, -21.2 + h - 1.4);
      ctx.stroke();
      ctx.lineWidth = 0.95;
    }
  }

  // Living bark chestplate & woven vine wrap
  drawTaperedTorso(ctx, -30.5, -19.8, 5.2, 4.2, bark, '#a16207', '#422006', hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = leafHi;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-4.8, -28.8);
    ctx.quadraticCurveTo(0, -24.5, 4.8, -20.8);
    ctx.stroke();
    // Wooden bark grain striations
    ctx.strokeStyle = 'rgba(255, 228, 175, 0.25)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.6, -28.5);
    ctx.lineTo(-2.0, -22.2);
    ctx.moveTo(2.4, -28.0);
    ctx.lineTo(2.0, -22.5);
    ctx.stroke();
  }
  drawEngravedBelt(ctx, -4.6, -21.0, 9.2, 2.0, '#422006', antler, hitFlash, 'left');

  // Sculpted scalloped mossy leaf shoulder mantle
  ctx.fillStyle = hf(leaf);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-7.2, -29.2);
  ctx.quadraticCurveTo(-5.0, -32.2, -2.2, -30.8);
  ctx.quadraticCurveTo(0, -32.0, 2.2, -30.8);
  ctx.quadraticCurveTo(5.0, -32.2, 7.2, -29.2);
  ctx.quadraticCurveTo(4.0, -26.5, 0, -27.2);
  ctx.quadraticCurveTo(-4.0, -26.5, -7.2, -29.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawFacetedGem(ctx, 0, -28.5, 1.15, 1.4, leafHi, leafDark, '#fef9c3', false);
  }

  // Chibi head + peeking chestnut hair + towering branched Stag Antler Crown with blossoms
  drawRealisticHead(ctx, 0.3, -33.6, 2.9, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, leafDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#7c2d12';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0.1, -34.6, 5.4, Math.PI * 0.92, Math.PI * 2.1);
    ctx.lineTo(5.6, -33.8);
    ctx.lineTo(2.4, -35.0);
    ctx.lineTo(-2.4, -32.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Branched Stag Antler Crown with sunlit highlight & blooming blossoms
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3.2, -37.5);
  ctx.lineTo(-7.8, -44.8);
  ctx.moveTo(-5.4, -41.2);
  ctx.lineTo(-9.2, -40.5);
  ctx.moveTo(3.2, -37.5);
  ctx.lineTo(7.8, -44.8);
  ctx.moveTo(5.4, -41.2);
  ctx.lineTo(9.2, -40.5);
  ctx.stroke();
  ctx.strokeStyle = hf(antler);
  ctx.lineWidth = 1.95;
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = leafHi;
    ctx.beginPath();
    ctx.arc(-5.6, -42.4, 2.1, 0, Math.PI * 2);
    ctx.arc(5.8, -42.4, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-5.6, -42.4, 0.9, 0, Math.PI * 2);
    ctx.arc(5.8, -42.4, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Off-hand nature arm holding a glowing dewdrop seed focus
  drawRealisticArm(ctx, -4.0, -26.8, -6.8, -23.0, -5.6, -19.8, leafDark, bark, RTS_MATERIALS.skin, 2.2, hitFlash);
  if (!hitFlash) {
    const gBob = Math.sin(time * 4.4 + unit.uid) * 0.55;
    drawFacetedGem(ctx, -6.0, -21.8 + gBob, 1.35, 1.85, leafHi, leafDark, '#fef9c3', false);
  }

  // Twisted Living Oak Root-Staff blooming with glowing emerald canopy
  ctx.save();
  ctx.translate(2.2, -25.4);
  ctx.rotate(castSwing);
  drawRealisticArm(ctx, 0, 0, 3.2, 2.4, 7.2, 0.8, leaf, bark, RTS_MATERIALS.skin, 2.3, hitFlash);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(7.4, 11.0);
  ctx.quadraticCurveTo(6.0, 0, 9.4, -12.5);
  ctx.stroke();
  ctx.strokeStyle = hf(bark);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  drawWrappedGrip(ctx, 7.2, 5.2, 7.5, -1.0, 2.4, '#422006', leafHi, antler, hitFlash);
  if (!hitFlash) {
    // Living vine spiral wrap along upper staff shaft
    ctx.strokeStyle = leafHi;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(7.5, -2.5);
    ctx.quadraticCurveTo(9.4, -6.5, 8.6, -10.5);
    ctx.stroke();
  }

  // Blooming emerald leaf crown cradling faceted nature crystal
  const pulse = (isCasting ? 1.24 : 1) + Math.sin(time * 5.5 + unit.uid) * 0.12;
  ctx.fillStyle = hf(leaf);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.arc(9.4, -15.8, 5.4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = leafHi;
    ctx.beginPath();
    ctx.arc(7.6, -17.6, 2.0 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFacetedGem(ctx, 9.4, -15.8, 2.3 * pulse, 3.0 * pulse, '#fde047', '#ca8a04', '#fefce8', hitFlash);
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 21. CROSSBOWMAN — Armored arbalestier with heavy mechanical crossbow       */
/* -------------------------------------------------------------------------- */
function drawCrossbowman({ ctx, unit, stride, attackProgress, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const steel = lvl >= 4 ? RTS_MATERIALS.steelLight : RTS_MATERIALS.steelMid;
  const steelHi = lvl >= 4 ? '#f1f5f9' : RTS_MATERIALS.steelLight;
  const steelDark = RTS_MATERIALS.steelDark;
  const gambeson = '#3a4a38'; // Restrained olive-slate padded gambeson (distinct from blue Swordsman)
  const gambesonHi = '#556951';
  const gambesonDark = '#212b20';
  const leather = '#7a4a27';
  const leatherHi = '#ab703f';
  const leatherDark = '#3f2411';
  const wood = '#734a26';
  const woodHi = '#a87442';
  const woodDark = '#402612';
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : '#b8c4d4';

  // Heavy articulated armored legs with steel greaves, knee plates & buckled boots
  drawRealisticLeg(
    ctx,
    -3.0,
    -16.4,
    -4.2 - stride * 4.1,
    0,
    gambesonDark,
    steelDark,
    leatherDark,
    3.9,
    3.2,
    steel,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.8,
    -16.4,
    4.1 + stride * 4.1,
    0,
    gambeson,
    steel,
    leatherDark,
    3.9,
    3.2,
    steelHi,
    hitFlash
  );

  // Heavy quarrel bolt quiver slung solidly at hip
  drawRealisticQuiver(
    ctx,
    -6.4,
    -19.6,
    -0.44,
    4.8,
    8.6,
    3,
    3.0,
    leatherDark,
    lvl >= 4 ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.linenMid,
    trim,
    hitFlash
  );

  // Chainmail hauberk skirt peeking beneath brigandine
  ctx.fillStyle = hf(RTS_MATERIALS.mail);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(-5.8, -18.8, 11.6, 5.2);
  ctx.strokeRect(-5.8, -18.8, 11.6, 5.2);
  if (!hitFlash) drawChainmailTexture(ctx, -5.2, -18.2, 10.4, 4.2);

  // Medium-weight olive gambeson torso + riveted leather-and-iron brigandine breastplate
  drawTaperedTorso(ctx, -31.2, -17.4, 6.4, 5.1, gambeson, gambesonHi, gambesonDark, hitFlash);
  drawTaperedTorso(ctx, -30.2, -18.4, 5.5, 4.4, leather, leatherHi, leatherDark, hitFlash);
  if (!hitFlash) {
    // Diagonal stitched leather quiver strap with brass buckle
    drawStitchedStrap(ctx, -5.0, -29.8, 4.4, -19.2, 2.0, leather, leatherHi, '#f0dfc0', trim, hitFlash);

    // Central steel chest reinforcing plate + layered rivet trim
    drawFacetedRect(ctx, -3.6, -28.8, 7.2, 6.2, steelDark, steelHi, '#232c38', RTS_INK, 1.0);
    drawRivetedPlateOverlay(ctx, 0, -28.4, -23.0, 3.1, 2.8, steelDark, steelHi, '#232c38', trim, 2, hitFlash);
    drawRivetRow(ctx, -2.1, -23.8, 2.1, -23.8, 2, 0.48, trim, '#fef3c7', hitFlash);
    drawClothFolds(ctx, -4.6, 4.6, -18.2, -14.2, 2, 'rgba(130, 150, 120, 0.28)', 'rgba(20, 26, 20, 0.45)', hitFlash);
  }
  drawEngravedBelt(ctx, -5.6, -19.4, 11.2, 2.4, leatherDark, trim, hitFlash, 'right');

  // Reinforced medieval crossbowman pauldrons (both shoulders armored cleanly)
  drawRealisticPauldron(
    ctx,
    -5.8,
    -29.8,
    3.9,
    2.7,
    lvl >= 4 ? 2 : 1,
    steel,
    steelHi,
    steelDark,
    trim,
    hitFlash
  );
  drawRealisticPauldron(
    ctx,
    5.2,
    -29.6,
    3.7,
    2.6,
    lvl >= 4 ? 2 : 1,
    steel,
    steelHi,
    steelDark,
    trim,
    hitFlash
  );
  drawRivetRow(ctx, -7.8, -29.3, -3.8, -29.3, 3, 0.44, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, 3.4, -29.1, 7.0, -29.1, 3, 0.44, trim, '#fef3c7', hitFlash);

  // Distinct medieval steel Kettle/Sallet arbalestier helmet + padded leather cheek flaps
  drawRealisticHead(ctx, 0.5, -33.6, 3.0, 3.4, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  drawRealisticHelmet(ctx, 0.4, -34.2, 'kettle', 0.96, steel, steelHi, steelDark, trim, true, hitFlash);
  if (!hitFlash) {
    // Riveted leather cheek strap securing kettle helm
    ctx.strokeStyle = leatherDark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-2.4, -32.2);
    ctx.lineTo(0.8, -29.8);
    ctx.lineTo(2.4, -30.2);
    ctx.stroke();
    if (lvl >= 4) {
      // Short gilded nasal plume/crest stub on elite arbalestier helm
      ctx.fillStyle = trim;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.75;
      ctx.fillRect(-0.4, -40.8, 1.8, 2.4);
      ctx.strokeRect(-0.4, -40.8, 1.8, 2.4);
    }
  }

  // Crossbow aiming, windup cocking, punchy firing recoil, and Rapid Volley 3-shot cycle
  let recoilX = 0;
  let pitch = -0.04;
  let drawAmount = 0.76; // Taut ready tension at idle
  let boltLoaded = unit.animState !== 'attack' || attackProgress < unit.windupRatio + 0.08;
  let volleyMuzzleFlash = 0;

  const isRapidVolley = unit.abilityAnimKind === 'rapid_volley' && unit.abilityAnimTimer > 0;
  if (isRapidVolley) {
    const volleyProgress = Math.max(
      0,
      Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration))
    );
    const s1 = 0.08 / 0.54;
    const s2 = 0.24 / 0.54;
    const s3 = 0.4 / 0.54;

    if (volleyProgress < s1) {
      const t = volleyProgress / s1;
      drawAmount = 0.72 + 0.28 * t;
      pitch = -0.04 + t * 0.03;
      recoilX = -0.4 * t;
      boltLoaded = true;
    } else {
      const shotIdx = volleyProgress < s2 ? 0 : volleyProgress < s3 ? 1 : 2;
      const shotStart = shotIdx === 0 ? s1 : shotIdx === 1 ? s2 : s3;
      const shotEnd = shotIdx === 0 ? s2 : shotIdx === 1 ? s3 : 1;
      const shotLocal = Math.max(0, Math.min(1, (volleyProgress - shotStart) / Math.max(0.05, shotEnd - shotStart)));

      if (shotLocal < 0.48) {
        const fireT = shotLocal / 0.48;
        const kick = Math.sin(fireT * Math.PI);
        recoilX = -kick * 3.1;
        pitch = -0.04 - kick * 0.14;
        drawAmount = Math.max(0, 1 - fireT * 2.8);
        boltLoaded = false;
        if (shotLocal < 0.34) {
          volleyMuzzleFlash = 1 - shotLocal / 0.34;
        }
      } else if (shotIdx < 2) {
        const cockT = (shotLocal - 0.48) / 0.52;
        drawAmount = 0.18 + 0.82 * cockT;
        pitch = -0.04 + 0.03 * cockT;
        recoilX = (1 - cockT) * -0.5;
        boltLoaded = cockT >= 0.4;
      } else {
        const recT = (shotLocal - 0.48) / 0.52;
        drawAmount = 0.15 + 0.45 * recT;
        pitch = -0.08 + 0.03 * recT;
        recoilX = (1 - recT) * -0.6;
        boltLoaded = false;
      }
    }
  } else if (unit.animState === 'windup') {
    const t = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    drawAmount = 0.65 + 0.35 * t;
    pitch = -0.04 + t * 0.03;
  } else if (unit.animState === 'attack') {
    const t = Math.max(0, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio));
    const kick = Math.sin(Math.min(1, t * 2.8) * Math.PI);
    recoilX = -kick * 2.6;
    pitch = -0.04 - kick * 0.13;
    drawAmount = Math.max(0, 1 - t * 3.5);
  }

  // -------- UNMISTAKABLE 3/4 HORIZONTAL MECHANICAL MEDIEVAL CROSSBOW --------
  ctx.save();
  ctx.translate(2.0 + recoilX, -23.6);
  ctx.rotate(pitch);

  // Rear trigger arm reaching cleanly to the stock grip
  drawRealisticArm(
    ctx,
    -4.6,
    -3.4,
    -2.2,
    1.2,
    1.0,
    2.4,
    gambesonDark,
    leatherDark,
    leather,
    2.7,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, 1.0, 2.4, 0.35, 0.78, leatherDark, leatherHi, '#26150a', trim, hitFlash);

  // 1) Far (left) horizontal steel bow limb extending backward-up-right behind stock
  const flex = drawAmount * 1.4;
  const farTipX = 19.6 - flex * 0.9;
  const farTipY = -7.2 - flex * 0.12;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15.2, -0.6);
  ctx.quadraticCurveTo(18.8, -3.6, farTipX, farTipY);
  ctx.stroke();
  ctx.strokeStyle = hf(steelDark);
  ctx.lineWidth = 2.6;
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(15.6, -1.1);
    ctx.quadraticCurveTo(18.2, -2.8, farTipX - 0.2, farTipY + 0.4);
    ctx.stroke();
  }

  // 2) Far-side horizontal bowstring segment stretching back to the brass nut
  const nutX = 5.4;
  const stringX = 13.8 - drawAmount * (13.8 - nutX);
  ctx.strokeStyle = hf('#e2e8f0');
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(farTipX, farTipY);
  ctx.lineTo(stringX, -0.9);
  ctx.stroke();

  // 3) Thick carved walnut central stock (tiller), butt & trigger grip lever
  ctx.fillStyle = hf(wood);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.08;
  ctx.beginPath();
  ctx.moveTo(-6.8, -1.2); // shoulder butt top
  ctx.lineTo(17.8, -1.8); // front nose top
  ctx.lineTo(18.0, 1.4); // front nose bottom
  ctx.lineTo(2.4, 2.0); // main belly
  ctx.lineTo(-1.2, 4.4); // curved shoulder drop
  ctx.lineTo(-6.8, 3.2); // shoulder butt bottom
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Lower shaded wood plane
    ctx.fillStyle = woodDark;
    ctx.beginPath();
    ctx.moveTo(1.8, 0.7);
    ctx.lineTo(17.6, 0.2);
    ctx.lineTo(17.6, 1.2);
    ctx.lineTo(2.2, 1.8);
    ctx.closePath();
    ctx.fill();

    // Recessed metallic top bolt flight channel (grooved steel rail)
    ctx.fillStyle = steelHi;
    ctx.fillRect(0.2, -2.2, 17.5, 1.35);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(0.2, -2.2, 17.5, 1.35);

    // Distinct forged iron trigger lever & pistol grip underneath stock
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1.4, 2.2);
    ctx.lineTo(2.8, 5.2);
    ctx.lineTo(4.2, 4.9);
    ctx.stroke();
    ctx.strokeStyle = steel;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Subtle carved walnut grain striations & brass stock cheek rivets
    ctx.strokeStyle = 'rgba(40, 22, 10, 0.36)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-4.6, 0.4);
    ctx.lineTo(1.2, 0.2);
    ctx.moveTo(7.2, 0.6);
    ctx.lineTo(12.8, 0.4);
    ctx.stroke();
    drawRivetRow(ctx, -4.8, 1.8, -1.8, 2.4, 2, 0.42, trim, '#fef3c7', hitFlash);

    // Brass rolling nut lock plate + windlass side gear wheel
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(nutX, 0.2, lvl >= 3 ? 2.1 : 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = woodDark;
    ctx.fillRect(nutX - 0.55, -0.35, 1.1, 1.1);
  }

  // 4) Heavy steel-and-leather nose prod binding housing + front iron foot stirrup
  drawFacetedRect(ctx, 13.6, -2.4, 4.4, 4.6, hf(steelDark), hf(steelHi), hf('#1e2632'), RTS_INK, 0.8);
  drawRivetRow(ctx, 14.5, -1.3, 14.5, 1.3, 2, 0.42, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, 17.0, -1.3, 17.0, 1.3, 2, 0.42, trim, '#fef3c7', hitFlash);
  ctx.strokeStyle = hf(steel);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(19.6, 0.0, 2.0, 2.3, 0, -Math.PI * 0.65, Math.PI * 0.65);
  ctx.stroke();

  // 5) Loaded steel-headed medieval quarrel bolt resting straight in the top channel
  if (boltLoaded) {
    // Bolt fletching feathers seated at string notch
    ctx.fillStyle = hf(lvl >= 4 ? RTS_MATERIALS.bronzeLight : '#cbd5e1');
    ctx.beginPath();
    ctx.moveTo(stringX, -1.7);
    ctx.lineTo(stringX + 2.4, -3.4);
    ctx.lineTo(stringX + 3.0, -1.7);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = hf('#e2cfa6');
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(stringX, -1.5);
    ctx.lineTo(20.6, -1.5);
    ctx.stroke();

    // Heavy diamond bodkin quarrel head
    ctx.fillStyle = hf(steelHi);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(23.8, -1.5);
    ctx.lineTo(19.0, -3.4);
    ctx.lineTo(19.0, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 6) Near (right) horizontal steel bow limb sweeping wide across foreground (unmistakable T-shape!)
  const nearTipX = 8.4 - flex * 0.8;
  const nearTipY = 5.4 + flex * 0.1;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15.2, 0.6);
  ctx.quadraticCurveTo(13.2, 3.6, nearTipX, nearTipY);
  ctx.stroke();
  ctx.strokeStyle = hf(steelHi);
  ctx.lineWidth = 2.7;
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(14.8, 0.7);
    ctx.quadraticCurveTo(12.6, 3.2, nearTipX + 0.5, nearTipY - 0.5);
    ctx.stroke();
    // Iron tip cap / horn nock on near limb
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(nearTipX, nearTipY, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 7) Near-side horizontal bowstring segment stretching cleanly across foreground
  ctx.strokeStyle = hf('#f1f5f9');
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(nearTipX, nearTipY);
  ctx.lineTo(stringX, -0.9);
  ctx.stroke();

  // Crisp string-snap release spark on each Rapid Volley bolt fire
  if (volleyMuzzleFlash > 0 && !hitFlash) {
    ctx.save();
    ctx.globalAlpha *= volleyMuzzleFlash * 0.85;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(19.0, -1.5);
    ctx.lineTo(26.5 + volleyMuzzleFlash * 3, -1.5);
    ctx.moveTo(20.0, -3.7);
    ctx.lineTo(24.0, -5.4);
    ctx.moveTo(20.0, 0.7);
    ctx.lineTo(24.0, 2.4);
    ctx.stroke();
    ctx.restore();
  }

  // Forward bracing arm with armored steel bracer & leather glove holding stock underside
  drawRealisticArm(
    ctx,
    0.8,
    -2.6,
    4.6,
    2.4,
    8.6,
    1.8,
    gambeson,
    steel,
    leather,
    2.8,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, 8.6, 1.8, -0.15, 0.82, steel, steelHi, steelDark, trim, hitFlash);

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 22. FROST ARCHER — Icy blue & silver archer, frost bow & cold sparkles     */
/* -------------------------------------------------------------------------- */
function drawFrostArcher({ ctx, unit, stride, attackProgress, time, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  // Coordinated icy-blue palette: frosted pale blue, glacial mid blue, cool slate shadow, icy cyan, silver & snow fur
  const iceBase = '#2b7ba8';
  const iceHi = '#6ec1ec';
  const icePale = '#cceeff';
  const iceDark = '#173f5e';
  const silver = '#d4e2f0';
  const silverHi = '#f3f8fe';
  const silverDark = '#627a96';
  const furTrim = '#edf6fc';
  const frostCyan = '#67e8f9';
  const frostGlow = '#7dd3fc';
  const leatherIce = '#1e4e6e';

  ctx.save();
  ctx.rotate(0.055);

  // Agile frosted leather boots & silver-trimmed icy shin greaves
  drawRealisticLeg(
    ctx,
    -2.3,
    -15.5,
    -4.4 - stride * 4.6,
    0,
    iceDark,
    silverDark,
    '#162c40',
    3.0,
    2.4,
    lvl >= 3 ? silver : iceHi,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.2,
    -15.5,
    3.7 + stride * 4.6,
    0,
    iceBase,
    silver,
    '#162c40',
    3.0,
    2.4,
    silverHi,
    hitFlash
  );
  if (!hitFlash) {
    // Subtle icy boot cuff trim & knee-guard accents
    ctx.strokeStyle = icePale;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(2.4 + stride * 2.2, -7.2);
    ctx.lineTo(4.2 + stride * 2.2, -7.2);
    ctx.stroke();
    ctx.fillStyle = frostCyan;
    ctx.fillRect(2.7 + stride * 1.4, -10.8, 1.0, 1.0);
  }

  // Coordinated icy-blue & frosted silver quiver with pale cyan fletching
  drawRealisticQuiver(
    ctx,
    -5.6,
    -20.5,
    -0.44,
    4.1,
    9.8,
    3,
    3.6,
    iceDark,
    frostCyan,
    silverHi,
    hitFlash
  );
  if (!hitFlash) {
    ctx.save();
    ctx.translate(-5.6, -20.5);
    ctx.rotate(-0.44);
    ctx.strokeStyle = silverHi;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-2.0, -7.8);
    ctx.lineTo(2.0, -7.8);
    ctx.stroke();
    ctx.fillStyle = frostGlow;
    ctx.beginPath();
    ctx.moveTo(0, -6.4);
    ctx.lineTo(1.0, -5.0);
    ctx.lineTo(0, -3.6);
    ctx.lineTo(-1.0, -5.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Sleek icy-blue hooded ranger cloak with frosted hem chevron trim
  drawRealisticCloak(
    ctx,
    -3.8,
    -27.5,
    -9.8 - Math.abs(stride) * 1.9,
    -12.0,
    7.4,
    iceBase,
    iceDark,
    lvl >= 3 ? furTrim : icePale,
    hitFlash
  );
  if (!hitFlash) {
    // Delicate frosted seam pattern along lower cloak edge
    const tailX = -9.6 - Math.abs(stride) * 1.7;
    ctx.strokeStyle = icePale;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(tailX + 1.2, -13.6);
    ctx.lineTo(tailX + 3.0, -15.2);
    ctx.lineTo(tailX + 4.8, -13.6);
    ctx.lineTo(tailX + 6.4, -15.0);
    ctx.stroke();
  }

  // Fitted icy-blue ranger jerkin + contoured frosted silver chest guard
  drawTaperedTorso(ctx, -28.0, -15.2, 4.8, 3.9, iceBase, iceHi, iceDark, hitFlash);
  drawTaperedTorso(ctx, -27.2, -19.2, 4.4, 3.7, silverDark, silver, '#314c66', hitFlash);
  if (!hitFlash) {
    // Frosted V-chevron frost trim & stitched diagonal quiver strap
    ctx.strokeStyle = icePale;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-3.2, -26.0);
    ctx.lineTo(0.2, -21.2);
    ctx.lineTo(3.4, -26.0);
    ctx.stroke();
    drawRivetedPlateOverlay(ctx, 0.1, -26.4, -21.2, 3.4, 2.9, silverDark, silverHi, '#314c66', icePale, 2, hitFlash);
    drawStitchedStrap(ctx, -3.4, -27.2, 3.4, -19.0, 1.65, leatherIce, iceHi, '#e0f2fe', silverHi, hitFlash);
    // Subtle crystalline chest sigil
    ctx.fillStyle = frostCyan;
    ctx.beginPath();
    ctx.moveTo(0.2, -25.4);
    ctx.lineTo(1.2, -23.9);
    ctx.lineTo(0.2, -22.4);
    ctx.lineTo(-0.8, -23.9);
    ctx.closePath();
    ctx.fill();
  }

  drawEngravedBelt(ctx, -4.4, -18.0, 8.8, 2.0, iceDark, silverHi, hitFlash, 'left');
  if (!hitFlash) {
    drawFacetedGem(ctx, 0.2, -17.0, 1.2, 1.45, frostCyan, '#0284c7', '#e0f2fe', hitFlash);
    // Frosted hanging tunic split-tabard panel with ice-blue border
    ctx.fillStyle = iceBase;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.4, -15.8);
    ctx.lineTo(2.4, -15.8);
    ctx.lineTo(3.0, -10.8);
    ctx.lineTo(0.0, -9.8);
    ctx.lineTo(-3.0, -10.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawClothFolds(ctx, -2.2, 2.2, -15.4, -11.2, 2, 'rgba(204, 238, 255, 0.42)', 'rgba(23, 63, 94, 0.5)', hitFlash);
    ctx.strokeStyle = icePale;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-2.0, -11.4);
    ctx.lineTo(0.0, -10.7);
    ctx.lineTo(2.0, -11.4);
    ctx.stroke();
  }

  // Snow-white fur collar & sculpted frosted-silver archer pauldron
  if (!hitFlash) {
    ctx.fillStyle = lvl >= 3 ? furTrim : icePale;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5.0, -27.2);
    ctx.quadraticCurveTo(-1.0, -29.2, 4.4, -27.5);
    ctx.quadraticCurveTo(3.6, -25.4, 0.4, -25.6);
    ctx.quadraticCurveTo(-3.2, -25.2, -5.0, -27.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle fur tufts along collar edge
    ctx.strokeStyle = silver;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-2.4, -26.2);
    ctx.lineTo(-1.6, -25.5);
    ctx.moveTo(0.8, -26.3);
    ctx.lineTo(1.5, -25.6);
    ctx.stroke();
  }
  drawRealisticPauldron(
    ctx,
    -4.1,
    -26.6,
    3.2,
    2.2,
    1,
    silver,
    silverHi,
    silverDark,
    lvl >= 4 ? frostCyan : iceHi,
    hitFlash
  );
  drawRivetRow(ctx, -5.6, -26.2, -2.6, -26.2, 2, 0.42, silverHi, '#ffffff', hitFlash);

  // Refined fitted archer-style frost hood (snug cowl, practical peaked visor, swept-back tail — NOT a wizard hood)
  drawRealisticHead(ctx, 0.8, -31.8, 2.8, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, iceDark, hitFlash);
  if (!hitFlash) {
    // Silver-frost bangs peeking beneath the practical hood brow
    ctx.fillStyle = '#e5eef8';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-1.2, -33.6);
    ctx.quadraticCurveTo(2.0, -35.0, 4.5, -32.8);
    ctx.lineTo(3.3, -32.0);
    ctx.lineTo(1.3, -32.9);
    ctx.lineTo(-0.2, -32.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Bespoke shaped archer hood
  ctx.save();
  // Inner dark cowl shadow rim framing cheek & temple
  ctx.fillStyle = hf(iceDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-2.2, -28.6);
  ctx.quadraticCurveTo(-5.0, -31.6, -3.4, -36.0);
  ctx.quadraticCurveTo(-0.4, -38.8, 4.2, -35.6);
  ctx.lineTo(5.6, -33.4); // practical archer visor tip shielding eyes
  ctx.lineTo(2.6, -33.6);
  ctx.quadraticCurveTo(-0.4, -33.8, -1.0, -30.2);
  ctx.lineTo(-2.2, -28.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer tailored icy-blue archer hood shell with compact swept-back ranger tail
  ctx.fillStyle = hf(iceBase);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-3.2, -27.6);
  ctx.quadraticCurveTo(-6.2, -27.4, -8.2, -27.0); // draped short archer hood tail resting cleanly on cloak
  ctx.quadraticCurveTo(-6.2, -32.2, -4.4, -36.2);
  ctx.quadraticCurveTo(-1.6, -39.2, 2.8, -37.2);
  ctx.quadraticCurveTo(5.2, -36.0, 6.2, -33.5); // crisp forward visor peak
  ctx.lineTo(3.6, -33.2);
  ctx.quadraticCurveTo(0.2, -34.2, -1.2, -32.6);
  ctx.quadraticCurveTo(-2.2, -30.6, -1.0, -28.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Upper sunlit pale-ice panel across hood crown
    ctx.fillStyle = iceHi;
    ctx.beginPath();
    ctx.moveTo(-3.8, -35.6);
    ctx.quadraticCurveTo(-1.2, -38.2, 2.6, -36.6);
    ctx.quadraticCurveTo(4.4, -35.6, 5.2, -34.0);
    ctx.quadraticCurveTo(2.2, -34.8, -1.6, -34.6);
    ctx.closePath();
    ctx.fill();

    // Soft frosted fabric-edge trim along visor & hood seam
    ctx.strokeStyle = furTrim;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-0.8, -28.4);
    ctx.quadraticCurveTo(-2.0, -30.8, -1.0, -32.8);
    ctx.quadraticCurveTo(0.4, -34.1, 3.7, -33.3);
    ctx.lineTo(5.7, -33.5);
    ctx.stroke();

    // Subtle stitched icy-blue brow band & geometric frost linework
    ctx.strokeStyle = icePale;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4.8, -31.8);
    ctx.lineTo(-2.4, -34.2);
    ctx.lineTo(2.4, -35.2);
    ctx.lineTo(4.8, -34.1);
    ctx.stroke();

    // Small crystalline diamond hood clasp near temple/visor
    ctx.fillStyle = frostCyan;
    ctx.strokeStyle = iceDark;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(2.9, -35.4);
    ctx.lineTo(3.8, -34.3);
    ctx.lineTo(2.9, -33.2);
    ctx.lineTo(2.0, -34.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (lvl >= 3) {
      drawFacetedGem(ctx, 3.1, -34.4, 1.35, 1.75, frostCyan, '#0284c7', '#e0f2fe', hitFlash);
    }
  }
  ctx.restore();

  // Frost Bow Draw & Release
  let drawAmount = 0;
  if (unit.animState === 'windup') {
    drawAmount = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
  } else if (unit.animState === 'attack') {
    const t = Math.max(0, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio));
    drawAmount = Math.max(0, 1 - t * 4.2);
  }
  const bowX = 8.4;
  const bowTopY = -31.6;
  const bowBotY = -10.8;
  const bowMidY = -21.2;
  const bowFlex = drawAmount * 1.5;
  const stringPullX = bowX - 1.4 - drawAmount * 5.6;

  // Bow grip arm (icy sleeve + silver bracer)
  drawRealisticArm(
    ctx,
    1.5,
    -26.2,
    4.8,
    -23.5,
    bowX + 2.8 - bowFlex * 0.5,
    bowMidY,
    iceDark,
    silver,
    RTS_MATERIALS.skin,
    2.4,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, bowX + 2.8 - bowFlex * 0.5, bowMidY, 0.05, 0.72, silver, silverHi, silverDark, frostCyan, hitFlash);

  // Sculpted frost-silver & icy-blue recurve bow
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex - 1.2, bowTopY);
  ctx.quadraticCurveTo(bowX + 6.0, bowMidY, bowX - bowFlex - 1.2, bowBotY);
  ctx.stroke();

  ctx.strokeStyle = hf(iceBase);
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex - 1.2, bowTopY);
  ctx.quadraticCurveTo(bowX + 6.0, bowMidY, bowX - bowFlex - 1.2, bowBotY);
  ctx.stroke();

  ctx.strokeStyle = hf(silver);
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex - 1.0, bowTopY + 1.0);
  ctx.quadraticCurveTo(bowX + 5.7, bowMidY, bowX - bowFlex - 1.0, bowBotY - 1.0);
  ctx.stroke();

  // Frosted crystalline limb tips, delicate cyan inlay & icy leather grip wrap
  if (!hitFlash) {
    ctx.strokeStyle = frostCyan;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(bowX - bowFlex - 1.2, bowTopY);
    ctx.quadraticCurveTo(bowX + 2.1, bowTopY + 3.4, bowX + 2.9, bowMidY - 5.2);
    ctx.moveTo(bowX - bowFlex - 1.2, bowBotY);
    ctx.quadraticCurveTo(bowX + 2.1, bowBotY - 3.4, bowX + 2.9, bowMidY + 5.2);
    ctx.stroke();

    // Small pointed frost crystal nocks at top & bottom bow tips
    ctx.fillStyle = icePale;
    ctx.strokeStyle = iceDark;
    ctx.lineWidth = 0.65;
    for (const [tx, ty, dy] of [
      [bowX - bowFlex - 1.2, bowTopY, -1],
      [bowX - bowFlex - 1.2, bowBotY, 1],
    ] as [number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.2, ty + dy * 1.4);
      ctx.lineTo(tx + 0.6, ty - dy * 1.8);
      ctx.lineTo(tx + 1.8, ty + dy * 1.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Wrapped dark icy-blue grip with pale silver binding
    drawWrappedGrip(ctx, bowX + 2.8 - bowFlex * 0.5, bowMidY - 2.8, bowX + 2.8 - bowFlex * 0.5, bowMidY + 2.8, 2.7, iceDark, silverHi, silver, hitFlash);
  }

  // Bowed icy string
  ctx.strokeStyle = hf('#e0f2fe');
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(bowX - bowFlex - 1.0, bowTopY + 0.5);
  ctx.lineTo(stringPullX, bowMidY);
  ctx.lineTo(bowX - bowFlex - 1.0, bowBotY - 0.5);
  ctx.stroke();

  // Drawing arm
  drawRealisticArm(
    ctx,
    -1.0,
    -25.8,
    0.8,
    -22.4,
    stringPullX,
    bowMidY,
    iceBase,
    silver,
    RTS_MATERIALS.skin,
    2.3,
    hitFlash
  );
  drawArticulatedGauntlet(ctx, stringPullX, bowMidY, 0.0, 0.7, iceBase, silverHi, iceDark, frostCyan, hitFlash);

  const isAbsoluteZeroAnim = unit.abilityAnimKind === 'absolute_zero' && unit.abilityAnimTimer > 0;

  // Frost crystal glow ring around bow tips during Absolute Zero draw
  if (!hitFlash && isAbsoluteZeroAnim && unit.animState === 'windup') {
    const charge = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    ctx.save();
    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.35 + 0.55 * charge).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bowX + 4.5, bowMidY, 5.2 + charge * 4.5, -Math.PI * 0.65, Math.PI * 0.65);
    ctx.stroke();
    ctx.restore();
  }

  // Drawn ice-tipped arrow (larger faceted glacial lance during Absolute Zero)
  if (unit.animState === 'windup') {
    if (isAbsoluteZeroAnim) {
      ctx.strokeStyle = hf('#e0f2fe');
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(stringPullX, bowMidY);
      ctx.lineTo(stringPullX + 16.5, bowMidY);
      ctx.stroke();

      ctx.fillStyle = hf('#7dd3fc');
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(stringPullX + 22.0, bowMidY);
      ctx.lineTo(stringPullX + 13.5, bowMidY - 3.6);
      ctx.lineTo(stringPullX + 15.2, bowMidY);
      ctx.lineTo(stringPullX + 13.5, bowMidY + 3.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      drawMedievalArrow(ctx, stringPullX, bowMidY, 14.5, '#bae6fd', frostCyan, '#f0f9ff', 2.0, hitFlash);
    }
  }

  // Crisp glacial release flare forward of the bow on Absolute Zero release
  if (!hitFlash && isAbsoluteZeroAnim && unit.animState === 'attack') {
    const releaseT = Math.max(
      0,
      Math.min(1, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio))
    );
    if (releaseT < 0.6) {
      const flare = 1 - releaseT / 0.6;
      ctx.save();
      ctx.globalAlpha *= flare * 0.85;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bowX + 4, bowMidY);
      ctx.lineTo(bowX + 14 + releaseT * 8, bowMidY);
      ctx.moveTo(bowX + 5, bowMidY - 2);
      ctx.lineTo(bowX + 11 + releaseT * 5, bowMidY - 6);
      ctx.moveTo(bowX + 5, bowMidY + 2);
      ctx.lineTo(bowX + 11 + releaseT * 5, bowMidY + 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Subtle icy particles emitted strictly when attacking (clean cold motes, no screen clutter)
  if (!hitFlash && (unit.animState === 'windup' || unit.animState === 'attack')) {
    const attackPhase =
      unit.animState === 'windup'
        ? Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio))
        : Math.max(0, 1 - (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio));
    const sparkleAlpha = (isAbsoluteZeroAnim ? 0.65 : 0.45) + 0.35 * attackPhase;
    ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(0.95, sparkleAlpha).toFixed(2)})`;
    const drift = (1 - attackPhase) * 3.5;

    // Three tiny crisp frost diamond motes around bow tips & arrow release
    const moteScale = isAbsoluteZeroAnim ? 1.35 : 1;
    const motes: Array<[number, number, number]> = [
      [bowX + 2.8 + drift, bowTopY + 1.5 - Math.sin(time * 7 + unit.uid) * 1.4, 1.5 * moteScale],
      [bowX + 3.2 + drift, bowBotY - 1.5 + Math.cos(time * 6 + unit.uid) * 1.4, 1.3 * moteScale],
      [bowX + 7.0 + drift * 1.4, bowMidY + Math.sin(time * 9 + unit.uid) * 2.2, 1.7 * moteScale],
    ];
    for (const [mx, my, r] of motes) {
      ctx.beginPath();
      ctx.moveTo(mx, my - r);
      ctx.lineTo(mx + r * 0.75, my);
      ctx.lineTo(mx, my + r);
      ctx.lineTo(mx - r * 0.75, my);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 23. PALADIN — Heavily armored holy knight with cape, crowned helm & shield */
/* -------------------------------------------------------------------------- */
function drawPaladin({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'medium');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const palLean =
    unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.11 : attackVariant === 2 ? -0.05 : -0.06) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.11 : attackVariant === 2 ? -0.05 : -0.06) * vm.coil +
          (attackVariant === 1 ? 0.13 : attackVariant === 2 ? 0.12 : 0.08) * vm.snap
        : 0;

  const plate = lvl >= 4 ? '#dbe4ee' : '#b2becd';
  const plateHi = '#f8fafc';
  const plateMid = '#8e9cad';
  const plateDark = '#434d5b';
  const gold = lvl >= 5 ? '#f5c542' : '#d9a43b';
  const goldHi = '#fef08a';
  const goldDark = '#926614';
  const ivory = '#f5f2ea';
  const ivoryShade = '#cfc9b9';
  const steelDeep = '#27303c';

  ctx.save();
  if (palLean !== 0) ctx.rotate(palLean);

  // Flowing ivory-and-gold knight cape (gives commanding noble silhouette distinct from Holy Tank)
  drawRealisticCloak(
    ctx,
    -5.4,
    -32.4,
    -12.8 - Math.abs(stride) * 2.2,
    -8.0,
    11.4,
    ivory,
    ivoryShade,
    gold,
    hitFlash
  );
  drawClothFolds(ctx, -11.4 - Math.abs(stride) * 1.8, -4.4, -29.0, -9.8, 3, 'rgba(255, 255, 255, 0.42)', 'rgba(148, 163, 184, 0.45)', hitFlash);

  // Heavy articulated steel sabatons, thigh cuisses & greaves with gilded knee poleyns
  drawRealisticLeg(
    ctx,
    -3.7,
    -18.0,
    -4.9 - stride * 4.2,
    0,
    plateDark,
    plate,
    plateDark,
    4.4,
    3.7,
    gold,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    3.7,
    -18.0,
    4.9 + stride * 4.2,
    0,
    plate,
    plateHi,
    plateDark,
    4.4,
    3.7,
    gold,
    hitFlash
  );
  if (!hitFlash) {
    // Sculpted knee poleyn armor caps with gold border
    for (const [kx, off] of [[-4.1, -stride * 1.9], [4.1, stride * 1.9]] as [number, number][]) {
      ctx.fillStyle = kx < 0 ? plate : plateHi;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(kx - 2.3 + off, -10.8);
      ctx.lineTo(kx + off, -12.8);
      ctx.lineTo(kx + 2.3 + off, -10.8);
      ctx.lineTo(kx + 1.8 + off, -8.4);
      ctx.lineTo(kx - 1.8 + off, -8.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Chainmail hauberk skirt & overlapping layered steel/gold hip tassets
  ctx.fillStyle = hf(RTS_MATERIALS.mail);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.fillRect(-7.2, -19.6, 14.4, 5.8);
  ctx.strokeRect(-7.2, -19.6, 14.4, 5.8);
  if (!hitFlash) drawChainmailTexture(ctx, -6.8, -19.0, 13.6, 4.9);

  for (const side of [-1, 1] as number[]) {
    ctx.fillStyle = hf(side < 0 ? plateMid : plate);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(side * 2.8, -19.0);
    ctx.lineTo(side * 7.8, -19.4);
    ctx.lineTo(side * 8.4, -12.6);
    ctx.lineTo(side * 3.2, -13.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      drawRivetRow(ctx, side * 3.8, -18.0, side * 6.8, -18.2, 2, 0.46, gold, goldHi, false);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(side * 3.4, -14.2);
      ctx.lineTo(side * 8.0, -13.4);
      ctx.moveTo(side * 3.2, -16.8);
      ctx.lineTo(side * 7.6, -16.4);
      ctx.stroke();
    }
  }

  // Thicker, broader layered silver-steel cuirass + gilded pectoral trim & white holy surcoat
  drawTaperedTorso(ctx, -34.2, -18.2, 7.6, 6.2, plate, plateHi, plateDark, hitFlash);
  if (!hitFlash) {
    // Upper chest steel reinforcement bevel plate
    ctx.fillStyle = plateHi;
    ctx.strokeStyle = plateDark;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-6.6, -32.0);
    ctx.lineTo(0, -30.2);
    ctx.lineTo(6.6, -32.0);
    ctx.lineTo(5.8, -26.4);
    ctx.lineTo(0, -24.8);
    ctx.lineTo(-5.8, -26.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  drawArmorFiligree(ctx, 0, -33.2, 6.5, 9.2, gold, hitFlash);
  drawTaperedTorso(ctx, -32.4, -18.2, 3.8, 3.2, ivory, '#ffffff', ivoryShade, hitFlash);

  if (!hitFlash) {
    // Gold radiant cross emblem on surcoat
    ctx.fillStyle = gold;
    ctx.fillRect(-0.95, -31.8, 1.9, 12.2);
    ctx.fillRect(-3.4, -28.4, 6.8, 1.8);
    ctx.fillStyle = goldHi;
    ctx.fillRect(-0.4, -31.4, 0.7, 11.4);
  }
  // High armored protective gorget neck guard
  ctx.fillStyle = hf(plate);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.8, -34.4);
  ctx.lineTo(5.8, -34.4);
  ctx.lineTo(4.8, -31.6);
  ctx.lineTo(0, -30.4);
  ctx.lineTo(-4.8, -31.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-5.0, -33.6);
    ctx.lineTo(5.0, -33.6);
    ctx.stroke();
  }
  drawEngravedBelt(ctx, -6.7, -19.8, 13.4, 2.5, goldDark, gold, hitFlash, 'none');

  // Substantial 3-lame fluted silver & gold knight pauldrons wrapping over shoulders
  drawRealisticPauldron(ctx, -7.6, -32.4, 5.4, 3.8, 3, plate, plateHi, plateDark, gold, hitFlash);
  drawRealisticPauldron(ctx, 7.6, -32.4, 5.4, 3.8, 3, plate, plateHi, plateDark, gold, hitFlash);
  drawRivetRow(ctx, -10.2, -31.8, -5.0, -31.8, 3, 0.46, gold, goldHi, hitFlash);
  drawRivetRow(ctx, 5.0, -31.8, 10.2, -31.8, 3, 0.46, gold, goldHi, hitFlash);
  drawRivetRow(ctx, -3.6, -32.4, 3.6, -32.4, 3, 0.42, gold, goldHi, hitFlash);

  // Bespoke Crowned & Winged Knight Armet Helm (keeps distinct sleek Paladin silhouette vs blocky Holy Tank)
  ctx.save();
  ctx.translate(0.2, -37.6);
  ctx.scale(1.46, 1.46);

  // Swept wing crest at helm side (Lv.2+ silver wings, Lv.4+ gilded crest)
  if (lvl >= 2) {
    ctx.fillStyle = hf(lvl >= 4 ? gold : plateHi);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.78;
    ctx.beginPath();
    ctx.moveTo(-2.0, -1.8);
    ctx.lineTo(-7.4, -6.0);
    ctx.lineTo(-5.0, -2.0);
    ctx.lineTo(-6.8, -0.4);
    ctx.lineTo(-2.2, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Pointed knightly armet skull + visor + reinforced bevor
  ctx.fillStyle = hf(plate);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.94;
  ctx.beginPath();
  ctx.moveTo(-4.8, 3.3);
  ctx.lineTo(-4.5, -1.9);
  ctx.quadraticCurveTo(-1.0, -6.4, 3.1, -3.5);
  ctx.lineTo(5.8, 0.2);
  ctx.lineTo(3.7, 3.5);
  ctx.lineTo(-0.5, 4.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = plateHi;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-3.1, -2.6);
    ctx.quadraticCurveTo(0, -5.0, 2.6, -3.1);
    ctx.stroke();

    ctx.fillStyle = RTS_INK;
    ctx.fillRect(0.6, -1.2, 3.9, 1.3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(2.1, -0.95, 1.35, 0.75);

    ctx.fillStyle = gold;
    ctx.fillRect(-4.4, -2.6, 7.8, 1.35);
    ctx.fillRect(1.6, -3.9, 1.25, 6.4);
  }
  ctx.restore();

  // Refined Sleeker Paladin Arming Sword (slightly thinner, balanced elegant proportions!)
  const palSwordRot =
    attackVariant === 1
      ? swing * 1.24 - 0.18 * vm.env
      : attackVariant === 2
        ? swing * 0.62 + 0.25 * vm.snap
        : swing * 0.9;
  const palSwordX = attackVariant === 0 ? vm.snap * 3.8 : attackVariant === 2 ? vm.snap * 4.5 : 0;
  const palSwordY = attackVariant === 1 ? -vm.coil * 4.2 + vm.snap * 2.8 : 0;
  const palWristRot =
    attackVariant === 2
      ? 0.65 + 0.4 * vm.env
      : attackVariant === 1
        ? 0.65 - 0.23 * vm.env
        : 0.65;
  ctx.save();
  ctx.translate(3.0 + palSwordX, -27.2 + palSwordY);
  ctx.rotate(palSwordRot);
  // Thicker armored rerebrace, vambrace & steel gauntlet
  drawRealisticArm(ctx, 0, 0, 3.3, 2.9, 6.9, 1.2, plate, plateHi, plateDark, 3.4, hitFlash);
  drawArticulatedGauntlet(ctx, 6.9, 1.2, -0.45, 0.9, plate, plateHi, plateDark, gold, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = gold;
    ctx.fillRect(4.8, -0.2, 1.4, 2.8);
  }

  ctx.save();
  ctx.translate(6.9, 1.2);
  ctx.rotate(palWristRot);
  const swordLen = lvl >= 4 ? 23.8 : 21.8;
  // Slender beveled knightly arming sword blade (visibly thinner than before: 2.9u base tapering to 1.4u!)
  ctx.fillStyle = hf(plateHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.92;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-1.45, 0);
  ctx.lineTo(-1.18, -(swordLen - 4.2));
  ctx.lineTo(0, -swordLen);
  ctx.lineTo(1.18, -(swordLen - 4.2));
  ctx.lineTo(1.45, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Cool steel shaded right bevel & slender gilded fuller line
    ctx.fillStyle = '#b9c8d9';
    ctx.beginPath();
    ctx.moveTo(0, -swordLen + 0.8);
    ctx.lineTo(1.06, -(swordLen - 4.2));
    ctx.lineTo(1.3, -0.2);
    ctx.lineTo(0, -0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -1.2);
    ctx.lineTo(0, -(swordLen - 6.8));
    ctx.stroke();
  }

  // Balanced gilded crossguard with upturned tips, dark leather grip & faceted gold wheel pommel
  ctx.fillStyle = hf(gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-4.8, -0.6);
  ctx.lineTo(-3.4, 0.2);
  ctx.lineTo(3.4, 0.2);
  ctx.lineTo(4.8, -0.6);
  ctx.lineTo(4.1, 1.5);
  ctx.lineTo(-4.1, 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawWrappedGrip(ctx, 0, 1.4, 0, 5.9, 2.2, RTS_MATERIALS.leatherDark, gold, goldDark, hitFlash);
  ctx.fillStyle = hf(gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(0, 6.8, 1.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Larger, More Protective Gilded Holy Knight Heater Shield (noticeably bigger than before, distinct from Holy Tank!)
  const isDivineProtection =
    unit.abilityAnimKind === 'divine_protection' && unit.abilityAnimTimer > 0;
  const shieldBrace =
    isDivineProtection
      ? 2.2
      : unit.animState === 'attack'
        ? attackVariant === 2
          ? -1.8 * vm.coil + 7.4 * vm.snap
          : attackVariant === 1
            ? -1.0 * vm.coil - 0.8 * vm.snap
            : -1.0 * vm.coil + 1.8 * vm.snap
        : unit.animState === 'windup'
          ? (attackVariant === 2 ? -1.8 : -1.0) * vm.coil
          : 0;
  const sx = 6.8 + shieldBrace;
  const sy = -21.8;
  const shW = lvl >= 4 ? 14.8 : 13.8;
  const shH = lvl >= 4 ? 24.4 : 23.0;
  const halfW = shW * 0.5;
  const topY = -shH * 0.5;
  const botY = shH * 0.5;

  if (isDivineProtection && !hitFlash) {
    const glowRatio = Math.max(0, Math.min(1, unit.abilityAnimTimer / Math.max(0.01, unit.abilityAnimDuration)));
    ctx.save();
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.24 * glowRatio).toFixed(2)})`;
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.72 * glowRatio).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, sy, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(sx, sy);

  // Outer thick silver-steel protective rim shell
  ctx.fillStyle = hf(plateMid);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-halfW, topY + 0.8);
  ctx.quadraticCurveTo(0, topY - 1.6, halfW, topY + 0.8);
  ctx.lineTo(halfW, botY * 0.14);
  ctx.quadraticCurveTo(halfW * 0.78, botY * 0.72, 0, botY);
  ctx.quadraticCurveTo(-halfW * 0.78, botY * 0.72, -halfW, botY * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner gilded gold border + ivory/pearl curved shield face
  ctx.fillStyle = hf(ivory);
  ctx.strokeStyle = hf(gold);
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-(halfW - 1.3), topY + 1.9);
  ctx.quadraticCurveTo(0, topY - 0.2, halfW - 1.3, topY + 1.9);
  ctx.lineTo(halfW - 1.3, botY * 0.14);
  ctx.quadraticCurveTo((halfW - 1.3) * 0.76, botY * 0.68, 0, botY - 1.5);
  ctx.quadraticCurveTo(-(halfW - 1.3) * 0.76, botY * 0.68, -(halfW - 1.3), botY * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Cool pearl-silver right-half curvature shadow plane
    ctx.fillStyle = '#dde2ea';
    ctx.beginPath();
    ctx.moveTo(0, topY + 0.9);
    ctx.quadraticCurveTo((halfW - 1.6) * 0.5, topY + 1.1, halfW - 1.9, topY + 2.4);
    ctx.lineTo(halfW - 1.9, botY * 0.14);
    ctx.quadraticCurveTo((halfW - 1.9) * 0.74, botY * 0.64, 0, botY - 2.1);
    ctx.closePath();
    ctx.fill();

    // Corner silver-gold reinforcement rivets & top crest brow strip
    drawRivetRow(ctx, -(halfW - 2.3), topY + 2.9, halfW - 2.3, topY + 2.9, 3, 0.54, gold, goldHi, false);
    drawRivetRow(ctx, -(halfW - 2.3), botY * 0.12, -(halfW - 2.3), botY * 0.42, 2, 0.46, gold, goldHi, false);
    drawRivetRow(ctx, halfW - 2.3, botY * 0.12, halfW - 2.3, botY * 0.42, 2, 0.46, gold, goldHi, false);

    // Pointed bottom steel reinforcement shoe
    ctx.fillStyle = plateHi;
    ctx.strokeStyle = steelDeep;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.6, botY - 3.6);
    ctx.lineTo(0, botY);
    ctx.lineTo(2.6, botY - 3.6);
    ctx.lineTo(0, botY - 2.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central raised holy winged-cross & sunburst emblem
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, topY + 3.6);
    ctx.lineTo(0, botY - 3.8);
    ctx.moveTo(-(halfW - 3.2), -1.6);
    ctx.lineTo(halfW - 3.2, -1.6);
    ctx.stroke();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.65;
    ctx.stroke();

    // Subtle tiny diagonal sunburst rays behind emblem boss
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.9;
    for (const [dx, dy] of [[-2.9, -4.5], [2.9, -4.5], [-2.9, 1.3], [2.9, 1.3]] as [number, number][]) {
      ctx.beginPath();
      ctx.moveTo(0, -1.6);
      ctx.lineTo(dx, dy);
      ctx.stroke();
    }

    // Central faceted holy sapphire-and-gold medallion boss
    drawFacetedGem(ctx, 0, -1.6, 2.5, 2.8, '#38bdf8', '#0369a1', '#e0f2fe', hitFlash);
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, -1.6, 2.6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 24. HALBERDIER — Heavy steel infantry with Sallet+Bevor & long Halberd     */
/* -------------------------------------------------------------------------- */
function drawHalberdier({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const isSweepingCleave =
    unit.abilityAnimKind === 'sweeping_cleave' && unit.abilityAnimTimer > 0;
  const cleaveProgress = isSweepingCleave
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.01, unit.abilityAnimDuration)))
    : 0;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  // 0: horizontal polearm sweep, 1: downward axe chop, 2: forward spear thrust (zero resting snap!)
  const halberdRot = isSweepingCleave
    ? cleaveProgress < 0.43
      ? -0.34 - (cleaveProgress / 0.43) * 1.12
      : cleaveProgress < 0.72
        ? -1.46 + ((cleaveProgress - 0.43) / 0.29) * 2.68
        : 1.22 - ((cleaveProgress - 0.72) / 0.28) * 1.56
    : attackVariant === 1
      ? -0.22 + swing * 1.02 - 0.24 * vm.env
      : attackVariant === 2
        ? -0.22 + 0.14 * vm.coil + 0.16 * vm.snap
        : -0.22 + swing * 0.58;
  const baseThrust = vm.thrustNorm < 0 ? vm.thrustNorm * 3.8 : vm.thrustNorm * 7.6;
  const thrustScale = attackVariant === 2 ? 1.8 : attackVariant === 1 ? 0.55 : 1.0;
  const thrustOffset = isSweepingCleave
    ? cleaveProgress < 0.43
      ? -3.5 * (cleaveProgress / 0.43)
      : cleaveProgress < 0.72
        ? Math.sin(((cleaveProgress - 0.43) / 0.29) * Math.PI) * 8.4
        : 0
    : baseThrust * thrustScale;
  const halberdLean = isSweepingCleave
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.1 : attackVariant === 2 ? -0.05 : -0.06) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.1 : attackVariant === 2 ? -0.05 : -0.06) * vm.coil +
          (attackVariant === 1 ? 0.12 : attackVariant === 2 ? 0.1 : 0.07) * vm.snap
        : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const steel = lvl >= 4 ? '#cbd5e1' : '#8e99a6';
  const steelHi = '#e8eef5';
  const steelDark = '#434b56';
  const crimson = RTS_MATERIALS.crimsonMid; // Deep burgundy trim — NO blue surcoat, NO cape, NO shield
  const crimsonHi = RTS_MATERIALS.crimsonLight;
  const crimsonDark = RTS_MATERIALS.crimsonDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : steelHi;

  ctx.save();
  if (halberdLean !== 0) ctx.rotate(halberdLean);

  // Articulated steel greaves & sabatons
  drawRealisticLeg(
    ctx,
    -2.9,
    -17.5,
    -4.1 - stride * 4.4,
    0,
    steelDark,
    steel,
    RTS_MATERIALS.ironDark,
    3.6,
    3.0,
    steelHi,
    hitFlash
  );
  drawRealisticLeg(
    ctx,
    2.9,
    -17.5,
    4.1 + stride * 4.4,
    0,
    steel,
    steelHi,
    RTS_MATERIALS.ironDark,
    3.6,
    3.0,
    steelHi,
    hitFlash
  );

  // Burgundy arming skirt with mail fringe & articulated riveted steel tassets
  ctx.fillStyle = hf(crimsonDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-5.4, -19.2);
  ctx.lineTo(5.4, -19.2);
  ctx.lineTo(6.2, -13.2);
  ctx.lineTo(0.2, -14.2);
  ctx.lineTo(-6.2, -13.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawClothFolds(ctx, -5.2, 5.2, -18.8, -13.6, 3, 'rgba(220, 120, 120, 0.25)', 'rgba(30, 8, 12, 0.45)', hitFlash);
    drawChainmailTexture(ctx, -4.8, -18.2, 9.6, 4.0);
    // Left and right articulated plate tasset panels
    const drawTasset = (tx: number, dir: number) => {
      ctx.fillStyle = dir < 0 ? steelDark : steel;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 0.4, -18.8);
      ctx.lineTo(tx + dir * 4.2, -18.6);
      ctx.lineTo(tx + dir * 4.6, -13.9);
      ctx.lineTo(tx - dir * 0.1, -14.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lame seam + brass trim edge + rivets
      ctx.strokeStyle = steelHi;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 0.1, -16.6);
      ctx.lineTo(tx + dir * 4.1, -16.3);
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 0.1, -14.8);
      ctx.lineTo(tx + dir * 4.5, -14.1);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx + dir * 1.4, -17.9, 0.7, 0.7);
      ctx.fillRect(tx + dir * 3.1, -17.8, 0.7, 0.7);
    };
    drawTasset(-1.4, -1);
    drawTasset(1.4, 1);
  }

  // Heavy articulated steel breastplate with central ridge, placard faulds & burgundy belt
  drawTaperedTorso(ctx, -32.2, -18.0, 6.2, 4.9, steel, steelHi, steelDark, hitFlash);
  drawArmorFiligree(ctx, 0, -31.5, 5.2, 8.8, trim, hitFlash);
  if (!hitFlash) {
    // Subtle vertical breastplate keel ridge & chest specular highlight
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0.4, -30.5);
    ctx.lineTo(0.4, -22.5);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(1.8, -29.4);
    ctx.quadraticCurveTo(3.4, -26.8, 2.2, -24.4);
    ctx.stroke();
    // Segmented fauld/placard breastplate line with rivets
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-5.0, -24.2);
    ctx.quadraticCurveTo(0.2, -22.1, 5.0, -24.2);
    ctx.stroke();
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-4.7, -23.6);
    ctx.quadraticCurveTo(0.2, -21.6, 4.7, -23.6);
    ctx.stroke();
    // Small brass placard rivets & layered riveted breastplate lower fauld
    drawRivetedPlateOverlay(ctx, 0.1, -24.0, -21.2, 4.5, 4.1, steelDark, steelHi, '#2a313c', trim, 4, hitFlash);
  }
  drawEngravedBelt(ctx, -5.2, -20.0, 10.4, 2.25, crimsonDark, trim, hitFlash, 'none');

  // Steel gorget collar seating cleanly beneath helmet & bevor
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-4.4, -31.8);
  ctx.lineTo(4.6, -31.8);
  ctx.lineTo(3.9, -29.4);
  ctx.lineTo(-3.6, -29.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fluted asymmetric steel pauldrons (no shield, full shoulder armor)
  drawRealisticPauldron(ctx, -5.8, -30.8, 4.2, 2.9, lvl >= 3 ? 3 : 2, steel, steelHi, steelDark, trim, hitFlash);
  drawRealisticPauldron(ctx, 5.8, -30.8, 4.2, 2.9, lvl >= 3 ? 3 : 2, steel, steelHi, steelDark, trim, hitFlash);
  drawRivetRow(ctx, -7.8, -30.3, -3.8, -30.3, 3, 0.45, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, 3.8, -30.3, 7.8, -30.3, 3, 0.45, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, -3.0, -30.8, 3.0, -30.8, 3, 0.42, trim, '#fef3c7', hitFlash);

  // Bespoke Refined Medieval Gothic Sallet Helm & Naturally Fitted Contoured Bevor
  drawRealisticHead(ctx, 0.2, -34.5, 2.75, 3.15, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);

  // Lv.4+ swept burgundy plume crest anchored naturally at sallet apex
  if (lvl >= 4) {
    ctx.fillStyle = hf(crimsonHi);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-1.0, -42.2);
    ctx.quadraticCurveTo(-9.6, -46.2, -13.4, -39.2);
    ctx.quadraticCurveTo(-8.8, -39.6, -4.6, -40.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-2.4, -42.4);
      ctx.quadraticCurveTo(-8.0, -44.2, -11.4, -39.9);
      ctx.stroke();
    }
  }

  // Contoured Bevor chin-and-throat guard fitted smoothly to jawline
  ctx.fillStyle = hf(steelDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-3.9, -34.4);
  ctx.quadraticCurveTo(-3.2, -31.0, -0.4, -29.8);
  ctx.lineTo(4.0, -30.0);
  ctx.quadraticCurveTo(6.0, -30.9, 6.2, -33.4);
  ctx.lineTo(2.4, -34.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Beveled front steel facet on bevor + rim highlight + rivets
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(0.2, -33.8);
    ctx.lineTo(5.8, -33.1);
    ctx.quadraticCurveTo(5.5, -31.1, 3.7, -30.4);
    ctx.lineTo(0.0, -30.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.2, -33.6);
    ctx.lineTo(5.6, -33.0);
    ctx.stroke();
    ctx.fillStyle = trim;
    ctx.fillRect(-1.8, -31.9, 0.75, 0.75);
    ctx.fillRect(4.3, -32.3, 0.75, 0.75);
  }

  // Refined Gothic Sallet Skull Dome + Swept Articulated Rear Tail + Visor Brow
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-11.4, -33.2); // elongated swept Gothic sallet rear tail tip
  ctx.quadraticCurveTo(-7.8, -34.4, -6.2, -37.2);
  ctx.quadraticCurveTo(-5.8, -42.4, 0.2, -43.0); // clean domed skull crest
  ctx.quadraticCurveTo(5.5, -42.6, 6.6, -37.0); // smooth sloping brow
  ctx.lineTo(7.4, -35.4); // clean subtle angled visor lip
  ctx.lineTo(2.4, -35.0);
  ctx.lineTo(-4.8, -34.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Upper specular dome steel plate + central comb ridge
    ctx.fillStyle = steelHi;
    ctx.beginPath();
    ctx.moveTo(-5.4, -38.6);
    ctx.quadraticCurveTo(-4.4, -41.9, 0.3, -42.5);
    ctx.quadraticCurveTo(4.2, -42.1, 5.4, -38.1);
    ctx.quadraticCurveTo(1.2, -38.4, -5.4, -38.6);
    ctx.closePath();
    ctx.fill();
    // Crisp dark rear shadow underside along tail
    ctx.fillStyle = steelDark;
    ctx.beginPath();
    ctx.moveTo(-10.8, -33.5);
    ctx.quadraticCurveTo(-7.4, -34.4, -5.8, -36.8);
    ctx.lineTo(-4.6, -34.6);
    ctx.closePath();
    ctx.fill();
    // Articulated tail lame seam
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-8.4, -34.2);
    ctx.lineTo(-6.2, -36.4);
    ctx.stroke();
    // Sleek dark recessed ocular visor slit with subtle warm glint
    ctx.fillStyle = '#090e16';
    ctx.beginPath();
    ctx.moveTo(-0.2, -35.3);
    ctx.lineTo(6.9, -35.2);
    ctx.lineTo(6.6, -34.0);
    ctx.lineTo(-0.4, -34.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.fillRect(2.6, -34.85, 2.2, 0.45);
    // Brass/silver brow trim border & side rivets
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-4.8, -35.8);
    ctx.quadraticCurveTo(1.4, -36.5, 7.0, -35.5);
    ctx.stroke();
    ctx.fillStyle = trim;
    ctx.fillRect(-3.6, -35.9, 0.85, 0.85);
    ctx.fillRect(-6.0, -35.0, 0.8, 0.8);
    // Dome crest specular highlight
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.6, -41.4);
    ctx.quadraticCurveTo(1.2, -42.2, 4.2, -39.6);
    ctx.stroke();
  }

  // Helper to draw sculpted articulated gauntleted hand wrapped directly around polearm shaft
  const drawGauntletGrip = (gx: number, gy: number, baseSteel: string, hiSteel: string) => {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(-0.06);
    // Palm backing
    ctx.fillStyle = hf(baseSteel);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-2.3, -2.0, 4.6, 4.0, 1.2);
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      // Three segmented armored knuckle plates curling naturally over the shaft
      ctx.fillStyle = hiSteel;
      ctx.beginPath();
      ctx.roundRect(-1.7, -1.65, 3.4, 1.3, 0.5);
      ctx.fill();
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-0.5, -1.65);
      ctx.lineTo(-0.5, 1.65);
      ctx.moveTo(0.7, -1.65);
      ctx.lineTo(0.7, 1.65);
      ctx.stroke();
      // Flared wrist cuff rim
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-2.0, -1.5);
      ctx.lineTo(-2.0, 1.5);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Long Two-Handed Halberd Polearm with readable chop-and-lunge swing (or wide Sweeping Cleave arc)
  ctx.save();
  ctx.translate(thrustOffset, -24.5);
  ctx.rotate(halberdRot);

  // Proportionate long seasoned ash shaft (~68px total span from -23.5 butt-spike to +47 tip)
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 2.0);
  ctx.lineTo(32, -2.0);
  ctx.stroke();

  ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-20, 2.0);
  ctx.lineTo(32, -2.0);
  ctx.stroke();

  if (!hitFlash) {
    // Wood grain highlight along upper edge of ash shaft
    ctx.strokeStyle = RTS_MATERIALS.woodLight;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-16, 1.1);
    ctx.lineTo(-6, 0.3);
    ctx.moveTo(13, -1.1);
    ctx.lineTo(23, -1.9);
    ctx.stroke();
  }

  // Iron butt-cap counterweight with brass ferrule ring
  ctx.fillStyle = hf(steelDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-20, 2.0);
  ctx.lineTo(-24.0, 2.4);
  ctx.lineTo(-19.5, 0.6);
  ctx.lineTo(-18.2, 2.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson polearm tassel at Lv.3+
  if (lvl >= 3 && !hitFlash) {
    ctx.fillStyle = crimsonHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(23.5, -1.2);
    ctx.lineTo(19.0, 4.4);
    ctx.lineTo(21.8, 3.6);
    ctx.lineTo(24.0, 4.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 1. Tall sharp apex spear spike with crisp diamond bevel ridge
  ctx.fillStyle = hf(steelHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(30.0, -4.5);
  ctx.lineTo(47.8, -2.8);
  ctx.lineTo(30.6, 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(30.6, -2.0);
    ctx.lineTo(46.8, -2.7);
    ctx.lineTo(30.6, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(31.2, -3.5);
    ctx.lineTo(45.2, -2.85);
    ctx.stroke();
  }

  // 2. Prominent curved halberd crescent axe blade (forward/down edge)
  ctx.fillStyle = hf(steelHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.02;
  ctx.beginPath();
  ctx.moveTo(23.8, -1.2);
  ctx.quadraticCurveTo(19.6, 10.2, 31.8, 13.4);
  ctx.quadraticCurveTo(35.4, 5.6, 31.0, -1.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Mid-steel inner recess separating polished axe edge
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(24.4, -0.4);
    ctx.quadraticCurveTo(22.0, 7.6, 29.5, 10.6);
    ctx.quadraticCurveTo(30.6, 4.4, 29.4, -0.8);
    ctx.closePath();
    ctx.fill();
    // Subtle engraved fuller notch
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(26.6, 1.4);
    ctx.quadraticCurveTo(26.2, 5.6, 28.4, 8.6);
    ctx.stroke();
    // Beveled shiny axe cutting edge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(30.8, 12.1);
    ctx.quadraticCurveTo(33.7, 5.2, 30.6, -0.6);
    ctx.stroke();
  }

  // 3. Rear armour-piercing beak fluke with bevel edge
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(24.6, -2.2);
  ctx.lineTo(22.0, -11.0);
  ctx.lineTo(30.0, -2.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(25.2, -3.2);
    ctx.lineTo(22.8, -9.6);
    ctx.stroke();
  }

  // Extended brass/steel socket langets with rivets + double leather grip wraps
  ctx.fillStyle = hf(trim);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(19.6, -2.7, 11.6, 2.5, 0.5);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawRivetRow(ctx, 21.0, -1.5, 29.5, -1.7, 4, 0.48, RTS_INK, steelHi, hitFlash);
    // Rear leather cord-wrapped grip under left gauntlet
    drawWrappedGrip(ctx, -4.0, 0.75, 2.4, 0.25, 2.8, RTS_MATERIALS.leatherDark, '#ab703f', trim, hitFlash);
    // Forward leather cord-wrapped grip under lead gauntlet
    drawWrappedGrip(ctx, 6.8, -0.1, 13.4, -0.6, 2.8, RTS_MATERIALS.leatherDark, '#ab703f', trim, hitFlash);
  }

  // Rear armored arm anatomically connected from shoulder to wrist + sculpted gauntlet gripping shaft
  drawRealisticArm(
    ctx,
    -3.8,
    -4.8,
    -2.9,
    -1.0,
    -1.2,
    0.6,
    steelDark,
    steel,
    steelDark,
    2.6,
    hitFlash
  );
  if (!hitFlash) {
    // Articulated elbow couter plate
    ctx.fillStyle = steelHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(-2.9, -1.0, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawGauntletGrip(-1.1, 0.6, steelDark, steel);

  // Lead armored arm anatomically connected from shoulder to wrist + sculpted gauntlet gripping shaft
  drawRealisticArm(
    ctx,
    2.8,
    -4.8,
    6.2,
    -1.6,
    10.0,
    -0.35,
    steel,
    steelHi,
    steelDark,
    2.7,
    hitFlash
  );
  if (!hitFlash) {
    ctx.fillStyle = steelHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(6.2, -1.6, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawGauntletGrip(10.0, -0.35, steel, steelHi);

  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 25. HAMMER WARRIOR — Heavy steel juggernaut with two-handed Forge Warhammer*/
/* -------------------------------------------------------------------------- */
function drawHammerWarrior({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const isGroundSlam = unit.abilityAnimKind === 'ground_slam' && unit.abilityAnimTimer > 0;
  const slamProgress = isGroundSlam
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  // 0: overhead hammer strike, 1: sideways hammer swing, 2: downward crushing smash (zero resting snap!)
  let hammerAngle =
    attackVariant === 1
      ? -0.22 + 0.17 * vm.env + swing * 0.65 + vm.snap * 0.42
      : attackVariant === 2
        ? -0.22 - vm.coil * 1.45 + vm.snap * 1.55
        : -0.22 + swing * 1.06;
  let hammerShiftX = isGroundSlam ? 0 : attackVariant === 1 ? vm.snap * 6.2 : 0;
  let hammerShiftY = isGroundSlam ? 0 : attackVariant === 2 ? -vm.coil * 5.0 + vm.snap * 4.2 : 0;
  let bodyLean =
    unit.animState === 'windup'
      ? (attackVariant === 2 ? -0.14 : -0.06) * vm.coil
      : unit.animState === 'attack'
        ? attackVariant === 2
          ? -0.14 * vm.coil + 0.18 * vm.snap
          : attackVariant === 1
            ? -0.06 * vm.coil + 0.12 * vm.snap
            : -0.06 * vm.coil + 0.08 * vm.snap
        : 0;
  if (isGroundSlam) {
    hammerShiftX = 0;
    hammerShiftY = 0;
    if (slamProgress < 0.53) {
      const p = slamProgress / 0.53;
      const raise = Math.sin(p * Math.PI * 0.5);
      hammerAngle = -0.25 - raise * 1.55;
      bodyLean = -0.11 * raise;
    } else {
      const p = (slamProgress - 0.53) / 0.47;
      const drop = Math.sin(Math.min(1, p * 1.65) * Math.PI * 0.5);
      hammerAngle = -1.8 + drop * 2.65;
      bodyLean = 0.14 * drop;
    }
  }

  const iron = lvl >= 4 ? '#9aa5b4' : '#647080';
  const ironHi = '#d6e0ec';
  const ironDark = '#2d343e';
  const cloth = RTS_MATERIALS.blueDark;
  const trim = lvl >= 5 ? RTS_MATERIALS.bronzeLight : lvl >= 3 ? RTS_MATERIALS.bronzeMid : '#94a3b8';
  // Restrained, thin yellow-gold rim & micro-detail accent (not dominant yellow or bright glow)
  const goldAccent = '#e5be3b';
  const goldRim = 'rgba(245, 214, 96, 0.72)';

  ctx.save();
  if (bodyLean !== 0) ctx.rotate(bodyLean);

  // Slightly thicker articulated armored leg greaves & sabatons
  drawRealisticLeg(ctx, -3.4, -17.6, -4.5 - stride * 4.0, 0, ironDark, iron, ironDark, 4.3, 3.6, ironHi, hitFlash);
  drawRealisticLeg(ctx, 3.4, -17.6, 4.5 + stride * 4.0, 0, iron, ironHi, ironDark, 4.3, 3.6, trim, hitFlash);
  if (!hitFlash) {
    // Thin controlled gold rim tucked cleanly along lead shin plate edge
    ctx.strokeStyle = goldRim;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(4.9 + stride * 2.1, -10.8);
    ctx.lineTo(5.1 + stride * 3.1, -5.2);
    ctx.stroke();
  }

  // Chainmail skirt + layered steel hip tassets
  ctx.fillStyle = hf(cloth);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.fillRect(-6.2, -19.2, 12.4, 5.4);
  ctx.strokeRect(-6.2, -19.2, 12.4, 5.4);
  if (!hitFlash) drawChainmailTexture(ctx, -5.6, -18.5, 11.2, 4.2);
  drawFacetedRect(ctx, -6.9, -19.0, 3.4, 4.8, hf(iron), hf(ironHi), hf(ironDark), RTS_INK, 0.85);
  drawFacetedRect(ctx, 3.5, -19.0, 3.4, 4.8, hf(iron), hf(ironHi), hf(ironDark), RTS_INK, 0.85);
  if (!hitFlash) {
    // Subtle yellow-gold rim & micro-rivet on outer hip tassets
    ctx.strokeStyle = goldRim;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(-6.9, -14.2);
    ctx.lineTo(-6.9, -19.0);
    ctx.lineTo(-4.4, -19.0);
    ctx.moveTo(4.4, -19.0);
    ctx.lineTo(6.9, -19.0);
    ctx.lineTo(6.9, -14.2);
    ctx.stroke();
  }

  // Modestly thicker layered steel cuirass with riveted chest plate & engraved trim
  drawTaperedTorso(ctx, -32.8, -18.0, 7.2, 5.7, iron, ironHi, ironDark, hitFlash);
  if (!hitFlash) {
    drawFacetedRect(ctx, -5.4, -30.8, 10.8, 6.2, iron, ironHi, ironDark, RTS_INK, 1.1);
    drawRivetedPlateOverlay(ctx, 0, -24.4, -21.2, 4.9, 4.4, ironDark, ironHi, '#1b2029', goldAccent, 4, hitFlash);
    ctx.strokeStyle = ironDark;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-5.8, -24.4);
    ctx.lineTo(5.8, -24.4);
    ctx.stroke();
    // Controlled thin yellow-gold bevel highlight & tiny chest plate rivets (preserved!)
    ctx.strokeStyle = goldRim;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-5.0, -30.8);
    ctx.lineTo(5.4, -30.8);
    ctx.lineTo(5.4, -26.4);
    ctx.stroke();
    drawRivetRow(ctx, -3.6, -28.8, 3.6, -28.8, 2, 0.56, goldAccent, '#fef08a', hitFlash);
  }
  drawArmorFiligree(ctx, 0, -31.8, 6.0, 8.8, trim, hitFlash);
  drawEngravedBelt(ctx, -6.0, -20.0, 12.0, 2.5, ironDark, trim, hitFlash, 'left');
  if (!hitFlash) {
    ctx.fillStyle = goldAccent;
    ctx.fillRect(-0.8, -19.5, 1.6, 1.4);
  }

  // Heavy multi-lame forge pauldrons (modestly fuller)
  drawRealisticPauldron(ctx, -7.0, -31.4, 4.9, 3.4, 3, iron, ironHi, ironDark, trim, hitFlash);
  drawRealisticPauldron(ctx, 7.0, -31.4, 4.9, 3.4, 3, iron, ironHi, ironDark, trim, hitFlash);
  if (!hitFlash) {
    drawRivetRow(ctx, -9.2, -30.8, -4.8, -30.8, 3, 0.46, goldAccent, '#fef08a', hitFlash);
    drawRivetRow(ctx, 4.8, -30.8, 9.2, -30.8, 3, 0.46, goldAccent, '#fef08a', hitFlash);
    // Thin yellow-gold rim-light tucked snugly along upper pauldron ridge curves
    ctx.strokeStyle = goldRim;
    ctx.lineWidth = 0.78;
    ctx.beginPath();
    ctx.arc(-7.0, -31.1, 4.35, Math.PI * 1.12, Math.PI * 1.62);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7.0, -31.1, 4.35, Math.PI * 1.38, Math.PI * 1.88);
    ctx.stroke();
  }

  // Barbute / heavy iron helm with twin brow horns at Lv.3+
  drawRealisticHead(ctx, 0.2, -34.9, 3.05, 3.45, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  drawRealisticHelmet(ctx, 0.2, -35.9, 'barbute', 1.09, iron, ironHi, ironDark, trim, true, hitFlash);
  if (!hitFlash) {
    // Thin yellow-gold crown edge glint & subtle brow rim tick on helm
    ctx.strokeStyle = goldRim;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.arc(0.2, -37.2, 5.1, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }

  if (lvl >= 3) {
    ctx.fillStyle = hf(trim);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 5.2, -39.9);
      ctx.quadraticCurveTo(side * 9.5, -44.2, side * 7.6, -48.1);
      ctx.lineTo(side * 3.4, -41.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Modestly Larger & Better Detailed Two-Handed Forge Warhammer
  ctx.save();
  ctx.translate(1.5 + hammerShiftX, -25.5 + hammerShiftY);
  ctx.rotate(hammerAngle);

  // Thicker iron-shod oak haft with brass pommel & leather grip wrap
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 5.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.6, 6.8);
  ctx.lineTo(15.2, -24.0);
  ctx.stroke();
  ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
  ctx.lineWidth = 3.1;
  ctx.stroke();
  if (!hitFlash) {
    drawWrappedGrip(ctx, 0.2, -0.6, 7.4, -12.0, 3.2, RTS_MATERIALS.leatherDark, '#ab703f', trim, hitFlash);
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(-4.7, 7.0, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = goldAccent;
    ctx.beginPath();
    ctx.arc(-5.1, 6.5, 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Modestly Larger Heavy Steel Warhammer Head (~18% bigger) + Sharper Armor-Piercing Rear Spike
  ctx.save();
  ctx.translate(14.5, -22.6);
  ctx.rotate(0.56);

  if (isGroundSlam && !hitFlash) {
    const auraAlpha = slamProgress < 0.53 ? 0.3 + slamProgress * 0.8 : Math.max(0, 1 - (slamProgress - 0.53) * 2);
    ctx.fillStyle = `rgba(251, 191, 36, ${(auraAlpha * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(2.5, 0, 14.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iron collar ferrule binding haft to head
  ctx.fillStyle = hf(ironDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(-2.6, 4.8, 5.2, 3.6);
  ctx.strokeRect(-2.6, 4.8, 5.2, 3.6);

  // Rear armor-piercing spike fluke
  ctx.fillStyle = hf(ironHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-7.2, -2.5);
  ctx.lineTo(-15.6, 0.0);
  ctx.lineTo(-7.2, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Broad faceted steel hammerhead block with bevel plates & side rivets
  drawFacetedRect(ctx, -7.8, -6.3, 18.4, 12.6, hf(iron), hf(ironHi), hf(ironDark), RTS_INK, 1.5);
  // Central reinforcing band (steel/iron-led with existing trim)
  ctx.fillStyle = hf(trim);
  ctx.fillRect(-1.8, -6.6, 3.6, 13.2);
  ctx.strokeRect(-1.8, -6.6, 3.6, 13.2);
  // Flanged impact face
  ctx.fillStyle = hf(trim);
  ctx.fillRect(8.8, -7.0, 3.2, 14.0);
  ctx.strokeRect(8.8, -7.0, 3.2, 14.0);
  if (!hitFlash) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(9.7, -5.8);
    ctx.lineTo(9.7, 5.8);
    ctx.moveTo(-6.4, -4.6);
    ctx.lineTo(7.4, -4.6);
    ctx.stroke();
    drawRivetRow(ctx, -4.9, -2.9, -4.9, 2.9, 2, 0.56, ironHi, '#ffffff', hitFlash);
    // Tiny, restrained yellow-gold inlays only (hammer stays distinctly iron/steel with yellow accents!)
    ctx.strokeStyle = goldAccent;
    ctx.lineWidth = 0.78;
    ctx.beginPath();
    ctx.moveTo(-2.3, 6.6);
    ctx.lineTo(2.3, 6.6);
    ctx.moveTo(11.4, -5.8);
    ctx.lineTo(11.4, 5.8);
    ctx.stroke();
    drawRivetRow(ctx, 0.0, -3.9, 0.0, 3.9, 2, 0.56, goldAccent, '#fef08a', hitFlash);
    drawRivetRow(ctx, 10.4, -4.2, 10.4, 4.2, 3, 0.46, goldAccent, '#fef08a', hitFlash);
  }
  ctx.restore();

  // Two-handed armored gauntlet grip arms
  drawRealisticArm(ctx, -4.5, -3.5, -1.8, 1.2, 1.8, -2.5, ironDark, iron, ironDark, 3.1, hitFlash);
  drawArticulatedGauntlet(ctx, 1.8, -2.5, -0.95, 0.92, ironDark, ironHi, '#1b2029', goldAccent, hitFlash);
  drawRealisticArm(ctx, 3.5, -3.5, 5.2, -5.8, 6.8, -10.0, iron, ironHi, ironDark, 3.2, hitFlash);
  drawArticulatedGauntlet(ctx, 6.8, -10.0, -1.02, 0.95, iron, ironHi, ironDark, goldAccent, hitFlash);
  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 26. AXE PAW WARRIOR — Heavy beast-mantled brawler with twin axe-paw blades */
/* -------------------------------------------------------------------------- */
function drawBearPaws({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const isWhirlwind = unit.abilityAnimKind === 'savage_whirlwind' && unit.abilityAnimTimer > 0;
  const whirlProgress = isWhirlwind
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'medium');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const bearLean = isWhirlwind
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.14 : attackVariant === 2 ? -0.06 : -0.08) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.14 : attackVariant === 2 ? -0.06 : -0.08) * vm.coil +
          (attackVariant === 1 ? 0.18 : attackVariant === 2 ? 0.14 : 0.1) * vm.snap
        : 0;

  const fur = '#5c3f2a';
  const furHi = '#916745';
  const furDark = '#2d1c11';
  const leather = isWhirlwind ? '#7f1d1d' : '#6f2325';
  const leatherHi = isWhirlwind ? '#b91c1c' : '#a8363a';
  const iron = '#5c6675';
  const ironDark = '#29303b';
  const trim = lvl >= 4 ? RTS_MATERIALS.bronzeLight : '#c97b28';

  ctx.save();
  if (isWhirlwind) {
    const spinScale = Math.cos(whirlProgress * Math.PI * 4);
    ctx.scale(Math.abs(spinScale) < 0.28 ? (spinScale < 0 ? -0.28 : 0.28) : spinScale, 1);
  } else if (bearLean !== 0) {
    ctx.rotate(bearLean);
  }

  // Heavy fur-trimmed beast-warrior legs & iron-capped war boots
  drawRealisticLeg(ctx, -3.3, -17.2, -4.6 - stride * 5.2, 0, furDark, leather, '#2a1a12', 4.4, 3.6, iron, hitFlash);
  drawRealisticLeg(ctx, 3.3, -17.2, 4.6 + stride * 5.2, 0, fur, leather, '#2a1a12', 4.4, 3.6, trim, hitFlash);

  // Layered studded leather-and-fur battle kilt
  ctx.fillStyle = hf(furDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-6.4, -18.5);
  ctx.lineTo(6.4, -18.5);
  ctx.lineTo(7.4, -12.6);
  ctx.lineTo(2.8, -14.0);
  ctx.lineTo(0.0, -12.4);
  ctx.lineTo(-2.8, -14.0);
  ctx.lineTo(-7.4, -12.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawClothFolds(ctx, -5.8, 5.8, -18.0, -13.4, 3, 'rgba(145, 103, 69, 0.42)', 'rgba(20, 12, 8, 0.5)', hitFlash);
    ctx.fillStyle = furHi;
    ctx.fillRect(-6.0, -14.8, 3.0, 1.8);
    ctx.fillRect(3.0, -14.8, 3.0, 1.8);
    drawRivetRow(ctx, -4.6, -16.6, 4.6, -16.6, 4, 0.54, trim, '#fef3c7', hitFlash);
  }

  // Broad powerful beast-warrior torso with layered crimson leather & iron harness
  drawTaperedTorso(ctx, -32.2, -16.8, 7.4, 5.6, leather, leatherHi, furDark, hitFlash);
  if (!hitFlash) {
    // Central iron breastplate reinforcement with riveted plate overlay
    drawFacetedRect(ctx, -4.6, -29.8, 9.2, 6.4, ironDark, '#8b97a8', '#1b2029', RTS_INK, 1.1);
    drawRivetedPlateOverlay(ctx, 0, -29.2, -24.2, 4.1, 3.8, ironDark, '#8b97a8', '#1b2029', trim, 4, hitFlash);
    // Heavy stitched diagonal leather harness straps & bronze claw-clasp boss
    drawStitchedStrap(ctx, -6.0, -30.4, 5.6, -18.6, 2.2, '#5e2c1c', trim, '#f3d7a8', trim, hitFlash);
    drawStitchedStrap(ctx, 6.0, -30.4, -5.6, -18.6, 2.2, '#5e2c1c', trim, '#f3d7a8', undefined, hitFlash);
    ctx.fillStyle = trim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, -24.5, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(-0.5, -25.0, 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  drawEngravedBelt(ctx, -6.2, -19.4, 12.4, 2.5, furDark, trim, hitFlash, 'both');

  // Thick Shaggy Bear-Pelt Shoulder Mantle + Studded Iron Sub-Pauldrons
  ctx.fillStyle = hf(fur);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-10.2, -26.8);
  ctx.quadraticCurveTo(-7.2, -34.2, 0, -33.0);
  ctx.quadraticCurveTo(7.2, -34.2, 10.2, -26.8);
  ctx.lineTo(7.2, -23.6);
  ctx.lineTo(4.0, -25.8);
  ctx.lineTo(0, -23.8);
  ctx.lineTo(-4.0, -25.8);
  ctx.lineTo(-7.2, -23.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = furHi;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-7.4, -29.8);
    ctx.quadraticCurveTo(-3.2, -32.4, 0.2, -30.8);
    ctx.quadraticCurveTo(3.6, -32.4, 7.6, -29.4);
    ctx.stroke();
  }
  drawRealisticPauldron(ctx, -7.8, -29.2, 4.0, 2.6, 1, ironDark, '#8b97a8', '#141923', trim, hitFlash);
  drawRealisticPauldron(ctx, 7.8, -29.2, 4.0, 2.6, 1, iron, '#a2b0c2', ironDark, trim, hitFlash);

  // Fierce Bear-Head War Helm with Snarling Snout, Fang Trim & Rounded Ears
  drawRealisticHead(ctx, 0.5, -34.8, 3.05, 3.45, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, furDark, hitFlash);
  ctx.save();
  ctx.translate(0.5, -34.2);
  ctx.scale(1.44, 1.44);
  // Bear hood silhouette
  ctx.fillStyle = hf(fur);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.92;
  ctx.beginPath();
  ctx.moveTo(-5.0, 0.8);
  ctx.quadraticCurveTo(-4.6, -6.2, 0.4, -6.0);
  ctx.lineTo(4.9, -2.8);
  ctx.lineTo(4.4, -0.8);
  ctx.lineTo(1.8, -1.6);
  ctx.lineTo(-2.4, 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = furHi;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(-0.2, -2.8, 3.6, Math.PI * 1.1, Math.PI * 1.72);
    ctx.stroke();
    // White fang teeth under bear snout brow
    ctx.fillStyle = '#fefce8';
    ctx.beginPath();
    ctx.moveTo(2.4, -1.5);
    ctx.lineTo(3.0, -0.4);
    ctx.lineTo(3.6, -1.5);
    ctx.closePath();
    ctx.fill();
    // Brass brow ring/trim
    ctx.fillStyle = trim;
    ctx.fillRect(-3.6, -1.2, 1.2, 1.2);
  }
  // Sculpted side-set bear-pelt ears (furred outer ridge, low tucked inner notch — natural hood silhouette)
  for (const [ex, ey, dir] of [
    [-3.6, -4.6, -1],
    [1.8, -5.2, 1],
  ] as [number, number, number][]) {
    ctx.fillStyle = hf(fur);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 1.2, ey + 0.8);
    ctx.quadraticCurveTo(ex + dir * 0.4, ey - 2.3, ex + dir * 1.6, ey - 0.6);
    ctx.quadraticCurveTo(ex + dir * 1.4, ey + 1.0, ex - dir * 0.2, ey + 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = furDark;
      ctx.beginPath();
      ctx.moveTo(ex - dir * 0.4, ey + 0.5);
      ctx.quadraticCurveTo(ex + dir * 0.4, ey - 1.0, ex + dir * 0.9, ey - 0.1);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  if (isWhirlwind && !hitFlash) {
    const spinAngle = whirlProgress * Math.PI * 6.0;
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -23, 25, 10.5, 0, spinAngle, spinAngle + Math.PI * 1.45);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -23, 18.5, 7.8, 0, spinAngle + Math.PI, spinAngle + Math.PI * 2.25);
    ctx.stroke();
  }

  // Two Balanced Oversized Armored Combat Gauntlets (layered bevel plate, engraved grooves, riveted knuckle bosses, articulated fingers)
  const drawOversizedGauntlet = (hx: number, hy: number, rot: number, isLead: boolean) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(rot);

    // Balanced scale & silhouette across both hands
    const gScale = isLead ? 1.03 : 1.01;
    ctx.scale(gScale, gScale);

    const plateBase = isLead ? '#6b798c' : '#5e6b7e';
    const plateHi = isLead ? '#c1cfdf' : '#aab8cb';
    const plateDark = '#232934';
    const plateDeep = '#141820';
    const glint = isWhirlwind ? '#fecaca' : '#f1f5f9';

    // 1. Heavy flared armored wrist cuff / vambrace mounted cleanly onto forearm
    if (!hitFlash) {
      // Inner fur lining tucked around wrist seam to tie gauntlets into the bear-pelt armor
      ctx.fillStyle = furHi;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.ellipse(-4.6, 0, 2.1, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = hf(plateDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.4, -4.9);
    ctx.lineTo(0.8, -6.1);
    ctx.lineTo(0.8, 6.1);
    ctx.lineTo(-4.4, 4.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Upper steel bevel & leather strap with bronze buckle on wrist guard
      ctx.fillStyle = plateBase;
      ctx.beginPath();
      ctx.moveTo(-3.9, -4.2);
      ctx.lineTo(0.4, -5.2);
      ctx.lineTo(0.4, 0.2);
      ctx.lineTo(-3.9, -0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = RTS_MATERIALS.leatherDark;
      ctx.fillRect(-3.0, -5.4, 1.5, 10.8);
      ctx.fillStyle = trim;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.55;
      ctx.fillRect(-3.2, -1.3, 1.9, 2.6);
      ctx.strokeRect(-3.2, -1.3, 1.9, 2.6);
    }

    // 2. Articulated overlapping wrist joint lames
    drawFacetedRect(ctx, -0.2, -6.0, 2.4, 12.0, hf(plateDark), hf(plateBase), hf(plateDeep), RTS_INK, 0.9);
    if (!hitFlash) {
      drawRivetRow(ctx, 0.9, -4.5, 0.9, 4.5, 4, 0.52, trim, '#fef3c7', hitFlash);
      ctx.strokeStyle = plateHi;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0.7, -5.2);
      ctx.lineTo(0.7, 5.2);
      ctx.stroke();
    }

    // 3. Massive oversized armored backhand shell plate (heavy rounded trapezoidal fantasy gauntlet silhouette)
    ctx.fillStyle = hf(plateBase);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.25;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(1.6, -6.9);
    ctx.lineTo(6.8, -7.8);
    ctx.quadraticCurveTo(9.8, -7.2, 10.3, -4.4);
    ctx.lineTo(10.3, 4.4);
    ctx.quadraticCurveTo(9.8, 7.2, 6.8, 7.8);
    ctx.lineTo(1.6, 6.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Dark under-bevel shadow on lower half of gauntlet body
      ctx.fillStyle = plateDark;
      ctx.beginPath();
      ctx.moveTo(1.9, 0.8);
      ctx.lineTo(9.9, 0.6);
      ctx.lineTo(9.8, 4.4);
      ctx.quadraticCurveTo(9.3, 6.7, 6.7, 7.3);
      ctx.lineTo(1.9, 6.4);
      ctx.closePath();
      ctx.fill();

      // Sunlit upper forged steel bevel plate
      ctx.fillStyle = plateHi;
      ctx.beginPath();
      ctx.moveTo(2.1, -6.3);
      ctx.lineTo(6.6, -7.1);
      ctx.quadraticCurveTo(8.9, -6.6, 9.4, -4.4);
      ctx.lineTo(9.4, -1.6);
      ctx.lineTo(2.1, -1.9);
      ctx.closePath();
      ctx.fill();

      // Central armor crest plate + engraved chevron groove + seam rivets
      ctx.fillStyle = plateBase;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.72;
      ctx.beginPath();
      ctx.moveTo(2.4, -3.7);
      ctx.lineTo(7.9, -4.3);
      ctx.lineTo(7.9, 4.3);
      ctx.lineTo(2.4, 3.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Recessed plate seam lines & engraved bronze chevron
      ctx.strokeStyle = plateDeep;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(2.6, 0);
      ctx.lineTo(7.7, 0);
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(2.6, -3.6);
      ctx.lineTo(2.6, 3.6);
      ctx.moveTo(3.8, -2.2);
      ctx.lineTo(6.2, 0);
      ctx.lineTo(3.8, 2.2);
      ctx.stroke();

      // Crisp specular steel highlight along upper crest ridge & diagonal brushed sheen
      ctx.strokeStyle = glint;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(2.9, -3.1);
      ctx.lineTo(7.2, -3.6);
      ctx.moveTo(3.4, -0.6);
      ctx.lineTo(6.6, -2.5);
      ctx.stroke();

      // Reinforced bronze plate rivets across backhand crest corners
      drawRivetRow(ctx, 3.6, -2.5, 6.4, -2.8, 2, 0.56, trim, '#fef3c7', hitFlash);
      drawRivetRow(ctx, 3.6, 2.3, 6.4, 2.6, 2, 0.56, trim, '#fef3c7', hitFlash);
      // Center seam rivets on individual overlapping armor lames
      drawRivetRow(ctx, 5.0, -5.6, 5.0, 5.6, 3, 0.44, plateHi, '#ffffff', hitFlash);
    }

    // 4. Heavy reinforced knuckle guard ridge with 4 chunky impact bosses
    ctx.fillStyle = hf(plateDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.roundRect(7.4, -7.4, 3.2, 14.8, 1.2);
    ctx.fill();
    ctx.stroke();
    const fingerYs = [-5.0, -1.7, 1.6, 4.9];
    for (const fy of fingerYs) {
      ctx.fillStyle = hf(isWhirlwind ? '#f87171' : plateHi);
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.roundRect(7.9, fy - 1.25, 2.35, 2.5, 0.75);
      ctx.fill();
      ctx.stroke();
      if (!hitFlash) {
        ctx.fillStyle = glint;
        ctx.fillRect(8.3, fy - 0.85, 0.8, 1.1);
      }
    }

    // 5. Four individual metal-segmented armored fingers curled into a massive punch fist
    for (let i = 0; i < fingerYs.length; i++) {
      const fy = fingerYs[i];
      const fLen = i === 1 || i === 2 ? 4.4 : 3.9;
      // Proximal armored finger segment
      ctx.fillStyle = hf(plateBase);
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.roundRect(10.0, fy - 1.45, fLen * 0.56, 2.9, 0.6);
      ctx.fill();
      ctx.stroke();
      // Distal curled armored fingertip segment
      ctx.fillStyle = hf(plateDark);
      ctx.beginPath();
      ctx.roundRect(10.0 + fLen * 0.44, fy - 1.32, fLen * 0.54, 2.64, 0.7);
      ctx.fill();
      ctx.stroke();
      if (!hitFlash) {
        ctx.strokeStyle = plateHi;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(10.4, fy - 0.9);
        ctx.lineTo(10.0 + fLen * 0.46, fy - 0.9);
        ctx.stroke();
        ctx.fillStyle = trim;
        ctx.fillRect(10.4 + fLen * 0.2, fy - 0.35, 0.65, 0.65);
      }
    }

    // 6. Heavy articulated armored thumb guard clamping across lower side of fist
    const tSide = isLead ? 1 : -1;
    ctx.fillStyle = hf(plateDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(3.8, tSide * 5.6);
    ctx.lineTo(8.0, tSide * 6.0);
    ctx.quadraticCurveTo(10.2, tSide * 6.4, 9.8, tSide * 8.4);
    ctx.lineTo(5.6, tSide * 8.6);
    ctx.quadraticCurveTo(3.6, tSide * 8.1, 3.8, tSide * 5.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = plateBase;
      ctx.beginPath();
      ctx.moveTo(4.7, tSide * 6.1);
      ctx.lineTo(8.6, tSide * 6.5);
      ctx.lineTo(8.4, tSide * 7.8);
      ctx.lineTo(5.0, tSide * 7.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(6.2, tSide * 6.9 - 0.4, 0.9, 0.9);
    }

    // Warm bronze knuckle trim strip accent
    if (!hitFlash) {
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(7.1, -6.9);
      ctx.lineTo(7.1, 6.9);
      ctx.stroke();
      // Subtle crisp edge highlight on upper knuckle ridge
      ctx.strokeStyle = glint;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(2.4, -6.9);
      ctx.lineTo(7.0, -7.5);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Two-handed gauntlet choreography with unified idle pose, anchored shoulders & 3 distinct attack silhouettes:
  // 0: genuine staggered alternating one-two cross combo (off-hand jabs first, lead-hand crosses second)
  // 1: paired rising double-uppercut smash
  // 2: paired wide-coil twin-fist battering slam
  let offSnap = vm.snap;
  let leadSnap = vm.snap;
  let offCoil = vm.coil;
  let leadCoil = vm.coil;
  if (!isWhirlwind && attackVariant === 0 && unit.animState === 'attack') {
    const t = Math.max(0, Math.min(1, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)));
    offSnap = t < 0.56 ? Math.sin((t / 0.56) * Math.PI) : 0;
    leadSnap = t > 0.26 && t < 0.96 ? Math.sin(((t - 0.26) / 0.70) * Math.PI) : 0;
    offCoil = t < 0.22 ? (1 - t / 0.22) * vm.coil : 0;
    leadCoil = t < 0.42 ? Math.sin((t / 0.42) * Math.PI * 0.5) * 0.75 + vm.coil * 0.25 : 0;
  }

  // Unified idle base angles across v0/v1/v2 so switching variants never pops
  const offArmRot = isWhirlwind
    ? -0.4 + Math.cos(whirlProgress * Math.PI * 4) * 1.15
    : attackVariant === 1
      ? 0.34 + offCoil * 0.54 - offSnap * 0.92
      : attackVariant === 2
        ? 0.34 - offCoil * 0.52 + offSnap * 0.14
        : 0.34 - offCoil * 0.22 + offSnap * 0.06;
  const leadArmRot = isWhirlwind
    ? 0.25 + Math.sin(whirlProgress * Math.PI * 4) * 1.25
    : attackVariant === 1
      ? -0.04 + leadCoil * 0.58 - leadSnap * 0.94
      : attackVariant === 2
        ? -0.04 - leadCoil * 0.46 + leadSnap * 0.26
        : -0.04 - leadCoil * 0.30 - leadSnap * 0.08;

  // Tight organic shoulder drive (keeps arms solidly attached to torso!)
  const offShoulderX = isWhirlwind
    ? 0
    : attackVariant === 0
      ? -offCoil * 1.2 + offSnap * 2.8
      : attackVariant === 1
        ? -offCoil * 1.0 + offSnap * 1.8
        : -offCoil * 2.6 + offSnap * 3.0;
  const offShoulderY = isWhirlwind ? 0 : attackVariant === 1 ? offCoil * 1.6 - offSnap * 2.0 : attackVariant === 2 ? -offCoil * 1.2 + offSnap * 0.6 : -offSnap * 0.6;

  const leadShoulderX = isWhirlwind
    ? 0
    : attackVariant === 0
      ? -leadCoil * 2.0 + leadSnap * 2.9
      : attackVariant === 1
        ? -leadCoil * 1.0 + leadSnap * 2.0
        : -leadCoil * 2.6 + leadSnap * 3.0;
  const leadShoulderY = isWhirlwind
    ? 0
    : attackVariant === 1
      ? leadCoil * 1.8 - leadSnap * 2.2
      : attackVariant === 2
        ? -leadCoil * 1.2 + leadSnap * 0.6
        : swing * 0.4;

  // Articulated arm reach (shoulder -> elbow -> hand) drives both oversized gauntlets clearly without detaching
  const offElbowX = 3.6 - offCoil * (attackVariant === 2 ? 2.4 : 1.6) + offSnap * 2.4;
  const offElbowY = 2.8 + (attackVariant === 1 ? offCoil * 1.6 - offSnap * 0.9 : -offSnap * 0.7);
  const offHandX = 9.0 - offCoil * (attackVariant === 2 ? 3.8 : 2.2) + offSnap * (attackVariant === 0 ? 5.8 : attackVariant === 2 ? 5.4 : 3.8);
  const offHandY = 1.6 + (attackVariant === 1 ? offCoil * 2.2 - offSnap * 3.2 : attackVariant === 2 ? -offCoil * 0.8 + offSnap * 0.4 : -offSnap * 0.8);

  const leadElbowX = 3.6 - leadCoil * (attackVariant === 2 ? 2.4 : 1.4) + leadSnap * 2.4;
  const leadElbowY = 2.2 + (attackVariant === 1 ? leadCoil * 1.6 - leadSnap * 1.0 : -leadSnap * 0.5);
  const leadHandX = 9.2 - leadCoil * (attackVariant === 2 ? 3.8 : 2.2) + leadSnap * (attackVariant === 0 ? 5.8 : attackVariant === 2 ? 5.6 : 4.2);
  const leadHandY = 0.6 + (attackVariant === 1 ? leadCoil * 2.4 - leadSnap * 3.4 : attackVariant === 2 ? -leadCoil * 0.8 + leadSnap * 0.6 : -leadSnap * 0.6);

  // Paired fist impact air streaks during active snap (both hands read powerfully)
  if (!hitFlash && !isWhirlwind && unit.animState === 'attack' && (offSnap > 0.32 || leadSnap > 0.32)) {
    const streakAlpha = Math.min(0.66, (Math.max(offSnap, leadSnap) - 0.32) * 1.15);
    ctx.strokeStyle = `rgba(226, 236, 250, ${streakAlpha.toFixed(2)})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (attackVariant === 1) {
      ctx.arc(11, -27, 14.5, Math.PI * 0.08, Math.PI * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, -25, 13.0, Math.PI * 0.14, Math.PI * 0.66);
    } else {
      if (leadSnap > 0.32) {
        ctx.moveTo(12, -29 + leadShoulderY);
        ctx.lineTo(27, -29 + leadShoulderY);
      }
      if (offSnap > 0.32) {
        ctx.moveTo(9, -20 + offShoulderY);
        ctx.lineTo(24, -20 + offShoulderY);
      }
    }
    ctx.stroke();
  }

  // Off-arm heavy armored gauntlet (low-forward guard at idle, active in every basic attack)
  ctx.save();
  ctx.translate(-5.8 + offShoulderX, -25.4 + offShoulderY);
  ctx.rotate(offArmRot);
  drawRealisticArm(ctx, 0, 0, offElbowX, offElbowY, offHandX, offHandY, furDark, leather, ironDark, 3.4, hitFlash);
  drawOversizedGauntlet(offHandX + 0.6, offHandY, attackVariant === 1 ? -0.14 : 0.04, false);
  ctx.restore();

  // Lead-arm heavy armored gauntlet
  ctx.save();
  ctx.translate(4.8 + leadShoulderX, -26.2 + leadShoulderY);
  ctx.rotate(leadArmRot);
  drawRealisticArm(ctx, 0, 0, leadElbowX, leadElbowY, leadHandX, leadHandY, fur, leatherHi, iron, 3.6, hitFlash);
  drawOversizedGauntlet(leadHandX + 0.6, leadHandY, attackVariant === 1 ? -0.18 : 0.02, true);
  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 27. CROSSBOW SPECIALIST (ALBION) — Elite horizontal compound repeater      */
/* -------------------------------------------------------------------------- */
function drawAlbionCrossbow({ ctx, unit, stride, attackProgress, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const isPiercingBolt = unit.abilityAnimKind === 'piercing_bolt' && unit.abilityAnimTimer > 0;
  const pierceProgress = isPiercingBolt
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;

  const teal = '#1d4f59';
  const tealHi = '#327b89';
  const tealDark = '#0f2c33';
  const steel = lvl >= 4 ? '#d8e3ef' : '#7f8fa3';
  const steelHi = '#f1f5f9';
  const steelDark = '#303b4a';
  const brass = '#eab308';
  const brassDark = '#92400e';
  const wood = '#4e3322';
  const woodDark = '#2c1c12';

  // Hooded ranger cloak trailing behind elite specialist with cloth folds
  drawRealisticCloak(ctx, -4.8, -29.8, -12.0 - Math.abs(stride) * 1.8, -8.0, 9.8, hf(tealDark), hf('#091b1f'), brass, hitFlash);
  drawClothFolds(ctx, -10.6 - Math.abs(stride) * 1.4, -3.8, -26.5, -10.0, 3, 'rgba(50, 123, 137, 0.32)', 'rgba(9, 27, 31, 0.5)', hitFlash);

  // Sturdy armored greaves, knee plates & heavy buckled ranger boots
  drawRealisticLeg(ctx, -2.9, -17.2, -3.9 - stride * 4.4, 0, tealDark, steelDark, '#271911', 3.9, 3.2, steel, hitFlash);
  drawRealisticLeg(ctx, 2.9, -17.2, 3.9 + stride * 4.4, 0, teal, steel, '#271911', 3.9, 3.2, brass, hitFlash);

  // Layered elite teal coat + dark-steel chest cuirass with brass filigree, rivets & beveled highlights
  drawTaperedTorso(ctx, -31.2, -16.8, 6.2, 4.9, teal, tealHi, tealDark, hitFlash);
  if (!hitFlash) {
    // Subtle lower coat split trim seam
    ctx.strokeStyle = brassDark;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-4.8, -17.4);
    ctx.lineTo(4.8, -17.4);
    ctx.stroke();
    // Dark-steel breastplate cuirass overlay with crisp border, bevel, plackart & corner rivets
    drawFacetedRect(ctx, -4.8, -29.8, 9.6, 8.2, steelDark, steelHi, '#1b222c', RTS_INK, 1.1);
    drawRivetedPlateOverlay(ctx, 0, -24.4, -21.8, 4.4, 4.1, steelDark, steelHi, '#1b222c', brass, 4, hitFlash);
    drawArmorFiligree(ctx, 0, -29.4, 4.2, 7.2, brass, hitFlash);
    ctx.strokeStyle = steelHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-3.8, -28.8);
    ctx.lineTo(3.8, -28.8);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(2.4, -28.2);
    ctx.lineTo(3.4, -24.2);
    ctx.stroke();
    drawRivetRow(ctx, -3.7, -28.6, 3.7, -28.6, 2, 0.45, brass, '#fef08a', hitFlash);
    // Steel gorget rim beneath chin
    ctx.strokeStyle = steel;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-3.6, -30.5);
    ctx.quadraticCurveTo(0.2, -29.5, 3.8, -30.5);
    ctx.stroke();
  }
  drawEngravedBelt(ctx, -5.6, -19.5, 11.2, 2.5, RTS_MATERIALS.leatherDark, brass, hitFlash, 'both');

  // Elite layered steel & brass pauldrons
  drawRealisticPauldron(ctx, -5.6, -29.8, 4.0, 2.8, 2, steelDark, steelHi, tealDark, brass, hitFlash);
  drawRealisticPauldron(ctx, 5.4, -29.6, 4.0, 2.8, 2, steel, steelHi, steelDark, brass, hitFlash);
  drawRivetRow(ctx, -7.4, -29.4, -3.8, -29.4, 3, 0.44, brass, '#fef08a', hitFlash);
  drawRivetRow(ctx, 3.6, -29.2, 7.2, -29.2, 3, 0.44, brass, '#fef08a', hitFlash);

  // Head + Arbalestier wide-brimmed leather huntsman hat, teal plume feather & brass monocle sight
  drawRealisticHead(ctx, 0.5, -33.6, 2.95, 3.35, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, tealDark, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = '#33221a';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(-2.6, -34.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(0.5, -36.2);
  ctx.scale(1.44, 1.44);
  // Teal feather plume sweeping back from hatband (same silhouette, crisp barb detail)
  if (!hitFlash) {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-2.2, -1.8);
    ctx.quadraticCurveTo(-7.2, -5.2, -8.8, -1.8);
    ctx.quadraticCurveTo(-5.8, -2.0, -2.2, -0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(-2.8, -1.4);
    ctx.quadraticCurveTo(-5.8, -3.2, -7.8, -1.9);
    ctx.stroke();
  }
  // Leather huntsman crown
  ctx.fillStyle = hf(RTS_MATERIALS.leatherDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-4.2, 0);
  ctx.lineTo(-3.0, -4.6);
  ctx.lineTo(3.4, -4.2);
  ctx.lineTo(4.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = brass;
    ctx.fillRect(-3.9, -1.0, 7.8, 1.0);
    // Brass hatband buckle & subtle leather crown seam
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(0.6, -1.05, 1.15, 1.1);
    ctx.strokeStyle = '#6b4730';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(-2.4, -3.8);
    ctx.lineTo(2.6, -3.5);
    ctx.stroke();
  }
  // Teal hat brim with brass edging
  ctx.fillStyle = hf(teal);
  ctx.beginPath();
  ctx.ellipse(0.4, 0.2, 7.6, 1.8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Crisp brim highlight line
    ctx.strokeStyle = tealHi;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.ellipse(0.4, 0.1, 6.9, 1.25, -0.08, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // Brass mechanical targeting lens monocle over forward eye
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(2.3, 1.9, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(2.3, 1.9, 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2.05, 1.65, 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // -------- ADVANCED ELITE HORIZONTAL COMPOUND REPEATER CROSSBOW --------
  let recoilX = 0;
  let pitch = -0.04;
  let drawAmount = 0.8;
  if (unit.animState === 'windup') {
    const t = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    drawAmount = 0.62 + 0.38 * t;
  } else if (unit.animState === 'attack') {
    const t = Math.max(0, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio));
    const kick = Math.sin(Math.min(1, t * 2.8) * Math.PI);
    recoilX = -kick * (isPiercingBolt ? 3.8 : 2.5);
    pitch = -0.04 - kick * (isPiercingBolt ? 0.15 : 0.11);
    drawAmount = Math.max(0, 1 - t * 3.5);
  }

  ctx.save();
  ctx.translate(2.0 + recoilX, -23.6);
  ctx.rotate(pitch);

  // Rear trigger arm braced solidly on stock grip with gauntlet
  drawRealisticArm(ctx, -4.4, -3.2, -2.0, 1.2, 0.8, 2.2, tealDark, steelDark, RTS_MATERIALS.leatherDark, 2.7, hitFlash);
  drawArticulatedGauntlet(ctx, 0.8, 2.2, 0.35, 0.8, steelDark, steelHi, '#1b222c', brass, hitFlash);

  const flex = drawAmount * 1.45;
  const nutX = 5.0;
  const stringX = 14.5 - drawAmount * (14.5 - nutX);

  // 1) Far-side twin-tier horizontal compound limb + brass pulley cam wheel
  const farTipX = 20.6 - flex * 1.0;
  const farTipY = -7.2 - flex * 0.15;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16.0, -0.8);
  ctx.quadraticCurveTo(19.8, -3.6, farTipX, farTipY);
  ctx.stroke();
  ctx.strokeStyle = hf(steelDark);
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Far compound limb inner strut
  ctx.strokeStyle = hf(brassDark);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(15.2, -1.6);
  ctx.lineTo(farTipX - 1.2, farTipY + 1.2);
  ctx.stroke();
  // Far pulley cam wheel
  ctx.fillStyle = hf(brass);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(farTipX, farTipY, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Far horizontal bowstring + secondary compound cable
  ctx.strokeStyle = hf('#fef08a');
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(farTipX, farTipY);
  ctx.lineTo(stringX, -0.8);
  ctx.stroke();

  // 2) Heavy brass-bound reinforced stock chassis, pistol grip & mechanical trigger gear
  ctx.fillStyle = hf(wood);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-7.2, -1.4); // cheek rest butt top
  ctx.lineTo(19.5, -2.0); // armored rail nose
  ctx.lineTo(19.5, 1.8);
  ctx.lineTo(3.0, 2.5);
  ctx.lineTo(-1.0, 4.8); // heavy sculpted drop butt
  ctx.lineTo(-7.2, 3.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.fillStyle = woodDark;
    ctx.fillRect(2.0, 0.8, 17.0, 1.2);
    // Subtle wood grain streaks along reinforced stock chassis
    ctx.strokeStyle = '#6b4730';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-5.2, 0.2);
    ctx.lineTo(-1.0, 0.4);
    ctx.moveTo(-4.8, 2.3);
    ctx.lineTo(-1.8, 3.0);
    ctx.moveTo(8.5, 0.2);
    ctx.lineTo(13.2, 0.2);
    ctx.stroke();
    // Steel butt recoil plate & corner brass rivets
    ctx.fillStyle = steel;
    ctx.fillRect(-7.2, -1.3, 1.3, 4.9);
    ctx.fillStyle = brass;
    ctx.fillRect(-6.0, -0.8, 0.6, 0.6);
    ctx.fillRect(-6.0, 2.4, 0.6, 0.6);
    // High-contrast recessed steel bolt flight channel rail + top specular bevel
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0.2, -2.55, 19.2, 1.75);
    ctx.fillStyle = steelHi;
    ctx.fillRect(0.4, -2.35, 18.8, 0.95);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1.0, -2.25, 17.4, 0.32);
    // Mechanical trigger guard loop & pistol grip
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 2.9;
    ctx.beginPath();
    ctx.moveTo(-1.4, 2.4);
    ctx.lineTo(2.4, 5.9);
    ctx.lineTo(4.6, 5.4);
    ctx.stroke();
    ctx.strokeStyle = brass;
    ctx.lineWidth = 1.35;
    ctx.stroke();
    // Fine stock truss brass fastener pins
    ctx.fillStyle = brass;
    ctx.fillRect(9.2, 1.1, 0.7, 0.7);
    ctx.fillRect(12.2, 1.1, 0.7, 0.7);
  }

  // 3) Prominent Raised Brass Repeater Bolt-Magazine Hopper (with visible stacked bolts & fletching!)
  drawFacetedRect(ctx, 1.4, -7.2, 7.6, 5.0, hf(brassDark), hf('#fde047'), hf('#5c2d09'), RTS_INK, 1.1);
  if (!hitFlash) {
    ctx.fillStyle = steelHi;
    ctx.fillRect(2.4, -5.9, 5.4, 0.9);
    ctx.fillRect(2.4, -4.2, 5.4, 0.9);
    // Subtle dark fletching tips & gleaming bolt heads inside hopper window
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(2.3, -6.05, 1.1, 1.2);
    ctx.fillRect(2.3, -4.35, 1.1, 1.2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(7.4, -6.0, 0.85, 1.1);
    ctx.fillRect(7.4, -4.3, 0.85, 1.1);
    // Corner hopper rivets
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(1.8, -6.8, 0.55, 0.55);
    ctx.fillRect(8.05, -6.8, 0.55, 0.55);
    // Side brass mechanical ratchet gear with visible sprocket teeth
    ctx.fillStyle = brass;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(3.8, 0.4, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = brassDark;
    ctx.lineWidth = 0.7;
    for (let gi = 0; gi < 6; gi++) {
      const a = (gi * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(3.8 + Math.cos(a) * 1.1, 0.4 + Math.sin(a) * 1.1);
      ctx.lineTo(3.8 + Math.cos(a) * 2.5, 0.4 + Math.sin(a) * 2.5);
      ctx.stroke();
    }
    ctx.fillStyle = steelDark;
    ctx.beginPath();
    ctx.arc(3.8, 0.4, 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Heavy steel armored nose assembly + glowing amber energy capacitor core + double-prong stabilizer
  drawFacetedRect(ctx, 13.8, -2.8, 5.6, 5.4, hf(steelDark), hf(steelHi), hf('#19202b'), RTS_INK, 0.9);
  if (!hitFlash) {
    drawFacetedGem(ctx, 16.2, -0.1, 1.7, 1.8, '#facc15', '#b45309', '#fef9c3', hitFlash);
    // Corner nose block brass assembly bolts
    drawRivetRow(ctx, 14.5, -2.0, 18.7, -2.0, 2, 0.42, brass, '#fef08a', hitFlash);
    drawRivetRow(ctx, 14.5, 2.0, 18.7, 2.0, 2, 0.42, brass, '#fef08a', hitFlash);
  }
  ctx.strokeStyle = hf(steelHi);
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(19.4, -1.8);
  ctx.lineTo(22.4, -3.2);
  ctx.moveTo(19.4, 1.6);
  ctx.lineTo(22.4, 3.0);
  ctx.stroke();

  // 5) Loaded gilded heavy armor-piercing quarrel bolt
  if (unit.animState !== 'attack' || attackProgress < unit.windupRatio + 0.08) {
    ctx.strokeStyle = hf('#e2e8f0');
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(stringX, -1.6);
    ctx.lineTo(21.4, -1.6);
    ctx.stroke();
    ctx.fillStyle = hf(isPiercingBolt ? '#fef08a' : '#facc15');
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(25.2, -1.6);
    ctx.lineTo(20.0, -3.7);
    ctx.lineTo(20.0, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 6) Near-side twin-tier horizontal compound limb sweeping boldly across foreground + brass cam pulley!
  const nearTipX = 8.0 - flex * 0.85;
  const nearTipY = 6.8 + flex * 0.14;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 5.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16.2, 0.8);
  ctx.quadraticCurveTo(13.8, 4.6, nearTipX, nearTipY);
  ctx.stroke();
  ctx.strokeStyle = hf(steelHi);
  ctx.lineWidth = 3.0;
  ctx.stroke();
  // Near reinforced gold tension strut
  if (!hitFlash) {
    ctx.strokeStyle = brass;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(15.2, 1.4);
    ctx.lineTo(nearTipX + 1.0, nearTipY - 1.0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(15.4, 0.9);
    ctx.quadraticCurveTo(13.0, 4.0, nearTipX + 0.6, nearTipY - 0.6);
    ctx.stroke();
  }
  // Near brass compound pulley cam wheel with inner hub glint
  ctx.fillStyle = hf(brass);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(nearTipX, nearTipY, 2.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.arc(nearTipX, nearTipY, 1.6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = steelDark;
    ctx.beginPath();
    ctx.arc(nearTipX, nearTipY, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near horizontal bowstring back to nut + braided highlight
  ctx.strokeStyle = hf('#fef08a');
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(nearTipX, nearTipY);
  ctx.lineTo(stringX, -0.8);
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = brassDark;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(nearTipX, nearTipY - 0.4);
    ctx.lineTo(stringX, -1.1);
    ctx.stroke();
  }

  if (isPiercingBolt && !hitFlash) {
    const flashAlpha = Math.max(0, 1 - pierceProgress * 1.25);
    ctx.fillStyle = `rgba(250, 204, 21, ${(flashAlpha * 0.65).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(23, -1.6, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forward bracing arm with armored gauntlet & brass cuff rim gripping heavy rail underside
  drawRealisticArm(ctx, 0.8, -2.5, 4.8, 2.5, 9.0, 1.9, teal, steel, RTS_MATERIALS.leatherDark, 2.8, hitFlash);
  drawArticulatedGauntlet(ctx, 9.0, 1.9, -0.15, 0.84, steel, steelHi, steelDark, brass, hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = brass;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(7.4, 0.7);
    ctx.lineTo(7.8, 3.1);
    ctx.stroke();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 28. WHISPERING BOW RANGER — Exotic legendary ranger & relic spirit bow     */
/* -------------------------------------------------------------------------- */
function drawWhisperingBow({ ctx, unit, stride, attackProgress, time, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const isVolley = unit.abilityAnimKind === 'super_arrow_volley' && unit.abilityAnimTimer > 0;
  const volleyProg = isVolley
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;

  // Sophisticated nocturnal-pine, obsidian-indigo, aged ivory/silver, champagne-gold & arcane jade palette
  const cloakDeep = '#0d1a21';
  const cloakMid = '#16313a';
  const cloakHi = '#24525e';
  const obsidian = '#1e2430';
  const silver = '#cbd5e1';
  const gold = '#e5c67a';
  const goldDark = '#997532';
  const ebony = '#2a1d19';
  const ivory = '#e9e4d3';
  const jade = isVolley ? '#a7f3d0' : '#34d399';
  const jadeHi = isVolley ? '#fef08a' : '#a7f3d0';
  const jadeDeep = '#047857';
  const pulse = 0.68 + 0.32 * Math.sin(time * 4.4);
  const capeSway = Math.sin(time * 3.8 + stride * 1.4) * 1.8 - Math.abs(stride) * 2.4;

  // Flowing split-tail exotic layered mantle/cloak with leaf-tip hem & gilded trim
  ctx.fillStyle = hf(cloakDeep);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.0, -30.5);
  ctx.quadraticCurveTo(-13.5 + capeSway * 0.5, -24.5, -16.2 + capeSway, -6.5);
  ctx.lineTo(-10.8 + capeSway * 0.85, -10.8);
  ctx.lineTo(-7.2 + capeSway * 0.7, -3.5);
  ctx.lineTo(-1.2, -16.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Inner teal-emerald scalloped cloak lining & champagne-gold hem embroidery
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-15.5 + capeSway, -7.2);
    ctx.lineTo(-10.8 + capeSway * 0.85, -10.8);
    ctx.lineTo(-7.2 + capeSway * 0.7, -4.4);
    ctx.stroke();
    ctx.save();
    ctx.strokeStyle = jade;
    ctx.globalAlpha *= 0.55 + pulse * 0.25;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-12.6 + capeSway * 0.75, -11.5);
    ctx.quadraticCurveTo(-9.5 + capeSway * 0.45, -18.0, -5.2, -26.8);
    ctx.stroke();
    ctx.restore();
    drawClothFolds(ctx, -13.0 + capeSway * 0.7, -3.5, -24.5, -9.2, 3, 'rgba(36, 82, 94, 0.4)', 'rgba(5, 14, 18, 0.55)', hitFlash);
  }

  // Carved ebony-and-ivory exotic back quiver with glowing jade spirit-fletched arrows
  ctx.save();
  ctx.translate(-5.8, -24.5);
  ctx.rotate(-0.42);
  ctx.fillStyle = hf(ebony);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-2.4, -5.8);
  ctx.lineTo(2.4, -5.8);
  ctx.lineTo(1.7, 6.2);
  ctx.lineTo(0, 7.6);
  ctx.lineTo(-1.7, 6.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = gold;
    ctx.fillRect(-2.4, -4.4, 4.8, 1.1);
    ctx.fillRect(-2.0, 1.6, 4.0, 0.9);
    // Glowing jade arrow fletchings fanned from quiver
    for (const ax of [-1.4, 0, 1.4]) {
      ctx.fillStyle = jadeHi;
      ctx.beginPath();
      ctx.moveTo(ax, -5.8);
      ctx.lineTo(ax - 0.9, -9.8);
      ctx.lineTo(ax + 0.9, -9.2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Tall agile ranger boots with layered obsidian-silver greave guards & jade knee trims
  drawRealisticLeg(ctx, -2.5, -17.5, -3.5 - stride * 4.8, 0, cloakDeep, obsidian, ebony, 3.4, 2.7, gold, hitFlash);
  drawRealisticLeg(ctx, 2.5, -17.5, 3.5 + stride * 4.8, 0, cloakMid, obsidian, ebony, 3.4, 2.7, gold, hitFlash);
  if (!hitFlash) {
    for (const [kx, off] of [[-2.9, -stride * 2.1], [2.9, stride * 2.1]] as [number, number][]) {
      ctx.fillStyle = silver;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(kx + off, -12.6);
      ctx.lineTo(kx + 1.9 + off, -9.8);
      ctx.lineTo(kx + off, -7.8);
      ctx.lineTo(kx - 1.9 + off, -9.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = jade;
      ctx.beginPath();
      ctx.arc(kx + off, -10.0, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pointed split waist tassets / exotic feathered-leaf coat skirts
  for (const side of [-1, 1] as number[]) {
    ctx.fillStyle = hf(side < 0 ? cloakDeep : cloakMid);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(side * 1.4, -18.8);
    ctx.lineTo(side * 6.0, -18.8);
    ctx.lineTo(side * 6.8, -11.4);
    ctx.lineTo(side * 2.6, -9.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      drawClothFolds(ctx, side * 1.9, side * 5.9, -18.2, -11.4, 2, 'rgba(52, 211, 153, 0.24)', 'rgba(5, 16, 20, 0.48)', hitFlash);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(side * 6.2, -12.2);
      ctx.lineTo(side * 2.8, -10.2);
      ctx.stroke();
    }
  }

  // Layered exotic obsidian-pine scale tunic & sculpted champagne-gold filigree corset
  drawTaperedTorso(ctx, -30.8, -17.0, 5.4, 4.2, cloakMid, cloakHi, cloakDeep, hitFlash);
  if (!hitFlash) {
    // Intricate chevron gilded chest embroidery & scale overlay
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-4.4, -29.2);
    ctx.lineTo(0, -24.4);
    ctx.lineTo(4.4, -29.2);
    ctx.moveTo(-3.6, -24.8);
    ctx.lineTo(0, -20.8);
    ctx.lineTo(3.6, -24.8);
    ctx.stroke();
    // Diagonal stitched dark-leather quiver strap across chest with gold buckle
    drawStitchedStrap(ctx, -4.5, -29.0, 4.0, -18.4, 1.7, ebony, '#6b4f3d', '#f5deb3', gold, hitFlash);
    // Glowing jade spirit brooch at gorget collar
    drawFacetedGem(ctx, 0, -28.6, 1.85, 2.2, jade, jadeDeep, jadeHi, hitFlash);
  }
  // Ornate gilded waist sash & hanging emerald belt buckle
  drawEngravedBelt(ctx, -5.0, -19.2, 10.0, 2.2, goldDark, gold, hitFlash, 'left');
  if (!hitFlash) {
    ctx.fillStyle = jade;
    ctx.beginPath();
    ctx.arc(0, -18.1, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distinctive sweeping asymmetric leaf/wing-scale shoulder pauldrons
  for (const side of [-1, 1] as number[]) {
    ctx.save();
    ctx.translate(side * 5.6, -29.2);
    ctx.rotate(side * 0.14);
    ctx.fillStyle = hf(side < 0 ? obsidian : cloakHi);
    ctx.strokeStyle = hf(gold);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-2.6 * side, -1.8);
    ctx.quadraticCurveTo(2.4 * side, -5.6, 5.4 * side, -3.4);
    ctx.lineTo(3.2 * side, -0.8);
    ctx.lineTo(4.6 * side, 0.8);
    ctx.quadraticCurveTo(0.8 * side, 2.6, -2.4 * side, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.stroke();
    if (!hitFlash) {
      drawRivetRow(ctx, side * 0.6, -2.0, side * 3.8, -2.2, 2, 0.38, gold, '#fef08a', false);
      ctx.fillStyle = jade;
      ctx.beginPath();
      ctx.arc(side * 1.4, -1.0, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Sculpted Exotic Ranger Head: delicate pointed ear, silver-ash hair, arcane collar scarf & sweeping winged hood
  drawRealisticHead(ctx, 0.6, -33.6, 2.8, 3.2, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, cloakDeep, hitFlash);
  if (!hitFlash) {
    // High dark nocturnal scarf / collar wrap across lower chin
    ctx.fillStyle = cloakDeep;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.6, -31.8);
    ctx.quadraticCurveTo(1.2, -32.6, 4.8, -31.4);
    ctx.lineTo(4.2, -29.4);
    ctx.quadraticCurveTo(1.0, -28.6, -2.4, -29.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-2.0, -31.1);
    ctx.quadraticCurveTo(1.2, -31.8, 4.2, -30.7);
    ctx.stroke();

    // Silvery-white elven hair lock peeking beneath hood
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-1.4, -35.8);
    ctx.quadraticCurveTo(2.4, -37.2, 4.6, -34.2);
    ctx.lineTo(3.0, -33.6);
    ctx.lineTo(0.8, -34.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle pointed elven ear peeking at back edge of hood opening
    ctx.fillStyle = RTS_MATERIALS.skin;
    ctx.beginPath();
    ctx.moveTo(-2.4, -33.6);
    ctx.lineTo(-5.0, -34.6);
    ctx.lineTo(-2.6, -32.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Dramatic swept-back feathered/leaf-crested legendary cowl hood
  ctx.fillStyle = hf(cloakMid);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.8, -30.6);
  ctx.quadraticCurveTo(-7.0, -38.8, -1.8, -41.4);
  ctx.lineTo(-10.2 - Math.abs(stride) * 1.4, -42.8); // sweeping wind-tail peak
  ctx.quadraticCurveTo(-4.2, -39.4, 2.2, -40.2);
  ctx.quadraticCurveTo(6.2, -38.4, 5.4, -33.2);
  ctx.lineTo(3.8, -34.6);
  ctx.quadraticCurveTo(0.2, -36.8, -2.6, -33.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Champagne-gold hood border filigree + glowing jade spirit eye dot
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(5.2, -33.6);
    ctx.quadraticCurveTo(5.4, -38.0, 1.8, -39.8);
    ctx.lineTo(-2.2, -39.8);
    ctx.stroke();
    ctx.fillStyle = jadeHi;
    ctx.beginPath();
    ctx.arc(2.8, -33.4, 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Tiny crescent-gold brow tiara gem above eyes
    drawFacetedGem(ctx, 2.4, -36.2, 1.3, 1.5, jade, jadeDeep, jadeHi, hitFlash);
  }

  if (isVolley && !hitFlash) {
    const volleyAlpha = 0.58 + 0.25 * Math.sin(time * 16);
    ctx.strokeStyle = `rgba(110, 231, 183, ${volleyAlpha.toFixed(2)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(1.5, -24, 16.5, volleyProg * Math.PI * 6, volleyProg * Math.PI * 6 + Math.PI * 1.5);
    ctx.stroke();
  }

  // -------- RARE EXOTIC WHISPERING SPIRIT BOW (Asymmetric Crescent-Wing Relic) --------
  const drawPull = isVolley
    ? 0.25 + 0.75 * Math.abs(Math.sin(volleyProg * Math.PI * 5))
    : unit.animState === 'windup'
      ? Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio))
      : unit.animState === 'attack'
        ? Math.max(0, 1 - ((attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio)) * 3.5)
        : 0.25;

  ctx.save();
  ctx.translate(3.5, -25.2);

  // Forward bow arm with ornate dark/gold archer bracer gripping riser
  drawRealisticArm(ctx, -1.5, -2.5, 4.4, -1.0, 9.6, -0.5, cloakMid, obsidian, RTS_MATERIALS.skin, 2.4, hitFlash);
  drawArticulatedGauntlet(ctx, 9.6, -0.5, 0.05, 0.74, obsidian, cloakHi, cloakDeep, gold, hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(5.6, -1.8);
    ctx.lineTo(7.8, -1.5);
    ctx.stroke();
  }

  const tipPull = drawPull * 1.65;
  const upTipX = 5.4 - tipPull;
  const upTipY = -18.8;
  const loTipX = 6.2 - tipPull;
  const loTipY = 17.6;

  // Soft pulsing magical aura tracing the bow silhouette
  if (!hitFlash) {
    ctx.save();
    ctx.strokeStyle = isVolley ? '#fef08a' : jade;
    ctx.globalAlpha *= (isVolley ? 0.55 : 0.24) * pulse;
    ctx.lineWidth = isVolley ? 7.2 : 5.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(upTipX, upTipY);
    ctx.bezierCurveTo(14.8, -12.6, 12.6, -4.6, 10.2, 0);
    ctx.bezierCurveTo(12.6, 4.6, 14.2, 11.4, loTipX, loTipY);
    ctx.stroke();
    ctx.restore();
  }

  // Sweeping double-curved carved ebony outer limbs with flared wing-tip horns
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 5.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(upTipX, upTipY);
  ctx.bezierCurveTo(14.8, -12.6, 12.6, -4.6, 10.2, 0);
  ctx.bezierCurveTo(12.6, 4.6, 14.2, 11.4, loTipX, loTipY);
  ctx.stroke();

  ctx.strokeStyle = hf(ebony);
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Secondary ivory & gold spirit-wing inlay running along bow curvature
  if (!hitFlash) {
    ctx.strokeStyle = ivory;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(upTipX + 1.2, upTipY + 2.4);
    ctx.bezierCurveTo(13.8, -11.4, 12.2, -5.0, 10.2, -2.0);
    ctx.moveTo(10.2, 2.0);
    ctx.bezierCurveTo(12.2, 5.0, 13.4, 10.4, loTipX + 1.2, loTipY - 2.4);
    ctx.stroke();

    // Glowing arcane jade runes etched into mid-limbs
    ctx.save();
    ctx.strokeStyle = jadeHi;
    ctx.globalAlpha *= 0.65 + pulse * 0.35;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(11.6, -10.8);
    ctx.lineTo(12.2, -7.2);
    ctx.moveTo(11.6, 10.2);
    ctx.lineTo(12.2, 6.8);
    ctx.stroke();
    ctx.restore();

    // Ornate swept crescent-blade ivory/gold horn limb tips & secondary spurs
    for (const [tx, ty, s] of [[upTipX, upTipY, -1], [loTipX, loTipY, 1]] as [number, number, number][]) {
      ctx.fillStyle = ivory;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(tx + 0.8, ty - s * 1.4);
      ctx.lineTo(tx - 2.8, ty + s * 2.8);
      ctx.lineTo(tx + 1.6, ty + s * 1.2);
      ctx.lineTo(tx + 3.8, ty - s * 2.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny glowing jade tip crystal
      ctx.fillStyle = jadeHi;
      ctx.beginPath();
      ctx.arc(tx, ty, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate gold & jade crescent-wing knuckle riser grip
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(9.0, -4.4);
    ctx.lineTo(13.2, -6.2);
    ctx.lineTo(11.6, 0);
    ctx.lineTo(13.2, 6.2);
    ctx.lineTo(9.0, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pulsing embedded emerald spirit core gem in riser center
    drawFacetedGem(ctx, 11.4, 0, 1.9, 2.2, jade, jadeDeep, jadeHi, hitFlash);
  }

  // Luminous braided spirit-silk bowstring stretched smoothly by draw hand
  const strX = 5.4 - drawPull * 8.6;
  ctx.strokeStyle = hf(isVolley ? '#fef08a' : jadeHi);
  ctx.lineWidth = isVolley ? 1.4 : 1.05;
  ctx.beginPath();
  ctx.moveTo(upTipX, upTipY + 0.8);
  ctx.lineTo(strX, -0.5);
  ctx.lineTo(loTipX, loTipY - 0.8);
  ctx.stroke();

  // Rear draw arm with ornate cuff & glove pulling string
  drawRealisticArm(ctx, -3.8, -2.5, -2.0 - drawPull * 2.0, 0.4, strX, -0.5, cloakDeep, obsidian, RTS_MATERIALS.skin, 2.25, hitFlash);
  drawArticulatedGauntlet(ctx, strX, -0.5, 0.0, 0.7, cloakMid, cloakHi, cloakDeep, gold, hitFlash);

  // Ornate barbed spirit-jade arrow (or blazing super arrow during Super Arrow Volley)
  if (isVolley || unit.animState !== 'attack' || attackProgress < unit.windupRatio + 0.08) {
    ctx.strokeStyle = hf(isVolley ? '#fef08a' : ivory);
    ctx.lineWidth = isVolley ? 2.0 : 1.4;
    ctx.beginPath();
    ctx.moveTo(strX, -0.5);
    ctx.lineTo(isVolley ? 17.5 : 15.6, -0.5);
    ctx.stroke();
    // Glowing jade-feathered fletching
    if (!hitFlash) {
      ctx.fillStyle = jadeHi;
      ctx.beginPath();
      ctx.moveTo(strX, -0.5);
      ctx.lineTo(strX + 2.8, -2.2);
      ctx.lineTo(strX + 3.4, -0.5);
      ctx.lineTo(strX + 2.8, 1.2);
      ctx.closePath();
      ctx.fill();
    }
    // Barbed crystalline arrowhead
    ctx.fillStyle = hf(jade);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(isVolley ? 22.0 : 19.0, -0.5);
    ctx.lineTo(14.2, -2.8);
    ctx.lineTo(15.2, -0.5);
    ctx.lineTo(14.2, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      if (isVolley) {
        ctx.fillStyle = 'rgba(52, 211, 153, 0.48)';
        ctx.beginPath();
        ctx.arc(17.0, -0.5, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(17.0, -0.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.globalAlpha *= 0.35 + pulse * 0.3;
        ctx.fillStyle = jadeHi;
        ctx.beginPath();
        ctx.arc(16.6, -0.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Two subtle floating arcane spirit motes beside bow limbs
  if (!hitFlash) {
    const m1 = 0.5 + 0.5 * Math.sin(time * 3.6 + 0.6);
    const m2 = 0.5 + 0.5 * Math.sin(time * 4.2 + 2.7);
    ctx.save();
    const baseA = ctx.globalAlpha;
    ctx.fillStyle = jadeHi;
    ctx.globalAlpha = baseA * (0.35 + m1 * 0.55);
    ctx.beginPath();
    ctx.arc(12.8 + Math.sin(time * 2.1) * 1.4, -13.0 + Math.cos(time * 2.4) * 1.2, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = baseA * (0.3 + m2 * 0.5);
    ctx.beginPath();
    ctx.arc(13.2 + Math.cos(time * 2.2) * 1.2, 11.8 + Math.sin(time * 1.9) * 1.3, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 29. DAGGER PAIR ASSASSIN — Agile shadowy dual-dagger rogue                 */
/* -------------------------------------------------------------------------- */
function drawDaggerPair({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'light');
  const isTwinExec = unit.abilityAnimKind === 'twin_execution' && unit.abilityAnimTimer > 0;
  const execProgress = isTwinExec
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'light');
  // 0: alternating dual-dagger slash, 1: twin crossing X-slash, 2: quick forward lunge double-stab
  const crouch = isTwinExec
    ? 0.22
    : unit.animState === 'windup'
      ? 0.06 + (attackVariant === 2 ? -0.28 : -0.2) * vm.coil
      : unit.animState === 'attack'
        ? 0.06 +
          (attackVariant === 2
            ? -0.28 * vm.coil + 0.22 * vm.snap
            : -0.2 * vm.coil + 0.1 * vm.snap)
        : 0.06;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const cloak = '#261a3b';
  const cloakHi = '#4c3575';
  const cloakDark = '#130c20';
  const blade = lvl >= 4 ? '#f1f5f9' : '#cbd5e1';
  const trim = lvl >= 3 || isTwinExec ? '#c084fc' : '#64748b';

  ctx.save();
  if (!isTwinExec && attackVariant === 2) {
    ctx.translate(vm.snap * 4.8 - vm.coil * 2.2, 0);
  }
  ctx.rotate(crouch);

  // Swept scarf tail
  drawRealisticCloak(ctx, -3.5, -30.5, -13.0 - Math.abs(stride) * 2.5, -14.0, 6.2, hf(cloakDark), hf('#090512'), trim, hitFlash);

  drawRealisticLeg(ctx, -2.2, -16.5, -3.8 - stride * 5.6, 0, cloakDark, '#1f2937', '#111827', 3.1, 2.5, trim, hitFlash);
  drawRealisticLeg(ctx, 2.2, -16.5, 3.8 + stride * 5.6, 0, cloak, '#374151', '#111827', 3.1, 2.5, trim, hitFlash);

  drawTaperedTorso(ctx, -29.2, -16.2, 5.1, 3.8, cloak, cloakHi, cloakDark, hitFlash);
  // Layered dark leather chest harness, yoke plate & stitched bandolier
  drawRivetedPlateOverlay(ctx, 0, -28.8, -24.2, 4.6, 3.9, cloakDark, cloakHi, '#090512', trim, 2, hitFlash);
  drawStitchedStrap(ctx, -4.2, -28.6, 3.6, -18.8, 1.3, '#2d2238', cloakHi, '#cbd5e1', trim, hitFlash);
  drawEngravedBelt(ctx, -4.1, -18.6, 8.2, 1.9, cloakDark, trim, hitFlash, 'left');
  // Sleek asymmetric shadow rogue pauldrons
  drawRealisticPauldron(ctx, -4.8, -28.6, 3.2, 2.1, 1, cloakDark, cloakHi, '#090512', trim, hitFlash);
  drawRealisticPauldron(ctx, 4.8, -28.6, 3.2, 2.1, 1, cloakDark, cloakHi, '#090512', trim, hitFlash);

  // Hooded half-masked assassin head (chibi eyes clearly visible above sculpted wrap)
  drawRealisticHead(ctx, 0.6, -32.4, 2.7, 3.1, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, cloakDark, hitFlash);
  // Sculpted draped cloth face mask wrap (replaces flat fillRect)
  ctx.fillStyle = hf(cloakDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-2.8, -30.9);
  ctx.quadraticCurveTo(1.2, -31.8, 5.1, -30.6);
  ctx.lineTo(4.6, -27.8);
  ctx.quadraticCurveTo(1.0, -26.8, -2.5, -27.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = cloakHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1.8, -29.8);
    ctx.quadraticCurveTo(1.4, -30.5, 4.1, -29.6);
    ctx.stroke();
  }
  // Sculpted multi-tone shadow hood
  drawDetailedHood(ctx, -0.2, -34.2, 5.6, cloak, cloakHi, cloakDark, trim, hitFlash);

  const drawCurvedDagger = (dx: number, dy: number, rot: number) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(rot);
    drawPolishedBlade(ctx, 1.5, 0.75, 11.2, 4.0, 0.2, '#f8fafc', blade, trim, hitFlash, 1.8);
    if (!hitFlash) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(3.8, -0.85);
      ctx.lineTo(8.8, -0.15);
      ctx.stroke();
    }
    drawWeaponHilt(ctx, 5.6, 1.5, 3.4, trim, cloakDark, trim, hitFlash, true);
    ctx.restore();
  };

  const offArmRot = isTwinExec
    ? -0.25 + Math.sin(execProgress * Math.PI * 6) * 1.15
    : attackVariant === 1
      ? -0.14 - swing * 1.32
      : attackVariant === 2
        ? -0.14 - 0.04 * vm.env + vm.snap * 0.24
        : -0.14 + swing * 1.12;
  const leadArmRot = isTwinExec
    ? 0.25 - Math.sin(execProgress * Math.PI * 6) * 1.25
    : attackVariant === 1
      ? -0.06 + swing * 1.32 + 0.18 * vm.env
      : attackVariant === 2
        ? -0.06 - 0.06 * vm.env + vm.snap * 0.18
        : -0.06 - swing * 0.72 - 0.12 * vm.env;
  const stabX = !isTwinExec && attackVariant === 2 ? vm.snap * 6.8 - vm.coil * 2.5 : 0;
  const offDaggerRot = !isTwinExec && attackVariant === 2 ? 2.05 - 0.5 * vm.env : 2.05;
  const leadDaggerRot = !isTwinExec && attackVariant === 2 ? 1.25 + 0.3 * vm.env : 1.25;

  // Off-hand dagger + gloved gauntlet
  ctx.save();
  ctx.translate(-3.4 + stabX, -26.2);
  ctx.rotate(offArmRot);
  drawRealisticArm(ctx, 0, 0, 2.5, 2.8, 6.2, 1.6, cloakDark, '#374151', cloakDark, 2.3, hitFlash);
  drawCurvedDagger(6.4, 1.6, offDaggerRot);
  drawArticulatedGauntlet(ctx, 6.2, 1.6, offDaggerRot * 0.25, 0.8, cloakDark, cloakHi, '#090512', trim, hitFlash);
  ctx.restore();

  // Lead-hand dagger + gloved gauntlet
  ctx.save();
  ctx.translate(3.4 + stabX, -26.0);
  ctx.rotate(leadArmRot);
  drawRealisticArm(ctx, 0, 0, 3.4, 2.2, 7.6, 0.6, cloak, cloakHi, cloakDark, 2.4, hitFlash);
  drawCurvedDagger(7.8, 0.6, leadDaggerRot);
  drawArticulatedGauntlet(ctx, 7.6, 0.6, leadDaggerRot * 0.25, 0.82, cloak, cloakHi, cloakDark, trim, hitFlash);
  ctx.restore();

  if (isTwinExec && !hitFlash) {
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(10, -24, 13, -0.9, 0.9);
    ctx.stroke();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 30. HOLY STAFF CLERIC — Sacred ivory-and-gold priest with sunburst staff   */
/* -------------------------------------------------------------------------- */
function drawHolyStaff({ ctx, unit, stride, attackProgress, time, hitFlash }: TroopRenderContext) {
  const lvl = unit.level;
  const isDivineLight = unit.abilityAnimKind === 'divine_light' && unit.abilityAnimTimer > 0;
  const isHealing = unit.animState === 'windup' || unit.animState === 'attack' || isDivineLight;
  const divineProgress = isDivineLight
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : attackProgress;
  // Pure healing gesture: always raise the sunburst Holy Staff overhead while channeling restoration
  const castPulse = isHealing ? Math.sin(Math.min(1, divineProgress * 1.25) * Math.PI) : 0;
  const castAngle = isHealing ? -0.18 - castPulse * 0.34 : -0.06;
  const staffRaiseY = isHealing ? -2.2 - castPulse * 6.8 : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const robe = '#ebe6d8';
  const robeHi = '#fcfaf4';
  const robeMid = '#ded5c0';
  const robeDark = '#b8ac93';
  const robeShadow = '#968970';
  const gold = '#e5b84b';
  const goldHi = '#f7df8d';
  const goldDark = '#99701b';

  // Radiant golden ground sanctuary glow during healing cast (restrained, clear)
  if (isHealing && !hitFlash) {
    const auraPulse = 0.2 + 0.14 * Math.sin(time * 7);
    ctx.fillStyle = `rgba(253, 224, 71, ${auraPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, -1, 14 + castPulse * 4.5, 4.8 + castPulse * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(254, 240, 138, ${(auraPulse + 0.24).toFixed(2)})`;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  const skirtSway = Math.abs(stride) * 1.25;

  // Inner cream underskirt peek at hem
  ctx.fillStyle = hf(robeShadow);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-4.8, -18.5);
  ctx.lineTo(4.8, -18.5);
  ctx.lineTo(7.4 + skirtSway, -0.5);
  ctx.lineTo(-7.4 - skirtSway, -0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing multi-pleated ivory ceremonial outer robe skirt with gold side borders & embroidered hem
  ctx.fillStyle = hf(robe);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.2, -18.6);
  ctx.lineTo(5.2, -18.6);
  ctx.lineTo(7.8 + skirtSway, -1.2);
  ctx.quadraticCurveTo(3.8, -0.2, 0, -0.8);
  ctx.quadraticCurveTo(-3.8, -0.2, -7.8 - skirtSway, -1.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Vertical drapery pleat shadow folds & sunlit ridge highlights
    for (const [tx, bx, col] of [
      [-3.8, -5.8 - skirtSway * 0.7, robeDark],
      [-2.1, -3.4 - skirtSway * 0.35, robeMid],
      [2.1, 3.4 + skirtSway * 0.35, robeMid],
      [3.8, 5.8 + skirtSway * 0.7, robeDark],
    ] as [number, number, string][]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(tx, -18.0);
      ctx.lineTo(bx, -2.2);
      ctx.stroke();
    }
    ctx.strokeStyle = robeHi;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-2.9, -17.8);
    ctx.lineTo(-4.5 - skirtSway * 0.45, -2.6);
    ctx.moveTo(2.9, -17.8);
    ctx.lineTo(4.5 + skirtSway * 0.45, -2.6);
    ctx.stroke();

    // Fine gold side-panel borders down left/right skirt seams
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.7, -18.0);
    ctx.lineTo(-6.9 - skirtSway * 0.85, -1.9);
    ctx.moveTo(4.7, -18.0);
    ctx.lineTo(6.9 + skirtSway * 0.85, -1.9);
    ctx.stroke();
  }

  // Ornate multi-layered embroidered hem border with gold diamond dots
  drawRobeHemTrim(ctx, -7.2 - skirtSway * 0.85, 7.2 + skirtSway * 0.85, -1.8, gold, robeHi, hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-7.1 - skirtSway * 0.82, -3.2);
    ctx.lineTo(7.1 + skirtSway * 0.82, -3.2);
    ctx.stroke();
    ctx.fillStyle = goldHi;
    for (let dx = -5.0; dx <= 5.0; dx += 2.5) {
      ctx.beginPath();
      ctx.moveTo(dx, -2.9);
      ctx.lineTo(dx + 0.7, -2.2);
      ctx.lineTo(dx, -1.5);
      ctx.lineTo(dx - 0.7, -2.2);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (!hitFlash) {
    // Layered tapered ceremonial gold stole with filigree border, holy cross & bottom fringe
    ctx.fillStyle = gold;
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-1.85, -18.6);
    ctx.lineTo(1.85, -18.6);
    ctx.lineTo(2.45, -2.6);
    ctx.lineTo(-2.45, -2.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ivory satin stole strip
    ctx.fillStyle = robeHi;
    ctx.beginPath();
    ctx.moveTo(-1.05, -18.2);
    ctx.lineTo(1.05, -18.2);
    ctx.lineTo(1.4, -3.3);
    ctx.lineTo(-1.4, -3.3);
    ctx.closePath();
    ctx.fill();

    // Embroidered holy sunburst cross emblem on lower stole
    drawMiniEmblem(ctx, 0, -10.8, 2.35, 'cross', gold, goldDark, false);
    ctx.fillStyle = goldHi;
    ctx.fillRect(-0.28, -11.55, 0.56, 0.56);

    // Small diamond accent above bottom fringe
    ctx.fillStyle = goldDark;
    ctx.beginPath();
    ctx.moveTo(0, -6.4);
    ctx.lineTo(0.85, -5.2);
    ctx.lineTo(0, -4.0);
    ctx.lineTo(-0.85, -5.2);
    ctx.closePath();
    ctx.fill();

    // Delicate gold tassels along bottom edge of stole
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.7;
    for (let tx = -2.0; tx <= 2.0; tx += 1.0) {
      ctx.beginPath();
      ctx.moveTo(tx, -2.6);
      ctx.lineTo(tx, -1.2);
      ctx.stroke();
    }
  }

  // Refined layered vestment torso (fitted ivory tunic + curved gold-edged chasuble tabard + chest gorget plate)
  drawTaperedTorso(ctx, -30.6, -17.6, 5.5, 4.6, robe, robeHi, robeDark, hitFlash);
  if (!hitFlash) {
    // Draped fabric folds on torso sides
    ctx.strokeStyle = robeMid;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-3.4, -27.8);
    ctx.quadraticCurveTo(-2.8, -23.0, -3.2, -19.8);
    ctx.moveTo(3.4, -27.8);
    ctx.quadraticCurveTo(2.8, -23.0, 3.2, -19.8);
    ctx.stroke();

    // Central gold-bordered chasuble chest strip
    ctx.fillStyle = gold;
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-2.0, -29.8);
    ctx.lineTo(2.0, -29.8);
    ctx.lineTo(1.7, -19.2);
    ctx.lineTo(-1.7, -19.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted metallic gilded chest gorget / collar plate with small holy medallion
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-4.8, -30.2);
    ctx.quadraticCurveTo(0, -25.4, 4.8, -30.2);
    ctx.lineTo(3.8, -31.2);
    ctx.quadraticCurveTo(0, -28.0, -3.8, -31.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-3.6, -29.5);
    ctx.quadraticCurveTo(0, -26.4, 3.6, -29.5);
    ctx.stroke();

    // Tiny holy sapphire-and-gold diamond clasp on upper chest
    drawFacetedGem(ctx, 0, -25.8, 1.45, 1.8, '#fef08a', goldDark, '#ffffff', false);
  }

  // Segmented gilded waist belt/sash with dangling side prayer ribbons
  drawEngravedBelt(ctx, -4.9, -19.3, 9.8, 2.1, goldDark, gold, hitFlash, 'none');
  if (!hitFlash) {
    ctx.fillStyle = goldHi;
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.55;
    ctx.fillRect(-1.1, -19.0, 2.2, 1.5);
    ctx.strokeRect(-1.1, -19.0, 2.2, 1.5);

    // Side sash prayer ribbons draped lightly over hips
    for (const side of [-1, 1]) {
      ctx.fillStyle = robe;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(side * 3.1, -17.3);
      ctx.lineTo(side * 4.5, -17.3);
      ctx.lineTo(side * 5.0, -10.8);
      ctx.lineTo(side * 3.8, -11.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(side * 3.8, -12.2);
      ctx.lineTo(side * 4.8, -11.8);
      ctx.stroke();
    }
  }

  // Layered ivory ceremonial shoulder capelet/mantle edged in gold + sculpted metallic shoulder plates
  if (!hitFlash) {
    ctx.fillStyle = robe;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-7.2, -26.8);
    ctx.quadraticCurveTo(-5.8, -31.2, 0, -31.0);
    ctx.quadraticCurveTo(5.8, -31.2, 7.2, -26.8);
    ctx.quadraticCurveTo(3.4, -25.4, 0, -26.6);
    ctx.quadraticCurveTo(-3.4, -25.4, -7.2, -26.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Delicate gold mantle hem trim
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-6.8, -26.9);
    ctx.quadraticCurveTo(-3.4, -25.6, 0, -26.8);
    ctx.quadraticCurveTo(3.4, -25.6, 6.8, -26.9);
    ctx.stroke();
  }
  drawRealisticPauldron(ctx, -5.2, -29.2, 3.6, 2.3, 2, gold, goldHi, goldDark, robeHi, hitFlash);
  drawRealisticPauldron(ctx, 5.2, -29.2, 3.6, 2.3, 2, gold, goldHi, goldDark, robeHi, hitFlash);
  if (!hitFlash) {
    drawRivetRow(ctx, -6.8, -28.9, -3.6, -28.9, 2, 0.4, goldHi, '#ffffff', false);
    drawRivetRow(ctx, 3.6, -28.9, 6.8, -28.9, 2, 0.4, goldHi, '#ffffff', false);
    // Delicate arched gilded clasp chain linking both shoulder plates
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-3.6, -28.4);
    ctx.quadraticCurveTo(0, -26.4, 3.6, -28.4);
    ctx.stroke();
  }

  // Off-hand (left) graceful sleeved blessing arm with wide gilded cuff & visible hand
  const offLiftY = isHealing ? -1.8 - castPulse * 2.6 : 0;
  drawRealisticArm(
    ctx,
    -4.6,
    -26.6,
    -7.4,
    -22.4 + offLiftY * 0.5,
    -4.8,
    -19.8 + offLiftY,
    robe,
    robeHi,
    RTS_MATERIALS.skin,
    2.45,
    hitFlash
  );
  if (!hitFlash) {
    // Embroidered wide gold cuff band on left ceremonial sleeve
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6.4, -20.8 + offLiftY * 0.85);
    ctx.lineTo(-4.7, -19.8 + offLiftY);
    ctx.stroke();
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-6.7, -21.2 + offLiftY * 0.8);
    ctx.lineTo(-5.1, -20.2 + offLiftY * 0.95);
    ctx.stroke();
  }
  drawArticulatedGauntlet(ctx, -4.8, -19.8 + offLiftY, 0.55, 0.68, robe, robeHi, robeDark, gold, hitFlash);

  // Head + Refined Mitre-trimmed Cleric Hood/Veil with gold embroidered brow & tiny sunburst emblem
  drawRealisticHead(ctx, 0.3, -33.4, 2.8, 3.2, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, robeDark, hitFlash);
  // Swept layered ivory cleric veil/hood silhouette
  ctx.fillStyle = hf(robe);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-4.4, -30.2);
  ctx.quadraticCurveTo(-6.6, -34.0, -5.0, -37.8);
  ctx.quadraticCurveTo(-1.8, -41.4, 2.8, -39.6);
  ctx.quadraticCurveTo(5.6, -38.4, 5.4, -34.6);
  ctx.lineTo(3.4, -35.0);
  ctx.quadraticCurveTo(-0.4, -36.0, -1.8, -33.4);
  ctx.quadraticCurveTo(-2.4, -31.8, -1.4, -30.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Shaded inner veil lining & subtle fabric crest fold
    ctx.fillStyle = robeDark;
    ctx.beginPath();
    ctx.moveTo(-4.2, -30.6);
    ctx.quadraticCurveTo(-5.0, -33.2, -3.4, -35.6);
    ctx.quadraticCurveTo(-1.2, -35.4, -1.5, -33.2);
    ctx.quadraticCurveTo(-2.1, -31.8, -1.4, -30.2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = robeHi;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4.0, -37.4);
    ctx.quadraticCurveTo(-1.2, -40.2, 2.6, -38.6);
    ctx.stroke();

    // Embroidered gilded brow band & vertical mitre trim with tiny holy sunburst dot
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-4.6, -37.0);
    ctx.quadraticCurveTo(0.2, -38.4, 5.1, -36.5);
    ctx.stroke();
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-4.5, -36.2);
    ctx.quadraticCurveTo(0.2, -37.6, 5.0, -35.8);
    ctx.stroke();

    ctx.fillStyle = goldHi;
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0.9, -40.0);
    ctx.lineTo(1.8, -38.0);
    ctx.lineTo(0.9, -36.8);
    ctx.lineTo(0.0, -38.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Refined halo (subtle, clean — does not obscure hood detail)
    if (lvl >= 2 || isHealing) {
      const haloAlpha = (isHealing ? 0.72 : 0.42) + 0.16 * Math.sin(time * 5.5);
      ctx.strokeStyle = `rgba(253, 224, 71, ${haloAlpha.toFixed(2)})`;
      ctx.lineWidth = isHealing ? 2.1 : 1.4;
      ctx.beginPath();
      ctx.arc(-0.2, -36.2, isHealing ? 10.6 : 8.6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Radiant Sunburst Holy Staff raised overhead during automatic healing
  ctx.save();
  ctx.translate(4.2, -23.5 + staffRaiseY);
  ctx.rotate(castAngle);

  drawRealisticArm(ctx, -1.8, -3.5, 0.8, 0.5, 2.8, 0.2, robe, robeHi, RTS_MATERIALS.skin, 2.45, hitFlash);
  drawArticulatedGauntlet(ctx, 2.8, 0.2, -0.1, 0.72, robe, robeHi, robeDark, gold, hitFlash);
  if (!hitFlash) {
    // Broad embroidered gold cuff on right ceremonial sleeve
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(1.2, 0.2);
    ctx.lineTo(2.4, -0.3);
    ctx.stroke();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2.8, 16);
  ctx.lineTo(3.2, -17);
  ctx.stroke();
  ctx.strokeStyle = hf(goldDark);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  if (!hitFlash) {
    // Ivory/leather ceremonial staff grip wrap & crisp ferrule rings
    drawWrappedGrip(ctx, 2.9, 3.6, 3.0, -2.0, 2.5, robeMid, goldHi, goldDark, hitFlash);
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(2.0, -12.6);
    ctx.lineTo(4.2, -12.6);
    ctx.moveTo(2.0, 5.2);
    ctx.lineTo(3.8, 5.2);
    ctx.stroke();
    // Subtle diamond crossguard collar beneath the sunburst finial
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(3.2, -16.6);
    ctx.lineTo(5.2, -14.8);
    ctx.lineTo(3.2, -13.4);
    ctx.lineTo(1.2, -14.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Ornate Sunburst Halo Finial with radiant golden healing glow & rotating rays (preserved!)
  const fx = 3.2;
  const fy = -19.5;
  if (!hitFlash) {
    const outerGlowAlpha = (isHealing ? 0.68 : 0.36) + 0.18 * Math.sin(time * 6.5);
    const outerGlowR = isHealing ? 13.5 + castPulse * 3.6 : 8.4;
    const radGrad = ctx.createRadialGradient(fx, fy, 1.5, fx, fy, outerGlowR);
    radGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, outerGlowAlpha + 0.2).toFixed(2)})`);
    radGrad.addColorStop(0.42, `rgba(254, 240, 138, ${outerGlowAlpha.toFixed(2)})`);
    radGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.arc(fx, fy, outerGlowR, 0, Math.PI * 2);
    ctx.fill();

    // Rotating golden sunburst rays
    const rayCount = 8;
    const rayInner = 4.6;
    const rayOuter = isHealing ? 11.4 + castPulse * 2.2 : 7.4;
    ctx.strokeStyle = isHealing ? 'rgba(254, 249, 195, 0.88)' : 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = isHealing ? 1.6 : 1.1;
    for (let r = 0; r < rayCount; r++) {
      const a = time * (isHealing ? 2.4 : 0.9) + (r * Math.PI * 2) / rayCount;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a) * rayInner, fy + Math.sin(a) * rayInner);
      ctx.lineTo(fx + Math.cos(a) * rayOuter, fy + Math.sin(a) * rayOuter);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = hf(gold);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(fx, fy, 4.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = hf('#fef9c3');
  ctx.beginPath();
  ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 31. SPEAR VANGUARD — Agile crimson-and-steel winged partisan lancer        */
/* -------------------------------------------------------------------------- */
function drawSpearVanguard({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const isPiercingThrust = unit.abilityAnimKind === 'piercing_thrust' && unit.abilityAnimTimer > 0;
  const thrustProg = isPiercingThrust
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const baseThrust = vm.thrustNorm < 0 ? vm.thrustNorm * 6.0 : vm.thrustNorm * 12.6;
  // 0: long forward partisan thrust, 1: diagonal rising thrust, 2: sweeping angled spear strike
  const thrustOffset = isPiercingThrust
    ? thrustProg < 0.2
      ? -6.2 * (thrustProg / 0.2)
      : thrustProg < 0.42
        ? -6.2 + ((thrustProg - 0.2) / 0.22) * 22.7
        : 16.5 * Math.pow(1 - (thrustProg - 0.42) / 0.58, 1.6)
    : attackVariant === 2
      ? baseThrust * 0.72
      : baseThrust;
  const spearAngle = isPiercingThrust
    ? 0.03
    : attackVariant === 1
      ? -0.12 + 0.34 * vm.coil - 0.34 * vm.snap
      : attackVariant === 2
        ? -0.12 - 0.38 * vm.coil + 0.42 * vm.snap
        : -0.12 + 0.14 * vm.snap;
  const spearPivotY =
    !isPiercingThrust && attackVariant === 1 && (unit.animState === 'windup' || unit.animState === 'attack')
      ? -23.8 + vm.coil * 2.2 - vm.snap * 2.8
      : -23.8;
  const vanguardLean = isPiercingThrust
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.05 : attackVariant === 2 ? -0.08 : -0.04) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.05 : attackVariant === 2 ? -0.08 : -0.04) * vm.coil +
          (attackVariant === 2 ? 0.1 : attackVariant === 1 ? 0.04 : 0.06) * vm.snap
        : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const steel = lvl >= 4 ? '#d0dae5' : RTS_MATERIALS.steelMid;
  const steelHi = '#eff4f9';
  const steelDark = RTS_MATERIALS.steelDark;
  const crimson = RTS_MATERIALS.crimsonLight;
  const crimsonDark = RTS_MATERIALS.crimsonDark;
  const trim = lvl >= 3 ? RTS_MATERIALS.bronzeLight : steelHi;

  ctx.save();
  if (vanguardLean !== 0) ctx.rotate(vanguardLean);

  drawRealisticLeg(ctx, -2.6, -17.2, -3.8 - stride * 5.0, 0, crimsonDark, steel, steelDark, 3.4, 2.8, steelHi, hitFlash);
  drawRealisticLeg(ctx, 2.6, -17.2, 3.8 + stride * 5.0, 0, crimson, steelHi, steelDark, 3.4, 2.8, steelHi, hitFlash);

  // Crimson vanguard surcoat skirt with chainmail fringe & articulated hip tassets
  ctx.fillStyle = hf(crimsonDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-5.0, -19.0);
  ctx.lineTo(5.0, -19.0);
  ctx.lineTo(6.0, -12.8);
  ctx.lineTo(0.2, -13.9);
  ctx.lineTo(-6.0, -12.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawClothFolds(ctx, -4.8, 4.8, -18.6, -13.4, 3, 'rgba(248, 113, 113, 0.25)', 'rgba(30, 8, 12, 0.48)', hitFlash);
    drawChainmailTexture(ctx, -4.4, -18.2, 8.8, 3.8);
    // Left and right layered vanguard steel tassets with trim
    const drawVanguardTasset = (tx: number, dir: number) => {
      ctx.fillStyle = dir < 0 ? steelDark : steel;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 0.2, -18.7);
      ctx.lineTo(tx + dir * 4.0, -18.4);
      ctx.lineTo(tx + dir * 4.4, -14.0);
      ctx.lineTo(tx - dir * 0.1, -14.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.78;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 0.1, -14.9);
      ctx.lineTo(tx + dir * 4.3, -14.1);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(tx + dir * 1.6, -17.5, 0.7, 0.7);
      ctx.fillRect(tx + dir * 3.0, -17.4, 0.7, 0.7);
    };
    drawVanguardTasset(-1.2, -1);
    drawVanguardTasset(1.2, 1);
  }

  // Layered beveled steel cuirass with engraved brass filigree & crimson vanguard tabard
  drawTaperedTorso(ctx, -30.8, -17.6, 5.8, 4.5, steel, steelHi, steelDark, hitFlash);
  drawArmorFiligree(ctx, 0, -30.2, 4.7, 8.2, trim, hitFlash);
  if (!hitFlash) {
    // Segmented chest plate bevel + steel gorget highlight
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-4.8, -23.8);
    ctx.quadraticCurveTo(0.2, -22.2, 4.8, -23.8);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(2.0, -29.0);
    ctx.quadraticCurveTo(3.4, -26.8, 2.3, -24.5);
    ctx.stroke();
    // Crimson center vanguard tabard stripe with trim & heraldic crest
    ctx.fillStyle = crimson;
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.72;
    ctx.fillRect(-1.85, -29.6, 3.7, 11.4);
    ctx.strokeRect(-1.85, -29.6, 3.7, 11.4);
    drawMiniEmblem(ctx, 0, -25.4, 1.85, 'diamond', '#fde047', RTS_INK, hitFlash);
    drawRivetedPlateOverlay(ctx, 0, -23.4, -21.2, 4.2, 3.8, steelDark, steelHi, '#2a313c', trim, 4, hitFlash);
  }
  drawEngravedBelt(ctx, -4.8, -19.5, 9.6, 2.05, crimsonDark, trim, hitFlash, 'both');

  // Layered steel gorget neck collar
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-4.0, -31.2);
  ctx.lineTo(4.2, -31.2);
  ctx.lineTo(3.6, -29.0);
  ctx.lineTo(-3.4, -29.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Detailed multi-lame vanguard pauldrons
  drawRealisticPauldron(ctx, -5.4, -29.7, 4.0, 2.75, lvl >= 3 ? 3 : 2, steel, steelHi, steelDark, trim, hitFlash);
  drawRealisticPauldron(ctx, 5.4, -29.7, 4.0, 2.75, lvl >= 3 ? 3 : 2, steel, steelHi, steelDark, trim, hitFlash);
  drawRivetRow(ctx, -7.2, -29.3, -3.6, -29.3, 3, 0.44, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, 3.6, -29.3, 7.2, -29.3, 3, 0.44, trim, '#fef3c7', hitFlash);
  drawRivetRow(ctx, -2.6, -30.2, 2.6, -30.2, 3, 0.4, trim, '#fef3c7', hitFlash);

  // Bespoke Refined Open-Faced Plumed Vanguard Bascinet
  drawRealisticHead(ctx, 0.3, -33.6, 2.8, 3.2, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);

  // Flowing crimson crest plume anchored cleanly at bascinet peak (sweeper plume grows with level)
  ctx.fillStyle = hf(crimson);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-0.7, -42.2);
  ctx.quadraticCurveTo(lvl >= 2 ? -9.2 : -6.6, lvl >= 2 ? -47.2 : -45.4, lvl >= 2 ? -13.0 : -9.8, lvl >= 2 ? -39.4 : -39.6);
  ctx.quadraticCurveTo(-8.2, -39.8, -4.4, -40.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(-2.0, -42.4);
    ctx.quadraticCurveTo(lvl >= 2 ? -7.6 : -5.6, -44.6, lvl >= 2 ? -11.0 : -8.0, -40.0);
    ctx.stroke();
  }

  // Sculpted steel bascinet dome, cheek guards & brow trim
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-5.8, -32.2); // left aventail cheek rim
  ctx.quadraticCurveTo(-6.4, -39.2, -0.4, -42.8); // pointed knightly bascinet peak
  ctx.quadraticCurveTo(5.6, -40.0, 6.2, -34.0);
  ctx.lineTo(4.8, -34.4);
  ctx.quadraticCurveTo(3.2, -36.2, 0.2, -36.2); // open-face brow arch
  ctx.quadraticCurveTo(-2.4, -36.0, -3.2, -32.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Bright front dome plate facet
    ctx.fillStyle = steelHi;
    ctx.beginPath();
    ctx.moveTo(-2.6, -37.2);
    ctx.quadraticCurveTo(-2.2, -41.2, -0.2, -42.2);
    ctx.quadraticCurveTo(3.8, -40.0, 4.6, -35.6);
    ctx.quadraticCurveTo(1.2, -37.0, -2.6, -37.2);
    ctx.closePath();
    ctx.fill();
    // Dark rear helmet curve shadow
    ctx.fillStyle = steelDark;
    ctx.beginPath();
    ctx.moveTo(-5.4, -32.6);
    ctx.quadraticCurveTo(-5.6, -37.4, -2.6, -40.2);
    ctx.lineTo(-2.8, -32.6);
    ctx.closePath();
    ctx.fill();
    // Brass/silver brow border trim & rivets
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-3.2, -32.4);
    ctx.quadraticCurveTo(-2.2, -36.2, 0.2, -36.4);
    ctx.quadraticCurveTo(3.2, -36.4, 5.4, -34.5);
    ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(-0.4, -42.4, 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3.7, -34.0, 0.75, 0.75);
    ctx.fillRect(3.9, -35.2, 0.75, 0.75);
    // Specular ridge glint
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-0.3, -41.8);
    ctx.quadraticCurveTo(2.4, -39.8, 3.8, -36.6);
    ctx.stroke();
  }

  // Extended Long Winged Partisan Spear (3 distinct partisan trajectories)
  ctx.save();
  ctx.translate(thrustOffset, spearPivotY);
  ctx.rotate(spearAngle);

  // Seasoned ash shaft with wood grain highlights
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 3.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-17, 1.5);
  ctx.lineTo(44, -1.5);
  ctx.stroke();
  ctx.strokeStyle = hf(RTS_MATERIALS.woodMid);
  ctx.lineWidth = 2.15;
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = RTS_MATERIALS.woodLight;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-12, 0.6);
    ctx.lineTo(-4, 0.2);
    ctx.moveTo(10, -0.5);
    ctx.lineTo(22, -1.1);
    ctx.moveTo(27, -1.3);
    ctx.lineTo(35, -1.7);
    ctx.stroke();
    // Leather cord-wrapped grip centered under gauntleted rear hand
    drawWrappedGrip(ctx, -2.5, 0.8, 6.2, 0.4, 2.8, RTS_MATERIALS.leatherDark, '#ab703f', trim, hitFlash);
  }

  // Steel butt-cap counterweight
  ctx.fillStyle = hf(steelDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-17, 1.5);
  ctx.lineTo(-20.6, 1.75);
  ctx.lineTo(-16.6, 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing Crimson Swallowtail Pennon with gold trim
  if (!hitFlash) {
    ctx.fillStyle = crimson;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(36.8, -1.2);
    ctx.lineTo(25.2, 6.4);
    ctx.lineTo(29.8, 3.8);
    ctx.lineTo(27.0, 7.6);
    ctx.lineTo(34.6, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(35.8, -0.5);
    ctx.lineTo(27.8, 4.7);
    ctx.stroke();
  }

  // Brass socket collar & langet straps securing partisan head
  ctx.fillStyle = hf(trim);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(34.8, -2.5, 6.8, 2.4, 0.5);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawRivetRow(ctx, 36.2, -1.4, 40.0, -1.5, 3, 0.45, RTS_INK, steelHi, hitFlash);
  }

  // Prominent Winged Partisan Spearhead with sharp beveled edges & fuller
  ctx.fillStyle = hf(isPiercingThrust ? '#fde047' : steelHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(42.0, -4.5);
  ctx.lineTo(62.0, -2.2);
  ctx.lineTo(42.5, 1.3);
  ctx.lineTo(39.2, 6.2); // lower swept wing lug
  ctx.lineTo(40.2, 1.1);
  ctx.lineTo(39.8, -4.4);
  ctx.lineTo(38.6, -8.2); // upper swept wing lug
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Lower shaded beveled facet
    ctx.fillStyle = isPiercingThrust ? '#f59e0b' : steel;
    ctx.beginPath();
    ctx.moveTo(42.0, -1.8);
    ctx.lineTo(61.0, -2.2);
    ctx.lineTo(42.5, 1.0);
    ctx.closePath();
    ctx.fill();
    // Recessed center fuller line
    ctx.strokeStyle = isPiercingThrust ? '#b45309' : steelDark;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(41.8, -1.8);
    ctx.lineTo(54.8, -2.1);
    ctx.stroke();
    // Razor bright upper cutting edge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(42.5, -3.7);
    ctx.lineTo(60.0, -2.3);
    ctx.stroke();
    // Wing bevel highlights
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(41.2, -3.8);
    ctx.lineTo(39.0, -7.2);
    ctx.moveTo(41.4, 1.0);
    ctx.lineTo(39.5, 5.2);
    ctx.stroke();
  }

  if (isPiercingThrust && !hitFlash) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(44, -2.2);
    ctx.lineTo(94, -2.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(48, -2.2);
    ctx.lineTo(94, -2.2);
    ctx.stroke();
  } else if (unit.specialAttackChargeMax > 0 && unit.specialAttackChargeCount >= unit.specialAttackChargeMax && !hitFlash) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.5)';
    ctx.beginPath();
    ctx.arc(50, -2.2, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rear armored arm anatomically connected to sculpted gauntlet gripping leather wrap
  drawRealisticArm(ctx, -3.2, -4.0, -1.2, 0.2, 2.2, 0.65, steelDark, steel, steelDark, 2.55, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = steelHi;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(-1.2, 0.2, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(2.2, 0.65);
  ctx.rotate(-0.05);
  ctx.fillStyle = hf(steel);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(-2.2, -1.9, 4.4, 3.8, 1.15);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = steelHi;
    ctx.beginPath();
    ctx.roundRect(-1.6, -1.55, 3.2, 1.2, 0.45);
    ctx.fill();
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.58;
    ctx.beginPath();
    ctx.moveTo(-0.4, -1.55);
    ctx.lineTo(-0.4, 1.55);
    ctx.moveTo(0.8, -1.55);
    ctx.lineTo(0.8, 1.55);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Armored lead forearm brace tucked cleanly behind round vanguard targe
  drawRealisticArm(ctx, 4.4, -27.8, 5.2, -24.4, 5.8, -22.2, steel, steelHi, steelDark, 2.4, hitFlash);
  // Agile crimson-rimmed round vanguard targe on forward arm with rim rivets & crest
  drawRealisticShield(ctx, 5.8, -22.2, 'round', 11.2, 11.2, steelDark, ironDarkFallback(steelDark), trim, crimson, hitFlash);
  if (!hitFlash) {
    drawRivetRow(ctx, 5.8, -26.8, 5.8, -17.6, 2, 0.44, trim, '#fef3c7', false);
    drawRivetRow(ctx, 1.4, -22.2, 10.2, -22.2, 2, 0.44, trim, '#fef3c7', false);
  }
  ctx.restore();
}

function ironDarkFallback(c: string): string {
  return c === '#ffffff' ? '#ffffff' : '#262b33';
}

/* -------------------------------------------------------------------------- */
/* 32. KINGMAKER CHAMPION — Towering sovereign royal knight & winged greatsword*/
/* -------------------------------------------------------------------------- */
function drawKingmaker({ ctx, unit, stride, attackProgress, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const lvl = unit.level;
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const isMajesticSmash = unit.abilityAnimKind === 'majestic_smash' && unit.abilityAnimTimer > 0;
  const smashProg = isMajesticSmash
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  // 0: powerful horizontal greatsword strike, 1: overhead sovereign smash, 2: rising diagonal cleave (zero resting snap!)
  let swordRot =
    attackVariant === 1
      ? -0.14 + swing * 1.24 - 0.12 * vm.env
      : attackVariant === 2
        ? -0.14 - swing * 1.15 + 0.36 * vm.env
        : -0.14 + swing * 0.88;
  let swordShiftX = isMajesticSmash ? 0 : attackVariant === 0 ? vm.snap * 5.2 : attackVariant === 2 ? vm.snap * 3.8 : 0;
  let swordShiftY =
    isMajesticSmash
      ? 0
      : attackVariant === 1
        ? -vm.coil * 5.2 + vm.snap * 3.5
        : attackVariant === 2
          ? vm.coil * 3.6 - vm.snap * 4.5
          : 0;
  let bodyLean =
    unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.14 : attackVariant === 2 ? 0.08 : -0.05) * vm.coil
      : unit.animState === 'attack'
        ? attackVariant === 1
          ? -0.14 * vm.coil + 0.18 * vm.snap
          : attackVariant === 2
            ? 0.08 * vm.coil - 0.04 * vm.snap
            : -0.05 * vm.coil + 0.08 * vm.snap
        : 0;
  if (isMajesticSmash) {
    swordShiftX = 0;
    swordShiftY = 0;
    if (smashProg < 0.54) {
      const p = smashProg / 0.54;
      const raise = Math.sin(p * Math.PI * 0.5);
      swordRot = -0.25 - raise * 1.55;
      bodyLean = -0.12 * raise;
    } else {
      const p = (smashProg - 0.54) / 0.46;
      const slam = Math.sin(Math.min(1, p * 1.65) * Math.PI * 0.5);
      swordRot = -1.8 + slam * 2.75;
      bodyLean = 0.16 * slam;
    }
  }

  const gold = '#e4b84a';
  const goldHi = '#fef08a';
  const goldDark = '#946816';
  const steel = lvl >= 4 ? '#dde5ef' : '#9aa5b4';
  const steelHi = '#f8fafc';
  const steelDark = '#444e5a';
  const steelDeep = '#26303d';
  const royal = '#7f1d3a';
  const royalHi = '#be123c';
  const royalDark = '#450a1e';

  ctx.save();
  if (bodyLean !== 0) ctx.rotate(bodyLean);

  // Flowing royal-crimson sovereign cloak with gold trim & painterly cloth folds
  drawRealisticCloak(ctx, -5.5, -32.2, -14.8 - Math.abs(stride) * 2.5, -6.2, 11.8, hf(royal), hf(royalDark), gold, hitFlash);
  drawClothFolds(ctx, -12.6 - Math.abs(stride) * 1.4, -3.2, -29.0, -7.8, 3, 'rgba(251, 113, 133, 0.24)', 'rgba(69, 10, 30, 0.48)', hitFlash);

  // Heavy gilded greaves & sabatons with knee poleyn caps
  drawRealisticLeg(ctx, -3.3, -18.0, -4.5 - stride * 4.2, 0, steelDark, steel, steelDark, 4.2, 3.4, gold, hitFlash);
  drawRealisticLeg(ctx, 3.3, -18.0, 4.5 + stride * 4.2, 0, steel, steelHi, steelDark, 4.2, 3.4, gold, hitFlash);
  if (!hitFlash) {
    for (const [kx, off] of [[-3.7, -stride * 1.9], [3.7, stride * 1.9]] as [number, number][]) {
      ctx.fillStyle = gold;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(kx - 2.0 + off, -10.8);
      ctx.lineTo(kx + off, -12.6);
      ctx.lineTo(kx + 2.0 + off, -10.8);
      ctx.lineTo(kx + off, -8.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Royal pleated tabard & layered steel/gold sovereign hip tassets
  ctx.fillStyle = hf(royalDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.fillRect(-6.0, -19.5, 12.0, 6.2);
  ctx.strokeRect(-6.0, -19.5, 12.0, 6.2);
  drawClothFolds(ctx, -5.2, 5.2, -19.2, -13.8, 3, 'rgba(251, 113, 133, 0.28)', 'rgba(30, 4, 12, 0.55)', hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-5.0, -14.2);
    ctx.lineTo(5.0, -14.2);
    ctx.moveTo(0, -19.0);
    ctx.lineTo(0, -13.8);
    ctx.stroke();
    // Side steel tasset lames with gold rims & sovereign rivets
    for (const side of [-1, 1] as number[]) {
      ctx.fillStyle = side < 0 ? steelDark : steel;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(side * 3.0, -19.4);
      ctx.lineTo(side * 7.2, -19.4);
      ctx.lineTo(side * 7.6, -13.2);
      ctx.lineTo(side * 3.4, -14.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawRivetRow(ctx, side * 4.2, -18.1, side * 6.5, -18.1, 2, 0.42, gold, goldHi, false);
    }
  }

  // Broad Royal Sovereign Cuirass with layered bevel plate, plackart, engraved filigree & ruby crest
  drawTaperedTorso(ctx, -33.6, -18.2, 7.2, 5.6, steel, steelHi, steelDark, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -25.4, -20.2, 5.2, 4.6, steel, steelHi, steelDark, gold, 3, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = steelHi;
    ctx.strokeStyle = steelDark;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-6.2, -31.8);
    ctx.lineTo(0, -29.8);
    ctx.lineTo(6.2, -31.8);
    ctx.lineTo(5.2, -25.8);
    ctx.lineTo(0, -24.2);
    ctx.lineTo(-5.2, -25.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  drawArmorFiligree(ctx, 0, -32.6, 6.2, 9.2, gold, hitFlash);
  if (!hitFlash) {
    drawFacetedGem(ctx, 0, -26.2, 2.7, 3.8, royalHi, royalDark, '#fda4af', hitFlash);
  }
  drawEngravedBelt(ctx, -6.0, -20.1, 12.0, 2.5, royalDark, gold, hitFlash, 'none');

  // Winged Sovereign 3-lame Pauldrons with raised gilded crest fins & rivets
  drawRealisticPauldron(ctx, -7.0, -32.0, 4.9, 3.4, 3, steel, steelHi, steelDark, gold, hitFlash);
  drawRealisticPauldron(ctx, 7.0, -32.0, 4.9, 3.4, 3, steel, steelHi, steelDark, gold, hitFlash);
  if (!hitFlash) {
    for (const side of [-1, 1] as number[]) {
      ctx.fillStyle = goldHi;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(side * 6.8, -34.0);
      ctx.lineTo(side * 10.6, -37.2);
      ctx.lineTo(side * 9.2, -32.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawRivetRow(ctx, side * 5.2, -32.8, side * 8.6, -30.9, 2, 0.42, gold, goldHi, false);
    }
  }

  // Greathelm + Sovereign 3-Point Royal Crown with ruby centerpiece & gold crown studs
  drawRealisticHead(ctx, 0.2, -35.2, 2.9, 3.3, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  drawRealisticHelmet(ctx, 0.2, -36.4, 'greathelm', 1.06, steel, steelHi, steelDark, gold, false, hitFlash);

  ctx.fillStyle = hf(goldHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-6.8, -43.2);
  ctx.lineTo(-7.2, -49.2);
  ctx.lineTo(-2.6, -45.8);
  ctx.lineTo(0.2, -51.0);
  ctx.lineTo(3.0, -45.8);
  ctx.lineTo(7.4, -49.2);
  ctx.lineTo(7.0, -43.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    drawRivetRow(ctx, -5.2, -44.2, -2.8, -44.2, 2, 0.36, goldDark, goldHi, false);
    drawRivetRow(ctx, 3.2, -44.2, 5.6, -44.2, 2, 0.36, goldDark, goldHi, false);
    drawFacetedGem(ctx, 0.2, -45.6, 1.3, 1.6, royalHi, royalDark, '#fda4af', hitFlash);
  }

  // -------- KINGMAKER SIGNATURE ROYAL GREATSWORD (Moderately Larger & Prestigious!) --------
  ctx.save();
  ctx.translate(2.5 + swordShiftX, -26.5 + swordShiftY);
  ctx.rotate(swordRot);

  ctx.save();
  ctx.translate(7.5, -2.5);
  ctx.rotate(0.45);
  const bladeLen = lvl >= 4 ? 35.8 : 33.2;

  if (isMajesticSmash && !hitFlash) {
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.48)';
    ctx.lineWidth = 9.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -1.5);
    ctx.lineTo(0, -bladeLen - 5.8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.84)';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(0, -3.0);
    ctx.lineTo(0, -bladeLen - 4.2);
    ctx.stroke();
  }

  // Distinctive broad royal greatsword blade with waisted ricasso shoulder flare & engraved fuller
  ctx.fillStyle = hf(steelHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.08;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.7, 0);
  ctx.lineTo(-3.4, -4.4); // ornate stepped ricasso flare
  ctx.lineTo(-2.45, -6.2);
  ctx.lineTo(-2.8, -(bladeLen - 6.8));
  ctx.lineTo(0, -bladeLen);
  ctx.lineTo(2.8, -(bladeLen - 6.8));
  ctx.lineTo(2.45, -6.2);
  ctx.lineTo(3.4, -4.4);
  ctx.lineTo(2.7, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Cool dark-tempered right blade bevel for rich metallic 3D depth
    ctx.fillStyle = '#aebccc';
    ctx.beginPath();
    ctx.moveTo(0, -bladeLen + 0.9);
    ctx.lineTo(2.6, -(bladeLen - 6.8));
    ctx.lineTo(2.25, -6.2);
    ctx.lineTo(3.1, -4.4);
    ctx.lineTo(2.4, -0.2);
    ctx.lineTo(0, -0.2);
    ctx.closePath();
    ctx.fill();

    // Recessed dark-steel central fuller channel inlaid with gold spine & sovereign chevron ticks
    ctx.fillStyle = steelDeep;
    ctx.beginPath();
    ctx.moveTo(-0.95, -2.2);
    ctx.lineTo(-0.7, -(bladeLen - 9.8));
    ctx.lineTo(0, -(bladeLen - 7.8));
    ctx.lineTo(0.7, -(bladeLen - 9.8));
    ctx.lineTo(0.95, -2.2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.lineTo(0, -(bladeLen - 9.5));
    ctx.stroke();

    // Subtle engraved golden crown-rune ticks along lower blade fuller
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.72;
    for (const ty of [-9.5, -14.0, -18.5]) {
      ctx.beginPath();
      ctx.moveTo(-1.3, ty);
      ctx.lineTo(0, ty - 1.3);
      ctx.lineTo(1.3, ty);
      ctx.stroke();
    }

    // Gleaming honed razor outer highlight edge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.5, -6.4);
    ctx.lineTo(-2.7, -(bladeLen - 7.2));
    ctx.lineTo(-0.3, -bladeLen + 1.0);
    ctx.stroke();
  }

  // Prestigious winged sovereign golden crossguard with swept fleur tips & ruby core
  ctx.fillStyle = hf(gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(-8.4, -2.2);
  ctx.lineTo(-5.8, -0.4);
  ctx.lineTo(-2.8, -0.8);
  ctx.lineTo(0, -2.2);
  ctx.lineTo(2.8, -0.8);
  ctx.lineTo(5.8, -0.4);
  ctx.lineTo(8.4, -2.2);
  ctx.lineTo(7.4, 1.4);
  ctx.lineTo(3.2, 2.2);
  ctx.lineTo(-3.2, 2.2);
  ctx.lineTo(-7.4, 1.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = goldHi;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-7.2, -1.2);
    ctx.lineTo(-2.6, 0.2);
    ctx.moveTo(2.6, 0.2);
    ctx.lineTo(7.2, -1.2);
    ctx.stroke();
    drawFacetedGem(ctx, 0, 0.3, 1.65, 1.85, royalHi, royalDark, '#fda4af', hitFlash);
  }

  // Ornate two-handed crimson-leather grip wrapped in gold wire + sovereign diamond ruby pommel
  drawWrappedGrip(ctx, 0, 2.1, 0, 10.5, 3.1, royal, gold, goldHi, hitFlash);
  if (!hitFlash) {
    ctx.fillStyle = goldHi;
    ctx.fillRect(-1.95, 5.6, 3.9, 1.2);
  }
  // Crowned diamond gold pommel with ruby inset
  ctx.fillStyle = hf(goldHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-2.8, 12.2);
  ctx.lineTo(0, 10.0);
  ctx.lineTo(2.8, 12.2);
  ctx.lineTo(0, 15.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = royalHi;
    ctx.beginPath();
    ctx.arc(0, 12.4, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Both articulated gauntleted hands firmly sweeping the Kingmaker hilt
  drawRealisticArm(ctx, -4.5, -3.2, -0.5, 0.8, 4.8, -1.6, steelDark, steel, goldDark, 3.1, hitFlash);
  drawArticulatedGauntlet(ctx, 4.8, -1.6, -0.45, 0.92, steel, steelHi, steelDark, gold, hitFlash);
  drawRealisticArm(ctx, 3.5, -3.2, 5.5, -0.8, 7.6, -2.5, steel, steelHi, goldDark, 3.1, hitFlash);
  drawArticulatedGauntlet(ctx, 7.6, -2.5, -0.6, 0.96, steelHi, '#ffffff', steelDark, gold, hitFlash);
  ctx.restore();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 33. BATTLE SUPPORT — Gold-trimmed banner-bearer, crimson cape & war banner */
/* -------------------------------------------------------------------------- */
function drawBattleSupport({ ctx, unit, stride, attackProgress, time, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const vm = computeBasicVariantMotion(unit, attackProgress, 'medium');
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'medium');
  const isWarCry = unit.abilityAnimKind === 'war_cry' && unit.abilityAnimTimer > 0;
  const cryProg = isWarCry
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const cryLift = isWarCry ? Math.sin(Math.min(1, cryProg * 1.45) * Math.PI) : 0;
  const officerLean = isWarCry
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.09 : attackVariant === 2 ? -0.06 : -0.05) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.09 : attackVariant === 2 ? -0.06 : -0.05) * vm.coil +
          (attackVariant === 2 ? 0.12 : attackVariant === 1 ? 0.1 : 0.07) * vm.snap
        : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const steel = unit.level >= 4 ? '#dde5ef' : '#9aa7b8';
  const steelHi = '#f8fafc';
  const steelDark = '#475569';
  const gold = '#f59e0b';
  const goldHi = '#fef08a';
  const goldDark = '#92400e';
  const crimson = '#991b1b';
  const crimsonHi = '#dc2626';
  const crimsonDark = '#450a0a';

  ctx.save();
  if (officerLean !== 0) ctx.rotate(officerLean);
  // Soft golden aura under banner-bearer during War Cry
  if (!hitFlash && isWarCry) {
    const glow = ctx.createRadialGradient(0, -34, 4, 0, -34, 34);
    glow.addColorStop(0, `rgba(254, 240, 138, ${(0.48 * cryLift).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -34, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing large crimson cape trailing behind
  const capeSway = Math.sin(time * 4.8 + stride * 1.5) * 2.5 - stride * 2.2;
  ctx.fillStyle = hf(crimson);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-4, -30);
  ctx.quadraticCurveTo(-15 + capeSway * 0.6, -21, -18 + capeSway, -6);
  ctx.lineTo(-9 + capeSway * 0.5, -3);
  ctx.lineTo(-2, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Gold cape border trim
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-18 + capeSway, -6);
    ctx.lineTo(-9 + capeSway * 0.5, -3);
    ctx.stroke();
  }

  // Grounded armoured greaves & sabatons (proper legs replacing drawRealisticArm!)
  const legS = stride * 4.5;
  drawRealisticLeg(ctx, -3.5, -16.5, -4.8 - legS, 0, steelDark, steelDark, '#1e293b', 3.4, 2.8, steel, hitFlash);
  drawRealisticLeg(ctx, 3.2, -16.5, 4.6 + legS, 0, steel, steel, '#1e293b', 3.4, 2.8, goldHi, hitFlash);

  // Armored commander torso + crimson surcoat with cloth folds, layered plackart & gold cross-trim
  drawTaperedTorso(ctx, -31.8, -16.5, 8.2, 6.2, steel, steelHi, steelDark, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -29.8, -22.2, 7.2, 5.8, steelDark, steel, '#1e293b', gold, 3, hitFlash);
  drawRivetedPlateOverlay(ctx, 0, -32.0, -29.4, 5.2, 6.0, steel, steelHi, steelDark, gold, 2, hitFlash);

  ctx.fillStyle = hf(crimson);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-5.2, -29.2);
  ctx.lineTo(5.2, -29.2);
  ctx.lineTo(4.4, -14.2);
  ctx.lineTo(-4.4, -14.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawClothFolds(ctx, -3.8, 3.8, -28.0, -15.2, 2, 'rgba(255, 165, 165, 0.25)', 'rgba(69, 10, 10, 0.42)', hitFlash);

  if (!hitFlash) {
    drawMiniEmblem(ctx, 0, -23.5, 2.6, 'cross', goldHi, undefined, false);
  }
  drawArmorFiligree(ctx, 0, -30.5, 6.4, 8.8, goldHi, hitFlash);
  drawEngravedBelt(ctx, -8.4, -19.6, 16.8, 2.8, crimsonDark, goldHi, hitFlash, 'both');

  // Royal 2-lame commander shoulder pauldrons with gilded rivets
  drawRealisticPauldron(ctx, -8.2, -29.6, 5.2, 3.6, 2, steelDark, steelHi, '#1e293b', gold, hitFlash);
  drawRealisticPauldron(ctx, 8.0, -29.6, 5.2, 3.6, 2, steel, steelHi, steelDark, gold, hitFlash);
  drawRivetRow(ctx, -10.8, -27.8, -5.8, -27.8, 2, 0.45, goldHi, '#ffffff', hitFlash);
  drawRivetRow(ctx, 5.8, -27.8, 10.8, -27.8, 2, 0.45, goldHi, '#ffffff', hitFlash);

  // Chibi-heroic commander helm (upgraded to drawRealisticHelmet) with flowing crimson crest plume
  drawRealisticHead(ctx, 0.3, -34.2, 2.85, 3.2, RTS_MATERIALS.skin, RTS_MATERIALS.skinShadow, RTS_MATERIALS.mail, hitFlash);
  drawRealisticHelmet(ctx, 0.3, -36.2, 'barbute', 1.04, steel, steelHi, steelDark, gold, true, hitFlash);
  // Flowing red officer plume
  ctx.fillStyle = hf(crimsonHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-1, -43.5);
  ctx.quadraticCurveTo(-10 + capeSway * 0.3, -47.5, -13 + capeSway * 0.5, -39.5);
  ctx.quadraticCurveTo(-6, -40.8, 0.5, -42.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Prominent Glowing Battle Banner (0: horizontal sweep, 1: overhead banner-halberd chop, 2: forward braced thrust; zero resting snap!)
  ctx.save();
  const poleRot = isWarCry
    ? -0.06
    : attackVariant === 1
      ? swing * 1.1 - 0.14 * vm.env
      : attackVariant === 2
        ? 0.08 * vm.env + vm.snap * 1.32 - vm.coil * 0.25
        : swing * 0.62 + 0.16 * vm.env;
  const poleX = isWarCry
    ? 7.5
    : attackVariant === 2
      ? 7.5 + vm.snap * 8.2 - vm.coil * 2.5
      : attackVariant === 0
        ? 7.5 + vm.snap * 3.8
        : 7.5;
  const poleY = isWarCry
    ? -25 - cryLift * 12
    : attackVariant === 1
      ? -22 - vm.coil * 5.0 + vm.snap * 2.6
      : -22;
  ctx.translate(poleX, poleY);
  ctx.rotate(poleRot);

  // Gold-banded pole
  ctx.fillStyle = hf(goldDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(-1.4, -33, 2.8, 49);
  ctx.strokeRect(-1.4, -33, 2.8, 49);

  // Glowing Spearhead Finial
  if (!hitFlash) {
    ctx.fillStyle = isWarCry ? 'rgba(254, 240, 138, 0.65)' : 'rgba(251, 191, 36, 0.3)';
    ctx.beginPath();
    ctx.arc(0, -34, isWarCry ? 9.5 : 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hf(goldHi);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(3.6, -34);
  ctx.lineTo(0, -29);
  ctx.lineTo(-3.6, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crossbar
  ctx.fillStyle = hf(gold);
  ctx.fillRect(-2.5, -28.5, 16, 2.4);
  ctx.strokeRect(-2.5, -28.5, 16, 2.4);

  // Waving Royal Crimson & Gold War Flag
  const flagWave = Math.sin(time * 7.2 + stride * 2.0) * 2.6;
  ctx.fillStyle = hf(crimsonHi);
  ctx.strokeStyle = hf(goldHi);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -26.5);
  ctx.lineTo(14 + flagWave * 0.4, -26.5 + flagWave * 0.2);
  ctx.lineTo(16 + flagWave, -15);
  ctx.lineTo(12 + flagWave * 0.6, -4);
  ctx.lineTo(6.5, -9.5);
  ctx.lineTo(0, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Glowing golden sun-diamond emblem on banner
    drawFacetedGem(ctx, 7.5 + flagWave * 0.2, -15.5, 3.6, 5.2, gold, goldDark, goldHi, hitFlash);
  }
  ctx.restore();

  // Shielding forearm stays firmly attached to the moving banner pole grip + armored gauntlet
  const gripHandX = poleX + 0.4;
  const gripHandY = isWarCry ? -25 - cryLift * 10 : poleY;
  const gripElbowX = 3.5 + (gripHandX - 3.5) * 0.56;
  const gripElbowY = -26.5 + (gripHandY - -26.5) * 0.52 + 1.2;
  drawRealisticArm(ctx, 3.5, -26.5, gripElbowX, gripElbowY, gripHandX, gripHandY, steel, steelHi, goldDark, 2.8, hitFlash);
  drawArticulatedGauntlet(ctx, gripHandX, gripHandY, 0, 0.95, steel, steelHi, steelDark, gold, hitFlash);
  // Offhand gripping short commander blade + gauntlet
  drawRealisticArm(ctx, -4.5, -26.5, -7.8, -21, -3.5, -18, steelDark, steel, goldDark, 2.7, hitFlash);
  drawArticulatedGauntlet(ctx, -3.5, -18, 0.3, 0.92, steelDark, steel, '#1e293b', gold, hitFlash);

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 34. STONE GOLEM — Massive multi-plate stone colossus with glowing crystals */
/* -------------------------------------------------------------------------- */
function drawStoneGolem({ ctx, unit, stride, attackProgress, time, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const isEq = unit.abilityAnimKind === 'earthquake_smash' && unit.abilityAnimTimer > 0;
  const eqProg = isEq
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const rockBase = '#64748b';
  const rockLight = '#94a3b8';
  const rockHi = '#cbd5e1';
  const rockDark = '#334155';
  const rockDeep = '#1e293b';
  const moss = 'rgba(77, 124, 67, 0.72)';
  const mossHi = 'rgba(134, 179, 98, 0.58)';
  const pulse = 0.72 + Math.sin(time * 4.8) * 0.28;
  const runeGlow = isEq ? '#f0f9ff' : '#38bdf8';
  const runeMid = isEq ? '#7dd3fc' : '#0ea5e9';
  const runeDeep = '#0369a1';
  const crystalHi = isEq ? '#ffffff' : '#e0f2fe';

  // Helper: faceted arcane crystal shard sprouting from stone
  const drawCrystalShard = (
    _ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    ang: number,
    len: number,
    wid: number,
    tint: string = runeMid,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = hf(tint);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-wid * 0.45, 0);
    ctx.lineTo(-wid * 0.58, -len * 0.52);
    ctx.lineTo(0, -len);
    ctx.lineTo(wid * 0.58, -len * 0.46);
    ctx.lineTo(wid * 0.45, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      // Sunlit left crystal facet
      ctx.fillStyle = crystalHi;
      ctx.beginPath();
      ctx.moveTo(-wid * 0.34, -len * 0.14);
      ctx.lineTo(-wid * 0.42, -len * 0.5);
      ctx.lineTo(0, -len + 0.9);
      ctx.lineTo(-wid * 0.05, -len * 0.12);
      ctx.closePath();
      ctx.fill();
      // Deep shadow right facet
      ctx.save();
      ctx.fillStyle = runeDeep;
      ctx.globalAlpha *= 0.52;
      ctx.beginPath();
      ctx.moveTo(0, -len + 0.9);
      ctx.lineTo(wid * 0.44, -len * 0.45);
      ctx.lineTo(wid * 0.34, -len * 0.08);
      ctx.lineTo(0, -len * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  // Helper: subtle 4-point arcane sparkle glint
  const drawSparkle = (sx: number, sy: number, size: number, alpha: number) => {
    if (hitFlash || alpha <= 0.08) return;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.24, -size * 0.24);
    ctx.lineTo(size, 0);
    ctx.lineTo(size * 0.24, size * 0.24);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.24, size * 0.24);
    ctx.lineTo(-size, 0);
    ctx.lineTo(-size * 0.24, -size * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // 0: heavy right-arm smash, 1: sideways stone sweeping strike, 2: overhead two-arm boulder slam (zero resting snap!)
  let torsoLean =
    unit.animState === 'windup'
      ? (attackVariant === 2 ? -0.15 : -0.1) * vm.coil
      : unit.animState === 'attack'
        ? attackVariant === 2
          ? -0.15 * vm.coil + 0.2 * vm.snap
          : -0.1 * vm.coil + 0.14 * vm.snap
        : 0;
  let fistRaise =
    attackVariant === 1
      ? -0.25 * vm.env + swing * 0.62 + vm.snap * 0.35
      : attackVariant === 2
        ? -vm.coil * 1.48 + vm.snap * 1.52
        : swing * 1.02;
  if (isEq) {
    if (eqProg < 0.44) {
      const p = eqProg / 0.44;
      torsoLean = -0.18 * Math.sin(p * Math.PI * 0.5);
      fistRaise = -1.65 * Math.sin(p * Math.PI * 0.5);
    } else {
      const p = (eqProg - 0.44) / 0.56;
      torsoLean = 0.24 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5);
      fistRaise = -1.65 + 2.6 * Math.sin(Math.min(1, p * 1.8) * Math.PI * 0.5);
    }
  }

  ctx.save();
  // Massive stomping pillar legs with boulder knee plates
  const legS = stride * 4.4;
  for (const [lx, off] of [[-10.2, -legS], [9.8, legS]] as [number, number][]) {
    const ox = lx + off * 0.42;
    const isFar = lx < 0;
    // Broad stone leg shaft
    ctx.fillStyle = hf(isFar ? rockDark : rockBase);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ox - 6.8, -22);
    ctx.lineTo(ox + 6.6, -22);
    ctx.lineTo(ox + 7.6, -6);
    ctx.lineTo(ox + 8.4, -0.5);
    ctx.lineTo(ox - 7.8, -0.5);
    ctx.lineTo(ox - 7.4, -6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Faceted front rock highlight & heavy stone toe cap
      ctx.fillStyle = isFar ? rockBase : rockLight;
      ctx.beginPath();
      ctx.moveTo(ox - 2.6, -20.5);
      ctx.lineTo(ox + 5.0, -20.5);
      ctx.lineTo(ox + 4.4, -10.5);
      ctx.lineTo(ox - 1.8, -11.5);
      ctx.closePath();
      ctx.fill();
      // Angular chiseled knee boulder plate
      drawStonePlateSlab(
        ctx,
        ox - 6.0,
        -15.4,
        12.2,
        7.6,
        isFar ? rockBase : rockLight,
        isFar ? rockLight : rockHi,
        rockDark,
        rockDeep,
        undefined,
        false
      );
      // Split rock toes
      ctx.strokeStyle = rockDeep;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(ox - 2.2, -4.2);
      ctx.lineTo(ox - 2.4, -0.8);
      ctx.moveTo(ox + 3.0, -4.0);
      ctx.lineTo(ox + 3.4, -0.8);
      ctx.stroke();
      // Glowing leg fissure
      ctx.save();
      ctx.globalAlpha *= 0.65 + pulse * 0.35;
      ctx.strokeStyle = runeGlow;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox - 0.8, -20.0);
      ctx.lineTo(ox - 2.4, -12.6);
      ctx.lineTo(ox + 1.8, -6.2);
      ctx.lineTo(ox + 0.4, -2.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.rotate(torsoLean);

  // Back crystal cluster sprouting behind shoulders for bold silhouette
  drawCrystalShard(ctx, -14.5, -49.5, -0.58, 12.0, 5.2, runeMid);
  drawCrystalShard(ctx, -10.8, -51.5, -0.32, 9.2, 4.2, runeGlow);
  drawCrystalShard(ctx, 13.5, -49.0, 0.52, 13.2, 5.6, runeMid);
  drawCrystalShard(ctx, 10.2, -51.2, 0.24, 9.6, 4.4, runeGlow);

  // Lower pelvis boulder plate
  ctx.fillStyle = hf(rockDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.45;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14.5, -24.5);
  ctx.lineTo(14.5, -24.5);
  ctx.lineTo(12.2, -16.8);
  ctx.lineTo(0, -14.8);
  ctx.lineTo(-12.2, -16.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Layered chiseled pelvis rock slabs flanking central keystone
    drawStonePlateSlab(ctx, -13.4, -23.6, 6.8, 5.6, rockDark, rockBase, rockDeep, rockDeep, undefined, false);
    drawStonePlateSlab(ctx, 6.6, -23.6, 6.8, 5.6, rockBase, rockLight, rockDark, rockDeep, undefined, false);
    ctx.fillStyle = rockBase;
    ctx.beginPath();
    ctx.moveTo(-6.2, -24.0);
    ctx.lineTo(6.2, -24.0);
    ctx.lineTo(5.0, -17.0);
    ctx.lineTo(0, -15.6);
    ctx.lineTo(-5.0, -17.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = runeGlow;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -23.5);
    ctx.lineTo(0, -16.2);
    ctx.stroke();
  }

  // Colossal multi-plate boulder torso core
  ctx.fillStyle = hf(rockBase);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.55;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-21.2, -43.5);
  ctx.lineTo(-16.5, -52.8);
  ctx.lineTo(-7.5, -56.2);
  ctx.lineTo(8.5, -56.0);
  ctx.lineTo(17.2, -52.0);
  ctx.lineTo(21.4, -42.5);
  ctx.lineTo(16.8, -22.2);
  ctx.lineTo(-16.4, -22.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Deep shadow left armor flank
    ctx.fillStyle = rockDark;
    ctx.beginPath();
    ctx.moveTo(-21.2, -43.5);
    ctx.lineTo(-16.5, -52.8);
    ctx.lineTo(-9.2, -41.5);
    ctx.lineTo(-16.4, -22.2);
    ctx.closePath();
    ctx.fill();
    // Sunlit upper chest rock bevels
    ctx.fillStyle = rockLight;
    ctx.beginPath();
    ctx.moveTo(-16.2, -52.4);
    ctx.lineTo(-7.4, -55.8);
    ctx.lineTo(8.2, -55.6);
    ctx.lineTo(16.8, -51.6);
    ctx.lineTo(12.2, -42.8);
    ctx.lineTo(-11.8, -42.8);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.fillStyle = rockHi;
    ctx.globalAlpha *= 0.28;
    ctx.beginPath();
    ctx.moveTo(-7.0, -54.8);
    ctx.lineTo(7.4, -54.6);
    ctx.lineTo(5.6, -49.0);
    ctx.lineTo(-5.8, -49.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Layered overlapping pectoral granite plates
    for (const side of [-1, 1] as number[]) {
      ctx.fillStyle = side < 0 ? rockBase : rockLight;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(side * 2.4, -48.6);
      ctx.lineTo(side * 16.5, -49.5);
      ctx.lineTo(side * 19.2, -40.8);
      ctx.lineTo(side * 13.8, -32.2);
      ctx.lineTo(side * 3.8, -34.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Layered side rib stone armor slab
      drawStonePlateSlab(
        ctx,
        side < 0 ? -17.8 : 11.4,
        -30.8,
        6.4,
        7.0,
        side < 0 ? rockDeep : rockDark,
        side < 0 ? rockBase : rockLight,
        rockDeep,
        rockDeep,
        runeMid,
        false
      );
      // Raised outer granite collarbone shelf block
      drawStonePlateSlab(
        ctx,
        side < 0 ? -18.2 : 10.6,
        -52.0,
        7.6,
        4.6,
        side < 0 ? rockBase : rockLight,
        rockHi,
        rockDark,
        rockDeep,
        undefined,
        false
      );
    }

    // Chiseled dark moss accents along shoulder shelf & hip rim
    ctx.fillStyle = moss;
    ctx.beginPath();
    ctx.ellipse(-12.5, -51.8, 5.2, 1.9, -0.25, 0, Math.PI * 2);
    ctx.ellipse(11.6, -50.8, 4.4, 1.6, 0.28, 0, Math.PI * 2);
    ctx.ellipse(-13.8, -24.2, 3.6, 1.3, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mossHi;
    ctx.beginPath();
    ctx.ellipse(-12.8, -52.3, 2.8, 0.9, -0.25, 0, Math.PI * 2);
    ctx.ellipse(11.4, -51.2, 2.2, 0.8, 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing arcane chest cavity & rune fissures
  if (!hitFlash) {
    ctx.save();
    ctx.globalAlpha *= pulse * (isEq ? 0.85 : 0.62);
    const coreAura = ctx.createRadialGradient(0, -37.2, 2, 0, -37.2, isEq ? 16 : 12);
    coreAura.addColorStop(0, runeGlow);
    coreAura.addColorStop(0.5, runeMid);
    coreAura.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = coreAura;
    ctx.beginPath();
    ctx.arc(0, -37.2, isEq ? 16 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Jagged glowing energy fissures radiating from core
    ctx.save();
    const baseFissureAlpha = ctx.globalAlpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = runeMid;
    ctx.lineWidth = isEq ? 3.2 : 2.5;
    ctx.globalAlpha = baseFissureAlpha * (0.55 + pulse * 0.35);
    ctx.beginPath();
    ctx.moveTo(-14.8, -46.0);
    ctx.lineTo(-8.4, -40.8);
    ctx.lineTo(-3.2, -37.2);
    ctx.lineTo(-10.8, -29.0);
    ctx.lineTo(-8.2, -23.6);
    ctx.moveTo(15.2, -45.2);
    ctx.lineTo(8.6, -40.2);
    ctx.lineTo(3.2, -37.2);
    ctx.lineTo(11.2, -28.6);
    ctx.lineTo(8.8, -23.8);
    ctx.moveTo(0, -52.0);
    ctx.lineTo(-0.8, -45.0);
    ctx.lineTo(0, -40.0);
    ctx.moveTo(0, -33.2);
    ctx.lineTo(1.0, -27.5);
    ctx.lineTo(-0.4, -22.8);
    ctx.stroke();

    ctx.strokeStyle = runeGlow;
    ctx.lineWidth = isEq ? 1.7 : 1.25;
    ctx.globalAlpha = baseFissureAlpha * 0.9;
    ctx.stroke();
    ctx.restore();

    drawStoneCracks(ctx, -18, -53, 36, 29, runeMid, 'rgba(74, 114, 72, 0.45)', hitFlash);

    // Recessed octagonal stone socket holding faceted crystal core
    ctx.fillStyle = rockDeep;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.8, -42.5);
    ctx.lineTo(4.8, -42.5);
    ctx.lineTo(6.6, -37.2);
    ctx.lineTo(4.6, -31.8);
    ctx.lineTo(-4.6, -31.8);
    ctx.lineTo(-6.6, -37.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFacetedGem(ctx, 0, -37.2, 5.2, 6.0, runeMid, runeDeep, crystalHi, hitFlash);
  }

  // Massive overhanging granite brow head with recessed luminous visor
  ctx.fillStyle = hf(rockLight);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.45;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-10.8, -61.8);
  ctx.lineTo(-4.0, -64.4);
  ctx.lineTo(4.8, -64.2);
  ctx.lineTo(11.2, -61.4);
  ctx.lineTo(12.8, -53.2);
  ctx.lineTo(9.8, -49.2);
  ctx.lineTo(-9.6, -49.2);
  ctx.lineTo(-12.4, -53.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    // Crown shadow & brow ridge
    ctx.fillStyle = rockBase;
    ctx.beginPath();
    ctx.moveTo(-12.0, -53.6);
    ctx.lineTo(12.4, -53.6);
    ctx.lineTo(9.6, -49.4);
    ctx.lineTo(-9.4, -49.4);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.fillStyle = rockHi;
    ctx.globalAlpha *= 0.28;
    ctx.beginPath();
    ctx.moveTo(-9.2, -61.0);
    ctx.lineTo(0, -63.6);
    ctx.lineTo(9.6, -60.6);
    ctx.lineTo(8.0, -57.2);
    ctx.lineTo(-7.8, -57.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Recessed eye cavity & glowing cyan eyes
    ctx.fillStyle = rockDeep;
    ctx.beginPath();
    ctx.moveTo(-7.6, -57.4);
    ctx.lineTo(8.0, -57.4);
    ctx.lineTo(6.8, -52.8);
    ctx.lineTo(-6.6, -52.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = runeGlow;
    ctx.fillRect(-5.6, -56.2, 4.2, 2.5);
    ctx.fillRect(1.8, -56.2, 4.2, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4.4, -55.7, 2.0, 1.3);
    ctx.fillRect(3.0, -55.7, 2.0, 1.3);
    // Small glowing rune vertical crack on forehead
    ctx.strokeStyle = runeGlow;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(0.2, -63.2);
    ctx.lineTo(-0.5, -59.8);
    ctx.lineTo(0.6, -57.8);
    ctx.stroke();
    // Small top head crystal nub
    drawCrystalShard(ctx, -3.5, -63.2, -0.22, 5.2, 2.8, runeGlow);
  }

  // Massive multi-plate swinging boulder arms & armored fists
  for (const [sx, side] of [[-21.2, -1], [21.2, 1]] as [number, number][]) {
    ctx.save();
    const fistShiftX =
      !isEq && side > 0 && attackVariant === 1 ? -vm.coil * 4.5 + vm.snap * 9.5 : 0;
    const fistShiftY =
      !isEq && attackVariant === 2 ? -vm.coil * 4.0 + vm.snap * 3.8 : 0;
    ctx.translate(sx + fistShiftX, -43.5 + fistShiftY);
    const armRot = isEq
      ? fistRaise
      : side > 0
        ? fistRaise
        : attackVariant === 2
          ? fistRaise - stride * 0.25 * (1 - vm.env)
          : attackVariant === 1
            ? -fistRaise * 0.55 - stride * 0.25
            : -stride * 0.25;
    ctx.rotate(armRot);

    // Huge layered shoulder boulder with embedded crystal shard
    ctx.fillStyle = hf(side > 0 ? rockLight : rockDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.45;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-7.2, -5.8);
    ctx.lineTo(0, -8.2);
    ctx.lineTo(7.4, -5.2);
    ctx.lineTo(8.4, 3.8);
    ctx.lineTo(5.2, 7.2);
    ctx.lineTo(-5.4, 7.2);
    ctx.lineTo(-8.2, 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      ctx.save();
      ctx.fillStyle = side > 0 ? rockHi : rockBase;
      ctx.globalAlpha *= 0.26;
      ctx.beginPath();
      ctx.moveTo(-5.8, -5.0);
      ctx.lineTo(0, -7.2);
      ctx.lineTo(6.0, -4.4);
      ctx.lineTo(4.0, -1.0);
      ctx.lineTo(-4.2, -1.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Layered granite pauldron cap slab emphasizing colossal rock mass
      drawStonePlateSlab(ctx, -6.2, -3.2, 12.4, 5.4, side > 0 ? rockBase : rockDark, side > 0 ? rockHi : rockBase, rockDeep, rockDeep, undefined, false);
      drawCrystalShard(ctx, side * 4.6, -5.0, side * 0.58, 7.4, 3.4, runeGlow);
    }

    // Thick recessed granite elbow joint with glowing band
    ctx.fillStyle = hf(rockDeep);
    ctx.beginPath();
    ctx.roundRect(-5.0, 5.2, 10.0, 4.8, 2.0);
    ctx.fill();
    if (!hitFlash) {
      ctx.strokeStyle = runeMid;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4.2, 7.6);
      ctx.lineTo(4.2, 7.6);
      ctx.stroke();
    }

    // Enormous faceted gauntlet forearm & stone knuckle fist
    ctx.fillStyle = hf(side > 0 ? rockBase : rockDark);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-6.8, 8.8);
    ctx.lineTo(6.8, 8.8);
    ctx.lineTo(8.6, 17.5);
    ctx.lineTo(7.4, 27.6);
    ctx.lineTo(-7.2, 27.6);
    ctx.lineTo(-8.4, 17.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Forearm layered granite armor slab
      drawStonePlateSlab(ctx, -6.0, 9.6, 12.0, 8.2, side > 0 ? rockLight : rockBase, side > 0 ? rockHi : rockLight, rockDark, rockDeep, undefined, false);
      // Heavy knuckle plates
      ctx.fillStyle = rockLight;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 1.0;
      for (const kx of [-4.6, 0, 4.6]) {
        ctx.beginPath();
        ctx.roundRect(kx - 2.1, 21.8, 4.2, 4.8, 1.0);
        ctx.fill();
        ctx.stroke();
      }
      // Glowing forearm fissure
      ctx.save();
      ctx.globalAlpha *= 0.65 + pulse * 0.35;
      ctx.strokeStyle = runeGlow;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 10.5);
      ctx.lineTo(-2.6, 16.5);
      ctx.lineTo(2.4, 20.6);
      ctx.stroke();
      ctx.restore();
      // Small outer crystal spur on forearm
      drawCrystalShard(ctx, side * 7.2, 14.5, side * 1.15, 5.8, 2.8, runeMid);
    }
    ctx.restore();
  }

  // Subtle restrained sparkling glints around embedded crystals and chest core
  const sp1 = 0.5 + 0.5 * Math.sin(time * 3.8 + 0.4);
  const sp2 = 0.5 + 0.5 * Math.sin(time * 4.5 + 2.1);
  const sp3 = 0.5 + 0.5 * Math.sin(time * 3.2 + 4.0);
  const sp4 = 0.5 + 0.5 * Math.sin(time * 5.1 + 1.2);
  drawSparkle(-18.5, -56.5, 2.6 + sp1 * 1.4, sp1 * 0.9);
  drawSparkle(19.0, -56.0, 2.4 + sp2 * 1.5, sp2 * 0.88);
  drawSparkle(-1.2, -37.5, 2.0 + sp3 * 1.4, sp3 * 0.72);
  drawSparkle(10.5, -60.0, 1.8 + sp4 * 1.2, sp4 * 0.8);

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 35. HOLY TANK — Layered white/gold sanctuary titan with heavy war hammer   */
/* -------------------------------------------------------------------------- */
function drawHolyTank({ ctx, unit, stride, attackProgress, time, hitFlash, attackVariant = 0 }: TroopRenderContext) {
  const vm = computeBasicVariantMotion(unit, attackProgress, 'heavy');
  const isFortress = unit.abilityAnimKind === 'divine_fortress' && unit.abilityAnimTimer > 0;
  const fProg = isFortress
    ? Math.max(0, Math.min(1, 1 - unit.abilityAnimTimer / Math.max(0.05, unit.abilityAnimDuration)))
    : 0;
  const fLift = isFortress ? Math.sin(Math.min(1, fProg * 1.4) * Math.PI) : 0;
  const swing = computeSwingAngle(unit.animState, attackProgress, unit.windupRatio, 'heavy');
  const htLean = isFortress
    ? 0
    : unit.animState === 'windup'
      ? (attackVariant === 1 ? -0.07 : attackVariant === 0 ? -0.09 : -0.05) * vm.coil
      : unit.animState === 'attack'
        ? (attackVariant === 1 ? -0.07 : attackVariant === 0 ? -0.09 : -0.05) * vm.coil +
          (attackVariant === 1 ? 0.13 : attackVariant === 0 ? 0.08 : 0.09) * vm.snap
        : 0;
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const ivory = '#f8fafc';
  const pearl = '#e2e8f0';
  const silver = '#cbd5e1';
  const slateShade = '#64748b';
  const ironDeep = '#334155';
  const gold = '#eab308';
  const goldHi = '#fef08a';
  const goldDark = '#a16207';
  const leather = '#5c3a21';
  const tabardBlue = '#1e3a8a';

  ctx.save();
  if (htLean !== 0) ctx.rotate(htLean);

  // Radiant golden aura behind Holy Tank during Divine Fortress
  if (!hitFlash && isFortress) {
    const aura = ctx.createRadialGradient(4, -27, 6, 4, -27, 42);
    aura.addColorStop(0, `rgba(254, 240, 138, ${(0.6 * fLift).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(234, 179, 8, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(4, -27, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Heavy ivory-and-gold cathedral plate legs (proper armored greaves, knee cops & sabatons)
  const legS = stride * 3.4;
  for (const [lx, off, isFar] of [[-5.6, -legS, true], [5.4, legS, false]] as [number, number, boolean][]) {
    const ox = lx + off * 0.48;
    // Armored shin/greave
    ctx.fillStyle = hf(isFar ? silver : ivory);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ox - 4.4, -18.5);
    ctx.lineTo(ox + 4.4, -18.5);
    ctx.lineTo(ox + 4.6, -4.6);
    ctx.lineTo(ox - 4.2, -4.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy armored sabaton foot
    ctx.fillStyle = hf(isFar ? slateShade : silver);
    ctx.beginPath();
    ctx.moveTo(ox - 4.2, -5.2);
    ctx.lineTo(ox + 4.8, -5.2);
    ctx.lineTo(ox + 6.4, -1.2);
    ctx.lineTo(ox + 5.8, -0.4);
    ctx.lineTo(ox - 4.6, -0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      // Vertical gold trim stripe on shin
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(ox + 0.2, -16.8);
      ctx.lineTo(ox + 0.2, -5.2);
      ctx.stroke();
      // Gold toe rim
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(ox - 3.6, -2.0);
      ctx.lineTo(ox + 5.8, -2.0);
      ctx.stroke();
      // Sculpted knee poleyn cap
      ctx.fillStyle = isFar ? pearl : ivory;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(ox - 4.4, -12.8);
      ctx.lineTo(ox + 0.2, -15.0);
      ctx.lineTo(ox + 4.8, -12.6);
      ctx.lineTo(ox + 4.0, -9.2);
      ctx.lineTo(ox - 3.8, -9.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Flowing royal-blue & gold sanctuary tabard drape between legs
  ctx.fillStyle = hf(tabardBlue);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4.8, -18.5);
  ctx.lineTo(4.8, -18.5);
  ctx.lineTo(5.6, -5.5);
  ctx.lineTo(0, -3.0);
  ctx.lineTo(-5.6, -5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawClothFolds(ctx, -4.4, 4.4, -18.2, -5.8, 2, 'rgba(147, 197, 253, 0.28)', 'rgba(15, 23, 42, 0.52)', hitFlash);
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-3.9, -18.0);
    ctx.lineTo(-4.5, -6.2);
    ctx.lineTo(0, -4.2);
    ctx.lineTo(4.5, -6.2);
    ctx.lineTo(3.9, -18.0);
    ctx.stroke();
    // Crisp gold sanctuary cross emblem on tabard
    drawMiniEmblem(ctx, 0, -11.4, 3.3, 'cross', goldHi, gold, false);
  }

  // Broad white-and-gold cathedral plate cuirass (layered beveled silhouette)
  ctx.fillStyle = hf(ivory);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.35;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-12.6, -34.2);
  ctx.lineTo(-7.8, -37.2);
  ctx.lineTo(7.8, -37.2);
  ctx.lineTo(12.6, -34.2);
  ctx.lineTo(11.4, -18.2);
  ctx.lineTo(-11.4, -18.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Left shadow bevel & right sunlit face for 3D armor depth
    ctx.fillStyle = pearl;
    ctx.beginPath();
    ctx.moveTo(-12.2, -34.0);
    ctx.lineTo(-2.0, -36.8);
    ctx.lineTo(-1.2, -18.6);
    ctx.lineTo(-11.0, -18.6);
    ctx.closePath();
    ctx.fill();
    // Upper pectoral armor ridge
    ctx.fillStyle = ivory;
    ctx.strokeStyle = slateShade;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-11.0, -32.2);
    ctx.lineTo(0, -29.8);
    ctx.lineTo(11.0, -32.2);
    ctx.lineTo(10.0, -25.2);
    ctx.lineTo(0, -23.0);
    ctx.lineTo(-10.0, -25.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ornate golden cross breastplate filigree
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -35.8);
    ctx.lineTo(0, -19.2);
    ctx.moveTo(-9.2, -28.0);
    ctx.lineTo(9.2, -28.0);
    ctx.stroke();
    // Central sapphire/sun chest stud
    drawFacetedGem(ctx, 0, -28.0, 2.3, 2.6, gold, goldDark, goldHi, hitFlash);
  }
  drawArmorFiligree(ctx, 0, -35.2, 9.8, 11.4, goldHi, hitFlash);
  // Layered waist plackart reinforcing the lower cathedral cuirass
  drawRivetedPlateOverlay(ctx, 0, -25.2, -20.2, 8.8, 7.6, ivory, '#ffffff', pearl, gold, 4, hitFlash);

  // Layered waist faulds / armored hip tassets with gold rivets
  for (const side of [-1, 1] as number[]) {
    ctx.fillStyle = hf(side < 0 ? silver : ivory);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(side * 4.4, -18.8);
    ctx.lineTo(side * 12.2, -19.2);
    ctx.lineTo(side * 12.8, -11.6);
    ctx.lineTo(side * 5.0, -12.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(side * 5.2, -13.6);
      ctx.lineTo(side * 12.2, -12.6);
      ctx.stroke();
      drawRivetRow(ctx, side * 5.8, -17.6, side * 10.8, -17.6, 3, 0.45, gold, goldHi, false);
    }
  }
  drawEngravedBelt(ctx, -11.8, -20.2, 23.6, 3.2, goldDark, goldHi, hitFlash, 'none');

  // High armored gorget neck guard with gold trim & rivets
  ctx.fillStyle = hf(pearl);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-8.8, -36.8);
  ctx.lineTo(8.8, -36.8);
  ctx.lineTo(7.4, -33.2);
  ctx.lineTo(0, -31.8);
  ctx.lineTo(-7.4, -33.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-7.8, -35.8);
    ctx.lineTo(7.8, -35.8);
    ctx.stroke();
    drawRivetRow(ctx, -5.8, -33.9, 5.8, -33.9, 3, 0.42, gold, goldHi, false);
  }

  // Massive 3-lame layered cathedral pauldrons with curved gold rims
  for (const side of [-1, 1] as number[]) {
    ctx.save();
    ctx.translate(side * 12.8, -33.2);
    ctx.rotate(side * 0.16);
    // Lower lame plate
    ctx.fillStyle = hf(side < 0 ? silver : pearl);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(0, 3.2, 6.2, 4.0, side * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Main domed cathedral pauldron
    ctx.fillStyle = hf(side < 0 ? pearl : ivory);
    ctx.strokeStyle = hf(gold);
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(-6.6 * side, -2.6);
    ctx.quadraticCurveTo(0, -7.8, 7.2 * side, -1.8);
    ctx.lineTo(6.6 * side, 2.8);
    ctx.quadraticCurveTo(0, 4.8, -6.2 * side, 2.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    if (!hitFlash) {
      // Gold winglet fin & sun rivet
      ctx.fillStyle = goldHi;
      ctx.beginPath();
      ctx.moveTo(side * 2.2, -5.2);
      ctx.lineTo(side * 6.8, -8.8);
      ctx.lineTo(side * 5.6, -2.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, -0.5, 1.35, 0, Math.PI * 2);
      ctx.fill();
      drawRivetRow(ctx, -4.6 * side, 1.6, 4.8 * side, 1.6, 3, 0.44, gold, goldHi, false);
    }
    ctx.restore();
  }

  // Sculpted Winged Sanctuary Greathelm
  ctx.fillStyle = hf(ivory);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-8.2, -48.2);
  ctx.lineTo(0, -52.8);
  ctx.lineTo(8.4, -48.2);
  ctx.lineTo(9.0, -37.2);
  ctx.lineTo(0, -34.6);
  ctx.lineTo(-8.8, -37.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Left shading facet
    ctx.fillStyle = pearl;
    ctx.beginPath();
    ctx.moveTo(-8.0, -48.0);
    ctx.lineTo(0, -52.4);
    ctx.lineTo(0, -35.0);
    ctx.lineTo(-8.5, -37.4);
    ctx.closePath();
    ctx.fill();
    // Gold crown ridge & cross face-guard
    ctx.fillStyle = gold;
    ctx.fillRect(-1.6, -51.6, 3.2, 16.4);
    ctx.fillRect(-8.4, -43.2, 17.0, 3.0);
    ctx.fillStyle = goldHi;
    ctx.fillRect(-0.8, -51.2, 1.2, 15.6);
    // Dark recessed visor slit with faint warm sanctuary glint
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-6.8, -42.5, 13.8, 2.0);
    ctx.fillStyle = goldHi;
    ctx.fillRect(-4.6, -42.0, 2.4, 1.0);
    ctx.fillRect(2.4, -42.0, 2.4, 1.0);
    // Breathing slits on lower helm cheek plates
    ctx.fillStyle = ironDeep;
    for (const bx of [-5.2, -3.4, 3.4, 5.2]) {
      ctx.fillRect(bx - 0.5, -38.8, 1.0, 2.2);
    }
    // Layered feathered ivory-and-gold helm wings
    for (const side of [-1, 1] as number[]) {
      ctx.fillStyle = ivory;
      ctx.strokeStyle = goldDark;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(side * 8.2, -44.2);
      ctx.lineTo(side * 15.6, -53.2);
      ctx.lineTo(side * 13.8, -47.0);
      ctx.lineTo(side * 15.2, -45.6);
      ctx.lineTo(side * 12.2, -42.2);
      ctx.lineTo(side * 8.2, -40.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = goldHi;
      ctx.beginPath();
      ctx.moveTo(side * 8.2, -44.0);
      ctx.lineTo(side * 13.8, -50.6);
      ctx.lineTo(side * 11.4, -44.2);
      ctx.closePath();
      ctx.fill();
    }
    // Tiny top golden finial crest
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-2.0, -52.2);
    ctx.lineTo(0, -55.8);
    ctx.lineTo(2.0, -52.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Heavy 3D Sanctuary War Hammer (0: heavy vertical strike, 1: shield-bash brace, 2: downward sweeping attack; zero resting snap!)
  const htHammerRot =
    attackVariant === 0
      ? -0.14 + swing * 1.15 - 0.06 * vm.env
      : attackVariant === 2
        ? -0.14 + swing * 0.92 + vm.snap * 0.42
        : -0.14 + swing * 0.35;
  const htHammerX = attackVariant === 2 ? vm.snap * 6.5 : 0;
  const htHammerY = attackVariant === 0 ? -vm.coil * 5.0 + vm.snap * 2.8 : 0;
  ctx.save();
  ctx.translate(-10.8 + htHammerX, -27.5 + htHammerY);
  ctx.rotate(htHammerRot);

  // Armored upper arm & vambrace sleeve anchoring gauntleted hammer hand back to left pauldron
  ctx.fillStyle = hf(pearl);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.roundRect(-2.4, -7.2, 4.8, 6.2, 1.8);
  ctx.fill();
  ctx.stroke();

  // Thick reinforced steel/leather war hammer haft
  ctx.fillStyle = hf(ironDeep);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.roundRect(-2.0, -21.5, 4.0, 31.0, 1.2);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Cord-wrapped leather grip + gold ferrules & collar rings
    drawWrappedGrip(ctx, 0, -5.0, 0, 5.5, 3.6, leather, goldHi, goldDark, false);
    // Gold grip collar rings
    ctx.fillStyle = gold;
    ctx.fillRect(-2.4, -14.2, 4.8, 2.0);
    ctx.fillRect(-2.3, -6.2, 4.6, 1.6);
  }

  // Heavy gold spiked pommel cap
  ctx.fillStyle = hf(gold);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-2.8, 8.8);
  ctx.lineTo(2.8, 8.8);
  ctx.lineTo(0, 13.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rear armor-piercing forged pick/spike on back of hammerhead
  ctx.fillStyle = hf(silver);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-6.2, -24.6);
  ctx.lineTo(-12.6, -22.2);
  ctx.lineTo(-6.2, -19.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Large 3D faceted octagonal cathedral hammerhead
  ctx.fillStyle = hf(ivory);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-7.2, -28.0);
  ctx.lineTo(6.2, -28.0);
  ctx.lineTo(9.2, -25.4);
  ctx.lineTo(9.2, -18.2);
  ctx.lineTo(6.2, -15.6);
  ctx.lineTo(-7.2, -15.6);
  ctx.lineTo(-8.8, -18.6);
  ctx.lineTo(-8.8, -25.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // 3D beveled side planes
    ctx.fillStyle = slateShade;
    ctx.beginPath();
    ctx.moveTo(-8.4, -24.8);
    ctx.lineTo(-6.8, -27.4);
    ctx.lineTo(-6.8, -16.2);
    ctx.lineTo(-8.4, -18.8);
    ctx.closePath();
    ctx.fill();
    // Bright flanged striking face
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(5.6, -27.4);
    ctx.lineTo(8.8, -25.2);
    ctx.lineTo(8.8, -18.4);
    ctx.lineTo(5.6, -16.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ridge teeth along impact face + brass corner rivets
    ctx.strokeStyle = slateShade;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(5.8, -23.4);
    ctx.lineTo(8.6, -23.4);
    ctx.moveTo(5.8, -20.2);
    ctx.lineTo(8.6, -20.2);
    ctx.stroke();
    // Ornate gold center collar band wrapping hammerhead
    ctx.fillStyle = gold;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.fillRect(-2.8, -28.4, 5.6, 13.2);
    ctx.strokeRect(-2.8, -28.4, 5.6, 13.2);
    ctx.fillStyle = goldHi;
    ctx.fillRect(-1.2, -27.8, 2.0, 12.0);
    drawRivetRow(ctx, 0, -26.2, 0, -17.4, 3, 0.52, goldDark, goldHi, false);
    // Tiny top finial spike
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-2.4, -28.4);
    ctx.lineTo(0, -33.2);
    ctx.lineTo(2.4, -28.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Articulated gauntleted hand firmly gripping the hammer haft
  drawArticulatedGauntlet(ctx, -0.6, -0.4, 0.04, 1.45, ivory, '#ffffff', silver, gold, hitFlash);
  ctx.restore();

  // ENORMOUS OVERSIZED WHITE & GOLD CITADEL SHIELD (surges powerfully forward on variant 1 shield-bash!)
  ctx.save();
  const shieldLift = isFortress
    ? -10 * fLift
    : unit.animState === 'attack'
      ? vm.snap * (attackVariant === 1 ? -2.2 : attackVariant === 2 ? 2.8 : 2.0) +
        (1 - Math.min(1, vm.snap + vm.coil)) * Math.sin(time * 2.8) * 0.8
      : unit.animState === 'windup'
        ? (1 - vm.coil) * Math.sin(time * 2.8) * 0.8
        : Math.sin(time * 2.8) * 0.8;
  const shieldPushX = isFortress
    ? 4 * fLift
    : unit.animState === 'attack'
      ? attackVariant === 1
        ? -2.8 * vm.coil + 10.3 * vm.snap
        : attackVariant === 2
          ? -1.2 * vm.snap
          : 3.0 * vm.snap
      : unit.animState === 'windup' && attackVariant === 1
        ? -2.8 * vm.coil
        : 0;
  ctx.translate(10.8 + shieldPushX, -23.5 + shieldLift);
  ctx.rotate(isFortress ? -0.05 : attackVariant === 1 ? 0.18 * vm.snap : swing * 0.22);

  // Drop glow behind shield when Divine Fortress pulses
  if (!hitFlash && isFortress) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.88)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-12.8, -20.8);
    ctx.lineTo(12.8, -20.8);
    ctx.lineTo(12.8, 9.6);
    ctx.quadraticCurveTo(9.2, 20.8, 0, 24.8);
    ctx.quadraticCurveTo(-9.2, 20.8, -12.8, 9.6);
    ctx.closePath();
    ctx.stroke();
  }

  // Towering armored citadel shield body (~45 units tall, ~25 units wide!)
  ctx.fillStyle = hf(ivory);
  ctx.strokeStyle = hf(gold);
  ctx.lineWidth = 3.0;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-12.2, -20.2);
  ctx.lineTo(12.2, -20.2);
  ctx.lineTo(12.2, 9.0);
  ctx.quadraticCurveTo(8.6, 19.6, 0, 23.8);
  ctx.quadraticCurveTo(-8.6, 19.6, -12.2, 9.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer crisp ink contour around gold rim
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  if (!hitFlash) {
    // 3D inner bevel shading & steel inset trim
    ctx.fillStyle = pearl;
    ctx.beginPath();
    ctx.moveTo(0, -17.6);
    ctx.lineTo(9.6, -17.6);
    ctx.lineTo(9.6, 8.0);
    ctx.quadraticCurveTo(6.8, 17.0, 0, 20.6);
    ctx.closePath();
    ctx.fill();

    // Inner engraved framing border
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-9.6, -17.6);
    ctx.lineTo(9.6, -17.6);
    ctx.lineTo(9.6, 8.0);
    ctx.quadraticCurveTo(6.8, 17.0, 0, 20.6);
    ctx.quadraticCurveTo(-6.8, 17.0, -9.6, 8.0);
    ctx.closePath();
    ctx.stroke();

    // Perimeter gold border rivets reinforcing the towering citadel shield
    drawRivetRow(ctx, -10.4, -18.4, 10.4, -18.4, 5, 0.72, gold, goldHi, false);
    drawRivetRow(ctx, -10.6, -13.0, -10.6, 7.4, 4, 0.68, gold, goldHi, false);
    drawRivetRow(ctx, 10.6, -13.0, 10.6, 7.4, 4, 0.68, gold, goldHi, false);
    drawRivetRow(ctx, -8.2, 13.0, 0, 21.4, 3, 0.66, gold, goldHi, false);
    drawRivetRow(ctx, 8.2, 13.0, 0, 21.4, 3, 0.66, gold, goldHi, false);

    // Subtle specular sheen band across top-left shield face
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-9.0, -17.0);
    ctx.lineTo(-2.5, -17.0);
    ctx.lineTo(-9.0, -2.5);
    ctx.closePath();
    ctx.fill();

    // Towering golden cross emblem with crisp outline
    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -15.4);
    ctx.lineTo(0, 17.8);
    ctx.moveTo(-8.4, -3.5);
    ctx.lineTo(8.4, -3.5);
    ctx.stroke();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Glowing golden sun medallion boss
    drawFacetedGem(ctx, 0, -3.5, 4.4, 4.6, gold, goldDark, goldHi, hitFlash);
  }
  ctx.restore();

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 36. FIRE SIEGE — Reinforced timber/iron furnace cart & fiery wheels        */
/* -------------------------------------------------------------------------- */
function drawFireSiege({ ctx, unit, attackProgress, time, hitFlash }: TroopRenderContext) {
  const isFiring = unit.animState === 'attack';
  const isWindup = unit.animState === 'windup';
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);

  const wood = '#5c3a21';
  const woodLight = '#7c4e2d';
  const woodDark = '#331d0e';
  const iron = '#374151';
  const ironDark = '#111827';
  const flameOrange = '#f97316';
  const flameYellow = '#fde047';
  const ember = '#ef4444';

  const wheelSpin = unit.animState === 'march' ? unit.walkPhase * 1.4 : 0;
  const armAngle = isWindup
    ? -0.95 - attackProgress * 0.55
    : isFiring
      ? 0.45 - Math.sin(attackProgress * Math.PI) * 0.2
      : -0.78;
  const flicker = Math.sin(time * 16) * 1.8;

  ctx.save();

  // Rear iron frame brace
  ctx.fillStyle = hf(woodDark);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-24, -22, 46, 13, 2.5);
  ctx.fill();
  ctx.stroke();

  // Glowing open furnace chamber in the heart of the cart
  ctx.fillStyle = hf(ironDark);
  ctx.strokeStyle = hf(iron);
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-12, -24, 24, 15, 3);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Furnace bed flames & glowing iron grate bars
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.arc(0, -14.5, 8.5 + flicker * 0.3, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = flameOrange;
    ctx.beginPath();
    ctx.arc(-3, -15, 5.2, Math.PI, 0);
    ctx.arc(3.5, -15, 4.6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = flameYellow;
    ctx.beginPath();
    ctx.arc(0, -15, 3.6 + flicker * 0.2, Math.PI, 0);
    ctx.fill();
    // Vertical iron furnace bars
    ctx.strokeStyle = iron;
    ctx.lineWidth = 1.5;
    for (const bx of [-6, -2, 2, 6]) {
      ctx.beginPath();
      ctx.moveTo(bx, -23.5);
      ctx.lineTo(bx, -9.5);
      ctx.stroke();
    }
  }

  // Reinforced beveled oak side-beam & iron strap brackets with rivets
  drawFacetedRect(ctx, -22, -20, 44, 9.5, hf(wood), hf(woodLight), hf(woodDark), RTS_INK, 1.4);
  if (!hitFlash) {
    // Sunlit oak timber grain striations & wrought iron side brackets + brass rivets
    ctx.strokeStyle = 'rgba(255, 228, 181, 0.28)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-19, -17.5);
    ctx.lineTo(19, -17.5);
    ctx.moveTo(-16, -13.8);
    ctx.lineTo(16, -13.8);
    ctx.stroke();
    ctx.fillStyle = iron;
    ctx.fillRect(-20.5, -20, 3.6, 9.5);
    ctx.fillRect(16.9, -20, 3.6, 9.5);
    drawRivetRow(ctx, -18.7, -18.4, -18.7, -12.0, 2, 0.48, '#d4a359', '#fef3c7', false);
    drawRivetRow(ctx, 18.7, -18.4, 18.7, -12.0, 2, 0.48, '#d4a359', '#fef3c7', false);
  }

  // Beveled timber uprights & reinforced diagonal A-frame brace with iron end-caps
  drawWoodBeam(ctx, -16, -19, -16, -31.5, 5.2, wood, woodLight, woodDark, iron, '#d4a359', hitFlash);
  drawWoodBeam(ctx, 13, -19, 13, -33.5, 5.6, wood, woodLight, woodDark, iron, '#d4a359', hitFlash);
  drawWoodBeam(ctx, -16, -20, 11, -33, 4.0, woodDark, wood, '#221308', iron, '#d4a359', hitFlash);

  // Small iron exhaust chimney stack venting warm furnace glow behind frame
  if (!hitFlash) {
    ctx.fillStyle = ironDark;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.fillRect(-10.5, -34.5, 4.4, 11.0);
    ctx.strokeRect(-10.5, -34.5, 4.4, 11.0);
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.arc(-8.3, -36.2 + flicker * 0.4, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Launching beveled timber arm, iron ladle & blazing flaming payload
  ctx.save();
  ctx.translate(2, -22);
  ctx.rotate(armAngle);
  drawWoodBeam(ctx, -26, 0, 4, 0, 5.4, woodLight, '#9c663e', woodDark, iron, '#d4a359', hitFlash);
  // Iron ladle scoop
  ctx.fillStyle = hf(iron);
  ctx.beginPath();
  ctx.arc(-26, 0, 5.6, 0.2, Math.PI * 1.4);
  ctx.fill();
  ctx.stroke();

  // Blazing flaming ammo when armed / winding up
  if (!isFiring || attackProgress < 0.25) {
    if (!hitFlash) {
      const fGlow = ctx.createRadialGradient(-26, -3, 1, -26, -3, 11);
      fGlow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      fGlow.addColorStop(0.6, 'rgba(249, 115, 22, 0.45)');
      fGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = fGlow;
      ctx.beginPath();
      ctx.arc(-26, -3, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hf(ember);
    ctx.beginPath();
    ctx.arc(-26, -2.5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    if (!hitFlash) {
      ctx.fillStyle = flameYellow;
      ctx.beginPath();
      ctx.arc(-26, -3, 2.7 + flicker * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Front iron ramming prow
  ctx.fillStyle = hf(iron);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(21, -20);
  ctx.lineTo(28, -14.5);
  ctx.lineTo(21, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy iron-rimmed fiery wheels
  for (const wx of [-15.5, 14.5]) {
    ctx.save();
    ctx.translate(wx, -8.5);
    if (!hitFlash) {
      // Glowing ember heat ring inside wheel rim
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(wheelSpin);
    ctx.fillStyle = hf(woodDark);
    ctx.strokeStyle = hf(flameOrange);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Separate outer ink rim path so the glowing orange inner rim isn't overwritten
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = hf(woodLight);
    ctx.lineWidth = 1.8;
    for (let s = 0; s < 4; s++) {
      const ang = (s * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -7.2, Math.sin(ang) * -7.2);
      ctx.lineTo(Math.cos(ang) * 7.2, Math.sin(ang) * 7.2);
      ctx.stroke();
    }
    // Molten hub cap
    ctx.fillStyle = hf(flameYellow);
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}



