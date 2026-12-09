---
'@famiglio/rede': minor
---

Add RB-13 to the repository-baseline standard: list the GitHub apps that a repository relies on, with what each does and the requirement it serves. Adopt it names the apps that the standards ask for: CodeRabbit, Renovate, Socket Security and changeset-bot.

The `audit-repository` skill checks the installed GitHub apps and asks a person to install the missing ones, and `bootstrap-repository` ends by asking for them.
