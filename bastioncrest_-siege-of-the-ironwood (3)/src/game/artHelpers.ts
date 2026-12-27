/**
 * Shared stylized medieval-fantasy painterly rendering helpers.
 * Designed for high readability on mobile screens with low Canvas 2D allocation overhead.
 */

export const INK_DARK = '#141720';
export const INK_SOFT = 'rgba(18, 22, 32, 0.72)';

/**
 * Draws a faceted beveled box (top sunlit face, front face, subtle shadow trim, crisp ink edge)
 * to create the grounded, hand-painted 3D feel of stylized medieval fantasy armor, timber, and stone.
 */
export function drawFacetedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  baseColor: string,
  highlightColor: string,
  shadowColor: string,
  outlineColor = INK_DARK,
  radius = 2
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = baseColor;
  ctx.fill();

  // Top-left sunlit bevel
  ctx.fillStyle = highlightColor;
  ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), Math.max(1.5, Math.min(3.5, h * 0.25)));

  // Bottom-right ambient shadow plane
  ctx.fillStyle = shadowColor;
  ctx.fillRect(x + 1, y + h - Math.max(1.5, Math.min(4, h * 0.28)), Math.max(1, w - 2), Math.max(1.5, Math.min(4, h * 0.28)));

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
}

/**
 * Draws an articulated medieval leg (upper thigh + armored greave/boot) for believable proportions.
 */
export function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  thighColor: string,
  bootColor: string,
  thickness = 4.2,
  greaveTrim?: string
) {
  const kneeX = (hipX + footX) * 0.5 + 1.2;
  const kneeY = (hipY + footY) * 0.5 - 0.5;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Dark ink contour
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = thickness + 2;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();

  // Upper thigh
  ctx.strokeStyle = thighColor;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.stroke();

  // Lower greave / leather boot
  ctx.strokeStyle = bootColor;
  ctx.lineWidth = thickness * 0.96;
  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();

  if (greaveTrim) {
    ctx.fillStyle = greaveTrim;
    ctx.fillRect(kneeX - 1.5, kneeY - 1, 3, 2);
  }

  // Grounded boot toe
  ctx.fillStyle = bootColor;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(footX + 1.4, footY - 0.6, thickness * 0.65, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Draws a layered cloak or cape behind the character with subtle fold shading.
 */
export function drawCloak(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  hemX: number,
  hemY: number,
  widthAtHem: number,
  mainColor: string,
  shadowColor: string,
  trimColor?: string
) {
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(
    (shoulderX + hemX) * 0.5 - 3,
    (shoulderY + hemY) * 0.5,
    hemX - widthAtHem * 0.5,
    hemY
  );
  ctx.lineTo(hemX + widthAtHem * 0.5, hemY - 2);
  ctx.lineTo(shoulderX + 3, shoulderY + 3);
  ctx.closePath();
  ctx.fillStyle = mainColor;
  ctx.fill();

  // Fold shadow
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 2);
  ctx.lineTo(hemX - widthAtHem * 0.2, hemY - 1);
  ctx.lineTo(hemX + widthAtHem * 0.35, hemY - 2);
  ctx.lineTo(shoulderX + 3, shoulderY + 4);
  ctx.closePath();
  ctx.fillStyle = shadowColor;
  ctx.fill();

  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(
    (shoulderX + hemX) * 0.5 - 3,
    (shoulderY + hemY) * 0.5,
    hemX - widthAtHem * 0.5,
    hemY
  );
  ctx.lineTo(hemX + widthAtHem * 0.5, hemY - 2);
  ctx.stroke();

  if (trimColor) {
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hemX - widthAtHem * 0.48, hemY - 0.5);
    ctx.lineTo(hemX + widthAtHem * 0.45, hemY - 2.2);
    ctx.stroke();
  }
}

/**
 * Draws a medieval kite, round, or tower shield with bevel highlight, metal rim, and boss/emblem.
 */
export function drawMedievalShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shape: 'kite' | 'round' | 'tower',
  w: number,
  h: number,
  faceColor: string,
  shadowColor: string,
  rimColor: string,
  emblemColor?: string
) {
  ctx.save();
  ctx.translate(x, y);

  if (shape === 'round') {
    const r = w * 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = faceColor;
    ctx.fill();

    // Lower-right shadow crescent
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, -0.3, Math.PI * 0.85);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = shadowColor;
    ctx.fill();

    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 0.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.8, 0, Math.PI * 2);
    ctx.stroke();

    // Central iron/brass shield boss
    ctx.fillStyle = rimColor;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2, r * 0.34), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'kite') {
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -h * 0.45);
    ctx.lineTo(w * 0.5, -h * 0.45);
    ctx.lineTo(w * 0.44, h * 0.12);
    ctx.lineTo(0, h * 0.55);
    ctx.lineTo(-w * 0.44, h * 0.12);
    ctx.closePath();
    ctx.fillStyle = faceColor;
    ctx.fill();

    // Right-half shaded plane for 3D ridge
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.45);
    ctx.lineTo(w * 0.5, -h * 0.45);
    ctx.lineTo(w * 0.44, h * 0.12);
    ctx.lineTo(0, h * 0.55);
    ctx.closePath();
    ctx.fillStyle = shadowColor;
    ctx.fill();

    if (emblemColor) {
      ctx.strokeStyle = emblemColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.25);
      ctx.lineTo(0, h * 0.3);
      ctx.moveTo(-w * 0.24, -h * 0.04);
      ctx.lineTo(w * 0.24, -h * 0.04);
      ctx.stroke();
    }

    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -h * 0.45);
    ctx.lineTo(w * 0.5, -h * 0.45);
    ctx.lineTo(w * 0.44, h * 0.12);
    ctx.lineTo(0, h * 0.55);
    ctx.lineTo(-w * 0.44, h * 0.12);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Tower shield
    drawFacetedRect(ctx, -w * 0.5, -h * 0.5, w, h, faceColor, '#ffffff22', shadowColor, rimColor, 3);
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 - 0.5, -h * 0.5 - 0.5, w + 1, h + 1, 3.2);
    ctx.stroke();

    if (emblemColor) {
      ctx.fillStyle = emblemColor;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.22);
      ctx.lineTo(w * 0.24, 0);
      ctx.lineTo(0, h * 0.24);
      ctx.lineTo(-w * 0.24, 0);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws a medieval pauldron (shoulder plate) with sunlit rim.
 */
export function drawPauldron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  plateColor: string,
  highlightColor: string,
  trimColor?: string
) {
  ctx.fillStyle = plateColor;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.15, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.78, ry * 0.72, -0.15, Math.PI * 1.1, Math.PI * 1.75);
  ctx.stroke();

  if (trimColor) {
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - rx * 0.9, y + 0.5);
    ctx.lineTo(x + rx * 0.9, y + 0.5);
    ctx.stroke();
  }
}

/**
 * Deterministic lightweight hash for procedural texture tiles (never allocates per-frame).
 */
export function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/* -------------------------------------------------------------------------- */
/* STYLIZED ALBION + MAPLESTORY CHIBI FANTASY CHARACTER HELPERS               */
/* -------------------------------------------------------------------------- */

export const RTS_INK = '#131622';

export const RTS_MATERIALS = {
  skin: '#f2c6a0',
  skinShadow: '#c78f69',
  skinHighlight: '#ffe2c8',
  cheekBlush: 'rgba(229, 115, 115, 0.34)',
  steelLight: '#e2ecfa',
  steelMid: '#92a4ba',
  steelDark: '#48566b',
  ironDark: '#2c3647',
  mail: '#5d6c80',
  mailHi: '#a4b6cc',
  leatherLight: '#ab703f',
  leatherMid: '#7a4a24',
  leatherDark: '#472812',
  woodLight: '#a67440',
  woodMid: '#734d25',
  woodDark: '#452c14',
  bronzeLight: '#f6cb52',
  bronzeMid: '#ce8f2c',
  bronzeDark: '#7c4f12',
  blueLight: '#4d88de',
  blueMid: '#2a59a6',
  blueDark: '#163366',
  crimsonLight: '#e04c59',
  crimsonMid: '#a82834',
  crimsonDark: '#5e131b',
  forestLight: '#4eb06e',
  forestMid: '#2c7547',
  forestDark: '#164026',
  linenLight: '#f4efe6',
  linenMid: '#d2c8b6',
  linenDark: '#8c806d',
  slateCloth: '#3e4756',
  slateDark: '#212733',
  arcaneLight: '#7364f0',
  arcaneMid: '#4839a8',
  arcaneDark: '#241a61',
} as const;

/**
 * Draws a stylized chibi-heroic articulated leg (sturdy thigh, knee armor, thick cuffed RPG boot).
 */
