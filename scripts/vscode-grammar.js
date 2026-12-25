// Turns the colouring rules of the language into a TextMate grammar, for the extension for VS Code.
import { PARTS } from '../strum-lang/src/colors.js';

/** The name that themes know each kind by. */
const SCOPES = {
  comment: 'comment.line.double-slash',
  text: 'string.quoted.double',
  command: 'keyword.other.command',
  control: 'keyword.control',
  option: 'support.type.property-name',
  constant: 'support.constant',
  name: 'entity.name.function',
  variable: 'variable.other',
  function: 'support.function',
  number: 'constant.numeric',
  mark: 'storage.modifier.mark',
  operator: 'keyword.operator',
};
const scope = (kind) => `${SCOPES[kind]}.strum`;

/** @param {import('../strum-lang/src/colors.js').ColorRule} rule */
function toPattern({ match, kind, groups = [], opens }) {
  const captures = kind
    ? { 0: { name: scope(kind) } }
    : Object.fromEntries(groups.map((group, index) => [index + 1, { name: scope(group) }]));
  if (!opens) return { match, captures };
  return { begin: match, beginCaptures: captures, end: PARTS[opens].end, patterns: [{ include: `#${opens}` }] };
}

/** @returns {string} The grammar as JSON. */
function writeGrammar() {
  const parts = Object.entries(PARTS).map(([name, { rules }]) => [name, { patterns: rules.map(toPattern) }]);
  const grammar = {
    comment: 'Written by "pnpm generate" from strum-lang/src/colors.js, so change that instead.',
    name: 'Strum Lang',
    scopeName: 'source.strum',
    patterns: [{ include: '#song' }],
    repository: Object.fromEntries(parts),
  };
  return JSON.stringify(grammar, null, 2) + '\n';
}

export { SCOPES, writeGrammar };
