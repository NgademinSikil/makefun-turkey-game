// GOBBLE RUN — every pixel, drawn on canvas. No image assets, no fonts
// from the network: the whole look is vector shapes and system fonts, so the
// game renders identically offline and in a screenshot.

import { VIEW, GOAL_METRES, LIVES_START, LEVELS } from './config.js';
import { metresOf, levelOf, paletteOf, scoreOf } from './world.js';

export const MUTE_BUTTON = { x: 1146, y: 12, w: 54, h: 40 };
export const PAUSE_BUTTON = { x: 1208, y: 12, w: 54, h: 40 };

export function hudButtonAt(x, y) {
  if (x >= MUTE_BUTTON.x && x <= MUTE_BUTTON.x + MUTE_BUTTON.w && y >= MUTE_BUTTON.y && y <= MUTE_BUTTON.y + MUTE_BUTTON.h) return 'mute';
  if (x >= PAUSE_BUTTON.x && x <= PAUSE_BUTTON.x + PAUSE_BUTTON.w && y >= PAUSE_BUTTON.y && y <= PAUSE_BUTTON.y + PAUSE_BUTTON.h) return 'pause';
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.9);
  ctx.fill();
}

function drawTurkey(ctx, world, x, groundY, scale, running) {
  const t = world.turkey;
  const feet = groundY - t.y;
  const bob = running ? Math.sin(t.runCycle) * 3 : Math.sin(world.time * 2) * 2;
  const sliding = t.sliding;
  ctx.save();
  ctx.translate(x, feet + bob * 0.4);
  ctx.scale(scale, scale);
  // blinking while invincible
  if (world.phase === 'playing' && world.time < t.invincibleUntil && Math.floor(world.time * 12) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }
  // tail fan
  ctx.fillStyle = '#a8642e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(-0.5 + (i + 2) * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -16, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98f4e';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-24, -36);
    ctx.rotate((i) * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, -14, 5, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#e8915a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = running ? Math.sin(t.runCycle * 2) * 10 : 0;
  if (sliding) {
    ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(6, 0);
    ctx.moveTo(6, -8); ctx.lineTo(18, 0);
    ctx.stroke();
  } else if (t.y > 2) {
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(-12, 0);
    ctx.moveTo(8, -10); ctx.lineTo(12, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -10); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
  }
  // body
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, sliding ? -22 : -34, sliding ? 36 : 30, sliding ? 20 : 28, sliding ? 0.15 : -0.1, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#6e4423';
  const wingFlap = running ? Math.sin(t.runCycle * 2) * 4 : 0;
  ctx.beginPath();
  ctx.ellipse(-4, -34 + wingFlap, 16, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // head + neck
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.ellipse(24, sliding ? -40 : -58, 13, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // beak + wattle
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.moveTo(34, -60); ctx.lineTo(46, -55); ctx.lineTo(34, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f30';
  ctx.beginPath();
  ctx.ellipse(30, -46, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 28, -62, 2.6, 2.6);
  ctx.restore();
}

function drawFarmer(ctx, world) {
  const f = world.farmer;
  const groundY = VIEW.groundY;
  const lunge = f.lunge > 0 ? 10 : 0;
  const bob = Math.abs(Math.sin(world.time * 9)) * 4;
  ctx.save();
  ctx.translate(f.x + lunge, groundY - bob);
  // legs (running)
  ctx.strokeStyle = '#2c4a7a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const swing = Math.sin(world.time * 9) * 12;
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // overalls
  ctx.fillStyle = '#3a6ea8';
  roundRect(ctx, -14, -62, 30, 32, 6);
  ctx.fill();
  // shirt
  ctx.fillStyle = '#c94f38';
  roundRect(ctx, -15, -84, 32, 26, 8);
  ctx.fill();
  // arm with knife (raised while winding up a throw)
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -76);
  ctx.lineTo(f.winding > 0 ? 34 : 26, f.winding > 0 ? -100 : -70);
  ctx.stroke();
  // the knife in his hand
  ctx.save();
  ctx.translate(f.winding > 0 ? 36 : 28, f.winding > 0 ? -102 : -72);
  ctx.rotate(f.winding > 0 ? -0.9 : 0.5);
  ctx.fillStyle = '#dfe6ee';
  ctx.fillRect(-2, -16, 5, 18);
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(-3, 2, 7, 7);
  ctx.restore();
  // head + beard + straw hat
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, 2, -94, 11, 12);
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(2, -84, 9, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(2, -102, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -116, 20, 12);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 7, -96, 2, 2);
  ctx.restore();
}

function drawHazard(ctx, world, hazard) {
  const { kind, x, y, w, h } = hazard;
  if (kind === 'fence') {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x, y + 8, 8, h - 8);
    ctx.fillRect(x + w - 8, y + 8, 8, h - 8);
    ctx.fillRect(x - 6, y + 16, w + 12, 8);
    ctx.fillRect(x - 6, y + 38, w + 12, 8);
    ctx.fillStyle = '#8a5f38';
    ctx.beginPath();
    ctx.moveTo(x, y + 8); ctx.lineTo(x + 4, y - 4); ctx.lineTo(x + 8, y + 8);
    ctx.moveTo(x + w - 8, y + 8); ctx.lineTo(x + w - 4, y - 4); ctx.lineTo(x + w, y + 8);
    ctx.fill();
  } else if (kind === 'hay') {
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c99428';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, w / 2 - 8 + i * 6, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e86a1e';
    ellipse(ctx, x + w / 2, y + h / 2 + 4, w / 2, h / 2 - 2);
    ctx.strokeStyle = '#c94f14';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + i * 10, y + h / 2 + 4, 8, h / 2 - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4c9242';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2 + 4, y - 8);
    ctx.stroke();
  } else if (kind === 'oven') {
    // brick oven with a live fire: jump it, do not touch it
    ctx.fillStyle = '#8a4a3a';
    roundRect(ctx, x, y + 10, w, h - 10, 8);
    ctx.fill();
    ctx.strokeStyle = '#6e3527';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 28 + row * 22);
      ctx.lineTo(x + w - 6, y + 28 + row * 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - 8, 26, Math.PI, 0);
    ctx.fill();
    // fire
    const flick = Math.sin(world.time * 11 + x) * 4;
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 16, y + h - 8);
    ctx.quadraticCurveTo(x + w / 2 - 10, y + h - 34 + flick, x + w / 2, y + h - 44 + flick);
    ctx.quadraticCurveTo(x + w / 2 + 10, y + h - 34 - flick, x + w / 2 + 16, y + h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 9, y + h - 8);
    ctx.quadraticCurveTo(x + w / 2 - 5, y + h - 24, x + w / 2, y + h - 30);
    ctx.quadraticCurveTo(x + w / 2 + 5, y + h - 24, x + w / 2 + 9, y + h - 8);
    ctx.closePath();
    ctx.fill();
    // chimney
    ctx.fillStyle = '#6e3527';
    ctx.fillRect(x + w - 26, y - 16, 16, 22);
  } else if (kind === 'knife') {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(hazard.spin ?? 0);
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-34, -5); ctx.lineTo(18, -5); ctx.lineTo(34, 0); ctx.lineTo(18, 5); ctx.lineTo(-34, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4423';
    roundRect(ctx, -44, -6, 14, 12, 3);
    ctx.fill();
    ctx.restore();
  }
}

