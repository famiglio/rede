---
description: Record hard-to-reverse architecture decisions as numbered MADR files in docs/adr/, and never rewrite an accepted one.
trigger: model_decision
---

# Architecture Decision Records

## Rules

1. Write an ADR for a choice that affects the whole system or is hard to reverse: a framework, a database, a public API or schema, a security boundary, or how the software is distributed. Skip routine fixes and local refactors.
2. Name it `docs/adr/NNNN-<kebab-case-title>.md`, with the next free number, starting at `0001`.
3. Compare at least two options, and write the good and the bad consequences of the decision.
4. Use the statuses `proposed`, `accepted`, `rejected`, `deprecated`, or `superseded by NNNN`.
5. Never rewrite an accepted ADR to reverse it. Write a new one, and change only the status of the old one to `superseded by NNNN`, with a link.

Use `skills/writing-adrs/SKILL.md` for the template and the checks.
