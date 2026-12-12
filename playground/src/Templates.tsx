import { CodeBlock, Tabs } from '@k2x/evoker';
import dashboard from './templates/Dashboard.tsx?raw';
import planner from './templates/Planner.tsx?raw';
import studio from './templates/Studio.tsx?raw';
import css from './templates/studio.css?raw';

const files = { 'Dashboard.tsx': dashboard, 'Planner.tsx': planner, 'Studio.tsx': studio, 'studio.css': css };

export default function Templates() {
  return <>
    <p className="doc-eyebrow">Application templates / React</p>
    <h1 id="overview" tabIndex={-1}>Templates</h1>
    <p className="doc-lead">Two applications built with Evoker. Try them full screen, then copy the files below into a React project.</p>
    <h2 id="dashboard" tabIndex={-1}>Broadcast dashboard</h2>
    <p>Move through a running order with the arrow keys. Enter opens the checklist. Progress updates the broadcast totals.</p>
    <a className="edit-motion-link" href="#/templates/dashboard">Open dashboard ↗</a>
    <h2 id="planner" tabIndex={-1}>Session planner</h2>
    <p>Browse December 18–19, 2026 for sample bookings. Add, edit or delete sessions. The planner checks for duplicate start times.</p>
    <a className="edit-motion-link" href="#/templates/planner">Open planner ↗</a>
    <h2 id="source" tabIndex={-1}>Source files</h2>
    <p>Use the workspace build with React 18 or 19. Copy one template and both shared files, Studio.tsx and studio.css, into the same folder. Import @k2x/evoker/styles.css once in your app and render the template’s default export.</p>
    <Tabs.Root defaultValue="Dashboard.tsx">
      <Tabs.List aria-label="Template files">{Object.keys(files).map(file => <Tabs.Trigger key={file} value={file}>{file}</Tabs.Trigger>)}</Tabs.List>
      {Object.entries(files).map(([file, code]) => <Tabs.Content key={file} value={file}>
        <CodeBlock code={code} filename={file} language={file.endsWith('.css') ? 'css' : 'tsx'} defaultWrap />
      </Tabs.Content>)}
    </Tabs.Root>
    <h2 id="data" tabIndex={-1}>Connect your data</h2>
    <p>Replace rundown or bookings with your initial records. Keep stable IDs for segments and tasks. Store booking dates as YYYY-MM-DD and times as HH:mm in the studio’s timezone. Replace local setters with your application’s save handlers. Use server-issued IDs and enforce time conflicts when saving shared bookings.</p>
    <p>Changes stay in memory. Paste CSS from <a href="#/docs/theming">Theming</a> into studio.css to customize the shared evoker-custom theme.</p>
  </>;
}
