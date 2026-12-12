import { afterComponentMotion, componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { EasingName, EasingFn } from '@k2x/evoker-core';
import { FocusGroup, Sequence, Timeline, fade, slide, track, wipe } from '@k2x/evoker-core';
import { useMotion, useReducedMotion } from './motion.js';
import { Button } from './button.js';
import { DialogParts, TabsParts } from './overlays.js';
export { Button, buttonClassName } from './button.js';
export type { ButtonProps } from './button.js';

export interface PanelProps extends HTMLAttributes<HTMLElement> , MotionComponentProps<'panel'> {
  title?: string; eyebrow?: string; actions?: ReactNode; tone?: 'blue' | 'dark' | 'light'; cut?: number;
}
export const Panel = /* @__PURE__ */ componentMotion(function Panel({ title, eyebrow, actions, tone = 'blue', cut, children, className = '', style, ...props }: PanelProps) {
  const id = useId();
  return <section aria-labelledby={title ? id : undefined} {...props} className={`evoker-panel evoker-panel--${tone} ${className}`}
    style={{ '--evoker-cut': cut === undefined ? 'var(--evoker-panel-cut, 28px)' : `${Math.max(0, cut)}px`, ...style } as CSSProperties}>
    <div className="evoker-panel-plane" aria-hidden="true" />
    {(title || eyebrow || actions) && <header className="evoker-panel-header"><div>{eyebrow && <p className="evoker-eyebrow">{eyebrow}</p>}{title && <h3 data-slot="title" id={id}>{title}</h3>}</div>{actions}</header>}
    <div className="evoker-panel-body">{children}</div>
  </section>;
}, 'panel');

export interface KeyHintProps extends HTMLAttributes<HTMLSpanElement> , MotionComponentProps<'key-hint'> { keys: string | readonly string[]; action: string; glyph?: ReactNode }
export const KeyHint = /* @__PURE__ */ componentMotion(function KeyHint({ keys, action, glyph, className = '', ...props }: KeyHintProps) {
  const names = typeof keys === 'string' ? [keys] : keys;
  return <span {...props} className={`evoker-keyhint ${className}`}><span className="evoker-keyhint-keys">{glyph ? <span role="img" aria-label={names.join(' + ')}>{glyph}</span> : names.map((key, index) => <kbd key={index}>{key}</kbd>)}</span><span>{action}</span></span>;
}, 'key-hint');

export interface GaugeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> , MotionComponentProps<'gauge'> {
  value: number; max?: number; label: string; kind?: 'meter' | 'progressbar'; showValue?: boolean;
}
export const Gauge = /* @__PURE__ */ componentMotion(function Gauge({ value, max = 100, label, kind = 'meter', showValue = true, className = '', ...props }: GaugeProps) {
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(value)) throw new Error('Gauge requires a finite value and positive finite max.');
  const current = Math.max(0, Math.min(max, value));
  const reduced = useReducedMotion();
  return <div {...props} className={`evoker-gauge ${className}`} role={kind} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={current}>
    <div className="evoker-gauge-label"><span>{label}</span>{showValue && <span aria-hidden="true"><b>{current}</b><small> / {max}</small></span>}</div>
    <div className="evoker-gauge-track" aria-hidden="true"><div className="evoker-gauge-fill" style={{ width: `${current / max * 100}%`, transitionDuration: reduced ? '0ms' : undefined }} /></div>
  </div>;
}, 'gauge');

export interface TabItem { id: string; label: string; content: ReactNode; disabled?: boolean }
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'children'> , MotionComponentProps<'tabs'> {
  items: readonly TabItem[]; value: string; onValueChange: (id: string) => void; label: string;
  indicatorDuration?: number; contentDuration?: number;
}
/** Automatic activation on arrow focus. Parent owns selected value. */
const SimpleTabs = /* @__PURE__ */ componentMotion(function SimpleTabs({ items, value, onValueChange, label, className = '', indicatorDuration = 100, contentDuration = 220, style, ...props }: TabsProps) {
  return <TabsParts.Root {...props} value={value} onValueChange={next => onValueChange(String(next))} className={`evoker-tabs ${className}`}
    style={{ '--evoker-tab-duration': `${indicatorDuration}ms`, '--evoker-content-duration': `${contentDuration}ms`, ...style } as CSSProperties}>
    <TabsParts.List aria-label={label} activateOnFocus>{items.map(item => <TabsParts.Trigger key={item.id} value={item.id} disabled={item.disabled}>{item.label}</TabsParts.Trigger>)}</TabsParts.List>
    {items.map(item => <TabsParts.Content key={item.id} value={item.id}>{item.content}</TabsParts.Content>)}
  </TabsParts.Root>;
}, 'tabs');
export const Tabs = Object.assign(SimpleTabs, TabsParts);

