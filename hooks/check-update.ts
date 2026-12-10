/**
 * @file SessionStart update-check hook for Claude Code and Antigravity.
 * Checks two drift layers on session startup: the installed plugin version
 * against the latest GitHub release of `famiglio/rede` (cached on disk for
 * 24 hours, with a 15-minute backoff on network errors), and the project's
 * adopted standards in `docs/standards/README.md` against the installed
 * plugin version. Fails open on every error so session startup is never
 * blocked.
 *
 * Side effects: reads stdin, reads `plugin.json` and `docs/standards/README.md`,
 * reads and writes `latest-release.json` in the cache folder, and performs an
 * HTTP GET to the GitHub Releases API when the cache is missing or expired.
 *
 * Environment variables read: `REDE_DISABLE_UPDATE_CHECK`, `PLUGIN_ROOT`,
 * `PLUGIN_DATA`, `CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA`,
 * `XDG_CACHE_HOME`, and `LOCALAPPDATA`.
 */

import { randomUUID } from 'node:crypto';
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { parseArgs } from 'node:util';

/**
 * Supported host agents for the SessionStart hook.
 */
export const AGENTS = ['claude', 'antigravity'] as const;

/**
 * A host agent supported by the update-check hook.
 */
export type AgentKind = (typeof AGENTS)[number];

/**
 * A parsed Semantic Versioning 2.0.0 version (without build metadata).
 */
export interface ParsedVersion {
  /**
   * Major version number.
   */
  major: number;
  /**
   * Minor version number.
   */
  minor: number;
  /**
   * Patch version number.
   */
  patch: number;
  /**
   * Dot-separated pre-release identifiers, empty for stable releases.
   */
  prerelease: readonly string[];
  /**
   * Sanitized version string (`major.minor.patch` plus optional `-prerelease`).
   */
  normalized: string;
}

/**
 * Summary of adopted project standards that lag behind the target rede version.
 */
export interface StandardsDrift {
  /**
   * Sorted IDs of adopted standards older than {@link targetVersion}.
   */
  outdatedIds: string[];
  /**
   * Lowest adopted version among the outdated standards.
   */
  oldestVersion: string;
  /**
   * Installed rede version that the project standards were compared against.
   */
  targetVersion: string;
}

/**
 * Options for reading or refreshing the cached latest release version.
 */
export interface FetchReleaseOptions {
  /**
   * Absolute path to the JSON cache file.
   */
  cacheFile: string;
  /**
   * Installed plugin version, sent in the `User-Agent` header.
   */
  installedVersion: string;
  /**
   * GitHub `owner/repo` slug. Defaults to `famiglio/rede`.
   */
  repository?: string;
  /**
   * Cache lifetime in milliseconds for successful lookups. Defaults to 24 hours.
   */
  ttlMs?: number;
  /**
   * Retry backoff in milliseconds after a failed lookup. Defaults to 15 minutes.
   */
  retryMs?: number;
  /**
   * HTTP request timeout in milliseconds. Defaults to 2000 ms.
   */
  timeoutMs?: number;
  /**
   * Current timestamp in milliseconds since Unix epoch. Defaults to `Date.now()`.
   */
  now?: number;
  /**
   * Injectable `fetch` implementation for tests.
   */
  fetchImpl?: typeof fetch;
}

/**
 * Inputs used to construct the host-specific hook output payload.
 */
export interface UpdateReport {
  /**
   * Version of the currently installed rede plugin.
   */
  installedVersion: string;
  /**
   * Latest non-prerelease version on GitHub, when known.
   */
  latestVersion?: string;
  /**
   * Whether the current workspace contains `docs/standards/README.md`.
   */
  hasAdoptedStandards: boolean;
  /**
   * Adopted standards that are behind the installed plugin version, if any.
   */
  standardsDrift?: StandardsDrift;
}

interface CacheEntry {
  checkedAt: number;
  version: string | null;
  retryAfter?: number;
}

