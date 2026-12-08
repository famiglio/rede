---
id: scripts
name: Scripts
paths:
  - 'scripts/**'
  - 'skills/*/scripts/**'
---

The scripts are TypeScript that Node.js runs directly, without a build step.
The scripts of a skill ship to other projects, so each one is
self-contained: it imports only Node.js built-ins and the packages it names
in the skill's `compatibility`. The tests stay in `scripts/` and run with
`node --test scripts/`.

- Use only syntax that Node.js strips at run time: no enums, no namespaces,
  no parameter properties. Import local files with their `.ts` extension.
- Every module starts with an `@file` JSDoc comment, and exported functions
  and types have JSDoc, as `@famiglio/eslint-plugin` requires.
- `lint-standards.ts` and `lint-skills.ts` enforce ADR 0006 and
  `standards/documentation.md`. When a check changes, the standard, the
  `references/problems.md` of its skill and the tests in `scripts/` must say
  the same thing.
- Flag tests that were changed only to make them pass.
- Problems are reported as `file:line message`, and the script exits non-zero
  when it finds any.
