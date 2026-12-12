import { StrictMode, createRef } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { DateBadge, SelectionIndicator, Transition, CountUp, EvokerProvider, Motion, MotionText, Presence, Reveal, Stagger } from '@k2x/evoker';

export async function runMotionChecks() {
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  const check = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
  const originalRAF = window.requestAnimationFrame, originalCancel = window.cancelAnimationFrame;
  const nowDescriptor = Object.getOwnPropertyDescriptor(performance, 'now');
  const originalObserver = window.IntersectionObserver;
  let time = 0, id = 0;
  const frames = new Map<number, FrameRequestCallback>();
  window.requestAnimationFrame = callback => { frames.set(++id, callback); return id; };
  window.cancelAnimationFrame = frame => { frames.delete(frame); };
  Object.defineProperty(performance, 'now', { configurable: true, value: () => time });
  const settle = async () => { await Promise.resolve(); flushSync(() => {}); await new Promise(resolve => setTimeout(resolve, 0)); };
  const advance = async (delta: number) => { time += delta; const pending = [...frames.values()]; frames.clear(); flushSync(() => pending.forEach(callback => callback(time))); await settle(); };
  const render = (children: ReactNode, reduced = false) => flushSync(() => root.render(<StrictMode><EvokerProvider reducedMotion={reduced}>{children}</EvokerProvider></StrictMode>));
  try {
    const ref = createRef<HTMLDivElement>(); let completed = 0;
    const scene = (target: number) => <Motion key="pose" ref={ref} initial={{ opacity: 0, translateX: 0 }} animate={{ opacity: 1, translateX: target }} easing="linear" duration={100} onMotionComplete={() => completed++}>Pose</Motion>;
    render(scene(100));
    check(ref.current === host.querySelector('.evoker-motion') && ref.current?.style.opacity === '0', 'Motion must forward its ref and apply initial pose before paint');
    await advance(40);
    check(ref.current?.style.transform.includes('translate(40px'), 'Motion must interpolate deterministic frames');
    render(scene(100)); await advance(10);
    check(ref.current?.style.transform.includes('translate(50px'), 'Equivalent inline targets and callbacks must not restart playback');
    render(scene(200));
    check(ref.current?.style.transform.includes('translate(50px'), 'Retargeting must start at the displayed pose');
    await advance(50); check(ref.current?.style.transform.includes('translate(125px'), 'Retarget must interpolate from the interrupted pose');
    await advance(50);
    check(completed === 1 && frames.size === 0 && ref.current?.style.clipPath === 'none', 'Only the current run completes, with no queued frame or neutral clipping');

    render(<Motion key="skip" initial={false} animate={{ translateX: 75 }} delay={500} duration={500}>Immediate</Motion>);
    check(host.firstElementChild?.getAttribute('style')?.includes('75px'), 'initial=false skips initial duration and delay');
    const reducedScene = <Motion key="reduced" initial={{ opacity: 0 }} animate={{ opacity: 1 }} duration={1000} delay={1000} onMotionComplete={() => completed++}>Reduced</Motion>;
    render(reducedScene); await advance(50); render(reducedScene, true); await settle();
    check((host.firstElementChild as HTMLElement).style.opacity === '1' && frames.size === 0 && completed === 2, 'Enabling reduced motion settles delayed playback immediately and completes once');

    const trigger = document.createElement('button'); trigger.textContent = 'Return focus'; document.body.append(trigger);
    try {
      const returnRef = { current: trigger }; let exited = 0;
      const presence = (show: boolean) => <Presence key="presence" show={show} initial={false} duration={100} returnFocusRef={returnRef} onExitComplete={() => exited++}><button>Inside</button></Presence>;
      render(presence(true)); await settle();
      host.querySelector('button')!.focus(); render(presence(false));
      check(document.activeElement === trigger && host.querySelector('[inert][aria-hidden="true"]'), 'Presence must move focus out and disable exit content immediately');
      await advance(40); render(presence(true)); await advance(100);
      check(exited === 0 && !!host.querySelector('button'), 'Reopening must cancel obsolete unmounts and exit callbacks');
      render(presence(false)); await advance(100);
      check(exited === 1 && !host.firstElementChild, 'Presence unmounts only after the current exit');
      render(presence(false)); check(!host.firstElementChild, 'Initially absent presence stays absent');
      render(<Presence key="same-pose" show initial={false} enter={{}} exit={{}} duration={100} onExitComplete={() => exited++}>Same pose</Presence>); await settle();
      render(<Presence key="same-pose" show={false} initial={false} enter={{}} exit={{}} duration={100} onExitComplete={() => exited++}>Same pose</Presence>); await advance(100);
      check(exited === 2 && !host.firstElementChild, 'Presence must exit even when enter and exit poses match');
    } finally { trigger.remove(); }

    const group = (items: string[]) => <Stagger key="stagger" interval={50} duration={100} easing="linear">{items.map((item, index) => <Stagger.Item key={item} index={index} data-item={item}>{item}</Stagger.Item>)}</Stagger>;
    render(group(['a', 'b'])); await advance(50);
    const a = host.querySelector<HTMLElement>('[data-item="a"]')!, b = host.querySelector<HTMLElement>('[data-item="b"]')!;
    check(a.style.opacity === '0.5' && b.style.opacity === '0', 'Stagger must honor indexed delays');
    render(group(['b', 'a'])); await advance(50);
    check(host.querySelector('[data-item="a"]') === a && a.style.opacity === '1' && b.style.opacity === '0.5', 'Reordering keyed stagger items preserves identity and progress');
    await advance(50);

    render(<MotionText text={'Keep  every\nword.'} duration={100} interval={25} />); await advance(200);
    check(host.querySelector('.evoker-motion-sr-only')?.textContent === 'Keep  every\nword.', 'MotionText exposes exact complete text once');
    check(host.querySelector('[aria-hidden="true"]')?.textContent === 'Keep  every\nword.' && !host.querySelector('span div'), 'Word markup must preserve whitespace and valid inline HTML');
    render(<MotionText mask text="Hold position" duration={100} interval={50} easing="linear" />);
    await advance(50);
    const words = host.querySelectorAll<HTMLElement>('.evoker-motion-word');
    check(words[0].style.clipPath.includes('50%') && words[1].style.clipPath.includes('100%'), 'Word masks stagger independently');
    await advance(100);
    check(words[1].style.clipPath === 'none', 'Completed word masks clear clipping');

    const timing = { enter: 100, exit: 100, overlap: 50, easing: 'linear' } as const;
    const badge = (period: string) => <DateBadge date="2026-12-13" period={period} periodMotion={timing} />;
    render(badge('Morning'));
    render(badge('Evening'));
    await advance(75);
    const incoming = host.querySelector<HTMLElement>('.evoker-swap-in')!;
    const outgoing = host.querySelector<HTMLElement>('.evoker-swap-out')!;
    check(incoming.style.opacity === '0.25' && outgoing.style.opacity === '0.25', 'Overlapping layers honor independent timing');
    check(outgoing.textContent === 'Morning' && host.querySelector('time')?.getAttribute('aria-label')?.includes('Evening'), 'Only current period is announced');
    render(badge('Night')); render(badge('Morning')); await advance(180);
    check(!outgoing.textContent && incoming.textContent === 'Morning' && incoming.style.opacity === '1', 'Rapid period reversals settle and clear outgoing labels');
    render(badge('Night'), true); await settle();
    check(!outgoing.textContent && incoming.textContent === 'Night' && frames.size === 0, 'Reduced period changes settle immediately');
    const cursor = (y: number) => <><button>Focus</button><SelectionIndicator y={y} swap={timing} /></>;
    render(cursor(0));
    const focus = host.querySelector('button')!;
    focus.focus();
    render(cursor(48)); await advance(70); render(cursor(96));
    check(host.querySelector<HTMLElement>('.evoker-swap-out')?.style.top === '48px' && host.querySelector<HTMLElement>('.evoker-swap-in')?.style.top === '96px', 'Selection maintains two independent positions');
    check(document.activeElement === focus, 'Selection never takes focus');
    render(null); await advance(200);
    check(frames.size === 0, 'Unmount releases both players');

    let exits = 0;
    const shutter = (show: boolean) => <Transition effect="shutter" show={show} duration={200} easing="linear" onExited={() => exits++}>Screen</Transition>;
    render(shutter(true)); await advance(70);
    check((host.firstElementChild as HTMLElement).style.clipPath.includes('46%'), 'Shutter opens a narrow slit before expanding');
    render(shutter(false)); await advance(40); render(shutter(true)); await advance(250);
    check(exits === 0 && (host.firstElementChild as HTMLElement).style.clipPath === 'none', 'Shutter reversal cancels stale exit');
    render(shutter(false), true); await settle();
    check(exits === 1 && !host.textContent, 'Reduced shutter completes exit once');

    render(<CountUp key="count" value={100} duration={100} easing="linear" format={{ maximumFractionDigits: 0 }} />);
    await advance(40);
    check(host.querySelector('[aria-hidden="true"]')?.textContent === '40', 'CountUp must render intermediate numeric values');
    render(<CountUp key="count" value={200} duration={100} easing="linear" format={{ maximumFractionDigits: 0 }} />); await advance(50);
    check(host.querySelector('[aria-hidden="true"]')?.textContent === '120' && host.querySelector('.evoker-motion-sr-only')?.textContent === '200', 'CountUp retargets its numeric value while exposing only the final target');
    await advance(50);
    render(<CountUp key="localized" value={1234.5} locale="de-DE" format={{ minimumFractionDigits: 1 }} />, true); await settle();
    check(host.querySelector('[aria-hidden="true"]')?.textContent === '1.234,5', 'CountUp must use supplied locale and formatting');

    let observe: IntersectionObserverCallback | undefined, observed: Element | undefined; let disconnected = 0;
    class Observer {
      constructor(callback: IntersectionObserverCallback) { observe = callback; }
      observe(node: Element) { observed = node; }
      disconnect() { disconnected++; }
      unobserve() {}
      takeRecords() { return []; }
      root = null; rootMargin = '0px'; thresholds = [.15];
    }
    window.IntersectionObserver = Observer as unknown as typeof IntersectionObserver;
    render(<Reveal key="reveal" once={false} duration={100}><button>Reveal action</button></Reveal>);
    await settle();
    check((host.firstElementChild as HTMLElement).style.opacity === '0', 'Reveal hides only after client observer setup');
    const notify = (inside: boolean) => flushSync(() => observe?.([{ target: observed!, isIntersecting: inside, intersectionRatio: inside ? 1 : 0 } as IntersectionObserverEntry], {} as IntersectionObserver));
    notify(true); await advance(100); check((host.firstElementChild as HTMLElement).style.opacity === '1', 'Reveal enters on intersection');
    notify(false); await advance(100); check((host.firstElementChild as HTMLElement).style.opacity === '0', 'Repeatable reveal exits after leaving');
    flushSync(() => host.querySelector('button')!.focus()); await settle();
    check((host.firstElementChild as HTMLElement).style.opacity === '1', 'Keyboard focus reveals content immediately');
    render(<div />); check(disconnected > 0, 'Reveal must disconnect its observer');
    window.IntersectionObserver = undefined as unknown as typeof IntersectionObserver;
    render(<Reveal key="fallback">Fallback</Reveal>); await settle();
    check((host.firstElementChild as HTMLElement).style.opacity === '1', 'Missing observer support leaves content visible');
    let refCleanups = 0;
    render(<Motion key="cleanup-ref" animate={{}} ref={node => { if (node) return () => { refCleanups++; }; }} />);
    render(<div />); check(refCleanups === 1, 'Merged callback refs must preserve cleanup functions');
    render(<Motion key="unmount" initial={{ opacity: 0 }} animate={{ opacity: 1 }} duration={1000} onMotionComplete={() => completed++} />);
    render(<div />); await advance(2000);
    check(completed === 2 && frames.size === 0, 'Unmount cancels pending frames and callbacks');
    return 'Motion passed: deterministic retarget/delays, Strict Mode completion, reduced motion, presence focus/reversal, keyed stagger, inline text, numeric formatting, observer lifecycle and cleanup.';
  } finally {
    flushSync(() => root.unmount()); host.remove();
    window.requestAnimationFrame = originalRAF; window.cancelAnimationFrame = originalCancel;
    window.IntersectionObserver = originalObserver;
    if (nowDescriptor) Object.defineProperty(performance, 'now', nowDescriptor); else delete (performance as unknown as { now?: unknown }).now;
  }
}
