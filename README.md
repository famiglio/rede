# Famiglio Rede

> Counsel for humans and agents.

Guides for people, and skills and rules for AI agents, packaged as an [Agent Plugin](https://agent-plugins.org/specification).

## Philosophy

The name **Rede** comes from the Old English _rǣd_, "counsel". Rede keeps guidance for people and AI agents together, in plain Markdown.

## Structure

- `plugin.json`: portable Agent Plugins manifest.
- `skills/<name>/SKILL.md`: skills in the [Agent Skills](https://agentskills.io/specification) format.
- `rules/<name>.md`: rules for Antigravity. They are not part of the portable standard.
- `docs/<name>.md`: guides for people. Use the same name as the matching skill or rule.
- `.claude-plugin/`: Claude Code manifest and marketplace.
- `.antigravity-plugin/`: Antigravity manifest.

Keep `name` and `version` identical in the three `plugin.json` files.

## Add a skill

Create `skills/<name>/SKILL.md`. The `name` in its frontmatter must match the folder name, and the `description` must say what the skill does and when to use it.

## Try it locally

```sh
claude --plugin-dir .
```

Then run `/rede:example-skill`.

## Install

Claude Code:

```text
/plugin marketplace add famiglio/rede
/plugin install rede@famiglio
```

Antigravity:

```sh
agy plugin install https://github.com/famiglio/rede
```

## License

[MIT](./LICENSE)