export interface DialogProps extends Omit<React.ComponentProps<typeof DialogParts.Content>, 'title' | 'ref' | 'motionConfig' | 'slotProps'> , MotionComponentProps<'dialog'> {
  open: boolean; onClose: () => void; title: string; actions?: ReactNode; closeLabel?: string;
}
const SimpleDialog = /* @__PURE__ */ componentMotion(function SimpleDialog({ open, onClose, title, actions, children, closeLabel = 'Close dialog', ...props }: DialogProps) {
  return <DialogParts.Root open={open} onOpenChange={next => { if (!next) onClose(); }}><DialogParts.Portal><DialogParts.Backdrop />
    <DialogParts.Content {...props}><div className="evoker-modal-heading"><DialogParts.Title>{title}</DialogParts.Title>
      <DialogParts.Close render={<Button variant="ghost" size="icon" aria-label={closeLabel} />}>×</DialogParts.Close></div>
      <div className="evoker-dialog-body">{children}</div>{actions && <DialogParts.Footer>{actions}</DialogParts.Footer>}
    </DialogParts.Content>
  </DialogParts.Portal></DialogParts.Root>;
}, 'dialog');
export const Dialog = Object.assign(SimpleDialog, DialogParts);

export interface TransitionProps extends HTMLAttributes<HTMLDivElement> , MotionComponentProps<'transition'> {
  show: boolean; effect?: 'fade' | 'slide' | 'wipe' | 'shutter'; easing?: EasingName | EasingFn; duration?: number; onExited?: () => void;
}
/** Retains exit content until playback ends. Reversals blend from the displayed pose. */
export const Transition = /* @__PURE__ */ componentMotion(function Transition({ show, effect = 'wipe', easing, duration = 280, onExited, children, ...props }: TransitionProps) {
  const { ref, play, player } = useMotion();
  const [present, setPresent] = useState(show);
  const latestShow = useRef(show); latestShow.current = show;
  const generation = useRef(0);
  const exited = useRef(onExited);
  exited.current = onExited;
  useLayoutEffect(() => { if (show) setPresent(true); }, [show]);
  useLayoutEffect(() => {
    const run = ++generation.current;
    if (!present) return;
    const opacity = fade({ from: show ? 0 : 1, to: show ? 1 : 0, duration, easing });
    // Open a narrow horizontal slit, then expand vertically. Close in reverse.
    const movement = effect === 'shutter' ? new Timeline({ duration, tracks:
      ['clipLeft', 'clipRight', 'clipTop', 'clipBottom'].map((property, index) => {
        const slit = index < 2 ? 0 : .46;
        return track(property, [
          { time: 0, value: show ? .5 : 0 },
          { time: duration * (show ? .35 : .65), value: slit, easing: easing ?? 'easeInOut' },
          { time: duration, value: show ? 0 : .5, easing: easing ?? 'easeInOut' },
        ]);
      }),
    }) : effect === 'wipe' ? wipe({ duration, reverse: !show, easing }) : effect === 'slide'
      ? new Timeline({ duration, tracks: [track('translateX', [{ time: 0, value: show ? -32 : 0 }, { time: duration, value: show ? 0 : 32, easing: easing ?? 'easeOut' }])] }) : opacity;
    const reset = new Timeline({ duration, tracks: [
      ...(effect === 'shutter' ? [] : ['clipLeft', 'clipTop', 'clipBottom', ...(effect === 'wipe' ? [] : ['clipRight'])]
        .map(property => track(property, [{ time: 0, value: 0 }]))),
      ...(effect !== 'slide' ? [track('translateX', [{ time: 0, value: 0 }])] : []),
    ] });
    play(new Sequence().parallel([opacity, movement, reset]).build(), { blend: 'crossfade', blendDuration: Math.min(100, duration), onFinished: () => {
      if (!show && !latestShow.current) afterComponentMotion(ref.current, () => { if (generation.current === run && !latestShow.current) { setPresent(false); exited.current?.(); } });
    } });
    return () => { generation.current++; player.stop(); };
  }, [present, show, effect, duration, easing, play, player]);
  return <div {...props} ref={ref} hidden={!present} data-ending-style={!show && present ? '' : undefined} {...(!show ? { inert: '' } : {})} aria-hidden={!show || undefined}>{present ? children : null}</div>;
}, 'transition');
