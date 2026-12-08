# Nexora UI Kit — development and version history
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
Install generates package-lock.json locally; this repository does not yet track a lockfile. CI uses npm install.
## Current release
The 1.0.0 stable version is published on npm. Version 1.0.1 is published; this branch prepares 1.1.0 (Advanced Components). See PACKAGE.md for consumer setup. The older version-specific sections below record historical states, not the current publication status.

## Architecture
- `src/components/Sidebar.tsx`: controlled sidebar, typed props, project accordion and theme switch.
- `src/components/Glass.tsx`: reusable GlassCard, StatCard, Avatar, GlassButton and PageHeading.
- `src/components/Views.tsx`: five example views with mock data.
- `src/model.ts`: typed workspace state and pure reducer, covered by Node unit tests.
- `src/useTheme.ts`: persisted local theme.
- `src/styles.css`: Tailwind and existing glass design tokens, responsive rules, reduced motion.
## GitHub Pages
GitHub Pages is already configured for GitHub Actions. After PR validation and merge, the workflow builds the current development version at the site root, pinned v0.9 at /v0.9/, pinned v0.8 at /v0.8/, pinned v0.7 at /v0.7/, pinned v0.6.1 at /v0.6/, pinned v0.5.2 at /v0.5/, pinned v0.4.1 at /v0.4.1/, original v0.4 at /v0.4/, Storybook at /storybook/, pinned v0.3 at /v0.3/, pinned v0.2 at /v0.2/, and static v0.1 at /v0.1/. Subsequent main pushes deploy automatically. No secrets or backend are necessary; demo data is fictional. Do not select branch publishing for the React build.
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
- PR #4 was validated and merged into the v0.4 release branch; PR #5 integrated v0.4.1 into main. PR #6 promotes v0.5 with both sets of Copilot fixes to main after CI validation.

## Theme regression fixes (v0.4.1)
The Storybook toolbar and Sidebar share one global theme. Nearest light/night tokens define primary-button foreground, mobile sidebar surface and positive trend colors; the switch appearance follows its ARIA state. The interactive collapsed story replaces the former fixed night story so both theme controls remain usable. Run `npm run build-storybook`, `npx playwright install chromium`, then `npm run test:browser` to validate the four Sidebar stories and nested theme contrast/surface in Chromium. CI also checks normal-text contrast mathematically. Safari and real-device visual review remain manual.

## Copilot review fixes (v0.5)
GlassInput preserves caller aria-invalid and merges/deduplicates external aria-describedby IDs with its local hint/error ID. GlassToast portals to document.body, outside transformed and scrollable page sections; it inherits the nearest light/night scope (including live class changes) or accepts an explicit theme. Command palette scrolls the active result within its own list without stealing search focus. Browser regression tests cover these behaviors and the nested Playground palette.

## CI and release integration
The build runner is pinned to Ubuntu 24.04 LTS for Playwright 1.56.1. CI executes 20 unit tests and 9 Chromium browser regression tests. Historical v0.4.1 and original v0.4 demos are preserved separately. The latest Storybook is at /storybook/. Safari and physical-device validation remain manual; dependency lockfiles remain a follow-up.

## Patch v0.5.1 (Copilot PR #6)
GlassToast keeps a polite, initially empty live region mounted separately from the visible viewport stack. New or updated success/info messages update the live region, errors retain role=alert, and dismissals do not announce surviving messages again. The Playground exports a complete TSX component intended for the src directory, with a CSSProperties type import and cast for the custom blur property. Unit tests compile a generated snippet with the project's TypeScript configuration; browser regression tests verify the live-region DOM lifecycle, not actual screen-reader speech. Manual screen-reader validation remains recommended.

## Patch v0.5.2 (Copilot PR #7)
The persistent-announcements Storybook fixture uses a monotonic ref counter instead of deriving IDs from the current queue length. Dismissal and clearing no longer reuse IDs. The new Playwright regression reproduces success → info → dismiss success → info, checks that the repeated announcement updates the live-region content and that the two info notifications can be dismissed independently. No production GlassToast API change is needed; Playground already uses an independent counter. The test verifies DOM behavior, not spoken output.

