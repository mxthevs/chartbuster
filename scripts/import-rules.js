// A linter rule for the table in docs/architecture.md: which folder of src/ may import which.
import path from 'node:path';

const SRC = path.join(import.meta.dirname, '..', 'src');
const FOLDERS = ['strum', 'songs', 'config', 'audio', 'game', 'render', 'storage', 'ui'];
const MAY_IMPORT = {
  strum: [],
  songs: ['strum'],
  config: [],
  audio: [],
  game: ['strum'],
  render: ['config', 'strum'],
  storage: ['config'],
  ui: [],
  screens: FOLDERS,
  'main.js': [...FOLDERS, 'screens'],
};
const STRUM = path.join('strum', 'strum.js');

/**
 * Why one file of src/ may not import another, or nothing if it may. Both paths
 * start in src/.
 */
function problem(from, to) {
  const [folder, screen] = from.split(path.sep);
  const [target, otherScreen] = to.split(path.sep);
  if (!Object.hasOwn(MAY_IMPORT, folder)) return `The table has no ${folder}.`;
  if (folder === target) {
    const same = folder !== 'screens' || screen === otherScreen;
    return same ? null : 'A screen may not import another screen. Let main.js connect them.';
  }
  if (!MAY_IMPORT[folder].includes(target)) return `${folder} may not import ${target}.`;
  return target === 'strum' && to !== STRUM ? 'Import strum/strum.js instead.' : null;
}

/** @type {import('eslint').Rule.RuleModule} */
export const importRules = {
  meta: { type: 'problem', schema: [], messages: { no: '{{why}} See docs/architecture.md.' } },
  create(context) {
    const check = ({ source }) => {
      if (!source) return; // an export of something defined here
      const name = source.value;
      const relative = typeof name === 'string' && /^\.\.?\//.test(name);
      const file = relative && path.relative(SRC, path.resolve(path.dirname(context.filename), name));
      const why = relative
        ? problem(path.relative(SRC, context.filename), file)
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
