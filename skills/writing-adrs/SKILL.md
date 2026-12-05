---
name: writing-adrs
description: Write, supersede, and check Architecture Decision Records in the MADR format under docs/adr/. Use when a choice is hard to reverse or affects the whole system, when a decision changes, or when checking ADR names and numbers.
license: MIT
metadata:
  author: famiglio
  category: architecture
---

# Architecture Decision Records

An ADR saves people from guessing the reasons for a choice a year later.

## Prerequisites

- The choice affects the whole system or is hard to reverse, such as a framework, a database, a public API, or a security boundary. A routine fix needs no ADR.

## Procedure

1. **Find the next number** in `docs/adr/`, with four digits, starting at `0001`.
2. **Copy [`assets/madr-template.md`](assets/madr-template.md)** to `docs/adr/NNNN-<kebab-case-title>.md`.
3. **Fill it in:**
   - `Status`: `proposed` until the decision is agreed, then `accepted` or `rejected`. `Date`: today, as `YYYY-MM-DD`.
   - The context and the problem, in two to five concrete sentences.
   - At least two options. Keeping things as they are can be one.
   - The chosen option with its reason, and its good and bad consequences.
4. **To change a decision,** write a new ADR. In the old one, change only the status, to `superseded by NNNN`, with a link to the new one. Never rewrite the old reasons.

## Verification

```bash
bad=$(find docs/adr -maxdepth 1 -type f -name '*.md' -exec basename {} \; \
  | grep -Ev '^(README|template|[0-9]{4}(-[a-z0-9]+)+)\.md$')
[ -z "$bad" ] || {
  echo "Bad file names: $bad"
  exit 1
}
dup=$(find docs/adr -maxdepth 1 -type f -name '[0-9][0-9][0-9][0-9]-*.md' -exec basename {} \; \
  | cut -c1-4 | sort | uniq -d)
[ -z "$dup" ] || {
  echo "Duplicate numbers: $dup"
  exit 1
}
echo "ADR names and numbers are fine."
```
