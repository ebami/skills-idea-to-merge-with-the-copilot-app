const slugPattern = /^mona-[0-9a-zA-Z]{4}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const withoutLeadingSlashes = trimmed.replace(/^\/\//, '');
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${withoutLeadingSlashes}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}

export function loadBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((entry) => {
    if (
      typeof entry !== 'object'
      || entry === null
      || Array.isArray(entry)
      || typeof entry.url !== 'string'
      || typeof entry.slug !== 'string'
      || !slugPattern.test(entry.slug)
    ) {
      return [];
    }

    const url = normalizeUrl(entry.url);
    return url ? [{ url, slug: entry.slug }] : [];
  });
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
