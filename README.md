# Famiglio Rede

> Counsel for humans and agents.

## Philosophy

Famiglio's projects take their names from witchcraft. In folklore, a witch's **familiar**, _famiglio_ in Italian, is a spirit that helps the witch and acts for them: what an AI agent is to a developer. Famiglio's rede teaches these familiars their craft, and [spellbook](https://github.com/famiglio/spellbook) holds the packages they work with.

The name **Rede** has two sources. In Old English, _rǣd_ means "counsel". In witchcraft, the **Wiccan Rede** is the short code that witches follow: "An it harm none, do what ye will." This repository is the rede of the familiars:

- **Standards** are the code itself: what every project does, and why, in plain English, with named rules that people and agents cite.
- **Skills** are the spells: the steps of one task, which an agent loads only when it needs them.

## What rede is

The standards of the Famiglio projects: what every project does, and why. They are for the people and the AI agents who work on these projects, and for anyone who wants to use them.

Each standard is a short page of rules. Each rule has a name, such as `commit-messages/short-lines`, a reason, and a good and a bad example.

This repository is also a plugin for Claude Code, with [skills](skills) that apply the standards. The skills are being written, one at a time, and no marketplace lists the plugin yet. To try it, run `claude --plugin-dir` with the path of your copy of rede.

## Read the standards

Start from the [list of the standards](standards/README.md), which groups them by topic.

## Use them in your project

With the plugin loaded in Claude Code, ask it to "install the rede standards". You choose which ones, and it copies them to `docs/standards/` of your project.

To change a rule, do not edit the copy: write the change in `docs/standards/<standard>.local.md`. It wins over the standard, and an update never touches it.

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

- [Set up a development environment](docs/development-environment.md), for each step in detail and all the scripts.
- [Contributing](CONTRIBUTING.md), to report a problem, suggest an idea or send a change.
- [Security](SECURITY.md), to report a vulnerability in private.

## License

[MIT](LICENSE)
