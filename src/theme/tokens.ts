export type Scheme = 'dark';

export type Palette = {
  paper: string;
  surface: string;
  surface2: string;
  surface3: string;
  surfaceGlass: string;
  glassFill: string;
  glassFillStrong: string;
  glassBorder: string;
  glassHighlight: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  warm: string;
  warmInk: string;
  control: string;
  controlInk: string;
  clay: string;
  accent: string;
  accentGlow: string;
  accentOn: string;
  violet: string;
  rose: string;
  amber: string;
  danger: string;
  mango: string;
  sky: string;
  leaf: string;
};

export const darkPalette: Palette = {
  paper: '#050508',
  surface: '#14141B',
  surface2: '#1C1C26',
  surface3: '#282836',
  surfaceGlass: 'rgba(14, 14, 20, 0.72)',
  glassFill: 'rgba(26, 26, 36, 0.56)',
  glassFillStrong: 'rgba(18, 18, 26, 0.78)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassHighlight: 'rgba(255, 255, 255, 0.22)',
  ink: '#F8F6F2',
  inkSoft: '#E2DDD5',
  muted: '#9A96A1',
  line: 'rgba(255, 255, 255, 0.11)',
  warm: '#242129',
  warmInk: '#F8F6F2',
  control: 'rgba(38, 38, 50, 0.72)',
  controlInk: '#F8F6F2',
  clay: '#E09F6E',
  accent: '#E09F6E',
  accentGlow: 'rgba(224, 159, 110, 0.20)',
  accentOn: '#09090D',
  violet: '#9E8FB2',
  rose: '#E38B9A',
  amber: '#E8B872',
  danger: '#FF6B6B',
  mango: 'rgba(224, 159, 110, 0.16)',
  sky: '#88A6C8',
  leaf: '#6FBF7A',
};

export const palettes: Record<Scheme, Palette> = {
  dark: darkPalette,
};

export function cssVariablesFor(_scheme: Scheme = 'dark') {
  const p = darkPalette;

  return {
    '--color-paper': p.paper,
    '--color-surface': p.surface,
    '--color-surface-2': p.surface2,
    '--color-surface-3': p.surface3,
    '--color-ink': p.ink,
    '--color-ink-soft': p.inkSoft,
    '--color-muted': p.muted,
    '--color-line': p.line,
    '--color-warm': p.warm,
    '--color-warm-ink': p.warmInk,
    '--color-control': p.control,
    '--color-control-ink': p.controlInk,
    '--color-clay': p.clay,
    '--color-accent': p.accent,
    '--color-accent-on': p.accentOn,
    '--color-danger': p.danger,
  } satisfies Record<`--${string}`, string>;
}
