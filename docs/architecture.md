# Architecture

rede is a plugin of skills and rules for AI agents, with a standard for people on each topic. This document explains how the repository is organized, how each agent loads it, and what the checks enforce.

## Topics

The unit of rede is a **topic**, such as `configure-eslint` or `writing-commit-messages`. One topic has a skill and a standard with the same name, and optionally a rule and a Copilot file named after the policy:

| File                                           | Reader  | Role                                        | Required                |
| ---------------------------------------------- | ------- | ------------------------------------------- | ----------------------- |
| `skills/<name>/SKILL.md`                       | Agents  | The steps of a task                         | Yes                     |
| `standards/<name>.md`                          | People  | The same topic, with correct and bad ways   | Yes                     |
| `rules/<topic>.md`                             | Agents  | A policy that applies while the agent works | No                      |
| `.github/instructions/<topic>.instructions.md` | Copilot | Applies a rule with globs to matching files | When the rule has globs |

A skill holds the procedure. A rule holds only the policy, and names its skill for the commands, such as "Use the `writing-commit-messages` skill", because Claude Code does not load `rules/`.

## Folders

| Path                            | What it holds                                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `skills/<name>/`                | `SKILL.md`, and optionally `references/` (one task per file) and `assets/` (files to copy)     |
| `skills/*/assets/*.template.md` | The templates of a skill, a reference, a rule, and a standard, in the skills that explain them |
| `rules/`                        | One rule per file, with the `trigger` that says when it applies                                |
| `standards/`                    | One standard per topic, and `README.md`, the index for people                                  |
| `prompts/<topic>/`              | Ready requests that start a job of one or more skills, and `README.md`, their index            |
| `docs/`                         | Internal documents of the repository, such as this one                                         |
| `scripts/lint-standards.ts`     | The check of the topics against their templates                                                |
| `.claude-plugin/`               | The Claude Code plugin, `rede`, and the `famiglio` marketplace                                 |
| `.antigravity-plugin/`          | The Antigravity plugin                                                                         |
| `plugin.json`                   | The plugin manifest of the Agent Plugins schema                                                |
| `AGENTS.md`                     | The entry point for agents that read it, such as GitHub Copilot                                |
| `.github/`                      | Copilot instructions, workflows, issue and pull request templates, and Renovate                |
| `.config/`                      | The configuration of CSpell, with the project words, and of Lefthook                           |
| `assets/`                       | The plugin icons                                                                               |

## Skills

A skill follows the [Agent Skills specification](https://agentskills.io/specification). `SKILL.md` starts with a frontmatter: `name`, `description`, `license`, optional `compatibility`, and `metadata` with `author` and `category`. Agents read only `name` and `description` at the start, so the description says what the skill does and when to use it.

A skill with several independent tasks keeps `SKILL.md` short: the prerequisites, the rules that always apply, and a "Choose the task" list. Each task is in `references/<task>.md`, which starts with one `# ` title and a sentence that says when to read it. The agent reads a reference only when it needs it.

Skills name each other in prose, such as "the `manage-secrets` skill", instead of linking to rules.

### Names

Task skills start with a verb in the imperative, guides with a gerund, rules use a noun for their topic, and standards share the name of their skill. [Naming](./naming.md) lists every form, and the [decisions](./adr/README.md) give the reasons.

## Prompts

A prompt is a ready request for an agent, in `prompts/<topic>/<task>.md`. A topic is a noun for a stage of the work, such as `setup` or `release`. The file starts with a frontmatter with `description` and `skills`, a block list of the skills that the prompt uses, then the request itself, with `<placeholders>` for the values the person gives. `prompts/README.md` lists every prompt by topic.

A person pastes a prompt or mentions its file, so prompts work in every agent. Claude Code also loads each prompt as a command, `/rede:<name>`, from the `commands` list in `.claude-plugin/plugin.json`, with an optional `argument-hint` in the frontmatter. A command and a skill share the `/rede:` namespace, so a prompt name is unique in `prompts/` and is not the name of a skill.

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

| Agent          | What it loads                                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code    | The skills, and the prompts as commands, through `.claude-plugin/`. It does not load the rules: a rule's skill carries the same policy. |
| Antigravity    | The skills and the rules, through `.antigravity-plugin/`.                                                                               |
| GitHub Copilot | `AGENTS.md`, `.github/copilot-instructions.md` for the rules without globs, and `.github/instructions/` for the rules with globs.       |
| Other agents   | `AGENTS.md`, which links to the rules.                                                                                                  |

## Checks

| Command                | What it checks                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint:check`      | ESLint, Prettier, CSpell, the types of `scripts/` (`lint:types`), `lint:standards`, and the plugin versions (`lint:versions`)         |
| `pnpm lint:standards`  | Each skill, reference, rule, standard, and prompt against its template: frontmatter, names, links, sections, index, and Copilot files |
| `pnpm validate:skills` | Each skill with skills-ref, the reference validator of the Agent Skills specification, installed by pnpm from `pylock.toml`           |
| `pnpm validate:plugin` | The plugin, with the Antigravity and Claude Code validators                                                                           |

`lint:standards` also enforces the links between the files of a topic: every skill has a standard, every rule names an existing skill and has a Copilot entry, every reference is linked from its `SKILL.md`, every `SKILL.md` stays under 500 lines and about 5000 tokens, and every standard is in `standards/README.md`, and every prompt names existing skills, has a unique name that no skill has, is in `prompts/README.md`, and is in the `commands` of `.claude-plugin/plugin.json`. In a pull request, CI runs it with `--base`, and warns when a skill or rule changed but its standard did not.

Lefthook runs ESLint, Prettier, and CSpell on the staged files before each commit, and Commitlint on the message. On GitHub, the `Lint` and `PR title` checks must pass, and `Skills` runs `validate:skills` on every pull request; and a person squash-merges each pull request into `main`.

## Change the architecture

Update this document in the same pull request as the change. For a change that is hard to reverse, also record a [decision](./adr/README.md), with the `write-adr` skill.
