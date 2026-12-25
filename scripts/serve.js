// A small web server for the game's own files. Browsers do not load modules from a page that is opened from disk.
//   pnpm start
//   node scripts/serve.js _site    for the website that gather-site.js put there
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
// Always the same: browsers keep songs and scores per address, so on another port they would seem to be gone.
const PORT = 7625;
// Files of any other kind are not part of the game, and are not served.
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/**
 * The file in a folder that a request asks for, or null if it is not one of the
 * game's.
 */
function fileFor(root, url) {
  let name;
  try {
    name = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  const file = path.join(root, name.endsWith('/') ? `${name}index.html` : name);
  const inside = file.startsWith(root + path.sep) && !file.includes('\0');
  return inside && Object.hasOwn(TYPES, path.extname(file)) ? file : null;
}

async function answer(root, request, response) {
  const file = request.method === 'GET' && fileFor(root, request.url);
  const content = file && (await fs.readFile(file).catch(() => null));
  if (!content) return response.writeHead(404).end('Not found');
  // no-cache: a reload always shows the files as they are now
  response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' }).end(content);
}

/** Starts the server, for this computer only. Port 0 takes any free one. */
function serve(port = PORT, root = ROOT) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => answer(root, request, response));
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://localhost:${server.address().port}/` }));
  });
}

async function main() {
  try {
    const { url } = await serve(PORT, path.resolve(process.argv[2] ?? ROOT));
    console.log(`Chartbuster is ready: ${url}\nPress Ctrl+C to stop.`);
  } catch (e) {
    if (e.code !== 'EADDRINUSE') throw e;
    console.error(`Port ${PORT} is in use. The game may already be running: http://localhost:${PORT}/`);
    process.exitCode = 1;
  }
}

export { serve };
if (import.meta.main) main();
