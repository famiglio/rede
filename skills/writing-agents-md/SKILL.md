---
name: writing-agents-md
description: Write a short AGENTS.md that every coding agent reads first - how to start a session, the commands to install and check the project, and links to the rules instead of copies - and keep CLAUDE.md or GEMINI.md pointing to it. Use when creating, reviewing, or shortening AGENTS.md, CLAUDE.md, GEMINI.md, or .github/copilot-instructions.md.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Writing AGENTS.md

Give every agent the same short entry point, so it starts each session the same way and finds the rules.

## Prerequisites

- Read the existing `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md`, and keep what is still true.

## Procedure

1. **Write `AGENTS.md` at the root.** GitHub Copilot, Claude Code, Antigravity, and other agents read it.

2. **Say what to do at the start of every session,** with the commands, such as reading the Git state and the open issues before editing files.

3. **Link to the rules instead of copying them,** one line each, with what the rule is about:

   ```markdown
   - [`rules/atomic-commits.md`](rules/atomic-commits.md): make atomic commits.
   ```

   A copy drifts from the rule, and fills the context of every session.

4. **Give the project's commands:** install, fix, check, and test, taken from `package.json` and the workflows. Never invent one.

5. **Keep it short,** about a page. Move procedures to skills (see the `writing-agent-skills` skill) and limits to rules (see the `writing-agent-rules` skill).

6. **Point agent-specific files to it.** A `CLAUDE.md` with the line `@AGENTS.md` makes Claude Code import it. Keep in those files only what is specific to that agent.

## Verification

```bash
wc -l AGENTS.md
```

The file is short, every link in it works, and every command in it runs.
