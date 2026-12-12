import { useRef, useState } from 'react';
import { AnimatedCounter, Button, Calendar, CommandPalette, RadialMenu, RankNotification, RippleBackground } from '@k2x/evoker';
import type { Page } from './Documentation.js';

const actions = [
  { id: 'map', label: 'Map' }, { id: 'items', label: 'Items' },
  { id: 'travel', label: 'Travel', disabled: true }, { id: 'save', label: 'Save' },
  { id: 'journal', label: 'Journal' }, { id: 'settings', label: 'Settings' },
];

function CalendarDemo() {
  const [day, setDay] = useState('2026-12-18');
  return <div className="doc-stack"><Calendar value={day} onValueChange={setDay} /><output>Selected {day}</output></div>;
}

function ActionsDemo({ radial = false }: { radial?: boolean }) {
  const [selected, setSelected] = useState('');
  const props = { items: actions, onSelect: (item: { label: string }) => setSelected(item.label) };
  return <div className="doc-stack">
    {radial ? <RadialMenu aria-label="Quick actions" {...props} /> : <CommandPalette trigger="Find action" {...props} />}
    <output>{selected ? 'Selected ' + selected : 'Travel is unavailable.'}</output>
  </div>;
}

function NotificationDemo() {
  const [rank, setRank] = useState(3);
  const [visible, setVisible] = useState(true);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div className="doc-stack">
    <Button ref={trigger} onClick={() => { setVisible(true); setRank(value => value + 1); }}>Gain rank</Button>
    {visible && <RankNotification label="Navigation" value={rank} onDismiss={() => { setVisible(false); trigger.current?.focus(); }}>New route unlocked</RankNotification>}
  </div>;
}

function CounterDemo() {
  const [score, setScore] = useState(1250);
  return <div className="doc-stack"><AnimatedCounter label="Signal points" value={score} duration={500} />
    <Button onClick={() => setScore(value => value + 250)}>Collect points</Button></div>;
}

function RippleDemo() {
  const [play, setPlay] = useState(0);
  return <div style={{ position: 'relative', display: 'grid', placeItems: 'center', minHeight: 240 }}>
    <RippleBackground key={play} /><Button onClick={() => setPlay(value => value + 1)}>Send pulse</Button>
  </div>;
}

const itemsCode = `const items = ${JSON.stringify(actions, null, 2)};`;
export const schedulePages: Page[] = [
  { id: 'calendar', title: 'Calendar', description: 'Select a calendar date without timezone conversion. Arrow keys move focus, Home and End jump within the week, Page Up and Page Down change month. Hold Shift to page by year. Enter or Space selects.',
    examples: [{ title: 'Book a session', node: <CalendarDemo />, code: `import { useState } from 'react';
import { Calendar } from '@k2x/evoker/blocks';

export function Schedule() {
  const [day, setDay] = useState('2026-12-18');
  return <Calendar value={day} onValueChange={setDay} />;
}` }],
    props: [['value / onValueChange', 'Controlled YYYY-MM-DD, years 0001–9999. Paging keeps the selection.', 'Required'], ['locale', 'Month, weekday and accessible labels. Weeks start on Sunday.', 'en'], ['duration', 'Month entrance in milliseconds', '200']] },
  { id: 'command-palette', title: 'CommandPalette', description: 'Search actions by label. Arrow keys highlight options, Enter runs the action and Escape returns to the trigger. Applications own any shortcuts.',
    examples: [{ title: 'Find an action', node: <ActionsDemo />, code: `import { CommandPalette } from '@k2x/evoker';
${itemsCode}
export function Actions() {
  return <CommandPalette trigger="Find action" items={items} onSelect={item => console.log(item.id)} />;
}` }],
    props: [['items / onSelect', 'Unique id, label, optional description and disabled flag. Receives the chosen item.', 'Required'], ['open / onOpenChange', 'Optional controlled dialog state', 'Uncontrolled'], ['label / trigger', 'Dialog title and trigger content', 'Commands']] },
  { id: 'radial-menu', title: 'RadialMenu', description: 'Cycle clockwise with Right or Down, counterclockwise with Left or Up. Three to six short labels form a ring in containers at least 28rem wide. Longer lists and smaller screens use a vertical menu.',
    examples: [{ title: 'Quick actions', node: <ActionsDemo radial />, code: `import { RadialMenu } from '@k2x/evoker';
${itemsCode}
export function QuickActions() {
  return <RadialMenu aria-label="Quick actions" items={items} onSelect={item => console.log(item.id)} />;
}` }],
    props: [['items', 'Menu items with unique ids. Descriptions or labels above 12 characters use the list.', 'Required'], ['onSelect / onActiveChange', 'Menu selection and focus callbacks', '—'], ['wrap / bindings', 'Cycle enabled items or customize navigation', 'true / arrows']] },
  { id: 'rank-notification', title: 'RankNotification', description: 'Show a rank update and reward until the user dismisses it. The application controls visibility and focus restoration.',
    examples: [{ title: 'Unlock a route', node: <NotificationDemo />, code: `import { RankNotification } from '@k2x/evoker';

<RankNotification label="Navigation" value={3}>New route unlocked</RankNotification>` }],
    props: [['value / label', 'Current rank and its name', 'Required'], ['onDismiss', 'Displays a close button when provided', '—'], ['children', 'Reward or supporting detail', '—']] },
  { id: 'animated-counter', title: 'AnimatedCounter', description: 'A labeled total using CountUp. Only the target value is exposed to assistive technology.',
    examples: [{ title: 'Collect points', node: <CounterDemo />, code: `import { AnimatedCounter } from '@k2x/evoker';

<AnimatedCounter label="Signal points" value={1250} duration={500} />` }],
    props: [['value / label', 'Finite target and its name', 'Required'], ['from / duration / easing', 'CountUp starting value and timing', '0 / 240 / easeOut'], ['locale / format', 'Number formatting options', 'en / —']] },
  { id: 'ripple-background', title: 'RippleBackground', description: 'Decorative rings play once inside a positioned container. Place content after the layer. A changed React key replays the pulse. Reduced motion keeps the rings still.',
    examples: [{ title: 'Signal pulse', node: <RippleDemo />, code: `import { RippleBackground } from '@k2x/evoker';

<div style={{ position: 'relative', minHeight: 240 }}>
  <RippleBackground duration={2400} />
</div>` }],
    props: [['duration', 'Total pulse in milliseconds. Zero keeps a static background.', '2400'], ['style / className', 'Override color or position', 'Theme accent']] },
];
