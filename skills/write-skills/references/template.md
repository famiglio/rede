---
name: verb-object
description: What the skill does, in one sentence. Use when the requests, files, commands or errors that should load it.
license: MIT
metadata:
  author: famiglio
  standard: topic-name
---

# Verb Object

<!--
Template for a skill (ADR 0006, standards/documentation.md). Copy it to
skills/<name>/SKILL.md and replace every placeholder.

Frontmatter:
- name: the folder name. An imperative verb and its object, in kebab-case,
  at most 64 characters, with no double hyphens (DOC-12).
- description: what the skill does, then "Use when" and its triggers, at
  most 1024 characters (DOC-13). Quote the value if it contains ": ".
- license: MIT for the skills of the rede plugin.
- compatibility: add it only when the skill needs a tool, a version or
  network access, in at most 500 characters.
- metadata.author: famiglio for the skills of the rede plugin.
- metadata.standard: the id of the source standard. The standard lists this
  skill in its skills field.

The # title is the name in title case, with the usual spelling of product
names (Configure Lefthook). Do not write the requirements of the standard:
pnpm sync:skills copies them after the first paragraph (ADR 0007). Steps is
required. Add References when the skill
has a references/ folder, and delete this comment.
-->

What the skill is for, in one or two sentences, and the standard it applies.

## Steps

1. **Action.** What to do, and the requirement it applies (TOPIC-1):

   ```sh
   the exact command
   ```

2. **Check** the result:

   ```sh
   the command that proves it worked
   ```

## References

| File                            | Read it to                     |
| ------------------------------- | ------------------------------ |
| [topic.md](references/topic.md) | Do the thing that needs detail |
