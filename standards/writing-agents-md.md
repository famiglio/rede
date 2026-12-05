---
id: writing-agents-md
description: 'Give every coding agent one short entry point to the project.'
labels: [agents, documentation]
---

# AGENTS.md

> Give every coding agent one short entry point to the project.

---

## Purpose

Agents read `AGENTS.md` before they work. A short file that links to the rules starts every session the same way, whatever the agent.

## Prerequisites

- The rules of the project are in `rules/`, or in another folder that the file can link to.

## Dependencies

- None

---

## Link to the rules

### Correct way

One line per rule, with a link and what it is about.

### Bad way

Copying the rules into `AGENTS.md`. The copy drifts, and every session loads all of it.

## One file for every agent

### Correct way

`AGENTS.md` holds the shared instructions, and `CLAUDE.md` imports it with `@AGENTS.md`.

### Bad way

Different instructions in `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md`. Each agent works differently.

---

## Examples

```markdown
# AGENTS.md

## Start of every session

1. Read the state: `git status --short` and `gh issue list --state open`.
2. Finish the open issues before a new request.

## Rules

- [`rules/atomic-commits.md`](rules/atomic-commits.md): make atomic commits.

## Project

- Install with `pnpm install`, and check with `pnpm lint:check`.
```

---

## Verification

Open the file: it fits on one page, its links work, and its commands run.

## Troubleshooting

| Problem                    | Solution                                                          |
| -------------------------- | ----------------------------------------------------------------- |
| An agent ignores AGENTS.md | Add the agent's own file, such as `CLAUDE.md`, with `@AGENTS.md`. |
| The file keeps growing     | Move procedures to skills and limits to rules, and link to them.  |

## Related

- [Agent rules](./writing-agent-rules.md): Write rules that agents follow in every matching session.
- [Repository hygiene](./auditing-repositories.md): Keep a repository easy to clone, set up, and understand.
