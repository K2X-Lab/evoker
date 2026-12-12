import { SwapLayers } from './SwapLayers.js';
import type { SwapTiming } from './SwapLayers.js';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { useLayoutEffect } from 'react';
import type { CSSProperties } from 'react';
import { Timeline, track } from '@k2x/evoker-core';
import { useMotion } from './motion.js';

export interface SelectionIndicatorProps  extends MotionComponentProps<'select.ion-indicator'> {
  x?: number; y?: number; angle?: number; width?: CSSProperties['width']; height?: CSSProperties['height'];
  swap?: SwapTiming;
  active?: boolean; duration?: number; className?: string; style?: CSSProperties;
}
/** Decorative layer: coordinates belong to its positioned parent, never to DOM focus. */
export const SelectionIndicator = /* @__PURE__ */ componentMotion(function SelectionIndicator({ swap, x = 0, y = 0, angle = -2, width = '100%', height = '100%', active = true,
  duration = 100, className = '', style }: SelectionIndicatorProps) {
  const layered = !!swap;
  const { ref, play } = useMotion();
  useLayoutEffect(() => {
    if (layered) {
      play(new Timeline({ duration: 0, tracks: ['translateX', 'translateY', 'rotate', 'opacity'].map(property =>
        track(property, [{ time: 0, value: property === 'opacity' ? 1 : 0 }])) }));
      return;
    }
    play(new Timeline({ duration, tracks: Object.entries({ translateX: x, translateY: y, rotate: angle, opacity: active ? 1 : 0 })
      .map(([property, value]) => track(property, [{ time: 0, value }, { time: duration, value }])) }),
    { blend: 'crossfade', blendDuration: duration });
  }, [x, y, angle, active, duration, play, layered]);
  if (swap) return <div ref={ref} aria-hidden="true" className={`evoker-selection evoker-selection-swap ${className}`} style={style}>
    <SwapLayers id={JSON.stringify([x, y, angle, width, height, active])} timing={swap}
      style={{ left: x, top: y, width, height, rotate: angle + 'deg' }} content={active ? <><i /><b /></> : null} />
  </div>;
  return <div aria-hidden="true" ref={ref} className={`evoker-selection ${className}`} style={{ width, height, ...style }}><i /><b /></div>;
}, 'select.ion-indicator');
