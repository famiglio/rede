/**
 * @file The hook that runs before each shell command. It refuses a Git command
 * that skips the Git hooks or forces a push, and tells the agent why. It is a
 * net for mistakes, and not a security boundary: it reads the usual ways to
 * write a command, and lets through what it does not understand. Like the
 * other hooks, it is plain JavaScript without dependencies.
 * @see {@link https://code.claude.com/docs/en/hooks | Claude Code hooks}
 */

import { readFileSync } from 'node:fs';

/**
 * Where a shell command ends and the next one starts.
 */
const SEPARATORS = new Set(['\n', '&', '(', ')', ';', '`', '|']);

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
 * How to read the options of the Git commands that the hook checks: the ones
 * whose value is the next word, and the letters that take the rest of a word
 * such as `-am` as their value.
 */
const OPTIONS = {
  commit: {
    attached: 'uS',
    long: new Set([
      '--author',
      '--cleanup',
      '--date',
      '--file',
      '--fixup',
      '--message',
      '--pathspec-from-file',
      '--reedit-message',
      '--reuse-message',
      '--squash',
      '--template',
      '--trailer',
    ]),
    short: 'CFcmt',
  },
  push: {
    attached: '',
    long: new Set(['--exec', '--push-option', '--receive-pack', '--repo']),
    short: 'o',
  },
};

const SKIPS_HOOKS =
  'it skips the Git hooks, and the same check fails later in CI. Fix what the hook reports, and run the command again without this option. If that is not possible, ask the person.';

const FORCES_PUSH =
  'it can delete the work of other people on the remote. Ask the person first. If they agree, and nobody else uses the branch, `--force-with-lease` stops when the remote has commits that you do not have.';

/**
 * Splits a shell text into commands, and each command into words. Quotes keep
 * their text in one word, so a commit message never looks like an option.
 *
 * @param {string} text - What the shell would run.
 * @returns {string[][]} The words of each command.
 */
function splitCommands(text) {
  // The text of a heredoc is data, such as a commit message.
  const source = text
    .replaceAll('\r\n', '\n')
    .replaceAll(
      /<<-?[ \t]*(?<quote>["']?)(?<end>\w+)\k<quote>(?<rest>[^\n]*)\n(?:[^\n]*\n)*?[ \t]*\k<end>(?=[\n)]|$)/gu,
      '$<rest>',
    )
    .replaceAll('\\\n', ' ');
  /**
  @type {string[][]}
  */
  const commands = [[]];
  /**
  @type {string | undefined}
  */
  let word;
  let quote = '';

  /**
   * Adds the current word to the current command.
   */
  function endWord() {
    if (word !== undefined) commands.at(-1)?.push(word);
    word = undefined;
  }

  for (let index = 0; index < source.length; index++) {
    const character = source.charAt(index);
    if (character === '\\' && quote !== "'") {
      index++;
      word = (word ?? '') + source.charAt(index);
    } else if (quote !== '') {
      if (character === quote) quote = '';
      else word += character;
    } else if (character === '"' || character === "'") {
      quote = character;
      word ??= '';
    } else if (SEPARATORS.has(character)) {
      endWord();
      commands.push([]);
    } else if (character === ' ' || character === '\t') {
      endWord();
    } else if (character === '#' && word === undefined) {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end - 1;
    } else {
      word = (word ?? '') + character;
    }
  }
  endWord();
  return commands.filter((words) => words.length > 0);
}

/**
 * Finds the Git command that the words run.
 *
 * @param {string[]} words - The words of one shell command.
 * @returns {{ args: string[], name: string } | undefined} The command, such as
 *   `push`, and what comes after it.
 */
function readGitCommand(words) {
  let index = 0;
  while (PREFIXES.has(words[index] ?? '') || /^\w+=/u.test(words[index] ?? ''))
    index++;
  if (!/^(?:.*[/\\])?git(?:\.exe)?$/u.test(words[index] ?? '')) return;
  index++;
  while (words[index]?.startsWith('-')) {
    index += GIT_OPTIONS_WITH_VALUE.has(words[index] ?? '') ? 2 : 1;
  }
  const name = words[index];
  return name === undefined
    ? undefined
    : { args: words.slice(index + 1), name };
}

/**
 * Reads a word of short options, such as `am` of `-am`.
 *
 * @param {string} word - The letters, without the `-`.
 * @param {(typeof OPTIONS)[keyof typeof OPTIONS]} spec - How to read them.
 * @returns {{ letters: string[], takesNext: boolean }} The options, and
 *   whether the next word is the value of the last one.
 */
function readLetters(word, { attached, short }) {
  const all = [...word];
  const last = all.findIndex(
    (letter) => attached.includes(letter) || short.includes(letter),
  );
  const letters = last === -1 ? all : all.slice(0, last + 1);
  return {
    letters: letters.map((letter) => `-${letter}`),
    takesNext: last === all.length - 1 && short.includes(all[last] ?? ' '),
  };
}

/**
 * Reads the options and the other arguments of a Git command, without the
 * values of the options.
 *
 * @param {string[]} args - What comes after the name of the command.
 * @param {(typeof OPTIONS)[keyof typeof OPTIONS]} spec - How to read them.
 * @returns {{ options: string[], others: string[] }} The options, one letter
 *   for each short one, and the rest.
 */
function readArguments(args, spec) {
  const options = [];
  const others = [];
  for (let index = 0; index < args.length; index++) {
    const arg = args[index] ?? '';
    if (arg === '--') {
      others.push(...args.slice(index + 1));
      break;
    }
    if (arg.startsWith('--')) {
      options.push(arg);
      if (spec.long.has(arg)) index++;
    } else if (arg.startsWith('-')) {
      const { letters, takesNext } = readLetters(arg.slice(1), spec);
      options.push(...letters);
      if (takesNext) index++;
    } else {
      others.push(arg);
    }
  }
  return { options, others };
}

/**
 * Says why a shell text must not run.
 *
 * @param {string} text - What the shell would run.
 * @returns {string | undefined} The reason for the agent, or `undefined` when
 *   the hook has nothing against it.
 */
function findProblem(text) {
  for (const words of splitCommands(text)) {
    const git = readGitCommand(words);
    if (git?.name !== 'commit' && git?.name !== 'push') continue;

    const { options, others } = readArguments(git.args, OPTIONS[git.name]);
    // In `git push`, `-n` is only a dry run.
    const skip = options.find(
      (option) =>
        option === '--no-verify' || (option === '-n' && git.name === 'commit'),
    );
    if (skip !== undefined) {
      return `rede refused \`git ${git.name} ${skip}\`: ${SKIPS_HOOKS}`;
    }
    if (git.name === 'commit') continue;

    const force =
      options.find((option) => option === '--force' || option === '-f') ??
      others.find((other) => other.startsWith('+'));
    if (force !== undefined) {
      return `rede refused \`git push ${force}\`: ${FORCES_PUSH}`;
    }
  }
  return undefined;
}

/**
 * Reads the command of the agent, and refuses it if it has a problem.
 */
function main() {
  if (process.env.REDE_HOOKS === 'off') return;

  const command = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command;
  if (typeof command !== 'string') {
    throw new TypeError(
      'The input must have the text of "tool_input.command".',
    );
  }
  const permissionDecisionReason = findProblem(command);
  if (permissionDecisionReason === undefined) return;
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason,
      },
    }),
  );
}

try {
  main();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`rede could not check the command: ${reason}`);
  process.exitCode = 1;
}
