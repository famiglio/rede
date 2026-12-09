---
name: bootstrap-node-project
description: Create a Node.js and TypeScript project with pnpm and the Famiglio tools, or bring a young one up to the node-projects standard - package.json fields, .nvmrc and packageManager, the spellbook configurations for ESLint, Prettier, CSpell, EditorConfig, Commitlint, czg and VS Code, strict TypeScript presets for the source, the build and the tests, Vitest, the standard script names, and Lefthook hooks. Use when the user creates a Node.js library, app or command-line tool, runs pnpm init, or asks to add the missing checks, scripts or TypeScript configuration to a Node.js project.
license: MIT
compatibility: Requires Node.js 24 or later, pnpm 12 and Git.
metadata:
  author: famiglio
  standard: node-projects
---

# Bootstrap Node Project

Set up a Node.js project with the same tools and script names as every Famiglio project, as the node-projects standard says. It runs the spellbook skills, one tool at a time. A new repository starts with the `bootstrap-repository` skill, which calls this one.

<!-- famiglio:requirements:start node-projects -->
<!-- Copied from the node-projects standard by `pnpm sync:skills`. Do not edit. -->

- **NP-1** (must) Pin Node.js in `.nvmrc` and `engines`, and pnpm in `packageManager` (RB-4).
- **NP-2** (must) Set `"type": "module"`; mark an app `"private": true`; and mark a command-line tool `"private": true` unless it is intended for publication.
- **NP-3** (must) Set up the shared configurations from the spellbook packages, instead of copying configuration files from another project (QC-3).
- **NP-4** (must) Extend a `@famiglio/typescript-config` preset: a `check/` preset in `tsconfig.json`, a `build/` preset in `tsconfig.build.json` for a project that compiles, and a `check/` preset followed by one `test/` preset in `tests/tsconfig.json` (TS-1).
- **NP-5** (must) Have the scripts of the quality checks (QC-1), `lint:types`, and `build` when the project builds, named as the naming standard says.
- **NP-6** (must) Test with Vitest, in `tests/` (TT-6, TT-7).
- **NP-7** (should) For a library, declare `exports`, `files`, `license` and `repository` in `package.json` from the start.

<!-- famiglio:requirements:end -->

## Steps

1. **Ask the user** for the name and the kind of project: a library that others install, or an app or command-line tool. Check the tools:

   ```sh
   node --version
   pnpm --version
   ```

   For a project with several packages, use the `bootstrap-monorepo` skill instead. **Root setup entry point (for `bootstrap-monorepo`):** when setting up the repository root of a monorepo, start here and run steps 2, 3, 4, 7 (root scripts), and 8, skipping package-level steps 5 and 6; stop after step 8 instead of returning to package redirection.

2. **Create the project,** or read the existing `package.json`, `.nvmrc` and configuration files:

   ```sh
   node --version | sed 's/^v//' > .nvmrc
   pnpm init
   ```

3. **Complete `package.json`** (NP-1, NP-2):

   ```json
   {
     "name": "@scope/my-package",
     "version": "0.0.0",
     "description": "One sentence about what it does.",
     "type": "module",
     "license": "MIT",
     "engines": { "node": ">=24" },
     "packageManager": "pnpm@12.26.0"
   }
   ```

   Pin `packageManager` to the output of `pnpm --version`, and `engines` to the major version of `.nvmrc`. Remove the `main` and `test` placeholders of `pnpm init`. Add `"private": true` to an app or a command-line tool. For a library, add `exports`, `files` and `repository` now (NP-7), with the `publish-package` skill.

4. **Set up the shared configurations,** each with its spellbook skill, never by copying files from another project (NP-3, QC-3):

   | Tool         | Skill                                                     |
   | ------------ | --------------------------------------------------------- |
   | EditorConfig | `spellbook-editorconfig`                                  |
   | ESLint       | `spellbook-eslint-plugin`                                 |
   | Prettier     | `spellbook-prettier-config`                               |
   | CSpell       | `spellbook-cspell-config`                                 |
   | Commits      | `spellbook-commitlint-config`, then `spellbook-cz-config` |
   | VS Code      | `spellbook-vscode-config`, when the team uses VS Code     |

5. **Add TypeScript** (skip for monorepo root setup) with the `spellbook-typescript-config` skill (NP-4, TS-1). Install TypeScript 7 for `tsc` next to TypeScript 6, which ESLint loads (QC-5):

   ```sh
   pnpm add -D @famiglio/typescript-config @types/node \
     "@typescript/native@npm:typescript@7.1.0-beta" \
     "typescript@npm:@typescript/typescript6@^6.0.2"
   ```

   Then write a `tsconfig.json` with a `check/` preset, a `tsconfig.build.json` with a `build/` preset when the project compiles, and a `tests/tsconfig.json` with the `check/` preset followed by `@famiglio/typescript-config/test/vitest.json`.

6. **Add Vitest** (skip for monorepo root setup) and the first test in `tests/`, with the `add-tests` skill (NP-6, TT-6, TT-7).
7. **Name the scripts** as the table of the node-projects standard says (NP-5, QC-1, QC-2): `lint:check`, `lint:fix`, `lint:types`, `fmt:check`, `fmt:fix`, `lint+fmt:check`, `test`, and `build` when the project builds. Rename a `check`, `verify` or `ci` script that runs the same checks.
8. **Install the Git hooks** with the `configure-lefthook` skill (QC-11).
9. **Check** the project with the `run-quality-checks` skill:

   ```sh
   pnpm install --frozen-lockfile
   pnpm lint+fmt:check
   pnpm test
   ```

   Every command passes, and a commit with the message `bad message` is rejected by the `commit-msg` hook. Commit each step with the `commit-change` skill.
