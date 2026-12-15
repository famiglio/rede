# Skills conventions

How to name and organize the agent skills in `skills/`. There are no skills in this repository yet: this page sets the rules for the first ones. **Must** marks a rule, and **should** marks a rule that can have a justified exception.

A name says what a skill does. It must also work in every agent that supports the [Agent Skills specification](https://agentskills.io/specification), not only in Claude Code, which is less strict.

## Limits of the name

These limits come from the specification, and from [Anthropic's rules](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) for the reserved words. A name must:

- Have at most 64 characters.
- Use only lowercase letters, numbers and `-`.
- Not start or end with `-`, and not contain `--`.
- Be the same as the name of the skill's folder.
- Not contain the words `anthropic` or `claude`.

| Name           | Valid | Why                      |
| -------------- | ----- | ------------------------ |
| `review-code`  | Yes   |                          |
| `Review-Code`  | No    | Uppercase letters        |
| `review_code`  | No    | `_` is not allowed       |
| `review--code` | No    | Two hyphens together     |
| `-review-code` | No    | Starts with a hyphen     |
| `ask-claude`   | No    | Contains a reserved word |

## Form of the name

In rede, a name must be an **imperative verb and its object**:

```text
verb-object
```

It reads as an order, both for a person who types `/rede:review-code` and for an agent that chooses it from a list. Other forms are valid in the specification, but rede does not use them, so that all the names look alike:

| Form                        | Example                      | In rede                                 |
| --------------------------- | ---------------------------- | --------------------------------------- |
| **Verb and object**         | `review-code`, `write-tests` | **Use this one**                        |
| Gerund (Anthropic's advice) | `reviewing-code`             | No. Write `review-code`                 |
| Noun                        | `code-review`                | No. Write `review-code`                 |
| Verb alone                  | `review`                     | No. It does not say what                |
| Vague                       | `helper`, `utils`, `tools`   | No. It does not say what the skill does |
| Generic                     | `data`, `files`, `documents` | No. It names a subject, not a task      |

### Choose the verb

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

### Choose the object

- Name the thing, with full words: `review-pull-request`, not `review-pr`.
- Be specific enough to tell two skills apart: `configure-renovate` and `configure-lefthook`, not `configure-tool`.
- Do not repeat the name of the plugin, because agents already show it as a prefix.

  | Name                | Command                   |     |
  | ------------------- | ------------------------- | --- |
  | `write-commit`      | `/rede:write-commit`      | Yes |
  | `write-rede-commit` | `/rede:write-rede-commit` | No  |

- Write names in English, like the rest of the repository.

## Description

An agent reads the `description` to decide whether to load the skill, so a good name is not enough. The description must:

- Have from 1 to 1024 characters, with no XML tags.
- Say what the skill does, then when to use it, starting with "Use when".
- Name the words, files or errors that a person would mention.
- Use the third person: "Reviews a pull request", not "I review" or "You can review".

| Description                                                                                                                                                           | Good |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `Reviews a pull request for bugs, security problems and missing tests. Use when the user asks to review a PR or a diff, or before a pull request is marked as ready.` | Yes  |
| `Helps with pull requests.`                                                                                                                                           | No   |

## Files

Each skill is a folder in `skills/`:

```text
skills/
  review-pull-request/
    SKILL.md
    references/
      security-checklist.md
    assets/
      review-template.md
    scripts/
      list-changed-files.ts
```

| Path          | What it holds                                        | Required |
| ------------- | ---------------------------------------------------- | -------- |
| `SKILL.md`    | The name, the description and the steps              | Yes      |
| `references/` | Details that the agent reads only when it needs them | No       |
| `assets/`     | Files to copy, such as templates                     | No       |
| `scripts/`    | Programs to run                                      | No       |

- Write `SKILL.md` exactly like this, in uppercase.
- Name the other files in lowercase with `-` between words, after what they hold: `error-handling.md`, not `doc2.md`.
- `SKILL.md` should have fewer than 500 lines. Move the details to `references/`.
- Link each file of `references/` directly from `SKILL.md`. An agent may not follow a link from one reference to another.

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
2. Choose a name with the form above, and create `skills/<name>/SKILL.md` with the same `name`.
3. Write the description, then the steps.
4. Run `pnpm lint+fmt:fix`.
5. Ask an agent for the task in your own words, without the name of the skill, and check that it loads the skill.
