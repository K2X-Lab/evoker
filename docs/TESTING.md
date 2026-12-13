# Test coverage

Run checks from the repository root after `npm ci`:

```sh
npm test
npm run typecheck
npm run test:browser
npm run test:package
```

The browser suite requires an installed Chromium browser. It discovers Chrome/Chromium at the paths listed in `scripts/browser-smoke.mjs`; set `CHROME_PATH` for another installation. It starts its own Vite server on port 5174. Optional `EVOKER_SCREENSHOTS` names an existing directory for desktop, mobile and documentation screenshots.

GitHub Actions runs these same four commands on Node.js 24 for pull requests and pushes to `main`. The browser checks also verify that the official SVG logo loads in the playground and documentation. Package checks verify that both installed libraries include the project's MIT license text.

## Playground regression cases

- Opening `/` shows the standalone Evoker Blocks & Motion playground and focuses its first menu option. All four opening options are enabled.
- The five theme choices update the rank demo, showcase and mission results. Rank up advances the rank and point total. Reduce motion freezes the decorative ripples.
- Arrows navigate the opening menu and component selector. Enter enters the selected demo; Escape returns to its selector. Clicking a demo background focuses its controls. Text editing and native history scrolling retain their own keyboard behavior.
- Every catalog entry has a documentation page with an API table. Documentation uses a separate view at `/#/docs`; direct URLs survive reload, legacy component URLs work, and browser Back/Forward switch between documentation and the playground.
- Quest rewards remain locked until all three objectives are checked. Progress reflects each change, claiming announces the reward, and restarting resets progress. Public-component checks also prove caller-owned checkbox state, read-only structured objectives and compatibility with string requirements.
- Contact messages start read. Marking unread updates the visible and accessible state; opening the message marks it read and displays its content.
- The date preview checks every time-of-day boundary: 04:59, 05:00, 11:59, 12:00, 16:59, 17:00, 20:59 and 21:00. Manual preview stays fixed. A controlled browser clock proves live date and period updates across midnight and morning; the real clock is restored afterward.
- Panel actions update the example's content and gauge. Other checks exercise tabs, dialogs, inputs, selection indicators and reversible transitions.
- Transition, motion preference, panel tone, equipment comparison and documentation motion all use Evoker Select. Real keyboard Home, arrows and Enter select options and update the respective application state through the styled popup.
- Mobile layouts have no page-level horizontal overflow across all playground documentation entries. The latest five compositions are checked in both themes at mobile and desktop sizes. Unexpected browser runtime errors fail the suite.

## Responsive regression cases

`scripts/responsive-checks.mjs` runs within the browser suite. The playground and six representative documentation pages are checked at 17 viewport sizes from 240×640 to 7680×4320, including 480×320 landscape. Every documentation page is checked at 320px width with normal and 200% root text size. The playground also receives normal and enlarged-text checks at 240, 768, 1024 and 1440px.

Checks reject page-level horizontal overflow, content outside the viewport, hero text/menu overlap and incorrect sticky sidebar offsets. Code samples, API tables and horizontal navigation may scroll within their own bounds. Dialogs, selects and action menus must fit 240×320 and 820×320 viewports with 200% text. Existing interaction checks cover focus and keyboard behavior.

The status dialog also receives short-screen overlay checks. Its close button must stay at the header's top right without overlapping a wrapping title at 200% text size.

These are Chromium layout regressions, not a claim that every physical display or browser has been tested. Root text enlargement tests text reflow; it does not emulate every browser zoom or operating-system scaling mode.

## Documentation navigation and appearance

The documentation checks open the mobile navigation with Enter, filter every navigation group, verify the no-results state, clear search and restore input focus. Selecting a page collapses the mobile navigation; widening the viewport restores the desktop sidebar. Browser hover checks verify stable foreground text in both themes. Section links retain the component route, focus their target and survive reload; next-page links follow the grouped component index. Live examples appear before usage and API details.

## CodeBlock regression cases

The browser fixture verifies escaped source, exact whitespace and native selection, line offsets and highlights, optional syntax nodes, wrap state, keyboard scrolling, clipboard success, denied/unavailable clipboard fallback and stale asynchronous completion. Copy and wrap buttons cannot submit surrounding forms. Package checks exercise root and `/blocks` exports, declarations, server rendering, invalid line-number inputs and distributed CSS. Every playground and docs code block uses the shared component and receives the existing responsive checks. The API inspector updates its filename and source when the selected component changes.

## Library and package checks

The core suite covers deterministic motion, timelines, playback, interruption, input mapping and selection. Browser component fixtures cover Strict Mode, controlled state, focus, form values, disabled and empty collections, semantic labels, reduced motion and interrupted overlay lifecycle.

