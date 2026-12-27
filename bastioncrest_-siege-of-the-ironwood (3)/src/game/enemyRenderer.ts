import {
  drawArticulatedLeg,
  drawCloak,
  drawFacetedRect,
  drawMedievalShield,
  drawPauldron,
  INK_DARK,
} from './artHelpers';
import { EnemyUnitId, UnitEntity } from './types';

export function drawEnemyOrBossSprite(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const id: EnemyUnitId = unit.enemyDefId ?? 'iron_soldier';

  switch (id) {
    // IRON LEGION
    case 'iron_soldier':
      drawIronSoldier(ctx, stride, swingAngle, hitFlash);
      break;
    case 'shieldbearer':
      drawShieldbearer(ctx, stride, swingAngle, hitFlash);
      break;
    case 'iron_brute':
      drawIronBrute(ctx, stride, swingAngle, hitFlash);
      break;
    case 'war_machine':
      drawWarMachine(ctx, unit.walkPhase, unit.animState, hitFlash);
      break;
    case 'iron_commander':
      drawIronCommander(ctx, stride, swingAngle, time, hitFlash);
      break;

    // WILD HORDE
    case 'goblin_raider':
      drawGoblinRaider(ctx, stride, swingAngle, hitFlash);
      break;
    case 'beast_runner':
      drawBeastRunner(ctx, stride, unit.animState, hitFlash);
      break;
    case 'ravager':
      drawRavager(ctx, stride, swingAngle, hitFlash);
      break;
    case 'swarm_beast':
      drawSwarmBeast(ctx, stride, time, hitFlash);
      break;
    case 'pack_leader':
      drawPackLeader(ctx, stride, swingAngle, time, hitFlash);
      break;
    case 'broodling':
      drawBroodling(ctx, stride, hitFlash);
      break;

    // UNDEAD
    case 'skeleton_warrior':
      drawSkeletonWarrior(ctx, stride, swingAngle, hitFlash);
      break;
    case 'bone_archer':
      drawBoneArcher(ctx, stride, unit.animState, hitFlash);
      break;
    case 'grave_knight':
      drawGraveKnight(ctx, stride, swingAngle, hitFlash);
      break;
    case 'necromancer':
      drawNecromancer(ctx, stride, unit.animState, time, hitFlash);
      break;
    case 'revenant':
      drawRevenant(ctx, stride, swingAngle, time, hitFlash);
      break;

    // ARCANE ORDER
    case 'arcane_apprentice':
      drawArcaneApprentice(ctx, stride, unit.animState, time, hitFlash);
      break;
    case 'spellguard':
      drawSpellguard(ctx, stride, swingAngle, time, hitFlash);
      break;
    case 'rift_creature':
      drawRiftCreature(ctx, stride, swingAngle, time, hitFlash);
      break;
    case 'hex_witch':
      drawHexWitch(ctx, stride, unit.animState, time, hitFlash);
      break;
    case 'arcane_warden':
      drawArcaneWarden(ctx, stride, unit.animState, time, hitFlash);
      break;

    // CONSTRUCTS & BOSSES
    case 'brood_nest':
      drawBroodNest(ctx, time, hitFlash);
      break;
    case 'legion_bastion':
      drawLegionBastion(ctx, unit.animState, hitFlash);
      break;
    case 'bone_obelisk':
      drawBoneObelisk(ctx, unit.animState, time, hitFlash);
      break;
    case 'arcane_pylon':
      drawArcanePylon(ctx, unit.animState, time, hitFlash);
      break;
    case 'brood_larva':
      drawBroodLarva(ctx, unit, stride, time, hitFlash);
      break;
    case 'abyssal_knight':
      drawAbyssalKnight(ctx, stride, swingAngle, time, hitFlash);
      break;
    case 'gate_fiend':
      drawGateFiend(ctx, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_ashen_hound':
      drawBossAshenHound(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_iron_juggernaut':
      drawBossIronJuggernaut(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_thornbound_matriarch':
      drawBossThornboundMatriarch(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_brood_queen':
      drawBossBroodQueen(ctx, unit, stride, time, hitFlash);
      break;
    case 'boss_oathbreaker':
      drawBossOathbreaker(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_grave_king':
      drawBossGraveKing(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_hollow_reaper':
      drawBossHollowReaper(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_abyssal_tyrant':
      drawBossAbyssalTyrant(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
    case 'boss_storm_wyrm':
      drawBossStormWyrm(ctx, unit, time, hitFlash);
      break;
    case 'boss_black_gate_sovereign':
      drawBossBlackGateSovereign(ctx, unit, stride, swingAngle, time, hitFlash);
      break;
  }
}

// =============================================================================
// FACTION 1: THE IRON LEGION
// =============================================================================
function drawIronSoldier(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const steel = hitFlash ? '#ffffff' : '#64748b';
  const steelHi = hitFlash ? '#ffffff' : '#94a3b8';
  const dark = hitFlash ? '#ffffff' : '#334155';
  const brass = '#d97706';

  drawArticulatedLeg(ctx, -3, -10, -4 - stride * 5, 0, '#1e293b', dark, 3.8);
  drawArticulatedLeg(ctx, 3, -10, 4 + stride * 5, 0, '#334155', '#475569', 3.8);

  drawFacetedRect(ctx, -7, -26, 14, 16, '#7f1d1d', '#b91c1c44', '#450a0a', INK_DARK, 2);
  drawFacetedRect(ctx, -7, -26, 14, 9, steel, steelHi, dark, INK_DARK, 2);
  drawPauldron(ctx, -5, -24.5, 4.5, 3.2, steel, steelHi, brass);

  // Legion Gallic Helm & crimson brush crest
  ctx.fillStyle = steel;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -31, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(1, -31.5, 4.8, 1.8);

  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.8;
  ctx.fillRect(-3.5, -40.5, 7, 4.5);
  ctx.strokeRect(-3.5, -40.5, 7, 4.5);

  // Forged Legion Gladius
  ctx.save();
  ctx.translate(4, -22);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(2, -1);
  ctx.lineTo(2, -15);
  ctx.lineTo(3.8, -18);
  ctx.lineTo(5.6, -15);
  ctx.lineTo(5.6, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = brass;
  ctx.fillRect(0, -1.5, 7.5, 2.8);
  ctx.restore();

  // Rectangular Scutum Shield
  drawMedievalShield(ctx, 8.5, -17, 'tower', 9.5, 18, '#7f1d1d', '#450a0a', brass, '#f59e0b');
}

function drawShieldbearer(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const plate = hitFlash ? '#ffffff' : '#475569';
  const plateHi = hitFlash ? '#ffffff' : '#94a3b8';
  const dark = hitFlash ? '#ffffff' : '#1e293b';
  const brass = '#f59e0b';

  drawArticulatedLeg(ctx, -4, -10, -5 - stride * 3.5, 0, dark, '#0f172a', 4.8);
  drawArticulatedLeg(ctx, 4, -10, 5 + stride * 3.5, 0, '#334155', dark, 4.8);

  drawFacetedRect(ctx, -9, -30, 18, 20, plate, plateHi, dark, INK_DARK, 2.5);
  drawPauldron(ctx, -7, -28, 5.5, 4, plate, plateHi, brass);
  drawFacetedRect(ctx, -6, -40, 12, 10, '#334155', plateHi, '#0f172a', INK_DARK, 2);
  ctx.fillStyle = brass;
  ctx.fillRect(-6, -32.5, 12, 2.6);

  // Flanged Iron Mace
  ctx.save();
  ctx.translate(2, -24);
  ctx.rotate(swingAngle * 0.8);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(3, -12);
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(0, -17, 6.5, 6);
  ctx.strokeRect(0, -17, 6.5, 6);
  ctx.restore();

  // Heavy Pavise Bulwark Shield
  drawMedievalShield(ctx, 10.5, -18.5, 'tower', 11.5, 33, '#7f1d1d', '#450a0a', brass, brass);
}

function drawIronBrute(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const iron = hitFlash ? '#ffffff' : '#3f4756';
  const ironHi = hitFlash ? '#ffffff' : '#64748b';
  const dark = hitFlash ? '#ffffff' : '#1e293b';
  const brass = '#d97706';

  drawArticulatedLeg(ctx, -5, -13, -6 - stride * 4, 0, dark, '#0f172a', 6);
  drawArticulatedLeg(ctx, 5, -13, 6 + stride * 4, 0, iron, dark, 6);

  drawFacetedRect(ctx, -13, -38, 26, 25, iron, ironHi, dark, INK_DARK, 3);
  drawPauldron(ctx, -10.5, -36, 7.5, 5, brass, '#fbbf24');
  drawPauldron(ctx, 10.5, -36, 7.5, 5, brass, '#fbbf24');

  // Slotted Iron Helm
  drawFacetedRect(ctx, -7, -48, 14, 11, '#1e293b', ironHi, '#090d16', INK_DARK, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, -44, 5.5, 2.2);

  // Spiked Siege Maul
  ctx.save();
  ctx.translate(7, -28);
  ctx.rotate(swingAngle);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(8, -22);
  ctx.stroke();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(8, -22);
  ctx.stroke();

  drawFacetedRect(ctx, 2, -29, 14, 10, '#64748b', '#cbd5e1', '#1e293b', INK_DARK, 2);
  ctx.restore();
}

function drawWarMachine(
  ctx: CanvasRenderingContext2D,
  walkPhase: number,
  animState: string,
  hitFlash: boolean
) {
  const hull = hitFlash ? '#ffffff' : '#334155';
  const brass = '#d97706';

  drawFacetedRect(ctx, -22, -22, 44, 14, hull, '#64748b55', '#0f172a', brass, 2);

  const recoil = animState === 'attack' ? -5 : 0;
  ctx.save();
  ctx.translate(recoil, -26);
  ctx.rotate(-0.22);
  drawFacetedRect(ctx, -4, -5, 32, 10, '#1e293b', '#475569', '#090d16', INK_DARK, 2);
  drawFacetedRect(ctx, 22, -6, 6, 12, brass, '#fde047', '#92400e', INK_DARK, 1);
  ctx.restore();

  for (const wx of [-13, 13]) {
    ctx.save();
    ctx.translate(wx, -7);
    ctx.rotate(walkPhase * 0.45);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = brass;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();
  }
}

function drawIronCommander(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const brass = hitFlash ? '#ffffff' : '#d97706';
  const crimson = '#991b1b';

  // Command ring
  ctx.strokeStyle = `rgba(217, 119, 6, ${(0.32 + Math.sin(time * 4) * 0.1).toFixed(2)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 1, 21, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Back Legion Standard
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-7, -50);
  ctx.stroke();
  drawFacetedRect(ctx, -21, -50, 14, 10, crimson, '#ef444455', '#450a0a', brass, 1);

  drawArticulatedLeg(ctx, -3, -10, -4 - stride * 5, 0, '#1e293b', '#475569', 4);
  drawArticulatedLeg(ctx, 3, -10, 4 + stride * 5, 0, '#334155', '#64748b', 4);

  drawFacetedRect(ctx, -8, -28, 16, 18, crimson, '#ef444444', '#450a0a', INK_DARK, 2.5);
  drawPauldron(ctx, -6, -26, 5.5, 3.8, brass, '#fde047');
  drawPauldron(ctx, 6, -26, 5.5, 3.8, brass, '#fde047');

  ctx.fillStyle = brass;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -33, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(-2, -39);
  ctx.quadraticCurveTo(3, -47, -9, -45);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(6, -24);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(1, -20, 3.5, 20);
  ctx.strokeRect(1, -20, 3.5, 20);
  ctx.fillStyle = brass;
  ctx.fillRect(-1.5, -1, 8, 2.5);
  ctx.restore();
}

// =============================================================================
// FACTION 2: THE WILD HORDE
// =============================================================================
function drawGoblinRaider(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const skin = hitFlash ? '#ffffff' : '#65a30d';
  const skinDark = hitFlash ? '#ffffff' : '#3f6212';

  drawArticulatedLeg(ctx, -2, -8, -4 - stride * 5, 0, skinDark, '#451a03', 3);
  drawArticulatedLeg(ctx, 2, -8, 4 + stride * 5, 0, skin, '#451a03', 3);

  // Tattered hide jerkin
  drawFacetedRect(ctx, -6, -20, 12, 12, '#78350f', '#92400e', '#451a03', INK_DARK, 3);

  ctx.fillStyle = skin;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(2, -23, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pointed goblin ear
  ctx.beginPath();
  ctx.moveTo(-2, -24);
  ctx.lineTo(-10, -28);
  ctx.lineTo(-2, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.fillRect(4, -24.5, 2, 1.8);

  ctx.save();
  ctx.translate(5, -16);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(11, -5);
  ctx.lineTo(7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBeastRunner(
  ctx: CanvasRenderingContext2D,
  stride: number,
  animState: string,
  hitFlash: boolean
) {
  const fur = hitFlash ? '#ffffff' : '#713f12';
  const furDark = hitFlash ? '#ffffff' : '#451a03';

  drawArticulatedLeg(ctx, -9, -10, -13 - stride * 6, 0, furDark, '#1c1917', 3.2);
  drawArticulatedLeg(ctx, -5, -10, -4 + stride * 5, 0, fur, '#1c1917', 3.2);
  drawArticulatedLeg(ctx, 8, -10, 13 + stride * 6, 0, furDark, '#1c1917', 3.2);
  drawArticulatedLeg(ctx, 5, -10, 5 - stride * 5, 0, fur, '#1c1917', 3.2);

  ctx.fillStyle = fur;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, -14, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.moveTo(-6, -19);
  ctx.lineTo(0, -25);
  ctx.lineTo(7, -21);
  ctx.lineTo(12, -26);
  ctx.lineTo(14, -15);
  ctx.closePath();
  ctx.fill();

  const lunge = animState === 'windup' ? -3 : animState === 'attack' ? 5 : 0;
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(10, -16);
  ctx.lineTo(22 + lunge, -19);
  ctx.lineTo(19 + lunge, -12);
  ctx.lineTo(10, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(15 + lunge, -17, 2.5, 2.2);
}

function drawRavager(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const skin = hitFlash ? '#ffffff' : '#4d7c0f';
  const skinDark = hitFlash ? '#ffffff' : '#365314';

  drawArticulatedLeg(ctx, -4, -10, -5 - stride * 5, 0, skinDark, '#451a03', 4.2);
  drawArticulatedLeg(ctx, 4, -10, 5 + stride * 5, 0, skin, '#451a03', 4.2);

  drawFacetedRect(ctx, -9, -29, 18, 19, skin, '#84cc1644', skinDark, INK_DARK, 3);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-8, -28);
  ctx.lineTo(8, -12);
  ctx.stroke();

  ctx.fillStyle = skin;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-2, -39);
  ctx.lineTo(-6, -47);
  ctx.lineTo(3, -39);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(6, -24);
  ctx.rotate(swingAngle * 1.15);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, -15, 3, 18);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(4, -13, 6.2, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSwarmBeast(
  ctx: CanvasRenderingContext2D,
  stride: number,
  time: number,
  hitFlash: boolean
) {
  const shell = hitFlash ? '#ffffff' : '#365314';
  const sac = '#a3e635';

  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 2) {
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-14 - stride * 4 * i, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(14 + stride * 4 * i, 0);
    ctx.stroke();
  }

  const pulse = 1 + Math.sin(time * 5) * 0.06;
  ctx.fillStyle = sac;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(-6, -24, 11 * pulse, 9 * pulse, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(2, -17, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(12, -19, 3, 2.5);
  ctx.fillRect(15, -16, 2.5, 2.2);
}

function drawPackLeader(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const skin = hitFlash ? '#ffffff' : '#3f6212';

  ctx.strokeStyle = `rgba(132, 204, 22, ${(0.32 + Math.sin(time * 5) * 0.12).toFixed(2)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 1, 21, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-7, -49);
  ctx.stroke();
  ctx.fillStyle = '#f5f5f4';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(-7, -50, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawArticulatedLeg(ctx, -4, -10, -5 - stride * 5, 0, '#365314', '#451a03', 4.2);
  drawArticulatedLeg(ctx, 4, -10, 5 + stride * 5, 0, skin, '#451a03', 4.2);

  drawFacetedRect(ctx, -8, -29, 16, 19, '#78350f', '#a16207', '#451a03', INK_DARK, 2.5);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -34, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, -38);
  ctx.lineTo(-10, -45);
  ctx.moveTo(4, -38);
  ctx.lineTo(10, -45);
  ctx.stroke();

  ctx.save();
  ctx.translate(6, -24);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(1, -17, 4, 18);
  ctx.strokeRect(1, -17, 4, 18);
  ctx.restore();
}

function drawBroodling(ctx: CanvasRenderingContext2D, stride: number, hitFlash: boolean) {
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-8 - stride * 3, 0);
  ctx.moveTo(4, -4);
  ctx.lineTo(8 + stride * 3, 0);
  ctx.stroke();

  ctx.fillStyle = hitFlash ? '#ffffff' : '#65a30d';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, -6, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(4, -8, 2, 2);
}

// =============================================================================
// FACTION 3: THE UNDEAD
// =============================================================================
function drawSkeletonWarrior(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const bone = hitFlash ? '#ffffff' : '#e2e8f0';

  drawArticulatedLeg(ctx, -3, -10, -4 - stride * 5, 0, bone, '#94a3b8', 2.8);
  drawArticulatedLeg(ctx, 3, -10, 4 + stride * 5, 0, bone, '#94a3b8', 2.8);

  drawFacetedRect(ctx, -5, -26, 10, 16, '#1e293b', '#334155', '#0f172a', INK_DARK, 2);
  ctx.strokeStyle = bone;
  ctx.lineWidth = 1.9;
  for (let ry = -24; ry <= -15; ry += 4) {
    ctx.beginPath();
    ctx.moveTo(-4.5, ry);
    ctx.lineTo(4.5, ry);
    ctx.stroke();
  }

  ctx.fillStyle = bone;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, -31, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(1, -32, 3, 2);

  ctx.save();
  ctx.translate(4, -22);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(2, -16, 3.2, 17);
  ctx.strokeRect(2, -16, 3.2, 17);
  ctx.restore();

  drawMedievalShield(ctx, 6.5, -18, 'round', 11.5, 11.5, '#334155', '#1e293b', '#94a3b8');
}

function drawBoneArcher(
  ctx: CanvasRenderingContext2D,
  stride: number,
  animState: string,
  hitFlash: boolean
) {
  const bone = hitFlash ? '#ffffff' : '#cbd5e1';

  drawArticulatedLeg(ctx, -2, -10, -3 - stride * 5, 0, bone, '#64748b', 2.7);
  drawArticulatedLeg(ctx, 2, -10, 3 + stride * 5, 0, bone, '#64748b', 2.7);

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(6, -26);
  ctx.lineTo(7, -8);
  ctx.lineTo(-7, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bone;
  ctx.beginPath();
  ctx.arc(0, -30, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(1, -31, 2.5, 2);

  const drawPull = animState === 'windup' ? 4.5 : animState === 'attack' ? 1.5 : 0;
  ctx.strokeStyle = bone;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(7 - drawPull * 0.25, -21, 11, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();

  // Bowstring
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(9 - drawPull * 0.25, -31.5);
  ctx.lineTo(9 - drawPull, -21);
  ctx.lineTo(9 - drawPull * 0.25, -10.5);
  ctx.stroke();

  if (animState === 'windup') {
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(9 - drawPull, -21);
    ctx.lineTo(20, -21);
    ctx.stroke();
  }
}

function drawGraveKnight(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  hitFlash: boolean
) {
  const plate = hitFlash ? '#ffffff' : '#1e293b';
  const trim = '#2dd4bf';

  drawArticulatedLeg(ctx, -5, -12, -6 - stride * 4, 0, '#0f172a', plate, 5, trim);
  drawArticulatedLeg(ctx, 5, -12, 6 + stride * 4, 0, plate, '#334155', 5, trim);

  drawCloak(ctx, -9, -34, -18, -5, 11, '#0f172a', '#020617', trim);
  drawFacetedRect(ctx, -11, -36, 22, 24, plate, '#47556955', '#090d16', trim, 2.5);
  drawPauldron(ctx, -8, -34, 6, 4.2, plate, '#64748b', trim);
  drawPauldron(ctx, 8, -34, 6, 4.2, plate, '#64748b', trim);

  drawFacetedRect(ctx, -6, -47, 12, 11, plate, '#475569', '#090d16', INK_DARK, 2);
  ctx.fillStyle = trim;
  ctx.fillRect(0, -43, 6, 2.5);

  ctx.save();
  ctx.translate(6, -26);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.fillRect(1, -24, 4.5, 25);
  ctx.strokeRect(1, -24, 4.5, 25);
  ctx.fillStyle = trim;
  ctx.fillRect(-2, -1, 10, 3);
  ctx.restore();
}

function drawNecromancer(
  ctx: CanvasRenderingContext2D,
  _stride: number,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const hover = Math.sin(time * 3.5) * 3;
  const robe = hitFlash ? '#ffffff' : '#132a2e';

  ctx.save();
  ctx.translate(0, hover);

  ctx.fillStyle = robe;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-7, -28);
  ctx.lineTo(7, -28);
  ctx.lineTo(10, -4);
  ctx.lineTo(3, -8);
  ctx.lineTo(-4, -3);
  ctx.lineTo(-11, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -33, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(1, -34, 3.5, 2.2);

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(7, -8);
  ctx.lineTo(9, -38);
  ctx.stroke();

  const orbR = animState === 'windup' ? 6 : 4.4;
  ctx.fillStyle = '#2dd4bf';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(9, -41, orbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawRevenant(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const armor = hitFlash ? '#ffffff' : '#334155';
  const glow = '#5eead4';

  drawArticulatedLeg(ctx, -3, -11, -4 - stride * 5, 0, '#0f172a', armor, 3.8);
  drawArticulatedLeg(ctx, 3, -11, 4 + stride * 5, 0, armor, '#475569', 3.8);

  ctx.strokeStyle = `rgba(94, 234, 212, ${(0.28 + Math.sin(time * 5) * 0.14).toFixed(2)})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -22, 15, 0, Math.PI * 2);
  ctx.stroke();

  drawFacetedRect(ctx, -8, -29, 16, 18, armor, '#64748b55', '#0f172a', INK_DARK, 2);

  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(-5, -38);
  ctx.lineTo(-10, -47);
  ctx.lineTo(-2, -39);
  ctx.moveTo(5, -38);
  ctx.lineTo(10, -47);
  ctx.lineTo(2, -39);
  ctx.fill();

  ctx.save();
  ctx.translate(6, -24);
  ctx.rotate(swingAngle);
  ctx.fillStyle = glow;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(1, -20, 4, 21);
  ctx.strokeRect(1, -20, 4, 21);
  ctx.restore();
}

// =============================================================================
// FACTION 4: THE ARCANE ORDER
// =============================================================================
function drawArcaneApprentice(
  ctx: CanvasRenderingContext2D,
  stride: number,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const robe = hitFlash ? '#ffffff' : '#4c1d95';
  const trim = '#c084fc';

  ctx.fillStyle = robe;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(6, -26);
  ctx.lineTo(8 + stride * 2, -1);
  ctx.lineTo(-8 - stride * 2, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = trim;
  ctx.fillRect(-5, -26, 10, 3);

  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.arc(0, -31, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const r = animState === 'windup' ? 5.2 : 3.6 + Math.sin(time * 6) * 0.6;
  if (animState === 'windup') {
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(10, -24, r + 3.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e879f9';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(10, -24, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawSpellguard(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const plate = hitFlash ? '#ffffff' : '#312e81';
  const gold = '#facc15';

  drawArticulatedLeg(ctx, -4, -11, -5 - stride * 4.5, 0, '#1e1b4b', plate, 4.2);
  drawArticulatedLeg(ctx, 4, -11, 5 + stride * 4.5, 0, plate, '#4338ca', 4.2);

  drawFacetedRect(ctx, -9, -30, 18, 20, plate, '#6366f155', '#1e1b4b', INK_DARK, 2.5);
  drawPauldron(ctx, -7, -28, 5, 3.6, plate, '#818cf8', gold);

  ctx.fillStyle = plate;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -35, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(4, -22);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#c084fc';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(1, -18, 3.5, 19);
  ctx.strokeRect(1, -18, 3.5, 19);
  ctx.restore();

  const pulse = 0.65 + Math.sin(time * 4.5) * 0.15;
  ctx.strokeStyle = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
  ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, -34);
  ctx.lineTo(16, -27);
  ctx.lineTo(16, -15);
  ctx.lineTo(11, -8);
  ctx.lineTo(6, -15);
  ctx.lineTo(6, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawRiftCreature(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const hover = Math.sin(time * 5) * 3;
  const body = hitFlash ? '#ffffff' : '#1e1b4b';

  ctx.save();
  ctx.translate(0, hover);

  for (let i = 0; i < 3; i++) {
    const a = time * 4 + (i * Math.PI * 2) / 3;
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 14, -22 + Math.sin(a) * 8, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = body;
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(10, -24);
  ctx.lineTo(6 + stride * 2, -6);
  ctx.lineTo(-8 - stride * 2, -6);
  ctx.lineTo(-10, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f0abfc';
  ctx.fillRect(1, -29, 5, 2.5);

  ctx.save();
  ctx.translate(7, -20);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#e879f9';
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(13, -5);
  ctx.lineTo(6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawHexWitch(
  ctx: CanvasRenderingContext2D,
  stride: number,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const robe = hitFlash ? '#ffffff' : '#581c87';

  ctx.fillStyle = robe;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(6, -26);
  ctx.lineTo(10 + stride * 2, -1);
  ctx.lineTo(-10 - stride * 2, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.arc(0, -31, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = robe;
  ctx.fillRect(-10, -34, 20, 3);
  ctx.beginPath();
  ctx.moveTo(-7, -34);
  ctx.lineTo(-2, -48);
  ctx.lineTo(6, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const bobY = -22 + Math.sin(time * 4.5) * 2.5;
  if (animState === 'windup') {
    ctx.strokeStyle = 'rgba(240, 171, 252, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(11, bobY, 7.8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = animState === 'windup' ? '#f0abfc' : '#a855f7';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(11, bobY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawArcaneWarden(
  ctx: CanvasRenderingContext2D,
  _stride: number,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const hover = Math.sin(time * 3) * 3.5;
  ctx.save();
  ctx.translate(0, hover);

  ctx.save();
  ctx.translate(0, -28);
  ctx.rotate(time * 1.4);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const robe = hitFlash ? '#ffffff' : '#3b0764';
  ctx.fillStyle = robe;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-8, -32);
  ctx.lineTo(8, -32);
  ctx.lineTo(11, -3);
  ctx.lineTo(-11, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(-9, -32, 18, 4.5);

  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.arc(0, -38, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (animState === 'windup') {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(11, -28, 8.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = animState === 'windup' ? '#fde047' : '#e879f9';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(11, -28, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// =============================================================================
// CONSTRUCTS & BOSSES
// =============================================================================
function drawBroodNest(ctx: CanvasRenderingContext2D, time: number, hitFlash: boolean) {
  const pulse = 1 + Math.sin(time * 5) * 0.06;
  ctx.fillStyle = hitFlash ? '#ffffff' : '#365314';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -10, 20 * pulse, 16 * pulse, 0, Math.PI, 0);
  ctx.lineTo(20 * pulse, 2);
  ctx.lineTo(-20 * pulse, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a3e635';
  ctx.beginPath();
  ctx.arc(-5, -10, 4, 0, Math.PI * 2);
  ctx.arc(6, -8, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawLegionBastion(
  ctx: CanvasRenderingContext2D,
  animState: string,
  hitFlash: boolean
) {
  const stone = hitFlash ? '#ffffff' : '#475569';
  const stoneHi = hitFlash ? '#ffffff' : '#64748b';
  const dark = '#1e293b';
  const brass = '#d97706';

  drawFacetedRect(ctx, -18, -44, 36, 44, stone, stoneHi, dark, INK_DARK, 3);
  // Battlements
  drawFacetedRect(ctx, -21, -52, 10, 9, stone, stoneHi, dark, INK_DARK, 1.5);
  drawFacetedRect(ctx, -5, -52, 10, 9, stone, stoneHi, dark, INK_DARK, 1.5);
  drawFacetedRect(ctx, 11, -52, 10, 9, stone, stoneHi, dark, INK_DARK, 1.5);

  // Brass reinforcement band & Legion shield emblem
  ctx.fillStyle = brass;
  ctx.fillRect(-18, -22, 36, 4);
  drawMedievalShield(ctx, 0, -28, 'tower', 11, 14, '#7f1d1d', '#450a0a', brass, '#f59e0b');

  // Mounted ballista crossbow facing left (toward player)
  ctx.save();
  ctx.translate(4, -55);
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.fillRect(-12, -3, 20, 6);
  ctx.strokeRect(-12, -3, 20, 6);
  ctx.strokeStyle = animState === 'windup' ? '#fde047' : '#cbd5e1';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, -11);
  ctx.quadraticCurveTo(-13, 0, -6, 11);
  ctx.stroke();
  ctx.restore();
}

function drawBoneObelisk(
  ctx: CanvasRenderingContext2D,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const stone = hitFlash ? '#ffffff' : '#334155';
  const bone = hitFlash ? '#ffffff' : '#cbd5e1';
  const teal = animState === 'windup' ? '#5eead4' : '#2dd4bf';

  // Stone plinth
  drawFacetedRect(ctx, -18, -12, 36, 12, stone, '#475569', '#0f172a', INK_DARK, 2);

  // Tapered obelisk spire
  ctx.fillStyle = stone;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-13, -12);
  ctx.lineTo(-7, -56);
  ctx.lineTo(0, -66);
  ctx.lineTo(7, -56);
  ctx.lineTo(13, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing necrotic rune & skull relief
  ctx.fillStyle = teal;
  ctx.beginPath();
  ctx.arc(0, -40, 4.8 + Math.sin(time * 5) * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bone;
  ctx.beginPath();
  ctx.arc(0, -23, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawArcanePylon(
  ctx: CanvasRenderingContext2D,
  animState: string,
  time: number,
  hitFlash: boolean
) {
  const baseColor = hitFlash ? '#ffffff' : '#312e81';
  const glow = animState === 'windup' ? '#f0abfc' : '#a855f7';
  const bob = Math.sin(time * 4) * 3;

  // Pedestal base
  drawFacetedRect(ctx, -16, -24, 32, 24, baseColor, '#4338ca', '#1e1b4b', INK_DARK, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-16, -24, 32, 3.5);

  // Levitating crystal spire
  ctx.save();
  ctx.translate(0, -44 + bob);
  ctx.fillStyle = hitFlash ? '#ffffff' : glow;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(11, 0);
  ctx.lineTo(0, 16);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// BOSS HELPERS & SUMMONS
// =============================================================================

function drawBroodLarva(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  time: number,
  hitFlash: boolean
) {
  const matureRatio =
    unit.larvaMatureMax && unit.larvaMatureMax > 0
      ? Math.max(0, Math.min(1, 1 - unit.larvaMatureTimer / unit.larvaMatureMax))
      : 0;
  const carapace = hitFlash ? '#ffffff' : '#365314';
  const venom = hitFlash ? '#ffffff' : matureRatio > 0.65 ? '#bef264' : '#84cc16';
  const wiggle = Math.sin(time * 8 + stride * 2) * 1.4;

  // Segmented grub abdomen
  for (let i = 0; i < 3; i++) {
    const sx = -10 + i * 7;
    const sy = -7 + (i === 1 ? wiggle * 0.5 : 0);
    const r = 6.2 - i * 0.6;
    ctx.fillStyle = i === 1 ? venom : carapace;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(sx, sy, r * 1.1, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Glowing venom core pulse as maturation nears
  if (!hitFlash) {
    ctx.fillStyle = `rgba(190, 242, 100, ${0.35 + matureRatio * 0.45})`;
    ctx.beginPath();
    ctx.arc(-3, -8 + wiggle * 0.4, 3.2 + matureRatio * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & forward mandibles
  ctx.fillStyle = hitFlash ? '#ffffff' : '#1a2e05';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(10, -7, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#d9f99d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(13, -9);
  ctx.lineTo(17, -6.5);
  ctx.moveTo(13, -5);
  ctx.lineTo(17, -7);
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.fillRect(11, -9.5, 2.2, 2);
}

function drawAbyssalKnight(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const plate = hitFlash ? '#ffffff' : '#1e1b2e';
  const plateHi = hitFlash ? '#ffffff' : '#4c466b';
  const ember = hitFlash ? '#ffffff' : '#f43f5e';

  drawCloak(ctx, -4, -36, -15, -4, 15, '#1c121b', '#09060a', '#7f1d1d');
  drawArticulatedLeg(ctx, -4, -18, -5 - stride * 5, 0, '#1e1b2e', '#0f172a', 4.5, '#7f1d1d');
  drawArticulatedLeg(ctx, 4, -18, 5 + stride * 5, 0, '#1e1b2e', '#0f172a', 4.5, '#7f1d1d');

  // Heavy obsidian cuirass
  drawFacetedRect(ctx, -10, -39, 20, 22, plate, plateHi, '#090910', '#450a0a', 3);
  if (!hitFlash) {
    ctx.strokeStyle = ember;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -35);
    ctx.lineTo(0, -28);
    ctx.lineTo(3, -22);
    ctx.stroke();
  }

  drawPauldron(ctx, -8, -37, 7, 5, plate, plateHi, '#991b1b');
  drawPauldron(ctx, 8, -37, 7, 5, plate, plateHi, '#991b1b');

  // Horned abyssal helm
  drawFacetedRect(ctx, -5.5, -50, 11, 11, plate, plateHi, '#090910', INK_DARK, 2);
  ctx.fillStyle = ember;
  ctx.fillRect(1, -46, 4.5, 2);

  // Twin curved demon horns
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -49);
  ctx.quadraticCurveTo(-8, -57, -5, -62);
  ctx.moveTo(3, -49);
  ctx.quadraticCurveTo(9, -57, 6, -62);
  ctx.stroke();

  // Obsidian greatsword
  ctx.save();
  ctx.translate(7, -30);
  ctx.rotate(swingAngle * 0.9);
  ctx.fillStyle = hitFlash ? '#ffffff' : '#312e4a';
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 1.1;
  ctx.fillRect(1, -24, 4.5, 24);
  ctx.strokeRect(1, -24, 4.5, 24);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(-2, -2, 10, 2.8);
  ctx.restore();

  if (!hitFlash) {
    ctx.fillStyle = `rgba(244, 63, 94, ${0.25 + Math.sin(time * 5) * 0.1})`;
    ctx.beginPath();
    ctx.arc(2, -30, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGateFiend(
  ctx: CanvasRenderingContext2D,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const flesh = hitFlash ? '#ffffff' : '#5b1822';
  const wing = hitFlash ? '#ffffff' : '#2a0d14';
  const flap = Math.sin(time * 10) * 0.25;

  // Ragged bat wings
  ctx.save();
  ctx.translate(-3, -28);
  ctx.rotate(flap);
  ctx.fillStyle = wing;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -14);
  ctx.lineTo(-9, -4);
  ctx.lineTo(-16, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Digitigrade legs
  drawArticulatedLeg(ctx, -3, -15, -5 - stride * 6, 0, flesh, '#1c0b10', 3.2);
  drawArticulatedLeg(ctx, 3, -15, 5 + stride * 6, 0, flesh, '#1c0b10', 3.2);

  // Hunched sinewy torso
  ctx.fillStyle = flesh;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(1, -24, 7.5, 10, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horned fiend skull
  ctx.fillStyle = hitFlash ? '#ffffff' : '#3f1119';
  ctx.beginPath();
  ctx.arc(5, -36, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#18181b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, -40);
  ctx.lineTo(-4, -48);
  ctx.moveTo(6, -40);
  ctx.lineTo(1, -48);
  ctx.stroke();

  ctx.fillStyle = '#fb923c';
  ctx.fillRect(6, -38, 3, 2);

  // Clawed arm slash
  ctx.save();
  ctx.translate(6, -26);
  ctx.rotate(swingAngle * 1.1);
  ctx.strokeStyle = flesh;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, 4);
  ctx.stroke();
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(10, 4);
  ctx.lineTo(15, 2);
  ctx.moveTo(10, 4);
  ctx.lineTo(14, 7);
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 10 CAMPAIGN DEMON BOSSES
// =============================================================================

function drawBossAshenHound(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const char = hitFlash ? '#ffffff' : '#1c1917';
  const charHi = hitFlash ? '#ffffff' : '#44403c';
  const ember = isPhase2 ? '#fde047' : '#f97316';
  const pounceLift = unit.animState === 'windup' ? -4 : 0;

  ctx.save();
  ctx.translate(0, pounceLift);

  // Smoldering ember tail
  ctx.strokeStyle = char;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.quadraticCurveTo(-36, -32 + Math.sin(time * 7) * 5, -42, -24);
  ctx.stroke();

  // Rising ash smoke motes from charred shoulders
  if (!hitFlash) {
    for (let i = 0; i < 3; i++) {
      const smokeCycle = ((time * 18 + i * 7) % 16) / 16;
      ctx.fillStyle = i === 1 ? `rgba(249, 115, 22, ${(1 - smokeCycle) * 0.45})` : `rgba(87, 83, 78, ${(1 - smokeCycle) * 0.45})`;
      ctx.beginPath();
      ctx.arc(-8 + i * 9, -42 - smokeCycle * 16, 4.5 + smokeCycle * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rear & fore quadrupedal clawed legs
  drawArticulatedLeg(ctx, -18, -22, -22 - stride * 8, 0, charHi, '#0c0a09', 5.2, '#ea580c');
  drawArticulatedLeg(ctx, -11, -20, -10 + stride * 7, 0, char, '#0c0a09', 4.6);
  drawArticulatedLeg(ctx, 13, -24, 15 + stride * 9, 0, charHi, '#0c0a09', 5.4, '#ea580c');
  drawArticulatedLeg(ctx, 8, -22, 6 - stride * 7, 0, char, '#0c0a09', 4.8);

  // Muscular charred hound torso
  ctx.fillStyle = char;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-24, -24);
  ctx.quadraticCurveTo(-8, -42, 18, -36);
  ctx.quadraticCurveTo(25, -24, 15, -16);
  ctx.lineTo(-18, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing ember ribs & spine vents
  if (!hitFlash) {
    ctx.strokeStyle = ember;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -31);
    ctx.lineTo(-10, -22);
    ctx.moveTo(-4, -33);
    ctx.lineTo(-3, -21);
    ctx.moveTo(4, -32);
    ctx.lineTo(5, -20);
    ctx.stroke();

    // Jagged dorsal bone spikes
    ctx.fillStyle = '#57534e';
    for (let i = 0; i < 4; i++) {
      const sx = -14 + i * 8;
      const sy = -35 - (i === 2 ? 2 : 0);
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy + 2);
      ctx.lineTo(sx - 5, sy - 7);
      ctx.lineTo(sx + 2, sy + 1);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Snarling horned head + snapping jaw
  ctx.save();
  ctx.translate(22, -36);
  ctx.rotate(swingAngle * 0.35);

  // Swept curved demon horns
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#292524';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.quadraticCurveTo(-16, -24, -24, -18);
  ctx.moveTo(2, -7);
  ctx.quadraticCurveTo(-8, -28, -18, -24);
  ctx.stroke();
  ctx.strokeStyle = ember;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-18, -20);
  ctx.lineTo(-24, -18);
  ctx.stroke();

  // Upper skull + muzzle
  ctx.fillStyle = char;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.lineTo(8, -9);
  ctx.lineTo(17, -2);
  ctx.lineTo(6, 2);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower jaw (opens during windup/bite)
  const jawOpen = unit.animState === 'windup' || unit.animState === 'attack' ? 0.36 : 0.08;
  ctx.save();
  ctx.rotate(jawOpen);
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.lineTo(14, 2);
  ctx.lineTo(10, 7);
  ctx.lineTo(-4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Burning eyes
  ctx.fillStyle = ember;
  ctx.beginPath();
  ctx.arc(5, -4.5, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawBossIronJuggernaut(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const isOverheat = unit.overheatTimer > 0;
  const plate = hitFlash ? '#ffffff' : isOverheat ? '#7f1d1d' : '#27303f';
  const plateHi = hitFlash ? '#ffffff' : '#64748b';
  const trim = isPhase2 ? '#ef4444' : '#d97706';

  drawArticulatedLeg(ctx, -12, -24, -15 - stride * 5, 0, '#1e293b', '#0f172a', 8.5, trim);
  drawArticulatedLeg(ctx, 12, -24, 14 + stride * 5, 0, '#1e293b', '#0f172a', 8.5, trim);

  // Heavy furnace demon cuirass
  drawFacetedRect(ctx, -25, -66, 50, 46, plate, plateHi, '#0f172a', trim, 5);
  drawPauldron(ctx, -23, -62, 12, 8.5, plate, plateHi, trim);
  drawPauldron(ctx, 23, -62, 12, 8.5, plate, plateHi, trim);

  // Hanging heavy iron chains from shoulders
  if (!hitFlash) {
    const chainSway = stride * 2.5 + Math.sin(time * 3.5) * 1.5;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([2.5, 2]);
    ctx.beginPath();
    ctx.moveTo(-22, -55);
    ctx.quadraticCurveTo(-26 + chainSway, -40, -21 + chainSway, -24);
    ctx.moveTo(22, -55);
    ctx.quadraticCurveTo(26 + chainSway, -40, 21 + chainSway, -24);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Twin smokestacks on back
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-19, -79, 7.5, 15);
  ctx.strokeRect(-19, -79, 7.5, 15);
  ctx.fillRect(-9, -76, 7.5, 12);
  ctx.strokeRect(-9, -76, 7.5, 12);
  if (isPhase2 || isOverheat) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.72)';
    ctx.beginPath();
    ctx.arc(-15, -83 - ((time * 24) % 12), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Molten furnace core
  ctx.fillStyle = isOverheat ? '#fde047' : isPhase2 ? '#f97316' : '#ef4444';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(4, -43, 8.5 + Math.sin(time * 6) * 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horned iron demon helm
  drawFacetedRect(ctx, -6, -79, 18, 15, '#1e293b', '#475569', '#090d16', INK_DARK, 2);
  ctx.fillStyle = isOverheat ? '#fde047' : '#fb923c';
  ctx.fillRect(3, -73, 8, 2.8);

  // Heavy curved iron horns
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#0f172a';
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -77);
  ctx.quadraticCurveTo(-15, -90, -10, -96);
  ctx.moveTo(8, -77);
  ctx.quadraticCurveTo(20, -90, 14, -96);
  ctx.stroke();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-12, -92);
  ctx.lineTo(-10, -96);
  ctx.moveTo(16, -92);
  ctx.lineTo(14, -96);
  ctx.stroke();

  // Massive Cataclysm Hammer
  ctx.save();
  ctx.translate(16, -44);
  ctx.rotate(swingAngle * 0.85);
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-2, -16, 5, 42);
  ctx.strokeRect(-2, -16, 5, 42);
  drawFacetedRect(ctx, -10, 16, 22, 13, '#475569', '#94a3b8', '#1e293b', trim, 2);
  ctx.restore();

  if (unit.armorLockTimer > 0) {
    ctx.strokeStyle = '#fbbf24';
    ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -40, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawBossThornboundMatriarch(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const bark = hitFlash ? '#ffffff' : '#29221d';
  const barkHi = hitFlash ? '#ffffff' : '#4a3d33';
  const sap = isPhase2 ? '#4ade80' : '#22c55e';

  // Creeping ground root tendrils
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#14331d';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const wave = Math.sin(time * 4 + i * 1.4) * 3.5;
    ctx.beginPath();
    ctx.moveTo(i * 4, -16);
    ctx.quadraticCurveTo(i * 9 + wave, -6, i * 13 + stride * 3, 0);
    ctx.stroke();
  }

  // Tall gaunt bark-armored torso
  ctx.fillStyle = bark;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-11, -60);
  ctx.lineTo(11, -60);
  ctx.lineTo(7, -18);
  ctx.lineTo(-8, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twisted thorn shoulder wrap
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#15803d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, -56);
  ctx.quadraticCurveTo(0, -48, 15, -56);
  ctx.moveTo(-10, -42);
  ctx.quadraticCurveTo(2, -34, 9, -40);
  ctx.stroke();

  // Glowing corrupted nature heart
  if (!hitFlash) {
    ctx.fillStyle = sap;
    ctx.beginPath();
    ctx.arc(2, -46, 5.2 + Math.sin(time * 5) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pale bone-bark demon skull & branching antler horns
  ctx.fillStyle = hitFlash ? '#ffffff' : barkHi;
  ctx.beginPath();
  ctx.ellipse(2, -69, 7, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Branching stag-demon horns
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#1f1a16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-3, -75);
  ctx.quadraticCurveTo(-14, -88, -10, -98);
  ctx.moveTo(-10, -86);
  ctx.lineTo(-19, -91);
  ctx.moveTo(4, -75);
  ctx.quadraticCurveTo(15, -89, 11, -99);
  ctx.moveTo(11, -86);
  ctx.lineTo(20, -90);
  ctx.stroke();

  ctx.fillStyle = sap;
  ctx.fillRect(4, -71, 4, 2.5);

  // Clawed thorn-staff arm
  ctx.save();
  ctx.translate(10, -52);
  ctx.rotate(swingAngle * 0.65);
  ctx.strokeStyle = bark;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 10);
  ctx.stroke();
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(14, -22);
  ctx.lineTo(12, 26);
  ctx.stroke();
  ctx.fillStyle = sap;
  ctx.beginPath();
  ctx.arc(14, -24, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBossBroodQueen(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const carapace = hitFlash ? '#ffffff' : isPhase2 ? '#4d7c0f' : '#293b14';
  const venom = isPhase2 ? '#bef264' : '#84cc16';

  // Six articulated spiked chitin legs
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const legSwing = stride * 4.5 * (i === 0 ? -1 : 1);
    ctx.beginPath();
    ctx.moveTo(i * 12, -18);
    ctx.lineTo(i * 23 + legSwing, -34);
    ctx.lineTo(i * 28 + legSwing, 0);
    ctx.stroke();
  }

  if (isPhase2) {
    ctx.fillStyle = 'rgba(190, 242, 100, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-10, -50, 26, 10, -0.35 + Math.sin(time * 8) * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pulsing venomous brood abdomen
  const pulse = 1 + Math.sin(time * 4) * 0.05;
  ctx.fillStyle = venom;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-15, -31, 19 * pulse, 15 * pulse, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Armored thorax
  ctx.fillStyle = carapace;
  ctx.beginPath();
  ctx.ellipse(8, -29, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Demon-horned insectoid skull & crown of horns
  const lungeX = unit.animState === 'windup' ? -3 : unit.animState === 'attack' ? 4 : 0;
  const lungeY = unit.animState === 'windup' ? -3 : 0;
  ctx.fillStyle = '#1a2e05';
  ctx.beginPath();
  ctx.arc(22 + lungeX, -37 + lungeY, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crown of curved insectoid demon horns
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#0f1f04';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(18 + lungeX, -46 + lungeY);
  ctx.quadraticCurveTo(12 + lungeX, -60 + lungeY, 6 + lungeX, -64 + lungeY);
  ctx.moveTo(22 + lungeX, -47 + lungeY);
  ctx.quadraticCurveTo(22 + lungeX, -63 + lungeY, 18 + lungeX, -67 + lungeY);
  ctx.moveTo(26 + lungeX, -45 + lungeY);
  ctx.quadraticCurveTo(32 + lungeX, -58 + lungeY, 29 + lungeX, -63 + lungeY);
  ctx.stroke();

  // Eyes + mandibles
  ctx.fillStyle = '#fde047';
  ctx.fillRect(24 + lungeX, -40 + lungeY, 4, 3);
  ctx.fillRect(27 + lungeX, -36 + lungeY, 3, 2.5);
  ctx.strokeStyle = '#bef264';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(30 + lungeX, -34 + lungeY);
  ctx.lineTo(36 + lungeX, -31 + lungeY);
  ctx.stroke();
}

function drawBossOathbreaker(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const plate = hitFlash ? '#ffffff' : '#18181b';
  const plateHi = hitFlash ? '#ffffff' : '#52525b';
  const crimson = isPhase2 ? '#f43f5e' : '#e11d48';
  const gold = '#d97706';

  drawCloak(ctx, -6, -64, -24, -4, 24, '#270a10', '#09090b', '#9f1239');
  drawArticulatedLeg(ctx, -9, -24, -11 - stride * 6, 0, plate, '#09090b', 6.5, gold);
  drawArticulatedLeg(ctx, 9, -24, 11 + stride * 6, 0, plate, '#09090b', 6.5, gold);

  // Shattered dark-gold broken halo hovering behind helm
  ctx.save();
  ctx.translate(-2, -74);
  ctx.rotate(Math.sin(time * 2.2) * 0.06);
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#f59e0b';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(0, 0, 17, Math.PI * 0.88, Math.PI * 1.48);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 17, Math.PI * 1.66, Math.PI * 2.15);
  ctx.stroke();
  ctx.restore();

  // Cracked blackened paladin cuirass with glowing crimson corruption fissures
  drawFacetedRect(ctx, -18, -64, 36, 42, plate, plateHi, '#09090b', '#78350f', 4);
  if (!hitFlash) {
    ctx.strokeStyle = crimson;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, -56);
    ctx.lineTo(2, -45);
    ctx.lineTo(-3, -34);
    ctx.moveTo(7, -54);
    ctx.lineTo(2, -45);
    ctx.lineTo(9, -31);
    ctx.stroke();
  }

  drawPauldron(ctx, -17, -60, 10, 7, plate, plateHi, gold);
  drawPauldron(ctx, 17, -60, 10, 7, plate, plateHi, gold);

  // Fallen knight helm + 6 sweeping demon horns (3 pairs)
  drawFacetedRect(ctx, -7, -79, 14, 15, plate, plateHi, '#09090b', INK_DARK, 2);
  ctx.fillStyle = crimson;
  ctx.fillRect(1, -73, 5.5, 2.5);

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#27272a';
  ctx.lineCap = 'round';
  const hornAngles = [
    [-6, -77, -18, -88, -22, -83],
    [-4, -79, -14, -95, -8, -98],
    [-1, -80, -6, -98, 2, -100],
    [3, -80, 10, -98, 16, -94],
    [6, -78, 18, -93, 22, -88],
    [7, -75, 20, -84, 24, -78],
  ];
  for (const [x0, y0, cx, cy, x1, y1] of hornAngles) {
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }

  // Corrupted Oathbreaker greatsword
  ctx.save();
  ctx.translate(15, -48);
  ctx.rotate(swingAngle * 0.92);
  ctx.fillStyle = hitFlash ? '#ffffff' : '#3f3f46';
  ctx.strokeStyle = crimson;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-1, -40, 7, 46);
  ctx.strokeRect(-1, -40, 7, 46);
  ctx.fillStyle = gold;
  ctx.fillRect(-6, 3, 17, 4);
  ctx.restore();
}

function drawBossGraveKing(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  _stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const hover = Math.sin(time * 3) * 4;
  const teal = isPhase2 ? '#38bdf8' : '#2dd4bf';

  ctx.save();
  ctx.translate(0, hover);

  // Tattered soul-bound royal robes
  ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-16, -60);
  ctx.lineTo(16, -60);
  ctx.lineTo(25, -4);
  ctx.lineTo(6, -12);
  ctx.lineTo(-10, -2);
  ctx.lineTo(-26, -10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = teal;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Skeletal ribplate armor
  drawFacetedRect(ctx, -14, -56, 28, 28, hitFlash ? '#ffffff' : '#334155', '#64748b', '#0f172a', INK_DARK, 3);
  if (!hitFlash) {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(-8, -50 + r * 6);
      ctx.lineTo(8, -50 + r * 6);
      ctx.stroke();
    }
  }
  drawPauldron(ctx, -12, -54, 8.5, 6, '#334155', '#94a3b8', teal);
  drawPauldron(ctx, 12, -54, 8.5, 6, '#334155', '#94a3b8', teal);

  // Demonic skeletal skull
  ctx.fillStyle = hitFlash ? '#ffffff' : '#e2e8f0';
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -66, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = teal;
  ctx.fillRect(2, -67, 5.5, 3);

  // Sweeping bone demon horns beneath ruined crown
  ctx.strokeStyle = hitFlash ? '#ffffff' : '#64748b';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(-7, -70);
  ctx.quadraticCurveTo(-18, -82, -14, -92);
  ctx.moveTo(7, -70);
  ctx.quadraticCurveTo(18, -82, 14, -92);
  ctx.stroke();

  // Ruined iron crown
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(-10, -72);
  ctx.lineTo(-12, -85);
  ctx.lineTo(-4, -76);
  ctx.lineTo(0, -88);
  ctx.lineTo(4, -76);
  ctx.lineTo(12, -85);
  ctx.lineTo(10, -72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spectral soulblade
  ctx.save();
  ctx.translate(14, -44);
  ctx.rotate(swingAngle);
  ctx.fillStyle = teal;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  ctx.fillRect(2, -36, 5.5, 38);
  ctx.strokeRect(2, -36, 5.5, 38);
  ctx.restore();

  ctx.restore();

  if (unit.shieldHp > 0) {
    ctx.strokeStyle = '#5eead4';
    ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -40 + hover, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawBossHollowReaper(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  _stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const hover = Math.sin(time * 3.4) * 4;
  const shroud = hitFlash ? '#ffffff' : '#111827';
  const crimson = isPhase2 ? '#fb7185' : '#e11d48';
  const wingFlap = Math.sin(time * 4.8) * 0.2;

  ctx.save();
  ctx.translate(0, hover);

  // Broad tattered demon wings
  ctx.save();
  ctx.translate(-4, -56);
  ctx.rotate(wingFlap);
  ctx.fillStyle = hitFlash ? '#ffffff' : '#1f121e';
  ctx.strokeStyle = crimson;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-34, -32);
  ctx.lineTo(-22, -10);
  ctx.lineTo(-38, 6);
  ctx.lineTo(-14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Elongated gaunt floating shroud & skeletal ribs
  ctx.fillStyle = shroud;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-12, -66);
  ctx.lineTo(12, -66);
  ctx.lineTo(18, -8);
  ctx.lineTo(4, -15);
  ctx.lineTo(-8, -4);
  ctx.lineTo(-20, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-7, -56 + i * 5);
      ctx.lineTo(8, -56 + i * 5);
      ctx.stroke();
    }
  }

  // Deep hood + pale skeletal skull mask + swept horns
  ctx.fillStyle = shroud;
  ctx.beginPath();
  ctx.arc(2, -74, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = hitFlash ? '#ffffff' : '#e5e7eb';
  ctx.beginPath();
  ctx.ellipse(5, -73, 6, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crimson;
  ctx.fillRect(6, -75, 4, 2.2);

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#1f2937';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-2, -82);
  ctx.quadraticCurveTo(-14, -95, -18, -92);
  ctx.moveTo(4, -83);
  ctx.quadraticCurveTo(10, -97, 4, -100);
  ctx.stroke();

  // Enormous curved crescent war-scythe
  ctx.save();
  ctx.translate(12, -48);
  ctx.rotate(swingAngle * 0.95);
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-6, 36);
  ctx.lineTo(6, -42);
  ctx.stroke();

  ctx.fillStyle = hitFlash ? '#ffffff' : '#d1d5db';
  ctx.strokeStyle = crimson;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(6, -42);
  ctx.quadraticCurveTo(34, -40, 36, -12);
  ctx.quadraticCurveTo(24, -29, 5, -33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawBossAbyssalTyrant(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const basalt = hitFlash ? '#ffffff' : '#18181f';
  const basaltHi = hitFlash ? '#ffffff' : '#3f3f52';
  const abyss = isPhase2 ? '#e879f9' : '#a855f7';

  drawArticulatedLeg(ctx, -14, -26, -16 - stride * 5, 0, basalt, '#09090d', 9.5, abyss);
  drawArticulatedLeg(ctx, 14, -26, 16 + stride * 5, 0, basalt, '#09090d', 9.5, abyss);

  // Towering black stone torso armor
  drawFacetedRect(ctx, -28, -72, 56, 48, basalt, basaltHi, '#09090d', '#581c87', 5);
  drawPauldron(ctx, -26, -67, 13, 9, basalt, basaltHi, abyss);
  drawPauldron(ctx, 26, -67, 13, 9, basalt, basaltHi, abyss);

  // Swirling abyssal core inside chest fissure
  if (!hitFlash) {
    const corePulse = 9 + Math.sin(time * 6.5) * 1.6;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
    ctx.beginPath();
    ctx.arc(2, -48, corePulse + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = abyss;
    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(2, -48, corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Brutal stone helm + 4 enormous horns
  drawFacetedRect(ctx, -8, -86, 18, 16, basalt, basaltHi, '#09090d', INK_DARK, 3);
  ctx.fillStyle = abyss;
  ctx.fillRect(2, -80, 6.5, 3);

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#27272a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-6, -83);
  ctx.quadraticCurveTo(-22, -96, -20, -104);
  ctx.moveTo(8, -83);
  ctx.quadraticCurveTo(24, -96, 22, -104);
  ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-3, -86);
  ctx.quadraticCurveTo(-11, -101, -6, -107);
  ctx.moveTo(5, -86);
  ctx.quadraticCurveTo(13, -101, 8, -107);
  ctx.stroke();

  // Colossal rune-bound gauntlets
  ctx.save();
  ctx.translate(22, -48);
  ctx.rotate(swingAngle * 0.8);
  drawFacetedRect(ctx, -7, -4, 15, 28, basaltHi, '#6b7280', '#09090d', abyss, 3);
  ctx.restore();
}

function drawBossStormWyrm(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  time: number,
  hitFlash: boolean
) {
  const isPhase2 = unit.bossPhase >= 2;
  const scales = hitFlash ? '#ffffff' : isPhase2 ? '#3b0764' : '#1e1b4b';
  const lightning = isPhase2 ? '#facc15' : '#38bdf8';
  const wingFlap = unit.isLanded ? 0.14 : Math.sin(time * 7.5) * 0.55;

  if (isPhase2) {
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -26, 40, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Barbed dragon tail
  ctx.strokeStyle = scales;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -20);
  ctx.quadraticCurveTo(-34, -10 + Math.sin(time * 5) * 6, -48, -24);
  ctx.stroke();

  // Large demonic dragon wings crackling with storm energy
  ctx.save();
  ctx.translate(-2, -30);
  ctx.rotate(wingFlap);
  ctx.fillStyle = isPhase2 ? '#581c87' : '#312e81';
  ctx.strokeStyle = lightning;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-32, -40);
  ctx.lineTo(-10, -24);
  ctx.lineTo(12, -32);
  ctx.lineTo(8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Scaled torso + lightning veins
  ctx.fillStyle = scales;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, -22, 23, 12.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!hitFlash) {
    ctx.strokeStyle = lightning;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, -22);
    ctx.lineTo(-2, -26);
    ctx.lineTo(4, -19);
    ctx.lineTo(12, -23);
    ctx.stroke();
  }

  // Dragon head + maw
  ctx.fillStyle = scales;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(13, -25);
  ctx.lineTo(24, -44);
  ctx.lineTo(40, -38);
  ctx.lineTo(35, -28);
  ctx.lineTo(20, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jagged swept dragon horns
  ctx.strokeStyle = lightning;
  ctx.lineWidth = unit.animState === 'windup' || unit.animState === 'attack' ? 3.4 : 2.6;
  ctx.beginPath();
  ctx.moveTo(23, -43);
  ctx.lineTo(10, -58);
  ctx.moveTo(27, -42);
  ctx.lineTo(16, -54);
  ctx.stroke();

  if (unit.animState === 'windup') {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(36, -32, 6.5 + Math.sin(time * 14) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fde047';
  ctx.fillRect(28, -39, 4.5, 3);
}

function drawBossBlackGateSovereign(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  stride: number,
  swingAngle: number,
  time: number,
  hitFlash: boolean
) {
  const phase = unit.bossPhase;
  const isPhase2 = phase >= 2;
  const isPhase3 = phase === 3;
  const plate = hitFlash ? '#ffffff' : '#12101a';
  const plateHi = hitFlash ? '#ffffff' : '#3b3355';
  const coreColor = isPhase3 ? '#facc15' : isPhase2 ? '#f43f5e' : '#dc2626';
  const trim = isPhase3 ? '#fbbf24' : '#991b1b';
  const wingSpread = isPhase3 ? 1.18 : isPhase2 ? 1.08 : 1.0;
  const wingBob = Math.sin(time * (isPhase3 ? 6.5 : 3.8)) * 0.14;

  // Enormous demonic wings behind Sovereign
  ctx.save();
  ctx.translate(-4, -62);
  ctx.scale(wingSpread, wingSpread);
  ctx.rotate(wingBob);
  ctx.fillStyle = hitFlash ? '#ffffff' : '#180c16';
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-48, -38);
  ctx.lineTo(-32, -16);
  ctx.lineTo(-54, 4);
  ctx.lineTo(-26, 8);
  ctx.lineTo(-38, 28);
  ctx.lineTo(-10, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tattered imperial mantle
  drawCloak(ctx, -6, -68, -26, -3, 28, '#1f0b14', '#09060a', trim);

  // Heavy greaves
  drawArticulatedLeg(ctx, -10, -25, -12 - stride * 6, 0, plate, '#09080f', 7.2, trim);
  drawArticulatedLeg(ctx, 10, -25, 12 + stride * 6, 0, plate, '#09080f', 7.2, trim);

  // Ancient black overlord cuirass
  drawFacetedRect(ctx, -21, -69, 42, 46, plate, plateHi, '#07060b', trim, 5);
  drawPauldron(ctx, -20, -65, 11.5, 8, plate, plateHi, trim);
  drawPauldron(ctx, 20, -65, 11.5, 8, plate, plateHi, trim);

  // Glowing corrupted chest core
  if (!hitFlash) {
    const r = 7.5 + Math.sin(time * (isPhase3 ? 9 : 5)) * 1.4;
    ctx.fillStyle = isPhase3 ? 'rgba(250, 204, 21, 0.3)' : 'rgba(220, 38, 38, 0.28)';
    ctx.beginPath();
    ctx.arc(3, -48, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = coreColor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(3, -48 - r);
    ctx.lineTo(3 + r * 0.8, -48);
    ctx.lineTo(3, -48 + r);
    ctx.lineTo(3 - r * 0.8, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Crowned obsidian demon helm + multi-horn silhouette
  drawFacetedRect(ctx, -8, -85, 17, 16, plate, plateHi, '#07060b', trim, 2);
  ctx.fillStyle = coreColor;
  ctx.fillRect(1, -78, 6.5, 2.8);

  ctx.strokeStyle = hitFlash ? '#ffffff' : '#1f1b2e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-6, -82);
  ctx.quadraticCurveTo(-20, -96, -24, -90);
  ctx.moveTo(-2, -84);
  ctx.quadraticCurveTo(-12, -104, -5, -108);
  ctx.moveTo(5, -84);
  ctx.quadraticCurveTo(14, -104, 8, -108);
  ctx.moveTo(7, -81);
  ctx.quadraticCurveTo(22, -94, 26, -88);
  ctx.stroke();

  if (isPhase3 && !hitFlash) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -52, 42 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sovereign Abyssal Greatblade
  ctx.save();
  ctx.translate(18, -48);
  ctx.rotate(swingAngle * 0.92);
  ctx.fillStyle = hitFlash ? '#ffffff' : '#1f1b2e';
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-1, -46, 8, 52);
  ctx.strokeRect(-1, -46, 8, 52);
  ctx.fillStyle = trim;
  ctx.fillRect(-7, 2, 20, 4.5);
  ctx.restore();
}

