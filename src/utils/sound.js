const DEFAULT_ENABLED = true;
const VOLUME = 0.35;
const MIN_GAP_MS = 80;

let ctx = null;
let enabled = DEFAULT_ENABLED;
let lastPlayed = 0;
const urls = new Map();
const buffers = new Map();

try {
  const saved = localStorage.getItem("sound-enabled");
  if (saved !== null) enabled = saved === "true";
} catch {
  // storage unavailable, keep the default
}

export function registerSound(name, url) {
  urls.set(name, url);
}

async function loadAll() {
  await Promise.all(
    [...urls].map(async ([name, url]) => {
      try {
        const res = await fetch(url);
        const data = await res.arrayBuffer();
        buffers.set(name, await ctx.decodeAudioData(data));
      } catch (err) {
        console.warn(`Could not load sound "${name}"`, err);
      }
    }),
  );
}

function unlock() {
  if (!ctx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    ctx = new AudioContextClass();
    loadAll();
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {
      // not supported, ignore
    }
  }
  if (ctx.state !== "running") ctx.resume();
}

export function initSound() {
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((evt) =>
    window.addEventListener(evt, unlock, { passive: true }),
  );
}

export function playSound(name, { rate, volume = 1, throttle = true } = {}) {
  if (!enabled || !ctx) return;
  if (ctx.state !== "running") {
    ctx.resume();
    return;
  }
  const buffer = buffers.get(name);
  if (!buffer) return;

  if (throttle) {
    const now = performance.now();
    if (now - lastPlayed < MIN_GAP_MS) return;
    lastPlayed = now;
  }

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate ?? 0.95 + Math.random() * 0.1;
  gain.gain.value = VOLUME * volume;
  source.connect(gain).connect(ctx.destination);
  source.start();
}

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(value) {
  enabled = value;
  try {
    localStorage.setItem("sound-enabled", String(value));
  } catch {
    // ignore
  }
}