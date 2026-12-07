# Third-party review — 1.0.0

Nexora original source is MIT. This does not relicense third-party software.

The package uses React and React DOM as external peer dependencies. Consumers obtain them separately. Vite, TypeScript, Storybook, Playwright, axe-core, PostCSS, Tailwind and other development dependencies support development/build/test; web-vitals is used by the standalone demo. Do not equate every installed package with a redistributed module.

CI records the actual npm install tree in dependency-licenses.json and the emitted JavaScript module inventory in bundled-licenses.json. The latter is used to include THIRD_PARTY_NOTICES.txt in the tarball. Bundled npm modules without declared license metadata or readable license/notice text block the library build. Inspect actual license texts, virtual/generated modules, bundled CSS and other assets, and any source-map material before approving public distribution.

Limitations: npm metadata can be missing or inaccurate, and generated/virtual code may not be represented as node_modules modules. The automated reports support, but do not replace, a review of third-party rights. No legal-compliance certification or public distribution is asserted.
