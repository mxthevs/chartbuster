const js = require('@eslint/js');
const stylistic = require('@stylistic/eslint-plugin');
const globals = require('globals');

// Until the source uses modules, these files share what they define through the page.
const SHARED = {
  'strum.js': ['Strum'],
  'songs.js': ['SETLIST', 'rollSong', 'BLANK'],
  'audio.js': ['Sound'],
  'keys.js': ['Keys'],
  'look.js': ['Look'],
  'stage.js': ['LANES', 'RULES', 'shade', 'outline', 'starPath', 'Stage'],
  'calib.js': ['Calibrator'],
  'picker.js': ['Picker'],
  'settings.js': ['Settings'],
};
const readonly = (names) => Object.fromEntries(names.map((name) => [name, 'readonly']));

// Existing code that breaks a rule is listed in eslint-suppressions.json. New code must follow them all.
// When a fix makes an entry unnecessary, the linter asks to remove it: pnpm lint --prune-suppressions
module.exports = [
  { ignores: ['screenshots/'] },
  js.configs.recommended,
  {
    plugins: { '@stylistic': stylistic },
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: {
      complexity: ['error', 10],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      '@stylistic/max-len': ['error', { code: 120 }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['*.js'],
    ignores: ['eslint.config.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, module: 'readonly', ...readonly(Object.values(SHARED).flat()) },
    },
  },
  // A file may define its own shared names, and does not use them itself
  ...Object.entries(SHARED).map(([file, names]) => ({
    files: [file],
    languageOptions: { globals: Object.fromEntries(names.map((name) => [name, 'off'])) },
    rules: { 'no-unused-vars': ['error', { varsIgnorePattern: `^(${names.join('|')})$` }] },
  })),
  // The text of a song is never broken up to fit
  {
    files: ['songs.js', 'tests/**'],
    rules: { '@stylistic/max-len': ['error', { code: 120, ignoreTemplateLiterals: true }] },
  },
  { files: ['tests/game.js'], languageOptions: { globals: readonly(['Strum', 'Keys']) } },
  {
    // Parts of these run inside the page, some with names of their own there
    files: ['tests/browser/*.js', 'tests/screenshots.js', 'tests/scenes.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...readonly(Object.values(SHARED).flat()),
        ...readonly(['__t', '__ear', '__loud', '__render', '__toks']),
      },
    },
  },
];
