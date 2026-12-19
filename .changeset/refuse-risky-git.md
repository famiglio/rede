---
'@famiglio/rede': minor
---

Add a hook that refuses `git commit` and `git push` with `--no-verify`, and `git push` with `--force`, in Claude Code. The agent gets the reason, and must ask you. `--force-with-lease` still works. Set `REDE_HOOKS=off` to stop the hooks of rede.
