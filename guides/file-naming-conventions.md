---
id: file-naming-conventions
description: 'Name files in lowercase, with hyphens between words.'
labels: [code, naming]
---

# File names

> Name files in lowercase, with hyphens between words.

---

## Purpose

These names work the same on Windows, macOS, and Linux.

## Prerequisites

- You know the names that your framework and tools need.

## Dependencies

- Git

---

## Name a file

### Correct way

- `user-profile.ts`
- `user-profile.test.ts`
- `release.yml`
- `README.md`, `LICENSE`, and `Dockerfile`, which keep their usual capital letters
- `[id]/page.tsx`, when the framework needs it

### Bad way

- `UserProfile.ts`
- `user_profile.ts`
- `user profile.ts`

## Change only the capital letters

### Correct way

Rename the file in two steps, as in the example below.

### Bad way

Renaming it in one step. Windows and macOS usually treat `Foo.ts` and `foo.ts` as the same file, so Git can miss the change.

---

## Examples

```bash
git mv Foo.ts foo.tmp.ts
git mv foo.tmp.ts foo.ts
```

---

## Verification

```bash
git ls-files | grep -E '[A-Z_ ]'
```

The list contains only names that tools or conventions need.

## Troubleshooting

| Problem                                  | Solution                                                         |
| ---------------------------------------- | ---------------------------------------------------------------- |
| An import works on macOS but fails in CI | The capital letters differ. Make the import match the file name. |
| Git does not see that you renamed a file | Rename it in two steps, as in the example.                       |

## Related

- [Script names](./scripts-naming-conventions.md): Name scripts in one pattern, so people can guess them.
- [Git settings](./git-config.md): Set up Git to avoid common problems between computers.
