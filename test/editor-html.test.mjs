import assert from 'node:assert/strict';
import test from 'node:test';

import { normalizeEditorHtml } from '../lib/utils/editor-html.js';

test('normalizeEditorHtml keeps allowed rich text tags', () => {
  assert.equal(
    normalizeEditorHtml('<h2>Title</h2><p>Hello <strong>world</strong> and <em>mobile</em></p>'),
    '<h2>Title</h2><p>Hello <strong>world</strong> and <em>mobile</em></p>',
  );
});

test('normalizeEditorHtml maps browser bold and italic tags to stored HTML tags', () => {
  assert.equal(
    normalizeEditorHtml('<p>Hello <b>bold</b> and <i>italic</i></p>'),
    '<p>Hello <strong>bold</strong> and <em>italic</em></p>',
  );
});

test('normalizeEditorHtml removes scripts and dangerous attributes', () => {
  assert.equal(
    normalizeEditorHtml('<p onclick="x()">Safe<script>alert(1)</script><a href="javascript:bad()" onmouseover="x()">link</a></p>'),
    '<p>Safe<a>link</a></p>',
  );
});

test('normalizeEditorHtml preserves safe links and escapes unsafe text', () => {
  assert.equal(
    normalizeEditorHtml('<p>Fish & chips <a href="https://example.com?a=1&b=2">site</a><img src=x></p>'),
    '<p>Fish &amp; chips <a href="https://example.com?a=1&amp;b=2">site</a></p>',
  );
});

test('normalizeEditorHtml returns an empty paragraph for blank content', () => {
  assert.equal(normalizeEditorHtml('   <script>bad()</script>   '), '<p></p>');
});