/**
 * Default GitHub repository for release checks.
 */
export const DEFAULT_REPOSITORY = 'famiglio/rede';

/**
 * Default cache lifetime (24 hours in milliseconds).
 */
export const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Default retry backoff after network or rate-limit errors (15 minutes in milliseconds).
 */
export const DEFAULT_RETRY_MS = 15 * 60 * 1000;

/**
 * Default HTTP timeout for the GitHub Releases API request (2 seconds).
 */
export const DEFAULT_TIMEOUT_MS = 2000;

/**
 * Maximum number of bytes read from `docs/standards/README.md` (256 KiB).
 */
export const MAX_README_BYTES = 256 * 1024;

/**
 * Maximum number of bytes buffered from hook stdin (64 KiB).
 */
export const MAX_STDIN_BYTES = 64 * 1024;

const SEMVER_PATTERN =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const PRERELEASE_IDENT_PATTERN = /^(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)$/;
const NUMERIC_IDENT_PATTERN = /^(?:0|[1-9]\d*)$/;
const STANDARD_LINE_PREFIX = /^\s*-\s+\[[^\]]+\]\(([a-z0-9-]+)\.md\)/;
const VERSION_TOKEN_PREFIX = /^([0-9][0-9A-Za-z.+-]*)/;
const REDE_VERSION_MARKER = 'rede v';
const LEGACY_VERSION = /Adopted from \[rede ([0-9][0-9A-Za-z.+-]*)\]/;
const STDIN_TIMEOUT_MS = 250;

/**
 * Checks whether a value is a non-null plain record.
 * @param value Value to inspect.
 * @returns Whether the value is an object record.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Parses and validates a Semantic Versioning 2.0.0 string.
 * Rejects malformed or untrusted strings so external API values cannot inject
 * arbitrary text into prompts (AG-11).
 * @param raw Raw version string, with or without a leading `v`.
 * @returns The parsed version, or `undefined` when invalid.
 */
export function parseSemver(raw: string): ParsedVersion | undefined {
  const match = SEMVER_PATTERN.exec(raw.trim());
  if (match === null) return undefined;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (
    !Number.isSafeInteger(major) ||
    !Number.isSafeInteger(minor) ||
    !Number.isSafeInteger(patch)
  ) {
    return undefined;
  }
  const prereleaseRaw = match[4];
  const prerelease =
    prereleaseRaw === undefined ? [] : prereleaseRaw.split('.');
  for (const ident of prerelease) {
    if (!PRERELEASE_IDENT_PATTERN.test(ident)) return undefined;
  }
  const base = `${String(major)}.${String(minor)}.${String(patch)}`;
  const normalized =
    prerelease.length > 0 ? `${base}-${prerelease.join('.')}` : base;
  return { major, minor, patch, prerelease, normalized };
}

/**
 * Compares two Semantic Versioning 2.0.0 strings.
 * @param a First version string.
 * @param b Second version string.
 * @returns `-1` when `a < b`, `0` when equal, `1` when `a > b`, or `undefined`
 * when either string is not valid SemVer.
 */
export function compareSemver(a: string, b: string): number | undefined {
  const left = parseSemver(a);
  const right = parseSemver(b);
  if (left === undefined || right === undefined) return undefined;
  if (left.major !== right.major) return left.major < right.major ? -1 : 1;
  if (left.minor !== right.minor) return left.minor < right.minor ? -1 : 1;
  if (left.patch !== right.patch) return left.patch < right.patch ? -1 : 1;
  if (left.prerelease.length === 0 && right.prerelease.length === 0) return 0;
  if (left.prerelease.length === 0) return 1;
  if (right.prerelease.length === 0) return -1;

  const limit = Math.min(left.prerelease.length, right.prerelease.length);
  for (let index = 0; index < limit; index += 1) {
    const leftPart = left.prerelease[index] ?? '';
    const rightPart = right.prerelease[index] ?? '';
    if (leftPart === rightPart) continue;
    const isLeftNum = NUMERIC_IDENT_PATTERN.test(leftPart);
    const isRightNum = NUMERIC_IDENT_PATTERN.test(rightPart);
    if (isLeftNum && isRightNum) {
      if (leftPart.length !== rightPart.length) {
        return leftPart.length < rightPart.length ? -1 : 1;
      }
      return leftPart < rightPart ? -1 : 1;
    }
    if (isLeftNum) return -1;
    if (isRightNum) return 1;
    return leftPart < rightPart ? -1 : 1;
  }
  if (left.prerelease.length === right.prerelease.length) return 0;
  return left.prerelease.length < right.prerelease.length ? -1 : 1;
}

