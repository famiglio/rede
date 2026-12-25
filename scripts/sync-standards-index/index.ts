/**
 * @file Checks that `standards/index.json` lists every standard of the current
 * folder, with the version of `package.json`, the hash of each file, and what
 * `standards/README.md` says about it, so that other tools can choose the
 * standards of a project, and tell an old copy from an edited one. Writes it
 * again with `--fix`.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { buildIndex } from './build-index.ts';
import { formatIndex } from './format-index.ts';
import { INDEX } from './paths.ts';

/**
 * Runs the script from the command line.
 */
function syncStandardsIndex(): void {
  const { values } = parseArgs({
    options: { fix: { type: 'boolean', default: false } },
  });

  // 1. Compare the file with what it must have.
  const root = process.cwd();
  const file = path.join(root, INDEX);
  const expected = formatIndex(buildIndex(root));
  const current = existsSync(file) ? readFileSync(file, 'utf8') : undefined;

  if (current === expected) {
    console.log(`${INDEX} matches the standards.`);
    return;
  }

  // 2. Write it again, or say how to do it.
  if (values.fix) {
    writeFileSync(file, expected);
    console.log(`Updated ${INDEX}.`);
    return;
  }

  console.error(
    `${INDEX} ${current === undefined ? 'is missing' : 'does not match the standards, their README.md, or the version of package.json'}.\nRun this script again with --fix to update.`,
  );
  process.exitCode = 1;
}

if (import.meta.main) {
  try {
    syncStandardsIndex();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
