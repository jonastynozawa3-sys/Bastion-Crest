import React, { useEffect, useRef } from 'react';
import { PLAYER_TROOPS } from '../game/config';
import { createEmptyUnitSynergyModifiers } from '../game/synergies/effects';
import { drawPlayerTroopSprite } from '../game/troopRenderer';
import { TroopId, UnitEntity } from '../game/types';

export type GalleryTroopId = TroopId | 'skeleton_warrior';

interface PortraitFrameConfig {
  scale: number;
  offsetX: number;
  offsetY: number;
  glowColor: string;
  bgInner: string;
  bgOuter: string;
}

const DEFAULT_FRAME: PortraitFrameConfig = {
  scale: 1.72,
  offsetX: 0,
  offsetY: 30,
  glowColor: 'rgba(212, 170, 90, 0.24)',
  bgInner: '#212a38',
  bgOuter: '#0c1018',
};

const PORTRAIT_FRAMES: Partial<Record<GalleryTroopId, PortraitFrameConfig>> = {
  swordsman: { scale: 1.74, offsetX: -1, offsetY: 31, glowColor: 'rgba(96, 165, 250, 0.22)', bgInner: '#202f44', bgOuter: '#0b0f17' },
  spearman: { scale: 1.62, offsetX: -3, offsetY: 31, glowColor: 'rgba(103, 182, 224, 0.22)', bgInner: '#1e303f', bgOuter: '#0a1016' },
  archer: { scale: 1.76, offsetX: -1, offsetY: 30, glowColor: 'rgba(74, 222, 128, 0.2)', bgInner: '#1d3025', bgOuter: '#0a100c' },
  cavalry: { scale: 1.32, offsetX: 1, offsetY: 28, glowColor: 'rgba(245, 158, 11, 0.24)', bgInner: '#362418', bgOuter: '#0e0a07' },
  healer: { scale: 1.72, offsetX: -1, offsetY: 31, glowColor: 'rgba(52, 211, 153, 0.26)', bgInner: '#1a362e', bgOuter: '#091210' },
  assassin: { scale: 1.74, offsetX: 0, offsetY: 30, glowColor: 'rgba(167, 139, 250, 0.22)', bgInner: '#262038', bgOuter: '#0a0810' },
  mage: { scale: 1.62, offsetX: -2, offsetY: 32, glowColor: 'rgba(250, 204, 21, 0.26)', bgInner: '#282047', bgOuter: '#0b0916' },
  tank: { scale: 1.44, offsetX: -1, offsetY: 32, glowColor: 'rgba(148, 163, 184, 0.25)', bgInner: '#232c3b', bgOuter: '#0a0d13' },
  siege_engine: { scale: 1.18, offsetX: 2, offsetY: 25, glowColor: 'rgba(234, 152, 68, 0.24)', bgInner: '#342317', bgOuter: '#0d0906' },
  golem: { scale: 1.24, offsetX: 0, offsetY: 33, glowColor: 'rgba(56, 189, 248, 0.3)', bgInner: '#1d2d3a', bgOuter: '#090e12' },
  greatsword: { scale: 1.56, offsetX: -2, offsetY: 32, glowColor: 'rgba(244, 63, 94, 0.22)', bgInner: '#361b22', bgOuter: '#0e0709' },
  longbowman: { scale: 1.66, offsetX: -2, offsetY: 31, glowColor: 'rgba(96, 165, 250, 0.22)', bgInner: '#1c2c42', bgOuter: '#090e15' },

  berserker: { scale: 1.62, offsetX: -1, offsetY: 32, glowColor: 'rgba(239, 68, 68, 0.28)', bgInner: '#3b1b1d', bgOuter: '#0e0708' },
  blade_dancer: { scale: 1.68, offsetX: 0, offsetY: 30, glowColor: 'rgba(56, 189, 248, 0.26)', bgInner: '#173144', bgOuter: '#070e15' },
  fire_sorcerer: { scale: 1.62, offsetX: -2, offsetY: 32, glowColor: 'rgba(249, 115, 22, 0.32)', bgInner: '#3c1e12', bgOuter: '#0f0806' },
  stormcaller: { scale: 1.62, offsetX: -2, offsetY: 32, glowColor: 'rgba(250, 204, 21, 0.32)', bgInner: '#1c2a42', bgOuter: '#080c16' },
  druid: { scale: 1.6, offsetX: -2, offsetY: 32, glowColor: 'rgba(74, 222, 128, 0.3)', bgInner: '#183322', bgOuter: '#07100b' },
  crossbowman: { scale: 1.68, offsetX: -1, offsetY: 30, glowColor: 'rgba(212, 170, 90, 0.22)', bgInner: '#242b38', bgOuter: '#0b0e14' },
  frost_archer: { scale: 1.68, offsetX: -1, offsetY: 30, glowColor: 'rgba(125, 211, 252, 0.28)', bgInner: '#182e42', bgOuter: '#071018' },
  halberdier: { scale: 1.54, offsetX: -3, offsetY: 33, glowColor: 'rgba(203, 213, 225, 0.22)', bgInner: '#222b38', bgOuter: '#0a0e14' },
  spear_vanguard: { scale: 1.54, offsetX: -3, offsetY: 32, glowColor: 'rgba(96, 165, 250, 0.24)', bgInner: '#1d2d44', bgOuter: '#090e16' },
  bear_paws: { scale: 1.62, offsetX: -1, offsetY: 32, glowColor: 'rgba(234, 88, 12, 0.26)', bgInner: '#362119', bgOuter: '#0d0806' },
  dagger_pair: { scale: 1.72, offsetX: 0, offsetY: 30, glowColor: 'rgba(192, 132, 252, 0.26)', bgInner: '#2a1f3a', bgOuter: '#0b0812' },

  hammer_warrior: { scale: 1.5, offsetX: -2, offsetY: 33, glowColor: 'rgba(245, 158, 11, 0.25)', bgInner: '#30281f', bgOuter: '#0d0a07' },
  albion_crossbow: { scale: 1.64, offsetX: -1, offsetY: 30, glowColor: 'rgba(250, 204, 21, 0.24)', bgInner: '#272a36', bgOuter: '#0b0c12' },
  whispering_bow: { scale: 1.64, offsetX: -1, offsetY: 31, glowColor: 'rgba(56, 189, 248, 0.28)', bgInner: '#172d3d', bgOuter: '#070e14' },
  holy_staff: { scale: 1.6, offsetX: -2, offsetY: 32, glowColor: 'rgba(254, 240, 138, 0.3)', bgInner: '#362f1c', bgOuter: '#0e0c07' },
  kingmaker: { scale: 1.46, offsetX: -2, offsetY: 33, glowColor: 'rgba(250, 204, 21, 0.3)', bgInner: '#421925', bgOuter: '#0e0508' },
  executioner: { scale: 1.46, offsetX: -2, offsetY: 33, glowColor: 'rgba(225, 29, 72, 0.28)', bgInner: '#351820', bgOuter: '#0d0608' },
  paladin: { scale: 1.56, offsetX: -1, offsetY: 32, glowColor: 'rgba(251, 191, 36, 0.3)', bgInner: '#2e2b1d', bgOuter: '#0c0b07' },
  necromancer: { scale: 1.6, offsetX: -2, offsetY: 32, glowColor: 'rgba(45, 212, 191, 0.3)', bgInner: '#162d2b', bgOuter: '#060f0e' },
  ice_mage: { scale: 1.62, offsetX: -2, offsetY: 32, glowColor: 'rgba(125, 211, 252, 0.32)', bgInner: '#172d44', bgOuter: '#070f18' },
  battle_support: { scale: 1.38, offsetX: -2, offsetY: 35, glowColor: 'rgba(251, 191, 36, 0.32)', bgInner: '#3f1e24', bgOuter: '#0f0708' },
  stone_golem: { scale: 1.18, offsetX: 0, offsetY: 34, glowColor: 'rgba(56, 189, 248, 0.32)', bgInner: '#212b36', bgOuter: '#090c11' },
  holy_tank: { scale: 1.32, offsetX: -2, offsetY: 34, glowColor: 'rgba(254, 240, 138, 0.36)', bgInner: '#333022', bgOuter: '#0d0b07' },
  fire_siege: { scale: 1.15, offsetX: 2, offsetY: 27, glowColor: 'rgba(249, 115, 22, 0.34)', bgInner: '#3e1e12', bgOuter: '#0f0704' },
  skeleton_warrior: { scale: 1.72, offsetX: -1, offsetY: 30, glowColor: 'rgba(45, 212, 191, 0.32)', bgInner: '#142a2a', bgOuter: '#060d0e' },
};

