# Evoker roadmap · 1.2–1.5

Version 1.5 combines the four development milestones below. Check the [releases](https://github.com/K2X-Lab/evoker/releases) and npm before relying on a feature in production.

## 1.2 · Visual identity

**Included in 1.5.** Start in [Theming](https://k2x-lab.github.io/evoker/#/docs/theming). Make the design editable while keeping Reload and existing component defaults intact.

- Preview Reload, Midnight, Dark Hour, Crimson and Monochrome on real components. Tune colors, typography, corner cuts, selection and motion. Copy the resulting CSS into an application.
- The [browser suite](TESTING.md#catalog-contrast) checks light and dark modes, all five exported presets, three low-contrast palettes, decorative layers and keyboard interactions. Check application-supplied images and gradients separately.
- Finish when exported themes reproduce the preview, keyboard users can edit and reset them, and narrow layouts and reduced motion pass browser checks.

## 1.3 · Motion and transitions

**Included in 1.5.** [Layered motion](MOTION.md#layered-motion--13-development) adds independent entering and leaving selection layers, period changes for DateBadge, masked text and a two-stage shutter transition.

- Let applications tune timing, easing and overlap while retaining control of selection and time.
- Test rapid reversals, interrupted playback, unmounting and reduced motion. The last requested state must win without losing focus.

## 1.4 · Components and backgrounds

**Included in 1.5.** [Six new blocks](EXPANDED_COMPONENTS.md#schedule-actions-and-feedback) cover a controlled calendar with animated paging, command palette, radial menu, rank notification, animated counter and decorative ripple background.

- Prove keyboard navigation, month and year boundaries, accessible announcements and static fallbacks.
- Document each component with a working example. Keep the front page curated.

## 1.5 · Application templates

**Included in 1.5.** The [broadcast dashboard and session planner](../playground/src/templates) include editable themes, sample data and state integration notes in Docs → Templates.

- Verify each template from a fresh consumer install with supported React versions, phone and desktop layouts and reduced motion.
- Keep templates independent of private files and application-specific services.

## Release checks

Preserve 1.x APIs. Follow the [source policy](SOURCE_POLICY.md) and [testing guide](TESTING.md). Run core, type, browser and package checks before release. Verify registry metadata and a clean consumer install before announcing availability.
