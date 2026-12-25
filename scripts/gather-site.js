// Gathers the files of the website in a new folder.
//   node scripts/gather-site.js _site <version>
// Browsers keep scripts and styles for hours. So each version has them in a folder of its own, and a page can never
// load some from one version and some from another. The rest keeps its address.
import fs from 'node:fs/promises';
import path from 'node:path';
import { writePages } from './site-pages.js';

const ROOT = path.join(import.meta.dirname, '..');
const OF_ONE_VERSION = ['src', path.join('strum-lang', 'src')];
const SAME_ADDRESS = ['fonts', 'licenses', 'LICENSE', 'SONGS.md'];

/**
 * @param {string} folder
 * @param {string} version Such as a commit: letters and digits.
 */
async function gatherSite(folder, version) {
  if (!/^\w+$/.test(version ?? '')) throw new Error('The version must be letters and digits, such as a commit');
  await fs.mkdir(folder); // stops if it exists, so that nothing old is left in it
  const copy = (name, to = name) => fs.cp(path.join(ROOT, name), path.join(folder, to), { recursive: true });
  for (const name of SAME_ADDRESS) await copy(name);
  for (const name of OF_ONE_VERSION) await copy(name, path.join(version, name));
  const page = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
  await fs.writeFile(path.join(folder, 'index.html'), page.replaceAll('="src/', `="${version}/src/`));
  await writePages(folder);
}

export { gatherSite };
if (import.meta.main) await gatherSite(process.argv[2], process.argv[3]);
