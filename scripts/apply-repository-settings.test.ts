/**
 * @file Tests for apply-repository-settings.ts. A fake GitHub CLI answers the
 * read calls and records the write calls, so no test reaches GitHub. The last
 * tests check the ruleset file against the workflows of this repository.
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, it } from 'vitest';

import { parse } from 'yaml';

import {
  applySettings,
  CODE_SCANNING_DEFAULT_SETUP,
  type Gh,
  LABELS,
  MERGE_OPTIONS,
  type Ruleset,
  RULESET_FILE,
  SECURITY_AND_ANALYSIS,
} from './apply-repository-settings.ts';

const REPO = 'famiglio/example';
const MAIN_SHA = '0f01c0b4f4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9';
const RULESET_TEXT = readFileSync(RULESET_FILE, 'utf8');
const RULESET = JSON.parse(RULESET_TEXT) as {
  name: string;
  rules: {
    type: string;
    parameters?: {
      allowed_merge_methods?: string[];
      required_status_checks?: { context: string }[];
    };
  }[];
};

/**
A call to the fake GitHub CLI.
*/
interface Call {
  args: string[];
  input: string | undefined;
}

/**
How the fake repository looks.
*/
interface FakeRepository {
  permission?: string;
  /**
  The local checkout: its branch, its commit and the status of the ruleset
  file. By default, the default branch as it is on GitHub.
  */
  checkout?: { branch?: string; head?: string; status?: string };
  rulesets?: Ruleset[];
  rulesetsError?: string;
  /**
  The visibility that GitHub reports, `PUBLIC` by default.
  */
  visibility?: string;
  /**
  The error that GitHub gives to the CodeQL default setup, if any.
  */
  codeScanningError?: string;
}

/**
 * Makes a fake GitHub CLI for one repository.
 * @param repository How the repository looks.
 * @returns The runner, the calls it received, and the printed lines.
 */
function fakeGitHub(repository: FakeRepository = {}): {
  run: Gh;
  git: Gh;
  calls: Call[];
  logs: string[];
  warnings: string[];
} {
  const {
    permission = 'ADMIN',
    rulesets = [],
    rulesetsError,
    visibility = 'PUBLIC',
    codeScanningError,
  } = repository;
  const {
    branch = 'main',
    head = MAIN_SHA,
    status = '',
  } = repository.checkout ?? {};
  const calls: Call[] = [];
  const run: Gh = (args, input) => {
    calls.push({ args, input });
    const joined = args.join(' ');
    if (joined.includes('nameWithOwner')) return REPO;
    if (joined.includes('viewerPermission')) return permission;
    if (joined.includes('visibility')) return visibility;
    if (
      codeScanningError !== undefined &&
      joined.includes('code-scanning/default-setup')
    ) {
      throw new Error(codeScanningError);
    }
    if (joined.includes('defaultBranchRef')) return 'main';
    if (joined.startsWith(`api repos/${REPO}/commits/main`)) return MAIN_SHA;
    if (joined === `api repos/${REPO}/rulesets?includes_parents=false`) {
      if (rulesetsError !== undefined) throw new Error(rulesetsError);
      return JSON.stringify(
        rulesets.map(({ id, name, source_type }) => ({
          id,
          name,
          source_type,
        })),
      );
    }
    const detail = /^api repos\/[^/]+\/[^/]+\/rulesets\/(\d+)$/.exec(joined);
    if (detail !== null) {
      return JSON.stringify(
        rulesets.find((ruleset) => ruleset.id === Number(detail[1])),
      );
    }
    if (joined.startsWith(`api repos/${REPO}/rules/branches/main`)) {
      return 'deletion\nnon_fast_forward';
    }
    return '';
  };
  const git: Gh = (args) => {
    if (args[0] === 'branch') return branch;
    if (args[0] === 'rev-parse') return head;
    if (args[0] === 'status') return status;
    throw new Error(`Unexpected git ${args.join(' ')}`);
  };
  return { run, git, calls, logs: [], warnings: [] };
}

/**
 * Runs applySettings against a fake repository.
 * @param repository How the repository looks.
 * @param isDryRun Whether to only show the changes.
 * @returns The calls and the printed lines.
 */
function apply(
  repository: FakeRepository = {},
  isDryRun = false,
): ReturnType<typeof fakeGitHub> {
  const github = fakeGitHub(repository);
  applySettings({
    isDryRun,
    run: github.run,
    git: github.git,
    log: (message) => {
      github.logs.push(message);
    },
    warn: (message) => {
      github.warnings.push(message);
    },
  });
  return github;
}

