import assert from 'node:assert/strict';
import test from 'node:test';

import { createOrSelectTag, findTagByName } from '../lib/utils/tags.js';

test('findTagByName matches case and surrounding whitespace insensitively', () => {
  const tags = [{ id: 1, name: 'Start' }];

  assert.deepEqual(findTagByName(tags, '  start  '), tags[0]);
});

test('createOrSelectTag selects an existing local tag before creating', async () => {
  let createCalls = 0;
  const tag = await createOrSelectTag({
    name: 'start',
    tags: [{ id: 2, name: 'Start' }],
    createTag: async () => {
      createCalls += 1;
      return { id: 3, name: 'start' };
    },
    refetchTags: async () => [],
  });

  assert.deepEqual(tag, { id: 2, name: 'Start' });
  assert.equal(createCalls, 0);
});

test('createOrSelectTag refetches and selects an existing tag after duplicate backend errors', async () => {
  const tag = await createOrSelectTag({
    name: 'Start',
    tags: [],
    createTag: async () => {
      throw new Error('name: A tag with this name already exists.');
    },
    refetchTags: async () => [{ id: 5, name: 'start' }],
  });

  assert.deepEqual(tag, { id: 5, name: 'start' });
});

test('createOrSelectTag rethrows real create failures', async () => {
  await assert.rejects(
    createOrSelectTag({
      name: 'Start',
      tags: [],
      createTag: async () => {
        throw new Error('Server error');
      },
      refetchTags: async () => [],
    }),
    /Server error/,
  );
});
