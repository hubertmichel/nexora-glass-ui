# Nexora Glass UI — v0.2.0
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
The default branch's existing Pages source publishes v0.1. After PR review, merge, select Settings → Pages → Source → GitHub Actions and manually run the Nexora Pages workflow on main. The workflow builds v0.2 at the site root and keeps v0.1 at /v0.1/. Subsequent main pushes deploy automatically. No secrets or backend are necessary; demo data is fictional. Do not select branch publishing for the React build.
## Manual checks
Desktop and mobile: expand/collapse, Escape, fold Projects, filter a project, open messages and verify unread counter, change theme and reload, tab through controls, verify reduced-motion preference. Check Safari and Chromium. Unit tests cover the state reducer, not browser rendering.
