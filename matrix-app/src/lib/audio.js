const KEY = "matrix.audio.v1";
const DEFAULTS = { sound: true, music: false, volume: 0.65 };

let settings = null;
let ctx = null;
let musicTimer = null;
let musicGain = null;

function loadSettings() {
  if (settings) return settings;
  settings = { ...DEFAULTS };
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) settings = { ...DEFAULTS, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
  }
  return settings;
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone({ freq, to = null, type = "sine", dur = 0.14, gain = 0.16, at = 0 }) {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain * loadSettings().volume), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  click: () => tone({ freq: 300, to: 220, type: "square", dur: 0.06, gain: 0.09 }),
  select: () => tone({ freq: 640, to: 880, type: "triangle", dur: 0.09, gain: 0.1 }),
  pop: () => {
    tone({ freq: 760, to: 240, type: "triangle", dur: 0.11, gain: 0.14 });
    tone({ freq: 1240, to: 520, type: "sine", dur: 0.07, gain: 0.07 });
  },
  success: () => [0, 0.08, 0.16].forEach((at, i) => tone({ freq: [523, 659, 784][i], dur: 0.16, gain: 0.13, at })),
  miss: () => {
    tone({ freq: 220, to: 130, type: "sawtooth", dur: 0.22, gain: 0.1 });
  },
  riskSuccess: () =>
    [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 0.22, gain: 0.14, at: i * 0.08 })),
  riskFail: () => {
    tone({ freq: 300, to: 150, type: "square", dur: 0.28, gain: 0.1 });
    tone({ freq: 200, to: 90, type: "sine", dur: 0.3, gain: 0.09, at: 0.1 });
  },
  countdown: () => tone({ freq: 660, dur: 0.12, gain: 0.12 }),
  go: () => tone({ freq: 990, dur: 0.22, gain: 0.14 }),
  victory: () =>
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ freq: f, dur: 0.3, gain: 0.13, at: i * 0.11 })),
  defeat: () =>
    [392, 330, 262].forEach((f, i) => tone({ freq: f, type: "triangle", dur: 0.34, gain: 0.12, at: i * 0.14 })),
  eliminated: () => tone({ freq: 420, to: 120, type: "sawtooth", dur: 0.5, gain: 0.1 }),
};

export function playSound(name) {
  const s = loadSettings();
  if (!s.sound || typeof window === "undefined") return;
  const fn = SOUNDS[name];
  if (fn) {
    try {
      fn();
    } catch {
      /* ignore */
    }
  }
}

export function readSoundOn() {
  return loadSettings().sound;
}

export function toggleSound() {
  const s = loadSettings();
  s.sound = !s.sound;
  persist();
  if (s.sound) playSound("select");
  return s.sound;
}

export function readAudioSettings() {
  return { ...loadSettings() };
}

export function setSoundOn(on) {
  const s = loadSettings();
  s.sound = !!on;
  persist();
}

export function setVolume(v) {
  const s = loadSettings();
  s.volume = Math.max(0, Math.min(1, v));
  persist();
  if (musicGain) musicGain.gain.value = 0.05 * s.volume;
}

const MUSIC_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23];

function musicTick() {
  if (!loadSettings().music) return;
  const ac = getCtx();
  if (!ac) return;
  if (!musicGain) {
    musicGain = ac.createGain();
    musicGain.gain.value = 0.05 * loadSettings().volume;
    musicGain.connect(ac.destination);
  }
  const f = MUSIC_NOTES[Math.floor(Math.random() * MUSIC_NOTES.length)];
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = f;
  const t0 = ac.currentTime;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(1, t0 + 0.35);
  g.gain.linearRampToValueAtTime(0.0001, t0 + 1.9);
  osc.connect(g).connect(musicGain);
  osc.start(t0);
  osc.stop(t0 + 2);
}

export function setMusicOn(on) {
  const s = loadSettings();
  s.music = !!on;
  persist();
  if (s.music) {
    if (!musicTimer) {
      getCtx();
      musicTick();
      musicTimer = window.setInterval(musicTick, 1900);
    }
  } else if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function readMusicOn() {
  return loadSettings().music;
}

export function stopMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
