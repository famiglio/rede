---
name: testing-with-vitest
description: Write and run isolated TypeScript unit and integration tests with Vitest and V8 coverage - explicit imports, tests in tests/, restored mocks and env stubs, and temporary files outside the repository. Use when configuring vitest.config.ts, writing or fixing tests, or measuring coverage.
license: MIT
compatibility: Requires vitest and @vitest/coverage-v8. Tested with Vitest 5.1.
metadata:
  author: famiglio
  category: testing
---

# Testing with Vitest

Show quickly whether a change breaks something, with tests that do not depend on each other.

## Prerequisites

- The package has a `vitest.config.ts`, or you create one.
- The tests have their own `tests/tsconfig.json` (see the `configuring-typescript` skill).

## Procedure

1. **Install and configure:**

   ```bash
   pnpm add -D vitest @vitest/coverage-v8
   ```

   `vitest.config.ts`:

   ```ts
   import { defineConfig } from 'vitest/config';

   export default defineConfig({
     test: {
       include: ['tests/**/*.test.ts'],
       restoreMocks: true,
       unstubEnvs: true,
       coverage: {
         provider: 'v8',
         include: ['src/**/*.ts'],
         reporter: ['text', 'lcov'],
       },
     },
   });
   ```

   `restoreMocks` and `unstubEnvs` undo mocks and environment changes after each test.

2. **Import the test functions** from `vitest`, instead of using globals, so they never reach the source code:

   ```ts
   import { describe, expect, it } from 'vitest';
   ```

3. **Put the tests in `tests/`,** named after the source file: `tests/parse-port.test.ts` for `src/parse-port.ts`. Put shared helpers in files that do not end in `.test.ts`. Import the source with the `.js` extension: `../src/parse-port.js`.

4. **Test real behavior.** Use the real parsers and libraries, and mock only what you cannot run, such as a network service. A test that only checks that a mock was called proves little.

5. **Write temporary files in the system's temporary folder,** with `mkdtemp(path.join(os.tmpdir(), 'test-'))`, and delete them in `afterEach`. Never write into folders that Git tracks.

6. **Add the scripts:**

   ```json
   "test": "vitest run",
   "test:coverage": "vitest run --coverage"
   ```

## Verification

```bash
pnpm exec vitest run
git status --short
```

The tests pass, none is skipped by accident, and `git status` shows no files left behind.
