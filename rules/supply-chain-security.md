---
description: Protect dependencies and releases - committed lock files, frozen installs, approved build scripts, a release delay, audits, few dependencies, and provenance.
trigger: glob
globs: '**/package.json, **/pnpm-lock.yaml, **/pnpm-workspace.yaml, **/.npmrc'
---

# Supply Chain Security

## Rules

1. Commit the lock file. In CI, install with `pnpm install --frozen-lockfile`.
2. Allow install scripts only for packages you reviewed, in `allowBuilds` of `pnpm-workspace.yaml`.
3. Wait before installing brand-new versions: keep pnpm's `minimumReleaseAge`, and set Renovate's `minimumReleaseAge` longer.
4. Run `pnpm audit --audit-level=high` in CI. Fix the high and critical advisories, or write down why they do not apply.
5. Add a dependency only when the platform or an existing dependency cannot do the job. Remove unused ones.
6. Never commit build output or binaries, except intended assets.
7. Publish with provenance and trusted publishing (OIDC) when the registry supports it.
8. Public repositories have a `SECURITY.md` that explains how to report a vulnerability privately.

Use `skills/supply-chain-security/SKILL.md` for the commands.
