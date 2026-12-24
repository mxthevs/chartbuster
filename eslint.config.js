import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

const readonly = (names) => Object.fromEntries(names.map((name) => [name, 'readonly']));

// Existing code that breaks a rule is listed in eslint-suppressions.json. New code must follow them all.
// When a fix makes an entry unnecessary, the linter asks to remove it: pnpm lint --prune-suppressions
export default [
  { ignores: ['screenshots/'] },
  js.configs.recommended,
  {
    plugins: { '@stylistic': stylistic },
    languageOptions: { sourceType: 'module' },
    rules: {
      complexity: ['error', 10],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      '@stylistic/max-len': ['error', { code: 120 }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  { files: ['*.js'], ignores: ['eslint.config.js'], languageOptions: { globals: globals.browser } },
  { files: ['eslint.config.js', 'scripts/**', 'tests/**'], languageOptions: { globals: globals.node } },
  // The text of a song is never broken up to fit
  {
    files: ['songs.js', 'tests/**'],
    rules: { '@stylistic/max-len': ['error', { code: 120, ignoreTemplateLiterals: true }] },
  },
  {
    // Parts of these run inside the page, some with names of their own there
    files: ['tests/browser/*.js', 'tests/screenshots.js', 'tests/scenes.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...readonly(['Strum', 'SETLIST', 'Sound', 'Look', 'Calibrator']),
        ...readonly(['__t', '__ready', '__ear', '__loud', '__render', '__toks']),
      },
    },
  },
];
