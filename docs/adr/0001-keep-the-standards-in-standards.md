# 0001. Keep the Standards in standards/

- **Status:** accepted
- **Date:** 2026-12-05

## Context and Problem Statement

The pages for people were in `docs/`, then in `guides/`. `docs/` is needed for the documents of rede itself, and a project that installs the pages needs a name that says what they are.

## Considered Options

1. `docs/`: the pages for people next to the internal documents
2. `guides/`: a generic name, that a project could also use for its own guides
3. `standards/`: the Famiglio standards, copied to `docs/standards/` in a project

## Decision Outcome

Chosen option: **`standards/`**, because the pages are standards that every project shares, and `docs/standards/` in a project reads as the local copy of them.

### Consequences

- **Good:** `docs/` documents rede, and the same names work in every project.
- **Bad:** every link and the check moved twice, and `lint:docs` became `lint:standards`.
