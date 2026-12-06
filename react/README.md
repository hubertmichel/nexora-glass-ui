# Nexora Glass UI — v0.3.0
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
The default branch's existing Pages source publishes v0.1. After PR review, merge, select Settings → Pages → Source → GitHub Actions and manually run the Nexora Pages workflow on main. The workflow builds v0.3 at the site root, the pinned v0.2 at /v0.2/, and the static v0.1 at /v0.1/. Subsequent main pushes deploy automatically. No secrets or backend are necessary; demo data is fictional. Do not select branch publishing for the React build.
## Manual checks
Desktop and mobile: expand/collapse, Escape, fold Projects, filter a project, open messages and verify unread counter, change theme and reload, tab through controls, verify reduced-motion preference. Check Safari and Chromium. Unit tests cover the state reducer, not browser rendering.

## Liquid Glass & Motion (v0.3)
- `src/motion/spring.ts`: bounded damped-spring integration, tested for convergence and retargeting.
- `useSpringIndicator`: animated selection capsule, tracking the active navigation item and accordion geometry via ResizeObserver.
- `useGlassLight`: pointer-local highlight on fine-pointer devices; no React rerenders per pointer frame.
- `useReducedMotion`: live reduced-motion preference. The indicator snaps to its destination and pointer tracking is disabled when requested.
- CSS layered translucency, specular rim, ambient shadow, responsive fallbacks and press/hover transitions. Inspired by Liquid Glass, not an optical refraction simulator.
- Test rapid selection changes, accordion folding during animation, keyboard navigation, resizing, touch and reduced motion in Safari/Chromium. Ten unit tests cover reducer and spring math, not browser rendering.
