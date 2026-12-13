import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CodeBlock, AnimatedCounter, KeyHint, Menu, MotionText, Presence, RankChange, RippleBackground, Stagger, Tabs, Theme, motionPresets } from '@k2x/evoker';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { MenuItem } from '@k2x/evoker';
import '../../react/src/styles.css';
import './style.css';
import { BrandLink } from './Brand.js';
import { showcase } from './Showcase.js';
import { defaults, palettes, themeCss } from './theme-presets.js';

const Dashboard = lazy(() => import('./templates/Dashboard.js'));
const Planner = lazy(() => import('./templates/Planner.js'));
const Documentation = lazy(() => import('./Documentation.js').then(module => ({ default: module.Documentation })));
const menuItems: MenuItem[] = [
  { id: 'components', label: 'Showcase', description: 'Try six components and copy their code', angle: -2, offset: 4 },
  { id: 'motion', label: 'Motion', description: 'Replay the mission results', angle: -2, offset: 8 },
  { id: 'motion-studio', label: 'Motion Studio', description: 'Tune timing, easing and layers', angle: 1, offset: 4 },
  { id: 'documentation', label: 'Docs', description: 'Installation, API and templates', angle: -1 },
];
function firstControl(element: HTMLElement | null) { return element?.querySelector<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]'); }
function RankDemo() {
  const [rank, setRank] = useState(4);
  return <div className="rank-demo">
    <div className="rank-dial">
      <RippleBackground key={rank} duration={950} />
      <RankChange label="Rank" value={rank} />
    </div>
    <div className="rank-actions">
      <AnimatedCounter format={{ maximumFractionDigits: 0 }} label="Field points" value={rank * 1250} duration={450} />
      <Button motionConfig={motionPresets.lift} onClick={() => setRank(rank === 10 ? 1 : rank + 1)}>
        {rank === 10 ? 'Reset rank' : 'Rank up'}
      </Button>
    </div>
  </div>;
}

