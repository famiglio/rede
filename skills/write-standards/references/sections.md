# Sections of a Standard

The sections come in this order. `pnpm lint:standards` rejects unknown, repeated or reordered sections, and a standard without the four required ones.

| Section      | Required | Holds                                                                 |
| ------------ | -------- | --------------------------------------------------------------------- |
| Decision     | Yes      | What Famiglio decided, in two or three sentences.                     |
| Why          | Yes      | The reasons, and what goes wrong without the decision.                |
| Requirements | Yes      | Numbered rules with IDs. See [requirements.md](requirements.md).      |
| Adopt it     | Yes      | The tools, packages and files a project adds, and how CI checks them. |
| Examples     | No       | Short good and bad examples.                                          |
| Exceptions   | No       | When a requirement does not apply, and who decides.                   |
| Related      | No       | Links to other standards.                                             |

## Decision

State the convention as a fact about Famiglio, not as advice: "Famiglio commits one logical change at a time." A reader who stops here knows what to do.

## Why

Give the reasons a sceptical reader needs. Name the cost of not following the decision: a review round trip, a broken release, a leaked secret. One or two short paragraphs.

## Requirements

Group requirements under `###` headings when there are more than about eight, for example Versions, Changelog, Publishing. The IDs stay in one sequence across the groups.

## Adopt it

Keep it short. Name:

- the tools and the `@famiglio/*` packages, and the `spellbook-*` skills that set them up;
- the files a project adds;
- the scripts and CI jobs that check the requirements.

Do not write steps or long commands: they belong in the skills listed in `skills`. A small table works well when the answer depends on the stack (Node.js and Python).

## Examples

Show the shortest good example and the most common bad one. Use fenced code blocks. Requirement-like lines inside code blocks are not checked.

## Exceptions

Say when a requirement does not apply ("A private package without releases needs no changelog") and who can decide an exception. A standard without exceptions can omit the section.

## Related

Link other standards with relative links: `[Commit messages](./commit-messages.md)`. Say in a few words why each link matters.

## What does not belong in a standard

- Prerequisites, Verification and Troubleshooting sections: they are steps, so they go in a skill.
- Text copied from another standard: link to it.
- Instructions addressed to an agent ("you must run…"): write for people. Skills translate the requirements into steps.
