import { useState } from 'react';
import { Button, CodeBlock, Panel, Tabs, Theme } from '@k2x/evoker';
import { SelectControl } from './SelectControl.js';

const palettes = [
  { name: 'Reload', background: '#303030', primary: '#1269cc', accent: '#51eefc' },
  { name: 'Midnight', background: '#070d24', primary: '#1749d1', accent: '#66f6ff' },
  { name: 'Dark Hour', background: '#071912', primary: '#087f68', accent: '#acff67' },
  { name: 'Crimson', background: '#17080d', primary: '#d61538', accent: '#ffdae3' },
  { name: 'Monochrome', background: '#101010', primary: '#ffffff', accent: '#a3a3a3' },
];
const fonts = [
  { label: 'Classic', value: 'Arial, Helvetica, sans-serif' },
  { label: 'System', value: 'system-ui, sans-serif' },
  { label: 'Mono', value: 'ui-monospace, monospace' },
];
const defaults = { palette: palettes[0]!, font: fonts[0]!.value, cut: 28, duration: 140, easing: 'ease', selection: 'Fill' };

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

export function ThemeEditor() {
  const [settings, setSettings] = useState(defaults);
  const [reminder, setReminder] = useState('15');
  const { palette, font, cut, duration, easing, selection } = settings;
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
  const css = `.evoker-theme.evoker-custom {
  color-scheme: ${foreground === '#ffffff' ? 'dark' : 'light'};
  background-color: var(--evoker-background);
${Object.entries(tokens).map(([key, value]) => `  --evoker-${key}: ${value};`).join('\n')}
}
.evoker-custom[data-reduced-motion="false"] {
  --evoker-motion: ${duration}ms;
}`;
  return <>
    <h2 id="example-1" tabIndex={-1}>Theme preview</h2>
    <p>Pick a starting palette, then switch tabs to try the transition. Edits stay in this preview.</p>
    <div className="theme-presets">
      {palettes.map(item => <button key={item.name} type="button" aria-pressed={item === palette}
        onClick={() => setSettings({ ...settings, palette: item })}>
        <span aria-hidden="true" style={{ background: item.background, borderLeftColor: item.primary, borderRightColor: item.accent }} />
        {item.name}
      </button>)}
    </div>
    <style>{css}</style>
    <Theme className="evoker-custom theme-sample" appearance="dark">
      <Tabs.Root defaultValue="today">
        <Tabs.List aria-label="Schedule" activateOnFocus>
          <Tabs.Trigger value="today">Today</Tabs.Trigger>
          <Tabs.Trigger value="next">Tomorrow</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="today"><Panel eyebrow="16:00 / Studio" title="Sound check">Set the levels before rehearsal.</Panel></Tabs.Content>
        <Tabs.Content value="next"><Panel eyebrow="19:30 / Main hall" title="Opening night">Doors open thirty minutes before the show.</Panel></Tabs.Content>
      </Tabs.Root>
      <SelectControl label="Reminder" options={[
        { label: 'At start', value: '0' }, { label: '15 minutes before', value: '15' }, { label: '1 hour before', value: '60' },
      ]} value={reminder} onValueChange={setReminder} />
    </Theme>
    <p role="status">{accent === palette.accent
      ? 'Accent meets 4.5:1 against the background.'
      : `Low contrast. Preview and CSS use ${accent} for the surface accent. Your chosen color stays in the picker.`}</p>
    <div className="theme-fields">
      {(['background', 'primary', 'accent'] as const).map(key =>
        <label key={key}>{key}
          <span><input type="color" aria-label={key} value={palette[key]}
            onChange={event => setSettings({ ...settings, palette: { ...palette, [key]: event.target.value } })} />
          {palette[key]}</span>
        </label>)}
      <SelectControl label="Typeface" options={fonts} value={font} onValueChange={font => setSettings({ ...settings, font })} />
      <SelectControl label="Selection" options={['Fill', 'Underline'].map(value => ({ value, label: value }))} value={selection} onValueChange={selection => setSettings({ ...settings, selection })} />
      <SelectControl label="Easing" options={['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out'].map(value => ({ value, label: value }))} value={easing} onValueChange={easing => setSettings({ ...settings, easing })} />
      <label>Panel cut · {cut}px<input type="range" min="0" max="56" value={cut} onChange={event => setSettings({ ...settings, cut: event.target.valueAsNumber })} /></label>
      <label>Duration · {duration}ms<input type="range" min="0" max="800" step="10" value={duration} onChange={event => setSettings({ ...settings, duration: event.target.valueAsNumber })} /></label>
      <Button variant="outline" onClick={() => setSettings(defaults)}>Reset theme</Button>
    </div>
    <h2 id="override-tokens" tabIndex={-1}>Override tokens</h2>
    <p>Load this CSS after Evoker’s styles. Wrap your components in <code>{'<Theme className="evoker-custom">'}</code>. Portalled controls inherit the theme. An explicit Panel cut takes precedence. Fixed dark and white surfaces use separate accent and link colors. Decorative tints switch off when they would reduce text contrast below 4.5:1.</p>
    <CodeBlock code={css} filename="theme.css" language="css" defaultWrap />
  </>;
}
