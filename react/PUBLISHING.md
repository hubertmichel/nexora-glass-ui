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
4. Review the stage ID, version, tag and archive using your authenticated npm account. Approve with 2FA only when ready. Create the tag and release pointing to the exact reviewed source commit. Verify the registry version and install the actual package in a clean consumer.
5. The workflow never calls direct npm publish, never approves a stage, and never modifies dist-tags independently. The intended stage uses latest only upon maintainer approval. No automatic provenance claim: the GitHub repository is private.

Docs: https://docs.npmjs.com/trusted-publishers/ and https://docs.npmjs.com/staged-publishing/.