/**
 * Lists the calls that change the repository.
 * @param calls The calls to the fake GitHub CLI.
 * @returns The calls that write.
 */
function writes(calls: Call[]): Call[] {
  return calls.filter(
    ({ args }) =>
      args[0] === 'label' ||
      (args.includes('--method') && !args.includes('GET')),
  );
}

/**
 * Finds the call that writes the ruleset.
 * @param calls The calls to the fake GitHub CLI.
 * @returns The method and the endpoint of the call, and its body.
 */
function rulesetWrite(calls: Call[]): {
  method: string;
  endpoint: string;
  input: string | undefined;
} {
  const call = writes(calls).find(({ args }) =>
    args.some((argument) => argument.includes('/rulesets')),
  );
  assert.ok(call, 'The ruleset was not written.');
  const index = call.args.indexOf('--method');
  return {
    method: call.args[index + 1] ?? '',
    endpoint: call.args[index + 2] ?? '',
    input: call.input,
  };
}

/**
 * Makes a ruleset as the GitHub API returns it.
 * @param id A number that GitHub gives each ruleset.
 * @param name The name shown in the repository settings.
 * @param include The ref patterns it targets, such as `~DEFAULT_BRANCH`.
 * @param sourceType Where the ruleset lives, `Repository` by default.
 * @returns An object with the fields that findRuleset reads.
 */
function ruleset(
  id: number,
  name: string,
  include: string[],
  sourceType = 'Repository',
): Ruleset {
  return {
    id,
    name,
    source_type: sourceType,
    target: 'branch',
    conditions: { ref_name: { include } },
  };
}

