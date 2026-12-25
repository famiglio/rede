/**
 * @file Reads which projects need each standard.
 */

import { README } from './paths.ts';

/**
 * Reads the kinds of project that need each standard, from the list of
 * `standards/README.md`.
 *
 * @param lines - The lines of the page.
 * @returns The kinds of each standard, by its name.
 */
export function readKinds(lines: readonly string[]): Map<string, string[]> {
  const kinds = new Map<string, string[]>();
  for (const line of lines) {
    // Each kind of project is one line of a list.
    const kind = /^- \*\*`([a-z-]+)`\*\*/.exec(line)?.[1];
    if (kind === undefined) continue;

    // The links of the line are the standards of that kind.
    for (const [, name = ''] of line.matchAll(/\]\(([^)#/]+)\.md\)/g)) {
      const others = kinds.get(name) ?? [];
      if (others.includes(kind)) {
        throw new Error(
          `${README} has ${name}.md twice in the kind "${kind}".`,
        );
      }
      kinds.set(name, [...others, kind]);
    }
  }
  return kinds;
}
