# ADR 0003: Adopt the famiglio/spellbook agent skills

- **Status:** Proposed
- **Date:** 2026-12-08
- **Issue:** [#5](https://github.com/famiglio/rede-new/issues/5)
- **Related:** [ADR 0001: `.gitattributes`](0001-adopt-gitattributes.md), [ADR 0002: `.editorconfig`](0002-adopt-editorconfig.md)

## Context

This repository is new. It will need the usual JavaScript/TypeScript tooling: linting, formatting, spell checking, commit message rules, TypeScript configuration, and editor settings.

The famiglio organization maintains this tooling in [famiglio/spellbook](https://github.com/famiglio/spellbook) (MIT license) as `@famiglio/*` packages. The same repository publishes [agent skills](https://agentskills.io) in its `skills/` folder. A skill is a folder with a `SKILL.md` file (steps and rules), and optional `references/`, `assets/` and `scripts/`. Coding agents such as Claude Code, Codex, Cursor and GitHub Copilot load a skill when a request matches its description.

| Skill                         | Package                       | What it teaches the agent                                                 |
| ----------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| `spellbook-eslint-plugin`     | `@famiglio/eslint-plugin`     | Choose and extend the ESLint flat configs, and follow their rules         |
| `spellbook-prettier-config`   | `@famiglio/prettier-config`   | Configure Prettier and its plugins                                        |
| `spellbook-cspell-config`     | `@famiglio/cspell-config`     | Configure CSpell, add project words, fix spelling errors                  |
| `spellbook-commitlint-config` | `@famiglio/commitlint-config` | Check Conventional Commits with workspace scopes, write passing messages  |
| `spellbook-cz-config`         | `@famiglio/cz-config`         | Set up and customize the czg commit prompt                                |
| `spellbook-editorconfig`      | `@famiglio/editorconfig`      | Add, merge and update `.editorconfig`                                     |
| `spellbook-typescript-config` | `@famiglio/typescript-config` | Choose a `tsconfig` preset, write code its strict options accept          |
| `spellbook-vscode-config`     | `@famiglio/vscode-config`     | Add and update `.vscode/` settings and extension recommendations          |
| `spellbook-shared-spells`     | `@famiglio/shared-spells`     | Reuse shared ignores, import groups, commit types and workspace discovery |

Without these skills, an agent configures the tools from its general knowledge. It may pick different options than the `@famiglio/*` packages, miss required steps (for example, the pnpm `publicHoistPattern` for Prettier plugins), or write code that the spellbook ESLint rules reject (for example, file names that are not kebab-case or modules without an `@file` header). Each contributor's agent may also behave differently.

## Decision

Adopt all nine spellbook skills in this repository.

### 1. Install at project level, with the `skills` CLI

```sh
npx skills add famiglio/spellbook
```

The [`skills`](https://github.com/vercel-labs/skills) CLI writes the skills to `.agents/skills/`, which Codex, Cursor and most other agents read. It links them into the folders of agents that use their own location, such as `.claude/skills/` for Claude Code and `.openhands/skills/` for OpenHands. The links are relative symlinks inside the repository.

The CLI also writes `skills-lock.json`. For each skill, it records the source repository, the spellbook commit it was installed from, and a hash of its content.

We install at project level, not per user (`-g`), so every contributor and every agent gets the same skills without extra setup.

### 2. Commit the installed skills

`skills-lock.json`, the `.agents/skills/` folder and the agent folders that link to it (`.claude/skills/`, `.openhands/skills/`) are committed to the repository.

- Agents in fresh clones, CI and cloud sessions find the skills without running an install step.
- The skill content is reviewed in a pull request before agents use it. Skills include scripts that agents run (for example, `spellbook-editorconfig/scripts/add-editorconfig.mjs`), so they are treated like any other code that runs in the repository.
- The installed version is fixed until someone updates it on purpose.

### 3. Update on purpose, in a dedicated pull request

To update, run the install command again, and open a pull request with only the skill changes. The reviewer reads the diff of `SKILL.md` files and scripts before merging. The change to `skills-lock.json` shows which spellbook commit the update comes from. Skills are not updated as a side effect of other work.

### 4. Skills follow the packages

A skill describes how to use its package. When we adopt a `@famiglio/*` package, we use its skill to set it up. When the project stops using a package, we remove its skill. Skills for packages we have not adopted yet stay installed, so agents follow the spellbook way when they add that package.

### 5. Project files stay the source of truth

Skills tell agents how to create and change configuration. Once a file such as `.editorconfig` or `eslint.config.mjs` exists in this repository, it belongs to the project, and the project may change it. The `spellbook-editorconfig` skill states this rule itself: "The copied file belongs to the project."

## Consequences

### Positive

- Agents set up and change the tooling the same way the spellbook packages expect, with fewer review fixes.
- Every contributor's agent uses the same instructions, whatever agent they use.
- Agents also learn the rules that code must follow (ESLint rules, strict TypeScript options, commit message format), so they write code that passes checks the first time.
- Improvements to the skills reach this repository through a reviewed update.

### Negative

- The repository holds files it does not own. They add to the repository size and to update pull requests.
- The committed skills can fall behind the `@famiglio/*` package versions in use. A skill may then describe options that the installed package does not have, or miss new ones. Updating the packages and the skills together reduces this.
- Skills run with the agent's permissions, including their scripts. A bad upstream change would affect this repository once merged. Review of update pull requests is the control.
- Agents load skills by matching descriptions. An agent can still skip a skill. Reviews and CI checks remain necessary.

### Neutral

- [ADR 0002](0002-adopt-editorconfig.md) adds a hand-written `.editorconfig`. When we adopt `@famiglio/editorconfig`, the `spellbook-editorconfig` skill merges the package's file into ours and keeps our values. We review that merge in its own pull request.
- Installing the skills is a separate change, tracked after this ADR is accepted.

## Alternatives considered

- **No skills.** Rejected. Agents would configure the tooling from general knowledge, with results that differ from the `@famiglio/*` packages and between contributors.
- **Install per user (`-g`).** Rejected as the default. It depends on each contributor's setup and does not work in CI or cloud sessions. Contributors may still install skills globally for other projects.
- **Install at project level but do not commit (add to `.gitignore`).** Rejected. Each clone would need an install step, contributors could run different versions, and the content would not be reviewed before agents use it.
- **Install only some skills.** Rejected for now. The skills are small, load only when a request matches, and cover tooling this repository will need. We can remove a skill if a package is not adopted.
- **Write our own instructions in `CLAUDE.md` or `AGENTS.md`.** Rejected as the main mechanism. It would duplicate the spellbook skills and fall out of date. Project-specific instructions still go in those files.

## References

- [famiglio/spellbook](https://github.com/famiglio/spellbook) and its [skills README](https://github.com/famiglio/spellbook/tree/main/skills)
- [Agent Skills specification](https://agentskills.io/specification)
- [`skills` CLI](https://github.com/vercel-labs/skills)
