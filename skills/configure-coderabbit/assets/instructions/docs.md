---
id: docs
name: Documentation
paths:
  - 'README.md'
  - 'docs/**'
exclude:
  - 'docs/adr/**'
  - 'docs/standards/**'
---

Check documentation against `docs/standards/documentation.md` and
`docs/standards/repository-baseline.md`:

- Keep adopted standard copies under `docs/standards/` unchanged (AG-7, AG-8).
- Write in plain English with short sentences and the active voice (DOC-9).
- Link to the adopted standard that holds a rule instead of repeating it (DOC-1).
- Check that relative links resolve (DOC-10) and documented commands match the
  project's manifests and workflows (RB-1).
