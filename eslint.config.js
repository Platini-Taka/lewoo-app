// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const DOMAINS = ['auth', 'watches', 'location', 'geofences', 'alerts', 'contacts', 'chat', 'access', 'health'];

// A domain's internals (anything below features/<domain>/) are private: import its index.ts.
const deepFeatureImport = {
  regex: '^@/features/[^/]+/.+',
  message: "Import a domain through its index only: '@/features/<domain>'.",
};
// Relative paths that climb out of a domain into another one.
const relativeCrossDomain = {
  regex: `^(\\.\\./)+(${DOMAINS.join('|')})(/|$)`,
  message: "Import another domain through '@/features/<domain>' (its index.ts).",
};

const domainPatterns = [
  deepFeatureImport,
  relativeCrossDomain,
  { regex: '^@/app(/|$)', message: 'Domains must not import routes.' },
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*'],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      // iOS / Android differences go through src/shared/theme/platform.ts only.
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='Platform'][property.name=/^(OS|select)$/]",
          message: 'Use usePlatformTokens() / selectByPlatform() from @/shared/theme instead of Platform.OS.',
        },
      ],
    },
  },
  {
    files: ['src/shared/theme/platform.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // shared/ is the foundation: it depends on no domain, no mock, no store.
    files: ['src/shared/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^@/|(\\.\\./)+)(features|mocks|store|app)(/|$)',
              message: 'shared/ must not depend on features/, mocks/, store/ or app/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...domainPatterns,
            {
              regex: '(^@/|(\\.\\./)+)mocks(/|$)',
              message: 'Only repository.mock.ts reads mocks/: components and hooks go through the repository.',
            },
          ],
        },
      ],
    },
  },
  {
    // The simulated repository and the tests are the only domain files allowed to read mocks/.
    files: ['src/features/**/repository.mock.ts', 'src/features/**/__tests__/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: domainPatterns }] },
  },
  {
    // Screens assemble components and call hooks: never read mocks or domain internals.
    files: ['src/app/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            deepFeatureImport,
            {
              regex: '(^@/|(\\.\\./)+)mocks(/|$)',
              message: 'Screens never import mocks/: use the domain hooks (useWatches, useAlerts…).',
            },
          ],
        },
      ],
    },
  },
]);
