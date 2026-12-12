import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { componentMotion, useComponentMotionPolicy } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { useReducedMotion } from './motion.js';
import { CountUp } from './MotionComponents.js';
import type { CountUpProps } from './MotionComponents.js';
import { RankChange } from './feedback.js';
import { Button } from './button.js';

export interface RankNotificationProps extends MotionComponentProps<'rank-notification'> {
  label: string;
  value: number;
  children?: ReactNode;
  onDismiss?: () => void;
}
export const RankNotification = /* @__PURE__ */ componentMotion(function RankNotification({
  label, value, children, onDismiss,
}: RankNotificationProps) {
  return <aside className="evoker-rank-notification" aria-label={label}>
    {onDismiss && <Button size="icon" variant="ghost" aria-label="Dismiss rank notification" onClick={onDismiss}>×</Button>}
    <RankChange label={label} value={value} />
    {children && <div>{children}</div>}
  </aside>;
}, 'rank-notification');

export interface AnimatedCounterProps extends Omit<CountUpProps, 'motionConfig' | 'slotProps'>, MotionComponentProps<'animated-counter'> {
  label: string;
}
export const AnimatedCounter = /* @__PURE__ */ componentMotion(function AnimatedCounter({ label, ...props }: AnimatedCounterProps) {
  return <div className="evoker-counter"><span>{label}</span>
    <strong aria-live="polite" aria-atomic="true"><CountUp {...props} /></strong>
  </div>;
}, 'animated-counter');

export interface RippleBackgroundProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, MotionComponentProps<'ripple-background'> {
  duration?: number;
}
export const RippleBackground = /* @__PURE__ */ componentMotion(function RippleBackground({
  duration = 2400, className = '', style, ...props
}: RippleBackgroundProps) {
  const reduced = useReducedMotion();
  const disabled = useComponentMotionPolicy()?.config === false;
  if (!Number.isFinite(duration) || duration < 0) throw new Error('Ripple duration must be finite and non-negative');
  return <div {...props} className={`evoker-ripples ${className}`} aria-hidden="true" data-static={disabled || reduced || !duration}
    style={{ '--evoker-ripple-duration': duration + 'ms', ...style } as CSSProperties}><i /><i /><i /></div>;
}, 'ripple-background');
