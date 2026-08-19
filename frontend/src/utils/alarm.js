let audioCtx = null;

function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function tone(ctx, freq, startTime, duration, volume = 0.18, type = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

const PATTERNS = {
  chime: [
    { freq: 880, delay: 0, duration: 0.35 },
    { freq: 1108, delay: 0.28, duration: 0.4 },
    { freq: 1318, delay: 0.6, duration: 0.55 },
  ],
  bell: [
    { freq: 660, delay: 0, duration: 0.6 },
    { freq: 660, delay: 0.65, duration: 0.6 },
    { freq: 660, delay: 1.3, duration: 0.8 },
  ],
  soft: [
    { freq: 523, delay: 0, duration: 0.5 },
    { freq: 659, delay: 0.4, duration: 0.6 },
  ],
};

export function playAlarm(sound = 'chime') {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    const pattern = PATTERNS[sound] || PATTERNS.chime;
    const now = ctx.currentTime;
    pattern.forEach(({ freq, delay, duration }) => tone(ctx, freq, now + delay, duration));
  } catch (err) {
    console.warn('Could not play alarm sound', err);
  }
}

export function unlockAudio() {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    // ignore
  }
}
