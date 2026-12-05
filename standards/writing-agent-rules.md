---
id: writing-agent-rules
description: 'Write rules that agents follow in every matching session.'
labels: [agents, documentation]
---

# Agent rules

> Write rules that agents follow in every matching session.

---

## Purpose

A rule keeps an agent inside a limit, such as never committing a secret, while it works on anything. It is short, so it can stay in the agent's context, and it points to a skill for the steps.

## Prerequisites

- You know the limit, and the skill that explains how to respect it.

## Dependencies

- An agent that reads rules, such as Antigravity, or GitHub Copilot through its instructions files

---

## Name a rule

### Correct way

Name the topic it constrains, with a noun: `commit-messages`, `supply-chain`, `file-names`. This is the form of the Claude Code and Antigravity docs, such as `testing.md` or `api-design.md`.

### Bad way

- `writing-commit-messages`: a gerund names a skill, a task with steps.
- `rules-1` or `misc`: an agent cannot tell what it covers.

## Choose when it applies

### Correct way

Use `always_on` for limits that apply everywhere, `glob` with `globs` for limits on some files, and `model_decision` for limits on some tasks.

### Bad way

- `always_on` for a rule about Dockerfiles: it fills the context of every session.
- `globs` as a YAML list: Antigravity skips the rule.

## Point to the skill

### Correct way

End the rule with "Use the `<skill>` skill for the commands.", and keep the commands in that skill.

### Bad way

Copying the commands into the rule. Claude Code does not load rules, and two copies drift apart.

---

## Examples

```markdown
---
description: Document TypeScript modules and public exports with short JSDoc that does not repeat the types.
trigger: glob
globs: '**/*.ts, **/*.tsx'
---

# JSDoc

## Rules

1. Start each source file with a `@file` comment.
2. Describe every exported function, class, and type.

Use the `writing-jsdoc` skill for the commands.
```

---

## Verification

```bash
pnpm lint:standards
```

It passes. The rule names an existing skill, and GitHub Copilot applies it through `.github/copilot-instructions.md` or `.github/instructions/`.

## Troubleshooting

| Problem                                | Solution                                                           |
| -------------------------------------- | ------------------------------------------------------------------ |
| Antigravity ignores the rule           | Write `trigger` in snake case, and `globs` as one quoted string.   |
| Claude Code does not follow the rule   | Put the same policy in the skill that the rule names.              |
| Copilot ignores the rule on some files | Check that `applyTo` equals the globs of the rule, without spaces. |

## Related

- [Standards](./writing-standards.md): Write a standard that explains a convention to people.
- [Agent skills](./writing-agent-skills.md): Write skills that agents choose at the right moment and follow without guessing.
- [File names](./naming-files.md): Name files in lowercase, with hyphens between words.
