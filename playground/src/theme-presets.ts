export const palettes = [
  { name: 'Reload', background: '#303030', primary: '#1269cc', accent: '#51eefc' },
  { name: 'Midnight', background: '#070d24', primary: '#1749d1', accent: '#66f6ff' },
  { name: 'Dark Hour', background: '#071912', primary: '#087f68', accent: '#acff67' },
  { name: 'Crimson', background: '#17080d', primary: '#d61538', accent: '#ffdae3' },
  { name: 'Monochrome', background: '#101010', primary: '#ffffff', accent: '#a3a3a3' },
];
export const fonts = [
  { label: 'Classic', value: 'Arial, Helvetica, sans-serif' },
  { label: 'System', value: 'system-ui, sans-serif' },
  { label: 'Mono', value: 'ui-monospace, monospace' },
];
export const defaults = { palette: palettes[0]!, font: fonts[0]!.value, cut: 28, duration: 140, easing: 'ease', selection: 'Fill' };

function channels(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(rgb: number[]) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = rgb[i]! / 255;
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
}

function readable(text: string, surface: number[]) {
  const a = luminance(channels(text));
  const b = luminance(surface);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5;
}

function textColor(hex: string) {
  const surface = channels(hex);
  if (readable('#ffffff', surface)) return '#ffffff';
  return readable('#303030', surface) ? '#303030' : '#000000';
}

export function themeCss({ palette, font, cut, duration, easing, selection }: typeof defaults, className: string) {
  const { background, primary } = palette;
  const foreground = textColor(background);
  const surface = channels(background);
  const accent = readable(palette.accent, surface) ? palette.accent : foreground;
  // Legacy blocks also paint accents on fixed ink and links on white.
  const cyan = readable(palette.accent, channels('#303030')) ? palette.accent : '#ffffff';
  const link = readable(primary, channels('#ffffff')) ? primary : '#303030';
  const tint = channels(accent);
  function safeTint(alpha: number) {
    const layer = surface.map((value, i) => Math.round(value * (1 - alpha) + tint[i]! * alpha));
    return readable(foreground, layer) && readable(accent, layer) ? alpha : 0;
  }
  const tokens = {
    background, surface: background, foreground, blue: primary, cyan, link,
    'plane-opacity': safeTint(0.07), 'highlight-mix': safeTint(0.12) * 100 + '%',
    'panel-text': textColor(primary), accent, 'accent-text': textColor(accent),
    border: accent, focus: foreground, font, 'panel-cut': cut + 'px', easing,
    'tab-fill': selection === 'Fill' ? accent : 'transparent',
    'tab-text': selection === 'Fill' ? textColor(accent) : foreground,
  };
  const css = `.evoker-theme.${className} {
  color-scheme: ${foreground === '#ffffff' ? 'dark' : 'light'};
  background-color: var(--evoker-background);
${Object.entries(tokens).map(([key, value]) => `  --evoker-${key}: ${value};`).join('\n')}
}
.${className}[data-reduced-motion="false"] {
  --evoker-motion: ${duration}ms;
}`;
  return { css, accent };
}
