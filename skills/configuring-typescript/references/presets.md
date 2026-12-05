# Choose the Presets

Read this when you create or change `tsconfig.json` or `tsconfig.build.json`.

`check/` presets type-check `src`, `scripts`, and `*.config.ts` without writing files. `build/` presets compile `src` to `dist`.

| Project type                          | `tsconfig.json`                 | `tsconfig.build.json`             |
| ------------------------------------- | ------------------------------- | --------------------------------- |
| Node.js library                       | `check/node-library.json`       | `build/node-library.json`         |
| Node.js library built by tsdown, tsup | `check/node-library.json`       | `build/node-library-bundled.json` |
| Node.js app                           | `check/node-app.json`           | `build/node-app.json`             |
| Express app                           | `check/express.json`            | `build/express.json`              |
| Node.js app that runs `.ts` files     | `check/node-native.json`        | `build/node-native.json`          |
| React library                         | `check/react-library.json`      | `build/react-library.json`        |
| React app built by Vite               | See the special cases           | None: Vite builds it              |
| Next.js app                           | `check/nextjs.json`             | None                              |
| Astro site                            | `check/astro.json`              | None                              |
| SvelteKit app                         | See the special cases           | None                              |
| Cloudflare Worker                     | `check/cloudflare-workers.json` | None: Wrangler builds it          |

```json
{ "extends": "@famiglio/typescript-config/check/node-library.json" }
```

Add only what the project needs after `extends`. Never extend files in `presets/layers/`.

## Special cases

- **Vite:** `tsconfig.json` holds `"files": []` and `references` to `tsconfig.app.json` (extends `check/react-app.json`, adds `"types": ["vite/client"]`) and `tsconfig.node.json` (extends `check/vite-node.json`). Check with `tsc -b`.
- **SvelteKit:** `"extends": ["./.svelte-kit/tsconfig.json", "@famiglio/typescript-config/check/sveltekit.json"]`. Use `svelte-check` for `.svelte` files.
- **Cloudflare Workers:** run `wrangler types` first. With `nodejs_compat`, add `"types": ["node"]`.
- **`build/node-library-bundled.json`** writes nothing: it checks that the exports have the explicit types the bundler needs.
