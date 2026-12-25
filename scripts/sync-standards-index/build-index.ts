/**
 * @file Builds the index of the standards.
 */

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { FOLDER, README } from './paths.ts';
import { readDescriptions } from './read-descriptions.ts';
import { readVersion } from './read-version.ts';
import type { StandardsIndex } from './standards-index.ts';

/**
 * Builds the index from the files of a package.
 *
 * @param root - The folder of the package.
 * @returns The index that the package must have.
 */
export function buildIndex(root: string): StandardsIndex {
  const version = readVersion(root);

  // 1. Every page of the folder is a standard, except its README.
  const names = readdirSync(path.join(root, FOLDER), { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        entry.name !== 'README.md',
    )
    .map((entry) => path.basename(entry.name, '.md'))
    // A fixed locale: the order is the same on every computer.
    .toSorted((a, b) => a.localeCompare(b, 'en'));
  if (names.length === 0) {
    throw new Error(
      `There are no standards in ${FOLDER}/. Run this script in the main folder of rede.`,
    );
  }

  // 2. Describe each one with what the README says, and stop if it says
  // nothing.
  const descriptions = readDescriptions(root);
  return {
    version,
    standards: names.map((name) => {
      const file = `${FOLDER}/${name}.md`;
      const description = descriptions.get(name);
      if (description === undefined) {
        throw new Error(`Add ${file} to one of the tables of ${README}.`);
      }
      if (description.appliesTo.length === 0) {
        throw new Error(
          `Add ${file} to the kinds of project that need it, in ${README}.`,
        );
      }

      // 3. The hash is the same on every system. Git can check out the file with CRLF on Windows.
      const text = readFileSync(path.join(root, file), 'utf8');
      const sha256 = createHash('sha256')
        .update(text.replaceAll('\r\n', '\n'))
        .digest('hex');
      return { name, path: file, ...description, sha256 };
    }),
  };
}
