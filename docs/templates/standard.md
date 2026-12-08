---
id: topic-name
title: Topic name
summary: One sentence that states the convention.
prefix: TOPIC
labels: [workflow]
skills: []
status: draft
---

# Topic name

<!--
Template for a standard (ADR 0006). Copy it to standards/<id>.md and replace
every placeholder.

Frontmatter:
- id: the file name without .md, in kebab-case, named after the topic with
  nouns (git-commits, error-handling), never after an action.
- title: the same text as the # heading.
- summary: one sentence, shown in the index.
- prefix: 2 to 10 capital letters or digits, unique across the standards. It
  starts every requirement ID (TOPIC-1).
- labels: kebab-case topics, for the index.
- skills: the skills derived from this standard. Each one must declare
  metadata.standard: <id>. Leave it empty when there are no steps to run.
- status: draft, adopted or deprecated.

Decision, Why, Requirements and Adopt it are required. Examples, Exceptions
and Related are optional. Keep the sections in this order, and delete this
comment.
-->

## Decision

What Famiglio decided, in two or three sentences.

## Why

The reasons, and what goes wrong without the decision.

## Requirements

- **TOPIC-1** (must) A requirement that always applies.
- **TOPIC-2** (must not) Something that is never allowed.
- **TOPIC-3** (should) A requirement that has rare, explained exceptions.

## Adopt it

The tools, `@famiglio/*` packages and files that a project adds, and how CI
checks them. Keep it short: the steps belong in the skills.

## Examples

Good and bad, short.

## Exceptions

When a requirement does not apply, and who decides.

## Related

- [Another standard](./another-standard.md)
