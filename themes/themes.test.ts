/**
 * @file Tests of the color themes of the plugin. Claude Code ignores a wrong
 * token or color without an error, and cannot say that a text is hard to read:
 * these tests find the mistake first.
 */

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = path.dirname(import.meta.dirname);

/**
 * The content of a theme file.
 */
interface Theme {
  readonly base: string;
  readonly name: string;
  readonly overrides: Readonly<Record<string, string>>;
}

/**
 * The lowest contrast of a text, from WCAG 2.2, level AA.
 */
const MIN_CONTRAST = 4.5;

/**
 * Backgrounds that terminals often have, by the base of the theme. A theme
 * cannot set the background of the terminal.
 */
const TERMINALS: Readonly<Record<string, readonly string[]>> = {
  dark: ['#000000', '#1e1e1e', '#282c34'],
  light: ['#ffffff', '#fdf6e3'],
};

/**
 * The tokens that Claude Code draws on the background of the terminal.
 *
 * @see {@link https://code.claude.com/docs/en/terminal-config | Color tokens}
 */
const FOREGROUNDS = [
  'briefLabelClaude',
  'briefLabelYou',
  'claude',
  'claudeShimmer',
  'ide',
  'merged',
  'permission',
  'permissionShimmer',
  'planMode',
  'promptBorder',
  'promptBorderShimmer',
  'rate_limit_fill',
  'remember',
  'suggestion',
  'text',
];

/**
 * The tokens that Claude Code draws behind the text.
 */
const BACKGROUNDS = [
  'selectionBg',
  'userMessageBackground',
  'userMessageBackgroundHover',
];

const files = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith('.json'))
  .toSorted((a, b) => a.localeCompare(b));

/**
 * Reads a theme.
 *
 * @param file - The name of its file.
 * @returns Its content.
 */
function readTheme(file: string): Theme {
  // The tests below check every field that this type names.
  return JSON.parse(
    readFileSync(path.join(import.meta.dirname, file), 'utf8'),
  ) as Theme;
}

/**
 * Computes the relative luminance of a color, as WCAG defines it.
 *
 * @param color - A color, such as `#783ede`.
 * @returns A number from 0, for black, to 1, for white.
 */
function luminance(color: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * Computes the contrast of two colors, as WCAG defines it.
 *
 * @param first - A color, such as `#783ede`.
 * @param second - The other color.
 * @returns A number from 1, for the same color, to 21, for black on white.
 */
function contrast(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe('contrast', () => {
  it('is 21 for black on white, and 1 for the same color', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrast('#783ede', '#783ede')).toBe(1);
  });
});

describe('the themes', () => {
  it('are the ones that the README names', () => {
    const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');

    expect(files).toEqual(['rede-dark.json', 'rede-light.json']);
    for (const file of files) {
      expect(readme).toContain(`**${readTheme(file).name}**`);
    }
  });

  it.each([
    ['rede-dark.json', 'dark'],
    ['rede-light.json', 'light'],
  ])('%s starts from the %s theme of Claude Code', (file, base) => {
    expect(readTheme(file).base).toBe(base);
  });

  it.each(files)('%s sets only tokens that exist, as #rrggbb', (file) => {
    const { overrides } = readTheme(file);

    expect(new Set(Object.keys(overrides))).toEqual(
      new Set([...BACKGROUNDS, ...FOREGROUNDS, 'inverseText']),
    );
    for (const color of Object.values(overrides)) {
      expect(color).toMatch(/^#[\da-f]{6}$/u);
    }
  });

  it.each(files)('%s has colors that are easy to read', (file) => {
    const { base, overrides } = readTheme(file);
    const pairs = [
      ...FOREGROUNDS.flatMap((token) =>
        (TERMINALS[base] ?? []).map((terminal) => [token, terminal]),
      ),
      ...BACKGROUNDS.map((token) => ['text', token]),
      ...['claude', 'permission', 'suggestion'].map((token) => [
        'inverseText',
        token,
      ]),
    ];
    const unreadable = pairs.filter(([front = '', back = '']) => {
      const ratio = contrast(overrides[front] ?? '', overrides[back] ?? back);
      // A color that is missing gives NaN, which must fail too.
      return !(ratio >= MIN_CONTRAST);
    });

    expect(unreadable).toEqual([]);
  });
});

describe('package.json', () => {
  it('packs the themes, without the tests', () => {
    // package.json is a JSON object whose `files` field lists the packed paths.
    const { files: packed } = JSON.parse(
      readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
    ) as { files: string[] };

    expect(packed).toContain('themes/*.json');
    expect(packed).not.toContain('themes');
  });
});
