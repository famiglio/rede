---
name: bootstrap-node-project
description: Start a Node.js and TypeScript project with pnpm and the famiglio tools - package.json fields, .nvmrc, the spellbook configurations installed with sbx init, strict TypeScript, Vitest, the standard script names, Git hooks, releases, and a CI workflow. Use when creating a Node.js library, app, or command-line tool, or when adding the missing checks to a young Node.js project.
license: MIT
compatibility: Requires Node.js 22 or later, pnpm 10 or later, and Git. Tested with Node.js 26 and pnpm 12.
metadata:
  author: famiglio
  category: tooling
---

# Bootstrap Node Project

A new Node.js project starts with a pinned runtime, a lock file, and the checks that run before each commit and in CI. This skill puts the steps in order, and each step names the skill that holds the details. For several packages in one repository, use the `bootstrap-monorepo-with-pnpm` skill.

## Prerequisites

- Node.js and pnpm are installed: `node --version`, `pnpm --version`.
- The person has chosen the name and the kind of project: a library that others install, or an app or command-line tool.

## Procedure

1. **Create the project** in an empty Git repository:

   ```bash
   git init
   node --version | sed 's/^v//' > .nvmrc
   pnpm init
   ```

2. **Complete `package.json`:**

   ```json
   {
     "name": "@scope/my-package",
     "version": "0.0.0",
     "description": "One sentence about what it does.",
     "type": "module",
     "license": "MIT",
     "engines": { "node": ">=22" }
   }
   ```

   Add `"private": true` to an app. For a library, add `exports`, `files`, and the repository fields with the `publish-to-npm` skill. Remove the `main` and `test` placeholders of `pnpm init`.

3. **Install the spellbook configurations** for ESLint, Prettier, CSpell, EditorConfig, Commitlint, czg, Lefthook, and VS Code:

   ```bash
   pnpm dlx @famiglio/sbx init --auto --dry-run
   pnpm dlx @famiglio/sbx init --auto
   ```

   Read the dry run first. It creates `pnpm-workspace.yaml`, each configuration file, and the scripts, and installs the Git hooks. To set up the tools by hand, follow their `configuring-*` skills.

4. **Add TypeScript** with the `configure-typescript` skill: a `tsconfig.json` that extends a `@famiglio/typescript-config` preset, and `tests/tsconfig.json`.

5. **Add tests** with the `test-with-vitest` skill, and write the first test in `tests/`.

6. **Name the scripts** with the `naming-scripts` skill, and check them with the `run-quality-checks` skill:

   | Script       | Runs                                                  |
   | ------------ | ----------------------------------------------------- |
   | `lint:check` | ESLint, Prettier, CSpell, and `lint:types`, read-only |
   | `lint:fix`   | ESLint and Prettier fixes                             |
   | `lint:types` | `tsc`                                                 |
   | `test`       | `vitest run`                                          |
   | `build`      | The build, for a library or an app                    |

7. **Add the shared files** with their skills: `.gitignore` with `create-gitignore`, `.gitattributes` with `create-gitattributes`, and the README and license with `audit-repository`. Add dependencies with the `managing-dependencies-with-pnpm` and `secure-dependencies` skills.

8. **Set up releases** for a published package: Changesets with the `version-with-changesets` skill, or commitizen with the `version-with-commitizen` skill and `version_provider = 'npm'`.

9. **Add CI** with the `create-github-workflow` skill: `pnpm install --frozen-lockfile`, then `pnpm lint:check`, `pnpm test`, and `pnpm build`, each as its own step.

10. **Protect the default branch** with the `configure-branch-ruleset` skill, after the first push and the first pull request with passing checks.

## Verification

```bash
pnpm install --frozen-lockfile
pnpm lint:check
pnpm test
```

Every command passes, and a commit with a message such as `bad message` is rejected by the hook.