const unitCache = new Map<GalleryTroopId, UnitEntity>();

function getMockPortraitUnit(troopId: GalleryTroopId): UnitEntity {
  const existing = unitCache.get(troopId);
  if (existing) return existing;

  const isSkeleton = troopId === 'skeleton_warrior';
  const def = isSkeleton ? PLAYER_TROOPS.swordsman : PLAYER_TROOPS[troopId];

  const unit: UnitEntity = {
    uid: 1,
    defId: def.id,
    faction: 'player',
    name: isSkeleton ? 'Skeleton Warrior' : def.name,
    x: 0,
    laneY: 0,
    movementLane: 0,
    preferredLaneY: 0,
    yOffset: 0,
    hp: isSkeleton ? 78 : def.maxHp,
    maxHp: isSkeleton ? 78 : def.maxHp,
    damage: isSkeleton ? 10 : def.damage,
    attackSpeed: isSkeleton ? 1.05 : def.attackSpeed,

    level: 1,

    baseMaxHp: isSkeleton ? 78 : def.maxHp,
    baseDamage: isSkeleton ? 10 : def.damage,
    baseAttackSpeed: isSkeleton ? 1.05 : def.attackSpeed,
    baseHealAmount: def.healAmount ?? 0,
    barracksLevel: 1,
    barracksHpBonusPct: 0,
    barracksDamageBonusPct: 0,
    relicHpBonusPct: 0,
    baseMoveSpeed: isSkeleton ? 76 : def.moveSpeed,
    baseArmor: isSkeleton ? 0.04 : def.armor,
    baseAttackRange: isSkeleton ? 34 : def.attackRange,
    baseSplashRadius: def.splashRadius,
    baseKnockbackForce: def.knockbackForce,
    baseKnockbackResistance: def.knockbackResistance,
    baseChargeCooldown: def.chargeCooldown ?? 0,
    baseChargeMultiplier: def.chargeMultiplier ?? 1,

    attackRange: isSkeleton ? 34 : def.attackRange,
    moveSpeed: isSkeleton ? 76 : def.moveSpeed,
    radius: isSkeleton ? 13 : def.radius,
    energyCost: isSkeleton ? 0 : def.energyCost,
    behavior: isSkeleton ? 'melee' : def.behavior,
    tags: isSkeleton ? ['melee'] : def.tags,
    counters: isSkeleton ? [] : def.counters,
    splashRadius: isSkeleton ? 0 : def.splashRadius,
    knockbackForce: isSkeleton ? 10 : def.knockbackForce,
    knockbackResistance: isSkeleton ? 0 : def.knockbackResistance,
    projectileSpeed: isSkeleton ? 0 : def.projectileSpeed,
    windupRatio: isSkeleton ? 0.4 : def.windupRatio,
    attackType: isSkeleton ? 'normal' : def.attackType,
    armorType: isSkeleton ? 'light' : def.armorType,
    armor: isSkeleton ? 0.04 : def.armor,
    magicResist: 0,

    armorPenetration: isSkeleton ? 0 : def.armorPenetration ?? 0,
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
    healAmount: def.healAmount ?? 0,
    evadeCooldown: def.evadeCooldown ?? 0,
    evadeChance: isSkeleton ? 0 : def.evadeChance ?? 0,
    evadeTimer: 0,
    evadeFlashTimer: 0,
    minRange: def.minRange ?? 0,
    closeVulnerabilityMultiplier: def.closeVulnerabilityMultiplier ?? 1,

    revivesRemaining: 0,
    summonCount: def.summonCount ?? 0,
    summonCooldown: def.summonCooldown ?? 0,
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
    specialAttackChargeMax: isSkeleton ? 0 : def.specialAttackChargeMax ?? 0,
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
    bossTelegraphTargetX: 0,
    bossTelegraphRadius: 0,
    armorLockTimer: 0,
    overheatTimer: 0,
    isLanded: false,
    flightStateTimer: 0,
    bossAttackCount: 0,
    rootTimer: 0,
    executionMarkTimer: 0,
    executionMarkSourceUid: null,
    temporaryLifetime: isSkeleton ? 11 : -1,
    isTemporarySummon: isSkeleton,
    summonSpriteKey: isSkeleton ? 'skeleton_warrior' : undefined,
    larvaMatureTimer: -1,

    animState: 'march',
    walkPhase: 0,
    attackTimer: 0,
    attackCycleDuration: 1 / Math.max(0.1, isSkeleton ? 1.05 : def.attackSpeed),
    hasFiredThisSwing: false,
    hitFlashTimer: 0,
    knockbackVel: 0,
    kiteCooldown: 0,
    deathTimer: 0,
    targetUid: null,
    targetIsFortress: false,
    spawnGlowTimer: 0,
    visualAnimState: 'idle',
    visualAnimPrevState: 'idle',
    visualAnimTime: 0,
    visualAnimBlend: 1,
    hitReactTimer: 0,
    dustEmitTimer: 0,
  };

  unitCache.set(troopId, unit);
  return unit;
}

function drawPortraitFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  troopId: GalleryTroopId,
  time: number,
  animateBreath: boolean
) {
  const cfg = PORTRAIT_FRAMES[troopId] ?? DEFAULT_FRAME;
  const unit = getMockPortraitUnit(troopId);

  ctx.clearRect(0, 0, width, height);

  // Deep atmospheric medieval vignette backdrop
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.4,
    width * 0.08,
    width * 0.5,
    height * 0.52,
    Math.max(width, height) * 0.72
  );
  bg.addColorStop(0, cfg.bgInner);
  bg.addColorStop(1, cfg.bgOuter);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft elemental/role halo behind silhouette
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    width * 0.04,
    width * 0.5,
    height * 0.48,
    width * 0.46
  );
  glow.addColorStop(0, cfg.glowColor);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Scale relative to a 108px reference portrait box so cards & large hero view match seamlessly
  const boxScale = Math.min(width / 108, height / 108);
  const finalScale = cfg.scale * boxScale;
  const cx = width * 0.5 + cfg.offsetX * boxScale;
  const footY = height * 0.56 + cfg.offsetY * boxScale;

  // Ground contact shadow pedestal
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, footY + 1 * boxScale, 20 * boxScale, 5.2 * boxScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Render exact in-game Bastioncrest character sprite
  const breath = animateBreath ? 0.5 + 0.5 * Math.sin(time * 2.4) : 0.25;
  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(finalScale, finalScale);
  drawPlayerTroopSprite({
    ctx,
    unit,
    stride: 0,
    attackProgress: 0,
    time,
    hitFlash: false,
    visualState: 'idle',
    idleBreath: breath,
    runIntensity: 0,
    hitRecoil: 0,
    deathCollapse: 0,
    specialProgress: 0,
  });
  ctx.restore();

  // Subtle lower edge fade so feet sit naturally inside iron card frame
  const edge = ctx.createLinearGradient(0, height * 0.8, 0, height);
  edge.addColorStop(0, 'rgba(8, 11, 17, 0)');
  edge.addColorStop(1, 'rgba(8, 11, 17, 0.52)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, height * 0.8, width, height * 0.2);
}

