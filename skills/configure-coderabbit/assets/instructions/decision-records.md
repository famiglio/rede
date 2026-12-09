---
id: decision-records
name: Architecture decision records
paths:
  - 'docs/adr/**'
---

Check each ADR against `docs/standards/documentation.md` (DOC-6 to DOC-8, DOC-10):

- The file is named `NNNN-short-title.md`, and the number is the next one in
  order, with no gaps or duplicates.
- The heading is `# ADR NNNN: <title>`, followed by **Status**, **Date**,
  **Issue** (a link to the issue), and optional **Related**.
- The header states a clear status (such as `Proposed`, `Accepted`,
  `Rejected`, or `Superseded by ADR NNNN`). A superseded ADR links to its
  replacement, and the replacement links back.
- The sections are Context, Decision, Consequences, and Alternatives
  considered, in that order.
- The decision of an accepted ADR is never rewritten; flag any change to it
  and ask for a superseding ADR. Fixing a typo or broken link is fine.
- Relative links resolve.
