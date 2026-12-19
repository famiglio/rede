/**
 * @file Tests of the hook that runs when a session starts. They run the
 * command of `hooks.json`, with projects written in a temporary folder.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const ROOT = path.dirname(import.meta.dirname);

/**
 * The part of `hooks.json` that the tests read.
 */
interface HooksFile {
  readonly hooks: {
    readonly SessionStart: readonly [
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
  const { args, command } = hooks.SessionStart[0].hooks[0];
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
 * Runs the hook in a folder, and reads what it tells the agent.
 *
 * @param cwd - The folder where the agent works.
 * @returns The text for the agent.
 */
function readContext(cwd: string): string {
  const { status, stderr, stdout } = runHook(JSON.stringify({ cwd }));
  expect(stderr).toBe('');
  expect(status).toBe(0);
  const output = JSON.parse(stdout) as {
    hookSpecificOutput: { additionalContext: string; hookEventName: string };
  };
  expect(output.hookSpecificOutput.hookEventName).toBe('SessionStart');
  return output.hookSpecificOutput.additionalContext;
}

describe('the session start hook', () => {
  let root: string;
  let project: string;
  let standards: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'rede-session-start-'));
    project = path.join(root, 'project');
    standards = path.join(project, 'docs', 'standards');
    mkdirSync(path.join(project, '.git'), { recursive: true });
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  it('says where the standards of the project are', () => {
    mkdirSync(standards, { recursive: true });
    writeFileSync(path.join(standards, 'testing.md'), '# Testing\n');

    expect(readContext(project)).toContain('`docs/standards/`');
  });

  it('finds them from a folder inside the repository', () => {
    const folder = path.join(project, 'apps', 'web');
    mkdirSync(folder, { recursive: true });
    mkdirSync(standards, { recursive: true });
    writeFileSync(path.join(standards, 'testing.md'), '# Testing\n');

    expect(readContext(folder)).toContain('`../../docs/standards/`');
  });

  it.each([
    ['without standards', () => project],
    [
      'with an empty folder of standards',
      () => {
        mkdirSync(standards, { recursive: true });
        return project;
      },
    ],
    [
      'when only a folder outside the repository has standards',
      () => {
        const outside = path.join(root, 'docs', 'standards');
        mkdirSync(outside, { recursive: true });
        writeFileSync(path.join(outside, 'testing.md'), '# Testing\n');
        return project;
      },
    ],
  ])('prints nothing %s', (_, prepare) => {
    const cwd = prepare();

    expect(runHook(JSON.stringify({ cwd }))).toMatchObject({
      status: 0,
      stderr: '',
      stdout: '',
    });
  });

  it('prints nothing with REDE_HOOKS=off', () => {
    mkdirSync(standards, { recursive: true });
    writeFileSync(path.join(standards, 'testing.md'), '# Testing\n');

    expect(
      runHook(JSON.stringify({ cwd: project }), { REDE_HOOKS: 'off' }),
    ).toMatchObject({ status: 0, stderr: '', stdout: '' });
  });

  it.each(['', 'null', '{}', '{"cwd":3}', '{"cwd":"project"}'])(
    'fails with one line, and tells the agent nothing, for the input "%s"',
    (input) => {
      const { status, stderr, stdout } = runHook(input);

      expect(status).toBe(1);
      expect(stdout).toBe('');
      expect(stderr).toMatch(/^rede could not look for the standards: .+\n$/u);
    },
  );
});

describe('package.json', () => {
  it('packs every file of the hooks, without the tests', () => {
    const { files } = JSON.parse(
      readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
    ) as { files: string[] };
    const needed = readdirSync(path.join(ROOT, 'hooks'))
      .filter((name) => !name.endsWith('.test.ts'))
      .map((name) => `hooks/${name}`);

    expect(files.filter((file) => file.startsWith('hooks/'))).toEqual(needed);
  });
});