interface TroopPortraitProps {
  troopId: GalleryTroopId;
  className?: string;
  animated?: boolean;
  label?: string;
}

export const TroopPortrait: React.FC<TroopPortraitProps> = ({
  troopId,
  className = 'w-full h-full',
  animated = false,
  label,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animated && !prefersReduced;

    let rafId = 0;
    let cssW = 0;
    let cssH = 0;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(48, Math.round(rect.width));
      const nextH = Math.max(48, Math.round(rect.height));
      if (nextW === cssW && nextH === cssH) return false;
      cssW = nextW;
      cssH = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const renderOnce = (t: number) => {
      syncSize();
      drawPortraitFrame(ctx, cssW, cssH, troopId, t, shouldAnimate);
    };

    renderOnce(0.8);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (syncSize()) {
              drawPortraitFrame(ctx, cssW, cssH, troopId, performance.now() / 1000, shouldAnimate);
            }
          })
        : null;
    resizeObserver?.observe(canvas);

    if (shouldAnimate) {
      let lastDraw = 0;
      const start = performance.now();
      const tick = (now: number) => {
        if (now - lastDraw >= 33) {
          lastDraw = now;
          drawPortraitFrame(ctx, cssW, cssH, troopId, (now - start) / 1000, true);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [animated, troopId]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label ?? `${troopId.replace(/_/g, ' ')} portrait`}
      className={`block ${className}`}
    />
  );
};
