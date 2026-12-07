# Nexora UI Kit 1.0.0 — proposed public publishing runbook

This is a proposal, not an enabled publishing workflow. The distribution manifest sets private:false, as explicitly approved; the development workspace remains private. No publication or staging is authorized.

1. MIT was explicitly approved by the owner on 2026-12-07. Obtain explicit owner approval of the final npm name, third-party notices and public distribution. Record manual Safari, physical mobile and assistive-technology validation.
2. Review the CI registry report. A 404 is not a reservation or guarantee of availability. If the package exists, verify ownership and write permissions before proceeding. An inconclusive network result requires another check.
3. Download the validated unpublished archive and compare its SHA-256 with package-smoke.json. The distribution is now publishable, but do not publish or stage it without separate explicit approval. Retain the approved MIT license and required third-party notices; rebuild and retest if the artifact changes. Keep the application workspace private.
4. Configure npm account 2FA and the current first-publication/staged-publishing process if the package does not exist. See https://docs.npmjs.com/trusted-publishers/ and https://docs.npmjs.com/cli/commands/npm-trust/. Existing-package ownership is required for npm trust commands.
5. For future Trusted Publishing, use the exact repository hubertmichel/nexora-glass-ui and a reviewed workflow (proposed publish-npm.yml) with a protected npm-production environment, where available. Configure the trust only after the actual workflow and environment exist. npm currently requires Node >=22.14 and npm >=11.5.1 for trusted publishing. Limit id-token:write to the authorized publish job on GitHub-hosted runners; do not store long-lived publish tokens. Private repository provenance is limited; verify before making a provenance claim.
6. Only after approval and validation of the publishable artifact, create the approved version tag and GitHub release and publish using the authorized registry identity. Verify the npm version/dist-tag and install in a clean consumer before announcing the launch.

No public release, tag, repository visibility change or npm publication is performed by this branch.
