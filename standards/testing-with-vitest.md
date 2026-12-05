---
id: testing-with-vitest
description: 'Run fast tests for your TypeScript code.'
labels: [tooling, testing, typescript]
---

# Vitest

> Run fast tests for your TypeScript code.

---

## Purpose

[Vitest](https://vitest.dev/) shows you quickly if a change breaks something.

## Prerequisites

- The package has a `vitest.config.ts` file.

## Dependencies

- `vitest`
- `@vitest/coverage-v8`, to measure coverage

---

## Organize the tests

### Correct way

Put them in `tests/`, with the same names as the source files: `tests/parse-port.test.ts` for `src/parse-port.ts`.

### Bad way

Temporary files in folders that Git tracks. Use the system's temporary folder, and delete them afterward.

## Test real behavior

### Correct way

Use the real code, and replace a part with a mock only when you have to.

### Bad way

A test that checks only that a mock was called.

## Keep tests independent

### Correct way

Set `restoreMocks` and `unstubEnvs` to `true`.

### Bad way

A test that passes only when another one runs first.

---

## Examples

`tests/parse-port.test.ts`:

```ts
import { expect, it } from 'vitest';

import { parsePort } from '../src/parse-port.js';

it('rejects text', () => {
  expect(() => parsePort('abc')).toThrow();
});
```

```bash
pnpm exec vitest run
pnpm exec vitest run parse-port
pnpm exec vitest run --coverage
```

---

## Verification

```bash
pnpm exec vitest run
git status --short
```

The tests pass and leave no files behind.

## Troubleshooting

| Problem                                       | Solution                                                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------------- |
| A test passes alone but fails with the others | It shares data with another test. Restore the mocks, and create new data for each test. |
| Vitest finds no tests                         | Check that `include` matches the file names.                                            |

## Related

- [Playwright](./testing-with-playwright.md): Test your application in a real browser, the way a person uses it.
- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing.