function drawPickup(ctx, world, pickup) {
  const bob = Math.sin(world.time * 3 + pickup.bob) * 4;
  const x = pickup.x;
  const y = pickup.y + bob;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, x, y, 12, 18);
    ctx.fillStyle = '#e8b93c';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ellipse(ctx, x + c * 6, y + r * 9, 2, 2.6);
      }
    }
    ctx.fillStyle = '#4c9242';
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 8); ctx.lineTo(x - 20, y + 22); ctx.lineTo(x - 4, y + 14);
    ctx.moveTo(x + 12, y + 8); ctx.lineTo(x + 20, y + 22); ctx.lineTo(x + 4, y + 14);
    ctx.fill();
  } else if (pickup.kind === 'pie') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 10); ctx.lineTo(x + 18, y + 10); ctx.lineTo(x, y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8642e';
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 10); ctx.lineTo(x + 18, y + 10); ctx.lineTo(x + 14, y + 16); ctx.lineTo(x - 14, y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d94f30';
    ellipse(ctx, x, y - 2, 4, 4);
  } else if (pickup.kind === 'feather') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8b93c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.restore();
  } else if (pickup.kind === 'heart') {
    const pulse = 1 + Math.sin(world.time * 5) * 0.12;
    drawHeart(ctx, x, y, 13 * pulse, '#e8443a');
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const alpha = 1 - p.life / p.maxLife;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'spark') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawBackground(ctx, world) {
  const pal = paletteOf(world);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY + 2);

  // sun or moon
  ctx.fillStyle = pal.sun;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(1080, levelOf(world) >= 5 ? 110 : 120, levelOf(world) >= 5 ? 34 : 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(1080, levelOf(world) >= 5 ? 110 : 120, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const cloud of world.decor.clouds) {
    ctx.save();
    ctx.translate(cloud.x, cloud.y);
    ctx.scale(cloud.s, cloud.s);
    ellipse(ctx, 0, 0, 52, 18);
    ellipse(ctx, -28, 6, 32, 14);
    ellipse(ctx, 30, 6, 34, 14);
    ctx.restore();
  }

  // far hills
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.groundY);
  for (let x = 0; x <= VIEW.width; x += 20) {
    ctx.lineTo(x, VIEW.groundY - 90 - Math.sin((x + world.distancePx * 0.12) / 260) * 34);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY);
  ctx.closePath();
  ctx.fill();

  // barn, drifting slowly with the run
  const barnX = 980 - ((world.distancePx * 0.2) % 1700);
  ctx.fillStyle = '#a83a2a';
  ctx.fillRect(barnX, 380, 190, 150);
  ctx.fillStyle = '#7e2a1e';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 384); ctx.lineTo(barnX + 95, 300); ctx.lineTo(barnX + 202, 384);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(barnX + 62, 442); ctx.lineTo(barnX + 128, 508);
  ctx.moveTo(barnX + 128, 442); ctx.lineTo(barnX + 62, 508);
  ctx.stroke();
  ctx.strokeRect(barnX + 62, 442, 66, 66);

  // near hills + trees
  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.groundY);
  for (let x = 0; x <= VIEW.width; x += 20) {
    ctx.lineTo(x, VIEW.groundY - 34 - Math.sin((x + world.distancePx * 0.35) / 200) * 18);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY);
  ctx.closePath();
  ctx.fill();

  for (const tree of world.decor.trees) {
    ctx.fillStyle = '#5d3f28';
    ctx.fillRect(tree.x - 4, VIEW.groundY - 74, 9, 74);
    ctx.fillStyle = tree.kind === 0 ? '#c96f2e' : tree.kind === 1 ? '#d94f30' : '#e8a13c';
    ctx.beginPath();
    ctx.arc(tree.x, VIEW.groundY - 92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tree.x - 22, VIEW.groundY - 74, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tree.x + 22, VIEW.groundY - 74, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // ground
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = pal.grass;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.fillRect(x, VIEW.groundY + 26, 46, 5);
  }
  // yard pumpkins and grass tufts
  for (const pumpkin of world.decor.yardPumpkins) {
    ctx.fillStyle = '#e86a1e';
    ellipse(ctx, pumpkin.x, VIEW.groundY + 44, 22 * pumpkin.s, 16 * pumpkin.s);
  }
  ctx.strokeStyle = pal.grass;
  ctx.lineWidth = 2;
  for (const tuft of world.decor.tufts) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, VIEW.groundY + 8);
    ctx.lineTo(tuft.x - 4, VIEW.groundY - 6 * tuft.s);
    ctx.moveTo(tuft.x + 4, VIEW.groundY + 8);
    ctx.lineTo(tuft.x + 8, VIEW.groundY - 6 * tuft.s);
    ctx.stroke();
  }

  // falling leaves
  for (const leaf of world.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.sway);
    ctx.fillStyle = leaf.color;
    ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size / 2);
    ctx.restore();
  }
}

