'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Player, Timeline, track } from '@k2x/evoker-core';
import type { NodeProps, PlayOptions } from '@k2x/evoker-core';
import { ComponentMotionProvider, componentMotion, useComponentMotionPolicy } from './component-motion.js';
import type { ComponentMotionProfile, MotionComponentProps } from './component-motion.js';
import { MotionPreference, useReducedMotion } from './motion-preference.js';
export { useReducedMotion } from './motion-preference.js';
import { CssRenderer } from './CssRenderer.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function EvokerProvider({ reducedMotion = 'system', motionConfig, children }: { reducedMotion?: boolean | 'system'; motionConfig?: ComponentMotionProfile | false; children: ReactNode }) {
  return <MotionPreference.Provider value={reducedMotion}><ComponentMotionProvider value={motionConfig}>{children}</ComponentMotionProvider></MotionPreference.Provider>;
}
/** One element, one player. React owns mounting; the adapter owns animated inline properties. */
export function useMotion<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();
  const policy = useComponentMotionPolicy();
  const policyRef = useRef(policy); policyRef.current = policy;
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
    const policy = policyRef.current;
    const config = policy?.config;
    if (config) {
      const phase = policy?.explicit.show === false || policy?.explicit.activationKey === false ? config.exit : config.enter;
      const duration = policy?.explicit.duration === undefined ? phase?.duration ?? config.duration : undefined;
      const delay = policy?.explicit.delay === undefined ? phase?.delay ?? config.delay ?? 0 : 0;
      const easing = policy?.explicit.easing === undefined ? phase?.easing ?? config.easing : undefined;
      const custom = new Set([...Object.keys(config.animate ?? {}), ...Object.keys(config.enter?.from ?? {}), ...Object.keys(config.enter?.to ?? {}), ...Object.keys(config.exit?.from ?? {}), ...Object.keys(config.exit?.to ?? {})]);
      const end = timeline.evaluate(timeline.duration);
      const total = (duration ?? timeline.duration) + delay;
      timeline = new Timeline({ duration: total, loop: timeline.loop, direction: timeline.direction, tracks: timeline.tracks.map(source => ({ ...source, keyframes: custom.has(source.property) ? [{ time: 0, value: end[source.property] }] : source.keyframes.map(frame => ({ ...frame, time: delay + (timeline.duration ? frame.time / timeline.duration * (duration ?? timeline.duration) : 0), easing: easing ?? frame.easing })) })) });
    }
    active.current = { timeline, options };
    if (reduced.current || config === false) {
      const end = timeline.evaluate((options.direction ?? timeline.direction) === 'reverse' ? 0 : timeline.duration);
      player.play(new Timeline({ duration: 0, tracks: Object.entries(end).map(([property, value]) => track(property, [{ time: 0, value }])) }), { onFinished: options.onFinished });
    } else player.play(timeline, options);
  }, [player]);
  useClientLayoutEffect(() => {
    if ((reducedMotion || policy?.config === false) && player.isPlaying && active.current) play(active.current.timeline, active.current.options);
  }, [reducedMotion, policy?.config === false, player, play]);
  const getCurrentPose = useCallback((): Readonly<Partial<NodeProps>> => ({ ...pose.current }), []);
  return { ref, player, play, getCurrentPose };
}

export interface AnimatedProps extends HTMLAttributes<HTMLDivElement>, MotionComponentProps<'animated'> {
  motion?: Timeline;
  playback?: PlayOptions;
}
export const Animated = /* @__PURE__ */ componentMotion(function Animated({ motion, playback, ...props }: AnimatedProps) {
  const { ref, play, player } = useMotion();
  useClientLayoutEffect(() => {
    if (!motion) return;
    play(motion, playback);
    return () => player.stop();
  }, [motion, playback, play, player]);
  return <div {...props} ref={ref} />;
}, 'animated');
