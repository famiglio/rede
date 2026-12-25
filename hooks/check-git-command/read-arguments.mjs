/**
 * @file Splits the arguments of a Git command into options and the rest.
 */

import { readLetters } from './read-letters.mjs';

/**
 * Reads the options and the other arguments of a Git command, without the
 * values of the options.
 *
 * @param {string[]} args - What comes after the name of the command.
 * @param {import('./git-options.mjs').OptionsSpec} spec - How to read them.
 * @returns {{ options: string[], others: string[] }} The options, one letter
 *   for each short one, and the rest.
 */
export function readArguments(args, spec) {
  const options = [];
  const others = [];
  for (let index = 0; index < args.length; index++) {
    const arg = args[index] ?? '';

    // After `--` there are no more options.
    if (arg === '--') {
      others.push(...args.slice(index + 1));
      break;
    }

    // The value of an option is not an argument, so skip it.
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
