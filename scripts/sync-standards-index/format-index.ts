/**
 * @file Writes the index as text.
 */

import type { StandardsIndex } from './standards-index.ts';

/**
 * Writes the index as text, in the format that Prettier accepts: a short list
 * stays on one line.
 *
 * @param index - What `buildIndex` returned.
 * @returns The text of `standards/index.json`.
 */
export function formatIndex(index: StandardsIndex): string {
  const text = JSON.stringify(index, undefined, 2).replaceAll(
    /"appliesTo": \[[^\]]*\]/g,
    (list) =>
      list.replaceAll(/\s+/g, ' ').replace('[ ', '[').replace(' ]', ']'),
  );
  return `${text}\n`;
}
