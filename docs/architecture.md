# Architecture

How rede is built: what each part holds, how a standard becomes skills, what keeps them in step, and how the plugin reaches projects. The decisions behind it are in the [ADRs](adr/); this page links to them instead of repeating them.

## Three parts, one source

| Part                               | For       | Holds                                                                     |
| ---------------------------------- | --------- | ------------------------------------------------------------------------- |
| [Standard](../standards/README.md) | People    | What Famiglio decided, why, and how to adopt it. The only source of rules |
| [Skill](../skills/)                | Agents    | The steps of one task, derived from one standard                          |
| `AGENTS.md`                        | A project | The `must` requirements of the standards that the project adopted         |

A convention with no steps to run, such as how to write a commit message, lives only in its standard. A skill exists only when there are steps (DOC-11). [ADR 0006](adr/0006-standards-first-model.md) records this model and why rules and prompts were removed.

## Folders

| Path                                                                                           | What it holds                                                                                                                                            |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `standards/`                                                                                   | One standard per topic, named with nouns, such as `git-commits.md`, and the index of principles, `README.md`                                             |
| `skills/<name>/`                                                                               | One skill per task, named with a verb, such as `commit-change`: `SKILL.md`, and `references/`, `assets/` and `scripts/` when it needs them               |
| `hooks/`, `hooks.json`                                                                         | The `SessionStart` update-check hook (`hooks/check-update.ts`) and its host manifests (`hooks/hooks.json` for Claude Code, `hooks.json` for Antigravity) |
| `docs/adr/`                                                                                    | The architecture decision records, numbered in order (DOC-6)                                                                                             |
| `scripts/`                                                                                     | Wrappers that run the scripts of the skills, and their tests                                                                                             |
| `.claude-plugin/`, `.antigravity-plugin/`, `.codex-plugin/`, `.agents/plugins/`, `plugin.json` | The plugin manifests                                                                                                                                     |
| `assets/`                                                                                      | The plugin icons                                                                                                                                         |
| `.agents/skills/`, `.claude/skills/`                                                           | The `spellbook-*` skills that this repository uses, installed from famiglio/spellbook. They are not part of the plugin                                   |
| `.github/`                                                                                     | The CI workflows, the issue forms, the pull request template, the ruleset and the Renovate configuration                                                 |
| `.coderabbit.yaml`, `.coderabbit/`                                                             | The CodeRabbit review settings, which review every change against the standards and the ADRs (PR-13)                                                     |
| `.config/`                                                                                     | The CSpell and Lefthook configurations                                                                                                                   |

## From a standard to its skills

A standard follows one template: frontmatter, then Decision, Why, Requirements and Adopt it (DOC-2). Each requirement has an ID made of the prefix of the standard and a number, such as `CM-6`, and one level, from `must` to `may` (DOC-3). IDs are never renumbered or reused (DOC-4), because skills, reviews and `AGENTS.md` files cite them.

A skill is written by hand, because an agent needs commands and checks that a standard for people does not hold. It is tied to its standard in three ways:

1. **`metadata.standard`** in the frontmatter of `SKILL.md` names the source standard (DOC-5), and the `skills` list in the frontmatter of the standard names its skills.
2. **The steps cite requirement IDs** instead of restating the rules.
3. **The requirement block:** `pnpm sync:skills` copies every requirement of the standard, word for word, between the `famiglio:requirements` markers of the skill ([ADR 0007](adr/0007-requirement-block-in-skills.md)). A skill installed without the `standards/` folder still holds the rules it cites, and the copy cannot drift: it is generated.

The `write-standards` and `write-skills` skills hold the steps to write both. They ship in the plugin, because projects write their own standards and skills the same way.

## What keeps them in step

| Check                  | What it checks                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm lint:standards`  | The frontmatter, the sections, the requirement IDs and levels, and the links of every standard                                             |
| `pnpm lint:skills`     | The name, description and steps of every skill, its source standard, the IDs it cites, and that its requirement block matches the standard |
| `pnpm validate:plugin` | The plugin, as Claude Code and Antigravity load it                                                                                         |
| `pnpm test`            | The scripts, with Vitest                                                                                                                   |

A change to a standard fails `lint:skills` until `pnpm sync:skills` runs, so the pull request that changes a rule also updates every skill that applies it. CI runs every check on every pull request, and the ruleset of `main` requires them (BP-4).

The scripts behind `lint:standards`, `lint:skills` and `sync:skills` live in the `check-standards` and `check-skills` skills, and `apply-repository-settings.ts` in `configure-branch-ruleset`. Each skill holds the only copy, so a project that installs the plugin runs the same checks. The files in `scripts/` are small wrappers that import them, instead of symlinks, so they work on Windows.

## The plugin

The repository is the plugin. Each agent reads its own manifest, and all of them load the skills from `skills/`:

| Manifest                           | Read by                                           |
| ---------------------------------- | ------------------------------------------------- |
| `.claude-plugin/plugin.json`       | Claude Code                                       |
| `.claude-plugin/marketplace.json`  | Claude Code, which installs `rede@famiglio`       |
| `.antigravity-plugin/plugin.json`  | Antigravity                                       |
| `.codex-plugin/plugin.json`        | OpenAI Codex                                      |
| `.agents/plugins/marketplace.json` | OpenAI Codex, which installs `rede@famiglio`      |
| `plugin.json`                      | Agents that follow the Agent Plugin specification |

The plugin ships skills and one optional `SessionStart` update-check hook: no rules, no prompts and no commands. A skill that runs other skills, such as `bootstrap-repository`, is already a `/rede:<skill>` command. The skills that configure a tool through a `@famiglio/*` package, such as `spellbook-eslint-plugin`, come from spellbook instead ([ADR 0003](adr/0003-adopt-spellbook-skills.md)).

On session startup, `hooks/check-update.ts` (registered in `hooks/hooks.json` for Claude Code and root `hooks.json` for Antigravity) checks both the installed plugin version against the latest GitHub release of `famiglio/rede` (cached for 24 hours, with a 15-minute backoff on network errors) and the project's adopted standards in `docs/standards/README.md` against the installed plugin version. It fails open on every error and can be turned off with `REDE_DISABLE_UPDATE_CHECK=1`.

## How a project uses rede

1. A person installs the plugin, as the [README](../README.md#install-the-plugin) says.
2. The `adopt-famiglio` skill asks which standards to adopt (AG-9). Its script copies each one unchanged to the project's `docs/standards/`, with its links pointed to the rede release tag (AG-7), and writes their `must` requirements in the "Always" section of `AGENTS.md`, between the `famiglio:always` markers (AG-3).
3. The project records its departures in `docs/standards/<id>.local.md`, never in the copies (AG-8). CodeRabbit reviews the project against `docs/standards/*.md`.
4. Agents read `AGENTS.md` at the start of every session, and load a skill when a request matches its description.

A new release of rede updates the copies when `adopt-famiglio` runs again: the text between the markers is replaced, and the rest of `AGENTS.md` is kept.

## Releases

Rede follows the [releases](../standards/releases.md) standard. The names of the standards and skills are frozen after 0.4.0, until 1.0: a rename after that goes in the release notes ([ADR 0006](adr/0006-standards-first-model.md)). A person tags and publishes each release (RL-15, AG-10), as [releasing](releasing.md) says.
