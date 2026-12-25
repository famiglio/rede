/**
 * @file Reads what the list of the standards says about each one.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { README } from './paths.ts';
import { readKinds } from './read-kinds.ts';
import type { StandardEntry } from './standards-index.ts';

/**
 * The kind of the standards that every project needs.
 */
const EVERY_PROJECT = 'all';

/**
 * What `standards/README.md` says about one standard.
 */
type Description = Pick<StandardEntry, 'appliesTo' | 'group' | 'title'>;

/**
 * Reads what `standards/README.md` says about each standard.
 *
 * @param root - The folder of the package.
 * @returns The descriptions, by the name of the standard.
 */
export function readDescriptions(root: string): Map<string, Description> {
  const lines = readFileSync(path.join(root, README), 'utf8').split(/\r?\n/);
  const kinds = readKinds(lines);
  const descriptions = new Map<string, Description>();

  // Each heading starts a group, and each row of its table is a standard.
  let group = '';
  for (const line of lines) {
    group = /^## (.+)$/.exec(line)?.[1]?.trim() ?? group;
    const [, title, name] =
      /^\| *\[([^\]]+)\]\(([^)#/]+)\.md\)/.exec(line) ?? [];
    if (title === undefined || name === undefined) continue;
    if (descriptions.has(name)) {
      throw new Error(`${README} has ${name}.md in two rows. Keep one.`);
    }

    // `all` already includes the other kinds.
    const appliesTo = kinds.get(name) ?? [];
    if (appliesTo.length > 1 && appliesTo.includes(EVERY_PROJECT)) {
      throw new Error(
        `${README} has ${name}.md in "${EVERY_PROJECT}" and in other kinds. Keep only "${EVERY_PROJECT}", or remove it from there.`,
      );
    }

    descriptions.set(name, { title, group, appliesTo });
  }
  return descriptions;
}
