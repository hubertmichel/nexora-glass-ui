# Nexora UI Kit — React Liquid Glass components

React 19, ESM-only, TypeScript declarations. Available on npm starting with 1.0.0. React and React DOM are peer dependencies. Nexora's original code is licensed under MIT (Copyright © 2026 Michel Hubert); the complete license accompanies the archive in LICENSE. Third-party components retain their respective licenses. The distribution manifest sets private:false as approved by the owner; the development workspace retains private:true. See the repository publishing runbook for release controls.

## Install from npm

In an existing React 19 app (Node.js 22.12+; Next.js 16 requires its own compatible Node version):

```sh
npm install nexora-glass-ui
```

React and React DOM 19 must be present in the host app. Vite users can import the stylesheet in `src/main.tsx` or `App.tsx`. Next.js App Router users should import it in `app/layout.tsx` and put state, effects and event handlers in a file marked `"use client"`.

## Local development / offline installation

From the repository's react directory:

```sh
npm install
npm run build:package
npm pack ./package-dist
# In an existing React 19 project:
npm install /absolute/path/to/nexora-glass-ui-<version>.tgz
```

```tsx
import { NexoraScope, GlassCard, GlassButton } from 'nexora-glass-ui/core';
import 'nexora-glass-ui/styles.css';

export default function Example() {
  return <NexoraScope theme="light"><GlassCard><GlassButton variant="primary">Hello Nexora</GlassButton></GlassCard></NexoraScope>;
}
```

The root entry exports all public APIs. Subpaths /core, /layouts and /theme provide narrower entry points; tree shaking depends on the consumer bundler. Explicitly import the stylesheet once. Wrap all components in NexoraScope. The packaged stylesheet is generated with .nexora-scope selectors, excludes the global Tailwind reset and body decoration, and namespaces animation names. Use theme='light' or theme='night' and effects='reduced' for opaque glass. You can apply themeVariables(draft) as inline style and background:var(--bg) for a custom theme. Alternatively load the output of exportThemeCss(draft) after nexora-glass-ui/styles.css and pass className="nexora-custom-theme" with the matching theme prop (light or night) to NexoraScope. Both root theme selectors have one-class specificity, so the later exported CSS wins through the normal cascade. Theme and effect state can be managed by the host; the legacy useTheme/useEffectsMode hooks modify document.body and localStorage and should only be used deliberately for standalone applications. The scope prevents library CSS leaking outside, not host CSS entering; it is not Shadow DOM. Toast portals are independently scoped under document.body and inherit light/night base appearance, not custom inline tokens or reduced-effects state.

## Create a standalone app

Starting with version 1.0.1, the CLI can scaffold directly from npm (use after that version is published):

```sh
npx --package nexora-glass-ui@1.0.1 create-nexora ./my-app --template vite
cd my-app
npm install
npm run dev
```

Use `--template next` for Next.js. The generated manifest pins the exact installed Nexora version. No dependencies are installed by the scaffolding command itself. For pre-release testing or offline/local archive usage, the existing explicit archive mode still works:

```sh
npx --no-install create-nexora ./my-app --package /absolute/path/to/nexora-glass-ui-<version>.tgz --template vite
cd my-app
npm install
npm run dev
```

Use --template next for Next.js App Router. In archive mode the CLI copies the tarball bytes into the generated project, including when the source is a symbolic link, refuses a nonempty destination, and does not install dependencies automatically. Next imports global CSS in app/layout.tsx, and interactive handlers belong in client components. The library emits "use client" boundaries. SSR support is limited to render-safe components; browser-dependent effects run after hydration.

## Verification

Run npm run build:package and npm run test:package. The latter packs the actual artifact, verifies its files, scaffolds independent Vite and Next.js projects in a temporary directory, installs the tarball, compiles both, typechecks the installed declarations with NodeNext and Node16 (skipLibCheck disabled), verifies symlink-safe scaffolding and relocation, and verifies Node ESM imports and server rendering. CI stores the tarball and quality reports. Run npm run test:api after the package build to verify public export names and root/subpath identity. Browser tests also exercise the compiled installed Vite consumer alongside unrelated host elements. See RELEASE-CHECKLIST.md in the repository for the publication gates. The existing source-based Playground snippet remains intended for the monorepo; use the imports above in external applications.

ESM only; CommonJS is not supported. Registry-mode scaffolding is tested before publication; actual registry installation of a new version is verified after publication.