`test:package` builds all workspaces, creates npm archives and installs them in a temporary consumer outside the workspace. It typechecks root and subpath imports, builds a production application and verifies stylesheet inclusion. The consumer exercises both legacy and structured QuestBrief requirements. Archives include only package metadata and built library outputs; private research remains excluded.

`npm run test:registry` runs the same consumer against the public npm tag configured in the package manifest after publication. It installs only the intended React release directly, verifies that npm resolves the expected core version, and checks README/license delivery, types, styles and the production build. This check requires a published release; it is not part of pre-publication CI. See [publishing](PUBLISHING.md) for the release procedure.

## GitHub Pages

[CI](../.github/workflows/ci.yml) runs the same verification on pull requests, pushes to `main` and manual dispatches. The package suite builds the playground. Only successful runs on `main` upload `playground/dist` for Pages. Pull requests and manual runs on other refs only test. The deployment job depends on verification and is the only job with Pages and OIDC write permissions.

To redeploy, run **Actions → CI → Run workflow** on `main`. Verification runs again. Main runs queue so a newer push cannot interrupt a deployment in progress. Superseded pull request runs are canceled. Vite uses relative asset URLs for the `/evoker/` repository path. Browser tests exercise the local Vite development server. Publishing to npm remains [manual](PUBLISHING.md).

## Essentials regression cases

The twelve essentials share examples between the playground and documentation. Browser checks cover accordion/disclosure expansion, state-aware classes and refs, native radio and combobox form values, searchable/disabled/empty options, popover dismissal and focus restoration, all four sheet edges and nested overlays, toast actions/updates/dismissal and paused timers, table semantics, disabled pagination and page changes, decorative reduced-motion skeletons and caller-owned empty-state actions. New widgets retain their native keyboard behavior within the playground.

Every new documentation route receives the existing narrow-screen and 200% text checks. Tables may scroll inside their labelled container. The independent package consumer imports all twelve essentials, the radio/combobox controls subpath, inferred generic values and public prop types; it checks server rendering and distributed styles.

## Motion and stable-release checks

Motion fixtures control animation-frame timestamps to verify exact retargeting, delays, callback cancellation, Strict Mode cleanup, reduced motion, presence reversal/focus, keyed stagger ordering, valid inline text, numeric formatting and observer fallback/disconnection. The shared motion examples also receive all documentation and responsive checks.

Package verification runs fresh consumers on React 18 and React 19. It compiles the exact essential and motion examples against installed archives, checks root and `/motion` declarations and exercises server rendering and invalid inputs. The registry mode verifies the intended release tag and version before installing from npm.

## Component motion and Motion Studio

Component motion fixtures verify unchanged defaults, provider/component precedence, false disabling, editable slots, additive authored transforms, retargeting, disabled interactions, native form values, ref replacement, popup entrance/exit ownership, Strict Mode, reduced motion, non-WAAPI fallback and cleanup. Tables retain native element nesting.

Studio browser checks cover real previews, Evoker selectors, valid and invalid JSON, last-valid recovery, reset, custom easing exports and playback controls. Every documentation page, including Studio, receives narrow-screen and 200% text checks. Independent React 18 and React 19 consumers compile the same generated Studio exports, including custom bezier functions and typed slot settings.

## Catalog contrast

The browser suite visits each component page and checks preview text in light and dark appearances, five exported presets and matching white, black and mid-gray input colors. Tests read the generated CSS from the editor’s code block and apply it to the catalog. It checks normal text at 4.5:1 and large text at 3:1 against solid RGB backgrounds, including the separate selection, panel, record and dialogue layers. It checks the modeled tint over PartyPanel and ResultSummary surfaces, the code highlight fallback, completed quest objectives, keyboard focus, disabled buttons, editor reset and the open Reminder selector’s highlight and focus restoration.

This is a regression screen. It skips disabled controls and cannot verify gradient, translucent or image backgrounds, animation frames, perceived opacity or every application-defined color combination. Check those visually when changing a theme.

## Schedule and action blocks

Browser tests exercise month and year boundaries, leap-day navigation, selection, command filtering and dismissal, radial layout and keyboard navigation, disabled actions, rank updates, counter targets and static ripple rings. Package checks verify all six exports from the root and `/blocks` in independent React 18 and 19 projects.

## Application templates

The browser suite checks the dashboard’s keyboard workflow and derived totals, planner creation, time conflicts, editing and deletion, source tabs and both templates at 320, 390 and 1440 pixels. It exercises the theme and reduced-motion controls. Set `EVOKER_SCREENSHOTS` to an existing directory to capture desktop and phone views. The React 18 and 19 consumer checks copy the actual template files into each temporary project, type-check them and bundle both apps with their shared CSS.
