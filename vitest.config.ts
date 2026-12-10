/**
 * @file Vitest configuration: the tests of the repository scripts, which sit
 * next to them (TT-7), with V8 coverage of the scripts and of the scripts
 * that the skills ship (TT-8).
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['hooks/**/*.ts', 'scripts/**/*.ts', 'skills/*/scripts/**/*.ts'],
      exclude: ['**/*.test.ts'],
      reporter: ['text-summary', 'html'],
    },
  },
});
