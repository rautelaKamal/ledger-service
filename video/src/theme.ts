// Colours from web/app/globals.css (dark theme), so the film matches the app.
import '@fontsource/hind/400.css';
import '@fontsource/hind/500.css';
import '@fontsource/hind/600.css';
import '@fontsource/rajdhani/600.css';

export const C = {
  paper: '#0b1120',
  surface: '#111a2e',
  ink: '#e6eaf4',
  inkSoft: '#a7b1c8',
  rule: '#26324d',
  moneyIn: '#4cc38a',
  failed: '#f0705f',
  stamp: '#a894f0',
} as const;

export const FONT = { body: 'Hind, sans-serif', display: 'Rajdhani, Hind, sans-serif' } as const;
export const W = 1920;
export const H = 1080;
export const FPS = 30;
