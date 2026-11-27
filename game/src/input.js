// GOBBLE RUN — keyboard, mouse and touch input.
// One jump action per press: holding Space does not keep jumping.
// Clicks and taps act as jump, and menus use the same press to start.

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'Enter']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas) {
  const input = {
    jumpQueued: false,
    slideHeld: false,
    pressed: null, // the last press: { kind: 'jump'|'pause'|'mute'|'restart'|'click', x, y }
    consumeJump() {
      const queued = input.jumpQueued;
      input.jumpQueued = false;
      return queued;
    },
    takePress() {
      const press = input.pressed;
      input.pressed = null;
      return press;
    },
  };

  function notePress(press) {
    input.pressed = press;
    if (press.kind === 'jump') input.jumpQueued = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (JUMP_KEYS.has(event.code)) {
      event.preventDefault();
      notePress({ kind: 'jump' });
    } else if (SLIDE_KEYS.has(event.code)) {
      event.preventDefault();
      input.slideHeld = true;
    } else if (event.code === 'KeyP') {
      notePress({ kind: 'pause' });
    } else if (event.code === 'KeyM') {
      notePress({ kind: 'mute' });
    } else if (event.code === 'KeyR') {
      notePress({ kind: 'restart' });
    }
  });

  window.addEventListener('keyup', (event) => {
    if (SLIDE_KEYS.has(event.code)) input.slideHeld = false;
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    notePress({ kind: 'click', x: point.x, y: point.y });
  });

  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    const point = canvasPoint(touch);
    notePress({ kind: 'click', x: point.x, y: point.y });
  });

  // A lost window must not leave the turkey sliding forever.
  window.addEventListener('blur', () => {
    input.slideHeld = false;
  });

  return input;
}
