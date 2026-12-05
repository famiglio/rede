# Famiglio Rede

> Counsel for humans and agents.

Guides for people, and skills and rules for AI agents, packaged as an [Agent Plugin](https://agent-plugins.org/specification).

## Philosophy

The name **Rede** comes from the Old English _rǣd_, "counsel". Rede keeps guidance for people and AI agents together, in plain Markdown.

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