export function drawRealisticLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  thighColor: string,
  greaveColor: string,
  bootColor: string,
  thighThickness = 3.6,
  shinThickness = 3.0,
  kneePlateColor?: string,
  hitFlash = false
) {
  const thk = thighThickness * 1.3;
  const shn = shinThickness * 1.34;
  const dx = footX - hipX;
  const dy = footY - hipY;
  // Slightly lower compact chibi knee joint
  const kneeX = hipX + dx * 0.48 + 1.05;
  const kneeY = hipY + dy * 0.52 - 0.1;
  const ankleX = footX - dx * 0.05;
  const ankleY = footY - 2.1;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Crisp silhouette ink contour
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = thk + 2.0;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.stroke();

  ctx.lineWidth = shn + 2.0;
  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(ankleX, ankleY);
  ctx.stroke();

  // Upper thigh
  ctx.strokeStyle = hitFlash ? '#ffffff' : thighColor;
  ctx.lineWidth = thk;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.stroke();

  // Lower greave / cuffed boot shaft
  ctx.strokeStyle = hitFlash ? '#ffffff' : greaveColor;
  ctx.lineWidth = shn;
  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(ankleX, ankleY);
  ctx.stroke();

  // Top-left boot/greave highlight sheen & cuffed rim band
  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = Math.max(0.95, shn * 0.28);
    ctx.beginPath();
    ctx.moveTo(kneeX - 0.5, kneeY + 0.5);
    ctx.lineTo(ankleX - 0.5, ankleY - 0.6);
    ctx.stroke();

    // Subtle sculpted cuff collar band around upper boot shaft
    const cuffX = kneeX + (ankleX - kneeX) * 0.24;
    const cuffY = kneeY + (ankleY - kneeY) * 0.24;
    ctx.strokeStyle = greaveColor === bootColor ? 'rgba(255, 255, 255, 0.22)' : 'rgba(20, 23, 34, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cuffX - shn * 0.56, cuffY);
    ctx.lineTo(cuffX + shn * 0.56, cuffY - 0.3);
    ctx.stroke();
  }

  // Optional articulated poleyn / knee cop with rivet highlight
  if (kneePlateColor) {
    ctx.fillStyle = hitFlash ? '#ffffff' : kneePlateColor;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(kneeX + 0.4, kneeY, shn * 0.58, 1.9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.arc(kneeX - 0.15, kneeY - 0.55, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Chunky stylized RPG fantasy boot / sabaton with beveled toe glint & sole trim
  ctx.fillStyle = hitFlash ? '#ffffff' : bootColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(footX - shn * 0.58, footY - 0.2);
  ctx.lineTo(footX - shn * 0.5, footY - 3.0);
  ctx.lineTo(footX + shn * 0.72, footY - 2.75);
  ctx.quadraticCurveTo(footX + shn * 1.38, footY - 1.6, footX + shn * 1.22, footY - 0.1);
  ctx.lineTo(footX + shn * 1.0, footY + 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(footX + shn * 0.44, footY - 1.85, shn * 0.38, 0.75, 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dark sole crease for grounded contact
    ctx.strokeStyle = 'rgba(15, 18, 28, 0.48)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(footX - shn * 0.5, footY + 0.05);
    ctx.lineTo(footX + shn * 1.08, footY + 0.15);
    ctx.stroke();
  }
}

/**
 * Draws an expressive chibi arm with thicker forearm/bracer and readable gauntleted fist.
 */
export function drawRealisticArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  elbowX: number,
  elbowY: number,
  handX: number,
  handY: number,
  sleeveColor: string,
  forearmColor: string,
  handColor: string,
  thickness = 2.9,
  hitFlash = false
) {
  const thk = thickness * 1.26;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = thk + 1.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  ctx.strokeStyle = hitFlash ? '#ffffff' : sleeveColor;
  ctx.lineWidth = thk;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(elbowX, elbowY);
  ctx.stroke();

  ctx.strokeStyle = hitFlash ? '#ffffff' : forearmColor;
  ctx.lineWidth = thk * 0.94;
  ctx.beginPath();
  ctx.moveTo(elbowX, elbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  if (!hitFlash) {
    // Upper-arm warm sunlit bevel highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = Math.max(0.75, thk * 0.22);
    ctx.beginPath();
    ctx.moveTo(shoulderX - 0.25, shoulderY - 0.35);
    ctx.lineTo(elbowX - 0.25, elbowY - 0.35);
    ctx.stroke();

    // Forearm bracer highlight ridge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = Math.max(0.85, thk * 0.26);
    ctx.beginPath();
    ctx.moveTo(elbowX - 0.3, elbowY - 0.3);
    ctx.lineTo(handX - 0.3, handY - 0.3);
    ctx.stroke();

    // Wrist gauntlet / bracer cuff ring
    const dx = handX - elbowX;
    const dy = handY - elbowY;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const cuffX = elbowX + dx * 0.68;
    const cuffY = elbowY + dy * 0.68;
    ctx.strokeStyle = 'rgba(20, 23, 34, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cuffX + nx * thk * 0.5, cuffY + ny * thk * 0.5);
    ctx.lineTo(cuffX - nx * thk * 0.5, cuffY - ny * thk * 0.5);
    ctx.stroke();
  }

  ctx.fillStyle = hitFlash ? '#ffffff' : handColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.arc(handX, handY, thk * 0.66, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Crisp knuckle specular glint on gauntleted/bare fist
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.arc(handX - thk * 0.16, handY - thk * 0.2, Math.max(0.55, thk * 0.22), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws a stocky chibi heroic torso with stylized 3D sunlit bevel, bounce rim, and crisp ink contour.
 */
export function drawTaperedTorso(
  ctx: CanvasRenderingContext2D,
  topY: number,
  bottomY: number,
  shoulderHalfW: number,
  waistHalfW: number,
  baseColor: string,
  highlightColor: string,
  shadowColor: string,
  hitFlash = false
) {
  const sW = shoulderHalfW * 1.24;
  const wW = waistHalfW * 1.26;
  const adjTopY = topY + 0.8;
  const chestY = adjTopY + (bottomY - adjTopY) * 0.38;

  ctx.beginPath();
  ctx.moveTo(-sW, adjTopY + 1.3);
  ctx.quadraticCurveTo(0, adjTopY - 1.4, sW, adjTopY + 1.3);
  ctx.lineTo(sW * 0.97, chestY);
  ctx.lineTo(wW, bottomY);
  ctx.lineTo(-wW, bottomY);
  ctx.lineTo(-sW * 0.97, chestY);
  ctx.closePath();
  ctx.fillStyle = hitFlash ? '#ffffff' : baseColor;
  ctx.fill();

  if (!hitFlash) {
    // Left sunlit shoulder/chest bevel
    ctx.beginPath();
    ctx.moveTo(-sW + 0.8, adjTopY + 1.5);
    ctx.lineTo(0.2, adjTopY + 0.2);
    ctx.lineTo(-0.4, bottomY - 0.6);
    ctx.lineTo(-wW + 0.7, bottomY - 0.6);
    ctx.lineTo(-sW * 0.93, chestY);
    ctx.closePath();
    ctx.fillStyle = highlightColor;
    ctx.fill();

    // Right shadow plane
    ctx.beginPath();
    ctx.moveTo(0.9, adjTopY + 0.4);
    ctx.lineTo(sW - 0.6, adjTopY + 1.5);
    ctx.lineTo(sW * 0.95, chestY);
    ctx.lineTo(wW - 0.4, bottomY - 0.4);
    ctx.lineTo(0.4, bottomY - 0.4);
    ctx.closePath();
    ctx.fillStyle = shadowColor;
    ctx.fill();

    // Subtle upper collarbone specular rim & central armor crest ridge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-sW * 0.78, adjTopY + 1.2);
    ctx.quadraticCurveTo(-sW * 0.2, adjTopY - 0.4, sW * 0.35, adjTopY + 0.6);
    ctx.stroke();

    // Subtle vertical sternum/cuirass center ridge for 3D sculpted volume
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, adjTopY + 0.6);
    ctx.lineTo(0, bottomY - 1.2);
    ctx.stroke();

    // Grounded lower waist ambient occlusion trim line
    ctx.strokeStyle = 'rgba(15, 18, 28, 0.34)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-wW + 0.9, bottomY - 0.85);
    ctx.lineTo(wW - 0.9, bottomY - 0.85);
    ctx.stroke();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-sW, adjTopY + 1.3);
  ctx.quadraticCurveTo(0, adjTopY - 1.4, sW, adjTopY + 1.3);
  ctx.lineTo(sW * 0.97, chestY);
  ctx.lineTo(wW, bottomY);
  ctx.lineTo(-wW, bottomY);
  ctx.lineTo(-sW * 0.97, chestY);
  ctx.closePath();
  ctx.stroke();
}

/**
 * Adds subtle staggered chainmail ring ticks across a rectangular torso or skirt zone.
 */
export function drawChainmailTexture(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tickColor = 'rgba(226, 232, 240, 0.32)'
) {
  ctx.strokeStyle = tickColor;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let row = 0; row * 2.3 < h; row++) {
    const ry = y + 1.2 + row * 2.3;
    const shift = row % 2 === 0 ? 0 : 1.5;
    for (let cx = x + 1.4 + shift; cx < x + w - 1.4; cx += 3.0) {
      ctx.moveTo(cx, ry);
      ctx.lineTo(cx + 1.1, ry + 0.9);
    }
  }
  ctx.stroke();
}

/**
 * Draws an expressive chibi fantasy head with RPG eyes, specular brow highlight, warm cheek tint, and short sturdy neck.
 */
export function drawRealisticHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx = 3.3,
  ry = 3.85,
  skinColor: string = RTS_MATERIALS.skin,
  shadowColor: string = RTS_MATERIALS.skinShadow,
  neckColor: string = RTS_MATERIALS.skinShadow,
  hitFlash = false
) {
  const crx = rx * 1.7;
  const cry = ry * 1.52;
  const cy = y + 0.6;

  // Short sturdy chibi collar / neck
  ctx.fillStyle = hitFlash ? '#ffffff' : neckColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.fillRect(x - crx * 0.42, cy + cry * 0.55, crx * 0.84, 2.4);
  ctx.strokeRect(x - crx * 0.42, cy + cry * 0.55, crx * 0.84, 2.4);

  // Rounded chibi head silhouette (slightly fuller cheeks)
  ctx.beginPath();
  ctx.ellipse(x, cy, crx, cry, 0, 0, Math.PI * 2);
  ctx.fillStyle = hitFlash ? '#ffffff' : skinColor;
  ctx.fill();

  if (!hitFlash) {
    // Soft underside jawline shadow
    ctx.beginPath();
    ctx.ellipse(x - crx * 0.1, cy + cry * 0.22, crx * 0.86, cry * 0.72, 0, 0.22, Math.PI * 1.12);
    ctx.fillStyle = shadowColor;
    ctx.fill();

    // Subtle sunlit upper-left forehead glow
    ctx.save();
    ctx.globalAlpha *= 0.44;
    ctx.beginPath();
    ctx.ellipse(x - crx * 0.22, cy - cry * 0.34, crx * 0.46, cry * 0.26, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = RTS_MATERIALS.skinHighlight;
    ctx.fill();
    ctx.restore();

    const isLightSkin = skinColor === RTS_MATERIALS.skin || skinColor.startsWith('#f');
    // Subtle sculpted side ear tucked behind cheek
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(x - crx * 0.92, cy + cry * 0.08, crx * 0.16, cry * 0.22, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Warm RPG cheek blush tint (subtle on shaded/dark heads)
    if (isLightSkin) {
      ctx.fillStyle = RTS_MATERIALS.cheekBlush;
      ctx.beginPath();
      ctx.ellipse(x + crx * 0.06, cy + cry * 0.25, crx * 0.21, cry * 0.125, 0, 0, Math.PI * 2);
      ctx.fill();
      // Delicate anime/JRPG nose tip dot/shadow
      ctx.fillStyle = shadowColor;
      ctx.beginPath();
      ctx.ellipse(x + crx * 0.34, cy + cry * 0.18, 0.55, 0.42, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive MapleStory × JRPG eyes facing right with vertical iris depth & double catchlights
    const eyeY = cy + cry * 0.01;
    const nearEyeX = x + crx * 0.48;
    const farEyeX = x + crx * 0.06;

    const drawJrpgEye = (ex: number, ew: number, eh: number, primaryDot: number) => {
      // Crisp sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, ew, eh, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deep upper iris
      ctx.fillStyle = '#182035';
      ctx.beginPath();
      ctx.ellipse(ex + ew * 0.18, eyeY + 0.08, ew * 0.68, eh * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rich lower iris jewel bounce tint
      ctx.fillStyle = isLightSkin ? '#5a82b8' : '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(ex + ew * 0.18, eyeY + eh * 0.34, ew * 0.52, eh * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp upper lash line with subtle tapered outer wing
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 1.05;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY - eh * 0.06, ew * 1.04, eh * 1.0, 0, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();

      // Soft lower lid rim for cleaner chibi definition
      ctx.strokeStyle = 'rgba(24, 32, 53, 0.32)';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + eh * 0.08, ew * 0.88, eh * 0.88, 0, Math.PI * 0.22, Math.PI * 0.78);
      ctx.stroke();

      // Primary upper-left white catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - ew * 0.06, eyeY - eh * 0.28, primaryDot, 0, Math.PI * 2);
      ctx.fill();

      // Secondary lower-right micro sparkle catchlight
      ctx.beginPath();
      ctx.arc(ex + ew * 0.38, eyeY + eh * 0.26, primaryDot * 0.56, 0, Math.PI * 2);
      ctx.fill();
    };

    drawJrpgEye(farEyeX, crx * 0.165, cry * 0.225, 0.48);
    drawJrpgEye(nearEyeX, crx * 0.185, cry * 0.245, 0.55);

    // Subtle rosy second blush dot on near cheek for charming chibi warmth
    if (isLightSkin) {
      ctx.fillStyle = 'rgba(232, 120, 120, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x + crx * 0.62, cy + cry * 0.28, crx * 0.14, cry * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny determined chibi mouth line tucked softly below nose
      ctx.strokeStyle = 'rgba(130, 74, 58, 0.68)';
      ctx.lineWidth = 0.75;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + crx * 0.2, cy + cry * 0.46);
      ctx.quadraticCurveTo(x + crx * 0.34, cy + cry * 0.52, x + crx * 0.48, cy + cry * 0.44);
      ctx.stroke();
    }

    // Determined hero brows
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.92;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(farEyeX - crx * 0.16, eyeY - cry * 0.36);
    ctx.lineTo(farEyeX + crx * 0.16, eyeY - cry * 0.26);
    ctx.moveTo(nearEyeX - crx * 0.15, eyeY - cry * 0.28);
    ctx.lineTo(nearEyeX + crx * 0.19, eyeY - cry * 0.38);
    ctx.stroke();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, cy, crx, cry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/**
 * Draws oversized chibi Albion-inspired medieval helmets with crisp 3D steel bevels, gold/bronze trim, and expressive visors.
 */
export function drawRealisticHelmet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  style: 'kettle' | 'nasal' | 'sallet' | 'barbute' | 'greathelm' | 'bascinet',
  scale = 1,
  steel: string = RTS_MATERIALS.steelMid,
  steelHi: string = RTS_MATERIALS.steelLight,
  steelDark: string = RTS_MATERIALS.steelDark,
  trim: string = RTS_MATERIALS.bronzeMid,
  hasMailCoif = true,
  hitFlash = false
) {
  const cScale = scale * 1.46;
  ctx.save();
  ctx.translate(x, y + 0.6);
  ctx.scale(cScale, cScale);

  const fSteel = hitFlash ? '#ffffff' : steel;
  const fHi = hitFlash ? '#ffffff' : steelHi;
  const fDark = hitFlash ? '#ffffff' : steelDark;
  const fTrim = hitFlash ? '#ffffff' : trim;

  // Chainmail aventail / coif protecting neck and lower cheeks
  if (hasMailCoif && style !== 'greathelm') {
    ctx.fillStyle = hitFlash ? '#ffffff' : RTS_MATERIALS.mail;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4.4, -0.8);
    ctx.lineTo(-4.9, 4.4);
    ctx.lineTo(1.4, 4.7);
    ctx.lineTo(3.4, 2.5);
    ctx.lineTo(1.2, -0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;

  if (style === 'kettle') {
    // Sculpted dome crown
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.arc(0, -1.2, 4.3, Math.PI, Math.PI * 2);
    ctx.lineTo(4.3, 0.3);
    ctx.lineTo(-4.3, 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wide beveled kettle brim with top edge sheen
    ctx.fillStyle = fDark;
    ctx.beginPath();
    ctx.moveTo(-6.8, 0.6);
    ctx.lineTo(-4.4, -0.8);
    ctx.lineTo(4.5, -0.8);
    ctx.lineTo(7.0, 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      ctx.strokeStyle = fHi;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-0.6, -1.2, 3.15, Math.PI * 1.1, Math.PI * 1.68);
      ctx.stroke();
      // Subtle rim rivets on kettle brow band
      ctx.fillStyle = fTrim;
      ctx.fillRect(-3.4, -0.5, 0.75, 0.75);
      ctx.fillRect(0, -0.5, 0.75, 0.75);
      ctx.fillRect(3.0, -0.5, 0.75, 0.75);
    }
  } else if (style === 'nasal') {
    // Conical warrior nasal helm
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.moveTo(-4.6, 0);
    ctx.quadraticCurveTo(-3.6, -4.9, 0.2, -6.4);
    ctx.quadraticCurveTo(3.9, -4.5, 4.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gilded/bronze brow band + crisp nasal guard
    ctx.fillStyle = fTrim;
    ctx.fillRect(-4.7, -0.8, 9.4, 1.5);
    ctx.strokeRect(-4.7, -0.8, 9.4, 1.5);

    ctx.fillStyle = fSteel;
    ctx.fillRect(1.7, 0, 1.45, 3.1);
    ctx.strokeRect(1.7, 0, 1.45, 3.1);

    if (!hitFlash) {
      ctx.strokeStyle = fHi;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-2.6, -1.3);
      ctx.lineTo(-0.3, -5.0);
      ctx.stroke();
      ctx.fillStyle = fHi;
      ctx.fillRect(-3.5, -0.45, 0.7, 0.7);
      ctx.fillRect(2.1, 0.5, 0.6, 1.8);
    }
  } else if (style === 'sallet') {
    // Sleek gothic sallet with elongated tail & hinged visor
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.moveTo(-6.6, 2.2);
    ctx.lineTo(-4.5, -1.3);
    ctx.quadraticCurveTo(-2.5, -5.1, 0.6, -5.1);
    ctx.quadraticCurveTo(4.6, -4.7, 4.9, -0.3);
    ctx.lineTo(4.7, 2.1);
    ctx.lineTo(0.4, 2.3);
    ctx.lineTo(-2.5, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Visor slit + subtle determined eye glint & cheek pivot rivet
    ctx.fillStyle = RTS_INK;
    ctx.fillRect(0.8, -0.9, 3.7, 1.3);
    if (!hitFlash) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(2.1, -0.55, 1.2, 0.58);
      ctx.fillStyle = fTrim;
      ctx.beginPath();
      ctx.arc(-1.8, 0.6, 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fHi;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-3.5, -2.3);
      ctx.quadraticCurveTo(-0.5, -4.5, 3.2, -3.2);
      ctx.stroke();
    }
  } else if (style === 'barbute') {
    // Heavy closed barbute / armet with sculpted brow band
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.moveTo(-4.9, 3.3);
    ctx.lineTo(-4.7, -1.7);
    ctx.quadraticCurveTo(-1.0, -5.7, 4.5, -2.0);
    ctx.lineTo(4.8, 3.1);
    ctx.lineTo(0.8, 3.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = RTS_INK;
    ctx.fillRect(0.3, -1.0, 4.0, 1.35);
    ctx.fillRect(2.2, -0.8, 1.4, 3.2);

    ctx.fillStyle = fTrim;
    ctx.fillRect(-4.6, -2.2, 9.1, 1.25);
    if (!hitFlash) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(1.5, -0.65, 1.15, 0.62);
      ctx.fillStyle = fHi;
      ctx.fillRect(-3.6, -1.9, 0.7, 0.65);
      ctx.fillRect(3.2, -1.9, 0.7, 0.65);
      ctx.strokeStyle = fHi;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-3.2, -3.1);
      ctx.quadraticCurveTo(0, -5.0, 2.9, -3.2);
      ctx.stroke();
    }
  } else if (style === 'bascinet') {
    // Knightly pointed pig-face bascinet
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.moveTo(-4.9, 3.1);
    ctx.lineTo(-4.5, -1.9);
    ctx.quadraticCurveTo(-0.6, -5.7, 3.3, -3.3);
    ctx.lineTo(5.8, 0.6);
    ctx.lineTo(3.2, 2.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = RTS_INK;
    ctx.fillRect(0.9, -1.1, 3.6, 1.25);

    if (!hitFlash) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(2.0, -0.75, 1.1, 0.58);
      ctx.fillStyle = fTrim;
      ctx.beginPath();
      ctx.arc(-0.9, 0.3, 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fHi;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-2.5, -2.6);
      ctx.lineTo(1.9, -3.7);
      ctx.stroke();
    }
  } else {
    // Stylized sculpted Greathelm with gold cross, gleaming eye slit & corner rivets
    ctx.fillStyle = fSteel;
    ctx.beginPath();
    ctx.moveTo(-5.0, 4.1);
    ctx.lineTo(-4.7, -4.4);
    ctx.quadraticCurveTo(0, -5.1, 4.6, -4.4);
    ctx.lineTo(5.0, 4.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!hitFlash) {
      ctx.fillStyle = fDark;
      ctx.fillRect(1.0, -4.1, 3.5, 7.7);
      ctx.fillStyle = fHi;
      ctx.fillRect(-4.2, -4.0, 2.4, 7.5);
    }

    ctx.fillStyle = fTrim;
    ctx.fillRect(-4.8, -1.2, 9.6, 1.55);
    ctx.fillRect(0.5, -4.3, 1.55, 8.0);
    ctx.fillStyle = RTS_INK;
    ctx.fillRect(-0.2, -1.4, 4.8, 1.4);
    if (!hitFlash) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(1.7, -1.0, 1.25, 0.62);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-3.8, -3.5, 0.7, 0.7);
      ctx.fillRect(-3.8, 2.2, 0.7, 0.7);
    }
  }

  ctx.restore();
}

/**
 * Draws bold Albion-style multi-lame sculpted shoulder pauldrons with crisp sunlit rim.
 */
export function drawRealisticPauldron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  lames: 1 | 2 | 3,
  plateColor: string,
  highlightColor: string,
  shadowColor: string,
  trimColor?: string,
  hitFlash = false
) {
  const crx = rx * 1.28;
  const cry = ry * 1.24;
  ctx.save();
  ctx.translate(x, y + 0.5);

  for (let i = lames - 1; i >= 0; i--) {
    const offsetY = i * 1.95;
    const scale = 1 - i * 0.08;
    ctx.fillStyle = hitFlash ? '#ffffff' : i === 0 ? plateColor : shadowColor;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.ellipse(0, offsetY, crx * scale, cry * 0.74, -0.1, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (!hitFlash) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(0, 0, crx * 0.8, cry * 0.56, -0.1, Math.PI * 1.04, Math.PI * 1.78);
    ctx.stroke();

    // Subtle crisp top specular glint & lame separator gleam
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.ellipse(-crx * 0.08, -0.35, crx * 0.52, cry * 0.34, -0.12, Math.PI * 1.12, Math.PI * 1.62);
    ctx.stroke();

    // Sculpted corner rivet studs on shoulder lames
    ctx.fillStyle = trimColor ?? highlightColor;
    ctx.beginPath();
    ctx.arc(-crx * 0.56, -0.5, 0.72, 0, Math.PI * 2);
    ctx.arc(crx * 0.56, -0.4, 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  if (trimColor) {
    ctx.strokeStyle = hitFlash ? '#ffffff' : trimColor;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-crx * 0.86, 0.35);
    ctx.lineTo(crx * 0.86, 0.35);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws oversized readable Albion-style heater, round plank, or pavise tower shields.
 */
export function drawRealisticShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shape: 'heater' | 'round' | 'pavise',
  w: number,
  h: number,
  faceColor: string,
  shadowColor: string,
  rimColor: string,
  emblemColor?: string,
  hitFlash = false
) {
  const cw = w * 1.24;
  const ch = h * 1.18;
  ctx.save();
  ctx.translate(x, y);

  const fFace = hitFlash ? '#ffffff' : faceColor;
  const fShade = hitFlash ? '#ffffff' : shadowColor;
  const fRim = hitFlash ? '#ffffff' : rimColor;
  const fEmblem = hitFlash ? '#ffffff' : emblemColor;

  if (shape === 'round') {
    const r = cw * 0.5;
    ctx.fillStyle = fFace;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.84, r, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!hitFlash) {
      ctx.fillStyle = fShade;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.84, r, 0, -Math.PI * 0.45, Math.PI * 0.55);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(20, 23, 34, 0.42)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, -r * 0.88);
      ctx.lineTo(-r * 0.28, r * 0.88);
      ctx.moveTo(r * 0.28, -r * 0.88);
      ctx.lineTo(r * 0.28, r * 0.88);
      ctx.stroke();
    }

    ctx.strokeStyle = fRim;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.84, r, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.84 + 0.55, r + 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Raised metallic boss with top glint & perimeter studs
    ctx.fillStyle = fRim;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0.6, 0, Math.max(2.1, r * 0.3), Math.max(2.4, r * 0.36), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.save();
      ctx.globalAlpha *= 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-0.2, -r * 0.1, Math.max(0.85, r * 0.13), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = fRim;
      for (const a of [0.4, 1.9, 3.5, 5.0]) {
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.76, 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (shape === 'heater') {
    ctx.beginPath();
    ctx.moveTo(-cw * 0.48, -ch * 0.46);
    ctx.lineTo(cw * 0.48, -ch * 0.46);
    ctx.quadraticCurveTo(cw * 0.46, ch * 0.14, 0, ch * 0.52);
    ctx.quadraticCurveTo(-cw * 0.46, ch * 0.14, -cw * 0.48, -ch * 0.46);
    ctx.closePath();
    ctx.fillStyle = fFace;
    ctx.fill();

    if (!hitFlash) {
      ctx.beginPath();
      ctx.moveTo(0, -ch * 0.46);
      ctx.lineTo(cw * 0.48, -ch * 0.46);
      ctx.quadraticCurveTo(cw * 0.46, ch * 0.14, 0, ch * 0.52);
      ctx.closePath();
      ctx.fillStyle = fShade;
      ctx.fill();

      // Diagonal metallic sheen sweep across upper-left face
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.34, -ch * 0.3);
      ctx.lineTo(cw * 0.04, ch * 0.08);
      ctx.stroke();

      // Crisp left rim bevel sheen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.38, -ch * 0.36);
      ctx.lineTo(0, -ch * 0.36);
      ctx.stroke();
    }

    if (fEmblem) {
      ctx.strokeStyle = fEmblem;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(0, -ch * 0.25);
      ctx.lineTo(0, ch * 0.26);
      ctx.moveTo(-cw * 0.24, -ch * 0.06);
      ctx.lineTo(cw * 0.24, -ch * 0.06);
      ctx.stroke();
    }

    ctx.strokeStyle = fRim;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.48, -ch * 0.46);
    ctx.lineTo(cw * 0.48, -ch * 0.46);
    ctx.quadraticCurveTo(cw * 0.46, ch * 0.14, 0, ch * 0.52);
    ctx.quadraticCurveTo(-cw * 0.46, ch * 0.14, -cw * 0.48, -ch * 0.46);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.05;
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = fRim;
      ctx.beginPath();
      ctx.arc(-cw * 0.34, -ch * 0.33, 0.62, 0, Math.PI * 2);
      ctx.arc(cw * 0.34, -ch * 0.33, 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 2.6);
    ctx.fillStyle = fFace;
    ctx.fill();

    if (!hitFlash) {
      ctx.fillStyle = fShade;
      ctx.fillRect(0, -ch * 0.5 + 1, cw * 0.5 - 1, ch - 2);

      // Subtle diagonal steel highlight band
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.38, -ch * 0.22);
      ctx.lineTo(-cw * 0.04, -ch * 0.42);
      ctx.stroke();

      ctx.fillStyle = fRim;
      ctx.fillRect(-cw * 0.48, -ch * 0.34, cw * 0.96, 2.0);
      ctx.fillRect(-cw * 0.48, ch * 0.3, cw * 0.96, 2.0);
    }

    ctx.fillStyle = fRim;
    ctx.fillRect(-1.35, -ch * 0.46, 2.7, ch * 0.92);

    if (fEmblem) {
      ctx.fillStyle = fEmblem;
      ctx.beginPath();
      ctx.moveTo(0, -ch * 0.16);
      ctx.lineTo(cw * 0.24, 0);
      ctx.lineTo(0, ch * 0.18);
      ctx.lineTo(-cw * 0.24, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = fRim;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 2.6);
    ctx.stroke();

    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5 - 0.4, -ch * 0.5 - 0.4, cw + 0.8, ch + 0.8, 2.8);
    ctx.stroke();

    if (!hitFlash) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-cw * 0.38, -ch * 0.39, 0.95, 0.95);
      ctx.fillRect(cw * 0.3, -ch * 0.39, 0.95, 0.95);
      ctx.fillRect(-cw * 0.38, ch * 0.32, 0.95, 0.95);
      ctx.fillRect(cw * 0.3, ch * 0.32, 0.95, 0.95);
    }
  }

  ctx.restore();
}

/**
 * Draws a vibrant draped fantasy cloak behind the torso with rich fold shading.
 */
export function drawRealisticCloak(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  hemX: number,
  hemY: number,
  widthAtHem: number,
  mainColor: string,
  shadowColor: string,
  trimColor?: string,
  hitFlash = false
) {
  const hemW = widthAtHem * 1.16;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 1.0, shoulderY + 0.8);
  ctx.quadraticCurveTo(
    (shoulderX + hemX) * 0.5 - 2.6,
    (shoulderY + hemY) * 0.5,
    hemX - hemW * 0.5,
    hemY
  );
  ctx.lineTo(hemX + hemW * 0.48, hemY - 1.5);
  ctx.lineTo(shoulderX + 3.0, shoulderY + 3.0);
  ctx.closePath();
  ctx.fillStyle = hitFlash ? '#ffffff' : mainColor;
  ctx.fill();

  if (!hitFlash) {
    ctx.beginPath();
    ctx.moveTo(shoulderX + 0.6, shoulderY + 1.8);
    ctx.lineTo(hemX - hemW * 0.12, hemY - 0.6);
    ctx.lineTo(hemX + hemW * 0.42, hemY - 1.5);
    ctx.lineTo(shoulderX + 3.0, shoulderY + 3.0);
    ctx.closePath();
    ctx.fillStyle = shadowColor;
    ctx.fill();

    // Sunlit outer fabric drape ridge for richer JRPG cloth depth
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 0.4, shoulderY + 1.6);
    ctx.quadraticCurveTo(
      (shoulderX + hemX) * 0.5 - 1.8,
      (shoulderY + hemY) * 0.5 + 0.4,
      hemX - hemW * 0.34,
      hemY - 1.2
    );
    ctx.stroke();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 1.0, shoulderY + 0.8);
  ctx.quadraticCurveTo(
    (shoulderX + hemX) * 0.5 - 2.6,
    (shoulderY + hemY) * 0.5,
    hemX - hemW * 0.5,
    hemY
  );
  ctx.lineTo(hemX + hemW * 0.48, hemY - 1.5);
  ctx.stroke();

  if (trimColor) {
    ctx.strokeStyle = hitFlash ? '#ffffff' : trimColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hemX - hemW * 0.48, hemY - 0.6);
    ctx.lineTo(hemX + hemW * 0.44, hemY - 1.8);
    ctx.stroke();
  }
}

