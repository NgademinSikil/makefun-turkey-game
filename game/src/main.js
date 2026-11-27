// GOBBLE RUN — entry point: the loop, the screens, and the screenshot mode.
// The game is a canvas runner: title, run, pause, caught, escaped. It reads
// ?shot=start|play|hazard|escaped&seed=N to pose one fixed scene, exactly the
// way the kit's shots.json does it, so screenshots are real renders of this code.

import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createWorld, startRun, togglePause, updateWorld, buildShotScene } from './world.js';
import { drawScene, hudButtonAt } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const audio = createAudio();
const input = createInput(canvas);
const world = createWorld(seed);

if (shot) buildShotScene(world, shot);

let last = performance.now();

function frame(now) {
  const dt = (now - last) / 1000;
  last = now;

  const press = input.takePress();
  if (press) {
    if (press.kind === 'mute') {
      audio.toggleMute();
    } else if (press.kind === 'pause') {
      if (world.phase === 'playing' || world.phase === 'paused') togglePause(world);
    } else if (press.kind === 'restart') {
      if (world.phase !== 'title') startRun(world);
    } else if (press.kind === 'click') {
      const button = hudButtonAt(press.x, press.y);
      if (button === 'mute') audio.toggleMute();
      else if (button === 'pause') {
        if (world.phase === 'playing' || world.phase === 'paused') togglePause(world);
      } else if (world.phase === 'title' || world.phase === 'caught' || world.phase === 'escaped') {
        audio.resume();
        audio.play('click');
        startRun(world);
      } else if (world.phase === 'playing') {
        audio.resume();
        input.jumpQueued = true;
      }
    } else if (press.kind === 'jump') {
      if (world.phase === 'title' || world.phase === 'caught' || world.phase === 'escaped') {
        audio.resume();
        audio.play('click');
        startRun(world);
      }
      // in play, the jump stays queued for updateWorld to consume
    }
  }

  updateWorld(world, input, audio, dt);
  drawScene(ctx, world, audio.muted);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// A tiny handle for smoke tests: the page is alive and the world is running.
window.__gobble = { world, input, audio };
