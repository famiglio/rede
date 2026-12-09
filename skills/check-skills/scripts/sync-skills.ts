/**
 * @file Copies the requirements of each standard into the skills derived from
 * it, between the `famiglio:requirements` markers (ADR 0007), so that a skill
 * installed without the standards still has the text of every ID it cites.
 * lint-skills.ts reports a block that differs from its standard.
 *
 * Usage, from the project root:
 * `node sync-skills.ts [--skills skills] [--standards standards]`. It needs
 * Node.js 24.2 or later and the `yaml` package.
 */

import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import {
  findRequirementBlock,
  listSkills,
  type MarkdownFile,
  proseLines,
  readMarkdown,
  readStandards,
  requirementBlock,
} from './lint-skills.ts';

/**
Where the skills and the standards are.
*/
export interface SyncOptions {
  /**
  The directory of the skills, relative to the root. Default `skills`.
  */
  skills?: string;
  /**
  The directory of the standards, relative to the root. Default `standards`.
  */
  standards?: string;
}

/**
 * Finds where a new block goes: before the first `##` heading of the body,
 * which is `## Steps` in a skill that follows the format.
 * @param source The SKILL.md file.
 * @returns The index of the line to insert the block before.
 */
function insertionPoint(source: MarkdownFile): number {
  const heading = proseLines(source).find(([, text]) => text.startsWith('## '));
  return heading?.[0] ?? source.lines.length;
}

/**
 * Writes the requirement block of every skill whose standard exists.
 * @param root The root that file paths are relative to.
 * @param options Where the skills and the standards are.
 * @returns The files that changed, relative to the root.
 */
export function syncSkills(root: string, options: SyncOptions = {}): string[] {
  const { byId } = readStandards(root, options.standards ?? 'standards');
  const changed: string[] = [];
  const files = listSkills(root, options.skills ?? 'skills', []);
  for (const file of files) {
    const source = readMarkdown(root, file, []);
    const metadata = source.data?.['metadata'];
    const id =
      metadata !== null && typeof metadata === 'object'
        ? (metadata as Record<string, unknown>)['standard']
        : undefined;
    const standard = typeof id === 'string' ? byId.get(id) : undefined;
    if (standard === undefined) continue;

    const block = requirementBlock(standard);
    const found = findRequirementBlock(source);
    const lines = [...source.lines];
    if (found === undefined) {
      const hasStartMarker = proseLines(source).some(([, text]) =>
        /^\s*<!--\s*famiglio:requirements:start\b/.test(text),
      );
      if (hasStartMarker) {
        throw new Error(
          `Malformed requirement block in ${file}: the start marker has no matching end marker. Fix it by hand before syncing.`,
        );
      }
      lines.splice(insertionPoint(source), 0, ...block, '');
    } else {
      lines.splice(found.start, found.end - found.start + 1, ...block);
    }
    const text = lines.join('\n');
    if (text === source.lines.join('\n')) continue;
    writeFileSync(path.join(root, file), text);
    changed.push(file);
  }
  return changed;
}

/**
 * Runs the sync from the command line, and prints the files it changed.
 * @param args The command-line arguments: `--skills` and `--standards`.
 */
export function main(args: string[] = process.argv.slice(2)): void {
  const { values } = parseArgs({
    args,
    options: {
      skills: { type: 'string', default: 'skills' },
      standards: { type: 'string', default: 'standards' },
    },
  });
  const changed = syncSkills(process.cwd(), values);
  for (const file of changed) console.log(`Updated ${file}`);
  console.log(`Synced the requirements: ${changed.length} skill(s) changed.`);
}

if (import.meta.main) main();
