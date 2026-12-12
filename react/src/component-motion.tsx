'use client';
import React, { Children, cloneElement, createContext, forwardRef, isValidElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ForwardRefRenderFunction, ReactElement, ReactNode, Ref } from 'react';
import { Timeline, track, resolveEasing } from '@k2x/evoker-core';
import type { EasingFn, EasingName } from '@k2x/evoker-core';
import { useReducedMotion } from './motion-preference.js';
import type { MotionPose } from './MotionComponents.js';
import type { MotionComponentId, MotionSlotName } from './motion-coverage.js';

export type ComponentMotionState = 'checked' | 'selected' | 'open' | 'unread' | 'active' | 'complete' | 'invalid' | 'loading' | 'disabled';
export interface MotionTransition { from?: MotionPose; to: MotionPose; duration?: number; delay?: number; easing?: EasingName | EasingFn }
export interface MotionConfig {
  animate?: MotionPose;
  enter?: MotionTransition;
  exit?: MotionTransition;
  hover?: MotionTransition;
  focus?: MotionTransition;
  press?: MotionTransition;
  states?: Partial<Record<ComponentMotionState, MotionTransition>>;
  duration?: number;
  delay?: number;
  easing?: EasingName | EasingFn;
  onComplete?: (event: { phase: string; slot: string }) => void;
}
export interface MotionSlotOptions { motionConfig?: MotionConfig | false; className?: string; style?: CSSProperties }
export interface MotionComponentProps<Id extends MotionComponentId = MotionComponentId> {
  motionConfig?: MotionConfig | false;
  slotProps?: Partial<Record<MotionSlotName<Id>, MotionSlotOptions>>;
}
export interface ComponentMotionProfile {
  defaults?: MotionConfig | false;
  components?: { [Id in MotionComponentId]?: MotionComponentProps<Id> };
}
export const motionPresets = {
  fade: { enter: { from: { opacity: 0 }, to: { opacity: 1 } } },
  lift: { enter: { from: { opacity: 0, translateY: 12 }, to: { opacity: 1, translateY: 0 } }, hover: { to: { translateY: -2 } }, press: { to: { scaleX: .98, scaleY: .98 } } },
  slide: { enter: { from: { opacity: 0, translateX: -24 }, to: { opacity: 1, translateX: 0 } } },
  scale: { enter: { from: { opacity: 0, scaleX: .94, scaleY: .94 }, to: { opacity: 1, scaleX: 1, scaleY: 1 } } },
  wipe: { enter: { from: { clipRight: 1 }, to: { clipRight: 0 } } },
} satisfies Record<string, MotionConfig>;
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const MotionPreference = createContext(false);
const Profile = createContext<ComponentMotionProfile | false | undefined>(undefined);
type ScopeValue = { id: string; config?: MotionConfig | false; slots: Record<string, MotionSlotOptions | undefined>; parent?: ScopeValue; explicit: Record<string, unknown> };
const Scope = createContext<ScopeValue | undefined>(undefined);
const marker = Symbol('evoker-motion-component');
export function ComponentMotionProvider({ value, children }: { value?: ComponentMotionProfile | false; children: ReactNode }) {
  const inherited = useContext(Profile);
  const resolved = inherited === false || value === false ? false : value ? { defaults: merge(inherited?.defaults, value.defaults), components: { ...inherited?.components, ...value.components } } : inherited;
  return <Profile.Provider value={resolved}>{children}</Profile.Provider>;
}
function merge(a?: MotionConfig | false, b?: MotionConfig | false): MotionConfig | false | undefined {
  if (a === false || b === false) return false;
  if (!a && !b) return undefined;
  return { ...a, ...b, states: { ...a?.states, ...b?.states } };
}
export function useComponentMotionPolicy() { return useContext(Scope); }
const neutral: Required<MotionPose> = { opacity: 1, translateX: 0, translateY: 0, rotate: 0, scaleX: 1, scaleY: 1, clipTop: 0, clipRight: 0, clipBottom: 0, clipLeft: 0 };
function validPose(pose: MotionPose | undefined) {
  if (pose === undefined) return;
  if (!pose || typeof pose !== 'object' || Array.isArray(pose)) throw new Error('Motion poses must be objects');
  for (const [key, value] of Object.entries(pose)) if (!Object.prototype.hasOwnProperty.call(neutral, key) || typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Invalid motion property: ${key}`);
}
export function validateMotionConfig(value: unknown): asserts value is MotionConfig | false {
  if (value === false) return;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Motion configuration must be an object or false');
  const config = value as MotionConfig;
  const keys = ['animate', 'enter', 'exit', 'hover', 'focus', 'press', 'states', 'duration', 'delay', 'easing', 'onComplete'];
  for (const key of Object.keys(config)) if (!keys.includes(key)) throw new Error(`Unknown motion option: ${key}`);
  for (const time of [config.duration, config.delay]) if (time !== undefined && (!Number.isFinite(time) || time < 0)) throw new Error('Motion timing must be finite and non-negative');
  if (config.easing !== undefined) resolveEasing(config.easing);
  validPose(config.animate);
  if (config.onComplete !== undefined && typeof config.onComplete !== 'function') throw new Error('Motion onComplete must be a function');
  if (config.states !== undefined && (!config.states || typeof config.states !== 'object' || Array.isArray(config.states))) throw new Error('Motion states must be an object');
  if (config.states) for (const state of Object.keys(config.states)) if (!['checked','selected','open','unread','active','complete','invalid','loading','disabled'].includes(state)) throw new Error(`Unknown motion state: ${state}`);
  for (const transition of [config.enter, config.exit, config.hover, config.focus, config.press, ...Object.values(config.states ?? {})]) {
    if (transition === undefined) continue;
    if (!transition || typeof transition !== 'object' || !transition.to) throw new Error('Motion transitions require a to pose');
    for (const key of Object.keys(transition)) if (!['from','to','duration','delay','easing'].includes(key)) throw new Error(`Unknown transition option: ${key}`);
    validPose(transition.from); validPose(transition.to);
    for (const time of [transition.duration, transition.delay]) if (time !== undefined && (!Number.isFinite(time) || time < 0)) throw new Error('Motion timing must be finite and non-negative');
    if (transition.easing !== undefined) resolveEasing(transition.easing);
  }
}
function originalRef(element: ReactElement): Ref<HTMLElement> | undefined {
  const props = Object.getOwnPropertyDescriptor(element.props, 'ref');
  if (props && 'value' in props) return props.value;
  const legacy = Object.getOwnPropertyDescriptor(element, 'ref');
  return legacy && 'value' in legacy ? legacy.value : undefined;
}
function refValue(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null): unknown {
  if (typeof ref === 'function') return ref(node);
  if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
}
function enabledAttribute(node: HTMLElement, name: string) { const value = node.getAttribute(name); return value !== null && value !== 'false'; }
function semanticElements(node: HTMLElement) {
  const elements: HTMLElement[] = [];
  for (let element: HTMLElement | null = node; element; element = element.parentElement) {
    elements.push(element);
    if (element.dataset.motionSlot === 'root') break;
  }
  return elements;
}
function stateOf(node: HTMLElement): Record<ComponentMotionState, boolean> {
  const elements = semanticElements(node);
  const flag = (name: string, aria = name) => elements.some(element => enabledAttribute(element, `data-${name}`) || element.getAttribute(`aria-${aria}`) === 'true');
  return { disabled: !!node.closest(':disabled,[aria-disabled="true"],[data-disabled=""]') || flag('disabled'), checked: flag('checked') || (node instanceof HTMLInputElement && node.checked), selected: flag('selected') || elements.some(element => element.getAttribute('aria-pressed') === 'true'), open: flag('open', 'expanded') || flag('panel-open', 'expanded'), invalid: flag('invalid'), loading: flag('loading', 'busy'), unread: flag('unread'), active: flag('active'), complete: flag('complete') || flag('completed') };
}
const easingIds = new WeakMap<Function, number>();
let nextEasingId = 0;
function signature(config: MotionConfig | false | undefined): string { return JSON.stringify(config, (key, value) => { if (key === 'onComplete') return undefined; if (typeof value !== 'function') return value; if (!easingIds.has(value)) easingIds.set(value, ++nextEasingId); return `function:${easingIds.get(value)}`; }); }
function hasVisual(config: MotionConfig | false | undefined): config is MotionConfig { return !!config && !!(config.animate || config.enter || config.exit || config.hover || config.focus || config.press || Object.keys(config.states ?? {}).length); }

function useNativeMotion(node: React.MutableRefObject<HTMLElement | null>, config: MotionConfig | false | undefined, slot: string, attached: HTMLElement | null) {
  const reduced = useContext(MotionPreference);
  const latest = useRef(config); latest.current = config;
  const runtime = useRef<{ animations: Animation[]; timeline?: Timeline; pose: MotionPose; properties: Set<keyof MotionPose>; run: number; entered?: boolean }>({ animations: [], pose: {}, properties: new Set(), run: 0 });
  const key = signature(config);
  const easing = config && config.easing;
  useClientLayoutEffect(() => {
    const element = attached;
    if (!element || !hasVisual(config)) { runtime.current.pose = {}; runtime.current.timeline = undefined; runtime.current.properties.clear(); return; }
    const state = runtime.current;
    const authored = { transform: element.style.transform, opacity: element.style.opacity, clipPath: element.style.clipPath };
    let fallback = false;
    let hover = false, focused = element.matches(':focus-visible'), pressed = false, mounted = true, entering = !state.entered, lastPhase = '';
    state.entered = true;
    const sample = () => {
      const current = state.animations[0]?.currentTime;
      return state.timeline && typeof current === 'number' ? state.timeline.evaluate(current) as MotionPose : state.pose;
    };
    const cancel = () => { state.run++; state.animations.forEach(animation => animation.cancel()); state.animations = []; };
    const start = (target: MotionPose, transition: MotionTransition | undefined, phase: string, first = false) => {
      const interrupted = state.animations.some(animation => animation.playState === 'running' || animation.playState === 'paused');
      const current = transition?.from && (first || !interrupted) ? transition.from : sample();
      const from = { ...current }, to = { ...target };
      for (const property of [...Object.keys(from), ...Object.keys(to)] as (keyof MotionPose)[]) state.properties.add(property);
      const properties = [...state.properties];
      for (const property of properties) { from[property] ??= neutral[property]; to[property] ??= neutral[property]; }
      cancel(); const run = state.run;
      const duration = reduced ? 0 : transition?.duration ?? config.duration ?? 240;
      const delay = reduced ? 0 : transition?.delay ?? config.delay ?? 0;
      const curve = transition?.easing ?? config.easing ?? 'easeOut';
      const tracks = properties.map(property => track(property, [{ time: 0, value: from[property]! }, { time: delay, value: from[property]! }, { time: delay + duration, value: to[property]!, easing: curve }]));
      state.timeline = new Timeline({ duration: duration + delay, tracks }); state.pose = to;
      const transformKeys = ['translateX','translateY','rotate','scaleX','scaleY'];
      const transform = properties.some(property => transformKeys.includes(property));
      const opacity = properties.includes('opacity');
      const clip = properties.some(property => property.startsWith('clip'));
      const transforms: Keyframe[] = [], visuals: Keyframe[] = [];
      const count = duration > 0 ? 64 : 1;
      // Keep delays explicit so sampling does not smooth over the waiting period.
      const times = [...new Set([0, delay, ...Array.from({ length: count + 1 }, (_, index) => delay + duration * index / count)])];
      for (const time of times) {
        const p = { ...neutral, ...state.timeline.evaluate(time) };
        const offset = duration + delay ? time / (duration + delay) : 1;
        if (transform) transforms.push({ offset, transform: `translate(${p.translateX}px, ${p.translateY}px) rotate(${p.rotate}deg) scale(${p.scaleX}, ${p.scaleY})` });
        if (opacity || clip) visuals.push({ offset, ...(opacity ? { opacity: Math.max(0, Math.min(1, p.opacity)) } : {}), ...(clip ? { clipPath: `inset(${[p.clipTop,p.clipRight,p.clipBottom,p.clipLeft].map(value => `${Math.max(0,Math.min(1,value)) * 100}%`).join(' ')})` } : {}) });
      }
      if (typeof element.animate !== 'function') {
        // The fallback snaps rather than creating an inaccessible delayed exit.
        fallback = true;
        const p = { ...neutral, ...to };
        if (transform) element.style.transform = `${authored.transform} translate(${p.translateX}px, ${p.translateY}px) rotate(${p.rotate}deg) scale(${p.scaleX}, ${p.scaleY})`.trim();
        if (opacity) element.style.opacity = String(p.opacity);
        if (clip) element.style.clipPath = `inset(${[p.clipTop,p.clipRight,p.clipBottom,p.clipLeft].map(value => `${Math.max(0, Math.min(1,value)) * 100}%`).join(' ')})`;
        const callback = latest.current ? latest.current.onComplete : undefined;
        callback?.({ phase, slot });
        return;
      }
      const options: KeyframeAnimationOptions = { duration: duration + delay, fill: 'both' };
      if (transform) { const animation = element.animate(transforms, { ...options, composite: 'add' }); animation.id = 'evoker-component-motion'; state.animations.push(animation); }
      if (visuals.length) { const animation = element.animate(visuals, options); animation.id = 'evoker-component-motion'; state.animations.push(animation); }
      Promise.all(state.animations.map(animation => animation.finished)).then(() => {
        if (!mounted || state.run !== run) return;
        const final = properties.every(property => to[property] === neutral[property]);
        if (final) { state.animations.forEach(animation => animation.cancel()); state.animations = []; }
        const callback = latest.current ? latest.current.onComplete : undefined;
        callback?.({ phase, slot });
      }, () => { /* Cancellation is normal during interruption and unmount. */ });
    };
    const update = (force = false) => {
      if (!mounted) return;
      const flags = stateOf(element);
      const ending = enabledAttribute(element, 'data-ending-style');
      let target: MotionPose = { ...config.enter?.to, ...config.animate }, transition: MotionTransition | undefined, phase = 'animate';
      const apply = (next: MotionTransition | undefined, name: string) => { if (next) { Object.assign(target, next.to); transition = next; phase = name; } };
      if (flags.disabled) {
        if (config.states?.disabled) apply(config.states.disabled, 'disabled');
        else { cancel(); state.pose = {}; state.timeline = undefined; lastPhase = 'disabled'; return; }
      } else {
        for (const name of ['checked','selected','open','unread','active','complete','invalid','loading'] as ComponentMotionState[]) if (flags[name]) apply(config.states?.[name], name);
        if (hover) apply(config.hover, 'hover');
        if (focused) apply(config.focus, 'focus');
        if (pressed) apply(config.press, 'press');
      }
      if (entering) apply(config.enter, 'enter');
      if (ending) apply(config.exit, 'exit');
      const nextKey = phase + JSON.stringify(target);
      if (!force && nextKey === lastPhase) return;
      lastPhase = nextKey;
      start(target, transition, phase, entering);
      entering = false;
    };
    const events: [string, EventListener][] = [
      ['change', () => update()], ['input', () => update()],
      ['pointerenter', () => { hover = true; update(); }], ['pointerleave', () => { hover = false; pressed = false; update(); }],
      ['pointerdown', event => { if ((event as PointerEvent).button === 0) { pressed = true; update(); } }],
      ['pointerup', () => { pressed = false; update(); }], ['pointercancel', () => { pressed = false; update(); }],
      ['focusin', () => { focused = element.matches(':focus-visible'); update(); }], ['focusout', () => { focused = false; pressed = false; update(); }],
      ['keydown', event => { const key = event as KeyboardEvent; if (!key.defaultPrevented && !key.isComposing && ['Enter',' '].includes(key.key) && element.matches('button,[role="button"],[role="checkbox"],[role="radio"],[role="switch"]')) { pressed = true; update(); } }],
      ['keyup', () => { pressed = false; update(); }],
    ];
    const observer = new MutationObserver(() => update());
    observer.observe(element, { attributes: true, attributeFilter: ['data-checked','data-selected','data-open','data-panel-open','data-active','data-unread','data-complete','data-completed','aria-pressed','data-invalid','data-loading','data-disabled','data-starting-style','data-ending-style','aria-expanded','aria-selected','aria-checked','aria-invalid','aria-busy','aria-disabled','disabled'] });
    for (const ancestor of semanticElements(element).slice(1)) observer.observe(ancestor, { attributes: true });
    events.forEach(([name, callback]) => element.addEventListener(name, callback));
    update(true);
    return () => { state.pose = sample(); mounted = false; observer.disconnect(); events.forEach(([name, callback]) => element.removeEventListener(name, callback)); cancel(); if (fallback) Object.assign(element.style, authored); };
  }, [node, attached, key, easing, reduced, slot]);
}

function MotionSlot({ element, owner, slot, primary, sourceConfig, sourceSlots }: { element: ReactElement; owner: string; slot: string; primary: boolean; sourceConfig?: MotionConfig | false; sourceSlots?: Record<string, MotionSlotOptions | undefined> }) {
  const node = useRef<HTMLElement | null>(null);
  const [attached, setAttached] = useState<HTMLElement | null>(null);
  const oldRef = originalRef(element);
  const disposal = useRef<unknown>();
  const assigned = useRef(oldRef);
  const oldRefLatest = useRef(oldRef); oldRefLatest.current = oldRef;
  const attach = React.useCallback((value: HTMLElement | null) => {
    if (node.current !== value) setAttached(value);
    node.current = value;
    assigned.current = oldRefLatest.current;
    if (!value && typeof disposal.current === 'function') { (disposal.current as () => void)(); disposal.current = undefined; }
    else disposal.current = refValue(oldRefLatest.current, value);
  }, []);
  useClientLayoutEffect(() => {
    if (!node.current || assigned.current === oldRef) return;
    if (typeof disposal.current === 'function') (disposal.current as () => void)();
    else refValue(assigned.current, null);
    assigned.current = oldRef;
    disposal.current = refValue(oldRef, node.current);
  }, [oldRef]);
  const options = sourceSlots?.[slot];
  const config = sourceConfig === false ? false : primary ? merge(sourceConfig, options?.motionConfig) : options?.motionConfig;
  if (config !== undefined) validateMotionConfig(config);
  useNativeMotion(node, config, slot, attached);
  const props = element.props as Record<string, any>;
  const custom = hasVisual(config);
  const style = typeof props.style === 'function' ? (state: unknown) => ({ ...props.style(state), ...options?.style }) : { ...props.style, ...options?.style };
  return cloneElement(element, { ref: attach, 'data-slot': props['data-slot'] ?? slot, 'data-motion-component': owner, 'data-motion-slot': slot,
    ...(typeof props.className === 'string' || options?.className ? { className: typeof props.className === 'function' ? (state: unknown) => [props.className(state),options?.className].filter(Boolean).join(' ') : [props.className,options?.className].filter(Boolean).join(' ') } : {}),
    ...(style ? { style } : {}), ...(sourceConfig === false ? { 'data-motion-disabled': '' } : {}), ...(custom ? { 'data-custom-motion': '', ...(config.enter || config.exit ? { 'data-custom-motion-transform': [config.enter,config.exit].some(t => t && [...Object.keys(t.from ?? {}),...Object.keys(t.to)].some(k => ['translateX','translateY','rotate','scaleX','scaleY'].includes(k))) || undefined, 'data-custom-motion-opacity': [config.enter,config.exit].some(t => t && ('opacity' in (t.from ?? {}) || 'opacity' in t.to)) || undefined } : {}) } : {}) });
}
function slotName(element: ReactElement, primary: boolean): string {
  if (primary) return 'root';
  const props = element.props as Record<string, any>;
  if (typeof props['data-slot'] === 'string') return props['data-slot'];
  const name = typeof props.className === 'string' ? props.className.match(/\bevoker-([a-z0-9-]+)/)?.[1] : undefined;
  return name ?? (typeof element.type === 'string' ? element.type : 'root');
}
function decorate(value: ReactNode, owner: string, config: MotionConfig | false | undefined, slots: Record<string, MotionSlotOptions | undefined>, primary: boolean, callerChildren: ReactNode): ReactNode {
  return Children.map(value, child => {
    if (!isValidElement(child)) return child;
    if (!primary && child === callerChildren) return child;
    const element = child as ReactElement<Record<string, any>>;
    const native = typeof element.type === 'string';
    const domPart = native || (typeof element.type === 'object' && !(element.type as any)?.[marker] && (element.type as any)?.$$typeof === Symbol.for('react.forward_ref'));
    if (primary && (element.type as any)?.[marker]) return cloneElement(element, { motionConfig: merge(config, element.props.motionConfig), slotProps: { ...slots, ...element.props.slotProps } });
    const transparent = element.type === React.Fragment || (typeof element.type === 'object' && [Symbol.for('react.provider'),Symbol.for('react.context')].includes((element.type as any)?.$$typeof));
    const withChildren = typeof element.props.children === 'function' ? element : cloneElement(element, { children: decorate(element.props.children, owner, config, slots, primary && transparent, callerChildren) });
    return domPart ? <MotionSlot key={element.key} element={withChildren} owner={owner} slot={slotName(element, primary)} primary={primary} sourceConfig={config} sourceSlots={slots} /> : withChildren;
  });
}
function Boundary({ id, source, children }: { id: string; source: MotionComponentProps; children: (clean: Record<string, any>, scope: ScopeValue) => ReactNode }) {
  const profile = useContext(Profile), parent = useContext(Scope);
  const reduced = useReducedMotion();
  const family = id.split('.')[0];
  const relatives: ScopeValue[] = [];
  for (let ancestor = parent; ancestor; ancestor = ancestor.parent) if (ancestor.id.split('.')[0] === family) relatives.unshift(ancestor);
  const primary: Record<string, string> = { theme: 'theme.element', dialog: 'dialog.content', select: 'select.content', combobox: 'combobox.content', tooltip: 'tooltip.content', popover: 'popover.content', 'dropdown-menu': 'dropdown-menu.content', 'toast.provider': 'toast.root', 'dialog.portal': 'dialog.content', 'select.portal': 'select.content', 'combobox.portal': 'combobox.content', 'popover.portal': 'popover.content', 'tooltip.portal': 'tooltip.content', 'dropdown-menu.portal': 'dropdown-menu.content', 'toast.portal': 'toast.root', 'tooltip.provider': 'tooltip.content' };
  let inheritedConfig: MotionConfig | false | undefined;
  let inheritedSlots: Record<string, MotionSlotOptions | undefined> = {};
  for (const ancestor of relatives) {
    if (ancestor.config === false || primary[ancestor.id] === id) inheritedConfig = merge(inheritedConfig, ancestor.config);
    inheritedSlots = { ...inheritedSlots, ...ancestor.slots };
  }
  const definition = profile ? profile.components?.[id as MotionComponentId] : undefined;
  const alias = id.split('.').slice(-1)[0]!;
  const inheritedPart = inheritedSlots[alias];
  const config = merge(merge(profile === false ? false : profile?.defaults, inheritedConfig), merge(inheritedPart?.motionConfig, merge(definition?.motionConfig, source.motionConfig)));
  const slots = { ...inheritedSlots, ...definition?.slotProps, ...source.slotProps, ...(inheritedPart ? { root: inheritedPart } : {}) } as Record<string, MotionSlotOptions | undefined>;
  const { motionConfig: _motionConfig, slotProps: _slotProps, ...clean } = source as Record<string, any>;
  const scope: ScopeValue = { id, config, slots, parent, explicit: clean };
  return <MotionPreference.Provider value={reduced}><Scope.Provider value={scope}>{children(clean, scope)}</Scope.Provider></MotionPreference.Provider>;
}
/** Existing owners retain unmounting; wait only for configured finite effects. */
export function afterComponentMotion(element: HTMLElement | null, complete: () => void) {
  const active = element?.getAnimations?.().filter(animation => animation.id === 'evoker-component-motion' && animation.playState !== 'finished' && animation.playState !== 'idle') ?? [];
  if (!active.length) { complete(); return; }
  Promise.allSettled(active.map(animation => animation.finished)).then(() => afterComponentMotion(element, complete));
}
export function componentMotion<P extends object, Id extends MotionComponentId>(render: (props: P) => ReactNode, id: Id) {
  function Render({ clean, scope }: { clean: Record<string, any>; scope: ScopeValue }) { return <>{decorate(render(clean as P), id, scope.config, scope.slots, true, clean.children)}</>; }
  function Component(props: P & MotionComponentProps<Id>) { return <Boundary id={id} source={props}>{(clean, scope) => <Render clean={clean} scope={scope} />}</Boundary>; }
  Object.defineProperty(Component, marker, { value: id });
  Component.displayName = render.name;
  return Component;
}
export function motionForwardRef<T, P extends object, Id extends MotionComponentId = MotionComponentId>(render: ForwardRefRenderFunction<T, P>, id: Id) {
  function Render({ clean, scope, forwarded }: { clean: Record<string, any>; scope: ScopeValue; forwarded: React.ForwardedRef<T> }) { return <>{decorate(render(clean as P, forwarded), id, scope.config, scope.slots, true, clean.children)}</>; }
  const Component = forwardRef<T, P & MotionComponentProps<Id>>(function Component(props, ref) { return <Boundary id={id} source={props as P & MotionComponentProps<Id>}>{(clean, scope) => <Render clean={clean} scope={scope} forwarded={ref} />}</Boundary>; });
  Object.defineProperty(Component, marker, { value: id });
  Component.displayName = render.name;
  return Component;
}
export function motionPart<C extends React.ElementType, Id extends MotionComponentId>(Component: C, id: Id) {
  const Wrapped = motionForwardRef<HTMLElement, React.ComponentProps<C>, Id>((props, ref) => React.createElement(Component, { ...props, ref }), id);
  return Wrapped as typeof Wrapped & C;
}
