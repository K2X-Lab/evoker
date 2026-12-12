'use client';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Player, Timeline, track } from '@k2x/evoker-core';
import type { NodeProps, PlayOptions } from '@k2x/evoker-core';
import { CssRenderer } from './CssRenderer.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const MotionPreference = createContext<boolean | 'system'>('system');
export function EvokerProvider({ reducedMotion = 'system', children }: { reducedMotion?: boolean | 'system'; children: ReactNode }) {
  return <MotionPreference.Provider value={reducedMotion}>{children}</MotionPreference.Provider>;
}
export function useReducedMotion(): boolean {
  const preference = useContext(MotionPreference);
  const [system, setSystem] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSystem(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return preference === 'system' ? system : preference;
}

/** One element, one player. React owns mounting; the adapter owns animated inline properties. */
export function useMotion<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();
  const reduced = useRef(reducedMotion);
  reduced.current = reducedMotion;
  const pose = useRef<Partial<NodeProps>>({});
  const active = useRef<{ timeline: Timeline; options: PlayOptions } | null>(null);
  const [renderer] = useState(() => new CssRenderer());
  const [player] = useState(() => new Player({ apply: props => { Object.assign(pose.current, props); renderer.apply('element', props); } }));
  useClientLayoutEffect(() => {
    if (!ref.current) return;
    const unregister = renderer.register('element', ref.current);
    let frame: number | undefined;
    const tick = (now: number) => {
      frame = undefined;
      player.update(now);
      if (player.isPlaying && frame === undefined) frame = requestAnimationFrame(tick);
    };
    const start = player.on('start', () => {
      if (frame === undefined && player.isPlaying) frame = requestAnimationFrame(tick);
    });
    const finished = player.on('finished', () => { if (frame !== undefined) cancelAnimationFrame(frame); frame = undefined; });
    return () => {
      start(); finished();
      if (frame !== undefined) cancelAnimationFrame(frame);
      player.stop();
      active.current = null;
      unregister();
    };
  }, [player, renderer]);
  const play = useCallback((timeline: Timeline, options: PlayOptions = {}) => {
    active.current = { timeline, options };
    if (reduced.current) {
      const end = timeline.evaluate((options.direction ?? timeline.direction) === 'reverse' ? 0 : timeline.duration);
      player.play(new Timeline({ duration: 0, tracks: Object.entries(end).map(([property, value]) => track(property, [{ time: 0, value }])) }), { onFinished: options.onFinished });
    } else player.play(timeline, options);
  }, [player]);
  useClientLayoutEffect(() => {
    if (reducedMotion && player.isPlaying && active.current) play(active.current.timeline, active.current.options);
  }, [reducedMotion, player, play]);
  const getCurrentPose = useCallback((): Readonly<Partial<NodeProps>> => ({ ...pose.current }), []);
  return { ref, player, play, getCurrentPose };
}

export interface AnimatedProps extends HTMLAttributes<HTMLDivElement> {
  motion?: Timeline;
  playback?: PlayOptions;
}
export function Animated({ motion, playback, ...props }: AnimatedProps) {
  const { ref, play, player } = useMotion();
  useClientLayoutEffect(() => {
    if (!motion) return;
    play(motion, playback);
    return () => player.stop();
  }, [motion, playback, play, player]);
  return <div {...props} ref={ref} />;
}
