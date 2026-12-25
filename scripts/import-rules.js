// A linter rule for the table in docs/architecture.md: which folder may import which.
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
const LANGUAGE = 'strum-lang';
const FOLDERS = [LANGUAGE, 'songs', 'config', 'audio', 'game', 'render', 'storage', 'ui'];
const MAY_IMPORT = {
  [LANGUAGE]: [],
  songs: [LANGUAGE],
  config: [],
  audio: [],
  game: [LANGUAGE],
  render: ['config', LANGUAGE],
  storage: ['config'],
  ui: [],
  screens: FOLDERS,
  'main.js': [...FOLDERS, 'screens'],
};
const WAY_IN = path.join(LANGUAGE, 'src', 'strum.js');

/**
 * The folder of a file in the table, and the folder inside that one. The
 * language has its source beside src/, and the rest is in src/.
 */
function placeOf(file) {
  const [top, folder, inner] = file.split(path.sep);
  if (top === LANGUAGE && folder === 'src') return [LANGUAGE];
  return top === 'src' ? [folder, inner] : [];
}

/**
 * Why one file of src/ may not import another, or nothing if it may. Both paths
 * start in the main folder.
 */
function problem(from, to) {
  const [folder, screen] = placeOf(from);
  const [target, otherScreen] = placeOf(to);
  if (!Object.hasOwn(MAY_IMPORT, folder)) return `The table has no ${folder ?? from}.`;
  if (folder === target) {
    const same = folder !== 'screens' || screen === otherScreen;
    return same ? null : 'A screen may not import another screen. Let main.js connect them.';
  }
  if (!MAY_IMPORT[folder].includes(target)) return `${folder} may not import ${target ?? to}.`;
  return target === LANGUAGE && to !== WAY_IN ? 'Import strum-lang/src/strum.js instead.' : null;
}

/** @type {import('eslint').Rule.RuleModule} */
export const importRules = {
  meta: { type: 'problem', schema: [], messages: { no: '{{why}} See docs/architecture.md.' } },
  create(context) {
    const check = ({ source }) => {
      if (!source) return; // an export of something defined here
      const name = source.value;
      const relative = typeof name === 'string' && /^\.\.?\//.test(name);
      const file = relative && path.relative(ROOT, path.resolve(path.dirname(context.filename), name));
      const why = relative
        ? problem(path.relative(ROOT, context.filename), file)
        : 'Write the path of an import as plain text that starts with a dot.';
      if (why) context.report({ node: source, messageId: 'no', data: { why } });
    };
    return {
      ImportDeclaration: check,
      ImportExpression: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    };
  },
};
