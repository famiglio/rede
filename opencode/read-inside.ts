/**
 * @file Reads the files of the plugin, and no other ones.
 */

import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

/**
 * Reads a file of the plugin, after checking that it is not a link to a file
 * outside it.
 *
 * @param root - The folder of the plugin.
 * @param file - The path of the file.
 * @returns The text of the file.
 */
export function readInside(root: string, file: string): string {
  // Follow the links first: the real path decides.
  const base = realpathSync(root);
  const resolved = realpathSync(file);
  const relative = path.relative(base, resolved);
  if (
    relative === '' ||
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    !resolved.startsWith(base + path.sep)
  ) {
    throw new Error(`${file} must stay inside the folder of the plugin.`);
  }
  return readFileSync(resolved, 'utf8');
}
