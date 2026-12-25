// Matches songs with the grammar in strum-lang/docs/specification.md, without the parser of the language itself.

/** The parts of a grammar: "text", /pattern/, names, and marks such as [ and |. */
const PARTS = /"[^"]*"|\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/|\w+|[[\]{}()|!]/g;
/** What may stand before each part of a rule in small letters. */
const SPACE = /(?:\s|\/\/[^\n]*)*/y;
const CLOSING = { '[': ']', '{': '}', '(': ')' };

/** Where the pattern ends in the text, or -1 if it is not there. */
const endOf = (pattern, text, at) => {
  pattern.lastIndex = at;
  return pattern.test(text) ? pattern.lastIndex : -1;
};

/** Reads alternatives, up to a closing bracket or the end. */
function readChoice(parts) {
  const choices = [[]];
  while (parts.length && !Object.values(CLOSING).includes(parts[0])) {
    if (parts[0] === '|') choices.push([]);
    else choices.at(-1).push(readPart(parts));
    if (!choices.at(-1).length) parts.shift();
  }
  return { type: 'choice', choices };
}

function readPart(parts) {
  const part = parts.shift();
  if (part === '!') return { type: '!', inner: readPart(parts) };
  if (part in CLOSING) {
    const inner = readChoice(parts);
    if (parts.shift() !== CLOSING[part]) throw new Error(`The grammar has a ${part} that is not closed`);
    return { type: part, inner };
  }
  if (part[0] === '/') return { type: 'text', pattern: new RegExp(part.slice(1, -1), 'y') };
  if (part[0] !== '"') return { type: 'rule', name: part };
  const text = part.slice(1, -1).replace(/\W/g, '\\$&');
  const word = /^\w/.test(text) ? new RegExp(`${text}(?!\\w)`, 'y') : undefined;
  return { type: 'text', pattern: new RegExp(text, 'y'), word };
}

/**
 * How each type of part matches. All return where it ends, or -1. `strict` is
 * for a rule in capitals, where no space may stand and a word need not be
 * whole.
 */
const MATCH = {
  choice(rules, { choices }, text, start, strict) {
    for (const parts of choices) {
      let at = start;
      for (const part of parts) if (at >= 0) at = match(rules, part, text, at, strict);
      if (at >= 0) return at;
    }
    return -1;
  },
  '(': (rules, { inner }, ...place) => match(rules, inner, ...place),
  '[': (rules, { inner }, text, start, strict) => Math.max(start, match(rules, inner, text, start, strict)),
  '!': (rules, { inner }, text, start, strict) => (match(rules, inner, text, start, strict) < 0 ? start : -1),
  '{'(rules, { inner }, text, start, strict) {
    let at = start;
    for (let next = at; next >= 0; next = match(rules, inner, text, at, strict)) at = next;
    return at;
  },
  text(rules, { pattern, word }, text, start, strict) {
    return strict ? endOf(pattern, text, start) : endOf(word ?? pattern, text, endOf(SPACE, text, start));
  },
  rule(rules, { name }, text, start, strict) {
    if (!rules[name]) throw new Error(`The grammar has no rule “${name}”`);
    const capitals = name === name.toUpperCase();
    const from = capitals && !strict ? endOf(SPACE, text, start) : start;
    return match(rules, rules[name], text, from, strict || capitals);
  },
};

const match = (rules, part, ...place) => MATCH[part.type](rules, part, ...place);

/**
 * Makes a function that says whether a text is a song.
 *
 * @param {string} grammar
 * @returns {(text: string) => boolean}
 */
export function readGrammar(grammar) {
  // a rule goes on until the next line that starts with a name
  const written = grammar.trim().split(/\n+(?=\w)/);
  const rules = Object.fromEntries(
    written.map((rule) => [/^\w+/.exec(rule)[0], readChoice(rule.replace(/^\w+ *=/, '').match(PARTS))]),
  );
  return (text) => {
    const end = match(rules, rules.song, text, 0, false);
    return end >= 0 && endOf(SPACE, text, end) === text.length;
  };
}
