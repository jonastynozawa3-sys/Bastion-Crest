import {
  drawArmorFiligree,
  drawDetailedHood,
  drawEngravedBelt,
  drawFacetedRect,
  drawRealisticArm,
  drawRealisticCloak,
  drawRealisticHead,
  drawRealisticLeg,
  drawRealisticPauldron,
  drawRealisticQuiver,
  drawTaperedTorso,
  hash2D,
  INK_DARK,
  RTS_INK,
  RTS_MATERIALS,
} from './artHelpers';
import { ARCHER_TURRET_CONFIG, BATTLE_ROAD_CONFIG, WORLD_CONFIG } from './config';
import { drawEnemyOrBossSprite } from './enemyRenderer';
import { getStageById } from './stages';
import { drawPlayerTroopSprite } from './troopRenderer';
import {
  getUnitVisualFacing,
  getUnitVisualFacingScale,
  resolveUnitRenderMode,
  resolveUnitVisualSnapshot,
  tryDrawTroopSpriteSheet,
} from './troopSpriteSystem';
import {
  ConstructionStructureId,
  FortressEntity,
  GameState,
  PlayerTurretEntity,
  ProjectileEntity,
  StageTheme,
  TurretArcherSlot,
  UnitEntity,
} from './types';
import { getUnitVisualScale } from './unitMetrics';

export { getUnitVisualScale };

export interface TurretPlacementPreview {
  structureId: ConstructionStructureId;
  worldX: number;
  valid: boolean;
  zoneMinX: number;
  zoneMaxX: number;
  reason?: string;
}

export interface ViewportMetrics {
  canvasWidth: number;
  canvasHeight: number;
  scale: number;
  viewWorldWidth: number;
  cameraX: number;
  groundY: number;
  horizonY: number;
}

interface TerrainCacheEntry {
  canvas: HTMLCanvasElement;
  roadTopOffset: number;
  height: number;
}

const terrainCache = new Map<string, TerrainCacheEntry>();

function getOrBuildTerrainStrip(
  stageId: string,
  worldWidth: number,
  theme: StageTheme
): TerrainCacheEntry | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `${stageId}_v4`;
  const roadTopOffset = 88;
  const roadHeight = BATTLE_ROAD_CONFIG.ROAD_HEIGHT;
  const height = 336;
  const cached = terrainCache.get(cacheKey);
  if (cached && cached.canvas.width === worldWidth && cached.height === height) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = worldWidth;
  canvas.height = height;
  const tctx = canvas.getContext('2d');
  if (!tctx) return null;

  const topEdgeY = (x: number) => {
    const gateFlare =
      x < 260
        ? -Math.max(0, 1 - x / 260) * 10
        : x > worldWidth - 260
          ? -Math.max(0, 1 - (worldWidth - x) / 260) * 10
          : 0;
    return roadTopOffset + gateFlare + Math.sin(x * 0.011) * 2.4 + Math.cos(x * 0.027) * 1.2;
  };
  const bottomEdgeY = (x: number) => {
    const gateFlare =
      x < 260
        ? Math.max(0, 1 - x / 260) * 12
        : x > worldWidth - 260
          ? Math.max(0, 1 - (worldWidth - x) / 260) * 12
          : 0;
    return roadTopOffset + roadHeight + gateFlare + Math.sin(x * 0.009 + 1.4) * 2.6 + Math.cos(x * 0.023) * 1.3;
  };

  // 1. Upper grassy verge & fortified turret shoulder behind the warpath
  const grassGrad = tctx.createLinearGradient(0, 0, 0, roadTopOffset + 16);
  grassGrad.addColorStop(0, theme.grassTop);
  grassGrad.addColorStop(1, theme.grassBottom);
  tctx.fillStyle = grassGrad;
  tctx.fillRect(0, 0, worldWidth, roadTopOffset + 16);

  // Subtle meadow turf variation across upper battlefield grass
  for (let x = 20; x < worldWidth - 20; x += 48) {
    const hm = hash2D(x, 13);
    tctx.fillStyle = hm > 0.5 ? 'rgba(255, 240, 200, 0.045)' : 'rgba(12, 18, 16, 0.08)';
    tctx.beginPath();
    tctx.ellipse(x, 20 + hm * (roadTopOffset - 36), 28 + hm * 18, 7 + hm * 4, 0, 0, Math.PI * 2);
    tctx.fill();
  }

  // Hand-painted soil shoulder & pebbles along upper verge
  for (let x = 24; x < worldWidth - 24; x += 18) {
    const h = hash2D(x, 7);
    if (h > 0.42) {
      tctx.fillStyle = h > 0.75 ? 'rgba(220, 200, 165, 0.22)' : 'rgba(20, 24, 22, 0.24)';
      tctx.beginPath();
      tctx.ellipse(x, topEdgeY(x) - 3 + (h - 0.5) * 6, 3 + h * 3, 1.8, 0, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  // 2. Main wide continuous compacted earth & flagstone battlefield road (organic curved edges, zero lane lines)
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(0, topEdgeY(0));
  for (let x = 28; x <= worldWidth; x += 28) {
    tctx.lineTo(x, topEdgeY(x));
  }
  tctx.lineTo(worldWidth, bottomEdgeY(worldWidth));
  for (let x = worldWidth; x >= 0; x -= 28) {
    tctx.lineTo(x, bottomEdgeY(x));
  }
  tctx.closePath();
  tctx.clip();

  const roadGrad = tctx.createLinearGradient(0, roadTopOffset - 4, 0, roadTopOffset + roadHeight + 4);
  roadGrad.addColorStop(0, theme.roadTop);
  roadGrad.addColorStop(0.5, theme.roadMid);
  roadGrad.addColorStop(1, theme.roadBottom);
  tctx.fillStyle = roadGrad;
  tctx.fillRect(0, roadTopOffset - 6, worldWidth, roadHeight + 12);

  // Subtle natural soil mottling & compacted troop-tread variation across both movement corridors
  for (let x = 40; x < worldWidth - 40; x += 54) {
    const h1 = hash2D(x, 19);
    const h2 = hash2D(x, 41);
    tctx.fillStyle = h1 > 0.5 ? 'rgba(24, 18, 14, 0.11)' : 'rgba(238, 214, 178, 0.065)';
    tctx.beginPath();
    tctx.ellipse(x, roadTopOffset + 16 + h2 * (roadHeight - 32), 24 + h1 * 18, 8 + h2 * 5, (h1 - 0.5) * 0.12, 0, Math.PI * 2);
    tctx.fill();
  }

  // Subtle worn wagon wheel ruts aligned with North (Lane 0: offset 50) & South (Lane 1: offset 126)
  const rutOffsets = [28, 48, 128, 148];
  for (const offset of rutOffsets) {
    tctx.strokeStyle = 'rgba(22, 16, 12, 0.13)';
    tctx.lineWidth = 3.2;
    tctx.beginPath();
    for (let x = 0; x <= worldWidth; x += 36) {
      const ry = roadTopOffset + offset + Math.sin(x * 0.014 + offset) * 1.1;
      if (x === 0) tctx.moveTo(x, ry);
      else tctx.lineTo(x, ry);
    }
    tctx.stroke();
  }

  // Hand-painted inset flagstones & gravel scattered naturally across full widened road width
  for (let x = 110; x < worldWidth - 110; x += 22) {
    const r1 = hash2D(x, 11);
    const r2 = hash2D(x, 29);
    const r3 = hash2D(x, 47);
    const stoneW = 10 + r1 * 9;
    const stoneH = 4.4 + r2 * 2.8;
    const sy = roadTopOffset + 9 + r2 * (roadHeight - 18);

    tctx.fillStyle = r1 > 0.5 ? 'rgba(245, 225, 195, 0.11)' : 'rgba(24, 20, 18, 0.21)';
    tctx.beginPath();
    tctx.ellipse(x, sy, stoneW * 0.5, stoneH * 0.5, (r1 - 0.5) * 0.24, 0, Math.PI * 2);
    tctx.fill();

    tctx.strokeStyle = 'rgba(255, 240, 210, 0.11)';
    tctx.lineWidth = 1;
    tctx.beginPath();
    tctx.ellipse(x, sy - 0.5, stoneW * 0.45, stoneH * 0.4, (r1 - 0.5) * 0.24, Math.PI, Math.PI * 2);
    tctx.stroke();

    if (r3 > 0.55) {
      const sy2 = roadTopOffset + 12 + ((r2 + 0.47) % 1) * (roadHeight - 24);
      tctx.fillStyle = 'rgba(24, 20, 18, 0.16)';
      tctx.beginPath();
      tctx.ellipse(x + 9, sy2, 4 + r3 * 4, 2.2 + r1 * 1.4, (r3 - 0.5) * 0.3, 0, Math.PI * 2);
      tctx.fill();
    }
  }
  tctx.restore();

  // Organic sunlit rim along upper edge and soft shadow rim along lower edge of road
  tctx.strokeStyle = 'rgba(235, 206, 155, 0.22)';
  tctx.lineWidth = 2.6;
  tctx.beginPath();
  for (let x = 0; x <= worldWidth; x += 28) {
    const ty = topEdgeY(x);
    if (x === 0) tctx.moveTo(x, ty);
    else tctx.lineTo(x, ty);
  }
  tctx.stroke();

  tctx.strokeStyle = 'rgba(12, 14, 18, 0.36)';
  tctx.lineWidth = 2.8;
  tctx.beginPath();
  for (let x = 0; x <= worldWidth; x += 28) {
    const by = bottomEdgeY(x);
    if (x === 0) tctx.moveTo(x, by);
    else tctx.lineTo(x, by);
  }
  tctx.stroke();

  // 3. Lower grassy embankment & rock outcrops
  const bankTop = roadTopOffset + roadHeight + 1;
  const bankGrad = tctx.createLinearGradient(0, bankTop, 0, height);
  bankGrad.addColorStop(0, theme.grassBottom);
  bankGrad.addColorStop(0.42, theme.forestColor);
  bankGrad.addColorStop(1, '#0b0e14');
  tctx.fillStyle = bankGrad;
  tctx.beginPath();
  tctx.moveTo(0, bottomEdgeY(0));
  for (let x = 28; x <= worldWidth; x += 28) {
    tctx.lineTo(x, bottomEdgeY(x));
  }
  tctx.lineTo(worldWidth, height);
  tctx.lineTo(0, height);
  tctx.closePath();
  tctx.fill();

  // Scatter natural clover clumps and roadside stones along lower bank
  for (let x = 80; x < worldWidth - 80; x += 42) {
    const r = hash2D(x, 53);
    if (r > 0.35) {
      const by = bottomEdgeY(x);
      tctx.fillStyle = 'rgba(18, 22, 26, 0.38)';
      tctx.beginPath();
      tctx.ellipse(x + 8, by + 9 + r * 8, 7, 3.2, 0, 0, Math.PI * 2);
      tctx.fill();

      tctx.fillStyle = theme.keepPrimary;
      tctx.beginPath();
      tctx.ellipse(x + 8, by + 7 + r * 8, 6.2, 2.8, 0, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  // 4. Timber waypost lanterns flanking the road at strategic intervals
  for (const postX of [390, worldWidth - 390]) {
    const postBaseY = roadTopOffset - 2;
    tctx.fillStyle = '#451a03';
    tctx.strokeStyle = INK_DARK;
    tctx.lineWidth = 1.1;
    tctx.fillRect(postX - 2, postBaseY - 26, 4, 26);
    tctx.strokeRect(postX - 2, postBaseY - 26, 4, 26);

    // Crossbeam
    tctx.fillRect(postX - 2, postBaseY - 24, 11, 3);
    tctx.strokeRect(postX - 2, postBaseY - 24, 11, 3);

    // Hanging iron lantern
    tctx.fillStyle = '#1e293b';
    tctx.fillRect(postX + 6, postBaseY - 21, 5, 6);
    tctx.fillStyle = '#fbbf24';
    tctx.fillRect(postX + 7, postBaseY - 19.5, 3, 3.2);
  }

  const entry = { canvas, roadTopOffset, height };
  terrainCache.set(cacheKey, entry);
  return entry;
}

export interface HudInsets {
  topHeight?: number;
  bottomHeight?: number;
}

export function computeViewportMetrics(
  canvasWidth: number,
  canvasHeight: number,
  worldWidth: number,
  groundYRatio: number,
  requestedCameraX: number,
  hudInsets?: HudInsets
): ViewportMetrics {
  const safeW = Math.max(1, canvasWidth);
  const safeH = Math.max(1, canvasHeight);
  const shortSide = Math.min(safeW, safeH);
  const isPortrait = safeH >= safeW;

  // Classify viewports cleanly so wide landscape phones (e.g. 844x390, 932x430)
  // are never misclassified as tablets just because width >= 760px.
  const isMobilePortrait = isPortrait && safeW < 640;
  const isMobileLandscape = !isPortrait && shortSide <= 540;
  const isTablet = !isMobilePortrait && !isMobileLandscape && safeW < 1180;

  const topReserve = hudInsets?.topHeight ?? (isMobilePortrait ? 56 : isMobileLandscape ? 50 : 64);
  const bottomReserve =
    hudInsets?.bottomHeight ?? (isMobileLandscape ? 102 : isMobilePortrait ? 182 : 148);

  let targetViewWorldWidth: number;
  if (isMobilePortrait) {
    // 540–620 world units on portrait phones so troops stay large, crisp & recognizable
    targetViewWorldWidth = Math.max(540, Math.min(620, Math.round(540 + (safeW - 320) * 0.42)));
  } else if (isMobileLandscape) {
    // 820–960 world units on landscape phones
    targetViewWorldWidth = Math.max(820, Math.min(960, Math.round(820 + (safeW - 640) * 0.42)));
  } else if (isTablet) {
    // 960–1200 world units across portrait and landscape tablets
    targetViewWorldWidth = Math.max(960, Math.min(1200, Math.round(960 + (safeW - 640) * 0.45)));
  } else {
    // Wide tactical desktop framing across the expanded battlefield
    targetViewWorldWidth = Math.min(
      worldWidth,
      Math.max(1280, Math.min(1620, Math.round(1280 + (safeW - 1180) * 0.45)))
    );
  }

  targetViewWorldWidth = Math.min(worldWidth, targetViewWorldWidth);

  // Prevent vertical clipping on compact landscape viewports while preserving a wide road & large troops
  const playableH = Math.max(180, safeH - topReserve - bottomReserve);
  const maxSafeScale = playableH / 286;
  if (safeW / targetViewWorldWidth > maxSafeScale) {
    targetViewWorldWidth = Math.min(worldWidth, Math.ceil(safeW / Math.max(0.45, maxSafeScale)));
  }

  const scale = safeW / targetViewWorldWidth;
  const maxCamX = Math.max(0, worldWidth - targetViewWorldWidth);
  const cameraX = Math.max(0, Math.min(maxCamX, requestedCameraX));

  const roadTopWorld = BATTLE_ROAD_CONFIG.ROAD_TOP_Y;
  const roadBottomWorld = roadTopWorld + BATTLE_ROAD_CONFIG.ROAD_HEIGHT;
  const roadCenterWorld = BATTLE_ROAD_CONFIG.ROAD_CENTER_Y;

  // Frame the expanded battlefield so the road sits generously inside the middle-lower playable band
  // with a lush lower grassy embankment below it and a wide upper meadow rising to a high horizon.
  const roadClearancePx = Math.max(54, Math.round((roadBottomWorld + 14) * scale + 6));
  const maxGroundY = Math.max(topReserve + 64, safeH - bottomReserve - roadClearancePx);
  const minGroundY = Math.min(
    maxGroundY,
    topReserve + Math.round((isMobileLandscape ? 62 : 98) * scale)
  );
  const desiredRoadCenterPx =
    topReserve + playableH * (isMobileLandscape ? 0.63 : 0.65);
  const preferredGroundY = Math.min(
    desiredRoadCenterPx - roadCenterWorld * scale,
    safeH * Math.max(groundYRatio, isMobileLandscape ? 0.5 : 0.58)
  );
  const groundY = Math.max(minGroundY, Math.min(maxGroundY, preferredGroundY));

  // Position the distant horizon high in the viewport so sky occupies only ~20-25% of playable height
  // and the lush grassy battlefield meadow dominates the screen.
  const roadTopPx = groundY + roadTopWorld * scale;
  const preferredHorizonY =
    topReserve + Math.round(playableH * (isMobileLandscape ? 0.19 : 0.24));
  const minUpperGrassPx = Math.round((isMobileLandscape ? 16 : 36) * scale);
  const horizonY = Math.max(
    topReserve + (isMobileLandscape ? 16 : 24),
    Math.min(roadTopPx - minUpperGrassPx, preferredHorizonY)
  );

  return {
    canvasWidth,
    canvasHeight,
    scale,
    viewWorldWidth: targetViewWorldWidth,
    cameraX,
    groundY,
    horizonY,
  };
}

export function renderBattlefield(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  metrics: ViewportMetrics,
  elapsedVisualTime: number,
  placementPreview?: TurretPlacementPreview | null
) {
  const { canvasWidth: w, canvasHeight: h, scale, cameraX, groundY, horizonY } = metrics;
  const stage = getStageById(state.stageId);
  const theme = stage.theme;

  ctx.save();

  if (state.cameraShake > 0.1) {
    const sx = (Math.random() * 2 - 1) * state.cameraShake;
    const sy = (Math.random() * 2 - 1) * state.cameraShake * 0.6;
    ctx.translate(sx, sy);
  }

  // 1. Compact Sky & Celestial Sun/Moon Disc framed to high horizon
  drawSky(ctx, w, h, horizonY, cameraX, state.worldWidth, theme);

  // 2. Parallax Faceted Alpine Ridges anchored to raised horizon (0.14x)
  drawParallaxMountains(ctx, w, horizonY, cameraX, theme);

  // 3. Parallax Foothills, Stone Watchtower & Aqueduct (0.30x)
  drawParallaxRuins(ctx, w, horizonY, cameraX, theme);

  // 4. Parallax Stylized Woodland Copses lining upper meadow edge (0.52x)
  drawParallaxForest(ctx, w, horizonY, cameraX, elapsedVisualTime, theme);

  // 5. World-Space Meadow, Wide Warpath, Fortresses, Turrets, Units, Projectiles, FX
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-cameraX, 0);

  const worldGroundY = groundY / scale;
  const worldHorizonY = horizonY / scale;
  const worldCanvasH = h / scale;

  drawBattleLane(
    ctx,
    state.stageId,
    state.worldWidth,
    worldGroundY,
    worldHorizonY,
    worldCanvasH,
    elapsedVisualTime,
    theme
  );
  if (placementPreview) {
    drawConstructionZoneHighlight(ctx, placementPreview, worldGroundY, elapsedVisualTime);
  }
  drawHazards(ctx, state, worldGroundY, elapsedVisualTime);
  drawAmbientMotes(ctx, state, worldCanvasH, theme);

  drawFortress(ctx, state.playerFortress, worldGroundY, elapsedVisualTime, theme);
  drawFortress(ctx, state.enemyFortress, worldGroundY, elapsedVisualTime, theme);

  // Depth-sort units and player turrets together by airborne layer then laneY
  type RenderableItem =
    | { kind: 'unit'; laneY: number; airborne: number; unit: UnitEntity }
    | { kind: 'turret'; laneY: number; airborne: number; turret: PlayerTurretEntity };

  const renderables: RenderableItem[] = [];
  for (const unit of state.units) {
    renderables.push({
      kind: 'unit',
      laneY: unit.laneY,
      airborne: unit.yOffset < -10 ? 1 : 0,
      unit,
    });
  }
  for (const turret of state.playerTurrets) {
    renderables.push({
      kind: 'turret',
      laneY: turret.laneY,
      airborne: 0,
      turret,
    });
  }
  renderables.sort((a, b) => a.airborne - b.airborne || a.laneY - b.laneY);

  for (const item of renderables) {
    if (item.kind === 'turret') {
      drawPlayerTurret(
        ctx,
        item.turret,
        worldGroundY,
        elapsedVisualTime,
        item.turret.uid === state.selectedTurretUid
      );
    } else {
      drawUnit(ctx, item.unit, worldGroundY, elapsedVisualTime, item.unit.uid === state.selectedUnitUid);
    }
  }

  for (const proj of state.projectiles) {
    drawProjectile(ctx, proj, worldGroundY);
  }

  drawVisualEffects(ctx, state, worldGroundY);
  if (placementPreview) {
    drawTurretPlacementPreview(ctx, placementPreview, worldGroundY, elapsedVisualTime);
  }
  drawFloatingTexts(ctx, state, worldGroundY);

  ctx.restore();
  ctx.restore();
}

function drawSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  worldWidth: number,
  theme: StageTheme
) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 18);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(0.55, theme.skyMid);
  skyGrad.addColorStop(1, theme.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, Math.min(h, horizonY + 26));

  // Subtle celestial sun/moon glow + crisp disc framed cleanly in upper sky band
  const sunX = w * 0.52 - (cameraX - worldWidth * 0.15) * 0.08;
  const sunY = horizonY * 0.48;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.max(120, w * 0.26));
  sunGlow.addColorStop(0, 'rgba(255, 236, 190, 0.44)');
  sunGlow.addColorStop(0.32, theme.fogColor);
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, horizonY + 24);

  ctx.fillStyle = 'rgba(255, 244, 214, 0.32)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
  ctx.fill();

  // Painterly two-tone clouds scaled for compact sky band
  const cloudShift = cameraX * 0.06;
  const clouds = [
    { x: 180, y: horizonY * 0.32, rx: 98, ry: 13 },
    { x: 560, y: horizonY * 0.24, rx: 126, ry: 15 },
    { x: 980, y: horizonY * 0.36, rx: 112, ry: 13 },
    { x: 1380, y: horizonY * 0.28, rx: 132, ry: 14 },
  ];
  for (const c of clouds) {
    const cx = ((c.x - cloudShift) % (w + 340) + (w + 340)) % (w + 340) - 170;
    ctx.fillStyle = 'rgba(255, 242, 224, 0.11)';
    ctx.beginPath();
    ctx.ellipse(cx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - c.rx * 0.38, c.y + 3, c.rx * 0.56, c.ry * 0.82, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + c.rx * 0.44, c.y + 3, c.rx * 0.52, c.ry * 0.76, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft underside shadow
    ctx.fillStyle = 'rgba(18, 22, 36, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cx, c.y + c.ry * 0.45, c.rx * 0.85, c.ry * 0.42, 0, 0, Math.PI);
    ctx.fill();
  }

  // Deep grassy base below horizon so battlefield meadow seamlessly dominates viewport
  const meadowBase = ctx.createLinearGradient(0, horizonY - 4, 0, h);
  meadowBase.addColorStop(0, theme.grassTop);
  meadowBase.addColorStop(0.58, theme.grassBottom);
  meadowBase.addColorStop(1, '#0b0e14');
  ctx.fillStyle = meadowBase;
  ctx.fillRect(0, horizonY - 4, w, h - horizonY + 8);
}

