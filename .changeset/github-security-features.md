---
'@famiglio/rede': minor
---

Turn on GitHub's security features. Three new `should` requirements: secret scanning and push protection (SC-11), Dependabot alerts with Renovate as the only tool that opens updates (DP-14), and the CodeQL default setup (CI-15). The settings script of the `configure-branch-ruleset` skill turns them on: Dependabot alerts everywhere, and secret scanning, push protection and CodeQL on public repositories, since a private one needs GitHub Advanced Security. Copy the new script and run it with `--dry-run` first.
