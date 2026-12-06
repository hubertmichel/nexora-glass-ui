# Nexora Glass UI — v0.9 preview

React 19, ESM-only, TypeScript declarations. Private local tarball preview, not published on npm. React and React DOM are peer dependencies. No public licensing grant is made by this preview.

## Build and install

From the repository's react directory:

```sh
npm install
npm run build:package
npm pack ./package-dist
# In an existing React 19 project:
npm install /absolute/path/to/nexora-glass-ui-0.9.0.tgz
```

```tsx
import { GlassCard, GlassButton } from 'nexora-glass-ui/core';
import 'nexora-glass-ui/styles.css';

export default function Example() {
  return <GlassCard><GlassButton variant="primary">Hello Nexora</GlassButton></GlassCard>;
}
```

The root entry exports all public APIs. Subpaths /core, /layouts and /theme provide narrower entry points; tree shaking depends on the consumer bundler. Explicitly import the stylesheet once. It includes global reset, body and workspace rules inherited from the demo; use it in a dedicated Nexora application and review conflicts before adding it to an existing design system. Theme variables can be overridden inside light/night scopes.

## Create a standalone app

After extracting the packed library or installing it in a tools project, run:

```sh
npx --no-install create-nexora ./my-app --package /absolute/path/to/nexora-glass-ui-0.9.0.tgz --template vite
cd my-app
npm install
npm run dev
```

Use --template next for Next.js App Router. The CLI copies the tarball bytes into the generated project, including when the source is a symbolic link, refuses a nonempty destination, and does not install dependencies automatically. Next imports global CSS in app/layout.tsx, and interactive handlers belong in client components. The library emits "use client" boundaries. SSR support is limited to render-safe components; browser-dependent effects run after hydration.

## Verification

Run npm run build:package and npm run test:package. The latter packs the actual artifact, verifies its files, scaffolds independent Vite and Next.js projects in a temporary directory, installs the tarball, compiles both, typechecks the installed declarations with NodeNext and Node16 (skipLibCheck disabled), verifies symlink-safe scaffolding and relocation, and verifies Node ESM imports and server rendering. CI stores the tarball and quality reports. The existing source-based Playground snippet remains intended for the monorepo; use the imports above in external applications.

No npm registry publication, CommonJS support or license selection is included in this preview.
