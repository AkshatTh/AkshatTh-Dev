import type { SceneryTheme } from '../data/portfolio';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function lerpColor(a: string, b: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * clamped, g1 + (g2 - g1) * clamped, b1 + (b2 - b1) * clamped);
}

interface CycleKeyframe {
  t: number;
  sky: [string, string, string, string];
  farTone: string;
  farShadow: string;
}

const THEME_KEYFRAMES: Record<SceneryTheme, CycleKeyframe[]> = {
  cityscape: [
    { t: 0.0, sky: ['#4784d1', '#68a2e3', '#8ec2ec', '#bae0f8'], farTone: '#536c8a', farShadow: '#3c506b' },
    { t: 0.42, sky: ['#4b6bb0', '#8d759f', '#d48470', '#f6bf78'], farTone: '#5a4e6e', farShadow: '#3d3452' },
    { t: 0.62, sky: ['#2e2454', '#703860', '#c7584c', '#f09446'], farTone: '#33254a', farShadow: '#1e1530' },
    { t: 0.85, sky: ['#080714', '#100e24', '#1a1536', '#241d45'], farTone: '#16162e', farShadow: '#0d0d1f' },
  ],
  paddy: [
    { t: 0.0, sky: ['#4a95cf', '#70b3e3', '#9fd4f2', '#cef0fc'], farTone: '#5e8c78', farShadow: '#416b5b' },
    { t: 0.42, sky: ['#6680ad', '#a8878f', '#e09e75', '#ffd485'], farTone: '#616e54', farShadow: '#424d3b' },
    { t: 0.62, sky: ['#382c5c', '#824663', '#cf674e', '#f5ab56'], farTone: '#3c3347', farShadow: '#231e2e' },
    { t: 0.85, sky: ['#090a17', '#12152b', '#1b223d', '#242e4d'], farTone: '#172330', farShadow: '#0e1620' },
  ],
  mall: [
    { t: 0.0, sky: ['#5995d6', '#7eb6e6', '#a8d3f2', '#d2ecfa'], farTone: '#6a7c94', farShadow: '#4a5a70' },
    { t: 0.42, sky: ['#5d72ad', '#997fa6', '#cf8984', '#f2bd88'], farTone: '#595170', farShadow: '#3c3652' },
    { t: 0.62, sky: ['#342554', '#723a6c', '#b85474', '#eb936a'], farTone: '#31234a', farShadow: '#1e1430' },
    { t: 0.85, sky: ['#0a0714', '#140f29', '#211840', '#2c2052'], farTone: '#1c1536', farShadow: '#110c24' },
  ],
  monster: [
    { t: 0.0, sky: ['#637c8f', '#8295a3', '#a6b1b8', '#c7c9c2'], farTone: '#4d5259', farShadow: '#34383d' },
    { t: 0.42, sky: ['#695466', '#9c5f5d', '#cc6b4d', '#eb9b5b'], farTone: '#4a363c', farShadow: '#312327' },
    { t: 0.62, sky: ['#3d1d33', '#7a2835', '#bd3e31', '#eb6e34'], farTone: '#331c24', farShadow: '#211017' },
    { t: 0.85, sky: ['#0f070c', '#1a0b14', '#29111c', '#361622'], farTone: '#211119', farShadow: '#12080d' },
  ],
};

export interface DayCycleState {
  phase: number;
  sky: [string, string, string, string];
  farTone: string;
  farShadow: string;
  sunXFrac: number;
  sunYFrac: number;
  sunColor: string;
  sunAlpha: number;
  moonAlpha: number;
  starsAlpha: number;
  darknessAlpha: number;
  isOwlForm: boolean;
  morphProgress: number;
}

