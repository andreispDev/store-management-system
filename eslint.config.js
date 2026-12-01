// One ESLint config for the whole monorepo. Each app and package runs `eslint .`,
// and ESLint finds this file by walking up from that folder.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    '**/dist/**',
    '**/coverage/**',
    '**/.expo/**',
    '**/.turbo/**',
    'apps/mobile/android/**',
    'apps/mobile/ios/**',
    '.agents/**',
  ]),

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    files: ['**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // Type-only imports must say so: `import type { X }`. Keeps bundles clean.
      '@typescript-eslint/consistent-type-imports': 'error',
      // Unused variables are allowed only when named with a leading underscore.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Use a logger or Sentry, not console.log, in app code.
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  {
    files: ['**/*.{js,cjs,mjs}'],
    languageOptions: { globals: globals.node },
  },

  // Must be last: turns off rules that clash with Prettier formatting.
  prettier,
]);
