# Names and Descriptions

Agents read only the `name` and the `description` of every installed skill to choose which one to load. A skill with a vague description is never loaded, or is loaded for the wrong task.

## Name

- **An imperative verb and its object** (DOC-12): `configure-lefthook`, `prepare-release`, `review-pull-request`.
- **The singular** when the skill works on one thing (`review-pull-request`), the plural for a set (`update-dependencies`, `write-standards`).
- **`create-`** for a task that makes a new file: `create-dockerfile`.
- **No gerunds and no nouns alone.** `writing-docs` and `docs` describe a topic, which is a standard.
- **No vague words** such as `helper`, `utils` or `misc`, and no product names of agents such as `claude` or `anthropic`.
- **Format:** lowercase letters, digits and single hyphens, at most 64 characters, not starting or ending with a hyphen. The folder has the same name.

## Description

Write one sentence on what the skill does, then "Use when" and the triggers:

```yaml
description: Set up Lefthook to fix and check the staged files and the commit message before each commit. Use when the user adds or changes lefthook.yml, a hook fails or is skipped, or a project has no Git hooks.
```

- **Name the things an agent sees:** the files (`lefthook.yml`), the commands (`pnpm lint:standards`), the error messages, and the words a user types ("add a hook").
- **List the parts of the task** after a dash when they help matching: "the frontmatter, the steps, references".
- **Say when, not how.** The steps belong in the body.
- **At most 1024 characters** (DOC-13). Aim for two or three lines.
- **Quote the value** if it contains `: `, or some YAML parsers fail.

Bad:

```yaml
description: Helps with Git hooks.
```

It names no file and no trigger, so an agent cannot tell when to load it.

## Title

The `#` title is the name in title case, with the usual spelling of product names: `# Configure Lefthook`, `# Write Skills`.