/**
 * Checks whether `candidate` is strictly newer than `current` under SemVer.
 * @param candidate Candidate version string.
 * @param current Current version string.
 * @returns `true` only when both versions are valid and `candidate > current`.
 */
export function isNewerVersion(candidate: string, current: string): boolean {
  const order = compareSemver(candidate, current);
  return order !== undefined && order > 0;
}

/**
 * Checks whether the update check has been disabled through the environment.
 * @param env Process environment map.
 * @returns `true` when `REDE_DISABLE_UPDATE_CHECK` is `1` or `true`.
 */
export function isUpdateCheckDisabled(env: NodeJS.ProcessEnv): boolean {
  const raw = env['REDE_DISABLE_UPDATE_CHECK']?.trim().toLowerCase();
  return raw === '1' || raw === 'true';
}

/**
 * Resolves the path to the cache file for the given host agent and platform.
 * @param agent Host agent kind.
 * @param env Process environment map.
 * @param homeDir User home directory.
 * @param platform Operating system platform identifier.
 * @returns Absolute path to `latest-release.json`.
 */
export function resolveCacheFile(
  agent: AgentKind,
  env: NodeJS.ProcessEnv,
  homeDir: string = homedir(),
  platform: NodeJS.Platform = process.platform,
): string {
  const hostData =
    agent === 'antigravity' ? env['PLUGIN_DATA'] : env['CLAUDE_PLUGIN_DATA'];
  if (hostData !== undefined && hostData.trim() !== '') {
    return path.join(hostData.trim(), 'latest-release.json');
  }
  const xdgCache = env['XDG_CACHE_HOME'];
  if (xdgCache !== undefined && xdgCache.trim() !== '') {
    return path.join(xdgCache.trim(), 'rede', 'latest-release.json');
  }
  if (platform === 'win32') {
    const localAppData = env['LOCALAPPDATA'];
    if (localAppData !== undefined && localAppData.trim() !== '') {
      return path.join(
        localAppData.trim(),
        'rede',
        'cache',
        'latest-release.json',
      );
    }
  }
  return path.join(homeDir, '.cache', 'rede', 'latest-release.json');
}

/**
 * Resolves the workspace root for project standards inspection.
 * Returns `undefined` when no workspace can be determined or when running
 * inside the rede plugin repository itself.
 * @param agent Host agent kind.
 * @param stdinPayload Parsed JSON payload received on stdin, if any.
 * @param pluginRoot Resolved path to the plugin root directory.
 * @param cwd Current working directory of the hook process.
 * @returns Resolved workspace path, or `undefined` to skip project checks.
 */
export function resolveProjectRoot(
  agent: AgentKind,
  stdinPayload: unknown,
  pluginRoot: string,
  cwd: string,
): string | undefined {
  let candidate: string | undefined;
  if (isRecord(stdinPayload)) {
    const payloadCwd = stdinPayload['cwd'];
    if (typeof payloadCwd === 'string' && payloadCwd.trim() !== '') {
      candidate = payloadCwd.trim();
    } else if (Array.isArray(stdinPayload['workspacePaths'])) {
      const first: unknown = stdinPayload['workspacePaths'][0];
      if (typeof first === 'string' && first.trim() !== '') {
        candidate = first.trim();
      }
    }
  }
  // Antigravity sets the hook process cwd to the plugin root, so never fall
  // back to process.cwd() there.
  if (candidate === undefined && agent === 'claude' && cwd.trim() !== '') {
    candidate = cwd.trim();
  }
  if (candidate === undefined) return undefined;
  const resolvedCandidate = path.resolve(candidate);
  return resolvedCandidate === path.resolve(pluginRoot)
    ? undefined
    : resolvedCandidate;
}