function drawParallaxMountains(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizonY: number,
  cameraX: number,
  theme: StageTheme
) {
  const offset = cameraX * 0.14;
  ctx.fillStyle = theme.mountainColor;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 6);
  const step = 90;
  const peaks: { x: number; y: number }[] = [];
  for (let sx = -step; sx <= w + step * 2; sx += step) {
    const wx = sx + offset;
    const peakH =
      Math.sin(wx * 0.0044) * 32 +
      Math.cos(wx * 0.0098) * 18 +
      Math.sin(wx * 0.0022) * 14 +
      68;
    const py = horizonY - peakH;
    peaks.push({ x: sx, y: py });
    ctx.lineTo(sx, py);
  }
  ctx.lineTo(w + step, horizonY + 6);
  ctx.closePath();
  ctx.fill();

  // Faceted sunlit ridge highlight on left-facing mountain slopes (Albion-style planes)
  ctx.fillStyle = 'rgba(255, 240, 215, 0.08)';
  for (let i = 1; i < peaks.length - 1; i++) {
    const prev = peaks[i - 1];
    const curr = peaks[i];
    if (curr.y < prev.y) {
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.lineTo(curr.x + 12, horizonY - 6);
      ctx.lineTo(prev.x, horizonY - 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Valley atmospheric haze hugging the raised horizon line
  const mist = ctx.createLinearGradient(0, horizonY - 68, 0, horizonY + 8);
  mist.addColorStop(0, 'rgba(0, 0, 0, 0)');
  mist.addColorStop(1, theme.fogColor);
  ctx.fillStyle = mist;
  ctx.fillRect(0, horizonY - 68, w, 76);
}

function drawParallaxRuins(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizonY: number,
  cameraX: number,
  theme: StageTheme
) {
  const offset = cameraX * 0.3;

  // Rolling mid-hills hugging the upper valley
  ctx.fillStyle = theme.hillColor;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  for (let sx = -60; sx <= w + 120; sx += 60) {
    const wx = sx + offset;
    const hill = Math.sin(wx * 0.006 + 1.2) * 14 + Math.cos(wx * 0.013) * 8 + 38;
    ctx.lineTo(sx, horizonY - hill);
  }
  ctx.lineTo(w + 120, horizonY + 12);
  ctx.closePath();
  ctx.fill();

  // Distant stone aqueduct arches & ruined beacon watchtower
  const bridgeStart = 400 - offset;
  const archW = 44;
  const archCount = 7;
  const bridgeY = horizonY - 52;

  for (let i = 0; i < archCount; i++) {
    const ax = bridgeStart + i * archW;
    if (ax < -archW || ax > w + archW) continue;
    ctx.fillStyle = theme.mountainColor;
    ctx.fillRect(ax, bridgeY, 11, 48);
    ctx.fillStyle = 'rgba(255, 240, 210, 0.08)';
    ctx.fillRect(ax, bridgeY, 3.5, 48);

    if (i < archCount - 1) {
      ctx.fillStyle = theme.mountainColor;
      ctx.fillRect(ax, bridgeY, archW, 9);
      ctx.fillStyle = 'rgba(255, 240, 210, 0.1)';
      ctx.fillRect(ax, bridgeY, archW, 2.5);
    }
  }

  // Ruined medieval watchtower silhouette on right ridge
  const towerX = 1120 - offset;
  if (towerX > -80 && towerX < w + 80) {
    ctx.fillStyle = theme.mountainColor;
    ctx.fillRect(towerX, horizonY - 72, 24, 58);
    ctx.fillRect(towerX - 3, horizonY - 77, 8, 6);
    ctx.fillRect(towerX + 10, horizonY - 75, 6, 5);
    ctx.fillRect(towerX + 19, horizonY - 78, 8, 8);
  }
}

function drawParallaxForest(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizonY: number,
  cameraX: number,
  time: number,
  theme: StageTheme
) {
  const offset = cameraX * 0.52;

  ctx.fillStyle = theme.forestColor;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 14);
  for (let sx = -40; sx <= w + 80; sx += 34) {
    const wx = sx + offset;
    const canopy = Math.abs(Math.sin(wx * 0.024)) * 16 + Math.cos(wx * 0.008) * 8 + 18;
    ctx.lineTo(sx, horizonY - canopy);
  }
  ctx.lineTo(w + 80, horizonY + 14);
  ctx.closePath();
  ctx.fill();

  const groundY = horizonY + 12;

  // Stylized painterly trees (mix of broadleaf oaks and layered pines)
  for (let tx = -40; tx < w + 80; tx += 46) {
    const wx = tx + offset;
    const hVar = 28 + Math.abs(Math.sin(wx * 0.13)) * 20;
    const sway = Math.sin(time * 1.05 + wx * 0.05) * 1.4;
    const baseY = groundY - 16;

    // Trunk
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(tx - 1.5, baseY - 10, 3, 12);

    if (Math.floor(Math.abs(wx)) % 3 === 0) {
      // Painterly rounded broadleaf oak canopy
      ctx.fillStyle = theme.forestColor;
      ctx.beginPath();
      ctx.arc(tx + sway, baseY - hVar * 0.72, 12, 0, Math.PI * 2);
      ctx.arc(tx - 7 + sway, baseY - hVar * 0.55, 8.5, 0, Math.PI * 2);
      ctx.arc(tx + 7 + sway, baseY - hVar * 0.55, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit canopy top
      ctx.fillStyle = 'rgba(255, 240, 200, 0.08)';
      ctx.beginPath();
      ctx.arc(tx - 2 + sway, baseY - hVar * 0.78, 8, Math.PI, Math.PI * 2);
      ctx.fill();
    } else {
      // Two-tier layered pine
      ctx.fillStyle = theme.forestColor;
      ctx.beginPath();
      ctx.moveTo(tx + sway, baseY - hVar);
      ctx.lineTo(tx - 11, baseY - 9);
      ctx.lineTo(tx + 11, baseY - 9);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(tx + sway * 0.6, baseY - hVar * 0.68);
      ctx.lineTo(tx - 13, baseY);
      ctx.lineTo(tx + 13, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawBattleLane(
  ctx: CanvasRenderingContext2D,
  stageId: string,
  worldWidth: number,
  groundY: number,
  horizonY: number,
  canvasH: number,
  time: number,
  theme: StageTheme
) {
  const roadTop = groundY + BATTLE_ROAD_CONFIG.ROAD_TOP_Y;
  const cached = getOrBuildTerrainStrip(stageId, worldWidth, theme);

  // Seamless upper sunlit grassy valley meadow stretching from high horizon down to the terrain strip
  const upperTop = Math.min(horizonY + 12, roadTop - 88);
  const stripTop = cached ? roadTop - cached.roadTopOffset : roadTop;
  if (stripTop > upperTop - 16) {
    const meadowGrad = ctx.createLinearGradient(0, upperTop - 12, 0, stripTop + 8);
    meadowGrad.addColorStop(0, theme.forestColor);
    meadowGrad.addColorStop(0.28, theme.grassTop);
    meadowGrad.addColorStop(1, theme.grassTop);
    ctx.fillStyle = meadowGrad;
    ctx.fillRect(0, upperTop - 12, worldWidth, stripTop - upperTop + 22);

    // Subtle organic rolling grass contour bands for depth across the expanded meadow
    ctx.fillStyle = 'rgba(255, 240, 200, 0.045)';
    for (let x = 80; x < worldWidth - 60; x += 150) {
      const bandY = upperTop + (stripTop - upperTop) * (0.32 + hash2D(x, 71) * 0.42);
      ctx.beginPath();
      ctx.ellipse(x, bandY, 85 + hash2D(x, 23) * 45, 11 + hash2D(x, 31) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (cached) {
    // Blit pre-baked hand-painted road, verges, flagstones, stones, and wayposts in 1 draw call
    ctx.drawImage(cached.canvas, 0, roadTop - cached.roadTopOffset);

    // Fill deep lower earth seamlessly if tall viewport extends past cached strip
    const stripBottom = roadTop - cached.roadTopOffset + cached.height;
    if (canvasH > stripBottom) {
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(0, stripBottom, worldWidth, canvasH - stripBottom + 40);
    }
  } else {
    // Fallback for non-DOM environments
    ctx.fillStyle = theme.roadMid;
    ctx.fillRect(0, roadTop, worldWidth, BATTLE_ROAD_CONFIG.ROAD_HEIGHT);
  }

  // Gentle swaying foreground grass tufts (kept sparse & crisp for 60fps mobile)
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  const roadBottom = roadTop + BATTLE_ROAD_CONFIG.ROAD_HEIGHT;
  for (let x = 96; x < worldWidth - 96; x += 64) {
    const sway = Math.sin(time * 1.8 + x * 0.08) * 2.2;
    ctx.strokeStyle = theme.grassBottom;
    ctx.beginPath();
    ctx.moveTo(x, roadTop + 1);
    ctx.lineTo(x - 3 + sway, roadTop - 8);
    ctx.moveTo(x + 4, roadTop + 1);
    ctx.lineTo(x + 5 + sway, roadTop - 10);
    ctx.stroke();

    ctx.strokeStyle = theme.grassTop;
    ctx.beginPath();
    ctx.moveTo(x + 26, roadBottom + 4);
    ctx.lineTo(x + 24 + sway, roadBottom - 5);
    ctx.moveTo(x + 30, roadBottom + 4);
    ctx.lineTo(x + 33 + sway, roadBottom - 3);
    ctx.stroke();
  }

  // Subtle warm lantern glow around road mileposts
  for (const postX of [390, worldWidth - 390]) {
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.12 + Math.sin(time * 4 + postX) * 0.03).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(postX + 8.5, roadTop - 19, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved Stone Center Valley Waystone Monument
  const midX = worldWidth * 0.5;
  drawFacetedRect(ctx, midX - 13, roadTop - 7, 26, 7, theme.keepDark, theme.keepPrimary, '#0f172a', INK_DARK, 1.5);
  ctx.fillStyle = theme.keepPrimary;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(midX - 9, roadTop - 7);
  ctx.lineTo(midX - 6, roadTop - 36);
  ctx.lineTo(midX, roadTop - 44);
  ctx.lineTo(midX + 6, roadTop - 36);
  ctx.lineTo(midX + 9, roadTop - 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved runic diamond inset
  ctx.fillStyle = theme.keepTrim;
  ctx.globalAlpha = 0.68 + Math.sin(time * 2.2) * 0.16;
  ctx.beginPath();
  ctx.moveTo(midX, roadTop - 32);
  ctx.lineTo(midX + 3.5, roadTop - 26);
  ctx.lineTo(midX, roadTop - 20);
  ctx.lineTo(midX - 3.5, roadTop - 26);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawHazards(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  groundY: number,
  time: number
) {
  for (const hz of state.hazards) {
    const remaining = Math.max(0, 1 - hz.age / hz.duration);
    const py = groundY + hz.y + 4;
    const ry = Math.min(28, Math.max(15, hz.radius * 0.36));
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, remaining * 1.4);

    ctx.fillStyle = 'rgba(101, 163, 13, 0.34)';
    ctx.beginPath();
    ctx.ellipse(hz.x, py, hz.radius, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(163, 230, 53, 0.42)';
    ctx.beginPath();
    ctx.ellipse(hz.x, py, hz.radius * 0.65, ry * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#bef264';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(hz.x, py, hz.radius, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      const bx = hz.x + i * (hz.radius * 0.38);
      const lift = (time * 24 + i * 7 + hz.id * 3) % 12;
      ctx.fillStyle = '#d9f99d';
      ctx.beginPath();
      ctx.arc(bx, py - lift, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  worldCanvasH: number,
  theme: StageTheme
) {
  for (const mote of state.ambientMotes) {
    const py = mote.y * worldCanvasH;
    const flicker = 0.65 + 0.35 * Math.sin(mote.phase);
    ctx.fillStyle = `rgba(${theme.moteColor}, ${(mote.alpha * flicker).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mote.x, py, mote.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFortress(
  ctx: CanvasRenderingContext2D,
  fortress: FortressEntity,
  groundY: number,
  time: number,
  theme: StageTheme
) {
  const isPlayer = fortress.faction === 'player';
  const hpRatio = Math.max(0, fortress.hp / fortress.maxHp);
  const shakeX = fortress.shakeTimer > 0 ? (Math.random() * 2 - 1) * 4 : 0;
  const shakeY = fortress.shakeTimer > 0 ? (Math.random() * 2 - 1) * 2.5 : 0;

  ctx.save();
  ctx.translate(fortress.x + shakeX, groundY + BATTLE_ROAD_CONFIG.FORTRESS_OFFSET_Y + shakeY);

  // Broad cobblestone gatehouse threshold apron bridging keep base across the expanded wide warpath
  ctx.fillStyle = 'rgba(20, 24, 32, 0.28)';
  ctx.beginPath();
  ctx.ellipse(isPlayer ? 24 : -24, 6, 94, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 84, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fortress.isDestroyed) {
    ctx.fillStyle = isPlayer ? '#475569' : theme.keepDark;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-66, 4);
    ctx.lineTo(-48, -34);
    ctx.lineTo(-18, -22);
    ctx.lineTo(8, -44);
    ctx.lineTo(35, -24);
    ctx.lineTo(64, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-6, -12, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const wallMain = isPlayer ? '#64748b' : theme.keepPrimary;
  const wallHi = isPlayer ? '#94a3b8' : '#ffffff26';
  const wallDark = isPlayer ? '#334155' : theme.keepDark;
  const wallTrim = isPlayer ? '#cbd5e1' : theme.keepTrim;
  const bannerColor = isPlayer ? '#1d4ed8' : theme.keepBanner;
  const accentGold = isPlayer ? '#facc15' : theme.keepTrim;
  const roofColor = isPlayer ? '#1e3a8a' : theme.keepBanner;

  // Rear keep tower with pitched slate roof
  drawFacetedRect(ctx, -46, -142, 66, 142, wallMain, wallHi, wallDark, INK_DARK, 2);
  // Tower arrow slits
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-28, -128, 4, 14);
  ctx.fillRect(-4, -128, 4, 14);

  // Pitched medieval turret roof
  ctx.fillStyle = roofColor;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-51, -142);
  ctx.lineTo(-13, -186);
  ctx.lineTo(25, -142);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit left slope on turret roof
  ctx.fillStyle = 'rgba(255, 245, 220, 0.14)';
  ctx.beginPath();
  ctx.moveTo(-51, -142);
  ctx.lineTo(-13, -186);
  ctx.lineTo(-13, -142);
  ctx.closePath();
  ctx.fill();

  // Fluttering heraldic banner on keep spire
  const wave = Math.sin(time * 4.2 + (isPlayer ? 0 : 2)) * 3.5;
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-13, -186);
  ctx.lineTo(-13, -214);
  ctx.stroke();

  ctx.fillStyle = bannerColor;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-12, -212);
  ctx.quadraticCurveTo(isPlayer ? 9 : -33, -210 + wave, isPlayer ? 24 : -48, -203 - wave * 0.45);
  ctx.lineTo(isPlayer ? 15 : -39, -197);
  ctx.lineTo(isPlayer ? 24 : -48, -191 + wave * 0.35);
  ctx.lineTo(-12, -191);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Battered Stone Plinth Base
  drawFacetedRect(ctx, -67, -14, 134, 17, wallDark, wallHi, '#0f172a', INK_DARK, 2);

  // Front Bastion Curtain Wall
  drawFacetedRect(ctx, -62, -96, 124, 84, wallMain, wallHi, wallDark, INK_DARK, 2);

  // Beveled ashlar stone block courses
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.lineWidth = 1.3;
  for (let row = -78; row <= -22; row += 18) {
    ctx.beginPath();
    ctx.moveTo(-60, row);
    ctx.lineTo(60, row);
    ctx.stroke();
    const offset = ((row / 18) % 2) * 14;
    for (let col = -48 + offset; col <= 48; col += 28) {
      ctx.beginPath();
      ctx.moveTo(col, row);
      ctx.lineTo(col, row + 18);
      ctx.stroke();
    }
  }

  // Timber hoarding beam & parapet battlement crenels
  drawFacetedRect(ctx, -65, -100, 130, 6, '#78350f', '#b45309', '#451a03', INK_DARK, 1);
  for (let bx = -62; bx <= 42; bx += 26) {
    drawFacetedRect(ctx, bx, -114, 16, 14, wallMain, wallTrim, wallDark, INK_DARK, 1);
  }

  // Arched Gatehouse with heavy oak doors & wrought-iron portcullis
  const gateX = isPlayer ? 22 : -22;
  ctx.fillStyle = wallDark;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(gateX, -34, 23, Math.PI, 0);
  ctx.lineTo(gateX + 23, 2);
  ctx.lineTo(gateX - 23, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oak gate recess
  ctx.fillStyle = '#2e1a10';
  ctx.beginPath();
  ctx.arc(gateX, -32, 18, Math.PI, 0);
  ctx.lineTo(gateX + 18, 2);
  ctx.lineTo(gateX - 18, 2);
  ctx.closePath();
  ctx.fill();

  // Ironbound portcullis lattice
  ctx.strokeStyle = isPlayer ? '#94a3b8' : '#78350f';
  ctx.lineWidth = 2;
  for (let gx = gateX - 12; gx <= gateX + 12; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, -44);
    ctx.lineTo(gx, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(gateX - 16, -24);
  ctx.lineTo(gateX + 16, -24);
  ctx.moveTo(gateX - 17, -11);
  ctx.lineTo(gateX + 17, -11);
  ctx.stroke();

  // Flanking Warm Torch Sconces + Heraldic Escutcheon Shield
  const brazierX = isPlayer ? -18 : 18;
  const torchFlicker = 3.6 + Math.sin(time * 9 + (isPlayer ? 0 : 2)) * 0.8;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(brazierX - 3, -58, 6, 8);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(brazierX, -61, torchFlicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(brazierX, -61, torchFlicker * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Hanging faction crest shield
  ctx.fillStyle = bannerColor;
  ctx.strokeStyle = accentGold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(brazierX - 7, -86);
  ctx.lineTo(brazierX + 7, -86);
  ctx.lineTo(brazierX + 6, -74);
  ctx.lineTo(brazierX, -69);
  ctx.lineTo(brazierX - 6, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Defensive Rampart Torsion Ballista
  ctx.save();
  ctx.translate(isPlayer ? 28 : -28, -106);
  ctx.rotate(fortress.turretAngle);
  drawFacetedRect(ctx, -10, -4, 24, 8, '#78350f', '#b45309', '#451a03', INK_DARK, 1.5);
  ctx.strokeStyle = accentGold;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(6, -13);
  ctx.quadraticCurveTo(15, 0, 6, 13);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(18, -3);
  ctx.lineTo(27, 0);
  ctx.lineTo(18, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Progressive structural damage cracks
  if (hpRatio < 0.68) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-25, -92);
    ctx.lineTo(-14, -68);
    ctx.lineTo(-22, -46);
    ctx.lineTo(-8, -26);
    ctx.stroke();
  }
  if (hpRatio < 0.35) {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(15, -90);
    ctx.lineTo(6, -58);
    ctx.lineTo(18, -34);
    ctx.stroke();

    const smokeY = -125 - ((time * 28) % 28);
    ctx.fillStyle = `rgba(30, 30, 35, ${(0.45 * (1 - ((time * 28) % 28) / 28)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-10, smokeY, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  if (fortress.hitFlashTimer > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(-64, -142, 128, 144);
  }

  // Boss Ward Runic Barrier Dome (refined translucent arc)
  if (fortress.wardedByBoss) {
    const wardPulse = 0.22 + Math.sin(time * 3.5) * 0.08;
    ctx.strokeStyle = theme.keepTrim;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.arc(0, -48, 86, Math.PI * 0.92, Math.PI * 2.08);
    ctx.stroke();

    ctx.fillStyle = theme.keepTrim;
    ctx.globalAlpha = wardPulse * 0.38;
    ctx.beginPath();
    ctx.arc(0, -48, 86, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // World-space miniature HP bar above fortress
  const barW = 92;
  const barH = 7;
  const barY = -200;
  ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
  ctx.fillRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2);
  ctx.fillStyle = isPlayer ? '#3b82f6' : '#ef4444';
  ctx.fillRect(-barW / 2, barY, barW * hpRatio, barH);

  ctx.restore();
}

function drawUnit(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  groundY: number,
  time: number,
  isSelected = false
) {
  const isPlayer = unit.faction === 'player';
  const facing = getUnitVisualFacing(unit);
  const facingScale = getUnitVisualFacingScale(unit);
  const baseY = groundY + unit.laneY;
  const visualScale = getUnitVisualScale(unit);
  const ringScale = 1 + (visualScale - 1) * 0.72;

  const isDying = unit.animState === 'dying';
  const deathDuration = unit.isBoss ? 0.85 : 0.45;
  const deathProgress = isDying ? Math.min(1, 1 - Math.max(0, unit.deathTimer) / deathDuration) : 0;

  ctx.save();
  ctx.translate(unit.x, baseY);

  if (isSelected && !isDying) {
    const ringPulse = 1 + Math.sin(time * 5) * 0.05;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(
      0,
      3,
      (unit.radius + 9) * ringScale * ringPulse,
      7.2 * ringScale * ringPulse,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  const visualSnap = isPlayer ? resolveUnitVisualSnapshot(unit, time) : null;

  if (isDying) {
    // Hold solid opacity during collapse impact so themed deaths read clearly, then dissolve smoothly
    ctx.globalAlpha =
      deathProgress < 0.45 ? 1 : Math.max(0, 1 - (deathProgress - 0.45) / 0.55);
    if (!isPlayer) {
      ctx.rotate(facing * -deathProgress * 1.25);
      ctx.translate(0, deathProgress * 12 * visualScale);
    }
  }

  // Spawn ring highlight
  if (unit.spawnGlowTimer > 0) {
    const a = unit.spawnGlowTimer / 0.45;
    ctx.strokeStyle = isPlayer ? `rgba(96, 165, 250, ${a})` : `rgba(248, 113, 113, ${a})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, unit.radius * ringScale * (1.2 + (1 - a) * 0.55), 5.8 * ringScale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground faction aura rings
  if (!isDying) {
    if (isPlayer && unit.defId === 'tank' && unit.allyCoverRadius > 0) {
      const bulwarkAlpha = (0.34 + Math.sin(time * 3.8) * 0.1).toFixed(2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${bulwarkAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 7) * ringScale, 5.4 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (isPlayer && unit.defId === 'paladin') {
      const isPulsing = unit.abilityAnimKind === 'divine_protection' && unit.abilityAnimTimer > 0;
      const auraAlpha = isPulsing ? 0.65 : 0.24 + Math.sin(time * 3.2) * 0.07;
      const auraRadius = (unit.radius + (isPulsing ? 12 : 8)) * ringScale;
      ctx.save();
      ctx.fillStyle = isPulsing ? 'rgba(251, 191, 36, 0.14)' : 'rgba(251, 191, 36, 0.06)';
      ctx.strokeStyle = `rgba(251, 191, 36, ${auraAlpha.toFixed(2)})`;
      ctx.lineWidth = isPulsing ? 2.0 : 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 2, auraRadius, 5.8 * ringScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (unit.armorBuffTimer > 0) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 2, unit.radius * 1.05 * ringScale, 5 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.damageBuffTimer > 0) {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, unit.radius * 1.15 * ringScale, 5.4 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.divineFortressTimer > 0) {
      const dfPulse = 0.56 + Math.sin(time * 5.0) * 0.18;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.strokeStyle = `rgba(250, 204, 21, ${dfPulse.toFixed(2)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 5) * ringScale, 5.6 * ringScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (unit.warCryTimer > 0) {
      const wcPulse = 0.6 + Math.sin(time * 6.5) * 0.18;
      ctx.strokeStyle = `rgba(245, 158, 11, ${wcPulse.toFixed(2)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 8) * ringScale, 6.0 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.speedBuffTimer > 0 || unit.synergyMoveSpdBuffTimer > 0) {
      ctx.strokeStyle =
        unit.synergyMoveSpdBuffTimer > 0 ? 'rgba(251, 113, 133, 0.65)' : 'rgba(132, 204, 22, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, unit.radius * 1.12 * ringScale, 5.1 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.synergyAtkSpdBuffTimer > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, unit.radius * 1.18 * ringScale, 5.4 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.bloodrageTimer > 0) {
      const ragePulse = (0.55 + Math.sin(time * 12) * 0.22).toFixed(2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${ragePulse})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 7) * ringScale, 5.6 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if ((unit.chillTimer > 0 || unit.frostSlowTimer > 0) && unit.freezeTimer <= 0) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 5) * ringScale, 5.0 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (unit.focusBuffTimer > 0) {
      const focusPulse = (0.55 + Math.sin(time * 9) * 0.18).toFixed(2);
      ctx.strokeStyle = `rgba(52, 211, 153, ${focusPulse})`;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 2, (unit.radius + 7) * ringScale, 5.6 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (isPlayer && unit.shieldHp > 0) {
      const isGoldenShield = unit.shieldVisualKind === 'golden';
      const shieldPulse = (0.48 + Math.sin(time * 5.2) * 0.14).toFixed(2);
      ctx.save();
      ctx.strokeStyle = isGoldenShield
        ? `rgba(251, 191, 36, ${shieldPulse})`
        : `rgba(94, 234, 212, ${shieldPulse})`;
      ctx.fillStyle = isGoldenShield
        ? 'rgba(250, 204, 21, 0.14)'
        : 'rgba(45, 212, 191, 0.12)';
      ctx.lineWidth = isGoldenShield ? 2.0 : 1.8;
      ctx.beginPath();
      ctx.arc(0, unit.yOffset - 22 * visualScale, (unit.radius + 9) * visualScale, Math.PI * 1.05, Math.PI * -0.05);
      ctx.fill();
      ctx.stroke();
      if (isGoldenShield) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.36 + Math.sin(time * 4.5) * 0.1).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 2, (unit.radius + 5) * ringScale, 4.6 * ringScale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Ground contact shadow
  const isAirborne = unit.yOffset < -10;
  ctx.fillStyle = isAirborne ? 'rgba(0, 0, 0, 0.24)' : 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    3,
    unit.radius * ringScale * (isAirborne ? 0.72 : 0.96),
    (isAirborne ? 3.5 : 4.8) * ringScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  const stride = unit.animState === 'march' ? Math.sin(unit.walkPhase) : 0;
  const runBoost = visualSnap ? 1 + visualSnap.runIntensity * 0.25 : 1;
  const bob =
    unit.animState === 'march' && !isAirborne && !isDying
      ? Math.abs(Math.cos(unit.walkPhase)) * 2.2 * runBoost
      : 0;

  const attackProgress =
    unit.animState === 'windup' || unit.animState === 'attack'
      ? Math.max(0, Math.min(1, 1 - unit.attackTimer / Math.max(0.05, unit.attackCycleDuration)))
      : 0;

  // Directional enemy swing curve (player troops compute continuous curve inside troopRenderer)
  let swingAngle = 0;
  if (unit.animState === 'windup') {
    const t = Math.min(1, attackProgress / Math.max(0.08, unit.windupRatio));
    swingAngle = -0.72 * Math.sin(t * Math.PI * 0.5);
  } else if (unit.animState === 'attack') {
    const t = Math.max(0, (attackProgress - unit.windupRatio) / Math.max(0.08, 1 - unit.windupRatio));
    swingAngle = -0.72 + 1.65 * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5);
  }

  // Weight-scaled directional hit recoil tilt & crisp tiny step-back (no excessive shake)
  const hitFlash = unit.hitFlashTimer > 0;
  const isHeavyHitResist =
    unit.defId === 'golem' ||
    unit.defId === 'stone_golem' ||
    unit.defId === 'siege_engine' ||
    unit.defId === 'fire_siege' ||
    unit.defId === 'tank' ||
    unit.defId === 'holy_tank' ||
    unit.defId === 'paladin' ||
    unit.defId === 'kingmaker';
  const recoilScale = isHeavyHitResist ? 0.52 : 1.0;
  const hitRecoil =
    isPlayer && visualSnap && !isDying
      ? -0.135 * recoilScale * visualSnap.hitRecoil
      : hitFlash && !isDying
        ? -0.1 * recoilScale
        : 0;
  const hitKnockX =
    isPlayer && visualSnap && !isDying ? -3.0 * recoilScale * visualSnap.hitRecoil : 0;

  ctx.save();
  ctx.translate(hitKnockX * facing, unit.yOffset - bob * visualScale);
  ctx.scale(facingScale * visualScale, visualScale);
  if (hitRecoil !== 0) {
    ctx.rotate(hitRecoil);
  }

  if (unit.evadeFlashTimer > 0) {
    const evadePulse = Math.min(1, unit.evadeFlashTimer / 0.25);
    ctx.translate(-5.2 * evadePulse, -2.2 * evadePulse);
    ctx.rotate(-0.18 * evadePulse);
    ctx.globalAlpha *= 0.48 + (1 - evadePulse) * 0.22;
  }

  if (!isPlayer) {
    drawEnemyOrBossSprite(ctx, unit, stride, swingAngle, time, hitFlash);
  } else {
    const renderMode = resolveUnitRenderMode(unit);
    const drewSprite =
      renderMode === 'sprite' && tryDrawTroopSpriteSheet(ctx, unit, visualSnap!, hitFlash);
    if (!drewSprite) {
      drawPlayerTroopSprite({
        ctx,
        unit,
        stride,
        attackProgress,
        time,
        hitFlash,
        visualState: visualSnap!.state,
        idleBreath: visualSnap!.idleBreath,
        runIntensity: visualSnap!.runIntensity,
        hitRecoil: visualSnap!.hitRecoil,
        deathCollapse: visualSnap!.deathCollapse,
        specialProgress: visualSnap!.specialProgress,
      });
    }
  }

  ctx.restore();

  // Rooted thorny vine wrap around unit legs with sprouting emerald leaves
  if (!isDying && unit.rootTimer > 0) {
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-unit.radius * 0.78, 2);
    ctx.quadraticCurveTo(0, -8, unit.radius * 0.78, 1);
    ctx.moveTo(-unit.radius * 0.62, -5);
    ctx.quadraticCurveTo(0, -15, unit.radius * 0.65, -4);
    ctx.stroke();

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-unit.radius * 0.72, 1.5);
    ctx.quadraticCurveTo(0, -7.5, unit.radius * 0.72, 0.5);
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(-unit.radius * 0.42, -7.5, 3.2, 1.6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(unit.radius * 0.4, -5.5, 3.2, 1.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Temporary undead spectral glow
  if (!isDying && unit.temporaryLifetime > 0) {
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, (unit.radius + 5) * ringScale, 4.8 * ringScale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Frost-rim rime crystals & cold wisps on enemies slowed by Frost Shot / chill (replaced by ice encasement when frozen)
  if (!isDying && unit.freezeTimer <= 0 && (unit.frostSlowTimer > 0 || unit.chillTimer > 0)) {
    const rimeW = Math.max(10, unit.radius * 0.85 * visualScale);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.85)';
    ctx.lineWidth = 0.9;
    for (const sx of [-0.75, -0.25, 0.3, 0.78]) {
      const rx = sx * rimeW;
      const rh = (sx === -0.25 || sx === 0.3 ? 8.5 : 6.5) * visualScale;
      ctx.beginPath();
      ctx.moveTo(rx - 2.3, unit.yOffset + 2);
      ctx.lineTo(rx, unit.yOffset - rh);
      ctx.lineTo(rx + 2.3, unit.yOffset + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    const moteAlpha = (0.45 + 0.25 * Math.sin(time * 6 + unit.uid)).toFixed(2);
    ctx.fillStyle = `rgba(224, 242, 254, ${moteAlpha})`;
    for (let i = 0; i < 2; i++) {
      const mx = Math.sin(time * 3.1 + i * 3.1 + unit.uid) * rimeW * 0.7;
      const my = unit.yOffset - (12 + i * 11) * visualScale;
      ctx.beginPath();
      ctx.moveTo(mx, my - 2.4);
      ctx.lineTo(mx + 1.8, my);
      ctx.lineTo(mx, my + 2.4);
      ctx.lineTo(mx - 1.8, my);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Frozen crystalline ice encasement prism
  if (!isDying && unit.freezeTimer > 0) {
    const h = Math.max(42, unit.radius * 2.25) * visualScale;
    const w = Math.max(20, unit.radius * 1.48 * visualScale);
    // Ground ice shelf anchors
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.strokeStyle = 'rgba(3, 105, 161, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 2.5, w * 0.82, 5.4 * ringScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Faceted translucent glacial ice block encasing the enemy
    ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
    ctx.strokeStyle = 'rgba(3, 105, 161, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-w * 0.68, 2);
    ctx.lineTo(-w * 0.84, unit.yOffset - h * 0.52);
    ctx.lineTo(-w * 0.42, unit.yOffset - h * 0.92);
    ctx.lineTo(0.08 * w, unit.yOffset - h * 1.04);
    ctx.lineTo(w * 0.62, unit.yOffset - h * 0.86);
    ctx.lineTo(w * 0.82, unit.yOffset - h * 0.45);
    ctx.lineTo(w * 0.64, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner specular crystal edges & bright rim highlight
    ctx.strokeStyle = 'rgba(240, 249, 255, 0.88)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, unit.yOffset - h * 0.92);
    ctx.lineTo(-w * 0.14, unit.yOffset - h * 0.42);
    ctx.lineTo(-w * 0.34, 1.5);
    ctx.moveTo(0.08 * w, unit.yOffset - h * 1.04);
    ctx.lineTo(w * 0.22, unit.yOffset - h * 0.48);
    ctx.lineTo(w * 0.52, unit.yOffset - h * 0.18);
    ctx.stroke();
  }

  // Burning ground licks & rising embers when afflicted by Fire Sorcerer burn
  if (!isDying && unit.burnTimer > 0) {
    const flick = Math.sin(time * 18 + unit.uid) * 2.2;
    ctx.fillStyle = 'rgba(234, 88, 12, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-unit.radius * 0.45, unit.yOffset + 2);
    ctx.quadraticCurveTo(-unit.radius * 0.2, unit.yOffset - 10 - flick, 0, unit.yOffset - 14 + flick * 0.5);
    ctx.quadraticCurveTo(unit.radius * 0.22, unit.yOffset - 9 + flick, unit.radius * 0.45, unit.yOffset + 2);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const phase = (time * 4.5 + i * 2.1 + unit.uid) % 1;
      const fx = Math.sin(phase * Math.PI * 2 + i) * unit.radius * 0.62;
      const fy = unit.yOffset - 10 - phase * 30 * visualScale;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.9)' : 'rgba(254, 240, 138, 0.95)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.3 * (1 - phase * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Weaken hex debuff marker
  if (!isDying && unit.weakenTimer > 0) {
    ctx.fillStyle = 'rgba(192, 132, 252, 0.85)';
    ctx.beginPath();
    ctx.arc(0, unit.yOffset - 48 * visualScale, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bleeding droplets when afflicted by Axe Paw bleed
  if (!isDying && unit.bleedTimer > 0) {
    for (let i = 0; i < 3; i++) {
      const phase = (time * 3.2 + i * 0.33 + unit.uid * 0.17) % 1;
      const bx = Math.sin(i * 2.1 + unit.uid) * unit.radius * 0.48;
      const by = unit.yOffset - 26 * visualScale + phase * 22 * visualScale;
      ctx.fillStyle = `rgba(220, 38, 38, ${(0.88 - phase * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Orbiting stun stars when stunned by Hammer Warrior ground slam
  if (!isDying && unit.stunTimer > 0) {
    const stunY = unit.yOffset - 43 * visualScale;
    for (let i = 0; i < 3; i++) {
      const ang = time * 6.5 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 10 * ringScale;
      const sy = stunY + Math.sin(ang) * 3.2;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Health & shield bar above living units (scaled above enlarged sprites cleanly)
  if (!isDying) {
    const hpRatio = Math.max(0, unit.hp / unit.maxHp);
    const baseBarW = unit.isBoss
      ? 68
      : unit.isStructure
        ? 44
        : unit.isNest
          ? 38
          : isPlayer && unit.defId === 'golem'
            ? 44
            : unit.radius >= 20
              ? 38
              : unit.radius >= 16
                ? 32
                : 26;
    const barW = Math.round(baseBarW * (1 + (visualScale - 1) * 0.55));
    const barH = unit.isBoss ? 6.5 : 4.5;
    const rawBarY = unit.isBoss
      ? unit.bossId === 'boss_black_gate_sovereign' ||
        unit.bossId === 'boss_abyssal_tyrant' ||
        unit.bossId === 'boss_oathbreaker' ||
        unit.bossId === 'boss_hollow_reaper'
        ? -112
        : unit.bossId === 'boss_ashen_hound'
          ? -72
          : -102
      : unit.isNest
        ? -44
        : unit.isStructure
          ? -72
          : isPlayer && unit.defId === 'golem'
            ? -68
            : isPlayer && unit.defId === 'stone_golem'
              ? -78
              : unit.radius >= 20
              ? isPlayer
                ? -62
                : -56
              : unit.radius >= 16
                ? isPlayer
                  ? -54
                  : -48
                : isPlayer
                  ? -48
                  : -42;
    const barY = Math.round(rawBarY * visualScale) - 2 + unit.yOffset;

    if (!unit.isBoss) {
      ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
      ctx.fillRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      ctx.fillStyle = isPlayer
        ? hpRatio > 0.35
          ? '#38bdf8'
          : '#f59e0b'
        : '#ef4444';
      ctx.fillRect(-barW / 2, barY, barW * hpRatio, barH);

      if (unit.shieldHp > 0 && unit.maxShieldHp > 0) {
        const shieldRatio = Math.max(0, Math.min(1, unit.shieldHp / unit.maxShieldHp));
        ctx.fillStyle = unit.shieldVisualKind === 'golden' ? '#fbbf24' : '#2dd4bf';
        ctx.fillRect(-barW / 2, barY - 4, barW * shieldRatio, 2.5);
      }
    }

    // Brood Larva maturation progress bar
    if (unit.larvaMatureTimer > 0 && unit.larvaMatureMax && unit.larvaMatureMax > 0) {
      const matRatio = Math.max(0, Math.min(1, 1 - unit.larvaMatureTimer / unit.larvaMatureMax));
      ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
      ctx.fillRect(-barW / 2, barY + barH + 2, barW, 2.6);
      ctx.fillStyle = matRatio > 0.7 ? '#f59e0b' : '#bef264';
      ctx.fillRect(-barW / 2, barY + barH + 2, barW * matRatio, 2.6);
    }

    // Temporary undead decay bar
    if (unit.temporaryLifetime > 0) {
      const lifeRatio = Math.max(0, Math.min(1, unit.temporaryLifetime / 12));
      ctx.fillStyle = 'rgba(10, 14, 22, 0.8)';
      ctx.fillRect(-barW / 2, barY + barH + 2, barW, 2.2);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(-barW / 2, barY + barH + 2, barW * lifeRatio, 2.2);
    }

    // Oathbreaker Execution Mark indicator above marked target
    if (unit.executionMarkTimer > 0) {
      const markY = barY - 14;
      const pulse = 1 + Math.sin(time * 12) * 0.16;
      ctx.save();
      ctx.translate(0, markY);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fighter Specialist attack-charge pips (strictly ONLY units with specialAttackChargeMax > 0)
    if (isPlayer && unit.specialAttackChargeMax > 0) {
      const totalPips = unit.specialAttackChargeMax;
      const gap = 4.6;
      const startX = -((totalPips - 1) * gap) / 2;
      const chargeY = barY - 5.5;
      const readyColor =
        unit.defId === 'berserker' ? '#ef4444' : unit.defId === 'blade_dancer' ? '#38bdf8' : '#fb7185';
      for (let i = 0; i < totalPips; i++) {
        const filled = i < unit.specialAttackChargeCount || unit.bloodrageTimer > 0;
        ctx.fillStyle = filled ? readyColor : 'rgba(15, 23, 42, 0.78)';
        ctx.strokeStyle = filled ? '#fef3c7' : 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(startX + i * gap, chargeY, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: ProjectileEntity, groundY: number) {
  const px = proj.x;
  const py = groundY + proj.y;

  const t = Math.min(0.99, proj.progress);
  const dt = 0.02;
  const t2 = Math.min(1, t + dt);
  const x1 = proj.startX + (proj.targetX - proj.startX) * t;
  const x2 = proj.startX + (proj.targetX - proj.startX) * t2;
  const y1 = proj.startY + (proj.targetY - proj.startY) * t - 4 * proj.arcHeight * t * (1 - t);
  const y2 = proj.startY + (proj.targetY - proj.startY) * t2 - 4 * proj.arcHeight * t2 * (1 - t2);
  const angle = Math.atan2(y2 - y1, x2 - x1);

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(1.12, 1.12);

  if (proj.kind === 'fire_siege_bolt') {
    // Blazing comet trail behind flaming siege payload
    ctx.save();
    ctx.rotate(angle);
    const trailG = ctx.createLinearGradient(-46, 0, 0, 0);
    trailG.addColorStop(0, 'rgba(239, 68, 68, 0)');
    trailG.addColorStop(0.45, 'rgba(249, 115, 22, 0.65)');
    trailG.addColorStop(1, 'rgba(254, 240, 138, 0.95)');
    ctx.strokeStyle = trailG;
    ctx.lineWidth = 9.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();
    ctx.restore();

    // Glowing fiery boulder core
    ctx.fillStyle = 'rgba(249, 115, 22, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(proj.progress * 8);
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-1, -1, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'siege_boulder' || proj.kind === 'enemy_mortar') {
    const isPlayer = proj.kind === 'siege_boulder';
    // Trailing smoke & ember wake behind boulder
    ctx.save();
    ctx.rotate(angle);
    const trailG = ctx.createLinearGradient(-32, 0, -4, 0);
    trailG.addColorStop(0, 'rgba(120, 113, 108, 0)');
    trailG.addColorStop(0.5, isPlayer ? 'rgba(251, 146, 60, 0.35)' : 'rgba(239, 68, 68, 0.42)');
    trailG.addColorStop(1, isPlayer ? 'rgba(254, 215, 170, 0.65)' : 'rgba(252, 165, 165, 0.72)');
    ctx.strokeStyle = trailG;
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(-4, 0);
    ctx.stroke();
    ctx.restore();

    ctx.rotate(proj.progress * 7);
    ctx.fillStyle = isPlayer ? '#57534e' : '#292524';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -3);
    ctx.lineTo(-2, -7.5);
    ctx.lineTo(6, -5);
    ctx.lineTo(7.5, 2);
    ctx.lineTo(2, 7.5);
    ctx.lineTo(-5.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle ember rim
    ctx.strokeStyle = isPlayer ? 'rgba(251, 191, 36, 0.85)' : 'rgba(249, 115, 22, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (proj.kind === 'enemy_venom') {
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = '#ecfccb';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'enemy_soulbolt') {
    ctx.rotate(angle);
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'enemy_lightning') {
    ctx.rotate(angle);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-4, 3);
    ctx.lineTo(4, -3);
    ctx.lineTo(12, 0);
    ctx.stroke();
  } else if (proj.kind === 'enemy_bone') {
    ctx.rotate(proj.progress * 12);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(-7, 0, 2.2, 0, Math.PI * 2);
    ctx.arc(7, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'enemy_thorn') {
    ctx.rotate(angle);
    ctx.fillStyle = '#15803d';
    ctx.strokeStyle = '#bef264';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-5, -3.5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-5, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'enemy_darkbolt') {
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-4, 0, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'frost_bolt') {
    ctx.rotate(angle);
    // Shimmering glacial trail + frost diamond flecks
    const fTrail = ctx.createLinearGradient(-30, 0, -2, 0);
    fTrail.addColorStop(0, 'rgba(56, 189, 248, 0)');
    fTrail.addColorStop(0.55, 'rgba(125, 211, 252, 0.48)');
    fTrail.addColorStop(1, 'rgba(240, 249, 255, 0.92)');
    ctx.strokeStyle = fTrail;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-14, -4.5);
    ctx.lineTo(-11.5, -2.5);
    ctx.lineTo(-14, -0.5);
    ctx.lineTo(-16.5, -2.5);
    ctx.closePath();
    ctx.fill();

    // Faceted blue-white ice shard
    ctx.fillStyle = 'rgba(125, 211, 252, 0.32)';
    ctx.beginPath();
    ctx.ellipse(2, 0, 10, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-4.5, -4.2);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-4.5, 4.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(8.5, 0);
    ctx.lineTo(-1.5, -1.6);
    ctx.lineTo(-1.5, 1.6);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'fireball') {
    ctx.rotate(angle);
    // Blazing tapered flame wake & warm orange lighting aura (scaled for 90u crit AoE)
    const fireTrail = ctx.createLinearGradient(-42, 0, 3, 0);
    fireTrail.addColorStop(0, 'rgba(220, 38, 38, 0)');
    fireTrail.addColorStop(0.45, 'rgba(234, 88, 12, 0.6)');
    fireTrail.addColorStop(1, 'rgba(253, 224, 71, 0.96)');
    ctx.strokeStyle = fireTrail;
    ctx.lineWidth = 9.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();

    // Outer warm flame glow
    ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
    ctx.beginPath();
    ctx.arc(0, 0, 13.0, 0, Math.PI * 2);
    ctx.fill();

    // Ember sparks behind fireball
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-18, -5.0 + Math.sin(proj.progress * 18) * 1.8, 1.6, 0, Math.PI * 2);
    ctx.arc(-27, 4.2 - Math.cos(proj.progress * 16) * 1.8, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Fiery teardrop body & white-hot core
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(10.5, 0);
    ctx.quadraticCurveTo(2.4, -8.8, -9.0, -5.2);
    ctx.quadraticCurveTo(-4.8, 0, -9.0, 5.2);
    ctx.quadraticCurveTo(2.4, 8.8, 10.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(1.6, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'lightning_bolt') {
    ctx.rotate(angle);
    // High-voltage electric-blue outer glow + branching white plasma core
    const jitter = Math.sin(proj.progress * 42 + proj.id) * 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 7.0;
    ctx.beginPath();
    ctx.moveTo(-18, -1.5);
    ctx.lineTo(-8, 3.2 + jitter);
    ctx.lineTo(1, -3.5 - jitter * 0.6);
    ctx.lineTo(12.5, 0);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Small crackling branch off-fork
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, 1.5);
    ctx.lineTo(-1, 6.2);
    ctx.lineTo(3, 5.2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'druid_thorn') {
    ctx.rotate(angle);
    // Organic emerald vine trail & fluttering leaf fleck
    const nTrail = ctx.createLinearGradient(-26, 0, -2, 0);
    nTrail.addColorStop(0, 'rgba(21, 128, 61, 0)');
    nTrail.addColorStop(0.5, 'rgba(34, 197, 94, 0.45)');
    nTrail.addColorStop(1, 'rgba(187, 247, 208, 0.85)');
    ctx.strokeStyle = nTrail;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(-12, -3.8, 2.8, 1.3, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-5, -4.0);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-5, 4.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'shadow_bolt') {
    ctx.rotate(angle);
    // Swirling obsidian-purple + spectral teal necrotic wake
    const sTrail = ctx.createLinearGradient(-28, 0, -2, 0);
    sTrail.addColorStop(0, 'rgba(126, 34, 206, 0)');
    sTrail.addColorStop(0.55, 'rgba(126, 34, 206, 0.48)');
    sTrail.addColorStop(1, 'rgba(45, 212, 191, 0.85)');
    ctx.strokeStyle = sTrail;
    ctx.lineWidth = 5.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    ctx.fillStyle = 'rgba(126, 34, 206, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.5, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#99f6e4';
    ctx.beginPath();
    ctx.arc(2, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'arcane_orb' || proj.kind === 'enemy_hex') {
    const isPlayer = proj.kind === 'arcane_orb';
    // Radiant halo + orbiting rune dot
    ctx.fillStyle = isPlayer ? 'rgba(251, 191, 36, 0.28)' : 'rgba(168, 85, 247, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isPlayer ? '#fbbf24' : '#9333ea';
    ctx.strokeStyle = isPlayer ? '#fef9c3' : '#f3e8ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 4.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(Math.cos(proj.progress * 14) * 6.5, Math.sin(proj.progress * 14) * 6.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'piercing_arrow') {
    ctx.rotate(angle);
    // Trailing sky-steel wind streak behind piercing war arrow
    const trailGrad = ctx.createLinearGradient(-34, 0, -4, 0);
    trailGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    trailGrad.addColorStop(1, 'rgba(186, 230, 253, 0.78)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(-4, 0);
    ctx.stroke();

    // Long ash war-arrow shaft
    const len = 19;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();

    // Heavy elongated steel bodkin armor-piercing head
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(3, -3.1);
    ctx.lineTo(5, 0);
    ctx.lineTo(3, 3.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp teal-gold war fletching
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-len + 2, 0);
    ctx.lineTo(-len - 4, -3.4);
    ctx.moveTo(-len + 2, 0);
    ctx.lineTo(-len - 4, 3.4);
    ctx.stroke();
  } else if (proj.kind === 'frost_arrow') {
    ctx.rotate(angle);
    if (proj.isAbsoluteZero) {
      // Empowered Absolute Zero glacial ice lance projectile
      const zeroTrail = ctx.createLinearGradient(-38, 0, -3, 0);
      zeroTrail.addColorStop(0, 'rgba(56, 189, 248, 0)');
      zeroTrail.addColorStop(0.55, 'rgba(125, 211, 252, 0.48)');
      zeroTrail.addColorStop(1, 'rgba(240, 249, 255, 0.9)');
      ctx.strokeStyle = zeroTrail;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.lineTo(-3, 0);
      ctx.stroke();

      // Trailing crystalline ice flecks
      ctx.fillStyle = '#e0f2fe';
      for (const [fx, fy, fr] of [
        [-24, -3.5, 1.8],
        [-16, 3.4, 1.6],
        [-30, 1.4, 1.3],
      ]) {
        ctx.beginPath();
        ctx.moveTo(fx + fr * 1.3, fy);
        ctx.lineTo(fx, fy - fr);
        ctx.lineTo(fx - fr * 1.3, fy);
        ctx.lineTo(fx, fy + fr);
        ctx.closePath();
        ctx.fill();
      }

      // Frosted lance shaft
      const len = 18;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();

      // Large faceted glacial ice spearhead
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(13.5, 0);
      ctx.lineTo(2.0, -4.4);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(2.0, 4.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.moveTo(11.5, 0);
      ctx.lineTo(4.5, -1.8);
      ctx.lineTo(4.5, 1.8);
      ctx.closePath();
      ctx.fill();

      // Glacial tail fins
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-len + 1, 0);
      ctx.lineTo(-len - 4.5, -3.8);
      ctx.moveTo(-len + 1, 0);
      ctx.lineTo(-len - 4.5, 3.8);
      ctx.stroke();
    } else {
      // Subtle translucent cold wake behind basic frost arrow
      const frostTrail = ctx.createLinearGradient(-26, 0, -4, 0);
      frostTrail.addColorStop(0, 'rgba(186, 230, 253, 0)');
      frostTrail.addColorStop(1, 'rgba(186, 230, 253, 0.55)');
      ctx.strokeStyle = frostTrail;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-4, 0);
      ctx.stroke();

      // Silver-frosted arrow shaft
      const len = 15;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();

      // Crystalline ice broadhead
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(9.5, 0);
      ctx.lineTo(1.5, -2.9);
      ctx.lineTo(3.2, 0);
      ctx.lineTo(1.5, 2.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pale ice-blue fletching
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-len + 1, 0);
      ctx.lineTo(-len - 3.5, -2.8);
      ctx.moveTo(-len + 1, 0);
      ctx.lineTo(-len - 3.5, 2.8);
      ctx.stroke();
    }
  } else if (proj.kind === 'crossbow_bolt') {
    ctx.rotate(angle);
    if (proj.isRapidVolleyBolt) {
      const rapidTrail = ctx.createLinearGradient(-34, 0, -2, 0);
      rapidTrail.addColorStop(0, 'rgba(249, 115, 22, 0)');
      rapidTrail.addColorStop(0.55, 'rgba(250, 204, 21, 0.55)');
      rapidTrail.addColorStop(1, 'rgba(254, 249, 195, 0.94)');
      ctx.strokeStyle = rapidTrail;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-2, 0);
      ctx.stroke();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.34)';
      ctx.beginPath();
      ctx.arc(3.5, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Short, thick dark-oak crossbow quarrel shaft
    ctx.strokeStyle = proj.isRapidVolleyBolt ? '#92400e' : '#5c3a1e';
    ctx.lineWidth = proj.isRapidVolleyBolt ? 2.8 : 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(3.5, 0);
    ctx.stroke();

    // Heavy iron pyramid quarrel bolt head
    ctx.fillStyle = proj.isRapidVolleyBolt ? '#fef08a' : '#e2e8f0';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(proj.isRapidVolleyBolt ? 10.0 : 8.5, 0);
    ctx.lineTo(1.5, -3.2);
    ctx.lineTo(1.5, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Steel/parchment vane fins
    ctx.strokeStyle = proj.isRapidVolleyBolt ? '#fde047' : '#94a3b8';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-9.5, 0);
    ctx.lineTo(-13, -2.6);
    ctx.moveTo(-9.5, 0);
    ctx.lineTo(-13, 2.6);
    ctx.stroke();
  } else if (proj.kind === 'albion_energy_bomb') {
    ctx.rotate(angle);
    const pulse = 1 + Math.sin(proj.progress * 38 + proj.id) * 0.1;

    // Blazing cyan-amber energy exhaust wake
    const outerWake = ctx.createLinearGradient(-56, 0, -4, 0);
    outerWake.addColorStop(0, 'rgba(56, 189, 248, 0)');
    outerWake.addColorStop(0.5, 'rgba(249, 115, 22, 0.5)');
    outerWake.addColorStop(1, 'rgba(253, 224, 71, 0.92)');
    ctx.strokeStyle = outerWake;
    ctx.lineWidth = 12.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-56, 0);
    ctx.lineTo(-4, 0);
    ctx.stroke();

    // Outer plasma halo
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 15.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rear iron stabilizer fins
    ctx.fillStyle = '#0369a1';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-7, -5.5);
    ctx.lineTo(-16, -9.8);
    ctx.lineTo(-12, -2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, 5.5);
    ctx.lineTo(-16, 9.8);
    ctx.lineTo(-12, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy spherical brass-and-plasma energy bomb core
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crossed steel containment band
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-8.2, -3.5);
    ctx.lineTo(8.2, -3.5);
    ctx.moveTo(-8.2, 3.5);
    ctx.lineTo(8.2, 3.5);
    ctx.stroke();

    // Incandescent cyan-white volatile core ring
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11.4 * pulse, 5.0 * pulse, proj.progress * 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(1.5, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'albion_pierce_bolt') {
    ctx.rotate(angle);
    // Enormous rocket-shaped siege energy bolt
    const outerTrail = ctx.createLinearGradient(-64, 0, -8, 0);
    outerTrail.addColorStop(0, 'rgba(250, 204, 21, 0)');
    outerTrail.addColorStop(0.55, 'rgba(249, 115, 22, 0.48)');
    outerTrail.addColorStop(1, 'rgba(253, 224, 71, 0.92)');
    ctx.strokeStyle = outerTrail;
    ctx.lineWidth = 9.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(-8, 0);
    ctx.stroke();

    const coreTrail = ctx.createLinearGradient(-44, 0, -4, 0);
    coreTrail.addColorStop(0, 'rgba(56, 189, 248, 0)');
    coreTrail.addColorStop(1, 'rgba(224, 242, 254, 0.96)');
    ctx.strokeStyle = coreTrail;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.lineTo(-4, 0);
    ctx.stroke();

    // Glowing thruster plume cone at rocket tail
    ctx.fillStyle = 'rgba(251, 146, 60, 0.78)';
    ctx.beginPath();
    ctx.moveTo(-14, -4.4);
    ctx.lineTo(-27, 0);
    ctx.lineTo(-14, 4.4);
    ctx.closePath();
    ctx.fill();

    // Rocket stabilizer fins
    ctx.fillStyle = '#0284c7';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-10, -2.5);
    ctx.lineTo(-18, -7.2);
    ctx.lineTo(-15, -1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, 2.5);
    ctx.lineTo(-18, 7.2);
    ctx.lineTo(-15, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy rocket fuselage
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-14, -3.6);
    ctx.lineTo(7, -4.2);
    ctx.lineTo(7, 4.2);
    ctx.lineTo(-14, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Energy collar band
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-3, -4.1, 4.5, 8.2);

    // Enormous glowing energy rocket nosecone
    ctx.fillStyle = 'rgba(253, 224, 71, 0.36)';
    ctx.beginPath();
    ctx.ellipse(11, 0, 12.5, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(21.5, 0);
    ctx.lineTo(6.5, -5.8);
    ctx.lineTo(8.5, 0);
    ctx.lineTo(6.5, 5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White-hot energy tip core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(9, -2.2);
    ctx.lineTo(9, 2.2);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'whispering_arrow') {
    ctx.rotate(angle);
    const windTrail = ctx.createLinearGradient(-24, 0, -2, 0);
    windTrail.addColorStop(0, 'rgba(52, 211, 153, 0)');
    windTrail.addColorStop(1, 'rgba(110, 231, 183, 0.56)');
    ctx.strokeStyle = windTrail;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    const len = 15;
    ctx.strokeStyle = '#d6d3c4';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(4.5, 0);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(9.5, 0);
    ctx.lineTo(2.0, -2.7);
    ctx.lineTo(3.4, 0);
    ctx.lineTo(2.0, 2.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(-len - 4, -2.8);
    ctx.moveTo(-len, 0);
    ctx.lineTo(-len - 4, 2.8);
    ctx.stroke();
  } else if (proj.kind === 'whispering_super_arrow') {
    ctx.rotate(angle);
    // Radiant emerald-gold energy tail
    const superTrail = ctx.createLinearGradient(-46, 0, -2, 0);
    superTrail.addColorStop(0, 'rgba(16, 185, 129, 0)');
    superTrail.addColorStop(0.55, 'rgba(52, 211, 153, 0.58)');
    superTrail.addColorStop(1, 'rgba(253, 224, 71, 0.92)');
    ctx.strokeStyle = superTrail;
    ctx.lineWidth = 6.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    // Heavy glowing arrow shaft
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();

    // Luminous emerald-gold energy ball enveloping the arrowhead
    ctx.fillStyle = 'rgba(52, 211, 153, 0.36)';
    ctx.beginPath();
    ctx.arc(6.5, 0, 8.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(6.5, 0, 6.2, 0, Math.PI * 2);
    ctx.stroke();

    // Broad glowing super arrowhead
    ctx.fillStyle = '#a7f3d0';
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(15.5, 0);
    ctx.lineTo(3.5, -4.4);
    ctx.lineTo(5.5, 0);
    ctx.lineTo(3.5, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White-gold orb core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(7.5, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Glowing emerald fletching
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-22, -4.6);
    ctx.moveTo(-16, 0);
    ctx.lineTo(-22, 4.6);
    ctx.stroke();
  } else if (proj.kind === 'holy_bolt') {
    ctx.rotate(angle);
    const haloGrad = ctx.createLinearGradient(-26, 0, 8, 0);
    haloGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
    haloGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.5)');
    haloGrad.addColorStop(1, 'rgba(254, 249, 195, 0.94)');
    ctx.strokeStyle = haloGrad;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();

    ctx.fillStyle = 'rgba(253, 224, 71, 0.34)';
    ctx.beginPath();
    ctx.arc(2, 0, 7.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp divine cross-sparkle core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2, -3.2);
    ctx.lineTo(2, 3.2);
    ctx.moveTo(-1.2, 0);
    ctx.lineTo(5.2, 0);
    ctx.stroke();
  } else {
    ctx.rotate(angle);
    const isFortress = proj.kind === 'fortress_bolt';
    const isTurretArrow = Boolean(proj.isTurretArrow);
    const isHeavy = isTurretArrow && Boolean(proj.isHeavyTurretArrow);
    const isFlame = isTurretArrow && proj.turretElement === 'flame';
    const isFrost = isTurretArrow && proj.turretElement === 'frost';
    const isCrit = isTurretArrow && Boolean(proj.isCritHit);
    const isBarrage = isTurretArrow && Boolean(proj.isTurretBarrage);
    const isOvercharged = isTurretArrow && Boolean(proj.isOverchargedArrow);
    const len = isFortress ? 18 : isHeavy ? 18 : isBarrage ? 16 : 14;
    const flicker = Math.sin(proj.id * 1.7 + proj.progress * 26);

    // Distinct elemental / critical / overcharged / heavy trails (turret arrows only)
    if (isOvercharged) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = isHeavy ? 6.2 : 4.8;
      ctx.beginPath();
      ctx.moveTo(-len - 12, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();
    }

    if (isFlame) {
      // Layered flickering flame tongue & drifting embers
      ctx.fillStyle = 'rgba(234, 88, 12, 0.85)';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.quadraticCurveTo(0, -4.6 - flicker * 1.1, -len - 6, -1.2 + flicker * 0.8);
      ctx.lineTo(-len - 13, 0);
      ctx.lineTo(-len - 6, 1.4 - flicker * 0.8);
      ctx.quadraticCurveTo(0, 4.6 + flicker * 1.1, 8, 0);
      ctx.fill();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.beginPath();
      ctx.moveTo(6.5, 0);
      ctx.quadraticCurveTo(0, -2.5, -len - 2, flicker * 0.6);
      ctx.quadraticCurveTo(0, 2.5, 6.5, 0);
      ctx.fill();

      // Trailing ember flecks
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(-len - 9, -2.6 + flicker * 1.4, 1.3, 0, Math.PI * 2);
      ctx.arc(-len - 14, 2.1 - flicker * 1.1, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-len - 5, 2.9 * Math.sign(flicker || 1), 0.95, 0, Math.PI * 2);
      ctx.fill();
    } else if (isFrost) {
      // Crystalline frost vapor wake & drifting ice shards
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = isHeavy ? 4.8 : 3.6;
      ctx.beginPath();
      ctx.moveTo(-len - 11, 0);
      ctx.lineTo(3, 0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-len - 8, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();

      // Tiny trailing frost diamonds
      ctx.fillStyle = '#bae6fd';
      for (const [fx, fy, fs] of [
        [-len - 7, -3.2 + flicker * 0.6, 1.5],
        [-len - 12, 2.5 - flicker * 0.5, 1.3],
        [-4, 3.8, 1.1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(fx, fy - fs);
        ctx.lineTo(fx + fs, fy);
        ctx.lineTo(fx, fy + fs);
        ctx.lineTo(fx - fs, fy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (isCrit) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-len - 10, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
    } else if (isHeavy) {
      // Crisp air-wake lines communicating heavier projectile momentum
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-len - 6, -3.5);
      ctx.lineTo(-2, -3.5);
      ctx.moveTo(-len - 6, 3.5);
      ctx.lineTo(-2, 3.5);
      ctx.stroke();
    } else if (isBarrage) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-len - 8, 0);
      ctx.lineTo(1, 0);
      ctx.stroke();
    }

    // Arrow shaft (distinct heavy iron war-arrow vs charred flame vs frosted vs standard ash)
    ctx.strokeStyle = isFortress
      ? '#d97706'
      : isFlame
        ? '#451a03'
        : isFrost
          ? '#0284c7'
          : isHeavy
            ? '#1e293b'
            : '#b45309';
    ctx.lineWidth = isFortress ? 2.6 : isHeavy ? 3.3 : 1.9;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(isHeavy ? 3 : 4, 0);
    ctx.stroke();

    if (isHeavy) {
      // Steel sheen ridge along the heavy war-arrow shaft
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-len + 2, -0.7);
      ctx.lineTo(2, -0.7);
      ctx.stroke();
      // Forged collar band behind broadhead
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 0.7;
      ctx.fillRect(0.2, -2.8, 2.4, 5.6);
      ctx.strokeRect(0.2, -2.8, 2.4, 5.6);
    }

    // Arrowhead
    if (isFrost) {
      // Faceted ice crystal arrowhead
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(isHeavy ? 11.5 : 9.5, 0);
      ctx.lineTo(4, -3.4);
      ctx.lineTo(0.8, 0);
      ctx.lineTo(4, 3.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(isHeavy ? 11.5 : 9.5, 0);
      ctx.lineTo(4, 0);
      ctx.lineTo(4, 3.4);
      ctx.closePath();
      ctx.fill();
    } else if (isHeavy) {
      // Oversized barbed heavy broadhead
      ctx.fillStyle = isFlame ? '#fb923c' : isCrit ? '#fde047' : '#e2e8f0';
      ctx.strokeStyle = isFlame ? '#7c2d12' : isCrit ? '#92400e' : INK_DARK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(11.5, 0);
      ctx.lineTo(2.2, -4.8);
      ctx.lineTo(3.8, -1.6);
      ctx.lineTo(2.2, 0);
      ctx.lineTo(3.8, 1.6);
      ctx.lineTo(2.2, 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = isFlame
        ? '#fef08a'
        : isCrit
          ? '#fde047'
          : '#f1f5f9';
      ctx.strokeStyle = isFlame ? '#9a3412' : isCrit ? '#92400e' : INK_DARK;
      ctx.lineWidth = isCrit ? 1.0 : 0.8;
      ctx.beginPath();
      ctx.moveTo(isCrit ? 9.5 : 8, 0);
      ctx.lineTo(1.5, isCrit ? -3.4 : -2.8);
      ctx.lineTo(1.5, isCrit ? 3.4 : 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing ember crown on flame arrow tip
    if (isFlame) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(isHeavy ? 6.5 : 5, 0, isHeavy ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(isHeavy ? 6.5 : 5, 0, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Feather fletching
    ctx.strokeStyle = isFlame
      ? '#f97316'
      : isFrost
        ? '#7dd3fc'
        : isCrit
          ? '#fbbf24'
          : isBarrage
            ? '#fde047'
            : proj.faction === 'player'
              ? '#60a5fa'
              : '#f87171';
    ctx.lineWidth = isHeavy ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(-len - 4.5, isHeavy ? -3.9 : -3);
    ctx.moveTo(-len, 0);
    ctx.lineTo(-len - 4.5, isHeavy ? 3.9 : 3);
    if (isHeavy) {
      ctx.moveTo(-len + 3, 0);
      ctx.lineTo(-len - 1, -3.4);
      ctx.moveTo(-len + 3, 0);
      ctx.lineTo(-len - 1, 3.4);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawVisualEffects(ctx: CanvasRenderingContext2D, state: GameState, groundY: number) {
  const fxCount = state.effects.length;
  const isCrowded = fxCount > 68;
  const isDense = fxCount > 112;
  const densityAlpha = isDense ? 0.78 : isCrowded ? 0.88 : 1;

  for (let idx = 0; idx < fxCount; idx++) {
    const fx = state.effects[idx];
    const t = Math.min(1, fx.age / Math.max(0.01, fx.duration));
    const alpha = Math.max(0, (1 - t) * densityAlpha);
    const fy = groundY + fx.y;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (fx.kind === 'telegraph_zone') {
      const ry = Math.min(40, Math.max(18, fx.radius * 0.42));
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius * t, ry * t, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'lane_telegraph') {
      const endX = fx.targetX ?? fx.x - 180;
      const minX = Math.min(fx.x, endX);
      const spanW = Math.max(20, Math.abs(fx.x - endX));
      const bandH = Math.max(24, fx.radius * 1.1);

      ctx.globalAlpha = 0.16;
      ctx.fillStyle = fx.color;
      ctx.fillRect(minX, fy - bandH * 0.5, spanW, bandH);

      ctx.globalAlpha = 0.34;
      ctx.fillRect(fx.x - spanW * t, fy - bandH * 0.46, spanW * t, bandH * 0.92);

      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(minX, fy - bandH * 0.5, spanW, bandH);
    } else if (fx.kind === 'tempest_beam') {
      const endX = fx.targetX ?? fx.x - 240;
      ctx.strokeStyle = fx.color;
      ctx.globalAlpha = alpha * 0.42;
      ctx.lineWidth = 24 * (1 - t * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.lineTo(endX, fy);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.lineTo(endX, fy);
      ctx.stroke();

      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const segs = 6;
      ctx.moveTo(fx.x, fy);
      for (let i = 1; i <= segs; i++) {
        const px = fx.x + ((endX - fx.x) * i) / segs;
        const py = fy + (i % 2 === 0 ? -9 : 9) * (1 - t * 0.5);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (fx.kind === 'reaper_sweep') {
      const endX = fx.targetX ?? fx.x - 200;
      const span = Math.abs(fx.x - endX);
      const ry = Math.max(22, Math.min(36, fx.radius * 0.56));
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = alpha * 0.25;
      ctx.beginPath();
      ctx.ellipse((fx.x + endX) * 0.5, fy, span * 0.55, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(fx.x, fy - 24);
      ctx.quadraticCurveTo((fx.x + endX) * 0.5, fy + 36, endX, fy - 18);
      ctx.stroke();

      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx.x, fy - 18);
      ctx.quadraticCurveTo((fx.x + endX) * 0.5, fy + 40, endX, fy - 12);
      ctx.stroke();
    } else if (fx.kind === 'root_eruption') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const areaR = fx.radius * (0.28 + 0.72 * easeOut);

      // Ground root zone matching the full gameplay AoE radius
      ctx.save();
      ctx.fillStyle = 'rgba(21, 128, 61, 0.28)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, areaR, areaR * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.6 * (1 - t * 0.4);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, areaR, areaR * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner nature energy ring
      ctx.strokeStyle = 'rgba(187, 247, 208, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, areaR * 0.62, areaR * 0.17, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Creeping dark-bark surface root tendrils reaching the full perimeter
      ctx.lineCap = 'round';
      for (let side = -1; side <= 1; side += 2) {
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(fx.x, fy + 2);
        ctx.quadraticCurveTo(fx.x + side * areaR * 0.5, fy + 9, fx.x + side * areaR * 0.96, fy + 2);
        ctx.stroke();

        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(fx.x, fy + 1.5);
        ctx.quadraticCurveTo(fx.x + side * areaR * 0.5, fy + 7.5, fx.x + side * areaR * 0.92, fy + 1.5);
        ctx.stroke();
      }

      // Thorny root spikes distributed across the wide eruption zone
      const spikeStep = isDense ? 2 : 1;
      for (let i = -4; i <= 4; i += spikeStep) {
        const rx = fx.x + i * (areaR * 0.22);
        const h = (22 + (4 - Math.abs(i)) * 4.8) * Math.min(1, t * 2.4);
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.moveTo(rx, fy + 2);
        ctx.quadraticCurveTo(rx + i * 2.2, fy - h * 0.55, rx - i * 1.4, fy - h);
        ctx.stroke();

        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(rx + 0.6, fy + 1);
        ctx.quadraticCurveTo(rx + i * 2.0, fy - h * 0.55, rx - i * 1.2, fy - h);
        ctx.stroke();
      }

      // Fluttering emerald leaf particles rising out of the roots
      if (!isDense) {
        const leafCount = isCrowded ? 3 : 6;
        ctx.fillStyle = '#86efac';
        for (let i = 0; i < leafCount; i++) {
          const ang = (i / leafCount) * Math.PI * 2 + t * 2.1 + fx.id * 0.3;
          const lx = fx.x + Math.cos(ang) * areaR * (0.4 + t * 0.48);
          const ly = fy - 4 - t * (16 + (i % 3) * 8);
          ctx.beginPath();
          ctx.ellipse(lx, ly, 3.2, 1.5, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (fx.kind === 'execution_strike') {
      const strikeDir = (fx.targetX ?? 1) >= 0 ? 1 : -1;
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.48 + 0.56 * easeOut);

      ctx.save();
      ctx.translate(fx.x, fy);
      if (strikeDir < 0) ctx.scale(-1, 1);

      // Scorched crimson ground fissure ring
      ctx.globalAlpha = alpha * 0.34;
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.ellipse(6, 4, r * 0.92, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brutal overhead crimson-obsidian guillotine crescent slash
      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 11.5 * (1 - t * 0.55);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-8, -28, r * 0.86, -1.35, 0.72);
      ctx.stroke();

      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 6.2 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(-8, -28, r * 0.86, -1.35, 0.72);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.0 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.arc(-8, -28, r * 0.86, -1.25, 0.65);
      ctx.stroke();

      // Ground shockwave crack rim
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3.0 * (1 - t * 0.55);
      ctx.beginPath();
      ctx.ellipse(6, 4, r, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (fx.kind === 'gravity_vortex') {
      const pullRadius = fx.radius * (1 - t * 0.65);
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, pullRadius, pullRadius * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const ang = t * 8 + (i * Math.PI) / 2;
        const px = fx.x + Math.cos(ang) * pullRadius * 0.85;
        const py = fy + Math.sin(ang) * pullRadius * 0.18;
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'gravity_burst') {
      const r = fx.radius * (0.35 + 0.7 * t);
      ctx.fillStyle = '#581c87';
      ctx.globalAlpha = alpha * 0.28;
      ctx.beginPath();
      ctx.arc(fx.x, fy - 12, r * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'black_gate_portal') {
      const portalH = 98 * Math.min(1, t * 4);
      const portalW = 54 * Math.min(1, t * 4);
      ctx.globalAlpha = Math.min(0.95, alpha * 1.4);

      // Obsidian monolith arch
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx.x - portalW * 0.55, fy + 2);
      ctx.lineTo(fx.x - portalW * 0.45, fy - portalH);
      ctx.lineTo(fx.x + portalW * 0.45, fy - portalH);
      ctx.lineTo(fx.x + portalW * 0.55, fy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Swirling crimson abyss inside gate
      ctx.fillStyle = 'rgba(220, 38, 38, 0.42)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy - portalH * 0.46, portalW * 0.28, portalH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (fx.kind === 'pounce_trail') {
      const endX = fx.targetX ?? fx.x - 100;
      const endY = groundY + (fx.targetY ?? fx.y);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.5 * (1 - t * 0.4);
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.quadraticCurveTo((fx.x + endX) * 0.5, fy - 48, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (fx.kind === 'dark_cataclysm') {
      const grad = ctx.createLinearGradient(fx.x, fy - 190, fx.x, fy + 4);
      grad.addColorStop(0, 'rgba(185, 28, 28, 0)');
      grad.addColorStop(0.55, 'rgba(220, 38, 38, 0.5)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0.78)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillRect(fx.x - fx.radius * 0.42, fy - 190, fx.radius * 0.84, 194);

      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius * (0.45 + 0.65 * t), fx.radius * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'lightning_pillar') {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const jit = Math.sin(t * 36 + fx.id) * 4.5;
      // Outer electric-blue halo bolt
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 10.5 * (1 - t * 0.58);
      ctx.globalAlpha = alpha * 0.48;
      ctx.beginPath();
      ctx.moveTo(fx.x - 10, fy - 240);
      ctx.lineTo(fx.x + 12 + jit, fy - 150);
      ctx.lineTo(fx.x - 9 - jit * 0.7, fy - 72);
      ctx.lineTo(fx.x + 2, fy + 2);
      ctx.stroke();

      // White-hot main bolt core
      ctx.globalAlpha = alpha * 0.98;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.2 * (1 - t * 0.5);
      ctx.stroke();

      // Branching lightning off-forks
      if (!isDense) {
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.9 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(fx.x + 12 + jit, fy - 150);
        ctx.lineTo(fx.x + 34, fy - 118);
        ctx.lineTo(fx.x + 42, fy - 92);
        ctx.moveTo(fx.x - 9 - jit * 0.7, fy - 72);
        ctx.lineTo(fx.x - 28, fy - 42);
        ctx.lineTo(fx.x - 36, fy - 18);
        ctx.stroke();
      }

      // Ground electrical scorch & expanding arc ring
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius * (0.4 + 0.6 * t), 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (fx.kind === 'rift_blink') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy - 18, fx.radius * (0.55 + 0.55 * t), 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy - 18, fx.radius * (0.35 + 0.4 * t), 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'necrotic_rise') {
      // Dark obsidian-violet summoning column + spectral teal rune ring + rising soul wisps
      const grad = ctx.createLinearGradient(fx.x, fy - 62, fx.x, fy + 4);
      grad.addColorStop(0, 'rgba(126, 34, 206, 0)');
      grad.addColorStop(0.55, 'rgba(126, 34, 206, 0.34)');
      grad.addColorStop(1, fx.color);
      ctx.fillStyle = grad;
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillRect(fx.x - fx.radius * 0.48, fy - 62, fx.radius * 0.96, 66);

      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius * (0.52 + 0.48 * t), fx.radius * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, fx.radius * (0.34 + 0.32 * t), fx.radius * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (!isDense) {
        const wispCount = isCrowded ? 2 : 4;
        for (let i = 0; i < wispCount; i++) {
          const ang = t * 5.2 + (i * Math.PI * 2) / wispCount + fx.id;
          const wx = fx.x + Math.cos(ang) * fx.radius * 0.48;
          const wy = fy - 8 - t * (34 + (i % 2) * 14);
          ctx.fillStyle = i % 2 === 0 ? '#5eead4' : '#c084fc';
          ctx.beginPath();
          ctx.arc(wx, wy, 2.4 * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx.kind === 'aoe_ring' || fx.kind === 'siege_crater') {
      const r = fx.radius * (0.35 + 0.65 * t);
      if (fx.kind === 'siege_crater') {
        // Scorched earthen crater, shockwave ring, and flying stone/timber debris
        ctx.fillStyle = 'rgba(41, 37, 36, 0.36)';
        ctx.globalAlpha = alpha * 0.65;
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3.6 * (1 - t * 0.55);
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, r * 0.64, r * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (!isDense) {
          const debrisCount = isCrowded ? 4 : 7;
          ctx.fillStyle = '#78716c';
          for (let i = 0; i < debrisCount; i++) {
            const ang = (i * Math.PI * 2) / debrisCount + 0.3;
            const px = fx.x + Math.cos(ang) * r * 0.88;
            const py = fy + 2 + Math.sin(ang) * r * 0.3 - Math.sin(t * Math.PI) * (16 + (i % 3) * 6);
            ctx.fillRect(px - 2.4, py - 2.4, 4.8, 4.0);
          }
        }
      } else {
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = alpha * 0.18;
        ctx.beginPath();
        ctx.arc(fx.x, fy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.88;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.6 * (1 - t * 0.55);
        ctx.beginPath();
        ctx.arc(fx.x, fy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === 'slam_wave') {
      const rx = fx.radius * (0.35 + 0.65 * t);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'ground_shockwave') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const outerR = Math.max(10, fx.radius * (0.12 + 0.88 * easeOut));
      const innerR = outerR * 0.62;

      // Billowing earthen dust ring
      ctx.fillStyle = 'rgba(180, 145, 95, 0.24)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR * 1.04, outerR * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden seismic shockwave wash
      ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR * 0.9, outerR * 0.31, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jagged radial ground cracks from epicenter
      ctx.strokeStyle = 'rgba(68, 44, 24, 0.82)';
      ctx.lineWidth = 2.2 * (1 - t * 0.4);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + 0.18;
        const midAng = ang + (i % 2 === 0 ? 0.12 : -0.12);
        const reach = outerR * 0.86;
        ctx.beginPath();
        ctx.moveTo(fx.x, fy + 2);
        ctx.lineTo(
          fx.x + Math.cos(midAng) * reach * 0.48,
          fy + 2 + Math.sin(midAng) * reach * 0.16,
        );
        ctx.lineTo(
          fx.x + Math.cos(ang) * reach,
          fy + 2 + Math.sin(ang) * reach * 0.31,
        );
        ctx.stroke();
      }

      // Outer & inner shockwave rings
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 4.6 * (1 - t * 0.52);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR, outerR * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2.4 * (1 - t * 0.48);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, innerR, innerR * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Outward-flying stone chunks & dust puffs
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + 0.25;
        const px = fx.x + Math.cos(ang) * outerR * 0.9;
        const py = fy + 2 + Math.sin(ang) * outerR * 0.31 - Math.sin(t * Math.PI) * (12 + (i % 3) * 4);
        ctx.fillStyle = i % 2 === 0 ? '#d6d3d1' : '#a8a29e';
        ctx.fillRect(px - 2.0, py - 2.0, 4.0, 3.6);

        const dustX = fx.x + Math.cos(ang + 0.2) * outerR * 0.72;
        const dustY = fy + 2 + Math.sin(ang + 0.2) * outerR * 0.24 - t * 12;
        ctx.fillStyle = 'rgba(214, 211, 209, 0.42)';
        ctx.beginPath();
        ctx.arc(dustX, dustY, 4.2 * (1 - t * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'divine_light_burst') {
      const beamW = Math.min(82, Math.max(20, fx.radius * 0.26));
      const beamGrad = ctx.createLinearGradient(fx.x, fy - 135, fx.x, fy + 6);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
      beamGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.38)');
      beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0.82)');
      ctx.fillStyle = beamGrad;
      ctx.globalAlpha = alpha * 0.88;
      ctx.fillRect(fx.x - beamW * 0.5, fy - 135, beamW, 141);

      const auraR = fx.radius * (0.28 + 0.72 * t);
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.0 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, auraR, auraR * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Radiant divine cross flare at impact base
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0 * (1 - t * 0.4);
      const flare = 12 + (1 - t) * 10;
      ctx.beginPath();
      ctx.moveTo(fx.x, fy - 12 - flare);
      ctx.lineTo(fx.x, fy - 12 + flare);
      ctx.moveTo(fx.x - flare, fy - 12);
      ctx.lineTo(fx.x + flare, fy - 12);
      ctx.stroke();
    } else if (fx.kind === 'divine_protection_pulse') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const outerR = Math.max(18, fx.radius * (0.14 + 0.86 * easeOut));
      const innerR = outerR * 0.72;

      // Soft warm golden aura wash across ground
      ctx.globalAlpha = alpha * 0.24;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR, outerR * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Protective golden dome arc over allies
      if (t < 0.78) {
        const domeAlpha = alpha * (1 - t / 0.78) * 0.52;
        ctx.globalAlpha = domeAlpha;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, outerR * 0.76, outerR * 0.42, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }

      // Expanding golden outer aura wave
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2 * (1 - t * 0.55);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR, outerR * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner warm amber echo ring
      ctx.globalAlpha = alpha * 0.62;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 1.8 * (1 - t * 0.4);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, innerR, innerR * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle rising golden motes along the wave perimeter
      if (!isDense) {
        const moteCount = isCrowded ? 4 : 8;
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = '#fef08a';
        for (let i = 0; i < moteCount; i++) {
          const ang = (i * Math.PI * 2) / moteCount + t * 0.45;
          const mx = fx.x + Math.cos(ang) * outerR * 0.92;
          const my = fy + 2 + Math.sin(ang) * outerR * 0.26 - t * 20;
          ctx.beginPath();
          ctx.arc(mx, my, 1.9 * (1 - t * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx.kind === 'divine_fortress_pulse' || fx.kind === 'war_cry_pulse') {
      const isWarCryFx = fx.kind === 'war_cry_pulse';
      const easeOut = 1 - Math.pow(1 - t, 2);
      const outerR = Math.max(24, fx.radius * (0.16 + 0.84 * easeOut));
      const innerR = outerR * 0.68;

      ctx.globalAlpha = alpha * 0.22;
      ctx.fillStyle = isWarCryFx ? '#f59e0b' : '#fde047';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR, outerR * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = isWarCryFx ? '#fbbf24' : '#fef08a';
      ctx.lineWidth = 3.6 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, outerR, outerR * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = isWarCryFx ? '#ef4444' : '#eab308';
      ctx.lineWidth = 2.2 * (1 - t * 0.4);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, innerR, innerR * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'earthquake_smash') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.16 + 0.84 * easeOut);

      // Ground shockwave fill
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Expanding seismic rings
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 4.5 * (1 - t * 0.48);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.0 * (1 - t * 0.4);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r * 0.7, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Cracks & flying stone debris chunks
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const bend = i % 2 === 0 ? 0.14 : -0.14;
        ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#334155';
        ctx.lineWidth = 2.4 * (1 - t * 0.4);
        ctx.beginPath();
        ctx.moveTo(fx.x + Math.cos(ang) * r * 0.12, fy + 2 + Math.sin(ang) * r * 0.04);
        ctx.lineTo(fx.x + Math.cos(ang + bend) * r * 0.56, fy + 2 + Math.sin(ang + bend) * r * 0.19);
        ctx.lineTo(fx.x + Math.cos(ang) * r * 0.98, fy + 2 + Math.sin(ang) * r * 0.34);
        ctx.stroke();

        const stoneX = fx.x + Math.cos(ang + 0.18) * r * 0.78;
        const stoneY = fy + 2 + Math.sin(ang + 0.18) * r * 0.28 - Math.sin(t * Math.PI) * 24;
        ctx.fillStyle = i % 2 === 0 ? '#64748b' : '#cbd5e1';
        ctx.fillRect(stoneX - 2.6, stoneY - 2.6, 5.2, 5.2);
      }
    } else if (fx.kind === 'fire_siege_blast') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.24 + 0.76 * easeOut);

      // Fiery explosion dome
      const blastGrad = ctx.createRadialGradient(fx.x, fy - 6, 2, fx.x, fy - 4, r);
      blastGrad.addColorStop(0, `rgba(254, 240, 138, ${(alpha * 0.92).toFixed(2)})`);
      blastGrad.addColorStop(0.5, `rgba(249, 115, 22, ${(alpha * 0.78).toFixed(2)})`);
      blastGrad.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = blastGrad;
      ctx.beginPath();
      ctx.arc(fx.x, fy - 6, r * 0.92, 0, Math.PI * 2);
      ctx.fill();

      // Scorched blast ring
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3.2 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising sparks
      if (!isDense) {
        ctx.fillStyle = '#fde047';
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3 + t * 0.8;
          const sx = fx.x + Math.cos(ang) * r * 0.65;
          const sy = fy - 4 - t * 32 - (i % 2) * 10;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2 * (1 - t * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx.kind === 'piercing_spear_line') {
      const endX = fx.targetX ?? fx.x + 200;
      const dir = endX >= fx.x ? 1 : -1;
      const grad = ctx.createLinearGradient(fx.x, fy, endX, fy);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.12)');
      grad.addColorStop(0.45, fx.color);
      grad.addColorStop(1, '#fde047');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 10.5 * (1 - t * 0.55);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.lineTo(endX, fy);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.6 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.moveTo(fx.x + (endX - fx.x) * 0.12, fy);
      ctx.lineTo(endX, fy);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.moveTo(fx.x + (endX - fx.x) * 0.25, fy);
      ctx.lineTo(endX, fy);
      ctx.stroke();

      // Pointed spearhead shock cone at tip
      const coneSize = (18 + 8 * t) * (1 - t * 0.35);
      ctx.fillStyle = '#fef9c3';
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.moveTo(endX + dir * 10, fy);
      ctx.lineTo(endX - dir * coneSize, fy - 9 * (1 - t * 0.45));
      ctx.lineTo(endX - dir * (coneSize * 0.55), fy);
      ctx.lineTo(endX - dir * coneSize, fy + 9 * (1 - t * 0.45));
      ctx.closePath();
      ctx.fill();
    } else if (fx.kind === 'twin_execute') {
      const r = fx.radius * (0.55 + 0.45 * t);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.2 * (1 - t * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.x - r, fy - r * 0.85);
      ctx.lineTo(fx.x + r, fy + r * 0.85);
      ctx.moveTo(fx.x - r, fy + r * 0.85);
      ctx.lineTo(fx.x + r, fy - r * 0.85);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fx.x, fy, r * 0.38, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'majestic_smash') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.18 + 0.82 * easeOut);
      const innerR = r * 0.62;

      // Initial royal impact flash at epicenter
      if (t < 0.32) {
        const flashAlpha = (1 - t / 0.32) * 0.78;
        ctx.fillStyle = `rgba(254, 240, 138, ${flashAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, r * 0.45, r * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();

        const pillarGrad = ctx.createLinearGradient(fx.x, fy - 95, fx.x, fy + 4);
        pillarGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        pillarGrad.addColorStop(0.65, `rgba(244, 63, 94, ${(flashAlpha * 0.5).toFixed(2)})`);
        pillarGrad.addColorStop(1, `rgba(253, 224, 71, ${(flashAlpha * 0.85).toFixed(2)})`);
        ctx.fillStyle = pillarGrad;
        ctx.fillRect(fx.x - 16, fy - 95, 32, 99);
      }

      // Crimson-and-gold shockwave wash
      ctx.fillStyle = 'rgba(225, 29, 72, 0.26)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Concentric gold & crimson shockwave rings
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 5.0 * (1 - t * 0.48);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.6 * (1 - t * 0.42);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, innerR, innerR * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Jagged royal ground fissure rays + dust & debris chunks
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const bend = i % 2 === 0 ? 0.12 : -0.12;
        ctx.strokeStyle = i % 2 === 0 ? '#e11d48' : '#fef08a';
        ctx.lineWidth = 2.3 * (1 - t * 0.4);
        ctx.beginPath();
        ctx.moveTo(fx.x + Math.cos(ang) * r * 0.14, fy + 2 + Math.sin(ang) * r * 0.05);
        ctx.lineTo(fx.x + Math.cos(ang + bend) * r * 0.52, fy + 2 + Math.sin(ang + bend) * r * 0.18);
        ctx.lineTo(fx.x + Math.cos(ang) * r * 0.96, fy + 2 + Math.sin(ang) * r * 0.33);
        ctx.stroke();

        const debrisX = fx.x + Math.cos(ang + 0.2) * r * 0.88;
        const debrisY = fy + 2 + Math.sin(ang + 0.2) * r * 0.31 - Math.sin(t * Math.PI) * 16;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#d6d3d1';
        ctx.fillRect(debrisX - 2.0, debrisY - 2.0, 4.0, 4.0);
      }
    } else if (fx.kind === 'spear_thrust') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.lineTo(fx.targetX ?? fx.x + 24, groundY + (fx.targetY ?? fx.y));
      ctx.stroke();
    } else if (fx.kind === 'heal_beam') {
      const tx = fx.targetX ?? fx.x;
      const ty = groundY + (fx.targetY ?? fx.y);
      const isGoldenHeal = fx.color === '#fde047' || fx.color === '#facc15' || fx.radius >= 24;
      const widthScale = Math.max(0.9, fx.radius / 18);
      ctx.lineCap = 'round';
      ctx.strokeStyle = isGoldenHeal ? 'rgba(253, 224, 71, 0.58)' : 'rgba(52, 211, 153, 0.36)';
      ctx.lineWidth = 4.8 * widthScale * (1 - t * 0.32);
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.strokeStyle = fx.color;
      ctx.lineWidth = (isGoldenHeal ? 2.6 : 2.0) * widthScale * (1 - t * 0.28);
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      ctx.quadraticCurveTo((fx.x + tx) * 0.5, (fy + ty) * 0.5 - (isGoldenHeal ? 18 : 11), tx, ty);
      ctx.stroke();

      if (isGoldenHeal) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 1.4 * (1 - t * 0.35);
        ctx.beginPath();
        ctx.moveTo(fx.x, fy);
        ctx.quadraticCurveTo((fx.x + tx) * 0.5, (fy + ty) * 0.5 - 18, tx, ty);
        ctx.stroke();
      }
    } else if (fx.kind === 'heal_ring') {
      const isGoldenHeal = fx.color === '#fde047' || fx.color === '#facc15' || fx.radius >= 26;
      const r = fx.radius * (0.58 + t * (isGoldenHeal ? 0.62 : 0.48));
      const ry = isGoldenHeal ? 8.5 : 6.0;
      ctx.fillStyle = isGoldenHeal ? 'rgba(253, 224, 71, 0.24)' : 'rgba(52, 211, 153, 0.14)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = fx.color;
      ctx.lineWidth = (isGoldenHeal ? 3.2 : 2.1) * (1 - t * 0.38);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (isGoldenHeal) {
        ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)';
        ctx.lineWidth = 1.6 * (1 - t * 0.45);
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 2, r * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rising heal cross sparkle (larger bright golden cross for Holy Staff Cleric)
      const hy = fy - (isGoldenHeal ? 10 : 8) - t * (isGoldenHeal ? 24 : 16);
      const cross = isGoldenHeal ? 6.2 : 3.8;
      ctx.strokeStyle = isGoldenHeal ? '#ffffff' : '#d1fae5';
      ctx.lineWidth = isGoldenHeal ? 2.1 : 1.5;
      ctx.beginPath();
      ctx.moveTo(fx.x, hy - cross);
      ctx.lineTo(fx.x, hy + cross);
      ctx.moveTo(fx.x - cross, hy);
      ctx.lineTo(fx.x + cross, hy);
      ctx.stroke();
    } else if (fx.kind === 'evade_puff' || fx.kind === 'charge_burst') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(fx.x, fy, fx.radius * (0.4 + 0.7 * t), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'slash_arc') {
      if (fx.radius >= 34) {
        const cleaveDir = (fx.targetX ?? 1) >= 0 ? 1 : -1;
        const span = fx.radius * (0.72 + 0.36 * t);
        ctx.save();
        ctx.translate(fx.x, fy);
        if (cleaveDir < 0) ctx.scale(-1, 1);

        // Wide horizontal sweeping cleave ribbon
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = alpha * 0.24;
        ctx.beginPath();
        ctx.ellipse(0, 0, span, span * 0.26, 0, -Math.PI * 0.7, Math.PI * 0.7);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.92;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.4 * (1 - t * 0.45);
        ctx.beginPath();
        ctx.ellipse(0, 0, span, span * 0.26, 0, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-4, 0, span * 0.88, span * 0.22, 0, -0.85, 0.85);
        ctx.stroke();
        ctx.restore();
      } else {
        const slashDir = (fx.targetX ?? 1) >= 0 ? 1 : -1;
        ctx.save();
        ctx.translate(fx.x, fy);
        if (slashDir < 0) ctx.scale(-1, 1);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, fx.radius * (0.6 + 0.4 * t), -0.9, 0.9);
        ctx.stroke();
        ctx.restore();
      }
    } else if (fx.kind === 'sweeping_cleave_arc') {
      const cleaveDir = (fx.targetX ?? 1) >= 0 ? 1 : -1;
      const easeOut = 1 - Math.pow(1 - t, 2);
      const radius = fx.radius * (0.45 + 0.55 * easeOut);

      // Grounded area sweep footprint along the dirt road (110-unit radius)
      ctx.save();
      ctx.translate(fx.x, fy);
      if (cleaveDir < 0) ctx.scale(-1, 1);

      ctx.globalAlpha = alpha * 0.16;
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(0, 2, radius, radius * 0.28, 0, -Math.PI * 0.88, Math.PI * 0.88);
      ctx.fill();

      // Wide sweeping forged-steel blade arc + golden critical sheen
      const sweepStart = -Math.PI * 0.84;
      const sweepEnd = Math.PI * 0.84;
      ctx.globalAlpha = alpha * 0.94;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6.2 * (1 - t * 0.45);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, -14, radius, radius * 0.32, 0, sweepStart, sweepEnd);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.2 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, -14, radius, radius * 0.32, 0, sweepStart, sweepEnd);
      ctx.stroke();

      // Secondary inner steel wind-shear streak
      ctx.globalAlpha = alpha * 0.78;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.8 * (1 - t * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -12, radius * 0.84, radius * 0.27, 0, sweepStart * 0.9, sweepEnd * 0.9);
      ctx.stroke();

      // Ground-level dust/gravel rim from heavy polearm sweep
      ctx.globalAlpha = alpha * 0.62;
      ctx.strokeStyle = '#a8a29e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 2, radius, radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 6; i++) {
        const ang = -2.3 + (i / 5) * 4.6;
        const dx = Math.cos(ang) * radius * 0.94;
        const dy = 2 + Math.sin(ang) * radius * 0.27 - t * 11;
        ctx.fillRect(dx - 1.5, dy - 1.5, 3.0, 3.0);
      }
      ctx.restore();
    } else if (fx.kind === 'chain_lightning') {
      const tx = fx.targetX ?? fx.x + 40;
      const ty = groundY + (fx.targetY ?? fx.y);
      const dx = tx - fx.x;
      const dy = ty - fy;
      const dist = Math.hypot(dx, dy);
      const segs = Math.max(4, Math.min(8, Math.round(dist / 28)));
      const perp = Math.sin(t * 32 + fx.id) >= 0 ? 1 : -1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer high-voltage blue plasma glow
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 7.2 * (1 - t * 0.42);
      ctx.globalAlpha = alpha * 0.72;
      ctx.beginPath();
      ctx.moveTo(fx.x, fy);
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        const j = (i % 2 === 0 ? -1 : 1) * perp * (8 + (i * 3) % 7);
        ctx.lineTo(fx.x + dx * f, fy + dy * f + j);
      }
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // White-hot inner electrical arc
      ctx.globalAlpha = alpha * 0.98;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * (1 - t * 0.4);
      ctx.stroke();

      // Golden critical branching spark & target impact ring
      if (!isDense) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(fx.x + dx * 0.5, fy + dy * 0.5 + perp * 8);
        ctx.lineTo(fx.x + dx * 0.62, fy + dy * 0.5 + perp * 19);
        ctx.stroke();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2 * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(tx, ty, 6 + 10 * t, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(tx, ty, 6.2 * (1 - t * 0.62), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'whirlwind_slash') {
      const r = fx.radius * (0.45 + 0.55 * t);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 4.2 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.arc(fx.x, fy, r, t * 7, t * 7 + Math.PI * 1.55);
      ctx.stroke();
      // Golden critical inner slash arc
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.0 * (1 - t * 0.42);
      ctx.beginPath();
      ctx.arc(fx.x, fy, r * 0.82, t * 7 + 0.6, t * 7 + Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(fx.x, fy, r * 0.64, t * 7 + Math.PI, t * 7 + Math.PI * 2.35);
      ctx.stroke();
      // Orbiting critical spark ticks around spin perimeter
      if (!isDense) {
        ctx.fillStyle = '#fef08a';
        for (let i = 0; i < 6; i++) {
          const ang = t * 9 + (i * Math.PI * 2) / 6;
          ctx.beginPath();
          ctx.arc(fx.x + Math.cos(ang) * r * 0.96, fy + Math.sin(ang) * r * 0.96, 2.0 * (1 - t * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Ground dust rim under spinning blades
      ctx.strokeStyle = 'rgba(214, 211, 209, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 10, r * 0.95, r * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'bloodrage_burst') {
      const r = fx.radius * (0.35 + 0.7 * t);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 10, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3.2 * (1 - t * 0.5);
      ctx.stroke();

      // Rising crimson fury streaks
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 1.8;
      for (let i = -1; i <= 1; i++) {
        const bx = fx.x + i * r * 0.34;
        ctx.beginPath();
        ctx.moveTo(bx, fy + 8);
        ctx.lineTo(bx + i * 3, fy - 14 - t * 20);
        ctx.stroke();
      }
    } else if (fx.kind === 'frost_shatter') {
      if (fx.radius >= 40) {
        const easeOut = 1 - Math.pow(1 - t, 2);
        const areaR = fx.radius * (0.28 + 0.72 * easeOut);

        ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 6, areaR, areaR * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2.8 * (1 - t * 0.45);
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 6, areaR, areaR * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#f0f9ff';
        ctx.lineWidth = 1.6 * (1 - t * 0.4);
        ctx.beginPath();
        ctx.ellipse(fx.x, fy + 6, areaR * 0.62, areaR * 0.19, 0, 0, Math.PI * 2);
        ctx.stroke();

        const spokeCount = isDense ? 4 : isCrowded ? 6 : 8;
        for (let i = 0; i < spokeCount; i++) {
          const ang = (i * Math.PI * 2) / spokeCount + t * 0.3;
          const ox = fx.x + Math.cos(ang) * areaR;
          const oy = fy + 6 + Math.sin(ang) * areaR * 0.3;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.moveTo(fx.x + Math.cos(ang) * areaR * 0.2, fy + 6 + Math.sin(ang) * areaR * 0.06);
          ctx.lineTo(ox, oy);
          ctx.stroke();

          // Faceted perimeter glacial crystal spike
          const spikeH = 12 * (1 - t * 0.4);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(ox - 2.6, oy);
          ctx.lineTo(ox, oy - spikeH);
          ctx.lineTo(ox + 2.6, oy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        const rayCount = isDense ? 4 : 6;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i * Math.PI * 2) / rayCount + t * 0.45;
          const d = fx.radius * (0.3 + t * 0.78);
          ctx.beginPath();
          ctx.moveTo(fx.x + Math.cos(ang) * d * 0.22, fy + Math.sin(ang) * d * 0.22);
          ctx.lineTo(fx.x + Math.cos(ang) * d, fy + Math.sin(ang) * d);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx.x, fy, 4.0 * (1 - t * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'absolute_zero_freeze') {
      const r = fx.radius * (0.4 + 0.78 * t);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.36)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 16, r * 1.04, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 3.4 * (1 - t * 0.42);
      ctx.stroke();

      // Critical frost-nova burst ring
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(fx.x, fy - 4, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      const crystalCount = isDense ? 4 : 7;
      for (let i = 0; i < crystalCount; i++) {
        const ang = (i * Math.PI * 2) / crystalCount;
        const dist = fx.radius * (0.35 + t * 0.58);
        const sx = fx.x + Math.cos(ang) * dist;
        const sy = fy + 10 + Math.sin(ang) * dist * 0.42;
        const spikeH = 20 - t * 6.0;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(sx - 3.8, sy);
        ctx.lineTo(sx, sy - spikeH);
        ctx.lineTo(sx + 3.8, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp white specular ridge
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(sx, sy - spikeH + 1);
        ctx.lineTo(sx, sy - 1);
        ctx.stroke();
      }
    } else if (fx.kind === 'burn_burst') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.28 + 0.74 * easeOut);

      // Warm scorched fire glow across ground (scaled for 90u crit AoE)
      ctx.fillStyle = 'rgba(220, 38, 38, 0.34)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner incandescent orange blast dome
      ctx.fillStyle = 'rgba(251, 146, 60, 0.44)';
      ctx.beginPath();
      ctx.arc(fx.x, fy - 5, r * 0.68 * (1 - t * 0.22), 0, Math.PI * 2);
      ctx.fill();

      // Flickering flame tongues erupting around blast perimeter
      if (!isDense) {
        const tongues = isCrowded ? 6 : 9;
        for (let i = 0; i < tongues; i++) {
          const ang = (i * Math.PI * 2) / tongues + 0.22;
          const bx = fx.x + Math.cos(ang) * r * 0.72;
          const by = fy + Math.sin(ang) * r * 0.28;
          const h = (22 + (i % 2) * 10) * Math.sin(Math.min(1, t * 1.1) * Math.PI);
          ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#ef4444';
          ctx.beginPath();
          ctx.moveTo(bx - 6.2, by);
          ctx.quadraticCurveTo(bx - 1, by - h * 0.68, bx, by - h);
          ctx.quadraticCurveTo(bx + 2, by - h * 0.68, bx + 6.2, by);
          ctx.closePath();
          ctx.fill();
        }
        // Flying ember sparks
        ctx.fillStyle = '#fde047';
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI * 2) / 6 + t * 1.4;
          ctx.beginPath();
          ctx.arc(
            fx.x + Math.cos(ang) * r * (0.4 + t * 0.65),
            fy - 8 - t * 28 + Math.sin(ang) * 8,
            2.1 * (1 - t * 0.55),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // Expanding golden-orange heat shockwave ring
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.8 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();

      // White-yellow hot core flash on initial detonation
      if (t < 0.42) {
        ctx.fillStyle = '#fef9c3';
        ctx.globalAlpha = alpha * (1 - t / 0.42);
        ctx.beginPath();
        ctx.arc(fx.x, fy - 4, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'energy_bomb_blast') {
      const easeOut = 1 - Math.pow(1 - t, 2);
      const r = fx.radius * (0.24 + 0.78 * easeOut);

      // Scorched blast footprint across battlefield
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 4, r, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Layered cyan-gold detonation dome
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.beginPath();
      ctx.arc(fx.x, fy - 8, r * 0.78 * (1 - t * 0.18), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(251, 146, 60, 0.44)';
      ctx.beginPath();
      ctx.arc(fx.x, fy - 6, r * 0.56 * (1 - t * 0.25), 0, Math.PI * 2);
      ctx.fill();

      // Double expanding shockwave rings
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4.6 * (1 - t * 0.52);
      ctx.beginPath();
      ctx.ellipse(fx.x, fy + 2, r, r * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2 * (1 - t * 0.48);
      ctx.beginPath();
      ctx.arc(fx.x, fy - 6, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();

      // Radiating energy shards
      if (!isDense) {
        const shards = isCrowded ? 6 : 10;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4 * (1 - t * 0.45);
        ctx.lineCap = 'round';
        for (let i = 0; i < shards; i++) {
          const ang = (i * Math.PI * 2) / shards + 0.18;
          const d0 = r * 0.35;
          const d1 = r * 1.04;
          ctx.beginPath();
          ctx.moveTo(fx.x + Math.cos(ang) * d0, fy - 4 + Math.sin(ang) * d0 * 0.65);
          ctx.lineTo(fx.x + Math.cos(ang) * d1, fy - 4 + Math.sin(ang) * d1 * 0.65);
          ctx.stroke();
        }
      }

      // White-hot detonation core flash
      if (t < 0.42) {
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha * (1 - t / 0.42);
        ctx.beginPath();
        ctx.arc(fx.x, fy - 6, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'hit_spark') {
      const sparkCount = isDense ? 3 : 5;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.0 * (1 - t * 0.45);
      ctx.lineCap = 'round';
      for (let i = 0; i < sparkCount; i++) {
        const ang = (i * Math.PI * 2) / sparkCount + t * 1.2 + (fx.id % 3) * 0.4;
        const d0 = fx.radius * t * 0.38;
        const d1 = fx.radius * t;
        ctx.beginPath();
        ctx.moveTo(fx.x + Math.cos(ang) * d0, fy + Math.sin(ang) * d0);
        ctx.lineTo(fx.x + Math.cos(ang) * d1, fy + Math.sin(ang) * d1);
        ctx.stroke();
      }
    } else if (fx.kind === 'spawn_pillar') {
      const grad = ctx.createLinearGradient(fx.x, fy - 52, fx.x, fy + 4);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, fx.color);
      ctx.fillStyle = grad;
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillRect(fx.x - fx.radius * 0.4, fy - 52, fx.radius * 0.8, 56);
    } else if (fx.kind === 'smoke' || fx.kind === 'fortress_fire') {
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = alpha * 0.65;
      ctx.beginPath();
      ctx.arc(fx.x, fy - t * 22, fx.radius * (0.55 + t * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'dust_puff') {
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = alpha * 0.34;
      ctx.beginPath();
      ctx.ellipse(
        fx.x,
        fy - t * 5.5,
        fx.radius * (0.7 + t * 0.65),
        fx.radius * (0.36 + t * 0.25),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else if (fx.kind === 'weapon_trail') {
      const trailDir = fx.targetX ?? 1;
      ctx.strokeStyle = fx.color;
      ctx.globalAlpha = alpha * 0.55;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(fx.x, fy, fx.radius, trailDir > 0 ? -0.9 : Math.PI - 0.9, trailDir > 0 ? 0.8 : Math.PI + 0.8);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  groundY: number
) {
  const texts = state.floatingTexts;
  if (texts.length === 0) return;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  for (let i = 0; i < texts.length; i++) {
    const ft = texts[i];
    const t = Math.max(0, Math.min(1, ft.age / Math.max(0.01, ft.duration)));
    ctx.globalAlpha = Math.max(0, 1 - t * t);
    ctx.font = ft.isCrit
      ? '700 14px "JetBrains Mono", monospace'
      : '700 11.5px "JetBrains Mono", monospace';
    ctx.strokeStyle = 'rgba(10, 14, 22, 0.9)';
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, groundY + ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, groundY + ft.y);
  }

  ctx.restore();
}

interface TurretVisualFlags {
  hasReinforced?: boolean;
  hasEagleEye?: boolean;
  hasRapidFire?: boolean;
  hasOvercharge?: boolean;
  isOvercharged?: boolean;
  overchargeReady?: boolean;
  elementalType?: 'none' | 'flame' | 'frost';
  hasHeavy?: boolean;
}

function drawGuardOpenHelm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hitFlash: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  // Subtle dark royal-blue rear helm plume fluttering behind crown
  ctx.fillStyle = hitFlash ? '#ffffff' : RTS_MATERIALS.blueMid;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-2.4, -5.8);
  ctx.quadraticCurveTo(-6.2, -7.8, -8.8, -4.4);
  ctx.quadraticCurveTo(-6.4, -4.2, -4.0, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = RTS_MATERIALS.blueLight;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-3.2, -5.6);
    ctx.quadraticCurveTo(-5.8, -6.5, -7.4, -4.8);
    ctx.stroke();
  }

  // Sculpted open-face steel sallet/kettle crown leaving entire chibi face clearly visible
  ctx.fillStyle = hitFlash ? '#ffffff' : RTS_MATERIALS.steelMid;
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-6.0, 0.2);
  ctx.quadraticCurveTo(-5.8, -5.6, -0.4, -6.2);
  ctx.quadraticCurveTo(4.8, -5.8, 5.8, -1.6);
  ctx.lineTo(6.9, -0.8);
  ctx.lineTo(5.6, 0.0);
  // Swept open brow cutout framing eyes & face cleanly
  ctx.quadraticCurveTo(2.0, -1.8, -1.2, -1.6);
  ctx.lineTo(-1.8, 2.2);
  // Short rear cheek/neck guard curving down behind ear
  ctx.lineTo(-4.8, 3.6);
  ctx.lineTo(-6.2, 2.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    // Upper crown sunlit steel bevel
    ctx.strokeStyle = RTS_MATERIALS.steelLight;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-4.2, -2.5);
    ctx.quadraticCurveTo(-0.4, -5.2, 3.6, -3.6);
    ctx.stroke();

    // Dark underside brim shadow along rear guard
    ctx.fillStyle = RTS_MATERIALS.steelDark;
    ctx.beginPath();
    ctx.moveTo(-6.0, 0.2);
    ctx.lineTo(-2.0, 0.4);
    ctx.lineTo(-2.0, 2.0);
    ctx.lineTo(-4.8, 3.3);
    ctx.lineTo(-6.0, 1.8);
    ctx.closePath();
    ctx.fill();

    // Gilded bronze brow band & crest ridge tying into Bastioncrest Tower Guard
    ctx.fillStyle = RTS_MATERIALS.bronzeMid;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5.8, -0.9);
    ctx.quadraticCurveTo(0.2, -2.3, 5.8, -1.1);
    ctx.lineTo(5.6, -0.1);
    ctx.quadraticCurveTo(0.2, -1.1, -5.7, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright gold rivets & crown diamond emblem
    ctx.fillStyle = RTS_MATERIALS.bronzeLight;
    ctx.fillRect(-4.1, -0.8, 0.85, 0.85);
    ctx.fillRect(0.2, -1.5, 1.0, 1.0);
    ctx.fillRect(3.6, -1.0, 0.85, 0.85);

    // Subtle steel ridge crest along crown center
    ctx.strokeStyle = RTS_MATERIALS.steelLight;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-2.8, -5.2);
    ctx.quadraticCurveTo(0.4, -6.5, 3.2, -4.4);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTurretArcher(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  slot: TurretArcherSlot,
  time: number,
  hitFlash: boolean,
  visuals?: TurretVisualFlags,
  archerIndex: 0 | 1 = 0
) {
  const isGuard = archerIndex === 1;
  const phase = isGuard ? 1.85 : 0.2;

  const isWindup = slot.animState === 'windup';
  const isAttack = slot.animState === 'attack';
  const hasRapid = Boolean(visuals?.hasRapidFire);
  const hasEagleEye = Boolean(visuals?.hasEagleEye);
  const hasOvercharge = Boolean(visuals?.hasOvercharge);
  const isOvercharged = Boolean(visuals?.isOvercharged);
  const overchargeReady = Boolean(visuals?.overchargeReady);
  const hasHeavy = Boolean(visuals?.hasHeavy);
  const elem = visuals?.elementalType ?? 'none';

  // Normalized animation timelines synced directly with engine windup/attack timers
  const windupProg = isWindup
    ? Math.max(0, Math.min(1, 1 - slot.animTimer / Math.max(0.05, slot.animDuration)))
    : 0;
  const releaseProg = isAttack
    ? Math.max(0, Math.min(1, 1 - slot.animTimer / Math.max(0.05, slot.animDuration)))
    : 0;

  // Smoothly interpolate draw factor:
  // windup 0..0.28 = prepare/reach to quiver & nock; 0.28..1 = full draw
  // attack 0..0.28 = crisp release snap & follow-through; 0.28..1 = smooth recovery to idle
  const nockFactor = isWindup
    ? Math.max(0, Math.min(1, windupProg / 0.28))
    : isAttack
      ? 1
      : 0;
  const drawEase = (t: number) => 1 - Math.pow(1 - t, 2);
  const drawAmount = isWindup
    ? windupProg < 0.28
      ? 0.08 * nockFactor
      : 0.08 + 0.92 * drawEase((windupProg - 0.28) / 0.72)
    : isAttack
      ? Math.max(0, 1 - releaseProg * 5.2)
      : 0;
  const recoverLerp = isAttack ? Math.max(0, Math.min(1, (releaseProg - 0.28) / 0.72)) : 0;

  // Subtle idle breathing & living posture
  const breath = Math.sin(time * 2.8 + phase);
  const breathLift = slot.animState === 'idle' ? breath * 0.45 : isWindup ? -0.35 * drawAmount : 0.25 * (1 - recoverLerp);
  const cloakWave = Math.sin(time * 3.4 + phase) * 1.1;

  // Dynamic torso lean anchored at hips so boots stay planted firmly on the tower deck
  const bodyLean = isWindup
    ? windupProg < 0.28
      ? 0.04 + 0.02 * nockFactor
      : 0.06 - 0.13 * drawAmount
    : isAttack
      ? releaseProg < 0.28
        ? -0.075 - 0.025 * Math.sin((releaseProg / 0.28) * Math.PI)
        : -0.075 + 0.105 * recoverLerp
      : 0.03 + breath * 0.012;

  // Effective bow pitch: gently lowered in idle, tracks exact slot.aimAngle while preparing/drawing/releasing
  const idleBowAngle = isGuard ? 0.30 : 0.26;
  const effectiveAimAngle = isWindup
    ? idleBowAngle * (1 - Math.min(1, windupProg / 0.32)) + slot.aimAngle * Math.min(1, windupProg / 0.32)
    : isAttack
      ? slot.aimAngle * (1 - recoverLerp * 0.85) + idleBowAngle * (recoverLerp * 0.85)
      : idleBowAngle + breath * 0.03;

  // Archetype palettes (distinct identities, shared Bastioncrest Tower Guard royal-blue & bronze accents)
  // Archer A (0): Hooded Ranger — forest green, natural leather, warm bronze, chestnut hair
  // Archer B (1): Armored Guard Archer — muted steel, darker leather, royal blue tabard, dark espresso hair
  const tunicMain = isGuard ? RTS_MATERIALS.blueMid : RTS_MATERIALS.forestMid;
  const tunicHi = isGuard ? RTS_MATERIALS.blueLight : RTS_MATERIALS.forestLight;
  const tunicDark = isGuard ? RTS_MATERIALS.blueDark : RTS_MATERIALS.forestDark;
  const leatherMain = isGuard ? '#5c3b24' : RTS_MATERIALS.leatherMid;
  const leatherHi = isGuard ? '#855838' : RTS_MATERIALS.leatherLight;
  const leatherDark = isGuard ? '#362113' : RTS_MATERIALS.leatherDark;
  const trim = isGuard ? RTS_MATERIALS.bronzeLight : RTS_MATERIALS.bronzeMid;
  const pantsMain = isGuard ? '#283244' : '#3a4236';
  const pantsHi = isGuard ? '#3f4c63' : '#535e4c';
  const gloveColor = isGuard ? '#3b2c23' : '#634128';
  const arrowFletch = elem === 'flame' ? '#fb923c' : elem === 'frost' ? '#7dd3fc' : isGuard ? '#60a5fa' : '#7cc48e';

  // Scaled native chibi proportions (~30px total tall on deckTopY, cleanly clearing parapet & HP bar)
  const archerScale = 0.78;
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(slot.facing * archerScale, archerScale);

  // Subtle boot contact shadow on the timber deck
  if (!hitFlash) {
    ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0.5, isGuard ? 7.6 : 6.8, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Articulated legs with defined knees & cuffed RPG boots (planted at y=0)
  if (isGuard) {
    // Slightly broader armored guard marksman stance with steel knee cops
    drawRealisticLeg(
      ctx,
      -2.8,
      -15.0,
      -5.0,
      0,
      pantsMain,
      leatherMain,
      leatherDark,
      3.5,
      2.9,
      RTS_MATERIALS.steelLight,
      hitFlash
    );
    drawRealisticLeg(
      ctx,
      2.6,
      -15.0,
      4.4,
      0,
      pantsHi,
      RTS_MATERIALS.steelMid,
      leatherDark,
      3.5,
      2.9,
      RTS_MATERIALS.steelLight,
      hitFlash
    );
  } else {
    // Agile ranger stance with cuffed leather boots
    drawRealisticLeg(
      ctx,
      -2.3,
      -15.0,
      -4.2,
      0,
      pantsMain,
      leatherMain,
      leatherDark,
      3.1,
      2.5,
      '#6b4426',
      hitFlash
    );
    drawRealisticLeg(
      ctx,
      2.1,
      -15.0,
      3.9,
      0,
      pantsHi,
      leatherHi,
      leatherDark,
      3.1,
      2.5,
      '#8b5a34',
      hitFlash
    );
  }

  // Upper body transform anchored at waist/hips (0, -14.5)
  ctx.save();
  ctx.translate(0, -14.5 + breathLift);
  ctx.rotate(bodyLean);
  ctx.translate(0, 14.5);

  // 2. Short fantasy cape / half-cloak fluttering gently behind shoulders
  if (isGuard) {
    drawRealisticCloak(
      ctx,
      -4.2,
      -26.2,
      -11.2 - cloakWave * 0.7 - (isAttack ? 1.8 * (1 - recoverLerp) : 0),
      -10.2,
      8.0,
      RTS_MATERIALS.blueMid,
      RTS_MATERIALS.blueDark,
      trim,
      hitFlash
    );
  } else {
    drawRealisticCloak(
      ctx,
      -3.8,
      -26.0,
      -10.2 - cloakWave * 0.85 - (isAttack ? 1.4 * (1 - recoverLerp) : 0),
      -11.8,
      7.4,
      RTS_MATERIALS.forestMid,
      RTS_MATERIALS.forestDark,
      trim,
      hitFlash
    );
  }

  // 3. Detailed angled quiver with visible feathered arrows peeking above shoulder
  drawRealisticQuiver(
    ctx,
    isGuard ? -6.2 : -5.6,
    isGuard ? -21.2 : -20.5,
    -0.44,
    isGuard ? 4.8 : 4.2,
    isGuard ? 11.4 : 10.2,
    isGuard ? 4 : 3,
    isGuard ? 4.2 : 3.8,
    leatherMain,
    arrowFletch,
    trim,
    hitFlash
  );

  // 4. Back/far shoulder pauldron peeking behind chest
  if (isGuard) {
    drawRealisticPauldron(
      ctx,
      4.4,
      -26.0,
      3.5,
      2.6,
      2,
      RTS_MATERIALS.steelMid,
      RTS_MATERIALS.steelLight,
      RTS_MATERIALS.steelDark,
      trim,
      hitFlash
    );
  }

  // 5. Layered Torso Armor (distinct chestplate vs ranger leather jerkin)
  if (isGuard) {
    // Royal-blue guard surcoat skirt/tabard beneath waist belt
    drawTaperedTorso(ctx, -20.2, -13.0, 4.6, 4.2, RTS_MATERIALS.blueMid, RTS_MATERIALS.blueLight, RTS_MATERIALS.blueDark, hitFlash);
    // Dark leather gambeson under-layer
    drawTaperedTorso(ctx, -27.2, -15.4, 5.2, 4.2, leatherDark, leatherMain, '#1e120a', hitFlash);
    // Substantial muted-steel cuirass breastplate
    drawTaperedTorso(ctx, -26.8, -17.6, 4.8, 3.8, RTS_MATERIALS.steelMid, RTS_MATERIALS.steelLight, RTS_MATERIALS.steelDark, hitFlash);
    // Subtle engraved bronze guard chevron filigree on breastplate
    drawArmorFiligree(ctx, 0.4, -25.4, 3.3, 6.4, trim, hitFlash);
    // Heavy engraved belt with brass buckle & dual equipment pouches
    drawEngravedBelt(ctx, -5.0, -16.8, 10.0, 2.2, leatherDark, trim, hitFlash, 'both');
  } else {
    // Layered forest-green ranger tunic
    drawTaperedTorso(ctx, -27.0, -14.2, 4.6, 4.0, tunicMain, tunicHi, tunicDark, hitFlash);
    // Stitched natural-leather chest jerkin / brigandine vest
    drawTaperedTorso(ctx, -26.2, -17.4, 4.2, 3.5, leatherMain, leatherHi, leatherDark, hitFlash);
    if (!hitFlash) {
      // Diagonal quiver strap across chest + leather vest lacing
      ctx.strokeStyle = leatherDark;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.0, -25.2);
      ctx.lineTo(3.8, -17.8);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(-0.5, -22.2, 1.3, 1.3);
      // Crossed cord lacing on jerkin front
      ctx.strokeStyle = RTS_MATERIALS.linenMid;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0.8, -24.4);
      ctx.lineTo(2.4, -23.0);
      ctx.moveTo(2.4, -24.4);
      ctx.lineTo(0.8, -23.0);
      ctx.moveTo(0.8, -21.6);
      ctx.lineTo(2.4, -20.2);
      ctx.stroke();
      // Shared Tower Guard royal-blue neck scarf / mantle clasp
      ctx.fillStyle = RTS_MATERIALS.blueMid;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.roundRect(-3.8, -27.4, 8.2, 2.1, 0.9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(1.2, -26.3, 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Engraved ranger belt with hollow brass buckle & side pouch
    drawEngravedBelt(ctx, -4.6, -16.8, 9.2, 2.0, leatherDark, trim, hitFlash, 'left');
  }

  // 6. Chibi JRPG Head with expressive eyes, nose, brows, mouth, hair & distinct headgear
  const headTilt = isWindup ? -0.05 * drawAmount : isAttack ? -0.04 * (1 - recoverLerp) : breath * 0.015;
  ctx.save();
  ctx.translate(0.7, -27.8);
  ctx.rotate(headTilt);
  ctx.translate(-0.7, 27.8);

  drawRealisticHead(
    ctx,
    0.8,
    -31.6,
    2.95,
    3.25,
    RTS_MATERIALS.skin,
    RTS_MATERIALS.skinShadow,
    isGuard ? RTS_MATERIALS.steelDark : RTS_MATERIALS.forestDark,
    hitFlash
  );

  if (!hitFlash) {
    if (isGuard) {
      // Dark espresso swept bangs peeking cleanly underneath the open guard helm
      ctx.fillStyle = '#312628';
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-2.8, -33.2);
      ctx.lineTo(-0.4, -32.2);
      ctx.lineTo(1.2, -33.4);
      ctx.lineTo(3.2, -31.8);
      ctx.lineTo(4.6, -33.6);
      ctx.quadraticCurveTo(0.8, -35.8, -2.8, -33.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Warm chestnut ranger hair bangs peeking out beneath the hood
      ctx.fillStyle = '#5c3a21';
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-3.0, -33.4);
      ctx.lineTo(0.4, -32.1);
      ctx.lineTo(2.0, -33.6);
      ctx.lineTo(3.8, -32.0);
      ctx.lineTo(4.9, -34.0);
      ctx.quadraticCurveTo(1.2, -36.2, -3.0, -33.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#9c6b42';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-0.6, -34.1);
      ctx.quadraticCurveTo(1.2, -34.8, 3.0, -33.8);
      ctx.stroke();
    }
  }

  if (isGuard) {
    drawGuardOpenHelm(ctx, 0.2, -32.0, hitFlash);
  } else {
    drawDetailedHood(
      ctx,
      -0.3,
      -32.3,
      6.15,
      RTS_MATERIALS.forestMid,
      RTS_MATERIALS.forestLight,
      RTS_MATERIALS.forestDark,
      trim,
      hitFlash
    );
    // Tiny sculpted ranger leaf/gold clasp feather along hood side
    if (!hitFlash) {
      ctx.fillStyle = RTS_MATERIALS.linenLight;
      ctx.strokeStyle = RTS_INK;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-3.5, -35.6);
      ctx.quadraticCurveTo(-7.2, -39.2, -9.2, -36.4);
      ctx.quadraticCurveTo(-6.2, -36.2, -3.2, -34.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(-3.2, -34.8, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 7. Near/outer shoulder pauldron (layered leather for Ranger, twin-lame steel for Guard)
  if (isGuard) {
    drawRealisticPauldron(
      ctx,
      -3.8,
      -25.8,
      3.9,
      2.8,
      2,
      RTS_MATERIALS.steelMid,
      RTS_MATERIALS.steelLight,
      RTS_MATERIALS.steelDark,
      trim,
      hitFlash
    );
  } else {
    drawRealisticPauldron(
      ctx,
      -3.6,
      -25.6,
      3.4,
      2.3,
      1,
      leatherHi,
      '#d49c6a',
      leatherDark,
      trim,
      hitFlash
    );
  }

  // 8. Aimed Bow & Synchronized Two-Arm Archery Rig
  // Both hands are computed in the exact bow aim coordinate space so neither weapon nor hands EVER detach!
  const aimPivotX = 1.6;
  const aimPivotY = -23.4;

  ctx.save();
  ctx.translate(aimPivotX, aimPivotY);
  ctx.rotate(effectiveAimAngle);

  // Bow geometry (distinct silhouettes: agile curved yew recurve vs heavier composite steel-backed war-bow)
  const baseLimbLen = isGuard ? 12.2 : 11.2;
  const limbLen = hasEagleEye ? baseLimbLen + 2.4 : baseLimbLen;
  const bowX = isGuard ? 9.6 : 9.2;
  const bowFlex = drawAmount * (hasRapid ? 1.9 : 1.45);
  const bowCurveX = bowX + (isGuard ? 5.6 : 5.2) - bowFlex * 0.18;
  const gripX = bowX + (isGuard ? 2.5 : 2.3);
  const gripY = 0;
  const tipX = bowX - 0.6 - bowFlex;

  // String pull point in aim-frame coordinates
  const maxPull = hasRapid ? 8.2 : isGuard ? 7.6 : 7.0;
  const stringRestX = tipX - 0.6;
  const stringPullX = stringRestX - drawAmount * maxPull;

  // Helper: convert body-frame shoulder anchor into rotated aim frame so shoulders stay pinned to torso
  const toAim = (bx: number, by: number): [number, number] => {
    const dx = bx - aimPivotX;
    const dy = by - aimPivotY;
    const c = Math.cos(-effectiveAimAngle);
    const s = Math.sin(-effectiveAimAngle);
    return [dx * c - dy * s, dx * s + dy * c];
  };

  // Lead bow arm (far arm gripping bow riser handle directly!)
  const [bowShoulderX, bowShoulderY] = toAim(2.6, -24.4);
  const bowElbowX = bowShoulderX * 0.45 + gripX * 0.55 - 0.4;
  const bowElbowY = bowShoulderY * 0.45 + gripY * 0.55 + (isWindup ? 2.0 : 2.8);
  drawRealisticArm(
    ctx,
    bowShoulderX,
    bowShoulderY,
    bowElbowX,
    bowElbowY,
    gripX - 0.4,
    gripY,
    tunicDark,
    isGuard ? RTS_MATERIALS.steelMid : leatherMain,
    gloveColor,
    isGuard ? 2.45 : 2.2,
    hitFlash
  );

  // Overcharge energy arc around bow (ready shimmer or bright active pulse)
  if (hasOvercharge && (overchargeReady || isOvercharged)) {
    const pulse = isOvercharged
      ? 0.72 + Math.sin(time * 18) * 0.25
      : 0.28 + Math.sin(time * 6) * 0.14;
    ctx.save();
    ctx.strokeStyle = isOvercharged
      ? `rgba(253, 224, 71, ${pulse.toFixed(2)})`
      : `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
    ctx.lineWidth = isOvercharged ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.arc(bowX - 1, 0, isOvercharged ? limbLen + 1.8 : limbLen + 0.5, -1.08, 1.08);
    ctx.stroke();
    ctx.restore();
  }

  // Distinct Bow Stave (wood grain/recurve vs composite steel-backed war-bow)
  const staveOutlineW = isGuard ? 4.0 : 3.5;
  const staveMainW = isGuard ? 2.5 : 2.1;
  const staveColor = hitFlash
    ? '#ffffff'
    : hasEagleEye
      ? '#eab308'
      : hasRapid
        ? '#f59e0b'
        : isGuard
          ? '#6b4326'
          : RTS_MATERIALS.woodLight;

  ctx.lineCap = 'round';
  ctx.strokeStyle = RTS_INK;
  ctx.lineWidth = staveOutlineW;
  ctx.beginPath();
  ctx.moveTo(tipX, -limbLen);
  ctx.quadraticCurveTo(bowCurveX, 0, tipX, limbLen);
  ctx.stroke();

  ctx.strokeStyle = staveColor;
  ctx.lineWidth = staveMainW;
  ctx.beginPath();
  ctx.moveTo(tipX, -limbLen);
  ctx.quadraticCurveTo(bowCurveX, 0, tipX, limbLen);
  ctx.stroke();

  if (!hitFlash) {
    // Sunlit inner limb bevel
    ctx.strokeStyle = hasEagleEye ? '#fef08a' : isGuard ? '#b08968' : '#d6a46c';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(tipX + 0.6, -limbLen * 0.72);
    ctx.quadraticCurveTo(bowCurveX - 0.5, 0, tipX + 0.6, limbLen * 0.72);
    ctx.stroke();

    // Guard war-bow steel/brass limb reinforcement bands
    if (isGuard) {
      ctx.strokeStyle = hasEagleEye ? '#fef08a' : RTS_MATERIALS.steelLight;
      ctx.lineWidth = 2.0;
      for (const sgn of [-1, 1]) {
        const bx = (tipX + bowCurveX) * 0.5 + 0.2;
        const by = sgn * limbLen * 0.5;
        ctx.beginPath();
        ctx.moveTo(bx - 1.1, by);
        ctx.lineTo(bx + 1.1, by);
        ctx.stroke();
      }
    }

    // Recurve horn/ivory/brass bow tips (amplified for Rapid Fire & Eagle Eye)
    const tipColor = hasEagleEye ? '#fef08a' : hasRapid ? '#e2e8f0' : RTS_MATERIALS.linenLight;
    ctx.strokeStyle = tipColor;
    ctx.lineWidth = hasEagleEye || hasRapid ? 1.6 : 1.25;
    const tipFlare = hasEagleEye || hasRapid ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(tipX, -limbLen);
    ctx.lineTo(tipX - tipFlare, -limbLen - 1.8);
    ctx.moveTo(tipX, limbLen);
    ctx.lineTo(tipX - tipFlare, limbLen + 1.8);
    ctx.stroke();

    // Leather-wrapped bow riser grip visibly encircling the lead hand
    ctx.fillStyle = leatherDark;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.7;
    ctx.fillRect(gripX - 1.1, -2.6, 2.3, 5.2);
    ctx.strokeRect(gripX - 1.1, -2.6, 2.3, 5.2);
  }

  // Bowstring attached cleanly to bow tips & drawing hand nock point
  ctx.strokeStyle = isOvercharged ? '#fef08a' : '#e2e8f0';
  ctx.lineWidth = isOvercharged ? 1.35 : 0.95;
  ctx.beginPath();
  ctx.moveTo(tipX, -limbLen + 0.3);
  ctx.lineTo(stringPullX, 0);
  ctx.lineTo(tipX, limbLen - 0.3);
  ctx.stroke();

  // Compute drawing hand target across Idle / Prepare (reach to quiver) / Draw / Release follow-through / Recovery
  const [drawShoulderX, drawShoulderY] = toAim(-1.9, -23.8);
  const [quiverHandX, quiverHandY] = toAim(isGuard ? -6.2 : -5.6, -26.2);
  const [idleHandX, idleHandY] = toAim(-0.8, -19.2);

  let drawHandX = idleHandX;
  let drawHandY = idleHandY;
  let drawElbowOffsetY = 2.4;

  if (isWindup) {
    if (windupProg < 0.28) {
      // Phase 1: reach back toward quiver & bring arrow smoothly onto the bowstring
      const p = windupProg / 0.28;
      if (p < 0.45) {
        const q = p / 0.45;
        drawHandX = idleHandX + (quiverHandX - idleHandX) * q;
        drawHandY = idleHandY + (quiverHandY - idleHandY) * q;
        drawElbowOffsetY = -1.6;
      } else {
        const q = (p - 0.45) / 0.55;
        drawHandX = quiverHandX + (stringPullX - quiverHandX) * q;
        drawHandY = quiverHandY + (0 - quiverHandY) * q;
        drawElbowOffsetY = -2.2 * (1 - q) - 1.2 * q;
      }
    } else {
      // Phase 2: steady cheek-anchor full draw pulling the bowstring straight back
      drawHandX = stringPullX;
      drawHandY = 0;
      drawElbowOffsetY = -2.0;
    }
  } else if (isAttack) {
    if (releaseProg < 0.34) {
      // Crisp follow-through flick slightly back and up after string snaps forward
      const snap = Math.sin((releaseProg / 0.34) * Math.PI * 0.5);
      drawHandX = stringRestX - maxPull * 0.72 - 2.6 * snap;
      drawHandY = -2.2 * snap;
      drawElbowOffsetY = -2.8;
    } else {
      // Smooth recovery returning drawing hand cleanly down to relaxed idle position
      const r = (releaseProg - 0.34) / 0.66;
      const startX = stringRestX - maxPull * 0.72 - 2.6;
      const startY = -2.2;
      drawHandX = startX + (idleHandX - startX) * r;
      drawHandY = startY + (idleHandY - startY) * r;
      drawElbowOffsetY = -2.8 + 5.2 * r;
    }
  }

  // Nocked arrow on bowstring during draw (reflects Flame / Frost / Heavy / Overcharge upgrades!)
  if (isWindup && windupProg >= 0.20) {
    const arrowLen = isGuard ? 15.8 : 14.8;
    const nockX = windupProg < 0.28 ? drawHandX : stringPullX;
    const nockY = windupProg < 0.28 ? drawHandY : 0;
    const tipArrowX = nockX + arrowLen;
    const shaftColor = hitFlash
      ? '#ffffff'
      : elem === 'flame'
        ? '#451a03'
        : elem === 'frost'
          ? '#0284c7'
          : hasHeavy
            ? '#334155'
            : '#c29b61';
    const headColor = hitFlash
      ? '#ffffff'
      : elem === 'flame'
        ? '#fb923c'
        : elem === 'frost'
          ? '#7dd3fc'
          : isOvercharged
            ? '#fde047'
            : hasHeavy
              ? '#94a3b8'
              : '#e2e8f0';

    // Feathered fletching at nock
    if (!hitFlash) {
      ctx.fillStyle = arrowFletch;
      ctx.beginPath();
      ctx.moveTo(nockX + 0.4, nockY);
      ctx.lineTo(nockX - 2.4, nockY - 2.1);
      ctx.lineTo(nockX + 2.4, nockY - 1.1);
      ctx.lineTo(nockX + 0.4, nockY);
      ctx.lineTo(nockX + 2.4, nockY + 1.1);
      ctx.lineTo(nockX - 2.4, nockY + 2.1);
      ctx.closePath();
      ctx.fill();
    }

    // Arrow shaft
    ctx.strokeStyle = shaftColor;
    ctx.lineWidth = hasHeavy ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(nockX, nockY);
    ctx.lineTo(tipArrowX, 0);
    ctx.stroke();

    // Detailed arrowhead (broadhead for Heavy, diamond for Frost, flaming tip for Flame)
    ctx.fillStyle = headColor;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(tipArrowX + (hasHeavy ? 4.2 : 3.4), 0);
    ctx.lineTo(tipArrowX - (hasHeavy ? 1.8 : 0.8), hasHeavy ? -3.4 : -2.1);
    ctx.lineTo(tipArrowX - (hasHeavy ? 0.4 : 0.2), 0);
    ctx.lineTo(tipArrowX - (hasHeavy ? 1.8 : 0.8), hasHeavy ? 3.4 : 2.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (elem === 'flame' && !hitFlash) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(tipArrowX + 1.2, 0, 2.0 + Math.sin(time * 24) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (elem === 'frost' && !hitFlash) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(tipArrowX + 1.0, 0, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isAttack && releaseProg < 0.6) {
    // Crisp bowstring snap & release energy spark synced to the launched projectile
    const snapAlpha = (1 - releaseProg / 0.6) * 0.92;
    ctx.strokeStyle =
      elem === 'flame'
        ? `rgba(251, 146, 60, ${snapAlpha.toFixed(2)})`
        : elem === 'frost'
          ? `rgba(125, 211, 252, ${snapAlpha.toFixed(2)})`
          : isOvercharged
            ? `rgba(253, 224, 71, ${snapAlpha.toFixed(2)})`
            : `rgba(186, 230, 253, ${snapAlpha.toFixed(2)})`;
    ctx.lineWidth = hasRapid || isOvercharged ? 2.2 : 1.7;
    ctx.beginPath();
    ctx.arc(bowX + 1.5, 0, hasRapid ? 8.2 : 6.6, -0.82, 0.82);
    ctx.stroke();
    if (hasRapid || isOvercharged) {
      ctx.beginPath();
      ctx.arc(bowX + 5.2, 0, 6.0, -0.58, 0.58);
      ctx.stroke();
    }
  }

  // Near/drawing arm with forearm guard & leather glove pulling the bowstring / reaching quiver
  const drawElbowX = (drawShoulderX + drawHandX) * 0.5 - 1.9;
  const drawElbowY = (drawShoulderY + drawHandY) * 0.5 + drawElbowOffsetY;
  drawRealisticArm(
    ctx,
    drawShoulderX,
    drawShoulderY,
    drawElbowX,
    drawElbowY,
    drawHandX,
    drawHandY,
    tunicMain,
    isGuard ? RTS_MATERIALS.steelLight : leatherHi,
    gloveColor,
    isGuard ? 2.55 : 2.3,
    hitFlash
  );

  // Subtle grip fingers wrap over riser handle so bow looks naturally held inside hand
  if (!hitFlash) {
    ctx.fillStyle = gloveColor;
    ctx.strokeStyle = RTS_INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(gripX + 0.5, 0.2, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // bow aim frame
  ctx.restore(); // upper body lean frame
  ctx.restore(); // archer root
}

function drawTurretStructureGeometry(
  ctx: CanvasRenderingContext2D,
  archers: [TurretArcherSlot, TurretArcherSlot],
  time: number,
  hitFlash: boolean,
  isGhost: boolean,
  visuals?: TurretVisualFlags
) {
  const hasReinforced = Boolean(visuals?.hasReinforced) && !isGhost;
  const hasEagleEye = Boolean(visuals?.hasEagleEye) && !isGhost;

  const stoneMain = hitFlash ? '#ffffff' : '#475569';
  const stoneLight = hitFlash ? '#ffffff' : '#64748b';
  const stoneDark = hitFlash ? '#ffffff' : '#334155';
  const woodMain = hitFlash ? '#ffffff' : hasReinforced ? '#6c2e0e' : '#78350f';
  const woodLight = hitFlash ? '#ffffff' : hasReinforced ? '#9a4312' : '#b45309';
  const woodDark = hitFlash ? '#ffffff' : '#451a03';
  const ironMain = hitFlash ? '#ffffff' : '#334155';
  const ironLight = hitFlash ? '#ffffff' : '#94a3b8';

  // 1. Stone foundation plinth (Reinforced widens into an armored bastion base)
  if (hasReinforced) {
    drawFacetedRect(ctx, -31, -13, 62, 15, stoneMain, stoneLight, stoneDark, INK_DARK, 2.2);
    // Iron corner anchor plates & rivets
    for (const ax of [-31, 21]) {
      drawFacetedRect(ctx, ax, -14, 10, 16, ironMain, ironLight, '#0f172a', INK_DARK, 1.3);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ax + 2, -11, 2, 2);
      ctx.fillRect(ax + 6, -3, 2, 2);
    }
    // Lower stone tie-beam trim
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-10, -13);
    ctx.lineTo(-10, 2);
    ctx.moveTo(10, -13);
    ctx.lineTo(10, 2);
    ctx.stroke();
  } else {
    drawFacetedRect(ctx, -25, -11, 50, 13, stoneMain, stoneLight, stoneDark, INK_DARK, 2);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, -11);
    ctx.lineTo(-9, 2);
    ctx.moveTo(9, -11);
    ctx.lineTo(9, 2);
    ctx.stroke();
  }

  // 2. Timber support posts (Reinforced uses visibly thicker legs + iron straps)
  const postInkW = hasReinforced ? 8.2 : 5.4;
  const postWoodW = hasReinforced ? 5.6 : 3.4;
  const botX = hasReinforced ? 20 : 17;
  const topX = hasReinforced ? 17.5 : 15;
  const postBotY = hasReinforced ? -13 : -11;

  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = postInkW;
  ctx.beginPath();
  ctx.moveTo(-botX, postBotY);
  ctx.lineTo(-topX, -56);
  ctx.moveTo(botX, postBotY);
  ctx.lineTo(topX, -56);
  ctx.stroke();

  ctx.strokeStyle = woodMain;
  ctx.lineWidth = postWoodW;
  ctx.beginPath();
  ctx.moveTo(-botX, postBotY);
  ctx.lineTo(-topX, -56);
  ctx.moveTo(botX, postBotY);
  ctx.lineTo(topX, -56);
  ctx.stroke();

  if (hasReinforced) {
    // Forged steel diagonal side buttress struts
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(-25, -13);
    ctx.lineTo(-19, -33);
    ctx.moveTo(25, -13);
    ctx.lineTo(19, -33);
    ctx.stroke();
    ctx.strokeStyle = ironLight;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-25, -13);
    ctx.lineTo(-19, -33);
    ctx.moveTo(25, -13);
    ctx.lineTo(19, -33);
    ctx.stroke();
  }

  // Diagonal X-bracing (Reinforced uses heavier cross-beams + iron gusset brackets)
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = hasReinforced ? 5.6 : 4.2;
  ctx.beginPath();
  ctx.moveTo(-(botX - 1), -13);
  ctx.lineTo(topX, -34);
  ctx.moveTo(botX - 1, -13);
  ctx.lineTo(-topX, -34);
  ctx.moveTo(-topX, -34);
  ctx.lineTo(topX - 1, -55);
  ctx.moveTo(topX, -34);
  ctx.lineTo(-(topX - 1), -55);
  ctx.stroke();

  ctx.strokeStyle = woodLight;
  ctx.lineWidth = hasReinforced ? 3.2 : 2.2;
  ctx.beginPath();
  ctx.moveTo(-(botX - 1), -13);
  ctx.lineTo(topX, -34);
  ctx.moveTo(botX - 1, -13);
  ctx.lineTo(-topX, -34);
  ctx.moveTo(-topX, -34);
  ctx.lineTo(topX - 1, -55);
  ctx.moveTo(topX, -34);
  ctx.lineTo(-(topX - 1), -55);
  ctx.stroke();

  if (hasReinforced) {
    // Iron joint brackets & mid rivets on cross-bracing
    for (const [gx, gy] of [
      [-18, -22],
      [18, -22],
      [-16, -45],
      [16, -45],
      [0, -23.5],
      [0, -45],
    ]) {
      ctx.fillStyle = ironMain;
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 0.9;
      ctx.fillRect(gx - 3, gy - 3, 6, 6);
      ctx.strokeRect(gx - 3, gy - 3, 6, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx - 1, gy - 1, 2, 2);
    }
  }

  // Mid horizontal beam & iron-banded crest plate
  if (hasReinforced) {
    drawFacetedRect(ctx, -23, -37.5, 46, 8, ironMain, ironLight, '#0f172a', INK_DARK, 1.5);
    drawFacetedRect(ctx, -18, -36, 36, 5, woodMain, woodLight, woodDark, INK_DARK, 1);
    drawFacetedRect(ctx, -9, -42, 18, 16, '#1e3a8a', '#3b82f6', '#172554', '#fbbf24', 2.2);
    // Steel chevron across crest plate
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -36);
    ctx.lineTo(0, -31);
    ctx.lineTo(4, -36);
    ctx.stroke();
  } else {
    drawFacetedRect(ctx, -19, -36, 38, 5.5, woodMain, woodLight, woodDark, INK_DARK, 1.2);
    drawFacetedRect(ctx, -7, -40, 14, 13, '#1e3a8a', '#3b82f6', '#172554', '#f59e0b', 2);
  }

  // 3. Elevated timber platform deck (Reinforced deepens deck; Eagle Eye adds observation wings)
  const deckHalfW = hasReinforced ? 30 : 26;
  const deckTopY = hasReinforced ? -62 : -61;
  const deckH = hasReinforced ? 9 : 7;

  if (hasEagleEye) {
    // Extended angled brass-trimmed observation wing struts under the deck
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-deckHalfW + 6, deckTopY + deckH + 7);
    ctx.lineTo(-deckHalfW - 6, deckTopY + 3);
    ctx.moveTo(deckHalfW - 6, deckTopY + deckH + 7);
    ctx.lineTo(deckHalfW + 6, deckTopY + 3);
    ctx.stroke();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-deckHalfW + 6, deckTopY + deckH + 7);
    ctx.lineTo(-deckHalfW - 6, deckTopY + 3);
    ctx.moveTo(deckHalfW - 6, deckTopY + deckH + 7);
    ctx.lineTo(deckHalfW + 6, deckTopY + 3);
    ctx.stroke();
    // Extended marksman wing deck plates
    drawFacetedRect(ctx, -deckHalfW - 8, deckTopY, 10, 5.5, '#78350f', '#d97706', '#451a03', INK_DARK, 1.2);
    drawFacetedRect(ctx, deckHalfW - 2, deckTopY, 10, 5.5, '#78350f', '#d97706', '#451a03', INK_DARK, 1.2);
  }

  drawFacetedRect(ctx, -deckHalfW, deckTopY, deckHalfW * 2, deckH, woodMain, woodLight, woodDark, INK_DARK, hasReinforced ? 1.8 : 1.5);
  if (hasReinforced) {
    // Double forged steel fascia strap & corner rivets around deck
    ctx.fillStyle = ironMain;
    ctx.fillRect(-deckHalfW + 1, deckTopY + 2, deckHalfW * 2 - 2, 2.6);
    ctx.fillStyle = '#e2e8f0';
    for (let rx = -deckHalfW + 4; rx <= deckHalfW - 4; rx += 10) {
      ctx.fillRect(rx - 0.8, deckTopY + 2.4, 1.8, 1.8);
    }
  }

  // Rear guard rail behind archers
  ctx.fillStyle = woodDark;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = hasReinforced ? 1.3 : 1;
  ctx.fillRect(-(deckHalfW - 3), deckTopY - (hasReinforced ? 7.5 : 6), (deckHalfW - 3) * 2, hasReinforced ? 7.5 : 6);
  ctx.strokeRect(-(deckHalfW - 3), deckTopY - (hasReinforced ? 7.5 : 6), (deckHalfW - 3) * 2, hasReinforced ? 7.5 : 6);

  if (hasEagleEye) {
    // Twin brass marksman rangefinder sight-vanes on outer deck rails
    for (const sx of [-deckHalfW - 4, deckHalfW + 4]) {
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, deckTopY);
      ctx.lineTo(sx, deckTopY - 12);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, deckTopY);
      ctx.lineTo(sx, deckTopY - 12);
      ctx.stroke();
      // Small brass aiming ring atop vane
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(sx, deckTopY - 13.5, 2.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 4. Two visible archers standing side-by-side on the elevated platform
  if (!isGhost) {
    const archerX = hasReinforced ? 11.5 : 10;
    drawTurretArcher(ctx, -archerX, deckTopY, archers[0], time, hitFlash, visuals, 0);
    drawTurretArcher(ctx, archerX, deckTopY, archers[1], time, hitFlash, visuals, 1);
  } else {
    // Simplified ghost silhouettes for placement preview
    for (const ax of [-10, 10]) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.beginPath();
      ctx.roundRect(ax - 4.5, -74, 9, 13, 2);
      ctx.arc(ax, -78, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Front parapet shield wall (merlons frame the archers clearly)
  if (hasReinforced) {
    // Taller armored stone-and-steel merlons & heavy corner bollards
    drawFacetedRect(ctx, -29, deckTopY - 8.5, 10, 12, stoneMain, stoneLight, stoneDark, INK_DARK, 1.3);
    drawFacetedRect(ctx, -5, deckTopY - 7.5, 10, 11, stoneMain, stoneLight, stoneDark, INK_DARK, 1.3);
    drawFacetedRect(ctx, 19, deckTopY - 8.5, 10, 12, stoneMain, stoneLight, stoneDark, INK_DARK, 1.3);
    // Riveted iron armor plates across parapet shield faces
    ctx.fillStyle = ironLight;
    for (const px of [-26, -2, 22]) {
      ctx.fillRect(px, deckTopY - 6, 4, 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px + 1.2, deckTopY - 1.5, 1.8, 1.8);
      ctx.fillStyle = ironLight;
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-27, deckTopY, 54, 2.4);
  } else {
    drawFacetedRect(ctx, -24, -67, 8, 9, stoneMain, stoneLight, stoneDark, INK_DARK, 1);
    drawFacetedRect(ctx, -4, -66, 8, 8, stoneMain, stoneLight, stoneDark, INK_DARK, 1);
    drawFacetedRect(ctx, 16, -67, 8, 9, stoneMain, stoneLight, stoneDark, INK_DARK, 1);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-23, -61, 46, 2.2);
  }

  // 6. Eagle Eye prominent precision targeting scope & winged eagle ornament (tracks aim!)
  if (hasEagleEye) {
    const scopeBaseY = hasReinforced ? deckTopY - 8 : -66;
    const avgAim = (archers[0].aimAngle + archers[1].aimAngle) * 0.5;
    const scopeFacing = archers[0].facing;

    ctx.save();
    ctx.translate(0, scopeBaseY);

    // Brass swivel stanchion post
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-2.5, -16, 5, 16);
    ctx.strokeRect(-2.5, -16, 5, 16);

    // Spread golden eagle wings precision ornament framing the scope
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f59e0b';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    // Left wing
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.lineTo(-12.5, -20);
    ctx.lineTo(-9.5, -14.5);
    ctx.lineTo(-12, -12.5);
    ctx.lineTo(-2.5, -9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right wing
    ctx.beginPath();
    ctx.moveTo(2, -13);
    ctx.lineTo(12.5, -20);
    ctx.lineTo(9.5, -14.5);
    ctx.lineTo(12, -12.5);
    ctx.lineTo(2.5, -9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Precision brass spyglass / eagle targeting scope oriented toward target
    ctx.save();
    ctx.translate(0, -15);
    ctx.scale(scopeFacing, 1);
    ctx.rotate(avgAim * 0.6);
    // Tube
    ctx.fillStyle = '#ca8a04';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-7, -3, 15, 6);
    ctx.strokeRect(-7, -3, 15, 6);
    // Eyepiece collar
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8.5, -2.5, 2.5, 5);
    // Flared brass objective lens bell
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(6.5, -4, 3.8, 8);
    ctx.strokeRect(6.5, -4, 3.8, 8);
    // Gleaming precision glass lens
    const lensPulse = 0.72 + Math.sin(time * 5) * 0.28;
    ctx.fillStyle = `rgba(110, 231, 183, ${lensPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(10.3, 0, 1.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}

function drawPlayerTurret(
  ctx: CanvasRenderingContext2D,
  turret: PlayerTurretEntity,
  groundY: number,
  time: number,
  isSelected: boolean
) {
  const baseY = groundY + turret.laneY;
  const isDestroyed = turret.isDestroyed;
  const destroyProgress = isDestroyed
    ? Math.min(1, 1 - Math.max(0, turret.destructionTimer) / 0.55)
    : 0;
  const hitFlash = turret.hitFlashTimer > 0;
  const hasReinforced = turret.upgrades.includes('reinforced_tower');
  const hasEagleEye = turret.upgrades.includes('eagle_eye');
  const hasRapidFire = turret.upgrades.includes('rapid_fire');
  const hasOvercharge = turret.upgrades.includes('overcharge');
  const isOvercharged = turret.overchargeTimer > 0 && !isDestroyed;
  const overchargeReady =
    hasOvercharge && turret.overchargeTimer <= 0 && turret.overchargeCooldown <= 0 && !isDestroyed;
  const visuals: TurretVisualFlags = {
    hasReinforced,
    hasEagleEye,
    hasRapidFire,
    hasOvercharge,
    isOvercharged,
    overchargeReady,
    elementalType: turret.elementalType,
    hasHeavy: turret.upgrades.includes('heavy_arrows'),
  };

  ctx.save();
  ctx.translate(turret.x, baseY);

  // Selected turret range & ground highlight ring (reflects Eagle Eye & synergies)
  if (isSelected && !isDestroyed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
    ctx.fillStyle = 'rgba(251, 191, 36, 0.04)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 0, turret.attackRange, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const selPulse = 1 + Math.sin(time * 5) * 0.035;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, turret.radius * 1.48 * selPulse, 9.5 * selPulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground contact shadow (slightly wider when Reinforced)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 3, hasReinforced ? 35 : 30, hasReinforced ? 7.6 : 6.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Overcharge active glowing aura pulse around tower (does NOT redesign structure)
  if (isOvercharged) {
    const ocPulse = 0.34 + Math.sin(time * 14) * 0.14;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${(ocPulse + 0.25).toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -34, hasReinforced ? 38 : 34, 49, 0, 0, Math.PI * 2);
    ctx.stroke();
    const grad = ctx.createRadialGradient(0, -38, 6, 0, -38, 44);
    grad.addColorStop(0, `rgba(253, 224, 71, ${(ocPulse * 0.52).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -38, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Spawn or upgrade flash highlight ring
  if ((turret.spawnGlowTimer > 0 || turret.upgradeFlashTimer > 0) && !isDestroyed) {
    const a = Math.max(turret.spawnGlowTimer / 0.5, turret.upgradeFlashTimer / 0.45);
    ctx.strokeStyle =
      turret.upgradeFlashTimer > 0
        ? `rgba(251, 191, 36, ${a.toFixed(2)})`
        : `rgba(56, 189, 248, ${a.toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, turret.radius * (1.2 + (1 - a) * 0.55), 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (isDestroyed) {
    ctx.globalAlpha = Math.max(0, 1 - destroyProgress);
    ctx.translate(0, destroyProgress * 16);
    ctx.rotate(-destroyProgress * 0.22);
  }

  drawTurretStructureGeometry(ctx, turret.archers, time, hitFlash, false, visuals);

  // Brief Arrow Barrage release arc flash (no structural modification)
  if (!isDestroyed && turret.barrageBurstFlashTimer > 0) {
    const bf = turret.barrageBurstFlashTimer / 0.35;
    ctx.save();
    ctx.strokeStyle = `rgba(253, 224, 71, ${(bf * 0.88).toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -70, 29 * (1 - bf * 0.32), Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  }

  // Health bar above living turret (wider when Reinforced, higher when Eagle Eye scope is present)
  if (!isDestroyed) {
    const hpRatio = Math.max(0, Math.min(1, turret.hp / Math.max(1, turret.maxHp)));
    const barW = hasReinforced ? 58 : 48;
    const barH = 5;
    const barY = hasEagleEye ? -104 : -98;
    ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
    ctx.fillRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = hpRatio > 0.35 ? (hasReinforced ? '#fbbf24' : '#38bdf8') : '#f59e0b';
    ctx.fillRect(-barW / 2, barY, barW * hpRatio, barH);
  }

  ctx.restore();
}

function drawConstructionZoneHighlight(
  ctx: CanvasRenderingContext2D,
  preview: TurretPlacementPreview,
  groundY: number,
  time: number
) {
  const zoneW = Math.max(20, preview.zoneMaxX - preview.zoneMinX);
  const pulse = 0.14 + Math.sin(time * 4) * 0.04;
  const baseY = groundY + ARCHER_TURRET_CONFIG.laneY;

  ctx.save();
  ctx.fillStyle = `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
  ctx.fillRect(preview.zoneMinX, baseY - 12, zoneW, 24);

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(preview.zoneMinX, baseY - 12, zoneW, 24);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawTurretPlacementPreview(
  ctx: CanvasRenderingContext2D,
  preview: TurretPlacementPreview,
  groundY: number,
  time: number
) {
  const baseY = groundY + ARCHER_TURRET_CONFIG.laneY;
  const color = preview.valid ? '#10b981' : '#ef4444';
  const fillSoft = preview.valid ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.18)';
  const ringPulse = 1 + Math.sin(time * 5) * 0.03;

  ctx.save();
  ctx.translate(preview.worldX, baseY);

  // Attack range ring (ARCHER_TURRET_CONFIG.attackRange)
  ctx.save();
  ctx.strokeStyle = preview.valid ? 'rgba(52, 211, 153, 0.48)' : 'rgba(248, 113, 113, 0.45)';
  ctx.fillStyle = preview.valid ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(0, 0, ARCHER_TURRET_CONFIG.attackRange, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Footprint base highlight
  ctx.fillStyle = fillSoft;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 2, ARCHER_TURRET_CONFIG.radius * 1.15 * ringPulse, 8 * ringPulse, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Translucent tower ghost
  ctx.save();
  ctx.globalAlpha = preview.valid ? 0.68 : 0.48;
  const dummySlot: TurretArcherSlot = {
    animState: 'idle',
    animTimer: 0,
    animDuration: 0.24,
    aimAngle: 0,
    facing: 1,
  };
  drawTurretStructureGeometry(ctx, [dummySlot, dummySlot], time, false, true);
  ctx.restore();

  // Subtle status tag above preview
  const label = preview.valid ? 'BUILD TURRET' : (preview.reason ?? 'INVALID').toUpperCase();
  ctx.font = '700 10px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-tw / 2, -104, tw, 18, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = preview.valid ? '#6ee7b7' : '#fca5a5';
  ctx.fillText(label, 0, -91.5);

  ctx.restore();
}

export function getSuggestedFrontlineCameraX(
  state: GameState,
  viewWorldWidth: number
): number {
  if (viewWorldWidth >= state.worldWidth - 10) return 0;

  const living = state.units.filter((u) => u.animState !== 'dying');
  let focusX = WORLD_CONFIG.PLAYER_SPAWN_X + viewWorldWidth * 0.16;

  if (living.length > 0) {
    const playerUnits = living.filter((u) => u.faction === 'player');
    const enemyUnits = living.filter((u) => u.faction === 'enemy');

    // Blend top-2 forward positions so a single flanker/assassin doesn't yank camera off the main battle
    const pXs = playerUnits.map((u) => u.x).sort((a, b) => b - a);
    const eXs = enemyUnits.map((u) => u.x).sort((a, b) => a - b);

    if (pXs.length > 0 && eXs.length > 0) {
      const leadPlayer = pXs.length >= 2 ? pXs[0] * 0.65 + pXs[1] * 0.35 : pXs[0];
      const leadEnemy = eXs.length >= 2 ? eXs[0] * 0.65 + eXs[1] * 0.35 : eXs[0];
      const gap = Math.abs(leadEnemy - leadPlayer);
      const clashFocus = (leadPlayer + leadEnemy) * 0.5;
      const advanceFocus = Math.min(
        clashFocus,
        leadPlayer + Math.min(viewWorldWidth * 0.24, Math.max(0, leadEnemy - leadPlayer) * 0.28)
      );

      // Smoothly transition from tracking the advancing player army to centering the active clash
      const engagementStart = viewWorldWidth * 0.85;
      const engagementFull = viewWorldWidth * 0.48;
      const clashWeight = Math.max(
        0,
        Math.min(1, (engagementStart - gap) / Math.max(40, engagementStart - engagementFull))
      );
      focusX = advanceFocus * (1 - clashWeight) + clashFocus * clashWeight;
    } else if (pXs.length > 0) {
      const leadPlayer = pXs.length >= 2 ? pXs[0] * 0.65 + pXs[1] * 0.35 : pXs[0];
      focusX = leadPlayer + viewWorldWidth * 0.14;
    } else if (eXs.length > 0) {
      const leadEnemy = eXs.length >= 2 ? eXs[0] * 0.65 + eXs[1] * 0.35 : eXs[0];
      focusX = leadEnemy - viewWorldWidth * 0.16;
    }
  } else {
    focusX = WORLD_CONFIG.PLAYER_FORTRESS_X + viewWorldWidth * 0.36;
  }

  return Math.max(
    0,
    Math.min(state.worldWidth - viewWorldWidth, focusX - viewWorldWidth * 0.5)
  );
}