function Catalog() {
  const [palette, setPalette] = useState(defaults.palette);
  const { css } = themeCss({ ...defaults, palette }, 'playground-theme');
  const canvas = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(showcase[0]!.id);
  const [reduced, setReduced] = useState(false);
  const [replay, setReplay] = useState(0);
  const [show, setShow] = useState(true);
  const preview = useRef<HTMLElement>(null);
  const page = showcase.find(item => item.id === selected)!;
  const choose = (item: MenuItem) => {
    if (item.id === 'documentation' || item.id === 'motion-studio') { location.hash = item.id === 'documentation' ? '/docs' : '/docs/motion-studio'; return; }
    const target = document.getElementById(item.id); target?.scrollIntoView({ block: 'start', behavior: 'instant' }); firstControl(target)?.focus({ preventScroll: true });
  };
  const select = (id: string) => { setSelected(id); requestAnimationFrame(() => firstControl(preview.current)?.focus({ preventScroll: true })); };
  useEffect(() => {
    document.title = 'Evoker Blocks & Motion — Evoker UI';
    const visit = () => {
      if (location.hash === '#foundations') { location.replace('#/docs/theming'); return; }
      if (location.hash.startsWith('#demo-')) {
        const id = location.hash.slice(6) === 'motion-component' ? 'motion' : location.hash.slice(6);
        if (showcase.some(item => item.id === id)) { select(id); document.getElementById('components')?.scrollIntoView({ behavior: 'instant' }); }
        else location.replace(`#/docs/${encodeURIComponent(id)}`);
      }
    };
    visit(); window.addEventListener('hashchange', visit);
    if (!location.hash || location.hash === '#/blocks') firstControl(document.getElementById('demo-menu'))?.focus({ preventScroll: true });
    return () => window.removeEventListener('hashchange', visit);
  }, []);
  const keyboard = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (!canvas.current?.contains(target) || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (target.closest('input,textarea,select,[contenteditable="true"],[role="slider"]')) return;
    if (event.key === 'Escape' && !target.closest('.hero')) { event.preventDefault(); firstControl(target.closest('.showcase-preview') ? document.querySelector('.showcase-selector') : document.getElementById('demo-menu'))?.focus(); }
  };
  const focusArea = (event: MouseEvent<HTMLElement>) => { const target = event.target as HTMLElement; if (target.closest('button,a,input,textarea,select,pre,[contenteditable]') || window.getSelection()?.isCollapsed === false) return; firstControl(target.closest('.hero') ? document.getElementById('demo-menu') : target.closest<HTMLElement>('[data-playground-area]'))?.focus({ preventScroll: true }); };
  return <Theme className="playground-theme" reducedMotion={reduced ? true : 'system'}><style>{css}</style><div className="catalog curated-catalog">
    <a className="skip" href="#components">Skip to showcase</a>
    <header className="site-header"><BrandLink /><nav aria-label="Main"><a href="#components">Showcase</a><a href="#motion">Motion</a><a href="#/docs/templates">Templates</a><a href="#/docs">Docs ↗</a><a href="https://github.com/K2X-Lab/evoker" target="_blank" rel="noopener noreferrer">View source ↗</a></nav><span className="release">REACT / 1.5</span></header>
    <main ref={canvas} className="playground-canvas" aria-label="Interactive playground" onKeyDown={keyboard} onClick={focusArea}>
      <div className="palette-bar" role="group" aria-label="Playground theme">
        <span className="micro">THEME</span>
        {palettes.map(item => <button key={item.name} aria-pressed={item === palette} onClick={() => setPalette(item)}>
          <span aria-hidden="true" style={{ background: item.primary, borderRightColor: item.accent }} />
          {item.name}
        </button>)}
      </div>
      <section className="hero" data-playground-area="hero" aria-labelledby="hero-title">
        <div className="hero-intro">
          <h1 id="hero-title">BLOCKS <br /><span>&amp; MOTION</span></h1>
          <RankDemo />
        </div>
        <div id="demo-menu" className="hero-menu"><span className="micro">EXPLORE EVOKER</span><Menu aria-label="Explore the toolkit" items={menuItems} onSelect={choose} /><div className="hints"><KeyHint keys={['↑','↓']} action="Navigate" /><KeyHint keys="Enter" action="Select" /></div></div>
        <div className="hero-caption"><a href="#/docs/rank-change">RankChange ↗</a><a href="#/docs/animated-counter">AnimatedCounter ↗</a><a href="#/docs/ripple-background">RippleBackground ↗</a></div>
      </section>
      <section id="components" className="component-section curated-showcase" data-playground-area="showcase" aria-labelledby="components-title">
        <div className="section-heading"><div><p className="micro">01 / SELECTED COMPONENTS</p><h2 id="components-title">LIVE <em>BLOCKS.</em></h2></div><a className="section-link" href="#/docs">Browse all components ↗</a></div>
        <div className="showcase-layout"><aside className="showcase-selector" aria-label="Selected component examples"><Menu aria-label="Choose a showcase example" duration={0} items={showcase.map((item,index) => ({ id: item.id, label: item.title, angle: index % 2 ? -1 : -2 }))} onSelect={item => select(item.id)} /></aside>
          <article ref={preview} id={`demo-${page.id}`} className="showcase-preview" aria-labelledby="showcase-title"><header className="showcase-heading"><span className="micro">{String(showcase.indexOf(page) + 1).padStart(2,'0')} / LIVE EXAMPLE</span><h3 id="showcase-title">{page.title}</h3><a href={`#/docs/${page.id}`}>Full documentation ↗</a></header>
            <Tabs.Root key={page.id} defaultValue="preview"><Tabs.List aria-label={`${page.title} showcase`}><Tabs.Trigger value="preview">Preview</Tabs.Trigger><Tabs.Trigger value="code">Code</Tabs.Trigger></Tabs.List><Tabs.Content value="preview"><div className="showcase-live">{page.examples[0]!.node}</div></Tabs.Content><Tabs.Content value="code"><CodeBlock code={page.examples[0]!.code} filename={`${page.id}.tsx`} language="tsx" /></Tabs.Content></Tabs.Root>
            <a className="edit-motion-link" href={`#/docs/motion-studio?component=${page.id}`}>Edit this component’s motion ↗</a>
          </article>
        </div>
      </section>
      <section id="motion" className="motion-section curated-motion" data-playground-area="motion" aria-labelledby="motion-title"><div className="section-heading"><div><p className="micro">02 / CHOREOGRAPHY</p><h2 id="motion-title">MISSION <em>RESULTS.</em></h2></div><p>Replay the staggered entrance<br />or try it with motion off.</p></div>
        <div className="motion-controls curated-motion-controls"><Button onClick={() => { setShow(true); setReplay(value => value + 1); }}>Replay scene</Button><Button variant="outline" onClick={() => setShow(value => !value)}>{show ? 'Exit scene' : 'Enter scene'}</Button><label className="doc-row"><input type="checkbox" checked={reduced} onChange={event => setReduced(event.target.checked)} />Reduce motion</label><a href="#/docs/motion-studio">Open Motion Studio ↗</a></div>
        <div className="curated-motion-stage"><Presence key={replay} show={show} initial={{ opacity: 0, translateX: -20 }} exit={{ opacity: 0, translateX: 20 }} duration={360}>
          <RippleBackground />
          <MotionText mask text="MISSION CLEAR" duration={400} interval={100} />
          <Stagger interval={120}>
            {[{ label: 'Accuracy', value: 4800 }, { label: 'Time bonus', value: 1250 }, { label: 'Team bonus', value: 900 }].map(({ label, value }, index) =>
              <Stagger.Item key={label} index={index}><AnimatedCounter format={{ maximumFractionDigits: 0 }} label={label} value={value} duration={800} /></Stagger.Item>)}
          </Stagger>
        </Presence></div>
      </section>
      <section className="documentation-handoff" aria-labelledby="docs-title"><p className="micro">03 / THE COMPLETE LIBRARY</p><h2 id="docs-title">START WITH <em>A TEMPLATE.</em></h2><div className="doc-row"><a href="#/templates/dashboard">Open dashboard ↗</a><a href="#/templates/planner">Open planner ↗</a><a href="#/docs/templates">Template source ↗</a><a href="#/docs/installation">Install Evoker ↗</a><a href="#/docs/theming">Theme reference ↗</a></div></section>
    </main><footer className="site-footer"><BrandLink /><p>Original geometry. Application-owned content.<br />A DOM-free engine. A React interface.</p><a href="https://github.com/K2X-Lab/evoker">MIT / View source ↗</a></footer>
  </div></Theme>;
}
function App() {
  const [hash,setHash] = useState(() => location.hash);
  useEffect(() => { const change = () => setHash(location.hash); window.addEventListener('hashchange',change); return () => window.removeEventListener('hashchange',change); },[]);
  const template = hash === '#/templates/dashboard' ? 'Dashboard' : hash === '#/templates/planner' ? 'Planner' : null;
  useEffect(() => {
    if (template) {
      document.title = template + ' — Evoker templates';
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [template]);
  if (template) return <Suspense fallback={<p role="status">Opening template…</p>}>
    <nav className="template-back"><a href="#/docs/templates">← Templates and source</a></nav>
    {template === 'Dashboard' ? <Dashboard /> : <Planner />}
  </Suspense>;
  const docs = hash === '#/docs' || hash.startsWith('#/docs/') || (/^#\/[^/]+$/.test(hash) && hash !== '#/blocks');
  return docs ? <Suspense fallback={<main role="status" className="page-loading">Loading documentation…</main>}><Documentation /></Suspense> : <Catalog />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
