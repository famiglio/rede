/**
 * @file Vitest configuration for this project.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Count every file, also the ones that no test imports.
      include: ['opencode/**/*.ts', 'scripts/**/*.ts'],
      reporter: ['text'],
    },
  },
});
