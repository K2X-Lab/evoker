# Motion components

Evoker's React motion components use the existing DOM-free timeline engine. Import them from `@k2x/evoker` or `@k2x/evoker/motion`, and import `@k2x/evoker/styles.css` once. No separate motion package is required.

## Shared contract

Timing uses milliseconds: duration defaults to 240, delay to 0 and easing to `easeOut`. Timing must be finite and nonnegative. Easing accepts a core easing name or function. Motion poses support finite numeric `opacity`, `translateX`, `translateY`, `rotate`, `scaleX`, `scaleY`, `clipTop`, `clipRight`, `clipBottom` and `clipLeft`. Translation uses pixels, rotation uses degrees and clipping uses fractions clamped to 0–1. Neutral opacity/scale are 1; all other neutral values are 0.

Motion owns inline opacity, transform and clipping. Put independent transforms on a surrounding element. Native attributes, content and application data remain caller-owned. Default neutral clipping is disabled so it does not cut off focus indicators. Components forward their native element refs.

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
