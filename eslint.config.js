import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['design/', 'test-results/', 'playwright-report/'] },
  js.configs.recommended,
  { rules: { eqeqeq: 'error', 'prefer-const': 'error', 'no-var': 'error' } },
  { files: ['src/**'], languageOptions: { globals: globals.browser } },
  { files: ['src/sw.js'], languageOptions: { globals: globals.serviceworker } },
  { files: ['tests/**', 'scripts/**', '*.config.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