function drawHUD(ctx, world, muted) {
  const metres = Math.floor(metresOf(world));
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  roundRect(ctx, 0, 0, VIEW.width, 64, 0);
  ctx.fill();

  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOBBLE RUN', 18, 32);
  ctx.fillStyle = '#fff';
  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`LEVEL ${levelOf(world)} — ${LEVELS[levelOf(world) - 1].name.toUpperCase()}`, 18, 52);

  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 24px "Trebuchet MS", sans-serif';
  ctx.fillText(`SCORE ${scoreOf(world)}`, 330, 26);
  ctx.fillStyle = '#fff';
  ctx.font = '700 16px "Trebuchet MS", sans-serif';
  ctx.fillText(`${metres} m  /  ${GOAL_METRES} m to the forest`, 330, 50);

  // progress to the forest
  const barX = 640;
  const barW = 300;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 20, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, barX, 20, Math.max(14, (barW * metres) / GOAL_METRES), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.fillText('FOREST', barX + barW + 10, 27);
  ctx.fillStyle = '#2f6b2a';
  ctx.beginPath();
  ctx.arc(barX + barW + 4, 52, 8, 0, Math.PI * 2);
  ctx.fill();

  // lives
  for (let i = 0; i < LIVES_START; i++) {
    drawHeart(ctx, 1000 + i * 30, 32, 11, i < world.hearts ? '#e8443a' : 'rgba(255,255,255,0.25)');
  }

  // mute + pause buttons
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  roundRect(ctx, PAUSE_BUTTON.x, PAUSE_BUTTON.y, PAUSE_BUTTON.w, PAUSE_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(muted ? '✕' : '♪', MUTE_BUTTON.x + 27, MUTE_BUTTON.y + 22);
  ctx.fillText('II', PAUSE_BUTTON.x + 27, PAUSE_BUTTON.y + 22);
  ctx.textAlign = 'left';

  // level banner
  if (world.banner) {
    ctx.fillStyle = 'rgba(20,16,10,0.78)';
    const text = world.banner.text;
    ctx.font = '800 34px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(text).width + 56;
    roundRect(ctx, (VIEW.width - w) / 2, 96, w, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.textAlign = 'center';
    ctx.fillText(text, VIEW.width / 2, 126);
    ctx.textAlign = 'left';
  }

  // hurt flash
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(220,40,20,${Math.min(0.35, world.flash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20,12,6,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 84px "Trebuchet MS", sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = '700 28px "Trebuchet MS", sans-serif';
  ctx.fillText('A turkey\u2019s great escape — Thanksgiving is coming. Run!', VIEW.width / 2, 238);
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The farmer is behind you. Jump the fences, the hay and the oven —', VIEW.width / 2, 300);
  ctx.fillText('slide under his carving knives, grab corn and pie, and reach the forest.', VIEW.width / 2, 328);

  ctx.fillStyle = 'rgba(20,16,10,0.78)';
  roundRect(ctx, VIEW.width / 2 - 250, 380, 500, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 30px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 414);
  ctx.fillStyle = '#fff';
  ctx.font = '700 17px "Trebuchet MS", sans-serif';
  ctx.fillText('SPACE / ↑ / click — jump      ↓ / S — slide      P — pause      M — sound', VIEW.width / 2, 448);

  ctx.fillStyle = '#fff';
  ctx.font = '700 18px "Trebuchet MS", sans-serif';
  ctx.fillText(`3 lives  •  1000 m to the forest  •  Best escape: ${world.best} m`, VIEW.width / 2, 520);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, escaped) {
  ctx.fillStyle = escaped ? 'rgba(16,40,16,0.55)' : 'rgba(30,10,6,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8fe388' : '#ff8a5c';
  ctx.font = '900 76px "Trebuchet MS", sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 230);
  ctx.fillStyle = '#fff';
  ctx.font = '700 26px "Trebuchet MS", sans-serif';
  ctx.fillText(
    escaped
      ? 'You reached the forest — Thanksgiving is cancelled (for you).'
      : `The farmer got you at ${Math.floor(metresOf(world))} m. The oven waits for no turkey.`,
    VIEW.width / 2,
    286,
  );
  ctx.font = '800 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`SCORE ${scoreOf(world)}   •   DISTANCE ${Math.floor(metresOf(world))} m   •   BEST ${world.best} m`, VIEW.width / 2, 350);
  ctx.fillStyle = '#fff';
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 410);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,16,10,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '900 64px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 330);
  ctx.font = '700 22px "Trebuchet MS", sans-serif';
  ctx.fillText('Press P or click the pause button to keep running', VIEW.width / 2, 380);
  ctx.textAlign = 'left';
}

export function drawScene(ctx, world, muted) {
  drawBackground(ctx, world);
  for (const pickup of world.pickups) drawPickup(ctx, world, pickup);
  for (const hazard of world.hazards) drawHazard(ctx, world, hazard);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world, 220, VIEW.groundY, 1, world.phase === 'playing');
  drawParticles(ctx, world);
  drawHUD(ctx, world, muted);
  if (world.phase === 'title') drawTitle(ctx, world);
  else if (world.phase === 'caught') drawEnd(ctx, world, false);
  else if (world.phase === 'escaped') drawEnd(ctx, world, true);
  else if (world.phase === 'paused') drawPaused(ctx);
  else if (world.phase === 'playing' && world.time < 6) {
    ctx.fillStyle = 'rgba(20,16,10,0.6)';
    ctx.font = '700 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE / click — jump      ↓ — slide under the knives', VIEW.width / 2, VIEW.height - 24);
    ctx.textAlign = 'left';
  }
}
