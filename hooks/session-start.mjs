/**
 * @file The hook that runs when a session starts. If the project has
 * standards, it tells the agent where they are; if not, it prints nothing.
 * It runs on the computer of the people who install the plugin, so it is plain
 * JavaScript without dependencies: Node.js does not run TypeScript files
 * inside `node_modules`. It only looks for files, and never changes them.
 * @see {@link https://code.claude.com/docs/en/hooks | Claude Code hooks}
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Lists a folder and the ones above it, up to the root of its Git repository.
 *
 * @param {string} folder - The absolute path of the folder.
 * @returns {string[]} The nearest first, or only the folder outside Git.
 */
function listProjectFolders(folder) {
  const folders = [folder];
  let current = folder;
  while (!existsSync(path.join(current, '.git'))) {
    const parent = path.dirname(current);
    if (parent === current) return [folder];
    current = parent;
    folders.push(current);
  }
  return folders;
}

/**
 * Says whether a folder has `docs/standards/`, with at least one page.
 *
 * @param {string} folder - The path of the folder.
 * @returns {boolean} Whether there are standards to read.
 */
function hasStandards(folder) {
  const standards = path.join(folder, 'docs', 'standards');
  return (
    existsSync(standards) &&
    readdirSync(standards).some((name) => name.endsWith('.md'))
  );
}

/**
 * Reads the folder where the agent works from the input of the hook.
 *
 * @param {string} input - The JSON text that the agent sends.
 * @returns {string} The absolute path of the folder.
 */
function readWorkingFolder(input) {
  const cwd = JSON.parse(input)?.cwd;
  if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) {
    throw new TypeError('The input must have the absolute path of "cwd".');
  }
  return cwd;
}

/**
 * Looks for the standards, and prints what the agent has to know.
 */
function main() {
  if (process.env.REDE_HOOKS === 'off') return;

  const cwd = readWorkingFolder(readFileSync(0, 'utf8'));
  const project = listProjectFolders(cwd).find((folder) =>
    hasStandards(folder),
  );
  if (project === undefined) return;

  const standards = path
    .relative(cwd, path.join(project, 'docs', 'standards'))
    .replaceAll(path.sep, '/');
  const additionalContext = [
    `This project has its standards in \`${standards}/\`, one page for each topic.`,
    'Before you create or edit a file, list that folder, and read the page that covers the file.',
    'If `<standard>.local.md` is next to a page, read it too: it wins where the two differ.',
  ].join(' ');
  console.log(
    JSON.stringify({
      hookSpecificOutput: { additionalContext, hookEventName: 'SessionStart' },
    }),
  );
}

try {
  main();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`rede could not look for the standards: ${reason}`);
  process.exitCode = 1;
}