/**
 * Draws a stylized medieval quiver angled across back/hip with chunky readable feathered arrow shafts.
 */
export function drawRealisticQuiver(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  w: number,
  h: number,
  arrowCount: number,
  arrowStickOut: number,
  leatherColor: string,
  fletchingColor: string,
  trimColor?: string,
  hitFlash = false
) {
  const qw = w * 1.18;
  const qh = h * 1.1;
  ctx.save();
  ctx.translate(x - 0.8, y);
  ctx.rotate(angle);

  // Arrow shafts + vibrant fletchings sticking out
  for (let i = 0; i < arrowCount; i++) {
    const ax = -qw * 0.34 + (i / Math.max(1, arrowCount - 1)) * qw * 0.68;
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#dfd0b0';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(ax, -qh * 0.5);
    ctx.lineTo(ax, -qh * 0.5 - arrowStickOut);
    ctx.stroke();

    ctx.fillStyle = hitFlash ? '#ffffff' : fletchingColor;
    ctx.beginPath();
    ctx.moveTo(ax, -qh * 0.5 - arrowStickOut);
    ctx.lineTo(ax - 1.7, -qh * 0.5 - arrowStickOut + 2.8);
    ctx.lineTo(ax + 1.7, -qh * 0.5 - arrowStickOut + 2.8);
    ctx.closePath();
    ctx.fill();
  }

  drawFacetedRect(
    ctx,
    -qw * 0.5,
    -qh * 0.5,
    qw,
    qh,
    hitFlash ? '#ffffff' : leatherColor,
    hitFlash ? '#ffffff' : RTS_MATERIALS.leatherLight,
    hitFlash ? '#ffffff' : RTS_MATERIALS.leatherDark,
    RTS_INK,
    1.3
  );

  if (!hitFlash) {
    // Crossed leather binding straps & brass buckle accent
    ctx.strokeStyle = RTS_MATERIALS.leatherDark;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-qw * 0.46, -qh * 0.1);
    ctx.lineTo(qw * 0.46, qh * 0.18);
    ctx.moveTo(qw * 0.46, -qh * 0.1);
    ctx.lineTo(-qw * 0.46, qh * 0.18);
    ctx.stroke();

    ctx.fillStyle = trimColor ?? RTS_MATERIALS.bronzeMid;
    ctx.fillRect(-0.85, -0.35, 1.7, 1.5);
  }

  if (trimColor && !hitFlash) {
    ctx.fillStyle = trimColor;
    ctx.fillRect(-qw * 0.5, -qh * 0.5 + 0.5, qw, 2.0);
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* MAPLESTORY × ALBION CHIBI POLISH DETAIL HELPERS                            */
/* -------------------------------------------------------------------------- */

/**
 * Draws a sculpted leather belt with sunlit top seam, brass/gold hollow buckle, tongue pin, and optional side pouch.
 */
export function drawEngravedBelt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  leatherColor: string,
  buckleColor: string,
  hitFlash = false,
  pouchSide: 'none' | 'left' | 'right' | 'both' = 'none'
) {
  const fLeather = hitFlash ? '#ffffff' : leatherColor;
  const fBuckle = hitFlash ? '#ffffff' : buckleColor;

  // Leather strap base with dark contour
  ctx.fillStyle = fLeather;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 0.7);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Sunlit top edge bevel
    ctx.fillStyle = 'rgba(255, 240, 215, 0.28)';
    ctx.fillRect(x + 0.6, y + 0.35, Math.max(0.5, w - 1.2), Math.max(0.5, h * 0.3));
    // Lower edge shadow
    ctx.fillStyle = 'rgba(15, 12, 10, 0.32)';
    ctx.fillRect(x + 0.6, y + h - Math.max(0.5, h * 0.3), Math.max(0.5, w - 1.2), Math.max(0.5, h * 0.28));
    // Subtle belt eyelets / rivets on outer strap
    ctx.fillStyle = 'rgba(255, 232, 180, 0.55)';
    if (w >= 7) {
      ctx.fillRect(x + 1.3, y + h * 0.38, 0.7, 0.7);
      ctx.fillRect(x + w - 2.0, y + h * 0.38, 0.7, 0.7);
    }
  }

  // Hollow sculpted buckle frame centered slightly right for 3/4 facing
  const bw = Math.min(3.1, Math.max(2.2, h * 1.18));
  const bh = h + 0.8;
  const bx = x + w * 0.5 - bw * 0.42;
  const by = y - 0.4;
  ctx.fillStyle = fBuckle;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 0.45);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = RTS_MATERIALS.leatherDark;
    ctx.fillRect(bx + 0.7, by + 0.65, Math.max(0.5, bw - 1.4), Math.max(0.5, bh - 1.3));
    // Buckle tongue pin & top highlight
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(bx + 0.35, by + 0.2, Math.max(0.6, bw - 0.7), 0.5);
    ctx.fillStyle = fBuckle;
    ctx.fillRect(bx + bw * 0.46, by + 0.5, 0.55, bh - 1.0);
  }

  // Optional tiny stitched leather belt pouch
  const drawPouch = (px: number) => {
    ctx.fillStyle = hitFlash ? '#ffffff' : RTS_MATERIALS.leatherMid;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.roundRect(px, y + h * 0.35, 2.7, 3.0, 0.65);
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = RTS_MATERIALS.leatherLight;
      ctx.fillRect(px + 0.3, y + h * 0.4, 2.1, 1.1);
      ctx.fillStyle = fBuckle;
      ctx.fillRect(px + 1.05, y + h * 0.35 + 1.25, 0.65, 0.7);
    }
  };
  if (pouchSide === 'left' || pouchSide === 'both') drawPouch(x - 0.5);
  if (pouchSide === 'right' || pouchSide === 'both') drawPouch(x + w - 2.1);
}