describe('applySettings', () => {
  it('refuses without admin access, and changes nothing', () => {
    const github = fakeGitHub({ permission: 'WRITE' });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: `You need admin access to ${REPO}, not WRITE.` },
    );
    assert.deepEqual(writes(github.calls), []);
  });

  it('only warns without admin access on a dry run', () => {
    const { calls, warnings, logs } = apply({ permission: 'WRITE' }, true);
    assert.deepEqual(warnings, [
      `You need admin access to ${REPO}, not WRITE. A real run stops here.`,
    ]);
    assert.ok(logs.includes(RULESET_TEXT));
    assert.deepEqual(writes(calls), []);
  });

  it('refuses on another branch, and changes nothing', () => {
    const github = fakeGitHub({ checkout: { branch: 'fix/65-stale' } });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: /on "fix\/65-stale", not on main\.\nNothing was changed\.$/ },
    );
    assert.deepEqual(writes(github.calls), []);
  });

  it('refuses on a detached HEAD', () => {
    const github = fakeGitHub({ checkout: { branch: '' } });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: /a detached HEAD/ },
    );
  });

  it('refuses when main is not up to date with GitHub, and changes nothing', () => {
    const github = fakeGitHub({ checkout: { head: '09c3f5d0000000000000' } });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: /at 09c3f5d, but main on GitHub is at 0f01c0b/ },
    );
    assert.deepEqual(writes(github.calls), []);
  });

  it('refuses when the ruleset file has uncommitted changes', () => {
    const github = fakeGitHub({
      checkout: { status: ' M .github/rulesets/protect-default-branch.json' },
    });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: /uncommitted changes/ },
    );
    assert.deepEqual(writes(github.calls), []);
  });

  it('only warns on a dry run from another branch', () => {
    const { calls, warnings, logs } = apply(
      { checkout: { branch: 'fix/65-stale', head: '09c3f5d0000000000000' } },
      true,
    );
    assert.equal(warnings.length, 2);
    assert.ok(
      warnings.every((line) => line.endsWith('A real run stops here.')),
    );
    assert.ok(logs.includes(RULESET_TEXT));
    assert.deepEqual(writes(calls), []);
  });

  it('changes nothing on a dry run, and shows the ruleset (BP-8)', () => {
    const { calls, logs } = apply({}, true);
    assert.deepEqual(writes(calls), []);
    assert.ok(logs.includes(RULESET_TEXT));
    assert.ok(logs.every((line) => !line.startsWith('Applying')));
  });

  it('allows only squash merges, titled with the pull request (BP-3)', () => {
    const { calls } = apply();
    const patch = writes(calls).find(({ args }) => args.includes('PATCH'));
    assert.ok(patch);
    assert.ok(patch.args.includes(`repos/${REPO}`));
    assert.deepEqual(JSON.parse(patch.input ?? ''), MERGE_OPTIONS);
    assert.equal(MERGE_OPTIONS.allow_squash_merge, true);
    assert.equal(MERGE_OPTIONS.allow_merge_commit, false);
    assert.equal(MERGE_OPTIONS.allow_rebase_merge, false);
    assert.equal(MERGE_OPTIONS.squash_merge_commit_title, 'PR_TITLE');
  });

  it('turns on private vulnerability reporting', () => {
    const { calls } = apply();
    const reporting = writes(calls).filter(({ args }) =>
      args.includes(`repos/${REPO}/private-vulnerability-reporting`),
    );
    assert.equal(reporting.length, 1);
    assert.ok(reporting[0]?.args.includes('PUT'));
  });

  it('turns on Dependabot alerts', () => {
    const { calls } = apply();
    const alerts = writes(calls).filter(({ args }) =>
      args.includes(`repos/${REPO}/vulnerability-alerts`),
    );
    assert.equal(alerts.length, 1);
    assert.ok(alerts[0]?.args.includes('PUT'));
  });

  it('turns on secret scanning, push protection and CodeQL on a public repository', () => {
    const { calls, warnings } = apply();
    const inputs = writes(calls).map(({ input }) => input);
    assert.ok(inputs.includes(JSON.stringify(SECURITY_AND_ANALYSIS)));
    const codeql = writes(calls).find(({ args }) =>
      args.includes(`repos/${REPO}/code-scanning/default-setup`),
    );
    assert.ok(codeql);
    assert.ok(codeql.args.includes('PATCH'));
    assert.deepEqual(
      JSON.parse(codeql.input ?? ''),
      CODE_SCANNING_DEFAULT_SETUP,
    );
    assert.deepEqual(warnings, []);
  });

  it('skips secret scanning and CodeQL on a private repository, with a warning', () => {
    const { calls, warnings } = apply({ visibility: 'PRIVATE' });
    assert.equal(warnings.length, 1);
    assert.ok(
      warnings.some((warning) =>
        /Skipped secret scanning and CodeQL/.test(warning),
      ),
    );
    assert.ok(
      writes(calls).every(
        ({ args, input }) =>
          input !== JSON.stringify(SECURITY_AND_ANALYSIS) &&
          !args.includes(`repos/${REPO}/code-scanning/default-setup`) &&
          !args.includes(`repos/${REPO}/private-vulnerability-reporting`),
      ),
    );
    assert.ok(
      writes(calls).some(({ args }) =>
        args.includes(`repos/${REPO}/vulnerability-alerts`),
      ),
    );
  });

  it('keeps the other settings when GitHub refuses the CodeQL default setup', () => {
    const { calls, warnings } = apply({
      codeScanningError: 'HTTP 422: No languages to scan',
    });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? '', /Skipped the CodeQL default setup/);
    assert.ok(writes(calls).some(({ args }) => args[0] === 'label'));
  });

  it('creates or updates every label', () => {
    const { calls } = apply();
    const labels = writes(calls).filter(({ args }) => args[0] === 'label');
    assert.deepEqual(
      labels.map(({ args }) => args[2]),
      LABELS.map((label) => label.name),
    );
    for (const { args } of labels) {
      assert.ok(args.includes('--force'));
      assert.ok(args.includes(REPO));
    }
  });

  it('creates the ruleset when the repository has none', () => {
    const { calls, logs } = apply();
    assert.deepEqual(rulesetWrite(calls), {
      method: 'POST',
      endpoint: `repos/${REPO}/rulesets`,
      input: RULESET_TEXT,
    });
    assert.ok(logs.some((line) => line.startsWith('Done.')));
  });

  it('updates the ruleset with the same name, ignoring case (BP-1)', () => {
    const { calls } = apply({
      rulesets: [
        ruleset(7, 'Protect tags', ['refs/tags/*']),
        ruleset(42, RULESET.name.toUpperCase(), ['~DEFAULT_BRANCH']),
      ],
    });
    assert.deepEqual(rulesetWrite(calls), {
      method: 'PUT',
      endpoint: `repos/${REPO}/rulesets/42`,
      input: RULESET_TEXT,
    });
  });

  it('updates a ruleset with another name that targets the default branch (BP-1)', () => {
    const { calls } = apply({
      rulesets: [
        ruleset(7, 'Protect release branches', ['refs/heads/release/*']),
        ruleset(9, 'protect default branch', ['~DEFAULT_BRANCH']),
      ],
    });
    assert.equal(rulesetWrite(calls).endpoint, `repos/${REPO}/rulesets/9`);
  });

  it('ignores organization rulesets with the same name or default-branch target', () => {
    const { calls } = apply({
      rulesets: [
        ruleset(11, RULESET.name, ['~DEFAULT_BRANCH'], 'Organization'),
        ruleset(12, 'Org default branch', ['~DEFAULT_BRANCH'], 'Organization'),
      ],
    });
    assert.deepEqual(rulesetWrite(calls), {
      method: 'POST',
      endpoint: `repos/${REPO}/rulesets`,
      input: RULESET_TEXT,
    });
  });

  it('creates a ruleset when none targets the default branch', () => {
    const { calls } = apply({
      rulesets: [ruleset(7, 'Protect tags', ['refs/tags/*'])],
    });
    assert.equal(rulesetWrite(calls).method, 'POST');
  });

  it('skips the ruleset on a private repository of a free plan, after the other settings', () => {
    const { calls, warnings } = apply({
      rulesetsError:
        'HTTP 403: Upgrade to GitHub Pro or make this repository public.',
    });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? '', /Skipped the ruleset/);
    assert.ok(writes(calls).some(({ args }) => args.includes('PATCH')));
    assert.ok(
      writes(calls).every(({ args }) =>
        args.every((argument) => !argument.includes('/rulesets')),
      ),
    );
  });

  it('reports any other error of the ruleset API', () => {
    const github = fakeGitHub({ rulesetsError: 'HTTP 500: Server Error' });
    assert.throws(
      () => {
        applySettings({
          run: github.run,
          git: github.git,
          log: () => {},
          warn: () => {},
        });
      },
      { message: 'HTTP 500: Server Error' },
    );
  });
});

