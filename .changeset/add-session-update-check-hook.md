---
'@famiglio/rede': minor
---

Add a `SessionStart` update-check hook for Claude Code (`hooks/hooks.json`) and Antigravity (root `hooks.json`) that notifies on startup when a newer `famiglio/rede` release is available (cached for 24 hours, with a 15-minute offline backoff) or when adopted standards in `docs/standards/README.md` lag behind the installed plugin version. Set `REDE_DISABLE_UPDATE_CHECK=1` to opt out. Also align the `description` field across all plugin manifests with `package.json`.
