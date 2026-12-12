'use client';
import { afterComponentMotion, componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { createContext, forwardRef, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ForwardedRef, HTMLAttributes, MutableRefObject, ReactNode, RefObject } from 'react';
import { Timeline, track } from '@k2x/evoker-core';
import type { EasingFn, EasingName } from '@k2x/evoker-core';
import { useMotion, useReducedMotion } from './motion.js';
import { cx } from './style-utils.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const defaults = { opacity: 1, translateX: 0, translateY: 0, rotate: 0, scaleX: 1, scaleY: 1, clipTop: 0, clipRight: 0, clipBottom: 0, clipLeft: 0 };
export type MotionPose = Partial<typeof defaults>;
export interface MotionTiming { duration?: number; delay?: number; easing?: EasingName | EasingFn }
function nonnegative(value: number, name: string) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be finite and non-negative`);
}
function normalized(pose: MotionPose): typeof defaults {
  for (const [key, value] of Object.entries(pose)) {
    if (!(key in defaults) || typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Invalid motion property: ${key}`);
  }
  return { ...defaults, ...pose };
}
function poseStyle(pose: MotionPose): CSSProperties {
  const p = normalized(pose);
  return { opacity: Math.max(0, Math.min(1, p.opacity)), transform: `translate(${p.translateX}px, ${p.translateY}px) rotate(${p.rotate}deg) scale(${p.scaleX}, ${p.scaleY})`, clipPath: [p.clipTop, p.clipRight, p.clipBottom, p.clipLeft].every(n => n === 0) ? 'none' : `inset(${[p.clipTop, p.clipRight, p.clipBottom, p.clipLeft].map(n => `${Math.max(0, Math.min(1, n)) * 100}%`).join(' ')})` };
}
function poseTimeline(from: MotionPose, to: MotionPose, duration: number, delay: number, easing: EasingName | EasingFn): Timeline {
  return new Timeline({ duration: duration + delay, tracks: Object.entries(normalized(to)).map(([property, value]) => track(property, [{ time: 0, value: from[property as keyof MotionPose] ?? defaults[property as keyof MotionPose] }, { time: delay, value: from[property as keyof MotionPose] ?? defaults[property as keyof MotionPose] }, { time: duration + delay, value, easing }])) });
}
/** Preserve callback-ref cleanup for React 19 while remaining compatible with React 18. */
function useForwardedNode<T>(own: MutableRefObject<T | null>, forwarded: ForwardedRef<T>) {
  const cleanup = useRef<(() => void) | undefined>(undefined);
  return useCallback((node: T | null) => {
    own.current = node;
    if (node === null && cleanup.current) { const dispose = cleanup.current; cleanup.current = undefined; dispose(); }
    else if (typeof forwarded === 'function') {
      const result: unknown = forwarded(node);
      cleanup.current = typeof result === 'function' ? result as () => void : undefined;
    } else if (forwarded) forwarded.current = node;
  }, [own, forwarded]);
}

export interface MotionProps extends HTMLAttributes<HTMLDivElement>, MotionTiming , MotionComponentProps<'motion'> {
  initial?: MotionPose | false;
  animate: MotionPose;
  onMotionComplete?: () => void;
}
function usePoseMotion<T extends HTMLElement>(initial: MotionPose | false | undefined, animate: MotionPose, duration: number, delay: number, easing: EasingName | EasingFn, onMotionComplete?: () => void, activationKey?: boolean) {
  nonnegative(duration, 'Duration'); nonnegative(delay, 'Delay');
  const target = normalized(animate);
  const targetKey = JSON.stringify(target);
  if (initial !== false && initial) normalized(initial);
  const initialPose = useRef(initial);
  const { ref, player, play, getCurrentPose } = useMotion<T>();
  const callback = useRef(onMotionComplete);
  callback.current = onMotionComplete;
  const started = useRef(false);
  const generation = useRef(0);
  useClientLayoutEffect(() => {
    const run = ++generation.current;
    const first = !started.current;
    const from = first ? initialPose.current === false ? target : normalized(initialPose.current ?? {}) : getCurrentPose();
    started.current = true;
    play(poseTimeline(from, target, first && initialPose.current === false ? 0 : duration, first && initialPose.current === false ? 0 : delay, easing), { onFinished: () => queueMicrotask(() => { if (generation.current === run) callback.current?.(); }) });
    return () => { generation.current++; player.stop(); };
    // Numeric targets, not inline object/callback identity, determine playback.
  }, [targetKey, duration, delay, easing, play, player, getCurrentPose, activationKey]);
  return ref;
}
const MotionElement = /* @__PURE__ */ motionForwardRef<HTMLDivElement, MotionProps & { activationKey?: boolean }, 'motion.element'>(function MotionElement({ initial, animate, duration = 240, delay = 0, easing = 'easeOut', onMotionComplete, activationKey, style, className, ...props }, forwardedRef) {
  const ref = usePoseMotion<HTMLDivElement>(initial, animate, duration, delay, easing, onMotionComplete, activationKey);
  const attach = useForwardedNode(ref, forwardedRef);
  return <div {...props} ref={attach} className={cx('evoker-motion', className)} style={{ ...style, ...poseStyle(animate) }} />;
}, 'motion.element');
export const Motion = /* @__PURE__ */ motionForwardRef<HTMLDivElement, MotionProps, 'motion'>(function Motion(props, ref) { return <MotionElement {...props} ref={ref} />; }, 'motion');
const MotionWord = /* @__PURE__ */ componentMotion(function MotionWord({ children, duration, delay, easing, mask }: { mask: boolean } & Required<MotionTiming> & { children: ReactNode }) {
  const ref = usePoseMotion<HTMLSpanElement>(mask ? { clipRight: 1 } : { opacity: 0, translateY: 10 }, {}, duration, delay, easing);
  return <span ref={ref} className="evoker-motion-word" style={poseStyle({})}>{children}</span>;
}, 'motion-text.word');

