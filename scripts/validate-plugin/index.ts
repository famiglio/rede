/**
 * @file Checks the plugin in the current folder with the commands of the
 * agents that load it. Uses the agents that are installed, or only the one of
 * `--agent`, which must be. The commands run with a temporary home folder, so
 * they never change the settings of the person. Only checks: the problems need
 * a person, so there is no `--fix`.
 */

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { AGENTS } from './agents.ts';
import { isValidFor } from './is-valid-for.ts';
import { keepInstalled } from './keep-installed.ts';
import { selectAgents } from './select-agents.ts';

/**
 * Runs the script from the command line.
 */
function validatePlugin(): void {
  // 1. Check with each agent, in a home folder of its own.
  const agents = keepInstalled(selectAgents(process.argv.slice(2)));
  const failed = agents.filter((agent) => {
    console.log(`\n${AGENTS[agent].name} (${agent})\n`);
    const home = mkdtempSync(path.join(tmpdir(), 'validate-plugin-home-'));
    try {
      return !isValidFor(agent, home);
    } finally {
      rmSync(home, { force: true, maxRetries: 3, recursive: true });
    }
  });

  // 2. Say which ones refused the plugin.
  if (failed.length === 0) {
    console.log(`\nThe plugin is valid for ${agents.join(', ')}.`);
    return;
  }

  console.error(
    `\nThe plugin is not valid for ${failed.join(', ')}. Fix the errors above, then run this script again.`,
  );
  process.exitCode = 1;
}

if (import.meta.main) {
  try {
    validatePlugin();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