/**
 * Draws subtle engraved filigree / chevron trim on a chest plate so armor reads richly up close and on mobile.
 */
export function drawArmorFiligree(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  halfW: number,
  height: number,
  trimColor: string,
  hitFlash = false
) {
  if (hitFlash) return;
  ctx.save();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 0.95;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Clean chest chevron / gorget V-trim
  ctx.moveTo(centerX - halfW * 0.78, topY + 1.4);
  ctx.lineTo(centerX, topY + height * 0.58);
  ctx.lineTo(centerX + halfW * 0.78, topY + 1.4);
  ctx.stroke();

  // Soft sunlit specular edge directly beside engraving
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(centerX - halfW * 0.72, topY + 0.95);
  ctx.lineTo(centerX, topY + height * 0.48);
  ctx.stroke();

  // Tiny center rivet / diamond jewel stud
  ctx.fillStyle = trimColor;
  ctx.beginPath();
  ctx.moveTo(centerX, topY + height * 0.56 - 1.05);
  ctx.lineTo(centerX + 0.95, topY + height * 0.56);
  ctx.lineTo(centerX, topY + height * 0.56 + 1.05);
  ctx.lineTo(centerX - 0.95, topY + height * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a polished two-tone beveled steel sword/dagger blade pointing straight up from (0, -baseY) to tip.
 */
export function drawPolishedBlade(
  ctx: CanvasRenderingContext2D,
  baseHalfW: number,
  tipHalfW: number,
  length: number,
  tipLen: number,
  baseY: number,
  lightEdge: string,
  darkEdge: string,
  fullerColor: string,
  hitFlash = false,
  curve = 0
) {
  const y0 = -baseY;
  const y1 = y0 - length;
  const yTip = y1 - tipLen;
  const cxLeft = -tipHalfW + curve * 0.55;
  const cxRight = tipHalfW + curve * 0.55;

  // Full silhouette fill (dark/mid steel side)
  ctx.fillStyle = hitFlash ? '#ffffff' : darkEdge;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-baseHalfW, y0);
  if (curve !== 0) {
    ctx.quadraticCurveTo(cxLeft, (y0 + y1) * 0.5, -tipHalfW + curve, y1);
    ctx.lineTo(curve * 1.15, yTip);
    ctx.quadraticCurveTo(cxRight, (y0 + y1) * 0.5, baseHalfW, y0);
  } else {
    ctx.lineTo(-tipHalfW, y1);
    ctx.lineTo(0, yTip);
    ctx.lineTo(tipHalfW, y1);
    ctx.lineTo(baseHalfW, y0);
  }
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Bright sunlit left bevel half (creates instant 3D sharpened-steel polish)
    ctx.fillStyle = lightEdge;
    ctx.beginPath();
    ctx.moveTo(-baseHalfW, y0);
    if (curve !== 0) {
      ctx.quadraticCurveTo(cxLeft, (y0 + y1) * 0.5, -tipHalfW + curve, y1);
      ctx.lineTo(curve * 1.15, yTip);
      ctx.quadraticCurveTo(curve * 0.52, (y0 + y1) * 0.5, 0, y0);
    } else {
      ctx.lineTo(-tipHalfW, y1);
      ctx.lineTo(0, yTip);
      ctx.lineTo(0, y0);
    }
    ctx.closePath();
    ctx.fill();

    // Central fuller groove / specular spine line
    ctx.strokeStyle = fullerColor;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(0, y0 - 1.2);
    if (curve !== 0) {
      ctx.quadraticCurveTo(curve * 0.52, (y0 + y1) * 0.5, curve, y1 + 1.2);
    } else {
      ctx.lineTo(0, y1 + 1.4);
    }
    ctx.stroke();

    // Crisp white edge glint near tip & soft bevel sheen along upper edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-tipHalfW * 0.7 + curve * 0.9, y1 + Math.min(5.2, length * 0.34));
    ctx.lineTo(-tipHalfW * 0.4 + curve, y1);
    ctx.lineTo(curve * 1.12, yTip + 0.5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 0.62;
    ctx.beginPath();
    ctx.moveTo(-baseHalfW * 0.55, y0 - Math.max(1.5, length * 0.14));
    ctx.lineTo(-baseHalfW * 0.42 + curve * 0.32, y0 - length * 0.56);
    ctx.stroke();
  }

  // Final crisp ink outline
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-baseHalfW, y0);
  if (curve !== 0) {
    ctx.quadraticCurveTo(cxLeft, (y0 + y1) * 0.5, -tipHalfW + curve, y1);
    ctx.lineTo(curve * 1.15, yTip);
    ctx.quadraticCurveTo(cxRight, (y0 + y1) * 0.5, baseHalfW, y0);
  } else {
    ctx.lineTo(-tipHalfW, y1);
    ctx.lineTo(0, yTip);
    ctx.lineTo(tipHalfW, y1);
    ctx.lineTo(baseHalfW, y0);
  }
  ctx.closePath();
  ctx.stroke();
}

