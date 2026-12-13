import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Button, CodeBlock, KeyHint, Menu, MotionText, Tabs, Theme, useReducedMotion } from '@k2x/evoker';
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
  { id: 'components', label: 'Showcase', angle: -2, offset: 4 },
  { id: 'motion', label: 'Motion', angle: -2, offset: 8 },
  { id: 'motion-studio', label: 'Motion Studio', angle: 1, offset: 4 },
  { id: 'documentation', label: 'Docs', angle: -1 },
];
function firstControl(element: HTMLElement | null) {
  const controls = element?.querySelector<HTMLElement>('[data-playground-controls]') ?? element;
  return controls?.querySelector<HTMLElement>('button:not(:disabled, [tabindex="-1"]),a[href],input:not(:disabled),[tabindex="0"]');
}
function Catalog({ openDocs }: { openDocs: (hash: string, animate: boolean) => void }) {
  const systemReduced = useReducedMotion();
  const [palette, setPalette] = useState(defaults.palette);
  const { css } = themeCss({ ...defaults, palette }, 'playground-theme');
  const canvas = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(showcase[0]!.id);
  const [reduced, setReduced] = useState(false);
  const [replay, setReplay] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!stage.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= .5)) setReplay(value => value + 1);
    }, { threshold: .5 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  const [duration, setDuration] = useState(450);
  const animate = !systemReduced && !reduced;
  const changePalette = (item: typeof palette, button: HTMLButtonElement) => {
    if (palette === item) return;
    if (!animate || !document.startViewTransition) { setPalette(item); return; }
    const bounds = button.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty('--palette-x', (bounds.left + bounds.width / 2) + 'px');
    root.style.setProperty('--palette-y', (bounds.top + bounds.height / 2) + 'px');
    root.dataset.transition = 'palette';
    document.startViewTransition(() => flushSync(() => setPalette(item)));
  };
  const preview = useRef<HTMLElement>(null);
  const page = showcase.find(item => item.id === selected)!;
  const choose = (item: MenuItem) => {
    if (item.id === 'documentation' || item.id === 'motion-studio') { openDocs(item.id === 'documentation' ? '/docs' : '/docs/motion-studio', animate); return; }
    const target = document.getElementById(item.id);
    firstControl(target)?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'instant' });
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
    <main ref={canvas} className="playground-canvas" aria-label="Interactive playground" onKeyDown={keyboard} onClick={focusArea}>
      <section className="hero" data-playground-area="hero" aria-labelledby="hero-title">
        <svg key={palette.name} className="tide" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" opacity=".14" d="M0 130 Q570 -90 840 90 T1600 0 V0 H0Z" />
          <path fill="currentColor" opacity=".22" d="M0 760 Q280 600 510 704 T1080 660 T1600 500 V900 H0Z" />
          <path fill="currentColor" d="M0 800 Q260 640 590 765 T1160 721 T1600 590 V900 H0Z" />
          <path fill="var(--stage)" d="M0 867 Q340 692 690 805 T1260 728 T1600 655 V900 H0Z" />
          <g fill="none" stroke="currentColor" opacity=".55" strokeWidth="2">
            <circle cx="118" cy="180" r="36" /><circle cx="193" cy="116" r="10" />
            <circle cx="1450" cy="148" r="62" /><circle cx="1360" cy="196" r="13" />
            <circle cx="681" cy="650" r="50" /><circle cx="756" cy="579" r="18" />
          </g>
        </svg>
        <header className="site-header"><BrandLink /><nav aria-label="Main">
          <a href="#/docs/templates">Templates</a>
          <a href="https://github.com/K2X-Lab/evoker" target="_blank" rel="noopener noreferrer">View source ↗</a>
        </nav></header>
        <div className="hero-intro">
          <p className="micro">REACT UI LIBRARY &nbsp; / &nbsp; v1.5</p>
          <h1 id="hero-title">BLOCKS <br /><span>&amp; MOTION</span></h1>
        </div>
        <div id="demo-menu" className="hero-menu">
          <Menu aria-label="Explore the toolkit" items={menuItems} onSelect={choose} />
        </div>
        <div className="hero-caption">
          <div className="palette-bar" role="group" aria-label="Playground theme">
            {palettes.map(item => <button key={item.name} aria-pressed={item === palette} onClick={event => changePalette(item, event.currentTarget)}>
              <span aria-hidden="true" style={{ background: item.primary, borderRightColor: item.accent }} />
              {item.name}
            </button>)}
          </div>
          <div className="hints"><KeyHint keys={['↑','↓']} action="Navigate" /><KeyHint keys="Enter" action="Select" /></div>
        </div>
      </section>
      <section id="components" className="component-section curated-showcase" data-playground-area="showcase" aria-labelledby="components-title">
        <div className="section-heading"><div><p className="micro">01 / SELECTED COMPONENTS</p><h2 id="components-title">LIVE <em>BLOCKS.</em></h2></div><a className="section-link" href="#/docs">Browse all components ↗</a></div>
        <div className="showcase-layout"><aside data-playground-controls className="showcase-selector" aria-label="Selected component examples"><Menu aria-label="Choose a showcase example" duration={0} items={showcase.map((item,index) => ({ id: item.id, label: item.title, angle: index % 2 ? -1 : -2 }))} onSelect={item => select(item.id)} /></aside>
          <article ref={preview} id={`demo-${page.id}`} className="showcase-preview" aria-labelledby="showcase-title"><header className="showcase-heading"><span className="micro">{String(showcase.indexOf(page) + 1).padStart(2,'0')} / LIVE EXAMPLE</span><h3 id="showcase-title">{page.title}</h3><a href={`#/docs/${page.id}`}>Full documentation ↗</a></header>
            <Tabs.Root key={page.id} defaultValue="preview"><Tabs.List aria-label={`${page.title} showcase`}><Tabs.Trigger value="preview">Preview</Tabs.Trigger><Tabs.Trigger value="code">Code</Tabs.Trigger></Tabs.List><Tabs.Content value="preview"><div className="showcase-live">{page.examples[0]!.node}</div></Tabs.Content><Tabs.Content value="code"><CodeBlock code={page.examples[0]!.code} filename={`${page.id}.tsx`} language="tsx" /></Tabs.Content></Tabs.Root>
            <a className="edit-motion-link" href={`#/docs/motion-studio?component=${page.id}`}>Edit this component’s motion ↗</a>
          </article>
        </div>
      </section>
      <section id="motion" className="motion-section curated-motion" data-playground-area="motion" aria-labelledby="motion-title">
        <div className="section-heading"><div><p className="micro">02 / MOTION</p><h2 id="motion-title">TEXT <em>REVEAL.</em></h2></div><a className="section-link" href="#/docs/motion-text">View MotionText code ↗</a></div>
        <div data-playground-controls className="motion-controls curated-motion-controls">
          <Button onClick={() => setReplay(value => value + 1)}>Replay</Button>
          <label>Duration · {duration} ms<input type="range" min="100" max="1500" step="50" value={duration} onChange={event => setDuration(event.target.valueAsNumber)} /></label>
          <label><input type="checkbox" checked={reduced} onChange={event => setReduced(event.target.checked)} />Reduce motion</label>
          <a href="#/docs/motion-studio?component=motion-text">Open Motion Studio ↗</a>
        </div>
        <div ref={stage} className="curated-motion-stage">
          <MotionText key={replay + '-' + duration} mask text="BLOCKS & MOTION" duration={duration} interval={duration / 3} />
        </div>
      </section>
      <section className="documentation-handoff" aria-labelledby="docs-title"><p className="micro">03 / THE COMPLETE LIBRARY</p><h2 id="docs-title">START WITH <em>A TEMPLATE.</em></h2><div className="doc-row"><a href="#/templates/dashboard">Open dashboard ↗</a><a href="#/templates/planner">Open planner ↗</a><a href="#/docs/templates">Template source ↗</a><a href="#/docs/installation">Install Evoker ↗</a><a href="#/docs/theming">Theme reference ↗</a></div></section>
    </main><footer className="site-footer"><BrandLink /><p>Original geometry. Application-owned content.<br />A DOM-free engine. A React interface.</p><a href="https://github.com/K2X-Lab/evoker">MIT / View source ↗</a></footer>
  </div></Theme>;
}
function App() {
  const [hash,setHash] = useState(() => location.hash);
  useEffect(() => { const change = () => setHash(location.hash); window.addEventListener('hashchange',change); return () => window.removeEventListener('hashchange',change); },[]);
  // Hold the outgoing screen until the lazy documentation view has mounted.
  const arrival = useRef<() => void>();
  const openDocs = (destination: string, animate: boolean) => {
    if (!animate || !document.startViewTransition) { location.hash = destination; return; }
    document.documentElement.dataset.transition = 'navigate';
    document.startViewTransition(() => new Promise<void>(resolve => {
      arrival.current?.();
      arrival.current = () => {
        arrival.current = undefined;
        resolve();
      };
      location.hash = destination;
    }));
  };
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
  return docs ? <Suspense fallback={<main role="status" className="page-loading">Loading documentation…</main>}><Documentation onReady={arrival.current} /></Suspense> : <Catalog openDocs={openDocs} />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
