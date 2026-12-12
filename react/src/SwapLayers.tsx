import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Timeline, track } from '@k2x/evoker-core';
import type { EasingName, EasingFn } from '@k2x/evoker-core';
import { useMotion } from './motion.js';

export interface SwapTiming {
  enter?: number;
  exit?: number;
  /** Milliseconds of simultaneous playback, capped at the shorter phase. */
  overlap?: number;
  easing?: EasingName | EasingFn;
}

interface Layer {
  id: string;
  content: ReactNode;
  style?: CSSProperties;
}

// Decorative only. Keep a single outgoing snapshot, never duplicate controls.
export function SwapLayers({ id, content, style, timing }: Layer & { timing: SwapTiming }) {
  const { enter = 180, exit = 120, overlap = 60, easing = 'easeOut' } = timing;
  if (![enter, exit, overlap].every(n => Number.isFinite(n) && n >= 0)) {
    throw new Error('Swap timing must be finite and non-negative');
  }
  const last = useRef<Layer>({ id, content, style });
  const [previous, setPrevious] = useState<Layer>();
  const { ref: incoming, play: arrive } = useMotion<HTMLSpanElement>();
  const { ref: outgoing, play: leave } = useMotion<HTMLSpanElement>();
  useLayoutEffect(() => {
    const old = last.current;
    if (old.id === id) return;
    last.current = { id, content, style };
    setPrevious(old);
    const delay = exit - Math.min(enter, exit, overlap);
    leave(new Timeline({ duration: exit, tracks: [
      track('opacity', [{ time: 0, value: 1 }, { time: exit, value: 0, easing }]),
      track('clipLeft', [{ time: 0, value: 0 }, { time: exit, value: 1, easing }]),
    ] }), { onFinished: () => setPrevious(layer => layer === old ? undefined : layer) });
    arrive(new Timeline({ duration: delay + enter, tracks: [
      track('opacity', [{ time: delay, value: 0 }, { time: delay + enter, value: 1, easing }]),
      track('clipRight', [{ time: delay, value: 1 }, { time: delay + enter, value: 0, easing }]),
    ] }));
  }, [id, content, style, enter, exit, overlap, easing, leave, arrive]);
  return <>
    <span ref={outgoing} aria-hidden="true" className="evoker-swap-out" style={previous?.style}>{previous?.content}</span>
    <span ref={incoming} className="evoker-swap-in" style={style}>{content}</span>
  </>;
}
