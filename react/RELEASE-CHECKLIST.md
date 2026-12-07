# Nexora UI Kit — release candidate checklist

## RC.1 automated gates
- Application TypeScript, unit and Chromium regression suites.
- App bundle budgets and axe-core structural gates (not a complete WCAG audit).
- ESM library build, extracted scoped stylesheet, declaration rewriting.
- Public runtime export contract: root and three subpaths, reference identity.
- Pack tarball, CLI relocation, Vite and Next.js consumer builds, NodeNext/Node16 typechecks, SSR.
- Installed consumer browser checks for scoped CSS, host styles, toast portal and exported custom night theme cascade.

## Before public 1.0.0
- Review final CI reports, browser screenshots and unresolved review threads.
- Perform manual Safari, physical mobile, keyboard and screen-reader testing.
- Review scoped CSS in representative hosts; scope is not a Shadow DOM. Existing host global CSS can still affect Nexora descendants. Toasts use a separate body portal with base appearance only; custom token overrides are not automatically copied.
- Decide final package name and verify ownership/availability on the npm registry. This candidate uses the local name nexora-glass-ui; availability is not asserted.
- MIT license approved by the owner on 2026-12-07. Review third-party notices and obtain explicit public-distribution approval.
- Configure npm trusted publishing from an approved GitHub Actions workflow/environment, restricted to the official release. Review provenance and registry permissions. Do not store long-lived publish tokens in source.
- The owner approved private:false for the distribution manifest only. Retain private:true in the development workspace. Only after separate publication approval, retain MIT license and confirm final name, create the approved version tag and GitHub release, then publish. This candidate intentionally has no npm publish workflow or public release/tag.
- Download the tested tarball from the private CI quality artifact and inspect its contents/checksum. Do not publish the RC tarball accidentally.

## Unpublished 1.0.0 preparation
- The versioned distribution artifact and proposed release notes are prepared; the API contract checks private:false in the distribution, private:true in the workspace, and version 1.0.0.
- CI records an unauthenticated registry lookup via npm run check:registry. A 404 only means no public entry was found. If the registry is unavailable, the result is unknown, not available.
- No publish workflow is enabled. MIT is selected and included in repository and distribution. Do not publish or stage until the owner explicitly approves the final name, public distribution and registry publishing configuration. CI verifies the SPDX metadata and exact LICENSE contents in both installed consumer packages.

## Publishing runbook
See PUBLISHING.md for the approval and identity gates. The package smoke report includes the SHA-256 of the tested tarball; verify it after downloading. The approved publishable artifact must be rebuilt and retested.

## Evidence for remaining reviews
CI generates dependency-licenses.json and bundled-licenses.json and packages THIRD_PARTY_NOTICES.txt. Review these reports and generated/virtual modules, CSS/assets and license terms using THIRD-PARTY-REVIEW.md; review is not yet signed off. Record actual manual checks using ACCESSIBILITY-MANUAL.md; none is marked as passed. Publication remains prohibited until approved.

## Read-only npm preflight
- Run the Nexora npm preflight workflow on the approved ref; review release-preflight.json and the archived evidence. The workflow verifies the exact tested archive, SHA-256, metadata and notices, without registry-write permissions or OIDC credentials.
- Registry availability is informational, not proof of ownership. Initial staging of a new package creates a public placeholder and must be separately authorized. Manual reviews and trusted-publisher configuration remain pending.

## Subsequent releases
The initial version 1.0.0 was accepted by the owner (issue #18), published via npm staging and released on GitHub on 2026-12-07. The preceding sections record initial-release preparation. See PUBLISHING.md for the current stage-only workflow. Bump both version manifests, review the new release, run preflight and explicitly authorize staging on main. Never reuse 1.0.0. npm Trusted Publisher settings and actual OIDC staging still require verification. The npm 2FA approval remains separate.