export interface PresenceProps extends Omit<MotionProps, 'animate' | 'initial' | 'onMotionComplete'> , MotionComponentProps<'presence'> {
  show: boolean;
  initial?: MotionPose | false;
  enter?: MotionPose;
  exit?: MotionPose;
  onExitComplete?: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}
export const Presence = /* @__PURE__ */ motionForwardRef<HTMLDivElement, PresenceProps, 'presence'>(function Presence({ show, initial = { opacity: 0 }, enter = {}, exit = { opacity: 0 }, onExitComplete, returnFocusRef, children, ...props }, ref) {
  const [present, setPresent] = useState(show);
  const element = useRef<HTMLDivElement | null>(null);
  const latestShow = useRef(show); latestShow.current = show;
  const exitGeneration = useRef(0);
  useClientLayoutEffect(() => { exitGeneration.current++; return () => { exitGeneration.current++; }; }, [show]);
  const exitCallback = useRef(onExitComplete); exitCallback.current = onExitComplete;
  const attach = useForwardedNode(element, ref);
  useClientLayoutEffect(() => {
    if (show) { setPresent(true); return; }
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && element.current?.contains(focused)) {
      const target = returnFocusRef?.current;
      if (target?.isConnected && !element.current.contains(target)) target.focus();
      if (element.current.contains(document.activeElement)) focused.blur();
    }
  }, [show, returnFocusRef]);
  if (!show && !present) return null;
  return <MotionElement {...props} activationKey={show} ref={attach} initial={initial} data-ending-style={!show ? '' : undefined} animate={show ? enter : exit} {...(!show ? { inert: '' } : {})} aria-hidden={!show || undefined} onMotionComplete={() => {
    if (!latestShow.current) { const run = exitGeneration.current; afterComponentMotion(element.current, () => { if (run === exitGeneration.current && !latestShow.current) { setPresent(false); exitCallback.current?.(); } }); }
  }}>{children}</MotionElement>;
}, 'presence');

export interface StaggerProps extends HTMLAttributes<HTMLDivElement>, MotionTiming , MotionComponentProps<'stagger'> { interval?: number; from?: MotionPose }
const StaggerContext = createContext<MotionTiming & { interval: number; from: MotionPose }>({ interval: 40, from: { opacity: 0, translateY: 12 } });
const StaggerRoot = /* @__PURE__ */ motionForwardRef<HTMLDivElement, StaggerProps, 'stagger'>(function Stagger({ interval = 40, from = { opacity: 0, translateY: 12 }, duration = 240, delay = 0, easing = 'easeOut', className, children, ...props }, ref) {
  nonnegative(interval, 'Interval'); nonnegative(duration, 'Duration'); nonnegative(delay, 'Delay'); normalized(from);
  return <StaggerContext.Provider value={{ interval, from, duration, delay, easing }}><div {...props} ref={ref} className={cx('evoker-stagger', className)}>{children}</div></StaggerContext.Provider>;
}, 'stagger');
export interface StaggerItemProps extends HTMLAttributes<HTMLDivElement> , MotionComponentProps<'stagger.item'> { index: number }
const StaggerItem = /* @__PURE__ */ motionForwardRef<HTMLDivElement, StaggerItemProps, 'stagger.item'>(function StaggerItem({ index, ...props }, ref) {
  if (!Number.isSafeInteger(index) || index < 0) throw new Error('Stagger index must be a non-negative safe integer');
  const context = useContext(StaggerContext);
  const entrance = useRef({ ...context, delay: (context.delay ?? 0) + context.interval * index });
  return <Motion {...props} ref={ref} initial={entrance.current.from} animate={{}} duration={entrance.current.duration} delay={entrance.current.delay} easing={entrance.current.easing} />;
}, 'stagger.item');
export const Stagger = Object.assign(StaggerRoot, { Item: StaggerItem });

