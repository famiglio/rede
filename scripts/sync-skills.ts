/**
 * @file Runs the sync-skills script of the check-skills skill, which stays the
 * only copy. A wrapper instead of a symlink, so that it works on Windows.
 */

import { main } from '../skills/check-skills/scripts/sync-skills.ts';

export * from '../skills/check-skills/scripts/sync-skills.ts';

if (import.meta.main) main();
