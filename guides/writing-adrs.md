---
id: writing-adrs
description: 'Record why you made an important technical choice.'
labels: [workflow, documentation]
---

# Architecture decision records

> Record why you made an important technical choice.

---

## Purpose

An architecture decision record (ADR) saves people from guessing the reasons for a choice a year later.

## Prerequisites

- The choice is hard to reverse or affects the whole system, such as a framework, a database, or a public API.

## Dependencies

- None

---

## Write a record

### Correct way

1. Create `docs/adr/NNNN-short-title.md` with the next free number, starting at `0001`.
2. Describe the problem in a few sentences.
3. Compare at least two options. Keeping things as they are can be one of them.
4. Record the decision, with its good and bad consequences.

### Bad way

- A record for a routine fix.
- A record with one option and no disadvantages.

## Change a decision

### Correct way

Write a new record. Then set the status of the old one to `superseded by NNNN`, with a link.

### Bad way

Rewriting the accepted record, which erases the original reasons.

---

## Examples

`docs/adr/0002-use-postgres.md`:

```markdown
# 0002. Use PostgreSQL

- **Status:** accepted
- **Date:** 2026-03-14

## Context and Problem Statement

Orders need transactions across several tables, and the team already runs PostgreSQL for billing.

## Considered Options

1. PostgreSQL
2. MongoDB

## Decision Outcome

Chosen option: **PostgreSQL**, because orders need transactions and the team knows how to run it.

### Consequences

- **Good:** one database to back up and monitor.
- **Bad:** schema changes need migrations.
```

---

## Verification

```bash
ls docs/adr
```

Each record has its own number.

## Troubleshooting

| Problem                           | Solution                                                             |
| --------------------------------- | -------------------------------------------------------------------- |
| Two records have the same number  | Give the newer one the next free number, and update the links to it. |
| Nobody agrees on the decision yet | Set the status to `proposed`.                                        |

## Related

- [Pull requests and reviews](./reviewing-pull-requests.md): Open small pull requests, and review them with clear, labeled comments.
