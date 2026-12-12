# @k2x/evoker

Evoker is an MIT-licensed React UI toolkit: original angular surfaces, themed controls, independent motion and application-owned content.

## Install

In an existing React 18 or 19 application:

```sh
npm install @k2x/evoker
```

React and React DOM are peer dependencies. npm installs the matching Evoker core and Base UI dependencies automatically. The 1.x release line preserves compatible public APIs.

Import the stylesheet once in your application entry or root layout:

```tsx
import { Button, Theme } from '@k2x/evoker';
import '@k2x/evoker/styles.css';

export function App() {
  return <Theme appearance="dark" reducedMotion="system">
    <Button onClick={() => console.log('Signal received')}>Your next move</Button>
  </Theme>;
}
```

Use `@k2x/evoker/blocks` for CodeBlock, QuestBrief, PartyPanel and other compositions. Smaller entries also include `/button`, `/theme`, `/controls`, `/dialog` and `/tabs`. With Next.js, interactive usage belongs behind a client boundary and the stylesheet belongs in the root layout.

Additional components include Accordion, Collapsible, RadioGroup, Combobox, Popover, Sheet, Toast, Alert, Table, Pagination, Skeleton and Empty. All use the existing theme tokens and stylesheet. RadioGroup and Combobox are also exported from `/controls`. Application code owns data and async operations. These components are included in `1.0.0`.

The package includes ESM, TypeScript declarations, CSS and the MIT license. It contains original code and geometry; no game artwork, fonts, keys or private research are distributed.

[Source and documentation](https://github.com/K2X-Lab/evoker) · [Block contracts](https://github.com/K2X-Lab/evoker/blob/main/docs/EXPANDED_COMPONENTS.md) · [Contributing](https://github.com/K2X-Lab/evoker/blob/main/CONTRIBUTING.md) · [MIT license](https://github.com/K2X-Lab/evoker/blob/main/LICENSE)

## Motion

The root and `/motion` entries export `Motion`, `Presence`, `Stagger`, `Reveal`, `MotionText` and `CountUp`, together with the existing motion hooks, `Animated` and `Transition`. Motion components preserve refs, native attributes and reduced-motion preferences. The DOM-free engine remains in `@k2x/evoker-core`.

## Editable motion

Components and compound DOM parts accept `motionConfig` and typed `slotProps`. Keep existing defaults or configure entrance, exit, hover, focus, press and semantic states. Use `EvokerProvider motionConfig` for shared profiles. Internal slots accept className, style and motion overrides without adding DOM wrappers.

```tsx
import { Button, motionPresets } from '@k2x/evoker';

<Button motionConfig={motionPresets.lift}
  slotProps={{ label: { className: 'signal-label' } }}>Start</Button>;
```

[Motion Studio](https://k2x-lab.github.io/evoker/#/docs/motion-studio) provides live editing and typed exports. Read the [motion contract](https://github.com/K2X-Lab/evoker/blob/main/docs/MOTION.md) for precedence, lifecycle and reduced-motion behavior.