export interface RevealProps extends Omit<MotionProps, 'animate' | 'initial'> , MotionComponentProps<'reveal'> { from?: MotionPose; once?: boolean; threshold?: number }
export const Reveal = /* @__PURE__ */ motionForwardRef<HTMLDivElement, RevealProps, 'reveal'>(function Reveal({ from = { opacity: 0, translateY: 16 }, once = true, threshold = .15, onFocusCapture, ...props }, forwardedRef) {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) throw new Error('Reveal threshold must be between zero and one');
  normalized(from);
  const element = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'initial' | 'hidden' | 'visible'>('visible');
  const revealed = useRef(false);
  const focused = useRef(false);
  const reduced = useReducedMotion();
  const attach = useForwardedNode(element, forwardedRef);
  useClientLayoutEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined' || (once && revealed.current)) { setPhase('visible'); return; }
    const node = element.current;
    if (!node) return;
    let active = true;
    setPhase('initial');
    const observer = new IntersectionObserver(entries => {
      if (!active) return;
      const entry = entries.find(item => item.target === node);
      if (!entry) return;
      const inside = entry.isIntersecting && entry.intersectionRatio >= threshold;
      if (inside) { revealed.current = true; if (once) observer.disconnect(); }
      setPhase(inside || focused.current || (once && revealed.current) ? 'visible' : 'hidden');
    }, { threshold });
    observer.observe(node);
    return () => { active = false; observer.disconnect(); };
  }, [once, threshold, reduced]);
  return <Motion {...props} ref={attach} initial={false} animate={phase === 'visible' ? {} : from} duration={phase === 'initial' || focused.current ? 0 : props.duration} delay={focused.current ? 0 : props.delay} onFocusCapture={event => { focused.current = true; revealed.current = true; setPhase('visible'); onFocusCapture?.(event); }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focused.current = false; props.onBlurCapture?.(event); }} />;
}, 'reveal');

export interface MotionTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, MotionTiming , MotionComponentProps<'motion-text'> { text: string; interval?: number; mask?: boolean }
export const MotionText = /* @__PURE__ */ motionForwardRef<HTMLSpanElement, MotionTextProps, 'motion-text'>(function MotionText({ text, mask = false, interval = 40, duration = 240, delay = 0, easing = 'easeOut', className, ...props }, ref) {
  nonnegative(interval, 'Interval'); nonnegative(duration, 'Duration'); nonnegative(delay, 'Delay');
  let index = 0;
  return <span {...props} ref={ref} className={cx('evoker-motion-text', className)}><span className="evoker-motion-sr-only">{text}</span><span aria-hidden="true" key={JSON.stringify([mask, text])}>{text.split(/(\s+)/).map((word, part) => /^\s*$/.test(word) ? word : <MotionWord mask={mask} key={part} duration={duration} delay={delay + index++ * interval} easing={easing}>{word}</MotionWord>)}</span></span>;
}, 'motion-text');

export interface CountUpProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, MotionTiming , MotionComponentProps<'count-up'> { value: number; from?: number; locale?: string; format?: Intl.NumberFormatOptions; onMotionComplete?: () => void }
export const CountUp = /* @__PURE__ */ motionForwardRef<HTMLSpanElement, CountUpProps, 'count-up'>(function CountUp({ value, from = 0, duration = 240, delay = 0, easing = 'easeOut', locale = 'en', format, onMotionComplete, className, ...props }, forwardedRef) {
  if (!Number.isFinite(value) || !Number.isFinite(from)) throw new Error('CountUp values must be finite');
  nonnegative(duration, 'Duration'); nonnegative(delay, 'Delay');
  const formatter = new Intl.NumberFormat(locale, format);
  const formatKey = JSON.stringify(formatter.resolvedOptions());
  const formatterRef = useRef(formatter); formatterRef.current = formatter;
  const callback = useRef(onMotionComplete); callback.current = onMotionComplete;
  const current = useRef(from);
  const { ref, player, play } = useMotion<HTMLSpanElement>();
  const generation = useRef(0);
  useClientLayoutEffect(() => {
    if (ref.current) ref.current.textContent = formatterRef.current.format(current.current);
  }, [formatKey, ref]);
  useClientLayoutEffect(() => {
    const run = ++generation.current;
    const update = player.on('update', ({ props: pose }) => {
      if (typeof pose.value !== 'number') return;
      current.current = pose.value;
      if (ref.current) ref.current.textContent = formatterRef.current.format(pose.value);
    });
    play(new Timeline({ duration: duration + delay, tracks: [track('value', [{ time: 0, value: current.current }, { time: delay, value: current.current }, { time: duration + delay, value, easing }])] }), { onFinished: () => queueMicrotask(() => { if (generation.current === run) callback.current?.(); }) });
    return () => { generation.current++; update(); player.stop(); };
  }, [value, duration, delay, easing, player, play, ref]);
  return <span {...props} ref={forwardedRef} className={cx('evoker-count-up', className)}><span className="evoker-motion-sr-only">{formatter.format(value)}</span><span ref={ref} aria-hidden="true">{formatter.format(value)}</span></span>;
}, 'count-up');