## Advanced Layouts & Dashboards (v0.6)
Open Builder in the workspace navigation, or Layouts/DashboardBuilder in Storybook. Four fictional templates cover SaaS, Analytics, Cloud Operations and AI Agents. GlassWidget supports desktop native drag-and-drop ordering, accessible move buttons and compact/wide sizes. On narrow screens widgets stack vertically; move buttons work on touch. GlassSplitView provides a pointer and keyboard-adjustable desktop divider (45–80%); small screens stack panels. GlassNavigation provides collapsible nested template groups. GlassChart offers interactive period selection with accessible text. The current template, order, size and divider are saved locally under nexora-dashboard-v1; switching templates resets the layout to that template's defaults. Invalid or unavailable storage falls back safely; no backend or live metrics. The latest stable v0.5.2 is archived at /v0.5/. Tests cover pure layout logic and browser interactions; manual Safari and actual assistive-technology testing remain necessary.

## Theme Builder (v0.7)
Open Themes in the sidebar or Design/ThemeBuilder in Storybook. Four presets (Light Glass, Night Glass, Ocean, Graphite) and editable accent, ink, background gradient endpoints, glass surface, opacity, blur, saturation, corner radius and CSS transition duration. Preset/base appearance selection replaces the draft. The preview is scoped; it does not change the workspace theme or portal colors. The draft persists locally under nexora-theme-builder-v1. JSON import validates the version and mode, normalizes supported values, bounds numeric tokens and rejects unsupported schema versions. CSS exports extend the existing Nexora stylesheet: import styles.css, then the exported CSS, and add the indicated light/night and nexora-custom-theme classes to the desired scope. JSON preserves the editable draft. Both formats support clipboard and file download. Button contrast is computed from solid foreground/background colors; sampled glass contrast is an approximation using alpha compositing at the gradient endpoints, not a WCAG conformance audit. Motion duration adjusts the CSS duration tokens, not the physical spring engine or reduced-motion settings. The corrected v0.6.1 demo is retained at /v0.6/. Safari and assistive-technology checks remain manual.

## Dashboard accessibility patch (v0.6.1, Copilot PR #9)
Chart period buttons expose the same visible label in their accessible name (for example Period 4: 22). Widget resize buttons expose the actual action, Wide or Compact, followed by the widget title; they are action buttons rather than toggles with changing labels. The persistent dashboard status region replaces a sequence-keyed child for each action, including repeated identical announcements. Two Chromium regressions verify visible/accessibility labels and repeated live-region DOM updates. Actual speech-input and screen-reader output still require manual validation.

### Theme Builder regression fixes
The JSON import textarea uses an explicit stable label and error description; validation rejects non-string modes without coercion. Exported CSS applies background and ink to the custom wrapper itself. Browser regressions check invalid-to-valid import and computed styles of an exported nested theme.

## Accessibility & Performance (v0.8)
- Keyboard: skip link, focus transferred to the active page on navigation, inactive sections inert; visited pages retain their state.
- Heavy Playground, Dashboard Builder and Theme Builder modules load on demand using React.lazy and Suspense.
- Settings > Glass effects: reduced effects use opaque fallback surfaces and turn off backdrop blur, decorative background and pointer highlights. Preference is saved locally. System reduced motion, reduced transparency (where supported), forced colors and unavailable backdrop-filter receive CSS/JS fallbacks.
- Pointer-light geometry reads and writes are batched once per animation frame and paused in hidden documents.
- Quality gate: axe-core audits five application views in light and night modes against WCAG 2.x A/AA tags. Explicit structural/name/ARIA rules block the CI; all detected violations and incomplete checks are recorded, including contrast for manual assessment. This is not WCAG conformance certification.
- Bundle budget (gzip, application before historical archives): initial HTML-referenced JS 150 KiB, total emitted JS 260 KiB, total CSS 45 KiB. Run npm run build then npm run test:budget. The initial measure includes HTML modulepreloads, not every possible runtime network request.
- Opt-in local diagnostics: append ?metrics=1 and listen for nexora:vital CustomEvents (LCP, CLS, INP via web-vitals). No network telemetry. Chromium lab report records available measurements; short sessions may not emit every metric. Lab values are not field p75 or an INP performance guarantee.
- Run npm run build and npm run build-storybook before npm run test:browser. CI uploads quality-reports (bundle budget and Playwright JSON with axe and lab vitals attachments) even when a check fails. Real assistive technology, Safari, physical devices, translucent contrast and performance on representative hardware remain manual checks.
- Expected suite: 44 unit tests and 33 Chromium tests. Previous v0.7 is retained at /v0.7/.

