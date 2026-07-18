export function normalizeTagName(name) {
  return String(name || '').trim().toLowerCase();
}

export function findTagByName(tags = [], name) {
  const normalized = normalizeTagName(name);
  if (!normalized) return null;
  return tags.find((tag) => normalizeTagName(tag?.name) === normalized) || null;
}

function isDuplicateTagError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('already exists') || message.includes('unique') || message.includes('duplicate');
}

export async function createOrSelectTag({ name, tags = [], createTag, refetchTags }) {
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new Error('Enter a tag name.');
  }

  const existing = findTagByName(tags, trimmedName);
  if (existing) return existing;

  try {
    return await createTag(trimmedName);
  } catch (error) {
    if (!isDuplicateTagError(error)) {
      throw error;
    }

    const nextTags = await refetchTags();
    const nextExisting = findTagByName(nextTags || [], trimmedName);
    if (nextExisting) return nextExisting;
    throw error;
  }
}
