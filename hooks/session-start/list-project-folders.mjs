/**
 * @file Lists the folders of a project where the standards can be.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Lists a folder and the ones above it, up to the root of its Git repository.
 *
 * @param {string} folder - The absolute path of the folder.
 * @returns {string[]} The nearest first, or only the folder outside Git.
 */
export function listProjectFolders(folder) {
  const folders = [folder];
  let current = folder;

  // Go up until the root of the repository. Without one, do not look above.
  while (!existsSync(path.join(current, '.git'))) {
    const parent = path.dirname(current);
    if (parent === current) return [folder];
    current = parent;
    folders.push(current);
  }
  return folders;
}
