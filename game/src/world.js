// GOBBLE RUN — the run itself: physics, spawning, collisions, scoring.
// The turkey runs right while the farm scrolls left. The farmer chases from
// behind and throws carving knives; fences, hay, pumpkins and the oven sit on
// the path and must be jumped. Reach 1000 m and the forest saves you.

import {
  VIEW,
  GOAL_METRES,
  PX_PER_METRE,
  PLAYER,
  LIVES_START,
  BASE_SPEED,
  SPEED_PER_LEVEL,
  COMBO_STEP,
  COMBO_MAX,
  LEVELS,
  PICKUPS,
  HAZARDS,
} from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const metresOf = (world) => world.distancePx / PX_PER_METRE;
export const levelOf = (world) =>
  Math.min(LEVELS.length, Math.floor(metresOf(world) / 250) + 1);
export const speedOf = (world) => BASE_SPEED + (levelOf(world) - 1) * SPEED_PER_LEVEL;
export const paletteOf = (world) => LEVELS[levelOf(world) - 1];

function loadBest() {
  try {
    return Number(window.localStorage.getItem('gobble-run-best') || 0) || 0;
  } catch (err) {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('gobble-run-best', String(value));
  } catch (err) {
    // best distance is a nicety, never a failure
  }
}

export function createWorld(seed) {
  const world = {
    seed,
    rng: mulberry32(seed),
    phase: 'title', // title | playing | paused | caught | escaped
    time: 0,
    distancePx: 0,
    bonusScore: 0,
    combo: 0,
    hearts: LIVES_START,
    best: loadBest(),
    turkey: { y: 0, vy: 0, sliding: false, runCycle: 0, invincibleUntil: -1 },
    farmer: { x: 78, lunge: 0, throwIn: 2.4, winding: 0, knivesLeft: 0, throwGap: 0 },
    hazards: [],
    pickups: [],
    particles: [],
    leaves: [],
    decor: { clouds: [], trees: [], tufts: [], yardPumpkins: [] },
    spawnIn: 420,
    banner: null,
    flash: 0,
    dustIn: 0,
  };
  seedDecor(world);
  seedLeaves(world);
  return world;
}

function seedDecor(world) {
  const rng = world.rng;
  world.decor.clouds = [];
  for (let i = 0; i < 6; i++) {
    world.decor.clouds.push({
      x: rng() * 1400,
      y: 40 + rng() * 130,
      s: 0.6 + rng() * 0.9,
      drift: 6 + rng() * 10,
    });
  }
  world.decor.trees = [];
  for (let i = 0; i < 7; i++) {
    world.decor.trees.push({ x: i * 210 + rng() * 90, kind: i % 3 });
  }
  world.decor.tufts = [];
  for (let i = 0; i < 16; i++) {
    world.decor.tufts.push({ x: rng() * 1400, s: 0.7 + rng() * 0.6 });
  }
  world.decor.yardPumpkins = [];
  for (let i = 0; i < 5; i++) {
    world.decor.yardPumpkins.push({ x: 300 + rng() * 1100, s: 0.7 + rng() * 0.5 });
  }
}

function seedLeaves(world) {
  world.leaves = [];
  for (let i = 0; i < 14; i++) {
    world.leaves.push({
      x: world.rng() * 1280,
      y: world.rng() * 720,
      vy: 22 + world.rng() * 26,
      sway: world.rng() * 6.28,
      size: 5 + world.rng() * 5,
      color: ['#e8915a', '#d94f30', '#f2c14e', '#a8642e'][i % 4],
    });
  }
}

export function startRun(world) {
  world.phase = 'playing';
  world.time = 0;
  world.distancePx = 0;
  world.bonusScore = 0;
  world.combo = 0;
  world.hearts = LIVES_START;
  world.turkey = { y: 0, vy: 0, sliding: false, runCycle: 0, invincibleUntil: -1 };
  world.farmer = { x: 78, lunge: 0, throwIn: 2.6, winding: 0, knivesLeft: 0, throwGap: 0 };
  world.hazards = [];
  world.pickups = [];
  world.particles = [];
  world.spawnIn = 420;
  world.banner = { text: 'LEVEL 1 — MORNING', until: 2.2 };
  world.flash = 0;
}

