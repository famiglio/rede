/**
 * @file The hook that runs before each shell command. It refuses a Git command
 * that skips the Git hooks or forces a push, and tells the agent why. It is a
 * net for mistakes, and not a security boundary: it reads the usual ways to
 * write a command, and lets through what it does not understand. Like the
 * other hooks, it is plain JavaScript without dependencies.
 * @see {@link https://code.claude.com/docs/en/hooks | Claude Code hooks}
 */

import { readFileSync } from 'node:fs';

import { findProblem } from './find-problem.mjs';

/**
 * Reads the command of the agent, and refuses it if it has a problem.
 */
function checkGitCommand() {
  if (process.env.REDE_HOOKS === 'off') return;

  // 1. Read what the agent wants to run.
  const command = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command;
  if (typeof command !== 'string') {
    throw new TypeError(
      'The input must have the text of "tool_input.command".',
    );
  }

  // 2. Without a problem, print nothing: the agent goes on.
  const permissionDecisionReason = findProblem(command);
  if (permissionDecisionReason === undefined) return;

  // 3. Refuse it, in the format of the hooks.
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason,
      },
    }),
  );
}

try {
  checkGitCommand();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`rede could not check the command: ${reason}`);
  process.exitCode = 1;
}