/**
 * Reads the installed rede version from the plugin's `plugin.json` manifest.
 * @param pluginRoot Root directory of the installed plugin.
 * @returns Validated SemVer string, or `undefined` when missing or invalid.
 */
export function readInstalledVersion(pluginRoot: string): string | undefined {
  const candidates = [
    path.join(pluginRoot, 'plugin.json'),
    path.join(pluginRoot, '.claude-plugin', 'plugin.json'),
    path.join(pluginRoot, '.antigravity-plugin', 'plugin.json'),
  ];
  for (const manifestPath of candidates) {
    if (!existsSync(manifestPath)) continue;
    try {
      const parsed: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));
      if (!isRecord(parsed) || typeof parsed['version'] !== 'string') continue;
      const valid = parseSemver(parsed['version']);
      if (valid !== undefined) return valid.normalized;
    } catch {
      // Try next manifest candidate.
    }
  }
  return undefined;
}

/**
 * Checks whether a workspace has a `docs/standards/README.md` file.
 * @param projectRoot Resolved workspace root directory.
 * @returns `true` when `docs/standards/README.md` exists.
 */
export function hasAdoptedStandardsFile(projectRoot: string): boolean {
  return existsSync(path.join(projectRoot, 'docs', 'standards', 'README.md'));
}

/**
 * Reads a UTF-8 file up to `maxBytes`, returning `undefined` when the file is
 * unreadable or exceeds the byte limit (IV-4).
 * @param filePath Path to read.
 * @param maxBytes Maximum allowed file size in bytes.
 * @returns File contents, or `undefined` when oversized or unreadable.
 */
function readBoundedUtf8(
  filePath: string,
  maxBytes: number,
): string | undefined {
  let fd: number | undefined;
  try {
    fd = openSync(filePath, 'r');
    const buffer = Buffer.allocUnsafe(maxBytes + 1);
    let total = 0;
    while (total < buffer.length) {
      const bytesRead = readSync(
        fd,
        buffer,
        total,
        buffer.length - total,
        null,
      );
      if (bytesRead === 0) break;
      total += bytesRead;
    }
    return total > maxBytes
      ? undefined
      : buffer.subarray(0, total).toString('utf8');
  } catch {
    return undefined;
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // Ignore close errors.
      }
    }
  }
}

/**
 * Inspects `<projectRoot>/docs/standards/README.md` for adopted standards
 * whose recorded rede version is older than `targetVersion`.
 * Supports both per-standard `(rede vX.Y.Z)` entries and the legacy
 * `Adopted from [rede X.Y.Z]` format.
 * @param projectRoot Resolved workspace root directory.
 * @param targetVersion Target rede version to compare against.
 * @param maxBytes Maximum README size in bytes before skipping drift checks.
 * @returns Drift summary when one or more standards are behind, or `undefined`.
 */
