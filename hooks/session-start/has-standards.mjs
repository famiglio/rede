/**
 * @file Looks for the standards in a folder.
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * Says whether a folder has `docs/standards/`, with at least one page.
 *
 * @param {string} folder - The path of the folder.
 * @returns {boolean} Whether there are standards to read.
 */
export function hasStandards(folder) {
  const standards = path.join(folder, 'docs', 'standards');
  return (
    existsSync(standards) &&
    readdirSync(standards).some((name) => name.endsWith('.md'))
  );
}
