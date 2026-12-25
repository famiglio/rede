/**
 * @file Finds the Git command in the words of a shell command.
 */

/**
 * The words that can come before a command, and do not change what it does.
 */
const PREFIXES = new Set([
  '!',
  'command',
  'do',
  'elif',
  'else',
  'env',
  'exec',
  'if',
  'nohup',
  'sudo',
  'then',
  'time',
  'until',
  'while',
  '{',
]);

/**
 * The options of `git` itself whose value is the next word.
 */
const GIT_OPTIONS_WITH_VALUE = new Set([
  '--config-env',
  '--exec-path',
  '--git-dir',
  '--namespace',
  '--work-tree',
  '-C',
  '-c',
]);

/**
 * Finds the Git command that the words run.
 *
 * @param {string[]} words - The words of one shell command.
 * @returns {{ args: string[], name: string } | undefined} The command, such as
 *   `push`, and what comes after it.
 */
export function readGitCommand(words) {
  // 1. Skip what can come before a command, such as `sudo` or `NAME=value`.
  let index = 0;
  while (PREFIXES.has(words[index] ?? '') || /^\w+=/u.test(words[index] ?? ''))
    index++;

  // 2. Only Git counts, also with its path.
  if (!/^(?:.*[/\\])?git(?:\.exe)?$/u.test(words[index] ?? '')) return;
  index++;

  // 3. Skip the options of Git itself: the name of the command is next.
  while (words[index]?.startsWith('-')) {
    index += GIT_OPTIONS_WITH_VALUE.has(words[index] ?? '') ? 2 : 1;
  }
  const name = words[index];
  return name === undefined
    ? undefined
    : { args: words.slice(index + 1), name };
}
