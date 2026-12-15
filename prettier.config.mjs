/**
 * @file Prettier configuration for this project.
 * @see {@link https://prettier.io/docs/configuration | Prettier config documentation}
 */

/**
 * @type {import('prettier').Config}
 */
export default {
  // Rules
  semi: true,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  arrowParens: 'always',
  endOfLine: 'lf',
  bracketSpacing: true,
  bracketSameLine: false,
  quoteProps: 'as-needed',
  proseWrap: 'preserve',

  plugins: [
    'prettier-plugin-ini',
    'prettier-plugin-packagejson',
    'prettier-plugin-properties',
    'prettier-plugin-sh',
    'prettier-plugin-toml',
    '@prettier/plugin-xml',
  ],

  overrides: [
    {
      files: ['**/.editorconfig'],
      options: {
        parser: 'ini',
      },
    },

    {
      files: ['**/*.properties'],
      options: {
        parser: 'dot-properties',
      },
    },

    {
      files: ['*.toml'],
      options: {
        printWidth: 100,
      },
    },

    {
      files: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json'],
      options: {
        parser: 'jsonc',
        trailingComma: 'all',
      },
    },

    {
      files: [
        '**/*.xml',
        '**/*.svg',
        '**/*.xhtml',
        '**/*.xsd',
        '**/*.xsl',
        '**/*.xslt',
        '**/*.plist',
        '**/*.axml',
        '**/*.xaml',
        '**/*.config',
        '**/*.resx',
        '**/*.csproj',
        '**/*.vbproj',
      ],
      options: {
        parser: 'xml',
      },
    },
  ],
};
