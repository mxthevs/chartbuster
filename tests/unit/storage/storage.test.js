// What the browser remembers. The names in localStorage and the shape of the data must never change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultKeys } from '../../../src/config/keys.js';
import { newLook } from '../../../src/config/look.js';
import { Store } from '../../../src/storage/saved-data.js';
import { bestScore, forgetScores, setBestScore } from '../../../src/storage/scores.js';

const storage = (saved = {}) => {
  const kept = new Map(Object.entries(saved));
  return { kept, getItem: (name) => kept.get(name) ?? null, setItem: (name, value) => kept.set(name, value) };
};
const load = (saved) => new Store(() => storage(saved)).data;

test('a first visit starts with the standard settings', () => {
  const data = load({});
  assert.deepEqual([data.songs, data.looks, data.best, data.level, data.at], [[], [], {}, 1, 0]);
  assert.deepEqual([data.set.speed, data.set.rate, data.set.bot], [1, 100, false]);
  assert.deepEqual(data.set.keys, defaultKeys());
  assert.deepEqual(data.look, newLook());
});

test('older names are read, and the newest one wins', () => {
  assert.equal(load({ threefret: '{"level":3}' }).level, 3);
  assert.equal(load({ threefret: '{"level":3}', 'power-chord': '{"level":2}' }).level, 2);
  assert.equal(load({ threefret: '{"level":3}', chartbuster: '{"level":0}' }).level, 0);
});

test('saving uses the new name and leaves old data where it is', () => {
  const place = storage({ threefret: '{"level":3}' });
  new Store(() => place).save();
  assert.equal(place.kept.get('threefret'), '{"level":3}');
  assert.equal(JSON.parse(place.kept.get('chartbuster')).level, 3);
});

test('damaged data does not stop the game', () => {
  for (const saved of ['{bad', 'null', '7', '"text"', '{"set":null,"look":5,"looks":"x"}']) {
    const data = load({ chartbuster: saved });
    assert.equal(data.set.speed, 1, saved);
    assert.deepEqual(data.look, newLook(), saved);
    assert.deepEqual(data.looks, [], saved);
  }
  const looks = [{ name: 3 }, null, { name: 'Mine', look: 4 }];
  assert.deepEqual(load({ chartbuster: JSON.stringify({ looks }) }).looks, [{ name: 'Mine', look: newLook() }]);
});

test('names from a newer version are kept', () => {
  const place = storage({ chartbuster: '{"later":1,"set":{"new":2}}' });
  new Store(() => place).save();
  const saved = JSON.parse(place.kept.get('chartbuster'));
  assert.deepEqual([saved.later, saved.set.new], [1, 2]);
});

test('only the source of a song is saved', () => {
  const place = storage();
  const store = new Store(() => place);
  store.data.songs.push({ id: 'a', src: 'x', art: 1, song: {} });
  store.save();
  assert.deepEqual(JSON.parse(place.kept.get('chartbuster')).songs, [{ id: 'a', src: 'x' }]);
});

test('a browser that refuses to save is noticed', () => {
  const refuse = () => {
    throw new Error('refused');
  };
  const store = new Store(refuse);
  assert.equal(store.works, true);
  store.save();
  assert.equal(store.works, false);
});

test('scores for three and five lanes are apart', () => {
  const data = load({ chartbuster: '{"best":{"a":{"2":{"score":5,"stars":1}}}}' });
  const hard = { level: 2, lanes: 5 };
  assert.equal(bestScore(data, 'a', hard), undefined);
  assert.equal(bestScore(data, 'a', { level: 2, lanes: 3 }).score, 5);
  setBestScore(data, 'a', hard, { score: 9, stars: 2, hits: 4 });
  assert.deepEqual(data.best.a['2x5'], { score: 9, stars: 2 });
  forgetScores(data, 'a');
  assert.deepEqual(data.best, {});
  assert.equal(bestScore(data, 'a', hard), undefined);
});