export function readAdoptedDrift(
  projectRoot: string,
  targetVersion: string,
  maxBytes: number = MAX_README_BYTES,
): StandardsDrift | undefined {
  const validTarget = parseSemver(targetVersion);
  if (validTarget === undefined) return undefined;

  const standardsDir = path.join(projectRoot, 'docs', 'standards');
  const readmePath = path.join(standardsDir, 'README.md');
  if (!existsSync(readmePath)) return undefined;

  const content = readBoundedUtf8(readmePath, maxBytes);
  if (content === undefined) return undefined;

  const adopted = new Map<string, string>();
  for (const line of content.split('\n')) {
    const prefixMatch = STANDARD_LINE_PREFIX.exec(line);
    if (prefixMatch === null) continue;
    const id = prefixMatch[1];
    if (id === undefined) continue;
    const markerIndex = line.lastIndexOf(REDE_VERSION_MARKER);
    if (markerIndex < prefixMatch[0].length) continue;
    const versionMatch = VERSION_TOKEN_PREFIX.exec(
      line.slice(markerIndex + REDE_VERSION_MARKER.length),
    );
    const version = versionMatch?.[1];
    if (version === undefined) continue;
    const valid = parseSemver(version);
    if (valid !== undefined) adopted.set(id, valid.normalized);
  }

  if (adopted.size === 0) {
    const legacyMatch = LEGACY_VERSION.exec(content);
    const legacyRaw = legacyMatch?.[1];
    const validLegacy =
      legacyRaw === undefined ? undefined : parseSemver(legacyRaw);
    if (validLegacy !== undefined) {
      let entries: string[];
      try {
        entries = readdirSync(standardsDir)
          .filter(
            (name) =>
              name.endsWith('.md') &&
              !name.endsWith('.local.md') &&
              name !== 'README.md',
          )
          .map((name) => path.basename(name, '.md'));
      } catch {
        entries = [];
      }
      if (entries.length === 0) {
        adopted.set('standards', validLegacy.normalized);
      } else {
        for (const id of entries) adopted.set(id, validLegacy.normalized);
      }
    }
  }

  const outdatedIds: string[] = [];
  let oldestVersion: string | undefined;
  for (const [id, version] of adopted) {
    if (!isNewerVersion(validTarget.normalized, version)) continue;
    outdatedIds.push(id);
    if (oldestVersion === undefined || isNewerVersion(oldestVersion, version)) {
      oldestVersion = version;
    }
  }

  if (oldestVersion === undefined || outdatedIds.length === 0) return undefined;
  outdatedIds.sort((left, right) => left.localeCompare(right));
  return {
    outdatedIds,
    oldestVersion,
    targetVersion: validTarget.normalized,
  };
}

/**
 * Checks whether a parsed cache entry is still within its validity window.
 * Failure backoff entries use their own `retryAfter` deadline independently of
 * the success `ttlMs`.
 * @param entry Parsed cache entry.
 * @param now Current timestamp in milliseconds.
 * @param ttlMs Success TTL in milliseconds.
 * @returns `true` when the cached value or backoff is still active.
 */
function isCacheFresh(entry: CacheEntry, now: number, ttlMs: number): boolean {
  if (now < entry.checkedAt) return false;
  if (entry.retryAfter !== undefined) return now < entry.retryAfter;
  return now - entry.checkedAt < ttlMs;
}

/**
 * Reads and validates the on-disk release cache file.
 * @param cacheFile Absolute path to the cache file.
 * @returns Parsed cache entry, or `undefined` when absent or corrupt.
 */
function readCache(cacheFile: string): CacheEntry | undefined {
  if (!existsSync(cacheFile)) return undefined;
  try {
    const parsed: unknown = JSON.parse(readFileSync(cacheFile, 'utf8'));
    if (!isRecord(parsed) || !Object.hasOwn(parsed, 'version')) {
      return undefined;
    }
    const checkedAt = parsed['checkedAt'];
    if (typeof checkedAt !== 'number' || !Number.isFinite(checkedAt)) {
      return undefined;
    }
    let retryAfter: number | undefined;
    if (
      Object.hasOwn(parsed, 'retryAfter') &&
      parsed['retryAfter'] !== undefined
    ) {
      const rawRetry = parsed['retryAfter'];
      if (typeof rawRetry !== 'number' || !Number.isFinite(rawRetry)) {
        return undefined;
      }
      retryAfter = rawRetry;
    }
    const rawVersion = parsed['version'];
    if (rawVersion === null) {
      return {
        checkedAt,
        version: null,
        ...(retryAfter !== undefined && { retryAfter }),
      };
    }
    if (typeof rawVersion !== 'string') return undefined;
    const valid = parseSemver(rawVersion);
    return valid === undefined
      ? undefined
      : {
          checkedAt,
          version: valid.normalized,
          ...(retryAfter !== undefined && { retryAfter }),
        };
  } catch {
    return undefined;
  }
}

