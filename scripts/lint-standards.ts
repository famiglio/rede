/**
 * @file Runs the lint-standards script of the check-standards skill, which stays the
 * only copy. A wrapper instead of a symlink, so that it works on Windows.
 */

import { main } from '../skills/check-standards/scripts/lint-standards.ts';

export * from '../skills/check-standards/scripts/lint-standards.ts';

if (import.meta.main) main();
