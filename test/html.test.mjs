import assert from 'node:assert/strict';
import test from 'node:test';

import { htmlToPlainText, plainTextToHtml, stripHtml } from '../lib/utils/html.js';

test('stripHtml returns readable preview text without markup', () => {
  assert.equal(stripHtml('<p>Hello <strong>Jotter</strong></p><p>Second line</p>'), 'Hello Jotter Second line');
});

test('htmlToPlainText preserves paragraph breaks for editing', () => {
  assert.equal(htmlToPlainText('<p>First</p><p>Second<br>line</p>'), 'First\n\nSecond\nline');
});

test('plainTextToHtml escapes unsafe text and wraps paragraphs', () => {
  assert.equal(plainTextToHtml('A <tag>\n\nB & C'), '<p>A &lt;tag&gt;</p><p>B &amp; C</p>');
});
