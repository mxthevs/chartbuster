import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';
import { importRules } from './scripts/import-rules.js';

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
      // braces around a body on a line of its own, and around both halves of an if when one has them
      curly: ['error', 'multi-line', 'consistent'],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      '@stylistic/max-len': ['error', { code: 120 }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-var': 'error',
      'prefer-const': 'error',
      // one declaration for each name. The start of a for loop may still have several
      'one-var': ['error', 'never'],
    },
  },
  {
    files: ['src/**/*.js'],
    plugins: { game: { rules: { imports: importRules } } },
    languageOptions: { globals: globals.browser },
    rules: { 'game/imports': 'error' },
  },
  // These also run without a browser, so names such as document do not exist in them
  {
    files: ['strum', 'songs', 'config', 'game'].map((folder) => `src/${folder}/**`),
    languageOptions: { globals: Object.fromEntries(Object.keys(globals.browser).map((name) => [name, 'off'])) },
  },
  { files: ['eslint.config.js', 'scripts/**', 'tests/**'], languageOptions: { globals: globals.node } },
  // Neither the guide nor a song is broken up to fit
  {
    files: ['src/strum/guide.js'],
    rules: { '@stylistic/max-len': ['error', { code: 120, ignoreStrings: true }] },
  },
  {
    files: ['src/songs/**', 'tests/**'],
    rules: { '@stylistic/max-len': ['error', { code: 120, ignoreTemplateLiterals: true }] },
  },
  {
    // Parts of these run inside the page, some with names of their own there
    files: ['tests/browser/*.js', 'tests/screenshots.js', 'tests/scenes.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...readonly(['Strum', 'SETLIST', 'Band', 'createStudio', 'laneX', 'summarize', 'LOOK_FIELDS', 'measureDelay']),
        ...readonly(['__t', '__ear', '__loud', '__render', '__toks']),
      },
    },
  },
];
