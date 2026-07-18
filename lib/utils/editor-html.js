const allowedTags = new Set(['p', 'br', 'strong', 'em', 'h2', 'blockquote', 'ul', 'ol', 'li', 'a']);
const tagAliases = {
  b: 'strong',
  i: 'em',
};
const voidTags = new Set(['br']);
const safeHrefPattern = /^(https?:|mailto:|tel:|\/|#)/i;

function decodeEntities(value) {
  return String(value || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeTagName(rawName) {
  const name = String(rawName || '').trim().toLowerCase();
  return tagAliases[name] || name;
}

function readHref(rawTag) {
  const match = rawTag.match(/\shref\s*=\s*(["'])(.*?)\1/i) || rawTag.match(/\shref\s*=\s*([^\s>]+)/i);
  if (!match) return '';
  const href = decodeEntities(match[2] || match[1] || '').trim();
  return safeHrefPattern.test(href) ? href : '';
}

function renderOpeningTag(name, rawTag) {
  if (name === 'a') {
    const href = readHref(rawTag);
    return href ? `<a href="${escapeHtml(href)}">` : '<a>';
  }

  return `<${name}>`;
}

export function normalizeEditorHtml(html) {
  const withoutDangerousBlocks = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  let result = '';
  let cursor = 0;
  const tagPattern = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let match;

  while ((match = tagPattern.exec(withoutDangerousBlocks)) !== null) {
    result += escapeHtml(decodeEntities(withoutDangerousBlocks.slice(cursor, match.index)));

    const rawTag = match[0];
    const name = normalizeTagName(match[1]);
    const isClosing = rawTag.startsWith('</');

    if (allowedTags.has(name)) {
      if (voidTags.has(name)) {
        result += '<br>';
      } else if (isClosing) {
        result += `</${name}>`;
      } else {
        result += renderOpeningTag(name, rawTag);
      }
    }

    cursor = tagPattern.lastIndex;
  }

  result += escapeHtml(decodeEntities(withoutDangerousBlocks.slice(cursor)));
  const compacted = result
    .replace(/<(p|h2|blockquote)>\s*<\/\1>/g, '')
    .trim();

  return compacted || '<p></p>';
}