export function evaluateDayCycle(phaseInput: number, scenery: SceneryTheme = 'cityscape'): DayCycleState {
  const phase = Math.max(0, Math.min(1, phaseInput));
  const keyframes = THEME_KEYFRAMES[scenery];

  let k0 = keyframes[0];
  let k1 = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (phase >= keyframes[i].t && phase <= keyframes[i + 1].t) {
      k0 = keyframes[i];
      k1 = keyframes[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, k1.t - k0.t);
  const localT = phase > k1.t ? 1 : (phase - k0.t) / span;

  const sky: [string, string, string, string] = [
    lerpColor(k0.sky[0], k1.sky[0], localT),
    lerpColor(k0.sky[1], k1.sky[1], localT),
    lerpColor(k0.sky[2], k1.sky[2], localT),
    lerpColor(k0.sky[3], k1.sky[3], localT),
  ];

  const farTone = lerpColor(k0.farTone, k1.farTone, localT);
  const farShadow = lerpColor(k0.farShadow, k1.farShadow, localT);

  const sunDrop = Math.min(1, phase / 0.68);
  const sunYFrac = 0.12 + sunDrop * sunDrop * 0.68;
  const sunXFrac = 0.82 - sunDrop * 0.14;
  const sunColor =
    phase < 0.38 ? '#ffe26a' : phase < 0.56 ? '#ff9d47' : '#eb4d3d';
  const sunAlpha = phase < 0.62 ? 1 : Math.max(0, 1 - (phase - 0.62) / 0.12);

  const starsAlpha = Math.max(0, Math.min(1, (phase - 0.56) / 0.24));
  const moonAlpha = Math.max(0, Math.min(1, (phase - 0.64) / 0.22));
  const darknessAlpha = phase < 0.44 ? 0 : Math.min(0.64, ((phase - 0.44) / 0.42) * 0.64);

  const distFromMorph = Math.abs(phase - 0.60);
  const morphProgress = distFromMorph < 0.06 ? 1 - distFromMorph / 0.06 : 0;

  return {
    phase,
    sky,
    farTone,
    farShadow,
    sunXFrac,
    sunYFrac,
    sunColor,
    sunAlpha,
    moonAlpha,
    starsAlpha,
    darknessAlpha,
    isOwlForm: phase >= 0.60,
    morphProgress,
  };
}

/**
 * Smoothly computes UI card tokens from dayCycle so UI cards warm gracefully
 * through golden hour before smoothly easing into dark obsidian slate.
 */
export function computeSmoothThemeVars(phaseInput: number): Record<string, string> {
  const phase = Math.max(0, Math.min(1, phaseInput));
  if (phase < 0.58) {
    // Smooth warm shift from crisp ivory-cream -> golden hour parchment (zero sudden jump!)
    const warmT = Math.min(1, phase / 0.58);
    return {
      '--ui-paper': lerpColor('#fcf7ea', '#f4e2c6', warmT),
      '--ui-paper-alt': lerpColor('#efe4cb', '#e5c99f', warmT),
      '--ui-ink': '#19141d',
      '--ui-ink-muted': lerpColor('#4f4247', '#5a433d', warmT),
      '--ui-accent': '#c84b31',
      '--ui-accent-bright': '#ec7337',
      '--ui-gold': '#e0a224',
      '--ui-green': '#267844',
      '--ui-blue': '#2b5ca0',
      '--ui-border-outer': '#19141d',
      '--ui-border-inner': lerpColor('#ffffff', '#fff0d6', warmT),
      '--ui-backdrop': lerpColor('#20312b', '#2b1e2e', warmT),
      '--ui-extrude': lerpColor('#8c6b48', '#7d4d3a', warmT),
    };
  }
  // Gradual dusk -> deep night slate transition from 0.58 -> 0.90
  const nightT = Math.min(1, (phase - 0.58) / 0.30);
  return {
    '--ui-paper': lerpColor('#252036', '#151422', nightT),
    '--ui-paper-alt': lerpColor('#302945', '#1f1d33', nightT),
    '--ui-ink': lerpColor('#f2ebda', '#f7f3e8', nightT),
    '--ui-ink-muted': lerpColor('#c7bcd9', '#b8b0cc', nightT),
    '--ui-accent': lerpColor('#eb6f3b', '#ec7337', nightT),
    '--ui-accent-bright': '#ffb454',
    '--ui-gold': '#ffd166',
    '--ui-green': '#52c774',
    '--ui-blue': '#73aceb',
    '--ui-border-outer': '#080710',
    '--ui-border-inner': lerpColor('#544878', '#423a63', nightT),
    '--ui-backdrop': '#090812',
    '--ui-extrude': '#07060d',
  };
}
