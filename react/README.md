# Nexora Glass UI — v0.5.0
React 19 · TypeScript · Vite · Tailwind CSS 4. The v0.1 static demo remains at the repository root.
## Run
Node.js 22.12+; from the repository root:
```sh
cd react
npm install
npm run dev
npm test
npm run build
npm run preview
```
The first install creates package-lock.json; commit it before changing CI to npm ci.
## Architecture
- `src/components/Sidebar.tsx`: controlled sidebar, typed props, project accordion and theme switch.
- `src/components/Glass.tsx`: reusable GlassCard, StatCard, Avatar, GlassButton and PageHeading.
- `src/components/Views.tsx`: five example views with mock data.
- `src/model.ts`: typed workspace state and pure reducer, covered by Node unit tests.
- `src/useTheme.ts`: persisted local theme.
- `src/styles.css`: Tailwind and existing glass design tokens, responsive rules, reduced motion.
## GitHub Pages
GitHub Pages is already configured for GitHub Actions. After PR validation and merge, the workflow builds v0.5 at the site root, pinned v0.4 at /v0.4/, Storybook at /storybook/, pinned v0.3 at /v0.3/, pinned v0.2 at /v0.2/, and static v0.1 at /v0.1/. Subsequent main pushes deploy automatically. No secrets or backend are necessary; demo data is fictional. Do not select branch publishing for the React build.
## Manual checks
Desktop and mobile: expand/collapse, Escape, fold Projects, filter a project, open messages and verify unread counter, change theme and reload, tab through controls, verify reduced-motion preference. Check Safari and Chromium. Unit tests cover the state reducer, not browser rendering.

## Liquid Glass & Motion (v0.3)
- `src/motion/spring.ts`: bounded damped-spring integration, tested for convergence and retargeting.
- `useSpringIndicator`: animated selection capsule, tracking the active navigation item and accordion geometry via ResizeObserver.
- `useGlassLight`: pointer-local highlight on fine-pointer devices; no React rerenders per pointer frame.
- `useReducedMotion`: live reduced-motion preference. The indicator snaps to its destination and pointer tracking is disabled when requested.
- CSS layered translucency, specular rim, ambient shadow, responsive fallbacks and press/hover transitions. Inspired by Liquid Glass, not an optical refraction simulator.
- Test rapid selection changes, accordion folding during animation, keyboard navigation, resizing, touch and reduced motion in Safari/Chromium. Ten unit tests cover reducer and spring math, not browser rendering.

## Design System (v0.4)
- `src/design/tokens.css`: semantic light/night colors, typography, spacing, radii, glass material and motion timings. Import the application stylesheet to use the components.
- `src/design/motion.ts`: glide (default), gentle and snappy spring presets. The alternate presets are available for consumers; the default UI uses glide.
- `src/design/index.ts`: typed source-level export surface; not yet published on npm.
- GlassButton: default, primary and ghost; sm/md/lg; disabled.
- GlassCard: default, subtle and elevated.
- Storybook 9: controls, autodocs, accessibility panel, light/night toolbar, interactive sidebar and visual token catalog.
```sh
npm run storybook
npm run build-storybook
```
Open http://localhost:6006 locally. CI compiles both application and catalog; browser rendering, keyboard navigation and a11y panel results need manual verification. Historical builds use npm install until versioned lockfiles are available.

## Component Library & Playground (v0.5)
- GlassInput (label, hint, error), GlassDropdown (native select), GlassTabs (arrow keys, Home/End), GlassModal (native dialog), GlassDialog (confirmation), GlassToast (dismissible notifications), GlassCommandPalette (search and keyboard shortcuts).
- Playground in workspace navigation and Storybook: live title, glass variant, blur and scoped theme, JSX preview and copy, demo overlays.
- Ctrl/⌘+K opens commands when Playground is active. The generated JSX is a starting snippet, not a complete application.
- Test keyboard focus restoration, native dialogs, command search, tabs, clipboard, mobile, contrast and reduced motion in a browser. Unit tests cover pure command search and toast queue, not UI behavior.
- v0.5 is a stacked PR targeting release/v0.4.0 until that PR is merged; retarget to main after v0.4 merges. Do not delete the base branch before retargeting.

## Theme regression fixes (v0.4.1)
The Storybook toolbar and Sidebar share one global theme. Nearest light/night tokens define primary-button foreground, mobile sidebar surface and positive trend colors; the switch appearance follows its ARIA state. The interactive collapsed story replaces the former fixed night story so both theme controls remain usable. Run `npm run build-storybook`, `npx playwright install chromium`, then `npm run test:browser` to validate the four Sidebar stories and nested theme contrast/surface in Chromium. CI also checks normal-text contrast mathematically. Safari and real-device visual review remain manual.

## Copilot review fixes (v0.5)
GlassInput preserves caller aria-invalid and merges/deduplicates external aria-describedby IDs with its local hint/error ID. GlassToast portals to document.body, outside transformed and scrollable page sections; it inherits the nearest light/night scope (including live class changes) or accepts an explicit theme. Command palette scrolls the active result within its own list without stealing search focus. Browser regression tests cover these behaviors and the nested Playground palette.
