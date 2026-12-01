/**
 * Small helpers for remembering things in the visitor's browser
 * (localStorage). They never throw: in private mode or with storage turned
 * off, values just aren't remembered.
 */

export function load(key, fallback) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return fallback;
  }
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    // Saved as plain text by an older version of the site.
    return raw;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or disabled: nothing to do.
  }
}
