// A small web server for the game's own files. Browsers do not load modules from a page that is opened from disk.
//   pnpm start
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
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

/** The file a request asks for, or null if it is not one of the game's. */
function fileFor(url) {
  let name;
  try {
    name = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  const file = path.join(ROOT, name === '/' ? 'index.html' : name);
  const inside = file.startsWith(ROOT + path.sep) && !file.includes('\0');
  return inside && Object.hasOwn(TYPES, path.extname(file)) ? file : null;
}

async function answer(request, response) {
  const file = request.method === 'GET' && fileFor(request.url);
  const content = file && (await fs.readFile(file).catch(() => null));
  if (!content) return response.writeHead(404).end('Not found');
  // no-cache: a reload always shows the files as they are now
  response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' }).end(content);
}

/** Starts the server, for this computer only. Port 0 takes any free one. */
function serve(port = PORT) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(answer);
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://localhost:${server.address().port}/` }));
  });
}

async function main() {
  try {
    const { url } = await serve();
    console.log(`Chartbuster is ready: ${url}\nPress Ctrl+C to stop.`);
  } catch (e) {
    if (e.code !== 'EADDRINUSE') throw e;
    console.error(`Port ${PORT} is in use. The game may already be running: http://localhost:${PORT}/`);
    process.exitCode = 1;
  }
}

module.exports = { serve };
if (require.main === module) main();
