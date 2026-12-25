/**
 * @file What `standards/index.json` holds.
 */

/**
 * One standard in the index.
 */
export interface StandardEntry {
  /**
   * The name of the file, without its extension.
   */
  readonly name: string;
  /**
   * The path from the root of the package, with `/` on every system.
   */
  readonly path: string;
  /**
   * The name for people, such as `Git commits`.
   */
  readonly title: string;
  /**
   * The section of `standards/README.md` that lists it, such as
   * `Work together`.
   */
  readonly group: string;
  /**
   * The kinds of project that need it, such as `node`, or only `all`.
   */
  readonly appliesTo: readonly string[];
  /**
   * The SHA-256 hash of the file with LF line endings, as Git stores it, in
   * lowercase hexadecimal.
   */
  readonly sha256: string;
}

/**
 * What `standards/index.json` holds.
 */
export interface StandardsIndex {
  /**
   * The version of rede that the standards come from.
   */
  readonly version: string;
  /**
   * The standards, sorted by name.
   */
  readonly standards: readonly StandardEntry[];
}