/**
 * Draws a sculpted crossguard, diagonal cord-wrapped leather hilt, and polished metallic pommel.
 */
export function drawWeaponHilt(
  ctx: CanvasRenderingContext2D,
  guardW: number,
  guardH: number,
  gripLen: number,
  guardColor: string,
  gripColor: string,
  pommelColor: string,
  hitFlash = false,
  flareEnds = true
) {
  const fGuard = hitFlash ? '#ffffff' : guardColor;
  const fGrip = hitFlash ? '#ffffff' : gripColor;
  const fPommel = hitFlash ? '#ffffff' : pommelColor;

  // Leather wrapped grip
  ctx.fillStyle = fGrip;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.fillRect(-1.15, -0.2, 2.3, gripLen);
  ctx.strokeRect(-1.15, -0.2, 2.3, gripLen);

  if (!hitFlash) {
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.34)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let gy = 0.6; gy < gripLen - 0.5; gy += 1.45) {
      ctx.moveTo(-1.0, gy);
      ctx.lineTo(1.0, gy + 0.65);
    }
    ctx.stroke();
  }

  // Sculpted crossguard with optional flared quillon tips
  ctx.fillStyle = fGuard;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.88;
  ctx.beginPath();
  if (flareEnds) {
    const hw = guardW * 0.5;
    ctx.moveTo(-hw, -guardH * 1.1);
    ctx.lineTo(0, -guardH * 0.65);
    ctx.lineTo(hw, -guardH * 1.1);
    ctx.lineTo(hw * 0.92, 0.15);
    ctx.lineTo(0, 0.55);
    ctx.lineTo(-hw * 0.92, 0.15);
    ctx.closePath();
  } else {
    ctx.roundRect(-guardW * 0.5, -guardH, guardW, guardH, 0.5);
  }
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(-guardW * 0.32, -guardH * 0.72, guardW * 0.64, 0.65);
  }

  // Metallic pommel with specular dot
  const pr = Math.max(1.45, guardH * 0.72);
  ctx.fillStyle = fPommel;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(0, gripLen + pr * 0.45, pr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!hitFlash) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.arc(-pr * 0.32, gripLen + pr * 0.18, pr * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws a sculpted multi-tone cloth hood with crown highlight, trim stitching, and soft drape fold.
 */
export function drawDetailedHood(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  mainColor: string,
  highlightColor: string,
  shadowColor: string,
  trimColor?: string,
  hitFlash = false
) {
  ctx.save();
  ctx.fillStyle = hitFlash ? '#ffffff' : mainColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.64, Math.PI * 1.98);
  ctx.lineTo(x + r * 0.58, y - r * 0.32);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.12, x - r * 0.28, y + r * 0.92);
  ctx.lineTo(x - r * 1.05, y + r * 0.94);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Upper crown sunlit cloth band
    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.arc(x - r * 0.14, y - r * 0.08, r * 0.84, Math.PI * 1.08, Math.PI * 1.78);
    ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.42, x - r * 0.72, y - r * 0.18);
    ctx.closePath();
    ctx.fill();

    // Soft rear shadow fold
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.48, y + r * 0.05);
    ctx.lineTo(x - r * 1.0, y + r * 0.9);
    ctx.lineTo(x - r * 0.36, y + r * 0.88);
    ctx.closePath();
    ctx.fill();

    if (trimColor) {
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x + r * 0.5, y - r * 0.3);
      ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.12, x - r * 0.3, y + r * 0.86);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.64, Math.PI * 1.98);
  ctx.lineTo(x + r * 0.58, y - r * 0.32);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.12, x - r * 0.28, y + r * 0.92);
  ctx.lineTo(x - r * 1.05, y + r * 0.94);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws an ornate embroidered lower hem trim across mage/healer/caster robes with subtle geometric ticks.
 */
