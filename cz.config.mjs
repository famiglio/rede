/**
 * @file czg configuration for this project: the questions of `pnpm commit`.
 * @see {@link https://cz-git.qbb.sh/config/ | czg configuration documentation}
 */

import { scopes } from './commitlint.config.mjs';

/**
 * @type {import('czg').CommitizenGitOptions}
 */
export default {
  scopes,
  allowCustomScopes: false,
  allowEmptyScopes: true,
  useEmoji: false,
  upperCaseSubject: false,
  // Commitlint allows 100 characters. czg checks the length before it adds the
  // "!" of a breaking change, so one character is kept free for it.
  maxHeaderLength: 99,
};
