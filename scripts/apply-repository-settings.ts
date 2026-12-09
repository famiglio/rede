/**
 * @file Runs the apply-repository-settings script of the
 * configure-branch-ruleset skill, which stays the only copy. A wrapper
 * instead of a symlink, so that it works on Windows.
 */

import { main } from '../skills/configure-branch-ruleset/scripts/apply-repository-settings.ts';

export * from '../skills/configure-branch-ruleset/scripts/apply-repository-settings.ts';

if (import.meta.main) main();
