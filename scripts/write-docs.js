// Writes the files that are made from the code: the guide to the language, the config format, and the
// colours for VS Code.
//   pnpm generate
import fs from 'node:fs/promises';
import path from 'node:path';
import { writeSchema, writeSpec } from '../src/config/spec.js';
import { SETLIST } from '../src/songs/setlist.js';
import { Strum } from '../strum-lang/src/strum.js';
import { writeGrammar } from './vscode-grammar.js';

const ROOT = path.join(import.meta.dirname, '..');

/** For people who change the file: GitHub and the website do not show it. */
const madeFrom = (source) => `<!-- Written by "pnpm generate" from ${source}, so change that instead. -->\n\n`;

const SCHEMA_ADDRESS = 'https://mxthevs.dev/chartbuster/config.schema.json';
const EDITORS = `
## In a code editor

${[
  '[The JSON Schema](config.schema.json) lets a code editor complete and check a config as you type.',
  `Its address is \`${SCHEMA_ADDRESS}\`.`,
  'In VS Code, add this to your settings, with the name of your own file:',
].join(' ')}

\`\`\`json
"json.schemas": [
  { "fileMatch": ["my-look.json"], "url": "${SCHEMA_ADDRESS}" }
]
\`\`\`
`;

/** The content of each document, by its path in the repository. */
const DOCUMENTS = {
  'strum-lang/docs/guide.md': madeFrom('strum-lang/src/guide.js') + Strum.guideText(SETLIST[0].src),
  'docs/config-format.md': madeFrom('src/config/spec.js') + writeSpec() + EDITORS,
  'docs/config.schema.json': writeSchema(),
  'strum-lang/vscode/strum.tmLanguage.json': writeGrammar(),
};

export { DOCUMENTS };
if (import.meta.main) {
  for (const [name, content] of Object.entries(DOCUMENTS)) await fs.writeFile(path.join(ROOT, name), content);
}
