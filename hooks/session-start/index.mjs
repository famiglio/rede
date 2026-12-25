/**
 * @file The hook that runs when a session starts. If the project has
 * standards, it tells the agent where they are; if not, it prints nothing.
 * It runs on the computer of the people who install the plugin, so it is plain
 * JavaScript without dependencies: Node.js does not run TypeScript files
 * inside `node_modules`. It only looks for files, and never changes them.
 * @see {@link https://code.claude.com/docs/en/hooks | Claude Code hooks}
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { hasStandards } from './has-standards.mjs';
import { listProjectFolders } from './list-project-folders.mjs';
import { readWorkingFolder } from './read-working-folder.mjs';

/**
 * Looks for the standards, and prints what the agent has to know.
 */
function startSession() {
  if (process.env.REDE_HOOKS === 'off') return;

  // 1. Find the nearest folder of the project that has standards.
  const cwd = readWorkingFolder(readFileSync(0, 'utf8'));
  const project = listProjectFolders(cwd).find((folder) =>
    hasStandards(folder),
  );
  if (project === undefined) return;

  // 2. Tell the agent where they are, from the folder where it works.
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
  startSession();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`rede could not look for the standards: ${reason}`);
  process.exitCode = 1;
}
