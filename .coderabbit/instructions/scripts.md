---
id: scripts
name: Scripts
paths:
  - 'scripts/**'
  - 'skills/*/scripts/**'
---

Scripts in `scripts/` automate repository operations. They run with elevated permissions in CI and locally.

The scripts are TypeScript that Node.js runs directly, without a build step.
The scripts of a skill ship to other projects, so each one is
self-contained: it imports only Node.js built-ins and the packages it names
in the skill's `compatibility`. The tests stay in `scripts/` and run with
`node --test scripts/`.

## Rules

- **No secrets**: Never hardcode tokens, keys, or passwords. Use environment variables or GitHub secrets.
- **Idempotency**: Scripts must be safe to run multiple times. Use `fs.existsSync` checks before writing.
- **Exit codes**: Exit with `0` on success, non-zero on failure. Use `process.exitCode = 1` instead of `process.exit(1)`.
- **Logging**: Use `console.log` for info, `console.error` for errors. Structured JSON is preferred for machine parsing.
- **Permissions**: `apply-repository-settings.ts` modifies branch protection, rulesets, and GitHub settings. It requires `admin:repo_hook` and `repo` scopes.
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
