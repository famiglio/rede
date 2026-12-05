# Architecture

rede is a plugin of skills and rules for AI agents, with a standard for people on each topic. This document explains how the repository is organized, how each agent loads it, and what the checks enforce.

## Topics

The unit of rede is a **topic**, such as `configuring-eslint` or `writing-commit-messages`. One topic has a skill and a standard with the same name, and optionally a rule and a Copilot file named after the policy:

| File                                           | Reader  | Role                                        | Required                |
| ---------------------------------------------- | ------- | ------------------------------------------- | ----------------------- |
| `skills/<name>/SKILL.md`                       | Agents  | The steps of a task                         | Yes                     |
| `standards/<name>.md`                          | People  | The same topic, with correct and bad ways   | Yes                     |
| `rules/<topic>.md`                             | Agents  | A policy that applies while the agent works | No                      |
| `.github/instructions/<topic>.instructions.md` | Copilot | Applies a rule with globs to matching files | When the rule has globs |

A skill holds the procedure. A rule holds only the policy, and names its skill for the commands, such as "Use the `writing-commit-messages` skill", because Claude Code does not load `rules/`.

## Folders

| Path                        | What it holds                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `skills/<name>/`            | `SKILL.md`, and optionally `references/` (one task per file) and `assets/` (files to copy)                   |
| `rules/`                    | One rule per file, with the `trigger` that says when it applies                                              |
| `standards/`                | One standard per topic, and `README.md`, the index for people                                                |
| `templates/`                | The templates of a standard, a skill, a reference, and a rule, and `labels.txt`, the labels of the standards |
| `docs/`                     | Internal documents of the repository, such as this one                                                       |
| `scripts/lint-standards.ts` | The check of the topics against the templates                                                                |
| `.claude-plugin/`           | The Claude Code plugin, `rede`, and the `famiglio` marketplace                                               |
| `.antigravity-plugin/`      | The Antigravity plugin                                                                                       |
| `plugin.json`               | The plugin manifest of the Agent Plugins schema                                                              |
| `AGENTS.md`                 | The entry point for agents that read it, such as GitHub Copilot                                              |
| `.github/`                  | Copilot instructions, workflows, issue and pull request templates, and Renovate                              |
| `.config/`                  | The configuration of CSpell, with the project words, and of Lefthook                                         |
| `assets/`                   | The plugin icons                                                                                             |

## Skills

A skill follows the [Agent Skills specification](https://agentskills.io/specification). `SKILL.md` starts with a frontmatter: `name`, `description`, `license`, optional `compatibility`, and `metadata` with `author` and `category`. Agents read only `name` and `description` at the start, so the description says what the skill does and when to use it.

A skill with several independent tasks keeps `SKILL.md` short: the prerequisites, the rules that always apply, and a "Choose the task" list. Each task is in `references/<task>.md`, which starts with one `# ` title and a sentence that says when to read it. The agent reads a reference only when it needs it.

Skills name each other in prose, such as "the `managing-secrets` skill", instead of linking to rules.

### Names

A skill name is kebab-case, up to 64 characters, and equal to its folder. It starts with a gerund, the form that [Anthropic recommends](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#naming-conventions), followed by what it acts on:

- `configuring-<tool>` sets up a tool, such as `configuring-eslint`.
- `writing-<thing>` writes code or files, such as `writing-dockerfiles`.
- Other verbs fit other tasks, such as `securing-github-actions`, `testing-with-vitest`, or `publishing-to-npm`.

The `# ` title of `SKILL.md` is the name in title case, such as `# Configuring ESLint`. Names never contain `anthropic` or `claude`. In Claude Code, a skill appears as `/rede:<name>`. The standard of a topic uses the same name.

## Rules

A rule is named after the topic it constrains, with a noun in kebab-case, such as `commit-messages`, `supply-chain`, or `file-names`. This is the form of the Claude Code docs ("a descriptive filename like `testing.md` or `api-design.md`"), and of the Antigravity docs. Its Copilot file, if any, has the same name.

A rule has a frontmatter with `description` and `trigger`:

| Trigger          | Applies                                    |
| ---------------- | ------------------------------------------ |
| `always_on`      | In every session                           |
| `glob`           | To files that match `globs`                |
| `model_decision` | When the agent decides that it is relevant |
| `manual`         | Only when a person asks for it             |

## How agents load the plugin

| Agent          | What it loads                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code    | The skills, through `.claude-plugin/`. It does not load the rules: a rule's skill carries the same policy.                        |
| Antigravity    | The skills and the rules, through `.antigravity-plugin/`.                                                                         |
| GitHub Copilot | `AGENTS.md`, `.github/copilot-instructions.md` for the rules without globs, and `.github/instructions/` for the rules with globs. |
| Other agents   | `AGENTS.md`, which links to the rules.                                                                                            |

## Checks

| Command                | What it checks                                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint:check`      | ESLint, Prettier, CSpell, and `lint:standards`                                                                                |
| `pnpm lint:standards`  | Each skill, reference, rule, and standard against its template: frontmatter, names, links, sections, index, and Copilot files |
| `pnpm validate:plugin` | The plugin, with the Antigravity and Claude Code validators                                                                   |

`lint:standards` also enforces the links between the files of a topic: every skill has a standard, every rule names an existing skill and has a Copilot entry, every reference is linked from its `SKILL.md`, and every standard is in `standards/README.md`. In a pull request, CI runs it with `--base`, and warns when a skill or rule changed but its standard did not.

Lefthook runs ESLint, Prettier, and CSpell on the staged files before each commit, and Commitlint on the message. On GitHub, the `Lint` and `PR title` checks must pass, and a person squash-merges each pull request into `main`.

## Change the architecture

Update this document in the same pull request as the change. For a change that is hard to reverse, also record an ADR under `docs/adr/`, with the `writing-adrs` skill.
