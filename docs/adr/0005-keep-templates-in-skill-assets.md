# 0005. Keep Templates in Skill Assets

- **Status:** accepted
- **Date:** 2026-12-05

## Context and Problem Statement

The templates were in `templates/`, with a README that repeated the rules of CONTRIBUTING. Agents that write a skill, a rule, or a standard need the template and its rules together.

## Considered Options

1. `templates/` at the root
2. The assets of the skill that explains each template, named `<name>.template.md`

## Decision Outcome

Chosen option: **skill assets**, because the `writing-agent-skills`, `writing-agent-rules`, and `writing-standards` skills hold both the rules and the template. The `.template` role keeps agents from loading a template as a skill.

### Consequences

- **Good:** one place for each format, which agents can use in any repository.
- **Bad:** the templates are deeper in the tree, and `lint:standards` must reject an asset named `SKILL.md`.
