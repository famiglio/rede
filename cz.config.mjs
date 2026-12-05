/**
 * @file czg configuration: the prompt that writes commit messages.
 *
 * Documentation: https://cz-git.qbb.sh
 * Dependencies:
 *   - `czg`
 *   - `@famiglio/cz-config`
 */

import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

export default definePrompt({
  ...config,
  useEmoji: true,
});