export function togglePause(world) {
  if (world.phase === 'playing') world.phase = 'paused';
  else if (world.phase === 'paused') world.phase = 'playing';
}

export function scoreOf(world) {
  return Math.floor(metresOf(world)) + world.bonusScore;
}

function multiplierOf(world) {
  return Math.min(COMBO_MAX, 1 + Math.floor(world.combo / COMBO_STEP));
}

function burst(world, x, y, kind, count) {
  for (let i = 0; i < count; i++) {
    const angle = world.rng() * Math.PI * 2;
    const speed = 60 + world.rng() * 180;
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0,
      maxLife: 0.5 + world.rng() * 0.5,
      kind,
      size: 3 + world.rng() * 5,
      color:
        kind === 'feather'
          ? ['#8a5a2b', '#fff', '#c98f4e'][i % 3]
          : ['#ffd94d', '#fff3c4', '#ffb52e'][i % 3],
    });
  }
}

function pickWeighted(world, table) {
  let total = 0;
  for (const entry of table) total += entry.weight;
  let roll = world.rng() * total;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) return entry.kind;
  }
  return table[table.length - 1].kind;
}

function spawnPattern(world) {
  const level = levelOf(world);
  const speed = speedOf(world);
  const x0 = VIEW.width + 80;
  const roll = world.rng();
  if (roll < 0.34) {
    // a jump hazard, sometimes two in a row
    const kind = pickWeighted(world, [
      { kind: 'fence', weight: HAZARDS.fence.weight },
      { kind: 'hay', weight: HAZARDS.hay.weight },
      { kind: 'pumpkin', weight: HAZARDS.pumpkin.weight },
      { kind: 'oven', weight: level >= 2 ? HAZARDS.oven.weight : 1 },
    ]);
    addHazard(world, kind, x0);
    if (world.rng() < 0.4) addHazard(world, pickWeighted(world, [
      { kind: 'fence', weight: 5 },
      { kind: 'hay', weight: 4 },
      { kind: 'pumpkin', weight: 4 },
    ]), x0 + 190);
    world.spawnIn = 300 + world.rng() * 260;
  } else if (roll < 0.52 && level >= 2) {
    // the farmer throws knives — they come from behind, so slide or jump
    world.farmer.knivesLeft = 1 + Math.floor(world.rng() * 2);
    world.farmer.throwGap = 0;
    world.spawnIn = 340 + world.rng() * 220;
  } else if (roll < 0.72) {
    // a line of corn to run through
    for (let i = 0; i < 4; i++) addPickup(world, 'corn', x0 + i * 70, VIEW.groundY - 70);
    world.spawnIn = 320 + world.rng() * 240;
  } else if (roll < 0.86) {
    // a jump arc: corn up high, pie at the top
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const y = VIEW.groundY - 60 - Math.sin(t * Math.PI) * 110;
      addPickup(world, i === 2 ? 'pie' : 'corn', x0 + i * 70, y);
    }
    world.spawnIn = 340 + world.rng() * 220;
  } else if (world.hearts < LIVES_START && world.rng() < 0.5) {
    addPickup(world, 'heart', x0, VIEW.groundY - 90);
    world.spawnIn = 380 + world.rng() * 200;
  } else {
    addPickup(world, 'feather', x0, VIEW.groundY - 170);
    addPickup(world, 'corn', x0 + 80, VIEW.groundY - 70);
    world.spawnIn = 360 + world.rng() * 220;
  }
  void speed;
}

function addHazard(world, kind, x) {
  const def = HAZARDS[kind];
  world.hazards.push({ kind, x, y: VIEW.groundY - def.height, w: def.width, h: def.height });
}

