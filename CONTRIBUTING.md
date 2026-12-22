# Contributing to SafeCity

## Branch strategy

- `main`: stable releases.
- `develop`: integration branch.
- `feature/SC-XXX-description`: new functionality.
- `fix/SC-XXX-description`: bug fixes.
- `chore/SC-XXX-description`: configuration and maintenance.
- `hotfix/SC-XXX-description`: urgent production fixes.

Create work branches from develop (hotfixes from main). Open pull requests into develop for normal changes. Release develop into main through a reviewed pull request. Backport hotfixes into develop.

## Commits and reviews

Use Conventional Commits, for example `feat(reports): add report creation`.
Link the corresponding task in the PR. Request at least one teammate review before merging. Do not push directly to main or develop. Branch protections must be configured separately in GitHub.

Every contributor should use their own Git account, understand and validate their changes, and document relevant AI assistance. Never commit credentials or personal data. Add tests when implementing business logic.

These initial conventions are subject to team ratification.
