import type { Page } from './Documentation.js';
import { TimelineDemo, MotionDemo, PresenceDemo, StaggerDemo, RevealDemo, MotionTextDemo, CountUpDemo } from './MotionDemos.js';

export const motionPages: Page[] = [
  { id: "motion", title: "Motion", description: "Animate numeric poses and retarget from the displayed position.", examples: [{ title: "Try Motion", node: <MotionDemo />, code: `import { useState } from 'react';
import { Button, Motion } from '@k2x/evoker';

export function MotionDemo() {
  const [shifted, setShifted] = useState(false);
  const [completed, setCompleted] = useState(0);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setShifted(value => !value)}>Change target</Button><span>Interrupt it mid-flight.</span></div><div className="motion-stage"><Motion initial={{ opacity: 0, translateY: 16 }} animate={{ translateX: shifted ? 24 : 0, rotate: shifted ? -4 : 0 }} duration={600} onMotionComplete={() => setCompleted(value => value + 1)}><div className="motion-signal">SIGNAL / READY</div></Motion></div><output>Completed: {completed}</output></div>;
}` }, { title: 'Compose core timelines', node: <TimelineDemo />, code: `import { useState } from 'react';
import { Animated } from '@k2x/evoker/motion';
import { Button } from '@k2x/evoker';
import { fade, slide, Sequence } from '@k2x/evoker-core';

export function TimelineDemo() {
  const [replay, setReplay] = useState(0);
  const [timeline] = useState(() => new Sequence().parallel([
    fade({ duration: 600 }), slide({ direction: 'up', duration: 600 }),
  ]).build());
  return <div className="doc-stack"><Button onClick={() => setReplay(value => value + 1)}>Replay timeline</Button><div className="motion-stage"><Animated key={replay} motion={timeline}><div className="motion-signal">INDEPENDENT TRACKS / ONE TIMELINE</div></Animated></div></div>;
}
` }], props: [["initial / animate", "MotionPose; initial=false skips entrance; numeric opacity, translateX/Y, rotate, scaleX/Y and clipTop/Right/Bottom/Left", "Neutral pose"], ["duration / delay / easing", "Finite nonnegative milliseconds / core easing name or function", "240 / 0 / easeOut"], ["onMotionComplete", "Current run only; callback changes do not replay motion", "Optional"], ["style ownership", "Motion owns transform, opacity and clipPath. Put unrelated transforms on a surrounding element.", "Native div/ref"]] },
  { id: "presence", title: "Presence", description: "Keep exiting content mounted until its motion finishes.", examples: [{ title: "Try Presence", node: <PresenceDemo />, code: `import { useRef, useState } from 'react';
import { Button, Presence } from '@k2x/evoker';

export function PresenceDemo() {
  const [show, setShow] = useState(true);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div className="doc-stack"><Button ref={trigger} onClick={() => setShow(value => !value)}>{show ? 'Hide details' : 'Show details'}</Button><Presence show={show} initial={{ opacity: 0, translateY: 12 }} exit={{ opacity: 0, translateY: -12 }} duration={400} returnFocusRef={trigger}><div className="motion-signal"><p>Keep your place while the details leave.</p><Button variant="outline" onClick={() => setShow(false)}>Close from inside</Button></div></Presence></div>;
}` }], props: [["show / initial / enter / exit", "Controlled visibility and numeric poses", "Fade in/out"], ["returnFocusRef", "External focus target when focus is inside an exiting subtree; otherwise focus is blurred", "Optional"], ["onExitComplete", "Runs after the current exit; reopening cancels obsolete exits", "Optional"], ["accessibility", "Exit is inert and aria-hidden immediately; children unmount at completion", "Native div/ref"]] },
  { id: "stagger", title: "Stagger", description: "Sequence keyed item entrances without changing their identity.", examples: [{ title: "Try Stagger", node: <StaggerDemo />, code: `import { useState } from 'react';
import { Button, Stagger } from '@k2x/evoker';

export function StaggerDemo() {
  const [replay, setReplay] = useState(0);
  const [items, setItems] = useState(['Inspect', 'Compose', 'Launch']);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setReplay(value => value + 1)}>Replay sequence</Button><Button variant="outline" onClick={() => setItems(value => [...value].reverse())}>Reorder items</Button></div><Stagger key={replay} interval={100} duration={400} className="doc-stack">{items.map((item, index) => <Stagger.Item key={item} index={index}><div className="motion-signal">{item}</div></Stagger.Item>)}</Stagger></div>;
}` }], props: [["interval / duration / delay / easing", "Time between item starts and shared timing", "40 / 240 / 0 / easeOut"], ["from", "Entrance pose; final pose is neutral", "opacity=0, translateY=12"], ["Stagger.Item", "Required nonnegative integer index, native div attributes/ref", "Animate on mount"], ["replay / reorder", "Change React key to replay; reordering existing keys does not replay them", "Caller-owned keys"]] },
  { id: "reveal", title: "Reveal", description: "Reveal content as it enters the viewport or receives keyboard focus.", examples: [{ title: "Try Reveal", node: <RevealDemo />, code: `import { Reveal } from '@k2x/evoker';

export function RevealDemo() {
  return <div className="motion-reveal-scroll" tabIndex={0} role="region" aria-label="Scroll reveal example"><p>Scroll down to reveal the next panel.</p><div style={{ height: 220 }} aria-hidden="true" /><Reveal once={false} duration={450}><div className="motion-signal"><p>You found the next move.</p><a href="https://github.com/K2X-Lab/evoker">Explore the source</a></div></Reveal><div style={{ height: 80 }} aria-hidden="true" /></div>;
}` }], props: [["from / once / threshold", "Initial numeric pose / reveal once / intersection ratio 0\u20131", "Fade + translateY=16 / true / 0.15"], ["timing", "duration / delay / easing; same contract as Motion", "240 / 0 / easeOut"], ["fallback / focus", "Content is visible without observer support or with reduced motion; focus reveals it immediately", "Native div/ref"]] },
  { id: "motion-text", title: "MotionText", description: "Set mask to reveal each word horizontally instead of sliding it up. The complete text stays accessible.", examples: [{ title: "Try MotionText", node: <MotionTextDemo />, code: `import { useState } from 'react';
import { Button, MotionText } from '@k2x/evoker';

export function MotionTextDemo() {
  const [replay, setReplay] = useState(0);
  const [text, setText] = useState('MAKE YOUR NEXT MOVE.');
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setReplay(value => value + 1)}>Replay text</Button><Button variant="outline" onClick={() => setText(value => value === 'MAKE YOUR NEXT MOVE.' ? 'BUILD SOMETHING WITH CHARACTER.' : 'MAKE YOUR NEXT MOVE.')}>Change text</Button></div><MotionText mask key={replay} text={text} duration={400} interval={100} className="motion-headline" /></div>;
}` }], props: [["mask", "Reveal each word with a horizontal clip", "false"], ["text", "Plain string; whitespace preserved, new text replays", "Required"], ["interval / duration / delay / easing", "Word staggering and timing", "40 / 240 / 0 / easeOut"], ["semantics", "Complete text exposed once, animated words hidden from assistive technology. React key replays unchanged text.", "Native span/ref"]] },
  { id: "count-up", title: "CountUp", description: "Animate numeric totals without announcing every intermediate frame.", examples: [{ title: "Try CountUp", node: <CountUpDemo />, code: `import { useState } from 'react';
import { Button, CountUp } from '@k2x/evoker';

export function CountUpDemo() {
  const [value, setValue] = useState(1200);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setValue(value => value + 250)}>Add 250</Button><Button variant="outline" onClick={() => setValue(0)}>Reset total</Button></div><div className="motion-total"><span>Total signals</span><CountUp value={value} duration={650} format={{ maximumFractionDigits: 0 }} /></div></div>;
}` }], props: [["value / from", "Finite target / initial value; target changes continue from the current value", "Required / 0"], ["locale / format", "Intl.NumberFormat locale and options", "en / locale defaults"], ["timing / onMotionComplete", "Shared timing / completion for current run", "240 / 0 / easeOut"], ["accessibility", "Final formatted value exposed once; per-frame visuals are decorative", "Native span/ref"]] },
];
