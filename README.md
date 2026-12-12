<p align="center">
  <img src="assets/brand/evoker-lockup.svg" width="720" alt="Evoker UI — the signal E mark and wordmark" />
</p>

<p align="center"><strong>Sharp surfaces. Independent motion. Your application.</strong></p>

<div align="center">

[![CI](https://github.com/K2X-Lab/evoker/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/K2X-Lab/evoker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1269cc)](LICENSE)
![Stable 1.1](https://img.shields.io/badge/status-stable_1.1-51eefc?labelColor=303030)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)](.nvmrc)
[![React 18+](https://img.shields.io/badge/React-18%2B-61dafb?logo=react&logoColor=303030)](react/package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)](tsconfig.base.json)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-51eefc?labelColor=303030)](CONTRIBUTING.md)

</div>

# Evoker UI

An **angular React component library** with original geometry and an engine-independent TypeScript motion core. Compose everyday primitives or start with a more expressive block. Your application owns its content, data and async operations.

[Playground](https://k2x-lab.github.io/evoker/) · [Documentation](https://k2x-lab.github.io/evoker/#/docs) · [Install](https://k2x-lab.github.io/evoker/#/docs/installation) · [Components](#what-you-can-build) · [Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/K2X-Lab/evoker/issues/new/choose) · [Brand assets](docs/BRAND.md)

## What you can build

- **Everyday UI:** buttons, inputs, fields, checkboxes, switches, sliders, selects, dialogs, tabs, cards, tooltips and dropdown menus. Base UI owns complex form, focus and overlay behavior.
- **Expressive blocks:** optional compositions, including party panels, quest briefs, dialogue, message logs, comparisons, result summaries, cut-ins and code blocks.
- **In development for 1.4** — [Calendar, CommandPalette, RadialMenu, RankNotification, AnimatedCounter and RippleBackground](docs/EXPANDED_COMPONENTS.md#schedule-actions-and-feedback) are available in the workspace build.
- **Editable component motion:** typed poses, transitions, semantic states, provider profiles and internal slot overrides. Existing defaults remain intact. See the [motion guide](docs/MOTION.md).
- **Independent motion:** DOM-free timelines, sequences, playback, interruptions and input helpers in `@k2x/evoker-core`, with zero runtime dependencies.
- **A theme you can own:** light/dark appearance, density, semantic color tokens and theme inheritance through portals. No Tailwind setup is needed.
- **Keyboard and motion preferences:** native editing and form participation, scoped playground navigation, reduced-motion support and real-browser regression checks.

The front page presents six selected examples and one motion composition. The full catalog stays in searchable documentation with live examples, code and API contracts. [Motion Studio](https://k2x-lab.github.io/evoker/#/docs/motion-studio) edits component and part motion with typed exports. See the [motion guide](docs/MOTION.md), [block contracts](docs/EXPANDED_COMPONENTS.md) and [architecture](docs/ARCHITECTURE.md) for more detail.

## Try the playground

Use **Node.js 24** and npm. `.nvmrc` matches CI. No game installation is required.

```sh
git clone https://github.com/K2X-Lab/evoker.git
cd evoker
npm ci
npm run dev
```

Open the URL printed by Vite:

- `/` opens **Evoker Blocks & Motion**, the standalone interactive front page.
- `/#/docs` opens **documentation**, including installation, theming, Motion Studio and the full component catalog.
- `/#/docs/templates` provides the 1.5 workspace templates, copyable source files and notes on connecting your data. Open the [dashboard](playground/src/templates/Dashboard.tsx) at `/#/templates/dashboard` or the [planner](playground/src/templates/Planner.tsx) at `/#/templates/planner`. Both keep changes in memory.

The opening menu is keyboard-ready. Click a demo or Tab into it; arrows navigate, Enter/Space activates and Escape goes back. Native inputs, sliders, selects, nested menus and modal focus retain their own behavior.

The catalog also includes Accordion, Collapsible, RadioGroup, Combobox, Popover, Sheet, Toast, Alert, Table, Pagination, Skeleton and Empty. Each has a shared playground example and documentation page. Each example is included in local builds.

## Use Evoker in your application

**Stable 1.1:** [`@k2x/evoker`](https://www.npmjs.com/package/@k2x/evoker) and [`@k2x/evoker-core`](https://www.npmjs.com/package/@k2x/evoker-core) are published as `1.1.0` under `latest`. Archive checksums and fresh React 18 and React 19 consumer installs were verified on December 12, 2026. The existing `beta` tags remain unchanged.

In an existing React 18 or 19 application:

```sh
npm install @k2x/evoker
```

npm installs the matching `@k2x/evoker-core` and Base UI dependencies automatically. React and React DOM are peer dependencies. The 1.x release line preserves compatible public APIs.

For a reproducible installation:

```sh
npm install @k2x/evoker@1.1.0
```

For local development, build and install the tested archives:

```sh
# In the cloned Evoker repository, after npm ci
npm run package

# In your React application; replace the path
npm install /path/to/evoker/artifacts/npm/k2x-evoker-core-1.1.0.tgz \
  /path/to/evoker/artifacts/npm/k2x-evoker-1.1.0.tgz
```

Packages include ESM, TypeScript declarations, styles, installation instructions and the MIT license. Import the stylesheet once in your application entry or root layout.

```tsx
import { useState } from 'react';
import { Button, Gauge, Panel, Theme } from '@k2x/evoker';
import '@k2x/evoker/styles.css';

export function App() {
  const [reviewed, setReviewed] = useState(0);

  return (
    <Theme appearance="dark" reducedMotion="system">
      <Panel title="Session workspace" eyebrow="Recordings / 01" tone="dark">
        <p>Review your recordings, one signal at a time.</p>
        <Gauge label="Recordings reviewed" value={reviewed} max={3} />
        <Button disabled={reviewed === 3}
          onClick={() => setReviewed(value => Math.min(3, value + 1))}>
          {reviewed === 3 ? 'All reviewed' : 'Review next recording'}
        </Button>
      </Panel>
    </Theme>
  );
}
```

Root imports remain available. Smaller entries include `/button`, `/theme`, `/controls`, `/dialog`, `/tabs` and `/blocks`. Import global CSS once, from your application's root layout where required. Interactive entries declare `use client` for frameworks such as Next.js.

## Find your way around

See the [1.2–1.5 roadmap](docs/ROADMAP.md) for design, motion, component and template milestones.

| Area | What lives there |
| --- | --- |
| [`core`](core) | Engine-independent motion and interaction |
| [`react`](react) | Components, blocks, theme and DOM renderer |
| [`playground`](playground) | Front page, shared demos and documentation app |
| [`assets/brand`](assets/brand) | Official editable SVG mark and wordmark |
| [`docs`](docs) | Architecture, contracts, testing and source policy |

## Contribute

Clear bug reports, accessibility improvements, keyboard regressions and better examples are all useful contributions. Small fixes are welcome; discuss a new public API or broad redesign in an issue first.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, ownership and relevant checks.
2. Use a [bug report or feature proposal](https://github.com/K2X-Lab/evoker/issues/new/choose), or open a focused pull request.
3. Explain the problem, resulting behavior and verification. Include screenshots for visual changes.

The repository includes issue forms, a pull-request template, a [code of conduct](CODE_OF_CONDUCT.md) and [private security reporting](SECURITY.md). No CLA or sign-off process is required.

## Checks

```sh
npm test                 # Motion core unit tests
npm run typecheck        # All workspaces
npm run test:browser     # Real Chromium interactions and responsive layouts
npm run test:package     # Build, archives and an independent consumer
```

CI runs these checks for pull requests and pushes to `main`. The browser suite needs installed Chrome/Chromium; use `CHROME_PATH` for a custom path. The package check needs npm registry access. Read the [test guide](docs/TESTING.md) for regression cases and screenshot options.

## License and identity

Project-authored code, geometry, documentation and the [official SVG logo](docs/BRAND.md) are available under the [MIT license](LICENSE). Dependencies retain their own licenses.

Artwork, fonts, data tables and private research are excluded from the repository and packages. Static references inform composition; exact game runtime fidelity remains unverified. See the [source policy](docs/SOURCE_POLICY.md) for the full boundary.

## Motion components

Import `Motion`, `Presence`, `Stagger`, `Reveal`, `MotionText` and `CountUp` from `@k2x/evoker` or `@k2x/evoker/motion`. They share the existing engine, theme and reduced-motion preferences. Existing `Animated`, `Transition`, `useMotion` and core timelines remain supported.

```tsx
import { Motion, CountUp } from '@k2x/evoker/motion';

<Motion initial={{ opacity: 0, translateY: 12 }} animate={{ opacity: 1 }} duration={300}>
  <CountUp value={1200} />
</Motion>
```

Motion owns opacity, transform and clipping on its element. Put separate transforms on an outer wrapper. Timing uses milliseconds; finite targets and nonnegative durations are required. Content remains visible during server rendering, and reduced motion skips animation.
