/**
 * @file ESLint configuration: finds problems in code, JSON, and Markdown.
 *
 * Documentation: https://eslint.org
 * Dependencies:
 *   - `eslint`
 *   - `@famiglio/eslint-plugin`
 */

import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  famiglio.configs.recommended,
  {
    files: ['**/*.md'],
    language: 'markdown/gfm',
    languageOptions: { frontmatter: 'yaml' },
  },
]);
