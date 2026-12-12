import { useRef, useState } from 'react';
import { Animated, Button, CountUp, Motion, MotionText, Presence, Reveal, Stagger } from '@k2x/evoker';
import { fade, slide, Sequence } from '@k2x/evoker-core';

export function MotionDemo() {
  const [shifted, setShifted] = useState(false);
  const [completed, setCompleted] = useState(0);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setShifted(value => !value)}>Change target</Button><span>Interrupt it mid-flight.</span></div><div className="motion-stage"><Motion initial={{ opacity: 0, translateY: 16 }} animate={{ translateX: shifted ? 24 : 0, rotate: shifted ? -4 : 0 }} duration={600} onMotionComplete={() => setCompleted(value => value + 1)}><div className="motion-signal">SIGNAL / READY</div></Motion></div><output>Completed: {completed}</output></div>;
}

export function PresenceDemo() {
  const [show, setShow] = useState(true);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div className="doc-stack"><Button ref={trigger} onClick={() => setShow(value => !value)}>{show ? 'Hide details' : 'Show details'}</Button><Presence show={show} initial={{ opacity: 0, translateY: 12 }} exit={{ opacity: 0, translateY: -12 }} duration={400} returnFocusRef={trigger}><div className="motion-signal"><p>Keep your place while the details leave.</p><Button variant="outline" onClick={() => setShow(false)}>Close from inside</Button></div></Presence></div>;
}

export function StaggerDemo() {
  const [replay, setReplay] = useState(0);
  const [items, setItems] = useState(['Inspect', 'Compose', 'Launch']);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setReplay(value => value + 1)}>Replay sequence</Button><Button variant="outline" onClick={() => setItems(value => [...value].reverse())}>Reorder items</Button></div><Stagger key={replay} interval={100} duration={400} className="doc-stack">{items.map((item, index) => <Stagger.Item key={item} index={index}><div className="motion-signal">{item}</div></Stagger.Item>)}</Stagger></div>;
}

export function RevealDemo() {
  return <div className="motion-reveal-scroll" tabIndex={0} role="region" aria-label="Scroll reveal example"><p>Scroll down to reveal the next panel.</p><div style={{ height: 220 }} aria-hidden="true" /><Reveal once={false} duration={450}><div className="motion-signal"><p>You found the next move.</p><a href="https://github.com/K2X-Lab/evoker">Explore the source</a></div></Reveal><div style={{ height: 80 }} aria-hidden="true" /></div>;
}

export function MotionTextDemo() {
  const [replay, setReplay] = useState(0);
  const [text, setText] = useState('MAKE YOUR NEXT MOVE.');
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setReplay(value => value + 1)}>Replay text</Button><Button variant="outline" onClick={() => setText(value => value === 'MAKE YOUR NEXT MOVE.' ? 'BUILD SOMETHING WITH CHARACTER.' : 'MAKE YOUR NEXT MOVE.')}>Change text</Button></div><MotionText mask key={replay} text={text} duration={400} interval={100} className="motion-headline" /></div>;
}

export function CountUpDemo() {
  const [value, setValue] = useState(1200);
  return <div className="doc-stack"><div className="doc-row"><Button onClick={() => setValue(value => value + 250)}>Add 250</Button><Button variant="outline" onClick={() => setValue(0)}>Reset total</Button></div><div className="motion-total"><span>Total signals</span><CountUp value={value} duration={650} format={{ maximumFractionDigits: 0 }} /></div></div>;
}

export function TimelineDemo() {
  const [replay, setReplay] = useState(0);
  const [timeline] = useState(() => new Sequence().parallel([
    fade({ duration: 600 }), slide({ direction: 'up', duration: 600 }),
  ]).build());
  return <div className="doc-stack"><Button onClick={() => setReplay(value => value + 1)}>Replay timeline</Button><div className="motion-stage"><Animated key={replay} motion={timeline}><div className="motion-signal">INDEPENDENT TRACKS / ONE TIMELINE</div></Animated></div></div>;
}
