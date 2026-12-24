// @ts-check
// The file format, written out for people and AIs, and as a JSON Schema for code editors.
import { FORMAT, LOOK_FIELDS, PLAY_FIELDS } from './fields.js';
import { READY_MADE } from './ready-made.js';
import { toJson, writeConfig } from './write-config.js';

/**
 * @import {
 *   Field,
 *   Kind
 * } from './fields.js'
 */

export const RULES = [
  'A config is a JSON file. Comments that start with // and trailing commas are fine.',
  'Only "chartbuster": 1, the format version, is required.',
  'Leave out "look", "play" or "keys" and the player\'s own stay as they are.',
  'Anything left out inside "look" takes its default.',
  'Colours are "#" and six hex digits.',
  'Names the game does not know are skipped, and the game lists them.',
  'Timing, autoplay, song speed, songs and scores are never in a config.',
];

/**
 * One row for each value of a config file.
 *
 * @type {{
 *   name: string;
 *   values: string;
 *   standard: string;
 *   purpose: string;
 * }[]}
 */
export const ROWS = [
  { name: 'name', values: 'text', standard: '""', purpose: 'Shown when someone opens the file.' },
  { name: 'by', values: 'text', standard: '""', purpose: 'Who made it.' },
  ...LOOK_FIELDS.map((field) => fieldRow('look', field, `${field.label}. ${field.why}`)),
  ...PLAY_FIELDS.map((field) => fieldRow('play', field, field.why)),
  {
    name: 'keys.three',
    values: '3 keys',
    standard: '["a", "s", "j"]',
    purpose:
      'Easy and Medium, left to right. Letters and digits as printed, others by code: ' +
      '"Space", "ArrowLeft", "Semicolon", "ShiftLeft".',
  },
  {
    name: 'keys.five',
    values: '5 keys',
    standard: '["a", "s", "d", "j", "k"]',
    purpose: 'Hard and Expert, left to right.',
  },
  { name: 'keys.star', values: 'key', standard: '"Space"', purpose: 'Star power. Cannot also be a lane.' },
];

/**
 * @param {string} group
 * @param {Field} field
 * @param {string} purpose
 */
function fieldRow(group, field, purpose) {
  return { name: `${group}.${field.path}`, values: valuesOf(field), standard: toJson(field.standard), purpose };
}

/** @param {Kind} field */
function valuesOf(field) {
  switch (field.type) {
    case 'color':
      return field.allowsSong ? 'colour or "song"' : 'colour';
    case 'colors':
      return `${field.count} colours`;
    case 'number':
      return `${field.min} to ${field.max}`;
    case 'switch':
      return 'true or false';
    case 'choice':
      return Object.keys(field.choices)
        .map((name) => `"${name}"`)
        .join(', ');
  }
}

/** The format as a Markdown document. */
export function writeSpec() {
  const example = READY_MADE[2];
  return `# Chartbuster config format, version ${FORMAT}

${RULES.map((rule) => `- ${rule}`).join('\n')}

| Name | Value | Default | What it does |
|---|---|---|---|
${ROWS.map((row) => `| ${row.name} | ${row.values} | \`${row.standard}\` | ${row.purpose} |`).join('\n')}

## Example

\`\`\`json
${writeConfig(example.look, { name: example.name, by: 'Chartbuster' })}\`\`\`
`;
}

const COLOR = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' };

/** The format as a JSON Schema. */
export function writeSchema() {
  /**
   * @type {Record<
   *   string,
   *   { type: string; properties: Record<string, object> }
   * >}
   */
  const groups = {};
  for (const field of LOOK_FIELDS) {
    const [group, name] = field.path.split('.');
    groups[group] ||= { type: 'object', properties: {} };
    groups[group].properties[name] = fieldSchema(field);
  }
  const text = { type: 'string', maxLength: 60 };
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'Chartbuster config',
    type: 'object',
    required: ['chartbuster'],
    properties: {
      chartbuster: { const: FORMAT },
      name: text,
      by: text,
      look: { type: 'object', properties: groups },
      play: {
        type: 'object',
        properties: Object.fromEntries(PLAY_FIELDS.map((field) => [field.path, fieldSchema(field)])),
      },
      keys: {
        type: 'object',
        required: ['three', 'five', 'star'],
        properties: { three: lanesSchema(3), five: lanesSchema(5), star: { type: 'string' } },
      },
    },
  };
  return JSON.stringify(schema, null, 2) + '\n';
}

/** @param {Field} field */
function fieldSchema(field) {
  return { description: `${field.label}. ${field.why}`, default: field.standard, ...kindSchema(field) };
}

/** @param {Kind} field */
function kindSchema(field) {
  switch (field.type) {
    case 'color':
      return field.allowsSong ? { anyOf: [{ const: 'song' }, COLOR] } : COLOR;
    case 'colors':
      return { type: 'array', items: COLOR, minItems: field.count, maxItems: field.count };
    case 'number':
      return { type: 'number', minimum: field.min, maximum: field.max };
    case 'switch':
      return { type: 'boolean' };
    case 'choice':
      return { enum: Object.keys(field.choices) };
  }
}

/** @param {number} count */
function lanesSchema(count) {
  return { type: 'array', items: { type: 'string' }, minItems: count, maxItems: count, uniqueItems: true };
}
