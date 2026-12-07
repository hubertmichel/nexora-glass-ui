# Nexora UI Kit 1.0.0 — proposed release notes

Nexora is a React 19 UI library inspired by Liquid Glass, with accessible controls, responsive layouts and configurable design tokens.

- Core: sidebar, cards, buttons, inputs, dropdowns, tabs, dialogs, command palette, toast notifications.
- Layouts: charts, widgets, dashboard builder, split views and nested navigation.
- Theme: configurable presets, CSS and JSON exports, scoped light/night appearance, reduced effects.
- Integration: ESM exports, TypeScript declarations, React peer dependencies, Vite and Next.js templates and local create-nexora CLI.
- Quality: unit and browser regression coverage, axe-core structural checks, gzip budgets, package and independent consumer validation.

Migration from v0.9: wrap library components in NexoraScope; import the scoped stylesheet once. Custom theme exports must follow the package stylesheet. The library scope does not isolate incoming host CSS.

Status: unpublished distribution preparation; the owner approved private:false for the distributable package. The version number is proposed; no public tag, release or npm publication has been made. The owner approved MIT on 2026-12-07; LICENSE and SPDX metadata accompany the distributable package. Third-party notices, manual accessibility checks, registry ownership and explicit public-distribution approval remain prerequisites.