function addPickup(world, kind, x, y) {
  world.pickups.push({ kind, x, y, taken: false, bob: world.rng() * 6.28 });
}

function turkeyBox(world) {
  const t = world.turkey;
  const feet = VIEW.groundY - t.y;
  if (t.sliding) return { x: PLAYER.x - 26, y: feet - PLAYER.slideHeight, w: PLAYER.slideWidth, h: PLAYER.slideHeight };
  return { x: PLAYER.x - 20, y: feet - PLAYER.height, w: 44, h: PLAYER.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hurtTurkey(world, audio) {
  world.hearts -= 1;
  world.combo = 0;
  world.turkey.invincibleUntil = world.time + PLAYER.invincibleMs / 1000;
  world.farmer.lunge = 0.6;
  world.flash = 0.22;
  const feet = VIEW.groundY - world.turkey.y;
  burst(world, PLAYER.x, feet - 40, 'feather', 14);
  audio.play('hurt');
  if (world.hearts <= 0) {
    world.phase = 'caught';
    world.farmer.x = PLAYER.x - 78;
    audio.play('caught');
    const metres = Math.floor(metresOf(world));
    if (metres > world.best) {
      world.best = metres;
      saveBest(metres);
    }
  }
}

function updatePlaying(world, input, audio, dt) {
  const speed = speedOf(world);
  const levelBefore = levelOf(world);
  world.time += dt;
  world.distancePx += speed * dt;

  // level up: new sky, faster run, a banner
  const level = levelOf(world);
  if (level > levelBefore) {
    const names = LEVELS[level - 1].name.toUpperCase();
    world.banner = { text: `LEVEL ${level} — ${names}`, until: 2.4 };
    audio.play('level');
  }
  if (world.banner && world.time > world.banner.until) world.banner = null;
  if (world.flash > 0) world.flash -= dt;

  // the turkey: jump, slide, gravity
  const turkey = world.turkey;
  const onGround = turkey.y <= 0;
  if (input.consumeJump() && onGround) {
    turkey.vy = PLAYER.jumpVelocity;
    audio.play('jump');
  }
  if (input.slideHeld && onGround) turkey.sliding = true;
  else if (!input.slideHeld) turkey.sliding = false;
  if (input.slideHeld && !onGround && turkey.vy > -100) turkey.vy = 520; // slam down
  turkey.vy += PLAYER.gravity * dt;
  // y is height above the ground: a negative vy (up) raises it.
  turkey.y = Math.max(0, turkey.y - turkey.vy * dt);
  if (turkey.y === 0 && turkey.vy > 0) turkey.vy = 0;
  turkey.runCycle += dt * (4 + speed / 90);

  // running dust
  world.dustIn -= dt;
  if (onGround && world.dustIn <= 0) {
    world.dustIn = 0.14;
    world.particles.push({
      x: PLAYER.x - 24, y: VIEW.groundY - 4,
      vx: -40 - world.rng() * 40, vy: -30 - world.rng() * 30,
      life: 0, maxLife: 0.45, kind: 'dust', size: 3 + world.rng() * 3, color: '#cbb28a',
    });
  }

  // the farmer: he gains when you stumble, and throws knives
  const targetX = 78 + (LIVES_START - world.hearts) * 42;
  world.farmer.x += (targetX - world.farmer.x) * Math.min(1, dt * 1.5);
  if (world.farmer.lunge > 0) world.farmer.lunge -= dt;
  const farmer = world.farmer;
  if (farmer.knivesLeft > 0) {
    farmer.throwGap -= dt;
    if (farmer.winding > 0) {
      farmer.winding -= dt;
      if (farmer.winding <= 0) {
        farmer.knivesLeft -= 1;
        farmer.throwGap = 0.4;
        world.hazards.push({
          kind: 'knife', x: farmer.x + 56, y: VIEW.groundY - 80,
          w: HAZARDS.knife.width, h: HAZARDS.knife.height, vx: speed + 300, spin: 0,
        });
        audio.play('click');
      }
    } else if (farmer.throwGap <= 0) {
      farmer.winding = 0.35;
    }
  } else if (level >= 2) {
    farmer.throwIn -= dt;
    if (farmer.throwIn <= 0) {
      farmer.knivesLeft = 1 + Math.floor(world.rng() * 2);
      farmer.throwIn = 2.4 + world.rng() * 1.4;
    }
  }

  // spawn the next pattern
  world.spawnIn -= speed * dt;
  if (world.spawnIn <= 0) spawnPattern(world);

  // move everything
  for (const hazard of world.hazards) {
    if (hazard.kind === 'knife') {
      hazard.x += hazard.vx * dt;
      hazard.spin = (hazard.spin ?? 0) + dt * 9;
    } else {
      hazard.x -= speed * dt;
    }
  }
  for (const pickup of world.pickups) pickup.x -= speed * dt;
  world.hazards = world.hazards.filter((h) => h.x > -160 && h.x < VIEW.width + 240);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -80);

  // collisions
  const box = turkeyBox(world);
  const invincible = world.time < turkey.invincibleUntil;
  for (const hazard of world.hazards) {
    if (!invincible && overlaps(box, hazard)) {
      hurtTurkey(world, audio);
      world.hazards = world.hazards.filter((h) => h !== hazard);
      break;
    }
  }
  if (world.phase === 'playing') {
    for (const pickup of world.pickups) {
      const pbox = { x: pickup.x - 18, y: pickup.y - 18, w: 36, h: 36 };
      if (overlaps(box, pbox)) {
        pickup.taken = true;
        if (pickup.kind === 'heart') {
          world.hearts = Math.min(LIVES_START, world.hearts + 1);
          audio.play('feather');
        } else {
          const value = PICKUPS[pickup.kind].value * multiplierOf(world);
          world.bonusScore += value;
          world.combo += 1;
          audio.play(pickup.kind === 'feather' ? 'feather' : 'pickup');
        }
        burst(world, pickup.x, pickup.y, 'spark', 8);
      }
    }
    world.pickups = world.pickups.filter((p) => !p.taken);
  }

  // escaped?
  if (world.phase === 'playing' && metresOf(world) >= GOAL_METRES) {
    world.phase = 'escaped';
    audio.play('win');
    const metres = Math.floor(metresOf(world));
    if (metres > world.best) {
      world.best = metres;
      saveBest(metres);
    }
  }

  updateAmbient(world, dt, speed);
}

function updateAmbient(world, dt, scrollSpeed) {
  for (const leaf of world.leaves) {
    leaf.y += leaf.vy * dt;
    leaf.sway += dt * 2;
    leaf.x += Math.sin(leaf.sway) * 18 * dt - (scrollSpeed ? scrollSpeed * 0.12 * dt : 0);
    if (leaf.y > VIEW.height + 10) {
      leaf.y = -10;
      leaf.x = world.rng() * VIEW.width;
    }
    if (leaf.x < -20) leaf.x = VIEW.width + 10;
  }
  for (const cloud of world.decor.clouds) {
    cloud.x -= cloud.drift * dt;
    if (cloud.x < -160) {
      cloud.x = VIEW.width + 120;
      cloud.y = 40 + world.rng() * 130;
    }
  }
  for (const tree of world.decor.trees) {
    tree.x -= (scrollSpeed ? scrollSpeed * 0.35 : 0) * dt;
    if (tree.x < -120) tree.x = VIEW.width + 80;
  }
  for (const tuft of world.decor.tufts) {
    tuft.x -= (scrollSpeed ? scrollSpeed : 0) * dt;
    if (tuft.x < -30) tuft.x = VIEW.width + 20;
  }
  for (const pumpkin of world.decor.yardPumpkins) {
    pumpkin.x -= (scrollSpeed ? scrollSpeed : 0) * dt;
    if (pumpkin.x < -60) pumpkin.x = VIEW.width + 60;
  }
  for (const particle of world.particles) {
    particle.life += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += (particle.kind === 'feather' ? 260 : 60) * dt;
  }
  world.particles = world.particles.filter((p) => p.life < p.maxLife);
}

export function updateWorld(world, input, audio, dt) {
  const clamped = Math.min(dt, 0.05);
  if (world.phase === 'playing') updatePlaying(world, input, audio, clamped);
  else if (world.phase === 'title' || world.phase === 'caught' || world.phase === 'escaped') {
    world.time += clamped;
    world.turkey.runCycle += clamped * 2;
    updateAmbient(world, clamped, 0);
  }
  // paused: frozen on purpose
}

// A fixed scene for screenshots: a real render of the game's own code,
// set up deterministically from the seed in the URL.
export function buildShotScene(world, kind) {
  const rng = mulberry32(1);
  world.rng = rng;
  seedDecor(world);
  seedLeaves(world);
  world.particles = [];
  if (kind === 'start') {
    world.phase = 'title';
    world.distancePx = 0;
    world.bonusScore = 0;
    world.hearts = LIVES_START;
    world.best = 486; // a posed best, like the posed score and distance below
    world.farmer.x = 120;
    world.hazards = [];
    world.pickups = [
      { kind: 'corn', x: 760, y: VIEW.groundY - 70, taken: false, bob: 0 },
      { kind: 'corn', x: 830, y: VIEW.groundY - 70, taken: false, bob: 0 },
      { kind: 'corn', x: 900, y: VIEW.groundY - 70, taken: false, bob: 0 },
    ];
    return;
  }
  if (kind === 'play') {
    startRun(world);
    world.distancePx = 412 * PX_PER_METRE;
    world.bonusScore = 838;
    world.combo = 6;
    world.hearts = 3;
    world.banner = { text: 'LEVEL 2 — MIDDAY', until: 30 };
    world.farmer.x = 118;
    world.hazards = [
      { kind: 'fence', x: 700, y: VIEW.groundY - 70, w: 46, h: 70 },
      { kind: 'knife', x: 940, y: VIEW.groundY - 80, w: 72, h: 24, vx: 720, spin: 0.6 },
    ];
    world.pickups = [
      { kind: 'corn', x: 560, y: VIEW.groundY - 70, taken: false, bob: 0 },
      { kind: 'corn', x: 630, y: VIEW.groundY - 120, taken: false, bob: 0 },
      { kind: 'pie', x: 700, y: VIEW.groundY - 170, taken: false, bob: 0 },
      { kind: 'corn', x: 770, y: VIEW.groundY - 120, taken: false, bob: 0 },
    ];
    world.turkey.y = 46;
    world.turkey.vy = -320;
    return;
  }
  if (kind === 'hazard') {
    startRun(world);
    world.distancePx = 812 * PX_PER_METRE;
    world.bonusScore = 1668;
    world.combo = 2;
    world.hearts = 1;
    world.banner = { text: 'LEVEL 4 — DUSK', until: 30 };
    world.farmer.x = 168;
    world.farmer.lunge = 0.4;
    world.hazards = [
      { kind: 'oven', x: 640, y: VIEW.groundY - 92, w: 110, h: 92 },
      { kind: 'knife', x: 830, y: VIEW.groundY - 80, w: 72, h: 24, vx: 780, spin: 1.8 },
      { kind: 'knife', x: 980, y: VIEW.groundY - 80, w: 72, h: 24, vx: 780, spin: 2.6 },
      { kind: 'fence', x: 1130, y: VIEW.groundY - 70, w: 46, h: 70 },
    ];
    world.pickups = [{ kind: 'heart', x: 540, y: VIEW.groundY - 90, taken: false, bob: 0 }];
    world.flash = 0.12;
    return;
  }
  // escaped
  world.phase = 'escaped';
  world.distancePx = GOAL_METRES * PX_PER_METRE;
  world.bonusScore = 2120;
  world.hearts = 2;
  world.best = GOAL_METRES;
  world.farmer.x = 96;
  world.hazards = [];
  world.pickups = [];
}
