/**
 * @file ESLint flat configuration for the Famiglio Rede repository.
 */

import { defineConfig } from 'eslint/config';
import spellbook from '@famiglio/eslint-plugin';

export default defineConfig([
  spellbook.configs.recommended,
  {
    // Standards repeat their frontmatter title as the "#" heading (ADR 0006),
    // so the title must not count as a second H1.
    files: [
      'standards/**/*.md',
      'skills/write-standards/references/template.md',
    ],
    rules: {
      'markdown/no-multiple-h1': ['error', { frontmatterTitle: '' }],
    },
  },
]);
