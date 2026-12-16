import { readdirSync } from 'node:fs';
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/*
 * Architectural boundaries are enforced here, not only described in the docs.
 *
 *   app  ->  features (public index only)  ->  shared
 *
 * Every folder in src/features gets its own block, so a new feature is
 * covered by the rules as soon as its folder exists.
 */
const features = readdirSync(new URL('./src/features', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const featureBoundaries = features.map((feature) => {
  const others = features.filter((name) => name !== feature);
  return {
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*', '@/features/*/**', ...others.flatMap((n) => [`**/../${n}`, `**/../${n}/**`])],
              message: 'Features must not import one another. Use a domain event from @/shared/contracts.',
            },
            { group: ['@/app/**', '**/app/**'], message: 'A feature must not depend on the app layer.' },
            { group: ['@/mocks/**', '**/mocks/**'], message: 'Production code must not know about the mock API.' },
          ],
        },
      ],
    },
  };
});

export default tseslint.config(
  { ignores: ['dist', 'public', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  { files: ['**/*.{js,mjs}'], languageOptions: { globals: globals.node } },
  ...featureBoundaries,
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/features/**', '@/app/**', '@/mocks/**'], message: 'shared is the lowest layer.' }] },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/features/*/**'], message: 'Import a feature through its public index.ts.' }] },
      ],
    },
  },
);
