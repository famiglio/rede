/**
 * @file Splits a shell text into commands and words.
 */

/**
 * Where a shell command ends and the next one starts.
 */
const SEPARATORS = new Set(['\n', '&', '(', ')', ';', '`', '|']);

/**
 * Splits a shell text into commands, and each command into words. Quotes keep
 * their text in one word, so a commit message never looks like an option.
 *
 * @param {string} text - What the shell would run.
 * @returns {string[][]} The words of each command.
 */
export function splitCommands(text) {
  // 1. Clean the text. A heredoc is data, such as a commit message.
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

  // 2. Read it one character at a time, and close a word or a command where the
  // shell does.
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

  // 3. The text can end in the middle of a word, or after a separator.
  endWord();
  return commands.filter((words) => words.length > 0);
}
