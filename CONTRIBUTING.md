# Contributing to Famiglio Rede

Thank you for helping improve Rede. By taking part, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

To report a security vulnerability, follow the [Security Policy](./SECURITY.md) instead of opening an issue.

## Before you start

Open an [issue](https://github.com/famiglio/rede/issues/new/choose) before you work on a new topic or a large change. You can send small fixes directly as a pull request.

Read the [architecture](./docs/architecture.md) to see how topics, skills, rules, and standards fit together.

## Set up the repository

You need the Node.js version in [`.nvmrc`](./.nvmrc) and [pnpm](https://pnpm.io/installation).

1. Fork the repository and clone your fork.
2. Install the dependencies, which also installs the Git hooks:

   ```bash
   pnpm install
   ```

3. Create a branch from `main`, such as `feat/<name>`, `fix/<name>`, or `docs/<name>`.

## Where to edit

Each topic has a standard and a skill with the same kebab-case name, and optionally a rule named after its topic:

| File                     | For                                         | Template                                                                         |
| ------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------- |
| `standards/<name>.md`    | People: the standard (required)             | [`standard.template.md`](./skills/writing-standards/assets/standard.template.md) |
| `skills/<name>/SKILL.md` | Agents: the steps of a task (required)      | [`skill.template.md`](./skills/writing-agent-skills/assets/skill.template.md)    |
| `rules/<topic>.md`       | Agents: a policy that applies while working | [`rule.template.md`](./skills/writing-agent-rules/assets/rule.template.md)       |

Keep a skill's supporting files in its folder, and link to them with relative paths:

| Folder        | Content                                                               |
| ------------- | --------------------------------------------------------------------- |
| `references/` | One procedure or reference per file, read only when the task needs it |
| `assets/`     | Templates and files to copy                                           |

Agents load the whole `SKILL.md` when they choose a skill. Keep in it what the agent must always know, and the choice between tasks. Move each independent task, or a long procedure, to `references/<task>.md`, starting from [`reference.template.md`](./skills/writing-agent-skills/assets/reference.template.md). A reference starts with one `# ` title and has no frontmatter.

## Add or change a skill

A skill teaches an agent how to do a task. Its frontmatter follows the [Agent Skills specification](https://agentskills.io/specification):

```markdown
---
name: configuring-example
description: Configure and run Example. Use when setting up example.config.ts or fixing Example errors.
license: MIT
metadata:
  author: famiglio
  category: tooling
---
```

- Give `name` the same value as the folder. Start it with a gerund, the form that [Anthropic recommends](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#naming-conventions), and add what it acts on:
  - `configuring-<tool>` to set up a tool, such as `configuring-eslint`.
  - `writing-<thing>` to write code or files, such as `writing-dockerfiles`.
  - Other verbs when they fit better, such as `securing-github-actions` or `testing-with-vitest`.

  Never use `anthropic` or `claude` in a name. Write the same name in title case as the `# ` title, such as `# Configuring ESLint`, with the usual spelling of product names and acronyms. Agents see it as `/rede:<name>`.

- In `description`, say what the skill does and when to use it. Agents read it to choose a skill.
- Quote a value that contains `: `, or the plugin validation fails.
- Name other skills by their name, such as "the `encrypting-env-files` skill". Claude Code does not load `rules/`.

## Add or change a rule

A rule is a policy that agents follow while they work:

```markdown
---
description: Require concise JSDoc on public exports.
trigger: glob
globs: '**/*.ts, **/*.tsx'
---
```

| `trigger`        | When the rule applies                 |
| ---------------- | ------------------------------------- |
| `always_on`      | In every session                      |
| `glob`           | When a file matches `globs`           |
| `model_decision` | When the agent decides it is relevant |

Write `globs` as one comma-separated string. Antigravity skips rules that use a YAML list.

Name a rule after the topic it constrains, with a noun in kebab-case, such as `commit-messages` or `supply-chain`. This is the form of the [Claude Code](https://code.claude.com/docs/en/memory) and [Antigravity](https://antigravity.google/docs/rules) docs. Never use a gerund: that form is for skills.

End the rule with the skill that holds its commands, such as "Use the `writing-commit-messages` skill for the commands." Every rule needs one, because Claude Code does not load `rules/`.

## Update the standard

Update the standard when you change what it explains. For a new topic, list the standard in [`standards/README.md`](./standards/README.md), and choose its labels from [`.config/standards/labels.txt`](./.config/standards/labels.txt).

`pnpm run lint:standards` checks that each standard, skill, and rule follows its template. In a pull request, CI also warns you when a skill or rule changes but its standard does not.

## Check your changes

```bash
pnpm run lint:check
pnpm run validate:plugin
```

`lint:check` runs ESLint, Prettier, CSpell, and the standards check. `pnpm run lint:fix` fixes many problems for you. Add correct words that the spelling check rejects to `.config/cspell/project-words.txt`.

`validate:plugin` needs Claude Code and Antigravity. You can ignore the warnings about `AGENTS.md` and the root `plugin.json`.

To try your changes in Claude Code, run `claude --plugin-dir .`.

## Commit your changes

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), and a Git hook checks them. Run `pnpm run commit` to write one with prompts.

Keep each commit to one logical change, and do not skip the hooks with `--no-verify`.

## Open a pull request

1. Review your own diff against `main`.
2. Push your branch and open a pull request to `main`. Its title follows Conventional Commits, because it becomes the commit message.
3. Fill in the template, link the issue, and list the checks you ran.

Keep pull requests small and focused. Your contribution is released under the [MIT License](./LICENSE).