/**
 * Atomically writes the release cache entry via a temporary file in the same
 * directory, ignoring write errors so read-only environments fail open.
 * @param cacheFile Absolute path to the cache file.
 * @param entry Entry to persist.
 */
function writeCache(cacheFile: string, entry: CacheEntry): void {
  const dir = path.dirname(cacheFile);
  const tempFile = path.join(
    dir,
    `.${path.basename(cacheFile)}.${String(process.pid)}.${randomUUID()}.tmp`,
  );
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(tempFile, `${JSON.stringify(entry)}\n`);
    renameSync(tempFile, cacheFile);
  } catch {
    try {
      unlinkSync(tempFile);
    } catch {
      // Fail open when the cache directory is not writable.
    }
  }
}

/**
 * Returns the latest GitHub release version for `famiglio/rede`, using a local
 * TTL cache and a short backoff on network or rate-limit failures.
 * @param options Cache path, installed version, and optional test overrides.
 * @returns Validated SemVer string of the latest release, or `undefined`.
 */
export async function getLatestReleaseVersion(
  options: FetchReleaseOptions,
): Promise<string | undefined> {
  const repository = options.repository ?? DEFAULT_REPOSITORY;
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
  const retryMs = options.retryMs ?? DEFAULT_RETRY_MS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const now = options.now ?? Date.now();
  const fetchImpl = options.fetchImpl ?? fetch;

  const cached = readCache(options.cacheFile);
  if (cached !== undefined && isCacheFresh(cached, now, ttlMs)) {
    return cached.version ?? undefined;
  }

  const previousVersion = cached?.version ?? undefined;
  const url = `https://api.github.com/repos/${repository}/releases/latest`;
  try {
    const response = await fetchImpl(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `famiglio-rede-update-check/${options.installedVersion}`,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.ok) {
      const data: unknown = await response.json();
      if (isRecord(data) && typeof data['tag_name'] === 'string') {
        const valid = parseSemver(data['tag_name']);
        if (valid !== undefined) {
          writeCache(options.cacheFile, {
            checkedAt: now,
            version: valid.normalized,
          });
          return valid.normalized;
        }
      }
    }
  } catch {
    // Fall through to conditional negative-backoff cache write.
  }

  // Avoid clobbering a newer refresh written by a concurrent startup.
  const currentOnDisk = readCache(options.cacheFile);
  const wasReplaced =
    currentOnDisk !== undefined &&
    (isCacheFresh(currentOnDisk, now, ttlMs) ||
      (cached === undefined && currentOnDisk.version !== null) ||
      (cached !== undefined && currentOnDisk.checkedAt > cached.checkedAt));
  if (wasReplaced) {
    return currentOnDisk.version ?? previousVersion;
  }

  writeCache(options.cacheFile, {
    checkedAt: now,
    version: previousVersion ?? null,
    retryAfter: now + retryMs,
  });
  return previousVersion;
}

/**
 * Builds the host-specific hybrid SessionStart hook payload when either a
 * plugin update or adopted standards drift is detected.
 * @param agent Target host agent.
 * @param report Detected version and drift information.
 * @returns JSON-serializable hook output object, or `undefined` when up to date.
 */
