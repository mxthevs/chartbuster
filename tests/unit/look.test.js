// The config file format, version 1, and the key bindings it can carry.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Look, Keys } = require('../game.js');

const fails = (source, line, pattern) =>
  assert.throws(
    () => Look.parse(source),
    (e) => {
      assert.equal(e.line, line, e.message);
      assert.match(e.message, pattern);
      return true;
    },
  );

test('every ready-made look survives being written and read back', () => {
  for (const preset of Look.PRESETS) {
    const set = { speed: 1.2, fail: true, buzz: false, keys: Keys.fresh() };
    const back = Look.parse(Look.write(preset.look, { name: preset.name, by: 'Someone', set }));
    assert.deepEqual(back.look, Look.clean(preset.look), preset.name);
    assert.deepEqual(back.keys, set.keys);
    assert.deepEqual(back.unknown, []);
    assert.equal(back.name, preset.name);
  }
});

test('the spec and the schema mention every field', () => {
  const spec = Look.spec(),
    schema = JSON.parse(Look.schema());
  for (const f of Look.FIELDS) {
    const [group, name] = f.p.split('.');
    assert.ok(spec.includes(`look.${f.p}`), `spec: ${f.p}`);
    assert.ok(schema.properties.look.properties[group].properties[name], `schema: ${f.p}`);
  }
});

test('comments and trailing commas are fine, and unknown names are listed', () => {
  const c = Look.parse('{\n  // mine\n  "chartbuster": 1,\n  "look": { "zzz": {}, },\n}');
  assert.deepEqual(c.unknown, ['look.zzz']);
  assert.equal(c.keys, null);
});

test('mistakes name the line', () => {
  fails('{}', 1, /chartbuster/);
  fails('{\n"chartbuster": 99\n}', 2, /newer version/);
  fails('{\n"chartbuster": 1,\n"look": {\n"notes": {\n"size": 7\n}}}', 5, /from 0.6 to 1.25/);
  fails(
    '{\n"chartbuster": 1,\n"keys": { "three": ["a","a","b"], "five": ["a","s","d","j","k"], "star": "Space" }\n}',
    3,
    /two lanes/,
  );
});

test('a key that is already in use swaps places', () => {
  const keys = Keys.fresh();
  Keys.set(keys, 3, 0, 's');
  assert.deepEqual(keys[3], ['s', 'a', 'j']);
  assert.match(Keys.set(keys, 3, 0, 'Space'), /star power/);
});

test('keys saved by the first version still load', () => {
  assert.deepEqual(Keys.clean(['q', 'w', 'e', 'Space']), {
    3: ['q', 'w', 'e'],
    5: ['a', 's', 'd', 'j', 'k'],
    star: 'Space',
  });
});

test("configs made under the game's earlier names still open", () => {
  let c;
  for (const name of ['threefret', 'powerchord']) {
    c = Look.parse(`{"${name}": 1, "name": "Old", "look": {"notes": {"shape": "bar"}}}`);
    assert.deepEqual([c.name, c.look.notes.shape, c.unknown], ['Old', 'bar', []]);
  }
  fails('{\n"threefret": 99\n}', 2, /newer version/);
  assert.ok(Look.write(c.look).includes('"chartbuster": 1'));
});
