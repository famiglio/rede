# Famiglio Rede

> Counsel for humans and agents.

The Famiglio standards, and the skills that apply them, packaged as an [Agent Plugin](https://agent-plugins.org/specification) for Claude Code and Antigravity. People read the [standards](standards/README.md); agents load the [skills](skills/), which cite the requirements of the standards by ID, such as `CM-6`.

## Philosophy

Famiglio's projects take their names from witchcraft. In folklore, a witch's **familiar**, _famiglio_ in Italian, is a spirit that helps the witch and acts for them: what an AI agent is to a developer. This plugin, Famiglio's rede, teaches these familiars their craft, and [spellbook](https://github.com/famiglio/spellbook) holds the packages they work with.

The name **Rede** has two sources. In Old English, _rǣd_ means "counsel". In witchcraft, the **Wiccan Rede** is the short code that witches follow: "An it harm none, do what ye will." This repository is the rede of the familiars:

- **Standards** are the code itself: what every project does, and why, in plain English, with numbered requirements that people and agents cite.
- **Skills** are the spells: the steps of one task, which an agent loads only when it needs them. Each one applies one standard.
- **`AGENTS.md`** carries the code into every session: the `must` requirements of the standards that a project adopted.

## Install the plugin

Claude Code:

```sh
claude plugin marketplace add famiglio/rede
claude plugin install rede@famiglio
```

Antigravity installs a plugin from a folder, or imports the plugins of Claude Code with `agy plugin import claude`:

```sh
gh repo clone famiglio/rede
agy plugin install ./rede
```

Cursor (Grok Build / Agents Window) supports the [Agent Plugins](https://agent-plugins.org) standard. Install via the Customize sidebar (project or user scope), or develop locally:

```sh
# Local development
gh repo clone famiglio/rede
mkdir -p ~/.cursor/plugins/local
cp -r rede ~/.cursor/plugins/local/rede
# Restart Cursor or run "Developer: Reload Window"
```

Then open **Customize** in the sidebar and confirm the plugin loads. You can also install from the [Grok Build Marketplace](https://cursor.com/marketplace) or import a team marketplace.

Kilo installs plugins through its Marketplace (Customize → Marketplace), which adds `@famiglio/rede` to the `plugin` array in your configuration:

- **Project scope** (committed to the repository): `.kilo/opencode.json` and `.kilo/tui.json`
- **Global scope** (your machine only): `~/.config/kilo/opencode.json` and `~/.config/kilo/tui.json`

`opencode.json`:

```json
{
  "$schema": "https://app.kilo.ai/config.json",
  "plugin": ["@famiglio/rede"]
}
```

`tui.json`:

```json
{
  "$schema": "https://app.kilo.ai/tui.json",
  "plugin": ["@famiglio/rede"]
}
```

Open **Customize → Marketplace** in Kilo, search for `rede`, and install at project or global scope. You can also add the plugin manually by adding `"@famiglio/rede"` to the `plugin` array in the relevant config files above.

OpenAI Codex registers the `famiglio` marketplace and installs `rede@famiglio` via the CLI:

```sh
codex plugin marketplace add famiglio/rede
codex plugin add rede@famiglio
```

Or enable the plugin at project scope in `.codex/config.toml` (committed to the repository to share the setup with teammates) or globally in `~/.codex/config.toml`:

```toml
[marketplaces.famiglio]
source_type = 'git'
source = 'https://github.com/famiglio/rede'

[plugins.'rede@famiglio']
enabled = true
```

Codex loads project-scoped `.codex/config.toml` only after the repository is marked as trusted.

The skills then answer to `/rede:<skill>`, such as `/rede:commit-change`, and load by themselves when a request matches their description.

## Get started

- **Start a repository:** ask your agent to run `/rede:bootstrap-repository`. It plans the work as issues, then sets up the baseline files, the tools, the checks, CI and the branch protection, one skill at a time.
- **Adopt the standards in a project:** run `/rede:adopt-famiglio`. It asks which standards to adopt, copies them to `docs/standards/`, and writes the "Always" section of `AGENTS.md`.
- **Read the standards:** start from the [principles](standards/README.md), then the standard of the task at hand.

## Updates

Claude Code and Antigravity run a `SessionStart` hook (`hooks/check-update.ts`) that checks two things on startup and fails open when offline (requires Node.js 24.2 or later; older runtimes fail open without blocking startup):

1. Whether a newer GitHub release of `famiglio/rede` is available (cached locally for 24 hours).
2. Whether any standard in `docs/standards/README.md` lags behind the installed plugin version.

Update the plugin with `/plugin marketplace update famiglio` and `/plugin update rede@famiglio` in Claude Code, or `git -C rede pull` and `agy plugin install ./rede` (or `agy plugin import claude`) in Antigravity, then run `/rede:adopt-famiglio` inside each project to update its adopted standards. Set `REDE_DISABLE_UPDATE_CHECK=1` to disable the startup check.

## What's inside

| Path                                                                                                          | What it holds                                                                                     |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`standards/`](standards/README.md)                                                                           | The standards, one per topic, with numbered requirements                                          |
| [`skills/`](skills/)                                                                                          | The skills, each derived from one standard                                                        |
| [`hooks/`](hooks/), [`hooks.json`](hooks.json)                                                                | The `SessionStart` update-check hook and its manifests for Claude Code and Antigravity            |
| [`docs/`](docs/README.md)                                                                                     | The architecture of rede and the decision records                                                 |
| `.claude-plugin/`, `.antigravity-plugin/`, `.codex-plugin/`, `.agents/plugins/`, [`plugin.json`](plugin.json) | The plugin manifests of Claude Code, Antigravity, OpenAI Codex and the Agent Plugin specification |
| [`scripts/`](scripts/)                                                                                        | The checks of the standards and skills, and the repository settings                               |

[docs/architecture.md](docs/architecture.md) explains how the parts fit together.

## Prerequisites

To work on rede itself:

- [Git](https://git-scm.com/) and the [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`
- The Node.js version in [`.nvmrc`](.nvmrc), and the pnpm version in the `packageManager` field of [`package.json`](package.json)
- [Claude Code](https://claude.com/claude-code) and the [Antigravity CLI](https://antigravity.google/docs/cli/install), to validate the plugin

## Setup

```sh
gh repo clone famiglio/rede
cd rede
pnpm install
```

`pnpm install` also installs the Git hooks.

## Checks

| Command                | What it does                                             |
| ---------------------- | -------------------------------------------------------- |
| `pnpm lint+fmt:check`  | Every static check and the formatting, without changes   |
| `pnpm lint+fmt:fix`    | Fixes what ESLint and Prettier can fix                   |
| `pnpm test`            | Runs the tests                                           |
| `pnpm lint:standards`  | Checks the standards                                     |
| `pnpm lint:skills`     | Checks the skills and their requirement blocks           |
| `pnpm sync:skills`     | Copies the requirements of each standard into its skills |
| `pnpm validate:plugin` | Validates the plugin with Claude Code and Antigravity    |

CI runs the same checks on every pull request. Read the [contributing guide](CONTRIBUTING.md) before you change a standard or a skill.

## License

[MIT](./LICENSE)
