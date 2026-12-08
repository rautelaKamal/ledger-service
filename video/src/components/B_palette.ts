// The theme.ts colours without its font CSS imports, so sN.texts.ts files stay loadable by
// scripts/check.ts under plain Node (it cannot import .css). Keep in step with theme.ts C.
export const P = {
  paper: '#0b1120', surface: '#111a2e', ink: '#e6eaf4', inkSoft: '#a7b1c8',
  rule: '#26324d', moneyIn: '#4cc38a', failed: '#f0705f', stamp: '#a894f0',
} as const;
