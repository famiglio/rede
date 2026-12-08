---
id: scripts
name: Scripts
paths:
  - 'scripts/**'
---

The scripts are TypeScript that Node.js 26 runs directly, without a build
step. The tests run with `node --test scripts/`.

- Use only syntax that Node.js strips at run time: no enums, no namespaces,
  no parameter properties. Import local files with their `.ts` extension.
- Every module starts with an `@file` JSDoc comment, and exported functions
  and types have JSDoc, as `@famiglio/eslint-plugin` requires.
- `lint-standards.ts` enforces ADR 0006 and `standards/documentation.md`.
  When a check changes, the standard or the ADR must say the same thing, and
  `lint-standards.test.ts` must cover the new case.
- Flag tests that were changed only to make them pass.
- Problems are reported as `file:line message`, and the script exits non-zero
  when it finds any.
