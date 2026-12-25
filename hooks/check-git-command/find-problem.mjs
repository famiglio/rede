/**
 * @file Decides if a shell text can run.
 */

import { OPTIONS } from './git-options.mjs';
import { readArguments } from './read-arguments.mjs';
import { readGitCommand } from './read-git-command.mjs';
import { splitCommands } from './split-commands.mjs';

/**
 * What to tell the agent about a command that skips the hooks.
 */
const SKIPS_HOOKS =
  'it skips the Git hooks, and the same check fails later in CI. Fix what the hook reports, and run the command again without this option. If that is not possible, ask the person.';

/**
 * What to tell the agent about a push that uses force.
 */
const FORCES_PUSH =
  'it can delete the work of other people on the remote. Ask the person first. If they agree, and nobody else uses the branch, `--force-with-lease` stops when the remote has commits that you do not have.';

/**
 * Says why a shell text must not run.
 *
 * @param {string} text - What the shell would run.
 * @returns {string | undefined} The reason for the agent, or `undefined` when
 *   the hook has nothing against it.
 */
export function findProblem(text) {
  for (const words of splitCommands(text)) {
    // 1. Only a commit or a push can be a problem.
    const git = readGitCommand(words);
    if (git?.name !== 'commit' && git?.name !== 'push') continue;

    const { options, others } = readArguments(git.args, OPTIONS[git.name]);

    // 2. Refuse to skip the hooks. In `git push`, `-n` is only a dry run.
    const skip = options.find(
      (option) =>
        option === '--no-verify' || (option === '-n' && git.name === 'commit'),
    );
    if (skip !== undefined) {
      return `rede refused \`git ${git.name} ${skip}\`: ${SKIPS_HOOKS}`;
    }
    if (git.name === 'commit') continue;

    // 3. Refuse to force a push, with an option or with a `+`.
    const force =
      options.find((option) => option === '--force' || option === '-f') ??
      others.find((other) => other.startsWith('+'));
    if (force !== undefined) {
      return `rede refused \`git push ${force}\`: ${FORCES_PUSH}`;
    }
  }
  return undefined;
}
