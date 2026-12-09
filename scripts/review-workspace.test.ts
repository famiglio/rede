/**
 * @file Tests the review-workspace script's root-commit resolution and
 * CodeRabbit CLI invocation.
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { main, resolveRootCommit } from './review-workspace.ts';

/**
 * Runs Git in a specific folder and returns its trimmed standard output.
 * @param cwd Repository folder
 * @param args Git arguments
 * @returns Trimmed standard output
 */
function runGitIn(cwd: string, args: string[]): string {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (result.error !== undefined) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `git ${args.join(' ')} failed.`);
  }
  return result.stdout.trim();
}

afterEach(() => {
  process.exitCode = undefined;
  vi.restoreAllMocks();
});

describe('resolveRootCommit', () => {
  it('returns the trimmed root commit SHA', () => {
    const runGit = vi.fn(() => '  abc1234\r\n\n');
    expect(resolveRootCommit(runGit)).toBe('abc1234');
    expect(runGit).toHaveBeenCalledWith([
      'rev-list',
      '--max-parents=0',
      'HEAD',
    ]);
  });

  it('resolves the root commit of an isolated repository with the default Git runner', () => {
    const originalCwd = process.cwd();
    const repo = mkdtempSync(path.join(tmpdir(), 'review-workspace-'));
    try {
      runGitIn(repo, ['init']);
      runGitIn(repo, [
        '-c',
        'user.name=Test',
        '-c',
        'user.email=test@example.com',
        '-c',
        'commit.gpgsign=false',
        'commit',
        '--allow-empty',
        '-m',
        'initial',
      ]);
      const expectedRoot = runGitIn(repo, ['rev-parse', 'HEAD']);
      runGitIn(repo, [
        '-c',
        'user.name=Test',
        '-c',
        'user.email=test@example.com',
        '-c',
        'commit.gpgsign=false',
        'commit',
        '--allow-empty',
        '-m',
        'second',
      ]);
      process.chdir(repo);
      expect(resolveRootCommit()).toBe(expectedRoot);
    } finally {
      process.chdir(originalCwd);
      rmSync(repo, { recursive: true, force: true });
    }
  });

  it('throws when HEAD has no root commit', () => {
    expect(() => resolveRootCommit(() => '  \r\n  ')).toThrow(
      'Could not find a root commit for HEAD. Create an initial commit first.',
    );
  });

  it('throws when HEAD has multiple root commits', () => {
    expect(() => resolveRootCommit(() => 'aaa1111\r\nbbb2222\n')).toThrow(
      'Found multiple root commits (aaa1111, bbb2222). Run coderabbit review --base-commit <sha> explicitly.',
    );
  });

  it('propagates errors from the Git runner', () => {
    expect(() =>
      resolveRootCommit(() => {
        throw new Error('git rev-list failed');
      }),
    ).toThrow('git rev-list failed');
  });
});

describe('main', () => {
  it('runs coderabbit review against the root commit with extra arguments', () => {
    const runCodeRabbit = vi.fn(() => ({ status: 0, signal: null }));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    main(['--agent', '--plain'], {
      runGit: () => 'deadbeef\n',
      runCodeRabbit,
    });

    expect(runCodeRabbit).toHaveBeenCalledWith([
      'review',
      '--base-commit',
      'deadbeef',
      '--agent',
      '--plain',
    ]);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(process.exitCode).toBeUndefined();
  });

  it('forwards a non-zero exit status from coderabbit', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    main([], {
      runGit: () => 'deadbeef\n',
      runCodeRabbit: () => ({ status: 2, signal: null }),
    });

    expect(errorSpy).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(2);
  });

  it('reports a spawn error and sets exitCode to 1', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    main([], {
      runGit: () => 'deadbeef\n',
      runCodeRabbit: () => ({
        status: null,
        signal: null,
        error: new Error('spawn ENOENT'),
      }),
    });

    expect(errorSpy).toHaveBeenCalledWith(
      'Cannot run coderabbit: spawn ENOENT. Install the CodeRabbit CLI from https://docs.coderabbit.ai/cli.',
    );
    expect(process.exitCode).toBe(1);
  });

  it('reports a terminating signal and sets exitCode to 1', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    main([], {
      runGit: () => 'deadbeef\n',
      runCodeRabbit: () => ({ status: null, signal: 'SIGTERM' }),
    });

    expect(errorSpy).toHaveBeenCalledWith(
      'coderabbit exited due to signal SIGTERM.',
    );
    expect(process.exitCode).toBe(1);
  });

  it('reports root commit errors and sets exitCode to 1', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const runCodeRabbit = vi.fn(() => ({ status: 0, signal: null }));

    main([], {
      runGit: () => 'aaa\nbbb\n',
      runCodeRabbit,
    });

    expect(runCodeRabbit).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledWith(
      'Found multiple root commits (aaa, bbb). Run coderabbit review --base-commit <sha> explicitly.',
    );
    expect(process.exitCode).toBe(1);
  });
});
