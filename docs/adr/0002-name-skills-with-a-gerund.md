# 0002. Name Skills with a Gerund

- **Status:** superseded by [0006](./0006-name-skills-with-an-imperative-verb.md)
- **Date:** 2026-12-05

## Context and Problem Statement

The skills had tool names, such as `eslint`, and topics with mixed suffixes, such as `file-naming-conventions`. An agent chooses a skill from its name and description, and a name such as `eslint` does not say what the skill does.

## Considered Options

1. Gerund names, as Anthropic recommends: `configuring-eslint`
2. Prefixes by area: `setup-eslint`, `security-secrets`
3. Only fixing the inconsistent names

## Decision Outcome

Chosen option: **gerund names**, because they say what each skill does, in one form for the whole collection. `lint:standards` checks the form.

### Consequences

- **Good:** consistent names, and titles that match them.
- **Bad:** every `/rede:<skill>` command changed, a breaking change for users.
