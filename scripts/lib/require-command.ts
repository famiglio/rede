/**
 * @file Checks that the external commands of a script are installed, so that
 * it can stop with a clear message before it does any work.
 */

import { hasCommand } from './has-command.ts';

/**
 * What to tell people when a command is missing.
 */
export interface CommandHelp {
  /**
   * Why the script needs the command, as a sentence.
   */
  readonly reason: string;
  /**
   * The page that says how to install it.
   */
  readonly url: string;
}

/**
 * Stops the script when a command is not installed.
 *
 * @param command - The name of the command, such as `git`.
 * @param help - What to tell people when it is missing.
 * @param env - The environment variables to read.
 */
export function requireCommand(
  command: string,
  help: CommandHelp,
  env: NodeJS.ProcessEnv = process.env,
): void {
  if (hasCommand(command, env)) return;
  throw new Error(
    `The command "${command}" is not installed, or is not in PATH. ${help.reason}\nInstall it, then run this script again: ${help.url}`,
  );
}
