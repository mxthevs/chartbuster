// The list of songs, and what a song says about itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { artistOf, colorOf, compile, Library, titleOf } from '../../../src/songs/library.js';
import { SETLIST } from '../../../src/songs/setlist.js';

const GOOD = 'title "Mine"\ncolor "#0f5c8a"\ninst g = guitar\nriff a on g { 1 2 }\nsection "s" { play a }';
const library = () => new Library({ songs: [], at: 0 });

test('a new song comes last and is chosen', () => {
  const list = library();
  const entry = list.add(GOOD, 2);
  assert.equal(list.songs.length, SETLIST.length + 1);
  assert.equal(list.songs[list.data.at], entry);
  assert.equal(entry.art, 2);
  assert.ok(list.owns(entry) && !list.owns(list.songs[0]));
});

test('removing a song leaves the others', () => {
  const list = library();
  const [first, second] = [list.add(GOOD), list.add(GOOD)];
  assert.notEqual(first.id, second.id);
  list.remove(first);
  assert.deepEqual(list.data.songs, [second]);
});

test('a rolled song compiles', () => {
  assert.ok(compile(library().roll()).song);
});

test('a song is compiled again only after a change', () => {
  const entry = compile({ id: 'a', src: GOOD });
  const { song } = entry;
  assert.equal(compile(entry).song, song);
  entry.src += '\nwhat';
  compile(entry);
  assert.equal(entry.song, null);
  assert.equal(entry.error.line, 6);
  entry.src = GOOD;
  assert.ok(compile(entry).song);
  assert.equal(entry.error, null);
});

test('a song with a mistake still has its name', () => {
  const broken = compile({ id: 'a', src: '  title "Broken"\nwhat' });
  assert.deepEqual([titleOf(broken), artistOf(broken), colorOf(broken)], ['Broken', 'You', '#7a1f5c']);
  assert.equal(titleOf(compile({ id: 'b', src: 'what' })), 'Untitled');
});

test('the colour is always a real one', () => {
  assert.equal(colorOf(compile({ id: 'a', src: GOOD })), '#0f5c8a');
  assert.equal(colorOf(compile({ id: 'a', src: 'color "#0f5c8a;x"\nwhat' })), '#7a1f5c');
});
