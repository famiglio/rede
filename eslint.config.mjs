/**
 * @file ESLint flat configuration for the Famiglio Rede repository.
 */

import { defineConfig } from 'eslint/config';
import spellbook from '@famiglio/eslint-plugin';

export default defineConfig([spellbook.configs.recommended]);
