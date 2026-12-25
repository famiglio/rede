/**
 * @file Checks the plugin with one agent.
 */

import { spawnSync } from 'node:child_process';

import { commandCall } from '../lib/command-call.ts';
import { type Agent, type AgentCheck, AGENTS } from './agents.ts';
import { findMissingSkills } from './find-missing-skills.ts';

/**
 * The variables that move the settings of an agent out of the home folder.
 */
const SETTINGS_VARIABLES = new Set([
  'CODEX_HOME',
  'COPILOT_HOME',
  'PI_CODING_AGENT_DIR',
  'XDG_CACHE_HOME',
  'XDG_CONFIG_HOME',
  'XDG_DATA_HOME',
  'XDG_STATE_HOME',
]);

/**
 * Checks the plugin in the current folder with one agent, and shows what its
 * commands print.
 *
 * @param agent - The agent to use.
 * @param home - The home folder that the agent sees.
 * @returns Whether the plugin is valid.
 */
export function isValidFor(agent: Agent, home: string): boolean {
  const check: AgentCheck = AGENTS[agent];

  // 1. Give the agent an empty home, so that it never sees the settings of the
  // person.
  const env = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(
        ([name]) => !SETTINGS_VARIABLES.has(name),
      ),
    ),
    HOME: home,
    USERPROFILE: home,
  };

  // 2. Run its commands in order, and stop at the first that fails.
  return check.commands.every((command) => {
    const { args, file, shell } = commandCall(agent, command);
    const { error, status, stdout } = spawnSync(file, args, {
      encoding: 'utf8',
      env,
      input: check.listsSkills ? '{"type":"get_commands"}\n' : '',
      maxBuffer: 64 * 1024 * 1024,
      shell,
      stdio: ['pipe', check.listsSkills ? 'pipe' : 'inherit', 'inherit'],
      timeout: 120_000,
    });
    if (error) {
      throw new Error(`Could not run ${agent}: ${error.message}`, {
        cause: error,
      });
    }
    if (status !== 0 || !check.listsSkills) return status === 0;

    // 3. Some agents accept a plugin without loading its skills: count them.
    const missing = findMissingSkills(stdout);
    console.log(
      missing.length === 0
        ? 'It lists every skill.'
        : `It does not list these skills: ${missing.join(', ')}.`,
    );
    return missing.length === 0;
  });
}
