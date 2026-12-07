# Nexora UI Kit

Liquid Glass-inspired React 19 components · TypeScript · MIT

[![npm version](https://img.shields.io/npm/v/nexora-glass-ui)](https://www.npmjs.com/package/nexora-glass-ui)

[Live demo](https://hubertmichel.github.io/nexora-glass-ui/) · [Storybook](https://hubertmichel.github.io/nexora-glass-ui/storybook/) · [npm](https://www.npmjs.com/package/nexora-glass-ui)

## Install

In a React 19 application with Node.js 22.12 or newer:

```sh
npm install nexora-glass-ui
```

```tsx
import { NexoraScope, GlassCard, GlassButton } from 'nexora-glass-ui/core';
import 'nexora-glass-ui/styles.css';

export default function App() {
  return (
    <NexoraScope theme="light">
      <GlassCard variant="elevated">
        <h1>Welcome to Nexora</h1>
        <GlassButton variant="primary">Get started</GlassButton>
      </GlassCard>
    </NexoraScope>
  );
}
```

## Features

- Frosted glass components, motion, light/night themes and reduced effects.
- Forms, dialogs, command palette, toasts, widgets and dashboard builder.
- Theme Builder with CSS and JSON exports.
- ESM and typed exports for core, layouts and themes; scoped CSS.
- Independent Vite and Next.js consumer builds and Chromium regression tests.

Use the explicit NexoraScope wrapper. Scoped CSS prevents outgoing library style leakage, not incoming host styles; portal toasts use separate base theme scopes. React and React DOM 19 are peers; no CommonJS support.

## Documentation

- [Installation, CLI, Vite and Next.js](react/PACKAGE.md)
- [Development and version history](react/README.md)
- [Release notes](react/RELEASE-NOTES.md)
- [Maintainer publishing runbook](react/PUBLISHING.md)

The initial 1.0.0 release was published on 2026-12-07. The repository is private; public consumers can use the npm package and live demo. The original standalone HTML/CSS/JS prototype remains at the root and is archived on Pages under /v0.1/.

## License

[MIT](LICENSE) — Copyright © 2026 Michel Hubert. Third-party dependencies retain their respective licenses.
