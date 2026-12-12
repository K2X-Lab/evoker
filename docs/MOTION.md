# Motion components

Evoker's React motion components use the existing DOM-free timeline engine. Import them from `@k2x/evoker` or `@k2x/evoker/motion`, and import `@k2x/evoker/styles.css` once. No separate motion package is required.

## Configure any component

Every component and DOM-rendering compound part accepts `motionConfig` and typed `slotProps`. Leaving them unset preserves the 1.0 behavior. Scope-only roots and portals forward configuration to their content; they do not add a DOM element. `motionCoverage` lists stable component identities, available slots and relevant semantic states.

```tsx
import { Button, EvokerProvider, motionPresets } from '@k2x/evoker';
import type { ComponentMotionProfile } from '@k2x/evoker';

const profile = {
  defaults: { duration: 180, easing: 'easeOut' },
  components: {
    button: { motionConfig: motionPresets.lift },
    'dialog.content': {
      motionConfig: {
        enter: { from: { opacity: 0, translateY: 12 }, to: { opacity: 1, translateY: 0 } },
        exit: { to: { opacity: 0, translateY: 12 } },
      },
    },
  },
} satisfies ComponentMotionProfile;

export function ConfiguredAction() {
  return <EvokerProvider motionConfig={profile}>
    <Button
      motionConfig={{ press: { to: { scaleX: .96, scaleY: .96 }, duration: 90 } }}
      slotProps={{ label: { className: 'my-label', style: { letterSpacing: '.04em' } } }}
    >Start</Button>
  </EvokerProvider>;
}
```

`animate` sets a persistent pose. `enter`, `exit`, `hover`, `focus` and `press` accept `{ from?, to, duration?, delay?, easing? }`. Semantic `states` include checked, selected, open, unread, active, complete, invalid, loading and disabled when the component exposes that state. Motion follows real DOM state and never owns application data. Hover, focus and press compose over active semantic states; exit takes precedence. An interrupted run continues from its displayed pose. `onComplete` receives `{ phase, slot }`; canceled runs do not complete.

Provider defaults, component profiles and local props merge in that order. Local slot settings take precedence over inherited slot settings. `false` disables motion within that configuration scope, including legacy playback; an enclosing `false` cannot be re-enabled by a child. Set `EvokerProvider reducedMotion` independently to honor or override system preference.

`slotProps` edits only named implementation slots: `className`, `style` and `motionConfig`. It does not replace content, events, refs or application state. Compound parts also accept configuration directly. The adapter adds no DOM wrappers and preserves native forms, refs and overlay focus behavior. Configured transforms use additive native animation so authored positioning remains intact. Exit configuration delays removal only where an existing lifecycle owns unmounting, such as Base UI popups. Use `Presence` for application-controlled removal. Platforms without Web Animations snap to the final configured pose.