export function buildHookOutput(
  agent: AgentKind,
  report: UpdateReport,
): Record<string, unknown> | undefined {
  const hasPluginUpdate =
    report.latestVersion !== undefined &&
    isNewerVersion(report.latestVersion, report.installedVersion);
  const drift =
    report.standardsDrift !== undefined &&
    report.standardsDrift.outdatedIds.length > 0
      ? report.standardsDrift
      : undefined;

  if (!hasPluginUpdate && drift === undefined) return undefined;

  const updateCommand =
    agent === 'claude'
      ? '`/plugin marketplace update famiglio` and `/plugin update rede@famiglio`'
      : '`git -C rede pull` and `agy plugin install ./rede` (or `agy plugin import claude`)';
  const plainUpdateCommand =
    agent === 'claude'
      ? '/plugin marketplace update famiglio and /plugin update rede@famiglio'
      : 'git -C rede pull and agy plugin install ./rede (or agy plugin import claude)';

  const plainParts: string[] = [];
  const markdownParts: string[] = [];
  const contextParts: string[] = [];

  if (hasPluginUpdate && report.latestVersion !== undefined) {
    plainParts.push(
      `rede update available: plugin v${report.installedVersion} -> v${report.latestVersion} (run ${plainUpdateCommand})`,
    );
    markdownParts.push(
      `**rede update available:** plugin \`v${report.installedVersion}\` → \`v${report.latestVersion}\` (update with ${updateCommand}).`,
    );
    contextParts.push(
      `The installed famiglio/rede plugin is v${report.installedVersion}, while v${report.latestVersion} is available (update with ${plainUpdateCommand}).`,
    );
  }

  if (drift !== undefined) {
    const count = drift.outdatedIds.length;
    const noun = count === 1 ? 'standard' : 'standards';
    plainParts.push(
      `${String(count)} adopted ${noun} in docs/standards/ behind rede v${drift.targetVersion} (oldest v${drift.oldestVersion}; run /rede:adopt-famiglio)`,
    );
    markdownParts.push(
      `**Adopted standards behind:** ${String(count)} ${noun} in \`docs/standards/\` are behind \`rede v${drift.targetVersion}\` (oldest \`v${drift.oldestVersion}\`). Run \`/rede:adopt-famiglio\` to update them.`,
    );
    contextParts.push(
      `${String(count)} adopted ${noun} in docs/standards/ are behind installed rede v${drift.targetVersion} (oldest v${drift.oldestVersion}). Offer to run /rede:adopt-famiglio to update them.`,
    );
  } else if (hasPluginUpdate && report.hasAdoptedStandards) {
    plainParts.push('then run /rede:adopt-famiglio to update docs/standards/');
    markdownParts.push(
      'After updating the plugin, run `/rede:adopt-famiglio` to update `docs/standards/`.',
    );
    contextParts.push(
      'This project has docs/standards/README.md; after updating the plugin, suggest running /rede:adopt-famiglio.',
    );
  }

  const modelContext = `[rede] ${contextParts.join(' ')} Mention this briefly once at the start of your response without interrupting the user's request.`;

  if (agent === 'claude') {
    return {
      systemMessage: `${plainParts.join('; ')}.`,
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: modelContext,
      },
    };
  }

  return {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: modelContext,
          metadata: {
            user_markdown: markdownParts.join('\n\n'),
          },
        },
      },
    ],
  };
}

/**
 * Reads stdin UTF-8 text up to `maxBytes` without blocking interactive
 * terminals or hanging on unclosed pipes (IV-4). Discards buffered input on
 * timeout or when the byte limit is exceeded.
 * @param stream Input stream to read.
 * @param timeoutMs Maximum wait time in milliseconds.
 * @param maxBytes Maximum number of bytes to buffer before aborting.
 * @returns Collected text, or empty string on timeout, overflow, or TTY.
 */
