---
description: Lay out a pnpm monorepo with Turborepo and Changesets, or turn a single-package repository into one.
argument-hint: '<apps> <packages> <code to move>'
skills:
  - bootstrap-monorepo-with-pnpm
  - configure-turborepo
  - version-with-changesets
  - run-quality-checks
---

# Start a monorepo

Set up this repository as a pnpm monorepo.

- Apps: `<apps, or none>`
- Packages: `<packages, and which are published>`
- Existing code to move: `<paths, or none>`

Do these steps in order:

1. Lay out the workspace with the `bootstrap-monorepo-with-pnpm` skill. Move existing code with `git mv`, so its history stays.
2. Run and cache the tasks with the `configure-turborepo` skill.
3. If a package is published, set up release notes with the `version-with-changesets` skill.
4. Run every check from the root with the `run-quality-checks` skill.

When you finish, show me the tree of `apps/` and `packages/`, and the commands to build and test one package.
