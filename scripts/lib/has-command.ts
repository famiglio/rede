/**
 * @file Looks for a command in the folders of PATH, and of PATHEXT on Windows.
 * Never runs it.
 */

import path from 'node:path';

import { isExecutable } from './is-executable.ts';

/**
 * Says whether a command is installed.
 *
 * @param command - The name of the command, such as `git`.
 * @param env - The environment variables to read.
 * @returns Whether a folder of PATH has it.
 */
export function hasCommand(
  command: string,
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const folders = (env['PATH'] ?? '').split(path.delimiter).filter(Boolean);
  // Only Windows sets PATHEXT: there, `git` is a file such as `git.exe`.
  const extensions = ['', ...(env['PATHEXT'] ?? '').split(';').filter(Boolean)];
  return folders.some((folder) =>
    extensions.some((extension) =>
      isExecutable(path.join(folder, command + extension)),
    ),
  );
}
