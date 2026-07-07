import assert from 'node:assert/strict';
import test from 'node:test';

import { getEditableHtmlContent, normalizeHtmlContent } from '../lib/utils/note-content.js';

test('getEditableHtmlContent keeps backend HTML as the editor value', () => {
  assert.equal(
    getEditableHtmlContent({ content: '<p>Hello <strong>HTML</strong></p>' }),
    '<p>Hello <strong>HTML</strong></p>',
  );
});

test('normalizeHtmlContent sends edited HTML without escaping or paragraph conversion', () => {
  assert.equal(
    normalizeHtmlContent('<h2>Title</h2><p>Body & details</p>'),
    '<h2>Title</h2><p>Body & details</p>',
  );
});

test('normalizeHtmlContent keeps an empty note as an empty HTML paragraph', () => {
  assert.equal(normalizeHtmlContent('   '), '<p></p>');
});
