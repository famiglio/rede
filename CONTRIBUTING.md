# Contributing to Famiglio Rede

Thank you for helping improve Rede. By taking part, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

To report a security vulnerability, follow the [Security Policy](./SECURITY.md) instead of opening an issue.

## Before you start

Open an [issue](https://github.com/famiglio/rede/issues/new/choose) before you work on a new topic or a large change. You can send small fixes directly as a pull request.

Read the [architecture](./docs/architecture.md) to see how topics, skills, rules, and standards fit together.

## Set up the repository

You need the Node.js version in [`.nvmrc`](./.nvmrc) and [pnpm](https://pnpm.io/installation). pnpm also installs the Python tools of `pyproject.toml`, and the Python version in [`.python-version`](./.python-version) if your computer does not have it.

1. Fork the repository and clone your fork.
2. Install the dependencies, which also installs the Git hooks:

   ```bash
   pnpm install
   ```

3. Create a branch from `main`, such as `feat/<name>`, `fix/<name>`, or `docs/<name>`.

## Where to edit

Each topic has a skill for agents and a standard for people, with the same name, and optionally a rule. Follow the skill that explains each format, and copy its template:

| File                     | Skill                                                        | Template                                                                       |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `skills/<name>/SKILL.md` | [`create-agent-skill`](./skills/create-agent-skill/SKILL.md) | [`skill.template.md`](./skills/create-agent-skill/assets/skill.template.md)    |
| `standards/<name>.md`    | [`create-standard`](./skills/create-standard/SKILL.md)       | [`standard.template.md`](./skills/create-standard/assets/standard.template.md) |
| `rules/<topic>.md`       | [`create-agent-rule`](./skills/create-agent-rule/SKILL.md)   | [`rule.template.md`](./skills/create-agent-rule/assets/rule.template.md)       |

[Naming](./docs/naming.md) lists the name of each file. For a new topic, list the standard in [`standards/README.md`](./standards/README.md), and change the standard in the same pull request as its skill or rule.

To add a prompt, write `prompts/<topic>/<name>.md` in the form that [Architecture](./docs/architecture.md#prompts) describes, list it in [`prompts/README.md`](./prompts/README.md), and add it to the `commands` of `.claude-plugin/plugin.json`, so Claude Code runs it as `/rede:<name>`.

## Check your changes

```bash
pnpm run lint:check
pnpm run validate:skills
pnpm run validate:plugin
```

`lint:check` runs ESLint, Prettier, CSpell, TypeScript on `scripts/`, and `lint:standards`, which checks every skill, rule, and standard against its template. `pnpm run lint:fix` fixes many problems for you. Add correct words that the spelling check rejects to `.config/cspell/project-words.txt`.

`validate:skills` checks every skill with [skills-ref](https://github.com/agentskills/agentskills/tree/main/skills-ref), the reference validator of the Agent Skills specification. `pnpm install` installs it from `pylock.toml`.

`validate:plugin` needs Claude Code and Antigravity. You can ignore the warnings about `AGENTS.md` and the root `plugin.json`.

To try your changes in Claude Code, run `claude --plugin-dir .`.

## Commit your changes

The title of your pull request becomes the commit on `main` and the entry in `CHANGELOG.md`. Add `!` when you rename or remove a skill or a rule. [Releasing](./docs/releasing.md) explains how the version follows.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), and a Git hook checks them. Run `pnpm run commit` to write one with prompts.

Keep each commit to one logical change, and do not skip the hooks with `--no-verify`.

## Open a pull request

1. Review your own diff against `main`.
2. Push your branch and open a pull request to `main`. Its title follows Conventional Commits, because it becomes the commit message.
3. Fill in the template, link the issue, and list the checks you ran.

Keep pull requests small and focused. Your contribution is released under the [MIT License](./LICENSE).
