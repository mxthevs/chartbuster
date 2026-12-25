// The colours of the code in the editor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { highlight } from '../../../../src/screens/editor/highlight.js';
import { safeText } from '../../../../src/ui/safe-text.js';

test('each kind of code has its class', () => {
  assert.equal(
    highlight('riff a { 1 ~ } // <b>', 0),
    '<span class="kw">riff</span> <span class="fn">a</span> { <span class="nu">1</span> <span class="dim">~</span> } ' +
      '<span class="cm">// &#60;b&#62;</span>\n',
  );
  assert.equal(highlight('"a<b"', 0), '<span class="st">&#34;a&#60;b&#34;</span>\n');
});

test('the line with a mistake is marked, also when it is empty', () => {
  assert.equal(highlight('a\n\ny', 2), 'a\n<span class="bad"> </span>\ny\n');
});

test('nothing in the code becomes HTML', () => {
  assert.doesNotMatch(highlight('<i a="1"> & </i> "<i>', 0).replace(/<\/?span[^>]*>/g, ''), /[<>]|&(?!#\d+;)/);
  assert.equal(safeText(`<a b="c" d='e'>&`), '&#60;a b=&#34;c&#34; d=&#39;e&#39;&#62;&#38;');
});
