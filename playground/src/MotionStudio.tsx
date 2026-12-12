import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, CodeBlock, EvokerProvider, Field, Input, Tabs, Textarea, Theme, motionCoverage, motionPresets, validateMotionConfig } from '@k2x/evoker';
import type { ComponentMotionProfile, MotionConfig, MotionComponentId, MotionPose, MotionTransition } from '@k2x/evoker';
import { cubicBezier, EASING_NAMES } from '@k2x/evoker-core';
import type { EasingName } from '@k2x/evoker-core';
import { createMotionCode } from './motion-code.js';
import { SelectControl } from './SelectControl.js';
import type { Page } from './Documentation.js';
const poseNames = ['opacity','translateX','translateY','rotate','scaleX','scaleY','clipTop','clipRight','clipBottom','clipLeft'] as const;
const presets = Object.entries(motionPresets).map(([value]) => ({ value, label: value[0]!.toUpperCase() + value.slice(1) }));
const allFamilies = [...new Set(motionCoverage.filter(item => item.id !== 'portal-theme').map(item => item.id.split('.')[0]!))].sort();
const label = (value: string) => value.split('-').map(part => part[0]?.toUpperCase() + part.slice(1)).join(' ');
function serialize(value: unknown) { return JSON.stringify(value, null, 2); }
export default function MotionStudio({ pages }: { pages: Page[] }) {
  const families = allFamilies.filter(family => family === 'theme' || family === 'animated' || pages.some(page => page.id === family || (family === 'separator' && page.id === 'badge')));
  const query = new URLSearchParams(location.hash.split('?')[1]);
  const initial = query.get('component') ?? 'button';
  const [family,setFamily] = useState(families.includes(initial) ? initial : 'button');
  const [part,setPart] = useState('root');
  const [phase,setPhase] = useState('enter');
  const [config,setConfig] = useState<MotionConfig | false>(motionPresets.lift);
  const [draft,setDraft] = useState(serialize(motionPresets.lift));
  const [error,setError] = useState('');
  const [replay,setReplay] = useState(0);
  const [reduced,setReduced] = useState(false);
  const [paused,setPaused] = useState(false);
  const [bezier,setBezier] = useState<[number,number,number,number]>([.2,.8,.2,1]);
  const [customCurve,setCustomCurve] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const entries = motionCoverage.filter(item => item.id === family || item.id.startsWith(family + '.'));
  const primary = entries.find(item => item.id === family) ?? entries.find(item => item.id === family + '.root') ?? entries[0]!;
  const parts = [...new Set(['root', ...primary.slots, ...entries.filter(item => item.id !== primary.id && item.kind !== 'scope').map(item => '@' + item.id)])];
  const selectedId = (part.startsWith('@') ? part.slice(1) : primary.id) as MotionComponentId;
  const capability = motionCoverage.find(item => item.id === selectedId)!;
  const phases = ['enter','animate','exit','hover','focus','press',...capability.states.map(state => 'states.' + state)];
  const sample = pages.find(page => page.id === family) ?? (family === 'separator' ? pages.find(page => page.id === 'badge') : undefined) ?? pages.find(page => page.id === family.split('-')[0]);
  const apply = (next: MotionConfig | false) => { try { validateMotionConfig(next); setConfig(next); setDraft(serialize(next)); setError(''); } catch (reason) { setError(String((reason as Error).message)); } };
  const update = (key: string, value: unknown) => apply({ ...(config || {}), [key]: value });
  const curve = useMemo(() => cubicBezier(...bezier), [bezier]);
  const activeConfig: MotionConfig | false = config && customCurve ? { ...config, easing: curve } : config;
  const settings = part === 'root' || part.startsWith('@') ? { motionConfig: activeConfig } : { slotProps: { [part]: { motionConfig: activeConfig } } };
  const profile = { components: { [selectedId]: settings } } as ComponentMotionProfile;
  const { component: componentCode, provider: providerCode } = createMotionCode(selectedId,part,config,customCurve ? bezier : undefined);
  const replacePose = (property: string, input: string, position: 'from' | 'to') => {
    if (input === '') return;
    const value = Number(input); if (!Number.isFinite(value)) { setError('Enter a finite numeric value.'); return; }
    const next = structuredClone(config || {}) as MotionConfig;
    if (phase === 'animate') next.animate = { ...next.animate, [property]: value };
    else if (phase.startsWith('states.')) { const state = phase.slice(7) as keyof NonNullable<MotionConfig['states']>; const prior = next.states?.[state]; next.states = { ...next.states, [state]: { ...prior, to: {}, [position]: { ...prior?.[position], [property]: value } } }; if (position === 'from' && prior?.to) next.states[state]!.to = prior.to; }
    else { const name = phase as 'enter'|'exit'|'hover'|'focus'|'press'; const prior = next[name]; next[name] = { ...prior, to: {}, [position]: { ...prior?.[position], [property]: value } }; if (position === 'from' && prior?.to) next[name]!.to = prior.to; }
    apply(next);
  };
  const recipe: Partial<MotionTransition> | undefined = config ? phase === 'animate' ? { to: config.animate } : phase.startsWith('states.') ? config.states?.[phase.slice(7) as keyof NonNullable<MotionConfig['states']>] : config[phase as 'enter'|'exit'|'hover'|'focus'|'press'] : undefined;
  useEffect(() => { const next = new URLSearchParams(location.hash.split('?')[1]).get('component'); if (next && families.includes(next)) { setFamily(next); setPart('root'); } }, [location.hash]);
  useEffect(() => { setPaused(false); }, [replay,family,part]);
  const reset = () => { apply(motionPresets.lift); setCustomCurve(false); setReplay(value => value + 1); };
  const pause = () => { const next = !paused; for (const animation of preview.current?.getAnimations({ subtree: true }) ?? []) next ? animation.pause() : animation.play(); setPaused(next); };
  return <div className="motion-studio"><header id="overview" tabIndex={-1}><p className="doc-eyebrow">COMPONENT MOTION / LIVE EDITOR</p><h1>Motion Studio</h1><p className="doc-lead">Edit the response. Keep the character.</p></header>
    <div className="studio-controls"><SelectControl label="Component" value={family} onValueChange={value => { setFamily(value); setPart('root'); setPhase('enter'); }} options={families.map(value => ({ value, label: label(value) }))} /><SelectControl label="Part" value={part} onValueChange={setPart} options={parts.map(value => ({ value, label: value.startsWith('@') ? value.slice(1) : value }))} /><SelectControl label="State or phase" value={phases.includes(phase) ? phase : 'enter'} onValueChange={setPhase} options={phases.map(value => ({ value, label: value }))} /><SelectControl label="Preset" value="custom" onValueChange={value => { if (value !== 'custom') { apply(motionPresets[value as keyof typeof motionPresets]); setCustomCurve(false); setReplay(value => value + 1); } }} options={[{ value: 'custom', label: 'Current configuration' },...presets]} /></div>
    <div id="studio-preview" tabIndex={-1} className="studio-preview" ref={preview}><EvokerProvider key={`${family}-${replay}`} motionConfig={profile} reducedMotion={reduced ? true : 'system'}><div data-studio-component={selectedId}>{(family === 'animated' ? pages.find(page => page.id === 'motion')?.examples[1]?.node : sample?.examples[0]?.node) ?? (family === 'theme' ? <Theme><Button>Theme surface</Button></Theme> : <p role="status">Choose a documented component to preview this configuration in context.</p>)}</div></EvokerProvider></div>
    <div className="doc-row studio-playback"><Button onClick={() => setReplay(value => value + 1)}>Replay entrance</Button><Button variant="outline" onClick={pause}>{paused ? 'Resume preview' : 'Pause preview'}</Button><Button variant="outline" onClick={reset}>Reset configuration</Button><label className="doc-row"><input type="checkbox" checked={reduced} onChange={event => setReduced(event.target.checked)} />Reduced motion</label></div>
    <p className="doc-note">Use the preview’s real controls to open, select or check. Hover and keyboard focus respond naturally. Exit motion applies to components with a closing lifecycle; use Presence for application-controlled unmounting.</p>
    <div id="studio-configuration" tabIndex={-1} className="studio-editor"><div className="doc-stack"><div className="studio-timing"><Field.Root><Field.Label>Default duration (ms)</Field.Label><Input type="number" min={0} value={config ? config.duration ?? 240 : 0} onValueChange={value => { if (value !== '') update('duration',Number(value)); }} /></Field.Root><Field.Root><Field.Label>Default delay (ms)</Field.Label><Input type="number" min={0} value={config ? config.delay ?? 0 : 0} onValueChange={value => { if (value !== '') update('delay',Number(value)); }} /></Field.Root></div><SelectControl label="Easing" value={config && typeof config.easing === 'string' ? config.easing : 'easeOut'} onValueChange={value => { update('easing',value as EasingName); setCustomCurve(false); }} options={EASING_NAMES.map(value => ({ value, label: value }))} /><label className="doc-row"><input type="checkbox" checked={customCurve} onChange={event => setCustomCurve(event.target.checked)} />Custom cubic bezier</label>{customCurve && <div className="studio-timing">{bezier.map((value,index) => <Field.Root key={index}><Field.Label>{['x1','y1','x2','y2'][index]}</Field.Label><Input type="number" step="0.05" min={index % 2 === 0 ? 0 : undefined} max={index % 2 === 0 ? 1 : undefined} value={value} onValueChange={input => { const number = Number(input); if (!Number.isFinite(number) || (index % 2 === 0 && (number < 0 || number > 1))) { setError('Bezier x coordinates must be between 0 and 1.'); return; } setBezier(prior => prior.map((item,i) => i === index ? number : item) as typeof prior); setError(''); }} /></Field.Root>)}</div>}
      <div className="studio-poses">{poseNames.map(property => <div className="studio-pose" key={property}><strong>{property}</strong>{(['from','to'] as const).filter(position => phase !== 'animate' || position === 'to').map(position => <Field.Root key={position}><Field.Label>{property} {position}</Field.Label><Input type="number" step="0.1" placeholder="Unchanged" value={recipe?.[position]?.[property] ?? ''} onValueChange={value => replacePose(property,value,position)} /></Field.Root>)}</div>)}</div></div>
      <Field.Root invalid={!!error}><Field.Label>Editable motion JSON</Field.Label><Textarea aria-label="Editable motion JSON" value={draft} rows={24} spellCheck={false} onChange={event => { setDraft(event.target.value); try { const parsed: unknown = JSON.parse(event.target.value); validateMotionConfig(parsed); setConfig(parsed); setError(''); } catch (reason) { setError((reason as Error).message); } }} /><Field.Description>Only validated configuration is applied. Enter false to disable motion.</Field.Description>{error && <p role="alert" className="evoker-error">{error}</p>}</Field.Root>
    </div>
    <section id="export" tabIndex={-1}><h2>Use your configuration</h2><Tabs.Root defaultValue="component"><Tabs.List aria-label="Motion configuration export"><Tabs.Trigger value="component">Component props</Tabs.Trigger><Tabs.Trigger value="provider">Provider defaults</Tabs.Trigger></Tabs.List><Tabs.Content value="component"><CodeBlock code={componentCode} filename="component-motion.tsx" language="tsx" /></Tabs.Content><Tabs.Content value="provider"><CodeBlock code={providerCode} filename="motion-profile.tsx" language="tsx" /></Tabs.Content></Tabs.Root></section>
  </div>;
}
