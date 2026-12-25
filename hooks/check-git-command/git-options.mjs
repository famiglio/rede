/**
 * @file How to read the options of the Git commands that the hook checks.
 */

/**
 * How to read the options of the Git commands that the hook checks: the ones
 * whose value is the next word, and the letters that take the rest of a word
 * such as `-am` as their value.
 */
export const OPTIONS = {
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

/**
 * How to read the options of one Git command.
 *
 * @typedef {(typeof OPTIONS)[keyof typeof OPTIONS]} OptionsSpec
 */
