// The local server hands out the game, and nothing else on this computer.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { serve } = require('../../scripts/serve.js');

let server, url;
before(async () => ({ server, url } = await serve(0)));
after(() => server.close());

/** Sends the path exactly as it is written. fetch() would tidy it first. */
const get = (path, method = 'GET') =>
  new Promise((resolve, reject) => {
    const request = http.request(url, { path, method, agent: false }, (response) => {
      response.resume();
      resolve([response.statusCode, response.headers['content-type']]);
    });
    request.on('error', reject).end();
  });

test('the game is served, with the types that browsers insist on', async () => {
  assert.deepEqual(await get('/'), [200, 'text/html; charset=utf-8']);
  assert.deepEqual(await get('/app.js?again'), [200, 'text/javascript; charset=utf-8']);
  assert.deepEqual(await get('/fonts/barlow/barlow-latin-500.woff2'), [200, 'font/woff2']);
});

test('nothing else is served', async () => {
  const outside = ['/../x.js', '/..%2f..%2fx.js', '/%2e%2e/%2e%2e/etc/passwd', '//etc/passwd', '/%00.js', '/%E0%A4%A'];
  for (const path of [...outside, '/.git/config', '/package.json', '/README.md', '/missing.js', '/fonts', '/fonts/']) {
    assert.equal((await get(path))[0], 404, path);
  }
  assert.equal((await get('/', 'POST'))[0], 404);
});

test('it can only be reached from this computer', () => assert.equal(server.address().address, '127.0.0.1'));
