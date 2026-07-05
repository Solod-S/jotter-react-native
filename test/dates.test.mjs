import assert from 'node:assert/strict';
import test from 'node:test';

import { formatUpdatedDate } from '../lib/utils/dates.js';

test('formatUpdatedDate formats ISO dates calmly', () => {
  assert.match(formatUpdatedDate('2026-07-05T10:30:00Z'), /2026|Jul|лип|июл|07/);
});

test('formatUpdatedDate handles missing values', () => {
  assert.equal(formatUpdatedDate(null), '');
});
