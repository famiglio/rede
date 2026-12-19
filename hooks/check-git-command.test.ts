/**
 * @file Tests of the hook that runs before each shell command. They run the
 * command of `hooks.json`, and never the Git commands that it checks.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = path.dirname(import.meta.dirname);

/**
 * The part of `hooks.json` that the tests read.
 */
interface HooksFile {
  readonly hooks: {
    readonly PreToolUse: readonly [
      { readonly hooks: readonly [{ args: string[]; command: string }] },
    ];
  };
}

/**
 * Runs the hook as an agent does.
 *
 * @param input - What the agent writes to the hook.
 * @param env - More environment variables.
 * @returns The result of the command.
 */
function runHook(
  input: string,
  env: Record<string, string> = {},
): SpawnSyncReturns<string> {
  const { hooks } = JSON.parse(
    readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8'),
  ) as HooksFile;
  const { args, command } = hooks.PreToolUse[0].hooks[0];
  return spawnSync(
    command,
    args.map((arg) => arg.replaceAll('${CLAUDE_PLUGIN_ROOT}', () => ROOT)),
    {
      encoding: 'utf8',
      env: { ...process.env, REDE_HOOKS: '', ...env },
      input,
    },
  );
}

/**
 * Writes the input of the hook for a shell command.
 *
 * @param command - What the agent wants to run.
 * @returns The JSON text.
 */
function inputFor(command: string): string {
  return JSON.stringify({ tool_input: { command }, tool_name: 'Bash' });
}

const SILENT = { status: 0, stderr: '', stdout: '' };

describe('the Git command hook', () => {
  it.each([
    ['git commit --no-verify -m "fix: a"', 'git commit --no-verify'],
    ['git commit -n -m "fix: a"', 'git commit -n'],
    ['git commit -anm "fix: a"', 'git commit -n'],
    ['git commit -m "fix: a" --no-verify', 'git commit --no-verify'],
    ['git push --no-verify', 'git push --no-verify'],
    ['git push --force', 'git push --force'],
    ['git push origin main -f', 'git push -f'],
    ['git push -uf origin main', 'git push -f'],
    ['git push origin +main', 'git push +main'],
    ['git push "--force"', 'git push --force'],
    ['pnpm test && git push --force', 'git push --force'],
    ['git add a.ts\ngit push --force', 'git push --force'],
    ['git push \\\n  --force', 'git push --force'],
    ['git -C ../app -c user.name=Ada push --force', 'git push --force'],
    ['LANG=C sudo /usr/bin/git push --force', 'git push --force'],
    ['if true; then git push --force; fi', 'git push --force'],
    ['echo "$(date)"; (git push --force)', 'git push --force'],
    [
      "git commit -F - <<'EOF'\nfix: a\nEOF\ngit push --force",
      'git push --force',
    ],
  ])('refuses %j', (command, refused) => {
    const { status, stderr, stdout } = runHook(inputFor(command));

    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: expect.stringContaining(
          `rede refused \`${refused}\`: `,
        ),
      },
    });
  });

  it.each([
    '',
    'ls -f',
    'git status',
    'git commit -m "docs: explain --no-verify"',
    'git commit -m --no-verify',
    'git commit -mn',
    'git commit -uno -m "fix: a"',
    'git commit -m "fix: a; git push --force"',
    String.raw`git commit -m "say \"no\"; git push --force"`,
    'git commit -m "$(cat <<\'EOF\'\nfix: a "quoted" word\n\ngit push --force\nEOF\n)"',
    'git commit -- --no-verify',
    'git push',
    'git push -n',
    'git push --force-with-lease',
    'git push -o -f',
    'git log --grep push --force',
    'git fetch --force',
    'git push # not --force',
    'echo git push --force',
    'rm -f a.ts && git push',
  ])('lets %j run', (command) => {
    expect(runHook(inputFor(command))).toMatchObject(SILENT);
  });

  it('lets every command run with REDE_HOOKS=off', () => {
    expect(
      runHook(inputFor('git push --force'), { REDE_HOOKS: 'off' }),
    ).toMatchObject(SILENT);
  });

  it.each(['', 'null', '{}', '{"tool_input":{"command":3}}'])(
    'fails with one line, and refuses nothing, for the input "%s"',
    (input) => {
      const { status, stderr, stdout } = runHook(input);

      expect(status).toBe(1);
      expect(stdout).toBe('');
      expect(stderr).toMatch(/^rede could not check the command: .+\n$/u);
    },
  );
});
