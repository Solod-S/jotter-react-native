export function getEditableHtmlContent(note) {
  return note?.content || '';
}

export function normalizeHtmlContent(content) {
  const value = String(content || '');
  return value.trim() ? value : '<p></p>';
}
