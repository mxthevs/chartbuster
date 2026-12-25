// The documents that a script makes from the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DOCUMENTS } from '../../../scripts/write-docs.js';

const ROOT = path.join(import.meta.dirname, '..', '..', '..');

test('the documents made from the code are up to date', () => {
  for (const [name, content] of Object.entries(DOCUMENTS)) {
    assert.ok(fs.readFileSync(path.join(ROOT, name), 'utf8') === content, `Run "pnpm generate", and commit ${name}`);
  }
});
