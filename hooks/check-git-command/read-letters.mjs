/**
 * @file Reads a word of short options.
 */

/**
 * Reads a word of short options, such as `am` of `-am`.
 *
 * @param {string} word - The letters, without the `-`.
 * @param {import('./git-options.mjs').OptionsSpec} spec - How to read them.
 * @returns {{ letters: string[], takesNext: boolean }} The options, and
 *   whether the next word is the value of the last one.
 */
export function readLetters(word, { attached, short }) {
  const all = [...word];

  // The first letter with a value ends the list: the rest is its value.
  const last = all.findIndex(
    (letter) => attached.includes(letter) || short.includes(letter),
  );

  const letters = last === -1 ? all : all.slice(0, last + 1);
  return {
    letters: letters.map((letter) => `-${letter}`),
    takesNext: last === all.length - 1 && short.includes(all[last] ?? ' '),
  };
}
