---
id: publishing-to-jsr
description: 'Write exports that JSR can publish without slow type checks.'
labels: [code, typescript, release]
---

# Publishing to JSR

> Write exports that JSR can publish without slow type checks.

---

## Purpose

[JSR](https://jsr.io/) publishes TypeScript source and creates the documentation from it, so it needs explicit types.

## Prerequisites

- The package uses only ES modules.

## Dependencies

- The JSR command-line tool. Run it with `npx jsr`.

---

## Write explicit types

### Correct way

```ts
export const timeout: number = getTimeout();
```

### Bad way

```ts
export const timeout = getTimeout();
export const { host, port } = getServer();
```

## Avoid unsupported code

### Correct way

Export values one by one, from files with simple names such as `parse-url.ts`.

### Bad way

- `declare global` and `declare module`.
- `require` and `module.exports`.
- File names with `*` or `:`, or names that differ only in capital letters.

---

## Examples

```ts
export interface Options {
  retries: number;
}

export function connect(url: string, options: Options): Promise<void> {
  // ...
}
```

```bash
pnpm dlx jsr publish --dry-run
```

---

## Verification

```bash
pnpm dlx jsr publish --dry-run
```

It reports no slow types.

## Troubleshooting

| Problem                         | Solution                                    |
| ------------------------------- | ------------------------------------------- |
| JSR reports slow types          | Write the type of the export that it names. |
| The package contains test files | Exclude them in `jsr.json`.                 |

## Related

- [TypeScript modules](./writing-typescript-modules.md): Write imports and types that work with modern Node.js.
- [Releasing to npm](./publishing-to-npm.md): Check an npm package before you publish it, and publish it safely.
- [Code comments with JSDoc](./writing-jsdoc.md): Document the code you export, so people can read it in their editor.