export function drawRobeHemTrim(
  ctx: CanvasRenderingContext2D,
  leftX: number,
  rightX: number,
  y: number,
  trimColor: string,
  accentColor: string,
  hitFlash = false
) {
  if (hitFlash) return;
  ctx.save();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX + 0.6, y - 1.5);
  ctx.lineTo(rightX - 0.6, y - 1.5);
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(leftX + 0.9, y - 3.0);
  ctx.lineTo(rightX - 0.9, y - 3.0);
  ctx.stroke();

  // Tiny repeating diamond hem embroidery for RPG polish
  ctx.fillStyle = accentColor;
  const span = rightX - leftX - 2.4;
  const count = Math.max(3, Math.floor(span / 3.4));
  for (let i = 0; i <= count; i++) {
    const dx = leftX + 1.2 + (i / count) * span;
    ctx.fillRect(dx - 0.5, y - 2.0, 1.0, 1.0);
  }
  ctx.restore();
}

/**
 * Draws a sculpted peaked wizard hat with beveled brim, sunlit crown fold, and buckled band.
 */
export function drawDetailedWizardHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  brimY: number,
  brimRx: number,
  height: number,
  mainColor: string,
  hiColor: string,
  darkColor: string,
  bandColor: string,
  buckleColor: string,
  hitFlash = false,
  tilt = -0.04
) {
  const fMain = hitFlash ? '#ffffff' : mainColor;
  ctx.save();
  ctx.translate(x, brimY);
  ctx.rotate(tilt);

  // Brim shadow underside & base
  ctx.fillStyle = hitFlash ? '#ffffff' : darkColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.ellipse(0, 0.35, brimRx, 2.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sunlit upper brim face
  ctx.fillStyle = fMain;
  ctx.beginPath();
  ctx.ellipse(0, -0.1, brimRx * 0.96, 2.05, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!hitFlash) {
    ctx.strokeStyle = hiColor;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(-brimRx * 0.1, -0.3, brimRx * 0.72, 1.35, 0, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  }

  // Sculpted curved cone crown
  ctx.fillStyle = fMain;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-brimRx * 0.58, -0.2);
  ctx.quadraticCurveTo(-brimRx * 0.38, -height * 0.68, -brimRx * 0.24, -height);
  ctx.quadraticCurveTo(brimRx * 0.16, -height * 0.62, brimRx * 0.56, -0.2);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Left sunlit crown facet
    ctx.fillStyle = hiColor;
    ctx.beginPath();
    ctx.moveTo(-brimRx * 0.54, -0.4);
    ctx.quadraticCurveTo(-brimRx * 0.34, -height * 0.66, -brimRx * 0.22, -height + 0.5);
    ctx.lineTo(-0.3, -0.4);
    ctx.closePath();
    ctx.fill();

    // Right shaded crown crease
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(0.8, -0.4);
    ctx.quadraticCurveTo(brimRx * 0.14, -height * 0.56, -brimRx * 0.12, -height + 0.9);
    ctx.quadraticCurveTo(brimRx * 0.2, -height * 0.52, brimRx * 0.52, -0.4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-brimRx * 0.58, -0.2);
  ctx.quadraticCurveTo(-brimRx * 0.38, -height * 0.68, -brimRx * 0.24, -height);
  ctx.quadraticCurveTo(brimRx * 0.16, -height * 0.62, brimRx * 0.56, -0.2);
  ctx.closePath();
  ctx.stroke();

  // Hat band + sculpted brass buckle
  ctx.fillStyle = hitFlash ? '#ffffff' : bandColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.75;
  ctx.fillRect(-brimRx * 0.54, -2.0, brimRx * 1.08, 1.85);
  ctx.strokeRect(-brimRx * 0.54, -2.0, brimRx * 1.08, 1.85);
  if (!hitFlash) {
    ctx.fillStyle = buckleColor;
    ctx.fillRect(-1.1, -2.2, 2.6, 2.25);
    ctx.fillStyle = darkColor;
    ctx.fillRect(-0.35, -1.65, 1.1, 1.15);
  }
  ctx.restore();
}

/**
 * Draws a faceted glowing RPG crystal/gem orb with dark outline, lower facet shade, and crisp inner glint.
 */
export function drawFacetedGem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  baseColor: string,
  darkColor: string,
  coreColor: string,
  hitFlash = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = hitFlash ? '#ffffff' : baseColor;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.lineTo(rx, 0);
  ctx.lineTo(0, ry);
  ctx.lineTo(-rx, 0);
  ctx.closePath();
  ctx.fill();

  if (!hitFlash) {
    // Lower-right shadow facet
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(0, -ry * 0.1);
    ctx.lineTo(rx, 0);
    ctx.lineTo(0, ry);
    ctx.lineTo(-rx * 0.25, ry * 0.25);
    ctx.closePath();
    ctx.fill();

    // Crisp upper-left luminous diamond glint
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.15, -ry * 0.72);
    ctx.lineTo(rx * 0.22, -ry * 0.12);
    ctx.lineTo(-rx * 0.2, ry * 0.05);
    ctx.lineTo(-rx * 0.62, -ry * 0.18);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.lineTo(rx, 0);
  ctx.lineTo(0, ry);
  ctx.lineTo(-rx, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws chiseled stone surface flecks, cracks, and sunlit moss chips for golems & granite armor.
 */
export function drawStoneCracks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  runeColor: string | null,
  mossColor: string | null,
  hitFlash = false
) {
  if (hitFlash) return;
  ctx.save();
  // Chiseled dark fissures
  ctx.strokeStyle = 'rgba(18, 24, 34, 0.56)';
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.18, y + h * 0.22);
  ctx.lineTo(x + w * 0.36, y + h * 0.42);
  ctx.lineTo(x + w * 0.28, y + h * 0.66);
  ctx.moveTo(x + w * 0.68, y + h * 0.18);
  ctx.lineTo(x + w * 0.58, y + h * 0.46);
  ctx.lineTo(x + w * 0.78, y + h * 0.68);
  ctx.stroke();

  // Top sunlit bevel ticks on stone facets
  ctx.strokeStyle = 'rgba(226, 238, 250, 0.26)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y + h * 0.12);
  ctx.lineTo(x + w * 0.46, y + h * 0.1);
  ctx.moveTo(x + w * 0.38, y + h * 0.42);
  ctx.lineTo(x + w * 0.54, y + h * 0.44);
  ctx.stroke();

  if (runeColor) {
    ctx.strokeStyle = runeColor;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22, y + h * 0.25);
    ctx.lineTo(x + w * 0.34, y + h * 0.41);
    ctx.stroke();
  }
  if (mossColor) {
    ctx.fillStyle = mossColor;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.24, y + h * 0.12, w * 0.16, Math.max(1.1, h * 0.08), -0.1, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.72, y + h * 0.16, w * 0.12, Math.max(0.9, h * 0.07), 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* ADDITIVE MEDIEVAL CRAFT HELPERS (ZERO GLOBAL CHANGE TO EXISTING HELPERS)   */
/* -------------------------------------------------------------------------- */

/**
 * Draws an evenly spaced row of micro-rivets or iron bolts along a line segment.
 */
export function drawRivetRow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number,
  radius: number,
  color: string,
  highlightColor?: string,
  hitFlash = false
) {
  if (hitFlash || count <= 0) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const rx = x1 + (x2 - x1) * t;
    const ry = y1 + (y2 - y1) * t;
    ctx.fillStyle = RTS_INK;
    ctx.beginPath();
    ctx.arc(rx, ry, radius + 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(rx, ry, radius, 0, Math.PI * 2);
    ctx.fill();
    if (highlightColor) {
      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(rx - radius * 0.28, ry - radius * 0.28, radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws a layered, beveled steel/armor plate trapezoid with specular edge, inner engraving, and optional rivets.
 */
export function drawRivetedPlateOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  botY: number,
  topHalfW: number,
  botHalfW: number,
  baseColor: string,
  hiColor: string,
  darkColor: string,
  borderColor?: string,
  rivetCount = 2,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW, topY);
  ctx.lineTo(cx + topHalfW, topY);
  ctx.lineTo(cx + botHalfW, botY);
  ctx.lineTo(cx, botY + 1.1);
  ctx.lineTo(cx - botHalfW, botY);
  ctx.closePath();
  ctx.fillStyle = hf(baseColor);
  ctx.fill();

  if (!hitFlash) {
    // Upper-left sunlit plane
    ctx.fillStyle = hiColor;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW + 0.35, topY + 0.3);
    ctx.lineTo(cx + topHalfW * 0.12, topY + 0.3);
    ctx.lineTo(cx - botHalfW * 0.08, botY - 0.3);
    ctx.lineTo(cx - botHalfW + 0.35, botY - 0.2);
    ctx.closePath();
    ctx.fill();

    // Lower-right shadow lip
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(cx + topHalfW * 0.36, topY + 0.3);
    ctx.lineTo(cx + topHalfW - 0.25, topY + 0.3);
    ctx.lineTo(cx + botHalfW - 0.25, botY - 0.1);
    ctx.lineTo(cx + botHalfW * 0.2, botY + 0.4);
    ctx.closePath();
    ctx.fill();

    // Crisp top bevel specular line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW + 0.7, topY + 0.55);
    ctx.lineTo(cx + topHalfW - 0.7, topY + 0.55);
    ctx.stroke();

    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW + 1.0, topY + 1.15);
      ctx.lineTo(cx + topHalfW - 1.0, topY + 1.15);
      ctx.moveTo(cx - botHalfW + 1.0, botY - 0.9);
      ctx.lineTo(cx, botY + 0.1);
      ctx.lineTo(cx + botHalfW - 1.0, botY - 0.9);
      ctx.stroke();
    }

    if (rivetCount >= 2) {
      drawRivetRow(
        ctx,
        cx - topHalfW + 1.35,
        topY + 1.35,
        cx + topHalfW - 1.35,
        topY + 1.35,
        rivetCount,
        0.52,
        borderColor || hiColor,
        '#ffffff',
        false
      );
    }
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW, topY);
  ctx.lineTo(cx + topHalfW, topY);
  ctx.lineTo(cx + botHalfW, botY);
  ctx.lineTo(cx, botY + 1.1);
  ctx.lineTo(cx - botHalfW, botY);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a stitched leather strap/harness/bandolier with dark ink edge, midtone fill, stitching, and optional buckle.
 */
