// Pure Web Audio 8-bit Chiptune SFX Synthesizer (zero external assets required)

let audioCtx: AudioContext | null = null;
let sfxEnabled = false;

export function setSfxEnabled(enabled: boolean) {
  sfxEnabled = enabled;
  if (enabled && typeof window !== 'undefined' && !audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended' && enabled) {
    audioCtx.resume().catch(() => {});
  }
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'square',
  gainPeak = 0.06,
  delay = 0
) {
  if (!sfxEnabled || typeof window === 'undefined') return;
  try {
    if (!audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore Web Audio blocks when headless or ungestured
  }
}

export function playBlipSfx() {
  tone(520 + Math.random() * 90, 0.04, 'square', 0.03);
}

export function playSelectSfx() {
  tone(440, 0.06, 'square', 0.05, 0);
  tone(660, 0.09, 'square', 0.05, 0.05);
}

export function playStepSfx() {
  tone(150, 0.035, 'triangle', 0.025);
}

export function playCoinSfx() {
  tone(987.77, 0.07, 'square', 0.05, 0);
  tone(1318.51, 0.16, 'square', 0.05, 0.07);
}

export function playLampSfx(toNight: boolean) {
  if (toNight) {
    tone(440, 0.08, 'triangle', 0.05, 0);
    tone(330, 0.12, 'triangle', 0.05, 0.07);
  } else {
    tone(330, 0.08, 'triangle', 0.05, 0);
    tone(523, 0.12, 'triangle', 0.05, 0.07);
  }
}

export function playSecretSfx() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => tone(n, 0.12, 'square', 0.05, idx * 0.08));
}
