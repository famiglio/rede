---
description: Document TypeScript modules and public exports with short JSDoc that does not repeat the types.
trigger: glob
globs: '**/*.ts, **/*.tsx, **/*.mts, **/*.cts'
---

# JSDoc

## Rules

1. Start each hand-written source file with a `/** @file … */` block that says what it holds.
2. Document every public export: functions, classes and their public methods, constants, types, interfaces, and interface members. Skip generated files.
3. Start each comment with a plain sentence that says what the symbol does or is.
4. Never repeat the TypeScript types: write `@param from - The first port`, not `@param {number} from`.
5. Use `@param name - description`, and `@returns` for functions that return a value. Add `@example` for APIs that are not obvious, and `{@link name}` for references.
6. Put scoped package names in backticks, such as `` `@famiglio/eslint-plugin` ``, so they are not read as tags.

Use `skills/writing-jsdoc/SKILL.md` for an example and the checks.
