# Contact card counter

Connect [Upstash Redis](https://upstash.com/docs/redis/howto/vercelintegration) to the Vercel project as `ZACKWEB_COUNTER` and deploy the updated code. The function in `api/card-tears.ts` reads `ZACKWEB_COUNTER_KV_REST_API_URL` and `ZACKWEB_COUNTER_KV_REST_API_TOKEN` on the server. It requires a token with write access. When both variables are absent, it also supports the default `KV_REST_API_*` or `UPSTASH_REDIS_REST_*` pair. Keep credentials out of `VITE_*` variables.

The English or French PNG downloads independently of the counter. The UI hides the total if storage is unavailable. A tear counts a request for the card, including repeat requests by one visitor. It cannot confirm that someone saved the file. The server deduplicates retries with the same random event ID for ten minutes. The endpoint is public, so the total can include automated requests.

Check `/api/card-tears` for the current total. Preview and production use separate Redis keys based on `VERCEL_ENV`. Standalone Vite uses an isolated `.card-tears.local` file, and labels its count “Local”. Run `node --experimental-strip-types --test scripts/verify-card-tears.mjs` to test the function with mocked storage.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
