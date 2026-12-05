---
id: writing-agent-skills
description: 'Write skills that agents choose at the right moment and follow without guessing.'
labels: [agents, documentation]
---

# Agent skills

> Write skills that agents choose at the right moment and follow without guessing.

---

## Purpose

An agent reads only the name and the description of each skill to decide which one to load. A clear name, a precise description, and short steps make it load the right skill and follow it.

## Prerequisites

- You know the task that the skill teaches, and the commands it needs.

## Dependencies

- An agent that supports [Agent Skills](https://agentskills.io/specification), such as Claude Code or Antigravity

---

## Name a skill

### Correct way

Start with a gerund, and add what the skill acts on, in lowercase kebab-case. The folder has the same name.

- `configuring-eslint`
- `writing-dockerfiles`
- `securing-github-actions`

### Bad way

- `eslint`: it does not say what the skill does.
- `helper` or `utils`: an agent cannot tell when to use it.
- `ConfigureESLint` or `configure_eslint`: the specification allows only lowercase letters, digits, and hyphens.
- `claude-tools`: `anthropic` and `claude` are reserved.

## Write the description

### Correct way

Say what the skill does, then when to use it, with the names of the tools, files, and errors.

### Bad way

"Helps with linting." An agent cannot tell which tool, file, or task it covers.

## Keep it short

### Correct way

Keep `SKILL.md` under 500 lines and about 5000 tokens. Keep in it the goal, the prerequisites, and numbered steps with commands. Move separate tasks or long procedures to `references/`, and link each one from `SKILL.md`.

### Bad way

One long `SKILL.md` with every task. The agent loads all of it each time, and the steps it needs get lost.

---

## Examples

```markdown
---
name: configuring-example
description: Set up Example with a shared configuration, and fix its errors. Use when creating or changing example.config.ts, or when an Example check fails.
license: MIT
metadata:
  author: famiglio
  category: tooling
---

# Configuring Example

Set up Example so that it checks the project like CI does.
```

---

## Verification

```bash
pnpm lint:standards
pnpm validate:skills
pnpm validate:plugin
```

All pass. `validate:skills` runs skills-ref, the reference validator of the Agent Skills specification. The title of `SKILL.md` is the name in title case, and every file in `references/` is linked from `SKILL.md`.

## Troubleshooting

| Problem                                 | Solution                                                               |
| --------------------------------------- | ---------------------------------------------------------------------- |
| The agent does not use the skill        | Add the tools, files, and errors to the description, after `Use when`. |
| The plugin validation fails on the YAML | Quote the value that contains `: `, or reword it.                      |
| An agent loads a template as a skill    | Rename the asset to `<name>.template.md`. Never name it `SKILL.md`.    |

## Related

- [Standards](./writing-standards.md): Write a standard that explains a convention to people.
- [Agent rules](./writing-agent-rules.md): Write rules that agents follow in every matching session.
- [File names](./naming-files.md): Name files in lowercase, with hyphens between words.
