---
id: writing-jsdoc
description: 'Document the code you export, so people can read it in their editor.'
labels: [code, typescript, documentation]
---

# Code comments with JSDoc

> Document the code you export, so people can read it in their editor.

---

## Purpose

Editors show JSDoc comments when someone uses your function. They are often the only documentation people read.

## Prerequisites

- You know which functions and types the module exports.

## Dependencies

- None. ESLint can check the comments with `eslint-plugin-jsdoc`.

---

## Describe the code

### Correct way

Say what it does first. Add an `@example` if it is not obvious how to use it. Start each source file with a `/** @file ... */` comment.

### Bad way

```ts
/** This function is the findPort function. */
```

## Describe the parameters

### Correct way

```ts
/** @param from - The first port to try. */
```

### Bad way

```ts
/** @param {number} from */
```

TypeScript already shows the type, and the meaning is missing.

## Mention packages

### Correct way

Put a name such as `` `@org/pkg` `` in backticks.

### Bad way

Writing it without backticks. The parser then reads `@org` as a tag.

---

## Examples

```ts
/**
 * @file Helpers for network ports.
 */

/**
 * Finds the first free port in a range.
 *
 * @param from - The first port to try.
 * @returns The free port, or `undefined` if all are taken.
 * @example
 * const port = findPort(3000);
 */
export function findPort(from: number): number | undefined {
  // ...
}
```

---

## Verification

Hover over the function in your editor, and read the text that appears. If the project checks comments with ESLint, run `pnpm exec eslint .` too.

## Troubleshooting

| Problem                                   | Solution                                                     |
| ----------------------------------------- | ------------------------------------------------------------ |
| The comment does not appear in the editor | Start it with `/**`, and put it directly above the function. |
| Part of the text is missing               | Put package names that start with `@` in backticks.          |

## Related

- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.
- [TypeScript modules](./writing-typescript-modules.md): Write imports and types that work with modern Node.js.
- [Publishing to JSR](./publishing-to-jsr.md): Write exports that JSR can publish without slow type checks.
