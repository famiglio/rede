# Write Code for the Strict Presets

Read this when you write TypeScript, or when the type check fails.

- Relative imports end in `.js`, also in `.ts` files: `import { run } from './run.js'`. With the `node-native` presets, they end in `.ts`.
- Import types with `import type`.
- In libraries, exported functions and values have explicit types.
- Check indexed access before use: `array[0]` can be `undefined`.
- Read record keys with brackets: `process.env['PORT']`.
- No `enum`, `namespace`, or parameter properties: use union types and plain objects.
- Never use `any`: use `unknown` and narrow it.

## Common errors

| Message                                               | Fix                                           |
| ----------------------------------------------------- | --------------------------------------------- |
| `Relative import paths need explicit file extensions` | Add `.js` to the import.                      |
| `… with --isolatedDeclarations`                       | Add the type to the exported value.           |
| `… when 'erasableSyntaxOnly' is enabled`              | Replace the `enum` or the parameter property. |
| `… comes from an index signature`                     | Use brackets: `obj['key']`.                   |