/**
 * Finds a rule of the ruleset file.
 * @param type The rule type, such as `deletion`.
 * @returns The rule, or undefined when the file does not have it.
 */
function rule(type: string): (typeof RULESET.rules)[number] | undefined {
  return RULESET.rules.find((item) => item.type === type);
}

/**
 * Lists the jobs that run on every pull request: those of the workflows that
 * run on `pull_request` without a path filter, and that have no `if`.
 * @returns The job names, as GitHub reports them as checks.
 */
function jobsOnEveryPullRequest(): string[] {
  const directory = path.join(
    import.meta.dirname,
    '..',
    '.github',
    'workflows',
  );
  const files = readdirSync(directory).filter((file) => /\.ya?ml$/.test(file));
  const jobs: string[] = [];
  for (const file of files) {
    const workflow = parse(
      readFileSync(path.join(directory, file), 'utf8'),
    ) as {
      on?: Record<string, Record<string, unknown> | null>;
      jobs?: Record<string, { name?: string; if?: string }>;
    };
    const trigger = workflow.on?.['pull_request'];
    if (
      trigger === undefined ||
      trigger?.['paths'] !== undefined ||
      trigger?.['paths-ignore'] !== undefined
    ) {
      continue;
    }
    const entries = Object.entries(workflow.jobs ?? {});
    for (const [key, job] of entries) {
      if (job.if === undefined) jobs.push(job.name ?? key);
    }
  }
  return jobs;
}

/**
 * Compares two strings, to sort them in a stable order.
 * @param a The first string.
 * @param b The second string.
 * @returns A negative number, zero or a positive number.
 */
function byText(a: string, b: string): number {
  return a.localeCompare(b);
}

describe('the ruleset file', () => {
  it('forbids deletion and force-pushes, and allows only squash (BP-2, BP-3)', () => {
    assert.ok(rule('deletion'));
    assert.ok(rule('non_fast_forward'));
    assert.deepEqual(rule('pull_request')?.parameters?.allowed_merge_methods, [
      'squash',
    ]);
  });

  it('requires exactly the jobs that run on every pull request (BP-4, BP-5)', () => {
    const jobs = jobsOnEveryPullRequest();
    const required = (
      rule('required_status_checks')?.parameters?.required_status_checks ?? []
    ).map((check) => check.context);
    assert.ok(jobs.length > 0);
    assert.deepEqual(required.toSorted(byText), jobs.toSorted(byText));
  });
});
