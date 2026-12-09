---
'@famiglio/rede': minor
---

Review dependency changes with the Socket Security app (DP-15), and remind pull requests without a changeset with changeset-bot (RL-16). The `update-dependencies` skill reads Socket's comment before merging an update, and treats a malware alert as blocking; `configure-renovate` and `prepare-release` ask the user to install the apps.
