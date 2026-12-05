# Famiglio Rede

> Counsel for humans and agents.

Guides for people, and skills and rules for AI agents, packaged as an [Agent Plugin](https://agent-plugins.org/specification).

## Philosophy

Famiglio's projects take their names from witchcraft. In folklore, a witch's **familiar**, _famiglio_ in Italian, is a spirit that helps the witch and acts for them: what an AI agent is to a developer. This plugin, Famiglio's rede, teaches these familiars their craft, and [spellbook](https://github.com/famiglio/spellbook) holds the packages they work with.

The name **Rede** has two sources. In Old English, _rǣd_ means "counsel". In witchcraft, the **Wiccan Rede** is the short code that witches follow: "An it harm none, do what ye will." This repository is the rede of the familiars:

- **Rules** are the code itself: the limits that apply in every session, such as never committing a secret.
- **Skills** are the spells: the steps of one task, which an agent loads only when it needs them.
- **Guides** give the same counsel to people, so people and agents follow one source, in plain Markdown.

## Structure

- `guides/<name>.md`: guides for people. Start from the [index](./guides/README.md).
- `skills/<name>/SKILL.md`: skills in the [Agent Skills](https://agentskills.io/specification) format.
- `rules/<name>.md`: rules for Antigravity. They are not part of the portable standard. Copilot reads them through [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) and [`.github/instructions/`](./.github/instructions/).
- `templates/`: the files to copy for a new topic.
- `docs/`: internal documents. The [architecture](./docs/architecture.md) explains how the parts fit together.
- `plugin.json`: portable Agent Plugins manifest.
- `.claude-plugin/`: Claude Code manifest and marketplace.
- `.antigravity-plugin/`: Antigravity manifest.

Keep `name` and `version` identical in the three `plugin.json` files.

## Contribute

Read [CONTRIBUTING.md](./CONTRIBUTING.md) to add or change a guide, a skill, or a rule.

## Try it locally

```sh
claude --plugin-dir .
```

Then run `/famiglio:committing-changes`.

## Install

The plugin is named `famiglio`: rede is the name of this repository.

Claude Code:

```text
/plugin marketplace add famiglio/rede
/plugin install famiglio@famiglio
```

Antigravity:

```sh
agy plugin install https://github.com/famiglio/rede
```

## License

[MIT](./LICENSE)
