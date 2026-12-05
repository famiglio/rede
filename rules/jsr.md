---
description: Keep TypeScript packages publishable on JSR - explicit types on public exports, no global augmentation, pure ESM, and portable file names.
trigger: glob
globs: '**/jsr.json, **/jsr.jsonc, **/deno.json, **/deno.jsonc'
---

# JSR Compatibility

## Rules

1. Give every exported function an explicit return type, and every exported constant and class property an explicit type, unless the type is a simple literal. JSR rejects "slow types".
2. Export values one by one, with their types. Never export by destructuring.
3. Never use `declare global`, `declare module`, or `export as namespace` in published modules.
4. Declare all the properties of an object in its type. Never add properties later.
5. Publish pure ES modules. No CommonJS.
6. Point `exports` in `jsr.json` to the `.ts` source files.
7. Set `license` in `jsr.json`, or include a `LICENSE` file.
8. Use portable file names: no `*`, `:`, or `?`, and no names that differ only in case.

Use `skills/publishing-to-jsr/SKILL.md` for the checks.
