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
- Obtain explicit approval of license, third-party notices and public distribution.
- Configure npm trusted publishing from an approved GitHub Actions workflow/environment, restricted to the official release. Review provenance and registry permissions. Do not store long-lived publish tokens in source.
- Only after approval, remove private:true from the distribution manifest, set the agreed license and final name, prepare release notes, create a version tag and GitHub release, then publish. This candidate intentionally has no npm publish workflow or public release/tag.
- Download the tested tarball from the private CI quality artifact and inspect its contents/checksum. Do not publish the RC tarball accidentally.
