# Skills conventions

How rede applies the [skills standard](../standards/skills-conventions.md), which has the rules for the names, the descriptions and the files of a skill. This page has only what is specific to this repository.

The skills go in `skills/`. There are none yet.

## Choose the verb

Use the same verb for the same kind of task. Start from these, and add a verb to the table when none fits:

| Verb        | Use it to                                       | Example                |
| ----------- | ----------------------------------------------- | ---------------------- |
| `write`     | Create a text or code from nothing              | `write-tests`          |
| `review`    | Read work, and give an opinion on it            | `review-pull-request`  |
| `audit`     | Compare something with rules, and list the gaps | `audit-github-actions` |
| `configure` | Set up a tool                                   | `configure-renovate`   |
| `update`    | Move something that exists to a newer state     | `update-dependencies`  |
| `fix`       | Repair something that is broken                 | `fix-failing-checks`   |
| `publish`   | Send something to its users                     | `publish-package`      |

## Choose the object

- Name the thing, with full words: `review-pull-request`, not `review-pr`.
- Be specific enough to tell two skills apart: `configure-renovate` and `configure-lefthook`, not `configure-tool`.

## Length

`SKILL.md` should have fewer than 500 lines. Move the details to `references/`.

## Example

`skills/review-pull-request/SKILL.md`:

```md
---
name: review-pull-request
description: Reviews a pull request for bugs, security problems and missing tests. Use when the user asks to review a PR or a diff, or before a pull request is marked as ready.
---

# Review a pull request

1. Read the description of the pull request, and the whole diff.
2. Look for security problems with the [checklist](references/security-checklist.md).
3. Write the comments with the [template](assets/review-template.md).
```

## Add a skill

1. Look for a skill that already does the task, and extend it if you find one.
2. Choose a name with the standard, and create `skills/<name>/SKILL.md` with the same `name`.
3. Write the description, then the steps.
4. Run `pnpm lint+fmt:fix`.
5. Ask an agent for the task in your own words, without the name of the skill, and check that it loads the skill.
