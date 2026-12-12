import assert from 'node:assert/strict';
import ts from 'typescript';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const react19 = process.argv.includes('--react19');
const reactMajor = react19 ? '19' : '18';
const fromRegistry = process.argv.includes('--registry');
const componentIds = new Set();
for (const file of readdirSync(resolve(root,'react/src')).filter(file => file.endsWith('.tsx'))) {
  const source = ts.createSourceFile(file,readFileSync(resolve(root,'react/src',file),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const visit = node => {
    if (ts.isCallExpression(node) && ['componentMotion','motionForwardRef','motionPart'].includes(node.expression.getText(source))) {
      const id = node.arguments.at(-1); if (id && ts.isStringLiteral(id)) componentIds.add(id.text);
    }
    ts.forEachChild(node,visit);
  };
  visit(source);
}
const consumer = mkdtempSync(resolve(tmpdir(), 'evoker-consumer-'));
try {
  const core = JSON.parse(readFileSync(resolve(root, 'core/package.json')));
  const ui = JSON.parse(readFileSync(resolve(root, 'react/package.json')));
  writeFileSync(resolve(consumer, 'package.json'), JSON.stringify({ name: 'evoker-independent-consumer', private: true, type: 'module', version: '0.0.0' }));
  if (fromRegistry) {
    for (const manifest of [core, ui]) {
      const tagged = execFileSync('npm', ['view', `${manifest.name}@${manifest.publishConfig.tag}`, 'version', '--json', '--registry=https://registry.npmjs.org/', '--prefer-online'], { encoding: 'utf8' });
      assert.equal(JSON.parse(tagged), manifest.version, 'Release tag must resolve to the intended version');
    }
  }
  const packages = fromRegistry ? [`${ui.name}@${ui.version}`] : [
    resolve(root, `artifacts/npm/k2x-evoker-core-${core.version}.tgz`), resolve(root, `artifacts/npm/k2x-evoker-${ui.version}.tgz`),
  ];
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...(fromRegistry ? ['--registry=https://registry.npmjs.org/'] : []), ...packages,
    `react@${react19 ? '19' : '18.3.1'}`, `react-dom@${react19 ? '19' : '18.3.1'}`, `@types/react@${react19 ? '19' : '18.3.12'}`, `@types/react-dom@${react19 ? '19' : '18.3.1'}`], { cwd: consumer, stdio: 'pipe' });
  writeFileSync(resolve(consumer, 'index.html'), '<!doctype html><html><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>');
  for (const file of ['Dashboard.tsx', 'Planner.tsx', 'Studio.tsx', 'studio.css']) {
    writeFileSync(resolve(consumer, file), readFileSync(resolve(root, 'playground/src/templates', file)));
  }
  writeFileSync(resolve(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: { jsx: 'react-jsx' } }));
  writeFileSync(resolve(consumer, 'main.tsx'), `
import Dashboard from './Dashboard.js';
import Planner from './Planner.js';
import { createRoot } from 'react-dom/client';
import { Theme, Field, Input, Card, Select, Checkbox, Switch, Slider, PartyPanel, ResultSummary, MessageLog, ActionBar, StatusDialog, CodeBlock } from '@k2x/evoker';
import type { PartyMember, PartyPanelProps, ResultSummaryProps, MessageLogProps, ActionBarProps, StatusDialogProps, QuestRequirement, CodeBlockProps } from '@k2x/evoker';
import { Button } from '@k2x/evoker/button';
import { Dialog } from '@k2x/evoker/dialog';
import { Tabs } from '@k2x/evoker/tabs';
import { Calendar, CommandPalette, RadialMenu, AnimatedCounter, RankNotification, RippleBackground, InspectorList, QuestBrief, PartyPanel as BlockPartyPanel, ResultSummary as BlockResultSummary, MessageLog as BlockMessageLog, ActionBar as BlockActionBar, StatusDialog as BlockStatusDialog, CodeBlock as BlockCodeBlock } from '@k2x/evoker/blocks';
import type { PartyGauge, ResultMetric, ResultReward, MessageLogEntry, ActionBarItem, PartyPanelProps as BlockPartyProps, ResultSummaryProps as BlockResultProps, MessageLogProps as BlockLogProps, ActionBarProps as BlockActionProps, StatusDialogProps as BlockStatusProps, CodeBlockProps as BlockCodeBlockProps } from '@k2x/evoker/blocks';
import { Accordion, Collapsible, RadioGroup, Combobox, Popover, Sheet, Toast, Alert, Table, Pagination, Skeleton, Empty } from '@k2x/evoker';
import { RadioGroup as ControlRadioGroup, Combobox as ControlCombobox } from '@k2x/evoker/controls';
import type { PaginationLinkProps, SheetContentProps, AlertProps } from '@k2x/evoker';
import { Motion, Presence, Stagger, Reveal, MotionText, CountUp, Animated, useMotion } from '@k2x/evoker/motion';
import type { MotionProps, MotionPose, PresenceProps, StaggerProps, RevealProps, MotionTextProps, CountUpProps } from '@k2x/evoker/motion';
import { SelectionIndicator, DateBadge, Transition, Motion as RootMotion, EvokerProvider, motionPresets } from '@k2x/evoker';
import type { MotionConfig, ComponentMotionProfile, InputProps, CheckboxProps } from '@k2x/evoker';
const config: MotionConfig = { ...motionPresets.lift, states: { disabled: { to: { opacity: .5 } } } };
const profile: ComponentMotionProfile = { defaults: { duration: 120 }, components: { button: { motionConfig: config, slotProps: { label: { className: 'signal' } } } } };
const inputProps: InputProps = { motionConfig: config };
const checkboxProps: CheckboxProps = { motionConfig: config };
const configured = <EvokerProvider motionConfig={profile}><Button motionConfig={config} slotProps={{ label: { motionConfig: false } }}>Ready</Button><Input {...inputProps} /><Checkbox {...checkboxProps} /></EvokerProvider>;
import '@k2x/evoker/styles.css';
const destinations = [{ value: 'north', label: 'North' }];
const gauges: readonly PartyGauge[] = [{ id: 'health', label: 'Health', value: 75 }];
const members: readonly PartyMember[] = [{ id: 'mira', name: 'Mira', gauges }];
const metrics: readonly ResultMetric[] = [{ id: 'score', label: 'Score', value: '120' }];
const rewards: readonly ResultReward[] = [{ id: 'access', label: 'Access', detail: 'Unlocked' }];
const entries: readonly MessageLogEntry[] = [{ id: '1', speaker: 'Guide', message: 'Ready' }];
const actions: readonly ActionBarItem[] = [{ id: 'inspect', label: 'Inspect', keys: 'E' }];
const objectives: readonly QuestRequirement[] = [{ id: 'inspect', label: 'Inspect relay', completed: true }];
const variants = [
  { PartyPanel, ResultSummary, MessageLog, ActionBar, StatusDialog },
  { PartyPanel: BlockPartyPanel, ResultSummary: BlockResultSummary, MessageLog: BlockMessageLog, ActionBar: BlockActionBar, StatusDialog: BlockStatusDialog },
];
function App() { return <Theme appearance="light"><Card.Root><Card.Header><Card.Title>Independent consumer</Card.Title></Card.Header><Card.Content>
<Motion initial={{ opacity: 0 }} animate={{ opacity: 1 }}><CountUp value={1200} /></Motion>
<RootMotion initial={false} animate={{ translateX: 12 }}>Root export</RootMotion>
<Presence show><button>Present</button></Presence>
<Stagger><Stagger.Item index={0}>First</Stagger.Item></Stagger>
<Reveal><MotionText mask text="Ready to launch" /></Reveal>
<Calendar value="2028-02-29" onValueChange={date => date.toUpperCase()} />
<CommandPalette items={[{ id: 'go', label: 'Go' }]} onSelect={item => item.id} />
<RadialMenu aria-label="Actions" items={[]} />
<AnimatedCounter label="Score" value={10} />
<RankNotification label="Trust" value={3} />
<RippleBackground duration={0} />
<SelectionIndicator swap={{ enter: 180, exit: 120, overlap: 60 }} />
<DateBadge date="2026-12-13" period="Morning" periodMotion={{ easing: 'easeOut' }} />
<Transition show effect="shutter" easing="linear" />
<Accordion.Root motionConfig={config} defaultValue={[1]} onValueChange={values => values.forEach(value => value.toFixed())}><Accordion.Item value={1}><Accordion.Header><Accordion.Trigger className={state => state.open ? 'open' : 'closed'}>Details</Accordion.Trigger></Accordion.Header><Accordion.Content>Ready</Accordion.Content></Accordion.Item></Accordion.Root>
<Collapsible.Root><Collapsible.Trigger>More</Collapsible.Trigger><Collapsible.Content>Details</Collapsible.Content></Collapsible.Root>
<RadioGroup.Root motionConfig={config} name="mode" defaultValue="one" onValueChange={value => value.toUpperCase()}><RadioGroup.Item value="one" aria-label="One"><RadioGroup.Indicator /></RadioGroup.Item></RadioGroup.Root>
<ControlRadioGroup.Root defaultValue="two"><ControlRadioGroup.Item value="two" aria-label="Two" /></ControlRadioGroup.Root>
<Combobox.Root motionConfig={config} items={destinations} defaultValue={destinations[0]} onValueChange={value => value?.label.toUpperCase()} itemToStringLabel={item => item.label} itemToStringValue={item => item.value}><Combobox.Input aria-label="Destination" /><Combobox.Portal><Combobox.Positioner><Combobox.Content><Combobox.Empty>Nothing found</Combobox.Empty><Combobox.List>{(item: { value: string; label: string }) => <Combobox.Item key={item.value} value={item}>{item.label}<Combobox.ItemIndicator>Selected</Combobox.ItemIndicator></Combobox.Item>}</Combobox.List></Combobox.Content></Combobox.Positioner></Combobox.Portal></Combobox.Root>
<ControlCombobox.Root items={['north']}><ControlCombobox.Input aria-label="Control destination" /></ControlCombobox.Root>
<Popover.Root><Popover.Trigger render={<Button />}>Details</Popover.Trigger><Popover.Portal><Popover.Positioner><Popover.Content><Popover.Title>Details</Popover.Title><Popover.Description>Ready</Popover.Description><Popover.Close>Done</Popover.Close></Popover.Content></Popover.Positioner></Popover.Portal></Popover.Root>
<Sheet.Root><Sheet.Trigger render={<Button />}>Settings</Sheet.Trigger><Sheet.Portal><Sheet.Backdrop /><Sheet.Content side="left"><Sheet.Header><Sheet.Title>Settings</Sheet.Title><Sheet.Description>Local changes</Sheet.Description></Sheet.Header><Sheet.Close aria-label="Close">Close</Sheet.Close><Sheet.Footer>Ready</Sheet.Footer></Sheet.Content></Sheet.Portal></Sheet.Root>
<Toast.Provider><Toast.Portal><Toast.Viewport /></Toast.Portal></Toast.Provider>
<Alert.Root variant="destructive"><Alert.Title>Offline</Alert.Title><Alert.Description>Saved locally</Alert.Description></Alert.Root>
<Table.Container><Table.Root><Table.Caption>Records</Table.Caption><Table.Header><Table.Row><Table.Head scope="col">Name</Table.Head></Table.Row></Table.Header><Table.Body><Table.Row><Table.Cell>Signal</Table.Cell></Table.Row></Table.Body></Table.Root></Table.Container>
<Pagination.Root><Pagination.Content><Pagination.Item><Pagination.Previous disabled /></Pagination.Item><Pagination.Item><Pagination.Link href="#one" active>1</Pagination.Link></Pagination.Item><Pagination.Item><Pagination.Ellipsis /></Pagination.Item><Pagination.Item><Pagination.Next href="#two" /></Pagination.Item></Pagination.Content></Pagination.Root>
<Skeleton /><Empty.Root><Empty.Header><Empty.Media>+</Empty.Media><Empty.Title>Empty</Empty.Title><Empty.Description>Create a record</Empty.Description></Empty.Header><Empty.Content><Button>Create</Button></Empty.Content></Empty.Root>
<Field.Root name="name"><Field.Label>Name</Field.Label><Input defaultValue="Operator" name="name" /></Field.Root>
<Checkbox name="accepted" defaultChecked aria-label="Accepted" /><Switch name="feedback" defaultChecked aria-label="Feedback" />
<Select.Root motionConfig={config} name="region" defaultValue="north" items={{ north: 'North' }}><Select.Trigger aria-label="Region"><Select.Value /></Select.Trigger><Select.Portal><Select.Positioner><Select.Content><Select.List><Select.Item value="north"><Select.ItemText>North</Select.ItemText></Select.Item></Select.List></Select.Content></Select.Positioner></Select.Portal></Select.Root>
<Slider.Root defaultValue={50}><Slider.Label>Volume</Slider.Label><Slider.Control><Slider.Track><Slider.Indicator /><Slider.Thumb /></Slider.Track></Slider.Control></Slider.Root>
<Tabs.Root defaultValue="a"><Tabs.List aria-label="Views"><Tabs.Trigger value="a">Overview</Tabs.Trigger></Tabs.List><Tabs.Content value="a">Ready</Tabs.Content></Tabs.Root>
<Dialog.Root><Dialog.Trigger render={<Button />}>Open</Dialog.Trigger><Dialog.Portal><Dialog.Backdrop /><Dialog.Content><Dialog.Title>Connected</Dialog.Title><Dialog.Close render={<Button />}>Close</Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
<InspectorList label="Collection" items={[]} value={null} onValueChange={() => {}} detail={() => null} />
<QuestBrief title="Mission" requirements={objectives} onRequirementChange={() => {}} actions={<Button>Claim reward</Button>} />
<QuestBrief title="Legacy mission" requirements={['Inspect relay']} />
<CodeBlock code="const ready = true;" filename="signal.ts" language="ts" highlightedLines={[1]} renderLine={line => <span>{line}</span>} />
<BlockCodeBlock code="build complete" lineNumbers={false} defaultWrap copy={false} />
{variants.map((Parts, index) => <section key={index}>
<Parts.PartyPanel label="Team" members={members} value="mira" onValueChange={() => {}} />
<Parts.ResultSummary title="Complete" metrics={metrics} rewards={rewards} actions={<Button>Accept</Button>} />
<Parts.MessageLog label="History" entries={entries} />
<Parts.ActionBar label="Actions" items={actions} onAction={() => {}} />
<Parts.StatusDialog open={false} onOpenChange={() => {}} title="Status" description="Saved locally" />
</section>)}
</Card.Content></Card.Root></Theme>; }
createRoot(document.getElementById('root')!).render(<><App /><Dashboard /><Planner /></>);
`);
  // Compile the exact copyable examples against the independently installed archive.
  let examplesSource;
  const exampleFiles = [];
  function collectExamples(node) {
    if (ts.isPropertyAssignment(node) && node.name.getText(examplesSource) === 'code' && (ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer))) {
      const name = `example-${exampleFiles.length + 1}.tsx`;
      writeFileSync(resolve(consumer, name), node.initializer.text);
      exampleFiles.push(name);
    }
    ts.forEachChild(node, collectExamples);
  }
  for (const file of ['EssentialsPages.tsx', 'MotionPages.tsx']) {
    examplesSource = ts.createSourceFile(file, readFileSync(resolve(root, 'playground/src', file), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    collectExamples(examplesSource);
  }
  assert.equal(exampleFiles.length, 19, 'Every essential and motion component must provide a copyable example');
  const studioModule = ts.transpileModule(readFileSync(resolve(root, 'playground/src/motion-code.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  const { createMotionCode } = await import('data:text/javascript;base64,' + Buffer.from(studioModule).toString('base64'));
  for (const [index, [id, part]] of [['button','label'], ['dialog.content','root'], ['checkbox','checkbox-indicator'], ['table.cell','root']].entries()) {
    const code = createMotionCode(id,part,{ enter: { from: { opacity: 0 }, to: { opacity: 1 } } },[.2,.8,.2,1]);
    for (const variant of ['component','provider']) { const name = `studio-${index}-${variant}.tsx`; writeFileSync(resolve(consumer,name),code[variant]); exampleFiles.push(name); }
  }
  execFileSync(process.execPath, [resolve(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--jsx', 'react-jsx', '--module', 'ESNext', '--moduleResolution', 'bundler', '--target', 'ES2020', '--lib', 'ES2020,DOM', '--strict', '--skipLibCheck', 'main.tsx', ...exampleFiles], { cwd: consumer, stdio: 'pipe' });
  execFileSync(process.execPath, ['--input-type=module', '-e', `
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Accordion, Collapsible, RadioGroup, Combobox, Popover, Sheet, Toast, Alert, Table, Pagination, Skeleton, Empty } from '@k2x/evoker';
for (const component of [Accordion.Root, Collapsible.Root, RadioGroup.Root, Combobox.Root, Popover.Root, Sheet.Root, Toast.Provider]) assert.ok(component);
assert.equal(typeof Toast.createToastManager, 'function');
const motion = await import('@k2x/evoker/motion');
const motionRoot = await import('@k2x/evoker');
const blocks = await import('@k2x/evoker/blocks');
for (const name of ['Calendar', 'CommandPalette', 'RadialMenu', 'AnimatedCounter', 'RankNotification', 'RippleBackground']) {
  assert.ok(blocks[name]);
  assert.equal(blocks[name], motionRoot[name]);
}
assert.deepEqual(motion.motionCoverage.map(item => item.id).sort(), ${JSON.stringify([...componentIds].sort())}, 'Coverage inventory must match every instrumented component and part');
for (const name of ['motionPresets', 'motionCoverage', 'validateMotionConfig', 'Motion', 'Presence', 'Stagger', 'Reveal', 'MotionText', 'CountUp']) assert.equal(motion[name], motionRoot[name]);
assert.ok(renderToStaticMarkup(createElement(motion.Motion, { initial: { opacity: 0 }, animate: { opacity: 1 } }, 'Visible')).includes('opacity:1'));
assert.equal(renderToStaticMarkup(createElement(motion.Presence, { show: false }, 'Absent')), '');
assert.ok(renderToStaticMarkup(createElement(motion.Reveal, null, 'Visible without JavaScript')).includes('opacity:1'));
assert.ok(renderToStaticMarkup(createElement(motion.MotionText, { text: 'Keep  whitespace' })).includes('Keep  whitespace'));
assert.ok(renderToStaticMarkup(createElement(motion.CountUp, { value: 1234 })).includes('1,234'));
for (const value of [NaN, Infinity]) assert.throws(() => renderToStaticMarkup(createElement(motion.CountUp, { value })), /finite/);
assert.throws(() => renderToStaticMarkup(createElement(motion.Motion, { animate: { opacity: NaN } })), /Invalid motion/);
assert.throws(() => renderToStaticMarkup(createElement(motion.Stagger.Item, { index: -1 })), /non-negative/);
assert.throws(() => renderToStaticMarkup(createElement(motion.Motion, { animate: {}, duration: -1 })), /non-negative/);
assert.throws(() => renderToStaticMarkup(createElement(motion.Reveal, { threshold: 2 })), /threshold/);
assert.throws(() => renderToStaticMarkup(createElement(motion.Reveal, { from: { opacity: NaN } })), /Invalid motion/);

const configuredMarkup = renderToStaticMarkup(createElement(motionRoot.Button, { motionConfig: motion.motionPresets.lift, slotProps: { label: { className: 'signal-label' } } }, 'Signal'));
assert.ok(configuredMarkup.includes('signal-label') && !configuredMarkup.includes('motionConfig=') && !configuredMarkup.includes('slotProps='));
assert.ok(renderToStaticMarkup(createElement(Alert.Root, null, createElement(Alert.Title, null, 'Ready'))).includes('role="status"'));
assert.ok(renderToStaticMarkup(createElement(Table.Root, null, createElement(Table.Body, null, createElement(Table.Row, null, createElement(Table.Cell, null, 'Record'))))).includes('<table'));
assert.ok(renderToStaticMarkup(createElement(Pagination.Link, { href: '/next', disabled: true }, 'Next')).includes('aria-disabled="true"'));
assert.ok(renderToStaticMarkup(createElement(Skeleton)).includes('aria-hidden="true"'));
assert.ok(renderToStaticMarkup(createElement(Empty.Root, null, createElement(Empty.Title, null, 'No records'))).includes('No records'));
`], { cwd: consumer, stdio: 'pipe' });
  execFileSync(process.execPath, ['--input-type=module', '-e', `
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PartyPanel, CodeBlock } from '@k2x/evoker/blocks';
for (const startLine of [0, -1, NaN, Infinity, 1.5]) {
  assert.throws(() => renderToStaticMarkup(createElement(CodeBlock, {code: 'source', startLine})), /positive safe integer/);
}
const markup = renderToStaticMarkup(createElement(CodeBlock, {code: '<script>signal()</script>', filename: 'source.html'}));
assert.ok(markup.includes('&lt;script&gt;') && !markup.includes('<script>'), 'SSR code must remain escaped text');
for (const gauge of [
  { id: 'bad', label: 'Bad', value: NaN },
  { id: 'bad', label: 'Bad', value: 1, max: 0 },
]) {
  assert.throws(() => renderToStaticMarkup(createElement(PartyPanel, {
    label: 'Invalid', members: [{ id: 'bad', name: 'Invalid', gauges: [gauge] }],
  })), /finite value and positive finite max/, 'PartyPanel must preserve Gauge validation');
}
`], { cwd: consumer, stdio: 'pipe' });
  execFileSync(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: consumer, stdio: 'pipe' });
  const styles = readdirSync(resolve(consumer, 'dist/assets')).filter(name => name.endsWith('.css')).map(name => readFileSync(resolve(consumer, 'dist/assets', name), 'utf8')).join('\n');
  assert.ok(styles.includes('.studio-planner') && styles.includes('.studio-metrics'), 'Both templates ship their local styles');
  assert.ok(styles.includes('.evoker-input') && styles.includes('.evoker-modal'), 'Consumer must retain the imported primitive stylesheet');
  for (const name of ['party-panel', 'result-summary', 'message-log', 'action-bar', 'status-dialog', 'code-block', 'accordion-trigger', 'collapsible-trigger', 'radio', 'combobox-content', 'popover-content', 'sheet', 'toast-root', 'alert', 'table', 'pagination', 'skeleton', 'empty-root']) {
    assert.ok(styles.includes('.evoker-' + name), 'Consumer must retain composition styling: ' + name);
  }
  const installed = JSON.parse(readFileSync(resolve(consumer, 'node_modules', ui.name, 'package.json')));
  assert.equal(installed.version, ui.version);
  for (const name of ['core', 'react']) {
    const directory = resolve(consumer, 'node_modules', name === 'core' ? core.name : ui.name);
    const manifest = JSON.parse(readFileSync(resolve(directory, 'package.json')));
    assert.equal(manifest.version, name === 'core' ? core.version : ui.version, 'Consumer must install the expected release versions');
    assert.equal(manifest.license, 'MIT');
    assert.ok(readFileSync(resolve(directory, 'README.md'), 'utf8').includes(`npm install ${manifest.name}`), 'Consumer must receive package-specific installation instructions');
    assert.equal(readFileSync(resolve(directory, 'dist/LICENSE'), 'utf8'), readFileSync(resolve(root, 'LICENSE'), 'utf8'), 'Consumer must receive the project license');
  }
  console.log(`Independent React ${reactMajor} consumer passed: ${fromRegistry ? 'public release installed from npm, including the resolved core dependency' : 'archives installed outside workspace'}; root/subpath imports, declarations, stylesheet and production build. No workspace aliases.`);
} catch (error) {
  if (error.stdout) console.error(error.stdout.toString());
  if (error.stderr) console.error(error.stderr.toString());
  throw error;
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
