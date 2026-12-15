---
summary: Agent skills are named with a verb and an object, and describe when to use them, so that people and agents choose the right one.
---

# Skills conventions

A skill holds the steps of one task for an AI agent. Its name and its description are all that an agent sees before it decides to load it, so they must be clear. These rules also keep a skill working in every agent that supports the [Agent Skills specification](https://agentskills.io/specification).

## Rules

### `valid-name`

The `name` **must** be the same as the folder of the skill, with at most 64 lowercase letters, numbers and `-`. It must not start or end with `-`, contain `--`, or contain the words `anthropic` or `claude`.

**Why:** these limits come from the specification and from [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). Some agents refuse a skill that breaks them.

Good:

```text
review-code
```

Bad:

```text
Review_Code
review--code
ask-claude
```

### `verb-and-object`

The name **must** be an imperative verb and its object.

Other forms are valid in the specification, but we do not use them:

| Form                             | Example                      | Write instead                     |
| -------------------------------- | ---------------------------- | --------------------------------- |
| Gerund, which Anthropic suggests | `reviewing-code`             | `review-code`                     |
| Noun                             | `code-review`                | `review-code`                     |
| Verb alone                       | `review`                     | `review-code`                     |
| Vague                            | `helper`, `utils`, `tools`   | What the skill does               |
| Generic                          | `data`, `files`, `documents` | The task, such as `convert-files` |

**Why:** it reads as an order, both in a command such as `/rede:review-code` and in a list. All the names look alike.

Good:

```text
review-code
write-tests
configure-renovate
```

Bad:

```text
reviewing-code
code-review
helper
```

### `no-plugin-name`

The name **must not** repeat the name of the plugin.

**Why:** agents already show the plugin before the name.

Good:

```text
/rede:write-commit
```

Bad:

```text
/rede:write-rede-commit
```

### `clear-description`

The `description` **must** say what the skill does, then when to use it, starting with "Use when". It must be in the third person, with at most 1024 characters.

**Why:** the agent chooses a skill by its description. A vague one is never loaded, or is loaded at the wrong time.

Good:

```yaml
description: Reviews a pull request for bugs and missing tests. Use when the user asks to review a PR or a diff.
```

Bad:

```yaml
description: Helps with pull requests.
```

### `standard-folders`

A skill **must** have a `SKILL.md`, written exactly like this. Its other files must go in `references/` for details to read, `assets/` for files to copy, and `scripts/` for programs to run.

**Why:** agents look for these names, and people find the files without searching.

Good:

```text
review-code/
  SKILL.md
  references/security-checklist.md
  assets/review-template.md
```

Bad:

```text
review-code/
  skill.md
  stuff/doc2.md
```

### `direct-references`

`SKILL.md` **must** link directly to each file in `references/`.

**Why:** an agent may read only a part of a file that it reaches through another one.

Good: `SKILL.md` links to both `security-checklist.md` and `test-checklist.md`.

Bad: `SKILL.md` links to `security-checklist.md`, which links to `test-checklist.md`.

### `english-names`

Names and descriptions **must** be in English.

**Why:** people with different languages use the same skills.

Good:

```text
review-code
```

Bad:

```text
rivedi-codice
```
