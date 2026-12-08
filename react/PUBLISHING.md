# Nexora UI Kit — stage-only Trusted Publishing

Version 1.0.0 was published manually with npm staging and owner 2FA approval on 2026-12-07; GitHub release v1.0.0 points to da23ab7504d900285492fc1368121a0e2564c5bb. Keep the existing release immutable.

## Configure after this workflow is merged and a new release is ready

On npmjs.com, open nexora-glass-ui > Settings > Trusted publishing. Choose GitHub Actions:
- Organization or user: hubertmichel
- Repository: nexora-glass-ui
- Workflow filename: publish-npm.yml
- Environment: npm-production
- Allow staging only. Do not allow direct publication or dist-tag management.

In GitHub Settings > Environments create npm-production and restrict deployments to main, where the repository plan supports this. Enable required reviewers if available. A private repo may not support all protection rules; do not assume a GitHub approval gate exists. The npm stage approval with 2FA is mandatory regardless.

Create the npm trust only when ready to stage and approve the next actual release. New trust connections expire after two days without a first successful publish. Verify the setup by completing the next intended release, not by republishing 1.0.0. After verification, restrict token-based publishing access in npm settings. Never store npm access tokens in GitHub.

## Release procedure

1. Review and approve the changes and exact new stable version. Bump both package.json (workspace) and package-template.json (distribution); keep workspace private:true, distribution private:false, MIT license and notices.
2. Run Nexora npm release preflight and staging on main with stage=false (default), no registry writes. Review the tests, license evidence and checksum. Complete manual and rights reviews as appropriate.
3. When staging the specific release is approved, run the workflow on main with stage=true and the exact new version. The build job has read-only permissions. The separate staging job receives the exact verified tarball from the successful build, checks checksum, package metadata and registry state, and uses short-lived OIDC credentials. The job cannot run on pull requests, pushes, tags or other branches. Registry errors and published versions fail closed.
4. Review the stage ID, version, tag and archive using your authenticated npm account. Approve with 2FA only when ready. After approval, run the finalizer below to verify the public package and create the exact tag and release. Install the actual package in a clean consumer.
5. The workflow never calls direct npm publish, never approves a stage, and never modifies dist-tags independently. The intended stage uses latest only upon maintainer approval. No automatic provenance claim: the GitHub repository is private.

Docs: https://docs.npmjs.com/trusted-publishers/ and https://docs.npmjs.com/staged-publishing/.

## Finalize an approved release

The **Nexora finalize published release** workflow (`.github/workflows/finalize-release.yml`) is a separate manual, main-only operation. It never writes to npm, approves staging, needs OIDC, or installs package code.

1. Approve the staged package using the authenticated maintainer account and 2FA.
2. Open Actions → Nexora finalize published release → Run workflow (main).
3. Enter the exact public stable version and the ID of the successful staging run (from its URL). Leave artifact_id empty if there is exactly one matching, unexpired verified artifact. If several attempts uploaded artifacts, enter the ID of the verified artifact used by the successful stage job. Do not select preflight evidence or another run.
4. The read-only job verifies the manual staging run, successful verify/verify-transfer/stage jobs, main ancestry, artifact identity, exact manifest and SHA-256 of the tested tarball. It downloads the public npm tarball from the official registry, requires the requested version to be latest, and verifies byte length, SHA-256 and registry SHA-512 integrity (and SHA-1 when present).
5. Only after these checks can the isolated contents:write job create the tag at the staged source SHA and a stable GitHub Release with links and checksum evidence. Existing correct tags/releases are reused without edits only if the release contains exactly the same package version, source SHA, tarball SHA-256, staging-run link, artifact link and npm link. Missing, malformed, duplicate or conflicting verification records (including older manually created releases without these records), conflicting tags, drafts and prereleases fail closed. Use the same staging run and artifact on retries; investigate mismatches manually instead of automatically rewriting published release notes. No tag is moved or deleted. If tag creation succeeds but release creation fails, rerun with the same inputs to complete it.
6. If npm approval is pending, the artifact expired, registry data is unavailable, or GitHub token/repository tag permissions block creation, the workflow fails. Do not bypass these checks or substitute a rebuilt tarball. Investigate the evidence/permissions first. No additional long-lived secret is required for the intended workflow, but repository rules may limit GITHUB_TOKEN writes.

For the already staged v1.1.1 release, use version `1.1.1`, staging_run_id `48163251415`, and optionally artifact_id `16219496437`. The tag must point to `f7795f241cf1b64865830c4e93e5809ce6032021`, not the later finalizer implementation commit.

This workflow uses an explicit manual trigger after npm approval, rather than a polling job or a webhook. The staging workflow is unchanged. Pull requests execute the finalizer's offline tests only; release jobs are skipped.
