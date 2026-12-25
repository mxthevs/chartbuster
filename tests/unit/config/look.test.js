// The config file format, version 1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOK_FIELDS } from '../../../src/config/fields.js';
import { defaultKeys } from '../../../src/config/keys.js';
import { newLook, repairLook } from '../../../src/config/look.js';
import { readConfig } from '../../../src/config/read-config.js';
import { READY_MADE } from '../../../src/config/ready-made.js';
import { writeSchema, writeSpec } from '../../../src/config/spec.js';
import { writeConfig } from '../../../src/config/write-config.js';

const fails = (source, line, pattern) =>
  assert.throws(
    () => readConfig(source),
    (e) => {
      assert.equal(e.line, line, e.message);
      assert.match(e.message, pattern);
      return true;
    },
  );

test('every ready-made look survives being written and read back', () => {
  for (const preset of READY_MADE) {
    const set = { speed: 1.2, fail: true, buzz: false, keys: defaultKeys() };
    const back = readConfig(writeConfig(preset.look, { name: preset.name, by: 'Someone', set }));
    assert.deepEqual(back.look, repairLook(preset.look), preset.name);
    assert.deepEqual(back.keys, set.keys);
    assert.deepEqual(back.unknown, []);
    assert.equal(back.name, preset.name);
  }
});

test('the spec and the schema mention every field', () => {
  const spec = writeSpec();
  const schema = JSON.parse(writeSchema());
  for (const f of LOOK_FIELDS) {
    const [group, name] = f.path.split('.');
    assert.ok(spec.includes(`look.${f.path}`), `spec: ${f.path}`);
    assert.ok(schema.properties.look.properties[group].properties[name], `schema: ${f.path}`);
  }
});

test('comments and trailing commas are fine, and unknown names are listed', () => {
  const c = readConfig('{\n  // mine\n  "chartbuster": 1,\n  "look": { "zzz": {}, },\n}');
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

test("configs made under the game's earlier names still open", () => {
  let c;
  for (const name of ['threefret', 'powerchord']) {
    c = readConfig(`{"${name}": 1, "name": "Old", "look": {"notes": {"shape": "bar"}}}`);
    assert.deepEqual([c.name, c.look.notes.shape, c.unknown], ['Old', 'bar', []]);
  }
  fails('{\n"threefret": 99\n}', 2, /newer version/);
  assert.ok(writeConfig(c.look).includes('"chartbuster": 1'));
});

test('a damaged look keeps what is sound, and gets the default for the rest', () => {
  const look = newLook({ 'neck.color': '#123456', 'notes.shape': 'bar' });
  const saved = { ...look, notes: { ...look.notes, size: 99 }, lanes: null, power: 'x', more: 1 };
  assert.deepEqual(repairLook(saved), look);
  for (const nothing of [undefined, null, 'x', 3, []]) assert.deepEqual(repairLook(nothing), newLook());
});

test('looks do not share their lists of colours', () => {
  const look = repairLook(READY_MADE[1].look);
  look.lanes.three[0] = '#000000';
  assert.notEqual(READY_MADE[1].look.lanes.three[0], '#000000');
  assert.notEqual(newLook().lanes.three[0], '#000000');
});

test('colours are read in lower case, and "song" only where it makes sense', () => {
  const { look } = readConfig(
    '{"chartbuster": 1, "look": {"neck": {"color": "#ABCDEF"}, "background": {"color": "song"}}}',
  );
  assert.deepEqual([look.neck.color, look.background.color], ['#abcdef', 'song']);
  fails('{"chartbuster": 1, "look": {\n"neck": {"color": "song"}}}', 2, /must be a colour/);
});

test('mistakes in the writing name their line', () => {
  fails('{\n"chartbuster": 1', 2, /never closed/);
  fails('{\n"chartbuster": 1\n"name": "x"}', 2, /comma after "chartbuster"/);
  fails('{"chartbuster": 1,\n"by": "x,\n"name": ""}', 2, /closing quote/);
  fails('{"name": "a",\n\n"name": "b"}', 3, /here twice/);
  fails('{"chartbuster": 1}\n{}', 2, /after the end/);
  fails('{"chartbuster": 1,\n"a": [[[[[[1]]]]]]}', 2, /Too many brackets/);
  fails(' '.repeat(20001), 1, /too long/);
});