export async function readStdinSafe(
  stream: Readable & { isTTY?: boolean },
  timeoutMs: number = STDIN_TIMEOUT_MS,
  maxBytes: number = MAX_STDIN_BYTES,
): Promise<string> {
  if (stream.isTTY === true) return '';
  return await new Promise<string>((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let isDone = false;
    const finish = (value: string): void => {
      if (isDone) return;
      isDone = true;
      clearTimeout(timer);
      stream.removeListener('data', onData);
      stream.removeListener('end', onEnd);
      stream.removeListener('error', onError);
      stream.pause();
      resolve(value);
    };
    const onData = (chunk: Buffer | string): void => {
      const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      totalBytes += buffer.length;
      if (totalBytes > maxBytes) {
        finish('');
        return;
      }
      chunks.push(buffer);
    };
    const onEnd = (): void => {
      finish(Buffer.concat(chunks).toString('utf8'));
    };
    const onError = (): void => {
      finish('');
    };
    const timer = setTimeout(() => {
      finish('');
    }, timeoutMs);
    timer.unref();
    stream.on('data', onData);
    stream.on('end', onEnd);
    stream.on('error', onError);
    stream.resume();
  });
}

/**
 * Parses the `--agent` CLI option.
 * @param args Command-line arguments.
 * @returns Selected host agent, defaulting to `claude`.
 */
function parseAgentArg(args: string[]): AgentKind {
  const { values } = parseArgs({
    args,
    allowPositionals: true,
    strict: false,
    options: {
      agent: { type: 'string' },
    },
  });
  return values.agent === 'antigravity' ? 'antigravity' : 'claude';
}

/**
 * Resolves the plugin root directory from environment variables or this file's
 * location.
 * @param agent Host agent kind.
 * @param env Process environment map.
 * @returns Absolute path to the plugin root directory.
 */
function resolvePluginRoot(agent: AgentKind, env: NodeJS.ProcessEnv): string {
  const envRoot =
    agent === 'antigravity' ? env['PLUGIN_ROOT'] : env['CLAUDE_PLUGIN_ROOT'];
  return envRoot === undefined || envRoot.trim() === ''
    ? path.resolve(import.meta.dirname, '..')
    : path.resolve(envRoot.trim());
}

/**
 * Runs the SessionStart update-check hook from the command line.
 * Always exits cleanly (fail-open) so session startup is never blocked.
 * @param args Command-line arguments (`--agent claude|antigravity`).
 */
export async function main(
  args: string[] = process.argv.slice(2),
): Promise<void> {
  const agent = parseAgentArg(args);
  const emitEmpty = (): void => {
    if (agent === 'antigravity') console.log('{}');
  };

  try {
    if (isUpdateCheckDisabled(process.env)) {
      emitEmpty();
      return;
    }

    const pluginRoot = resolvePluginRoot(agent, process.env);
    const installedVersion = readInstalledVersion(pluginRoot);
    if (installedVersion === undefined) {
      emitEmpty();
      return;
    }

    let stdinPayload: unknown;
    const stdinText = await readStdinSafe(process.stdin);
    if (stdinText.trim() !== '') {
      try {
        stdinPayload = JSON.parse(stdinText);
      } catch {
        stdinPayload = undefined;
      }
    }

    const projectRoot = resolveProjectRoot(
      agent,
      stdinPayload,
      pluginRoot,
      process.cwd(),
    );
    const hasAdoptedStandards =
      projectRoot !== undefined && hasAdoptedStandardsFile(projectRoot);
    const standardsDrift =
      projectRoot === undefined
        ? undefined
        : readAdoptedDrift(projectRoot, installedVersion);

    const cacheFile = resolveCacheFile(agent, process.env);
    const latestVersion = await getLatestReleaseVersion({
      cacheFile,
      installedVersion,
    });

    const report: UpdateReport = {
      installedVersion,
      hasAdoptedStandards,
      ...(latestVersion !== undefined && { latestVersion }),
      ...(standardsDrift !== undefined && { standardsDrift }),
    };

    const output = buildHookOutput(agent, report);
    if (output === undefined) {
      emitEmpty();
      return;
    }
    console.log(JSON.stringify(output));
  } catch {
    emitEmpty();
  }
}

if (import.meta.main) await main();
