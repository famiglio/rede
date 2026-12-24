# Famiglio Rede

![famiglio/rede: a glowing cyan and violet cat with a star on its forehead, next to the name rede and the words "Counsel for humans and agents."](assets/rede-banner.png)

> Counsel for humans and agents.

## Contents

- [Philosophy](#philosophy)
- [What rede is](#what-rede-is)
- [Read the standards](#read-the-standards)
- [Use them in your project](#use-them-in-your-project)
  - [Claude Code](#claude-code)
  - [Antigravity](#antigravity)
  - [Codex](#codex)
  - [GitHub Copilot CLI](#github-copilot-cli)
  - [Grok Build](#grok-build)
  - [Auggie](#auggie)
  - [Pi](#pi)
  - [OpenCode](#opencode)
  - [Check that it works](#check-that-it-works)
  - [What you can ask](#what-you-can-ask)
  - [Use the subagents](#use-the-subagents)
  - [Use the themes](#use-the-themes)
  - [Add the standards](#add-the-standards)
  - [What runs on your computer](#what-runs-on-your-computer)
- [Work on rede](#work-on-rede)
- [License](#license)

## Philosophy

Famiglio's projects take their names from witchcraft. In folklore, a witch's **familiar**, _famiglio_ in Italian, is a spirit that helps the witch and acts for them: what an AI agent is to a developer. Famiglio's rede teaches these familiars their craft, and [spellbook](https://github.com/famiglio/spellbook) holds the packages they work with.

The name **Rede** has two sources. In Old English, _rǣd_ means "counsel". In witchcraft, the **Wiccan Rede** is the short code that witches follow: "An it harm none, do what ye will." This repository is the rede of the familiars:

- **Standards** are the code itself: what every project does, and why, in plain English, with named rules that people and agents cite.
- **Skills** are the spells: the steps of one task, which an agent loads only when it needs them.

## What rede is

The standards of the Famiglio projects: what every project does, and why. They are for the people and the AI agents who work on these projects, and for anyone who wants to use them.

Each standard is a short page of rules. Each rule has a name, such as `commit-messages/short-lines`, a reason, and a good and a bad example.

This repository is also a plugin for Claude Code, Antigravity, Codex, GitHub Copilot CLI, Grok Build, Auggie, Pi, OpenCode and clients that support [Agent Plugins](https://agent-plugins.org/), with [skills](skills) that apply the standards.

## Read the standards

Start from the [list of the standards](standards/README.md), which groups them by topic.

A tool can read [`standards/index.json`](standards/index.json) instead. It has the version of rede, and for each standard:

- `name` and `path`: the file.
- `title` and `group`: the name for people, and its section in the [list](standards/README.md).
- `appliesTo`: the [kinds of project](standards/README.md#choose-the-standards-for-a-project) that need it, such as `["node"]`, or `["all"]`.
- `sha256`: the hash of the file with LF line endings, as Git stores it. If your copy has CRLF line endings, as on Windows with `core.autocrlf`, change them to LF before you compare the hash.

Read it from the npm package or from the tag of a release: on `main`, the standards can be newer than the version.

## Use them in your project

Install the plugin for your agent, then [check that it works](#check-that-it-works). You can use the skills from that moment.

The skills that work with GitHub, such as the ones for pull requests and plans, also need the [GitHub CLI](https://cli.github.com/). Install it, and sign in with `gh auth login`.

### Claude Code

Run this command in a terminal. It also adds the `famiglio` marketplace, which this repository holds:

```sh
claude plugin install rede --marketplace famiglio/rede
```

To update it later, run `claude plugin marketplace update famiglio`, then `claude plugin update rede@famiglio`.

### Antigravity

Run this command in a terminal. It installs the plugin in `~/.gemini/config/plugins/rede/`, across the Antigravity CLI, App and IDE:

```sh
agy plugin install https://github.com/famiglio/rede
```

To install from a local clone instead (pass `--branch` to `git clone` for a specific branch or tag):

```sh
git clone --depth 1 https://github.com/famiglio/rede.git
agy plugin install ./rede
```

Run `agy plugin list` to check that it is active.

To check the plugin manifest and files, run `agy plugin validate https://github.com/famiglio/rede`, or `agy plugin validate ./rede` for a local clone.

To install it for one project only, place the folder in `.agents/plugins/rede/` of that project instead, and do not commit it.

### Codex

Run these commands in a terminal:

```sh
codex plugin marketplace add famiglio/rede
codex plugin add rede@famiglio
```

Codex shows only the names of the skills to the model, so it can miss the right one. To let it read their descriptions too, add these lines to `~/.codex/config.toml`, and start Codex again:

```toml
[features]
omit_skill_descriptions = false
```

Or name the skill yourself, such as `$rede:write-commit`.

To update the plugin later, run `codex plugin marketplace upgrade famiglio`, then `codex plugin add rede@famiglio`.

### GitHub Copilot CLI

Run these commands in a terminal:

```sh
copilot plugin marketplace add famiglio/rede
copilot plugin install rede@famiglio
```

To update it later, run `copilot plugin marketplace update famiglio`, then `copilot plugin update rede@famiglio`.

### Grok Build

Grok Build was Cursor. The Terminal UI, which is the `grok` command, and the Agents Window, which is in the desktop app, keep their plugins in different places. Install rede in each one that you use.

**In the Terminal UI,** run this command in a terminal. `--trust` confirms that you trust the plugin:

```sh
grok plugin install famiglio/rede --trust
```

To update it later, run `grok plugin update rede`.

If you have rede in Claude Code, skip this install: the Terminal UI reads the plugins of Claude Code too.

**In the Agents Window,** copy rede into the folder of the local plugins. This command works in a terminal on macOS and Linux, and in PowerShell on Windows:

```sh
git clone https://github.com/famiglio/rede "$HOME/.cursor/plugins/local/rede"
```

Then start the app again, open **Customize** and search for `rede`. On Windows, do not run the command in WSL, which has another home folder.

To update it later, run `git -C "$HOME/.cursor/plugins/local/rede" pull`, and start the app again.

### Auggie

Run this command in a terminal:

```sh
auggie plugin marketplace add famiglio/rede
```

Then start `auggie`, type `/plugins`, choose rede and press Space to enable it. Or add it to `enabledPlugins` in `~/.augment/settings.json`:

```json
{
  "enabledPlugins": {
    "rede@famiglio": true
  }
}
```

To update it later, run `git -C ~/.augment/plugins/marketplaces/famiglio pull`.

### Pi

Run this command in a terminal:

```sh
pi install npm:@famiglio/rede
```

To update it later, run `pi update --extensions`, which updates your other Pi packages too.

### OpenCode

You need OpenCode 2 or later. Run this command in a terminal:

```sh
opencode plugin add github:famiglio/rede
```

To update it later, run `opencode plugin update`, which updates your other OpenCode plugins too.

### Check that it works

Start the agent in the folder of a project, and ask "Which rede skills do you have?". It answers with names such as `write-commit` and `review-pull-request`. If it finds none, start the agent again.

### What you can ask

Ask in your own words. The agent chooses the skill:

| To                       | Ask, for example                                                     |
| ------------------------ | -------------------------------------------------------------------- |
| Start a project          | "Create a new Node.js project", "Set up a monorepo"                  |
| Write better code        | "Write tests for this function", "Fix the error handling of the API" |
| Work with Git and GitHub | "Commit my changes", "Review this pull request"                      |
| Split and continue work  | "Plan this feature", "Continue the plan"                             |
| Set up the tools         | "Add Git hooks", "Set up Renovate"                                   |
| Check a whole project    | "Audit this repository", "Is the documentation still true?"          |
| Release a new version    | "Prepare a release", "Publish this package to npm"                   |

The [`skills`](skills) folder has all of them. If the agent does not choose the right one, name it, such as "use the `write-tests` skill".

### Use the subagents

In Claude Code, rede also has two subagents. Each one works in its own context and gives back only the result, so that the files that it reads do not fill your conversation:

| Subagent        | What it does                                                                   | Ask, for example                                |
| --------------- | ------------------------------------------------------------------------------ | ----------------------------------------------- |
| `rede:reviewer` | Reviews a pull request or a branch, without knowing how you wrote it           | "Review pull request 7 with the rede reviewer"  |
| `rede:auditor`  | Compares the repository, its documentation or its workflows with the standards | "Audit the documentation with the rede auditor" |

They only report: ask the main conversation to fix what they find. They have no tools that edit files, but they can run shell commands, because they need `git` and `gh`.

### Use the themes

In Claude Code, rede also has two color themes, with the violet and the cyan of the logo: **Rede Dark**, for a terminal with a dark background, and **Rede Light**, for a light one. Run `/theme` and choose one. Nothing changes until you do.

They keep the colors of Claude Code for the diffs, the errors and the warnings.

### Add the standards

This step is optional: without it, the skills use the standards of the plugin. Add them to your project to let everyone read them there, to keep the same version until you update them, or to change a rule.

Start the agent in the folder of your project, and ask it to "install the rede standards". You choose which ones, and it copies them to `docs/standards/` of your project.

To change a rule, do not edit the copy: write the change in `docs/standards/<standard>.local.md`. It wins over the standard, and an update never touches it.

### What runs on your computer

The plugin has two hooks, small programs that the agent starts by itself. They do not change files or use the network, and you can read them in [`hooks/`](hooks):

- **When a session starts**, one looks for `docs/standards/` in your project, and tells the agent to read the right standard before it edits a file. Without that folder it says nothing.
- **Before each shell command**, the other refuses `git commit` and `git push` with `--no-verify`, and `git push` with `--force`. The agent gets the reason, and must ask you. `--force-with-lease` still works.

The second hook is a net for mistakes, and not a security boundary: an unusual command, such as one inside a script, can pass. To allow a command that it refuses, run it yourself.

They work in Claude Code, and need [Node.js](https://nodejs.org/). Antigravity does not load them, and neither do Pi and OpenCode. Other agents can run them, but nobody has checked yet what they do there.

To stop both, set the environment variable `REDE_HOOKS` to `off`. In Claude Code, add it to `~/.claude/settings.json`:

```json
{
  "env": {
    "REDE_HOOKS": "off"
  }
}
```

## Work on rede

You need [Git](https://git-scm.com/downloads), [pnpm](https://pnpm.io/installation), and Node.js in the version that [`.nvmrc`](.nvmrc) names.

1. Get the code and its dependencies:

   ```sh
   git clone https://github.com/famiglio/rede.git
   cd rede
   pnpm install
   ```

2. Check that everything works:

   ```sh
   pnpm lint+fmt:check
   pnpm lint:types
   pnpm test
   ```

Then read:

- [Contributing](CONTRIBUTING.md), to set up each step in detail, see all the scripts, report a problem or send a change.
- [Architecture](ARCHITECTURE.md), to see how rede is built.
- [Changelog](CHANGELOG.md), to see what changed in each version.
- [Security](SECURITY.md), to report a vulnerability in private.

## License

[MIT](LICENSE)
