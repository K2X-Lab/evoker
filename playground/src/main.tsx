import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CodeBlock, EvokerProvider, KeyHint, Menu, Panel, Presence, Stagger, Tabs, motionPresets } from '@k2x/evoker';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { MenuItem } from '@k2x/evoker';
import '../../react/src/styles.css';
import './style.css';
import { BrandLink } from './Brand.js';
import { showcase } from './Showcase.js';
const Dashboard = lazy(() => import('./templates/Dashboard.js'));
const Planner = lazy(() => import('./templates/Planner.js'));
const Documentation = lazy(() => import('./Documentation.js').then(module => ({ default: module.Documentation })));
const menuItems: MenuItem[] = [
  { id: 'components', label: 'Showcase', description: 'Six selected pieces. One visual language.', angle: -4, offset: 4 },
  { id: 'motion', label: 'Motion', description: 'Independent layers. Shared rhythm.', angle: -2, offset: 16 },
  { id: 'motion-studio', label: 'Motion Studio', description: 'Edit every component. Keep the character.', angle: 1, offset: 4 },
  { id: 'documentation', label: 'Docs', description: 'The complete component library.', angle: -1 },
];
function firstControl(element: HTMLElement | null) { return element?.querySelector<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]'); }
function Catalog() {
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
    if (!location.hash || location.hash === '#/blocks') firstControl(document.getElementById('demo-menu'))?.focus();
    return () => window.removeEventListener('hashchange', visit);
  }, []);
  const keyboard = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (!canvas.current?.contains(target) || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (target.closest('input,textarea,select,[contenteditable="true"],[role="slider"]')) return;
    if (event.key === 'Escape' && !target.closest('.hero')) { event.preventDefault(); firstControl(target.closest('.showcase-preview') ? document.querySelector('.showcase-selector') : document.getElementById('demo-menu'))?.focus(); }
  };
  const focusArea = (event: MouseEvent<HTMLElement>) => { const target = event.target as HTMLElement; if (target.closest('button,a,input,textarea,select,pre,[contenteditable]') || window.getSelection()?.isCollapsed === false) return; firstControl(target.closest<HTMLElement>('[data-playground-area]'))?.focus({ preventScroll: true }); };
  return <EvokerProvider reducedMotion={reduced ? true : 'system'}><div className="catalog curated-catalog">
    <a className="skip" href="#components">Skip to showcase</a>
    <header className="site-header"><BrandLink /><nav aria-label="Main"><a href="#components">Showcase</a><a href="#motion">Motion</a><a href="#/docs">Docs ↗</a><a href="https://github.com/K2X-Lab/evoker" target="_blank" rel="noopener noreferrer">View source ↗</a></nav><span className="release">REACT / 1.1</span></header>
    <main ref={canvas} className="playground-canvas" aria-label="Interactive playground" onKeyDown={keyboard} onClick={focusArea}>
      <div className="canvas-guide"><strong>Evoker Blocks &amp; Motion</strong><span>Arrows navigate menus · Enter selects · Esc goes back</span></div>
      <section className="hero" data-playground-area="hero" aria-labelledby="hero-title">
        <div className="water" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="hero-meta"><span>ANGULAR UI / REACT + TYPESCRIPT</span><span>YOUR NEXT INTERFACE</span></div>
        <h1 id="hero-title">KEEP THE<br /><span>CHARACTER.</span></h1>
        <div className="hero-bottom"><p>Sharp planes. Independent motion.<br />Real components you can reshape.<br />Start with a few. Find the rest in docs.</p></div>
        <div id="demo-menu" className="hero-menu"><span className="micro">SELECT YOUR NEXT MOVE</span><Menu aria-label="Explore the toolkit" items={menuItems} onSelect={choose} /><div className="hints"><KeyHint keys={['↑','↓']} action="Navigate" /><KeyHint keys="Enter" action="Select" /></div></div>
        <div className="hero-caption"><span>ORIGINAL ANGULAR GEOMETRY</span><span>BLUE / CYAN / INK</span></div>
      </section>
      <section id="components" className="component-section curated-showcase" data-playground-area="showcase" aria-labelledby="components-title">
        <div className="section-heading"><div><p className="micro">01 / SELECTED COMPONENTS</p><h2 id="components-title">SIX WAYS<br /><em>TO START.</em></h2></div><a className="section-link" href="#/docs">Browse all components ↗</a></div>
        <div className="showcase-layout"><aside className="showcase-selector" aria-label="Selected component examples"><Menu aria-label="Choose a showcase example" duration={0} items={showcase.map((item,index) => ({ id: item.id, label: item.title, angle: index % 2 ? -1 : -2 }))} onSelect={item => select(item.id)} /></aside>
          <article ref={preview} id={`demo-${page.id}`} className="showcase-preview" aria-labelledby="showcase-title"><header className="showcase-heading"><span className="micro">{String(showcase.indexOf(page) + 1).padStart(2,'0')} / LIVE EXAMPLE</span><h3 id="showcase-title">{page.title}</h3><a href={`#/docs/${page.id}`}>Full documentation ↗</a></header>
            <Tabs.Root key={page.id} defaultValue="preview"><Tabs.List aria-label={`${page.title} showcase`}><Tabs.Trigger value="preview">Preview</Tabs.Trigger><Tabs.Trigger value="code">Code</Tabs.Trigger></Tabs.List><Tabs.Content value="preview"><div className="showcase-live">{page.examples[0]!.node}</div></Tabs.Content><Tabs.Content value="code"><CodeBlock code={page.examples[0]!.code} filename={`${page.id}.tsx`} language="tsx" /></Tabs.Content></Tabs.Root>
            <a className="edit-motion-link" href={`#/docs/motion-studio?component=${page.id}`}>Edit this component’s motion ↗</a>
          </article>
        </div>
      </section>
      <section id="motion" className="motion-section curated-motion" data-playground-area="motion" aria-labelledby="motion-title"><div className="section-heading"><div><p className="micro">02 / CHOREOGRAPHY</p><h2 id="motion-title">EVERY LAYER.<br /><em>ITS OWN RHYTHM.</em></h2></div><p>Edit the motion.<br />Keep the structure.</p></div>
        <div className="motion-controls curated-motion-controls"><Button onClick={() => setReplay(value => value + 1)}>Replay scene</Button><Button variant="outline" onClick={() => setShow(value => !value)}>{show ? 'Exit scene' : 'Enter scene'}</Button><label className="doc-row"><input type="checkbox" checked={reduced} onChange={event => setReduced(event.target.checked)} />Reduce motion</label><a href="#/docs/motion-studio">Open Motion Studio ↗</a></div>
        <div className="curated-motion-stage"><Presence key={replay} show={show} initial={{ opacity: 0, translateX: -20 }} exit={{ opacity: 0, translateX: 20 }} duration={360}><Panel title="Signal ready." eyebrow="Independent layers" tone="dark"><Stagger interval={90}>{['Choose a surface.', 'Shape its response.', 'Make your next move.'].map((text,index) => <Stagger.Item key={text} index={index}><p>{text}</p></Stagger.Item>)}</Stagger><Button motionConfig={motionPresets.lift} onClick={() => setShow(false)}>Close the signal</Button></Panel></Presence></div>
      </section>
      <section className="documentation-handoff" aria-labelledby="docs-title"><p className="micro">03 / THE COMPLETE LIBRARY</p><h2 id="docs-title">THE REST<br /><em>IS IN THE DOCS.</em></h2><div className="doc-row"><a href="#/docs">Browse components ↗</a><a href="#/docs/installation">Install Evoker ↗</a><a href="#/docs/theming">Theme reference ↗</a></div></section>
    </main><footer className="site-footer"><BrandLink /><p>Original geometry. Application-owned content.<br />A DOM-free engine. A React interface.</p><a href="https://github.com/K2X-Lab/evoker">MIT / View source ↗</a></footer>
  </div></EvokerProvider>;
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
