# Choose and Change the Configuration

Read this when you choose a configuration, override a rule, or set up ESLint in a monorepo.

## Choose one configuration

| Name          | Use it for                                                        |
| ------------- | ----------------------------------------------------------------- |
| `recommended` | Any project: JS, TS, JSON, Markdown, CSS, shell, then Prettier    |
| `nextjs`      | A Next.js app: `recommended` plus React, Hooks, and Next.js rules |

`json`, `markdown`, `css`, and `shell-bash` exist on their own, for projects that do not use `recommended`.

## Put overrides after the configuration

Put them after the configuration, so they win:

```js
export default defineConfig([
  famiglio.configs.recommended,
  globalIgnores(['generated/**']),
  {
    files: ['scripts/**/*.ts'],
    rules: { 'jsdoc/require-jsdoc': 'off' },
  },
]);
```

If Markdown files have YAML frontmatter, parse it, or ESLint reports its contents as Markdown:

```js
{
  files: ['**/*.md'],
  language: 'markdown/gfm',
  languageOptions: { frontmatter: 'yaml' },
},
```

The `recommended` and `nextjs` configurations include the rules of `@famiglio/eslint-plugin-vuoto`, which find invisible and unusual spaces in JavaScript and TypeScript, such as `U+200B` and `U+00A0`. Never add the vuoto preset a second time. Where a file needs these characters, such as translations or test data, turn the rule off for that folder only:

```js
{
  files: ['**/locales/**/*.ts'],
  rules: { 'vuoto/non-breaking-space': 'off' },
},
```

## Monorepos

Put one `eslint.config.*` at the root. Add one to a package only when it needs another configuration, such as `nextjs` in `apps/web`. ESLint 10 uses the nearest configuration of each file, and it replaces the root one instead of extending it, so the package configuration must hold everything that package needs. `nextjs` already includes the rules of `recommended`.
