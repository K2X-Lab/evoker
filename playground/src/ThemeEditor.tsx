import { useState } from 'react';
import { Button, CodeBlock, Panel, Tabs, Theme } from '@k2x/evoker';
import { SelectControl } from './SelectControl.js';

import { defaults, fonts, palettes, themeCss } from './theme-presets.js';

export function ThemeEditor() {
  const [settings, setSettings] = useState(defaults);
  const [reminder, setReminder] = useState('15');
  const { palette, font, cut, duration, easing, selection } = settings;
  const { css, accent } = themeCss(settings, 'evoker-custom');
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
