/**
 * @file Recognizes the command of an agent.
 */

import { type Agent, AGENTS } from './agents.ts';

/**
 * Says whether a text is the command of an agent that we know.
 *
 * @param value - The text to look at.
 * @returns Whether the script can use it.
 */
export function isAgent(value: string): value is Agent {
  return Object.hasOwn(AGENTS, value);
}