Open [Motion Studio](https://k2x-lab.github.io/evoker/#/docs/motion-studio) to choose a documented component or part, edit poses and timing, try presets or a custom cubic bezier, and export typed component props or a provider profile. Invalid JSON leaves the last valid preview intact. Replay remounts the preview; pause/resume controls its currently active native animations. Use the real preview controls to exercise semantic states and exit lifecycles.

## Shared contract

Timing uses milliseconds: duration defaults to 240, delay to 0 and easing to `easeOut`. Timing must be finite and nonnegative. Easing accepts a core easing name or function. Motion poses support finite numeric `opacity`, `translateX`, `translateY`, `rotate`, `scaleX`, `scaleY`, `clipTop`, `clipRight`, `clipBottom` and `clipLeft`. Translation uses pixels, rotation uses degrees and clipping uses fractions clamped to 0–1. Neutral opacity/scale are 1; all other neutral values are 0.

The dedicated `Motion` family owns inline opacity, transform and clipping. Put independent transforms on a surrounding element. Native attributes, content and application data remain caller-owned. Default neutral clipping is disabled so it does not cut off focus indicators. Components forward their native element refs.

Server output and initial hydration render visible final content. Client entrance poses are applied before paint. Reduced motion settles active playback immediately, skipping delays and stagger. Strict Mode cleanup cancels obsolete work; interrupted and unmounted runs do not deliver stale completion callbacks.

## Components

| Component | Contract |
| --- | --- |
| `Motion` | A div with `initial`, required `animate`, shared timing and `onMotionComplete`. `initial={false}` skips first entrance. Equivalent inline target objects do not restart playback; changed targets continue from the displayed pose. |
| `Presence` | A div while present, controlled by `show`. Default initial/exit fades and neutral `enter`; shared timing and `onExitComplete`. Exit content becomes inert and aria-hidden immediately, then unmounts. Reopening cancels the obsolete exit. `returnFocusRef` moves focus to an external target when necessary; otherwise focused exit content is blurred. |
| `Stagger` | A div group with shared timing, `interval=40` and `from={opacity:0,translateY:12}`. Each `Stagger.Item` requires a nonnegative safe-integer index and renders a div. Entrance timing is captured on mount, so keyed reordering preserves identity and progress. Change React keys to replay. |
| `Reveal` | A div with `from={opacity:0,translateY:16}`, shared timing, `once=true` and `threshold=0.15`. Uses native intersection observation, including clipping by scroll containers. `once={false}` allows repeated entry/exit. Keyboard focus reveals immediately. Without observer support, content stays visible. |
| `MotionText` | A span accepting plain `text`, shared timing and `interval=40`. Preserves whitespace and animates inline words. The full text is exposed once to assistive technology; visual words are decorative. Changing text replays it; change the React key to replay unchanged text. |
| `CountUp` | A span with required finite `value`, initial `from=0`, shared timing, `locale="en"`, `format` options for `Intl.NumberFormat`, and `onMotionComplete`. Retargets from the current numeric value. Assistive technology receives the final formatted value rather than per-frame announcements. |

## Existing timeline APIs

`Animated`, `Transition`, `EvokerProvider`, `useReducedMotion` and `useMotion` remain supported. `useMotion()` returns the existing ref, player and play function, plus `getCurrentPose()`, which returns a read-only snapshot of the last sampled properties. The hook owns the frame scheduler; the core Player supports explicit pause, resume, seek and reverse controls.

```tsx
import { useState } from 'react';
import { Animated } from '@k2x/evoker/motion';
import { fade, slide, Sequence } from '@k2x/evoker-core';

export function TimelineExample() {
  const [timeline] = useState(() => new Sequence().parallel([
    fade({ duration: 300 }),
    slide({ direction: 'up', duration: 300 }),
  ]).build());
  return <Animated motion={timeline}>Independent tracks. One timeline.</Animated>;
}
```

Motion does not provide spring physics, dragging, automatic layout transitions or scroll-linked progress in 1.0. Applications retain ownership of selection, loading and asynchronous operations.

## Layered motion · 1.3 development

These examples target the workspace build. All four effects are opt-in.

```tsx
import { DateBadge, MotionText, SelectionIndicator, Transition } from '@k2x/evoker';
import type { SwapTiming } from '@k2x/evoker';

const timing: SwapTiming = { enter: 180, exit: 120, overlap: 60, easing: 'easeOut' };

export function Schedule({ row, period, open }: { row: number; period: string; open: boolean }) {
  return <Transition show={open} effect="shutter" duration={420} easing="easeInOut">
    <MotionText mask text="Next session" interval={60} />
    <DateBadge date="2026-12-13" period={period} periodMotion={timing} />
    <div style={{ position: 'relative', isolation: 'isolate', height: 96 }}>
      <SelectionIndicator y={row * 48} height={44} swap={timing} />
    </div>
  </Transition>;
}
```

- The timing object above shows the defaults. Values are finite, nonnegative milliseconds. The new layer starts after the exit duration minus the overlap, capped to the shorter phase. Here it starts at 60 ms and ends at 240 ms. A new change replaces the outgoing snapshot.
- SelectionIndicator keeps the caller’s coordinates and never moves keyboard focus. With `swap`, the two masks replace the usual movement duration. DateBadge animates changes between supplied period labels and immediately exposes the current label to assistive technology.
- MotionText reveals words with a horizontal mask. Whitespace and the single accessible text string are preserved.
- Transition opens a horizontal slit over the first 35% of playback and expands vertically over the rest. Closing reverses those stages. Move focus to a persistent control before hiding interactive content.
- Reduced motion settles these effects immediately. Applications still own the selected row, time and visibility.
