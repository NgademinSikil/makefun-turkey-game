// GOBBLE RUN — sound, synthesized with WebAudio. No audio files, no network.
// Every effect is a few oscillators and a gain envelope, built on first use
// (browsers only let sound start after a gesture, so the context is lazy).

export function createAudio() {
  const api = {
    muted: false,
    ctx: null,
    master: null,
    toggleMute() {
      api.muted = !api.muted;
      if (api.master) api.master.gain.value = api.muted ? 0 : 0.5;
      return api.muted;
    },
    play(name) {
      if (api.muted) return;
      try {
        api.ensure();
        if (!api.ctx || api.ctx.state === 'suspended') return;
        const now = api.ctx.currentTime;
        if (name === 'jump') api.blip('square', 300, 620, 0.12, 0.10);
        else if (name === 'pickup') {
          api.blip('sine', 880, 880, 0.07, 0.12);
          api.blip('sine', 1318, 1318, 0.09, 0.10, now + 0.06);
        } else if (name === 'feather') {
          api.blip('sine', 1046, 1568, 0.10, 0.10);
        } else if (name === 'hurt') {
          api.blip('sawtooth', 220, 70, 0.25, 0.16);
          api.noise(0.18, 0.12);
        } else if (name === 'win') {
          [523, 659, 784, 1046].forEach((f, i) =>
            api.blip('triangle', f, f, 0.16, 0.12, now + i * 0.11),
          );
        } else if (name === 'caught') {
          [392, 330, 262, 196].forEach((f, i) =>
            api.blip('triangle', f, f, 0.18, 0.11, now + i * 0.13),
          );
        } else if (name === 'click') api.blip('sine', 660, 660, 0.05, 0.08);
        else if (name === 'level') {
          api.blip('triangle', 784, 784, 0.09, 0.10);
          api.blip('triangle', 988, 988, 0.12, 0.10, now + 0.08);
        }
      } catch (err) {
        // Sound is garnish: a failed note must never break the game.
      }
    },
    ensure() {
      if (api.ctx) return;
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      api.ctx = new Ctor();
      api.master = api.ctx.createGain();
      api.master.gain.value = api.muted ? 0 : 0.5;
      api.master.connect(api.ctx.destination);
    },
    resume() {
      try {
        api.ensure();
        if (api.ctx && api.ctx.state === 'suspended') void api.ctx.resume();
      } catch (err) {
        // ignore: sound stays off
      }
    },
    blip(type, from, to, seconds, volume, when) {
      const t0 = when ?? api.ctx.currentTime;
      const osc = api.ctx.createOscillator();
      const gain = api.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
      osc.connect(gain);
      gain.connect(api.master);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.02);
    },
    noise(seconds, volume) {
      const len = Math.floor(api.ctx.sampleRate * seconds);
      const buffer = api.ctx.createBuffer(1, len, api.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = api.ctx.createBufferSource();
      src.buffer = buffer;
      const gain = api.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(api.master);
      src.start();
    },
  };
  return api;
}
