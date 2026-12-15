# Famiglio Rede

> Counsel for humans and agents.

The Famiglio standards, and the skills that apply them, packaged as an [Agent Plugin](https://agent-plugins.org/specification) for Claude Code and Antigravity. People read the standards; agents load the skills, which cite the rules of the standards by name, such as `commit-messages/short-lines`.

## Philosophy

Famiglio's projects take their names from witchcraft. In folklore, a witch's **familiar**, _famiglio_ in Italian, is a spirit that helps the witch and acts for them: what an AI agent is to a developer. This plugin, Famiglio's rede, teaches these familiars their craft, and [spellbook](https://github.com/famiglio/spellbook) holds the packages they work with.

The name **Rede** has two sources. In Old English, _rǣd_ means "counsel". In witchcraft, the **Wiccan Rede** is the short code that witches follow: "An it harm none, do what ye will." This repository is the rede of the familiars:

- **Standards** are the code itself: what every project does, and why, in plain English, with numbered requirements that people and agents cite.
- **Skills** are the spells: the steps of one task, which an agent loads only when it needs them. Each one applies one standard.
- **`AGENTS.md`** carries the code into every session: the `must` requirements of the standards that a project adopted.
