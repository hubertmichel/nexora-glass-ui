# Nexora UI Kit — release notes

## 1.1.1 — Feedback Components (candidate)

- Add GlassSkeleton, GlassAlert and GlassTooltip to the core and root exports without new runtime dependencies.
- Finite loading animation with reduced-effects/reduced-motion support; textual alert severity and opt-in live announcements; accessible tooltip descriptions, keyboard dismissal and viewport-aware positioning.
- Add Storybook examples, positioning unit tests, browser regressions and installed-package type checks.
- Address post-merge Copilot review before staging: mount empty atomic live regions before announcements; bound oversized tooltips and support keyboard scrolling from their triggers.
- Preserve the released v1.1.0 demo. Candidate only until CI and maintainer approval.

## 1.1.0 — Advanced Components (released 2026-12-08)

- Six additional core exports: GlassDataTable, GlassBadge, GlassProgress, GlassAccordion, GlassTimeline and GlassEmptyState.
- Native table, details and progress semantics; keyboard sorting/paging; responsive table scrolling; text status labels.
- Typed API, Storybook examples, pure helper tests, browser regression tests and installed consumer declaration checks.
- No new runtime dependencies or breaking changes to existing exports.
- Released via stage-only OIDC run 48036814367 and maintainer approval; tag v1.1.0 points to 824f654f17b14175ecb09461b551d1ecdaf9d655. v1.0.1 demo preserved.

## 1.0.1 — Developer Experience & Trusted Publishing (released 2026-12-07)

- npm-first installation docs, React quick start and Vite/Next.js guidance.
- create-nexora supports registry mode without a local tarball, pinning the exact installed version; existing --package mode is preserved.
- Package homepage and discovery keywords.
- Stage-only OIDC workflow with explicit main-branch authorization, verified artifact ID, SHA-256 and existing-version guard. Human 2FA approval remains mandatory.
- No changes to the public React component API or stylesheet.

Released using GitHub Actions stage-only Trusted Publishing (run 47874780756) and maintainer approval. Tag v1.0.1 points to 641050f1e07959a6261293c6e9f0035fcf9facbc.

## 1.0.0 — First Stable Release (2026-12-07)

React 19, ESM-only typed UI kit: core controls, overlays, dashboard layouts, Theme Builder, scoped CSS, Vite/Next templates and MIT license. Published on npm by the maintainer after staging. GitHub release v1.0.0 points to da23ab7504d900285492fc1368121a0e2564c5bb. 
