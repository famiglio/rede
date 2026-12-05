# 0006. Name Skills with an Imperative Verb

- **Status:** accepted
- **Date:** 2026-12-05

## Context and Problem Statement

[ADR 0002](./0002-name-skills-with-a-gerund.md) named the skills with a gerund, such as `configuring-eslint`. People and agents call a skill as a command, `/rede:configuring-eslint`, and a command reads as an instruction. Commit summaries, issue titles, and the steps of every skill already use the imperative.

## Considered Options

1. Keep the gerund: `configuring-eslint`
2. An imperative verb and what it acts on: `configure-eslint`

## Decision Outcome

Chosen option: **an imperative verb**, because `/rede:configure-eslint` reads as the instruction it is, in the same mood as the rest of the repository. `lint:standards` checks that the name starts with a verb from a known list.

### Consequences

- **Good:** shorter names, and commands that read as instructions.
- **Bad:** every `/rede:<skill>` command changes again, a breaking change for users.
