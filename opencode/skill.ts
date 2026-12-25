/**
 * @file What OpenCode knows about a skill.
 */

/**
 * A skill, with the fields that OpenCode asks for.
 */
export interface Skill {
  readonly content: string;
  readonly description: string;
  readonly id: string;
  readonly name: string;
  readonly path: string;
}