### Copilot review fixes (PR #12)
Each mounted page has an isolated error boundary. A failed lazy chunk leaves navigation and other views usable; the error view offers an explicit full-workspace reload, with an unsaved-changes warning, because React.lazy caches failed imports. Forced-colors active navigation uses matching system Highlight and HighlightText colors, including the Projects toggle. Two new browser regressions simulate a failed module request with subsequent recovery, and compare the active navigation colors against computed system colors.

## Packaging & Developer Experience (v0.9)
The separate library build emits ESM modules, React peer dependencies, CSS and TypeScript declarations in package-dist. The actual tarball is tested in independent Vite and Next.js projects. CLI scaffolds from a local tarball, with no overwrite or automatic installation. See PACKAGE.md for full installation and integration details. The package is private, not published to npm. CSS retains global demo styles; isolating them for arbitrary host applications and choosing a license/registry identity remain release decisions. CI archives the tarball and smoke report and preserves /v0.8/.

### Copilot review fixes (PR #13)
The CLI copies actual tarball bytes even if --package is a symlink. The integration test deletes the source archive and link, relocates the generated Vite project, then installs and builds it. A TypeScript-AST declaration postprocessor qualifies all relative declaration imports/exports with .js (including import types), validates resolution, and removes the extracted CSS side-effect reference from the declaration entry. The installed tarball is typechecked with NodeNext and Node16, strict mode and skipLibCheck disabled, in addition to the existing Bundler and Next.js checks.

## v1.0.0-rc.1
The library stylesheet is scoped to NexoraScope, without global Tailwind reset or document body rules; the demo stylesheet stays unchanged. Portal toasts have their own scope. The scope isolates outgoing CSS, not incoming host CSS; legacy global hooks and custom portal tokens have documented limitations. Runtime public API contract and three installed-consumer browser regressions add to the existing 77 tests (44 unit + 36 browser expected). Run build:package and test:package before test:browser so the consumer build exists. See PACKAGE.md and RELEASE-CHECKLIST.md. The candidate is private and no publication/tag is authorized by this branch.

### Copilot review fix (PR #14)
Root night token selectors now use :where(.nexora-scope).night, matching the single-class specificity of the base light and nested theme rules. A subsequent exported .nexora-custom-theme stylesheet can override the night preset by normal cascade order. A browser regression applies the actual Graphite export from the built library to the installed Vite consumer, checking accent, ink, gradient, opaque glass fallback and blur tokens, as well as neighboring host and light-scope isolation.

## v1.0.0 private release preparation
The private distribution manifest now targets 1.0.0. The API contract is unchanged from the validated RC1. CI queries the public npm registry without authentication or publication and records the result in quality-reports/npm-registry.json. A missing public record does not guarantee availability. See RELEASE-NOTES.md and RELEASE-CHECKLIST.md. MIT was approved by the owner on 2026-12-07. The repository and private tarball include the complete MIT license, and CI verifies metadata and installed license text. No public release/tag or npm publication is authorized; the package remains private. Third-party notices still require review.

## Distribution manifest approval
The owner approved private:false for the npm distribution manifest. The development workspace retains private:true. CI verifies both settings and packs/tests the publishable tarball locally. No npm publish or staging operation, public tag/release or repository visibility change is authorized.

## v1.0.1 — Developer Experience & Trusted Publishing
Registry-mode create-nexora scaffolding pins the installed package version; local tarball mode remains available. The packed archive is still installed and compiled in independent Vite/Next consumers. Updated npm-first docs and stage-only OIDC release workflow. The new npm version is not yet published; the initial v1.0.0 remains unchanged.

## v1.1.0 — Advanced Components
Six additive components in the core/root exports, examples in Storybook, unit tests and Chromium checks. See PACKAGE.md for usage, constraints and migration-free adoption. The new version remains a candidate until CI and the maintainer approve staging/publication.

## v1.1.1 — Feedback Components
Adds GlassSkeleton, GlassAlert and GlassTooltip. See PACKAGE.md and Components/Feedback in Storybook. Candidate until CI and maintainer approval.
