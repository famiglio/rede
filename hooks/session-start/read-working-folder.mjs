/**
 * @file Reads where the agent works.
 */

import path from 'node:path';

/**
 * Reads the folder where the agent works from the input of the hook.
 *
 * @param {string} input - The JSON text that the agent sends.
 * @returns {string} The absolute path of the folder.
 */
export function readWorkingFolder(input) {
  const cwd = JSON.parse(input)?.cwd;
  if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) {
    throw new TypeError('The input must have the absolute path of "cwd".');
  }
  return cwd;
}