## API map
| Entry | Main exports |
|---|---|
| `/core` | NexoraScope, GlassCard, GlassButton, GlassInput, GlassDropdown, GlassTabs, GlassModal, GlassDialog, GlassToast, GlassCommandPalette, Sidebar, StatCard, Avatar, PageHeading, Icon |
| `/layouts` | GlassDashboard, GlassWidget, GlassSplitView, GlassNavigation, GlassChart, layout models and persistence helpers |
| `/theme` | ThemeBuilder, theme presets, token generation, contrast, JSON/CSS import/export, legacy appearance hooks |
| `/styles.css` | Scoped component stylesheet (import once) |

## Migration from v0.9
Add NexoraScope around existing library components, including Next.js pages. The stylesheet no longer styles the host body, generic buttons or unscoped light/night classes. Replace global appearance hooks with host-controlled theme and effects props when embedding. The demo app retains its original stylesheet.

## Third-party notices
The tarball includes THIRD_PARTY_NOTICES.txt generated from the emitted JavaScript module inventory. React and React DOM are external peer dependencies. Original Nexora code is MIT; third-party code retains its own terms. See THIRD-PARTY-REVIEW.md in the repository for the remaining distribution review.

## Advanced components (1.1.0)

Import the new components from the root or `nexora-glass-ui/core`. No new dependencies are needed.

```tsx
import { NexoraScope, GlassCard, GlassDataTable, GlassBadge, type GlassDataColumn } from 'nexora-glass-ui/core';
import 'nexora-glass-ui/styles.css';

type Project = {id: string; name: string; completion: number};
const rows: Project[] = [{id:'1',name:'Atlas',completion:72}];
const columns: GlassDataColumn<Project>[] = [
  {id:'name',label:'Project',value:r=>r.name},
  {id:'completion',label:'Completion',value:r=>r.completion,render:r=><GlassBadge>{r.completion}%</GlassBadge>}
];

export default function App() {
  return <NexoraScope><GlassCard><GlassDataTable label="Projects" rows={rows} columns={columns} getRowId={r=>r.id} pageSize={10}/></GlassCard></NexoraScope>;
}
```

- GlassDataTable: client-side search, stable sorting, pagination, native table semantics and focusable horizontal scrolling. Provide unique row and column IDs, at least one column, and pure scalar value accessors; custom renderers affect display, not sorting/search. Opt out per column with sortable:false or searchable:false. Intended for bounded local datasets, not virtualization or server-side querying. Search, navigation and empty-state labels are customizable; the result-count message is currently English.
- GlassBadge: neutral, info, success, warning and error tones. Supply meaningful status text; never encode status by color alone.
- GlassProgress: labeled native progress element with finite clamped values; defaults to max=100.
- GlassAccordion: native details/summary; multiple items may remain open.
- GlassTimeline: ordered events, optional time/dateTime and textual status.
- GlassEmptyState: title, description and optional caller-provided action.

See Storybook Components/AdvancedComponents for examples. Existing APIs remain unchanged.

## Feedback components (1.1.1)

```tsx
import {GlassSkeleton, GlassAlert, GlassTooltip} from 'nexora-glass-ui/core';

<GlassSkeleton label="Loading projects" variant="card" lines={3}/>
<GlassAlert title="Approval required" tone="warning">Review this release.</GlassAlert>
<GlassTooltip label="Release policy" content="Only maintainers can approve releases."/>
```

- GlassSkeleton provides text, avatar and card placeholders. Set a meaningful loading label. Motion is finite (4.2 seconds) and disabled with reduced motion or reduced effects. Remove when the content is ready.
- GlassAlert uses visible severity text, optional action and caller-controlled dismissal. Static messages default to no live announcement; opt into polite or assertive announcements when appropriate. Live alerts mount an empty atomic region and insert the first message in a subsequent update; later message updates retain that region. Keep interactive actions outside the message. The caller manages removal and focus after dismissing.
- GlassTooltip uses a labeled native button and noninteractive text, linked through aria-describedby. Hover, focus or touch opens; Escape and outside pointer interaction dismiss. It flips between top and bottom, bounds its height to the available space and allows overflow scrolling using the pointer or Arrow keys, Page Up/Down, Home/End while focus remains on the trigger. Use a dialog or inline content for lengthy or essential explanations. It stays inside the nearest Nexora scope rather than using a portal; ancestors with overflow clipping or transformed coordinate spaces may constrain it. Do not put interactive content in tooltips; use GlassDialog for that. Avoid hiding essential information in a tooltip.

See Storybook Components/Feedback for examples. Existing APIs are preserved.
