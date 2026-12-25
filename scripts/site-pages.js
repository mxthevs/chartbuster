// Turns the documents that are for players and song writers into pages of the website.
import fs from 'node:fs/promises';
import path from 'node:path';
import { Marked } from 'marked';
import { highlight, highlightPiece } from '../src/screens/editor/highlight.js';

const ROOT = path.join(import.meta.dirname, '..');
const REPOSITORY = 'https://github.com/mxthevs/chartbuster/blob/main/';

/** Each document, with its address on the website and its name in the menu. */
const GUIDE = 'strum-lang/docs/guide.md'; // all of its code is Strum
const PAGES = [
  { file: GUIDE, address: 'strum/', name: 'Guide' },
  { file: 'strum-lang/docs/tutorial.md', address: 'strum/tutorial/', name: 'Tutorial' },
  { file: 'strum-lang/docs/specification.md', address: 'strum/specification/', name: 'Specification' },
  { file: 'strum-lang/README.md', address: 'strum/api/', name: 'API' },
  { file: 'docs/config-format.md', address: 'config/', name: 'Config files' },
];
const SCHEMA = { file: 'docs/config.schema.json', address: 'config.schema.json' };

/**
 * Where a link in a document leads on the website. What the website does not
 * have is on GitHub.
 *
 * @param {string} href
 * @param {string} file The document that the link is in.
 * @param {string} home The way from its page to the main folder.
 */
function linkOnSite(href, file, home) {
  if (/^(#|\w+:)/.test(href)) return href;
  const [name, hash] = href.split('#');
  const target = path.posix.join(path.posix.dirname(file), name);
  const here = [...PAGES, SCHEMA].find((page) => page.file === target);
  return (here ? home + here.address : REPOSITORY + target) + (hash ? `#${hash}` : '');
}

/** Gives each heading the same name in links as GitHub does. */
function headingNames() {
  const used = new Map();
  return (text) => {
    const name = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}_ -]/gu, '')
      .replaceAll(' ', '-');
    const before = used.get(name) ?? 0;
    used.set(name, before + 1);
    return before ? `${name}-${before}` : name;
  };
}

/** The document as HTML. */
function toHtml(markdown, file, home) {
  const nameFor = headingNames();
  const marked = new Marked({
    walkTokens(token) {
      if (token.type === 'link') token.href = linkOnSite(token.href, file, home);
    },
    renderer: {
      // false leaves it to marked
      code: ({ text, lang }) => lang === 'strum' && `<pre><code class="strum">${highlight(text)}</code></pre>\n`,
      codespan: ({ text }) => file === GUIDE && `<code class="strum">${highlightPiece(text)}</code>`,
      heading({ tokens, depth }) {
        const id = nameFor(this.parser.parseInline(tokens, this.parser.textRenderer));
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
  });
  return marked.parse(markdown);
}

/** @param {(typeof PAGES)[number]} page */
async function writePage({ file, address }, style) {
  const markdown = await fs.readFile(path.join(ROOT, file), 'utf8');
  const home = '../'.repeat(address.split('/').length - 1);
  const [, title] = /^# (.+)$/m.exec(markdown);
  const menu = PAGES.map((page) => {
    const current = page.address === address ? ' aria-current="page"' : '';
    return `<a href="${home}${page.address}"${current}>${page.name}</a>`;
  });
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${title} - Chartbuster</title>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <link rel="stylesheet" href="${home}fonts/fonts.css" />
    <style>
${style}</style>
  </head>
  <body>
    <nav><a class="game" href="${home}">Chartbuster</a>${menu.join('')}</nav>
    <main>
${toHtml(markdown, file, home)}</main>
  </body>
</html>
`;
}

/**
 * Writes the pages, and the JSON Schema for code editors.
 *
 * @param {string} folder Where the website is.
 */
async function writePages(folder) {
  const styles = [path.join(import.meta.dirname, 'site-pages.css'), path.join(ROOT, 'src', 'ui', 'code.css')];
  const style = (await Promise.all(styles.map((file) => fs.readFile(file, 'utf8')))).join('');
  for (const page of PAGES) {
    await fs.mkdir(path.join(folder, page.address), { recursive: true });
    await fs.writeFile(path.join(folder, page.address, 'index.html'), await writePage(page, style));
  }
  await fs.copyFile(path.join(ROOT, SCHEMA.file), path.join(folder, SCHEMA.address));
}

export { PAGES, writePages };