export function drawStitchedStrap(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  baseColor: string,
  hiColor: string,
  stitchColor: string,
  buckleColor?: string,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  ctx.save();
  ctx.lineCap = 'butt';

  // Ink border
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = width + 1.0;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Base leather
  ctx.strokeStyle = hf(baseColor);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  if (!hitFlash) {
    const nx = -dy / len;
    const ny = dx / len;
    // Subtle sunlit upper edge
    ctx.strokeStyle = hiColor;
    ctx.lineWidth = Math.max(0.45, width * 0.28);
    ctx.beginPath();
    ctx.moveTo(x1 + nx * width * 0.24, y1 + ny * width * 0.24);
    ctx.lineTo(x2 + nx * width * 0.24, y2 + ny * width * 0.24);
    ctx.stroke();

    // Pale saddle-stitch ticks
    const steps = Math.max(2, Math.floor(len / 2.8));
    ctx.strokeStyle = stitchColor;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let i = 1; i < steps; i++) {
      const t0 = (i - 0.18) / steps;
      const t1 = (i + 0.18) / steps;
      ctx.moveTo(x1 + dx * t0, y1 + dy * t0);
      ctx.lineTo(x1 + dx * t1, y1 + dy * t1);
    }
    ctx.stroke();

    if (buckleColor) {
      const mx = x1 + dx * 0.52;
      const my = y1 + dy * 0.52;
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.fillStyle = buckleColor;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.55;
      ctx.fillRect(-1.1, -width * 0.65, 2.2, width * 1.3);
      ctx.strokeRect(-1.1, -width * 0.65, 2.2, width * 1.3);
      ctx.fillStyle = RTS_INK;
      ctx.fillRect(-0.4, -width * 0.25, 0.8, width * 0.5);
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Draws painterly vertical cloth folds (shadow crease + sunlit ridge) across a robe, tabard, skirt, or caparison.
 */
export function drawClothFolds(
  ctx: CanvasRenderingContext2D,
  xLeft: number,
  xRight: number,
  topY: number,
  botY: number,
  foldCount: number,
  hiColor: string,
  shadowColor: string,
  hitFlash = false
) {
  if (hitFlash || foldCount <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  const span = xRight - xLeft;
  for (let i = 0; i < foldCount; i++) {
    const f = (i + 1) / (foldCount + 1);
    const tx = xLeft + span * f;
    const bx = xLeft + span * (f + (f - 0.5) * 0.22);
    // Shadow crease
    ctx.strokeStyle = shadowColor;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(tx, topY + 0.5);
    ctx.lineTo(bx, botY - 0.5);
    ctx.stroke();
    // Sunlit ridge beside crease
    ctx.strokeStyle = hiColor;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(tx - 0.8, topY + 0.8);
    ctx.lineTo(bx - 1.0, botY - 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws leather cord wrapping and optional metallic collar ferrules along a weapon shaft or handle.
 */
export function drawWrappedGrip(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  wrapColor: string,
  cordHiColor: string,
  ferruleColor?: string,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const nx = (-dy / len) * (width * 0.52);
  const ny = (dx / len) * (width * 0.52);

  ctx.save();
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = width + 0.9;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = hf(wrapColor);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  if (!hitFlash) {
    const wraps = Math.max(2, Math.floor(len / 1.9));
    ctx.strokeStyle = cordHiColor;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let i = 0; i < wraps; i++) {
      const t0 = i / wraps;
      const t1 = Math.min(1, (i + 0.72) / wraps);
      const ax = x1 + dx * t0 - nx * 0.85;
      const ay = y1 + dy * t0 - ny * 0.85;
      const bx = x1 + dx * t1 + nx * 0.85;
      const by = y1 + dy * t1 + ny * 0.85;
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();

    if (ferruleColor) {
      ctx.strokeStyle = ferruleColor;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(x1 - nx, y1 - ny);
      ctx.lineTo(x1 + nx, y1 + ny);
      ctx.moveTo(x2 - nx, y2 - ny);
      ctx.lineTo(x2 + nx, y2 + ny);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws an articulated medieval armored gauntlet/glove cuff anchored at the hand coordinates.
 */
export function drawArticulatedGauntlet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  plateColor: string,
  hiColor: string,
  darkColor: string,
  trimColor?: string,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Flared cuff
  ctx.fillStyle = hf(darkColor);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.78;
  ctx.beginPath();
  ctx.moveTo(-2.1, -1.6);
  ctx.lineTo(-0.3, -1.4);
  ctx.lineTo(-0.3, 1.4);
  ctx.lineTo(-2.1, 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Knuckle plate & fist
  ctx.fillStyle = hf(plateColor);
  ctx.beginPath();
  ctx.roundRect(-0.6, -1.45, 2.5, 2.9, 0.8);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Upper sunlit finger plate & knuckle bar
    ctx.fillStyle = hiColor;
    ctx.fillRect(-0.2, -1.15, 1.6, 0.95);
    ctx.strokeStyle = trimColor || hiColor;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(0.85, -1.35);
    ctx.lineTo(0.85, 1.35);
    ctx.stroke();
    // Cuff trim
    if (trimColor) {
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-1.85, -1.35);
      ctx.lineTo(-1.85, 1.35);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws a beveled heavy timber beam with wood-grain striations, shadow underside, and optional iron end-bands/bolts.
 */
export function drawWoodBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  baseColor: string,
  hiColor: string,
  darkColor: string,
  ironColor?: string,
  boltColor?: string,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const ang = Math.atan2(dy, dx);
  const half = thickness * 0.5;

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  ctx.fillStyle = hf(baseColor);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.05;
  ctx.fillRect(0, -half, len, thickness);

  if (!hitFlash) {
    // Upper sunlit face
    ctx.fillStyle = hiColor;
    ctx.fillRect(0.3, -half + 0.3, len - 0.6, thickness * 0.34);
    // Lower shaded edge
    ctx.fillStyle = darkColor;
    ctx.fillRect(0.3, half - thickness * 0.32, len - 0.6, thickness * 0.3);

    // Subtle timber grain streaks
    ctx.strokeStyle = 'rgba(28, 16, 8, 0.28)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(len * 0.14, -half * 0.12);
    ctx.lineTo(len * 0.62, -half * 0.08);
    ctx.moveTo(len * 0.34, half * 0.25);
    ctx.lineTo(len * 0.86, half * 0.2);
    ctx.stroke();

    if (ironColor) {
      const capW = Math.min(3.4, len * 0.16);
      ctx.fillStyle = ironColor;
      ctx.fillRect(0.4, -half, capW, thickness);
      ctx.fillRect(len - capW - 0.4, -half, capW, thickness);
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.6;
      ctx.strokeRect(0.4, -half, capW, thickness);
      ctx.strokeRect(len - capW - 0.4, -half, capW, thickness);
      if (boltColor) {
        drawRivetRow(ctx, 0.4 + capW * 0.5, -half + 1.0, 0.4 + capW * 0.5, half - 1.0, 2, 0.5, boltColor, '#ffffff', false);
        drawRivetRow(ctx, len - capW * 0.5 - 0.4, -half + 1.0, len - capW * 0.5 - 0.4, half - 1.0, 2, 0.5, boltColor, '#ffffff', false);
      }
    }
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.strokeRect(0, -half, len, thickness);
  ctx.restore();
}

/**
 * Draws an individual chiseled stone armor slab/block with sunlit top plane, deep shadow side, and optional fissure.
 */
export function drawStonePlateSlab(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  baseColor: string,
  hiColor: string,
  darkColor: string,
  crackColor?: string,
  runeColor?: string,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  const bev = Math.min(w, h) * 0.2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + bev, y);
  ctx.lineTo(x + w - bev * 0.7, y + bev * 0.15);
  ctx.lineTo(x + w, y + bev * 1.05);
  ctx.lineTo(x + w - bev * 0.45, y + h);
  ctx.lineTo(x + bev * 0.6, y + h - bev * 0.15);
  ctx.lineTo(x, y + h * 0.72);
  ctx.closePath();
  ctx.fillStyle = hf(baseColor);
  ctx.fill();

  if (!hitFlash) {
    // Sunlit top-left bevel plane
    ctx.fillStyle = hiColor;
    ctx.beginPath();
    ctx.moveTo(x + bev, y);
    ctx.lineTo(x + w - bev * 0.7, y + bev * 0.15);
    ctx.lineTo(x + w * 0.72, y + h * 0.34);
    ctx.lineTo(x + w * 0.14, y + h * 0.46);
    ctx.lineTo(x, y + h * 0.72);
    ctx.closePath();
    ctx.fill();

    // Lower-right shadow rock face
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(x + w, y + bev * 1.05);
    ctx.lineTo(x + w - bev * 0.45, y + h);
    ctx.lineTo(x + bev * 0.6, y + h - bev * 0.15);
    ctx.lineTo(x + w * 0.34, y + h * 0.74);
    ctx.lineTo(x + w * 0.76, y + h * 0.56);
    ctx.closePath();
    ctx.fill();

    if (crackColor) {
      ctx.strokeStyle = crackColor;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.28, y + h * 0.2);
      ctx.lineTo(x + w * 0.46, y + h * 0.52);
      ctx.lineTo(x + w * 0.68, y + h * 0.42);
      ctx.stroke();
    }
    if (runeColor) {
      ctx.strokeStyle = runeColor;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.32, y + h * 0.5);
      ctx.lineTo(x + w * 0.56, y + h * 0.5);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(x + bev, y);
  ctx.lineTo(x + w - bev * 0.7, y + bev * 0.15);
  ctx.lineTo(x + w, y + bev * 1.05);
  ctx.lineTo(x + w - bev * 0.45, y + h);
  ctx.lineTo(x + bev * 0.6, y + h - bev * 0.15);
  ctx.lineTo(x, y + h * 0.72);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a crisp medieval arrow with wood shaft, fletching feathers, whipping cord, and faceted steel tip.
 */
export function drawMedievalArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  shaftColor: string,
  fletchColor: string,
  tipColor: string,
  tipWidth = 2.0,
  hitFlash = false
) {
  const hf = (c: string) => (hitFlash ? '#ffffff' : c);
  ctx.save();
  // Shaft ink + wood
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + length, y);
  ctx.stroke();

  ctx.strokeStyle = hf(shaftColor);
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + length, y);
  ctx.stroke();

  // Feathered fletching vanes
  ctx.fillStyle = hf(fletchColor);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(x + 0.2, y - 0.5);
  ctx.lineTo(x + 3.8, y - 0.5);
  ctx.lineTo(x + 2.8, y - 2.2);
  ctx.lineTo(x - 0.8, y - 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 0.2, y + 0.5);
  ctx.lineTo(x + 3.8, y + 0.5);
  ctx.lineTo(x + 2.8, y + 2.2);
  ctx.lineTo(x - 0.8, y + 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Faceted broadhead/bodkin steel point
  ctx.fillStyle = hf(tipColor);
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(x + length + tipWidth * 1.95, y);
  ctx.lineTo(x + length - 0.9, y - tipWidth);
  ctx.lineTo(x + length - 0.1, y);
  ctx.lineTo(x + length - 0.9, y + tipWidth);
  ctx.closePath();
  ctx.fill();
  if (!hitFlash) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + length + tipWidth * 1.75, y);
    ctx.lineTo(x + length - 0.7, y - tipWidth * 0.85);
    ctx.lineTo(x + length - 0.1, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a compact crisp heraldic/sacred emblem (cross, diamond, chevron, star) for tabards, shields, and barding.
 */
export function drawMiniEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  kind: 'cross' | 'diamond' | 'chevron' | 'sun',
  color: string,
  outlineColor?: string,
  hitFlash = false
) {
  if (hitFlash) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = outlineColor || color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'cross') {
    ctx.lineWidth = Math.max(0.95, size * 0.34);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(0, size);
    ctx.moveTo(-size * 0.72, -size * 0.18);
    ctx.lineTo(size * 0.72, -size * 0.18);
    ctx.stroke();
  } else if (kind === 'diamond') {
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.7, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.7, 0);
    ctx.closePath();
    ctx.fill();
    if (outlineColor) ctx.stroke();
  } else if (kind === 'chevron') {
    ctx.lineWidth = Math.max(0.9, size * 0.32);
    ctx.beginPath();
    ctx.moveTo(-size * 0.85, -size * 0.3);
    ctx.lineTo(0, size * 0.65);
    ctx.lineTo(size * 0.85, -size * 0.3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.moveTo(Math.cos(a) * size * 0.55, Math.sin(a) * size * 0.55);
      ctx.lineTo(Math.cos(a) * size * 1.15, Math.sin(a) * size * 1.15);
    }
    ctx.stroke();
  }
  ctx.restore();
}



