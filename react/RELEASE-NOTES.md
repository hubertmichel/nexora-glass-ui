# Nexora UI Kit — release notes

## 1.0.1 — Developer Experience & Trusted Publishing (candidate)

- npm-first installation docs, React quick start and Vite/Next.js guidance.
- create-nexora supports registry mode without a local tarball, pinning the exact installed version; existing --package mode is preserved.
- Package homepage and discovery keywords.
- Stage-only OIDC workflow with explicit main-branch authorization, verified artifact ID, SHA-256 and existing-version guard. Human 2FA approval remains mandatory.
- No changes to the public React component API or stylesheet.

Before release: review CI, complete manual review, configure the GitHub environment and npm Trusted Publisher, stage the exact verified tarball, review and approve with 2FA. The candidate is not yet published.

## 1.0.0 — First Stable Release (2026-12-07)

React 19, ESM-only typed UI kit: core controls, overlays, dashboard layouts, Theme Builder, scoped CSS, Vite/Next templates and MIT license. Published on npm by the maintainer after staging. GitHub release v1.0.0 points to da23ab7504d900285492fc1368121a0e2564c5bb. 
