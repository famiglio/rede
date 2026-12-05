# 0008. Name Guides with a Gerund

- **Status:** accepted
- **Date:** 2026-12-06

## Context and Problem Statement

[ADR 0006](./0006-name-skills-with-an-imperative-verb.md) and [ADR 0007](./0007-name-the-object-of-a-skill-in-the-singular.md) made every skill name a command on one thing. Some skills are not tasks: they explain a convention that an agent follows while it does other work, such as how to write a commit message or how to name a file. As commands, `/rede:write-commit-message` reads like `/rede:commit-change`, and `/rede:name-file` like a task on one file.

## Considered Options

1. Commands for every skill: `write-commit-message`, `name-file`
2. A gerund and a plural object for guides, commands for tasks: `writing-commit-messages`, `configure-eslint`
3. A prefix for guides: `about-writing-commit-messages`, `on-naming-files`

## Decision Outcome

Chosen option: **a gerund for guides**, because the form alone tells a guide from a task, without a longer name. A task that creates a file starts with `create`, such as `create-gitignore`. `write` stays for prose and comments, such as `write-docs`, `write-adr`, and `write-jsdoc`. `lint:standards` accepts a verb from its list, or a gerund.

### Consequences

- **Good:** names that say if a skill runs a task or explains a convention.
- **Bad:** more `/rede:<skill>` commands change, a breaking change for users. The check cannot tell a guide from a task: reviewers do.
