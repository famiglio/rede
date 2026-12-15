/**
 * @file Commitlint configuration for this project.
 * @see {@link https://commitlint.js.org/reference/configuration.html | Commitlint configuration documentation}
 */

/**
 * The parts of this project that a commit can name as its scope. The scope is
 * optional. `cz.config.mjs` offers the same list.
 */
export const scopes = [
  { value: 'standards', name: 'standards: the standards' },
  { value: 'skills', name: 'skills:    the agent skills' },
  { value: 'plugin', name: 'plugin:    the manifests of the agent plugin' },
  { value: 'scripts', name: 'scripts:   the scripts in scripts/' },
];

/**
 * Note that `@commitlint/types` must be installed into your devDependencies for this to work.
 *
 * @type {import('@commitlint/types').UserConfig}
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', scopes.map(({ value }) => value)],
  },
};
