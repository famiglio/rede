# 0003. Name Rules after Their Topic

- **Status:** accepted
- **Date:** 2026-12-05

## Context and Problem Statement

The rules had to share the name of their skill, so they took gerunds too, such as `committing-changes`. The Claude Code and Antigravity docs, and other plugins, name rules after their topic, such as `testing.md`.

## Considered Options

1. The same gerund name as the skill
2. A noun for the topic, with the skill named inside the rule

## Decision Outcome

Chosen option: **a noun for the topic**, such as `atomic-commits`, because a rule is a limit, not a task. `lint:standards` checks that each rule names an existing skill.

### Consequences

- **Good:** names that match the agents' docs, and rules free to cover more than one skill.
- **Bad:** a rule and its skill no longer share a name, so the link is in the text.
