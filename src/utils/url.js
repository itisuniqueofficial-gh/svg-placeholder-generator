/**
 * URL parsing/normalization helpers.
 * Uses native URL/URLSearchParams APIs; never manually concatenates untrusted query strings.
 */

const MAX_PARAM_LENGTH = 512;
const MAX_QUERY_LENGTH = 4096;

/**
 * Validate that a raw query string does not contain malformed percent-encoding.
 */
export function hasMalformedPercentEncoding(value) {
  if (typeof value !== 'string') return false;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '%') {
      const a = value[i + 1];
      const b = value[i + 2];
      if (!a || !b || !/[0-9a-fA-F]/.test(a) || !/[0-9a-fA-F]/.test(b)) return true;
      i += 2;
    }
  }
  return false;
}

/**
 * Safely decode a URI component. Returns null on malformed percent-encoding.
 */
export function safeDecodeURIComponent(value) {
  if (typeof value !== 'string') return null;
  if (hasMalformedPercentEncoding(value)) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/**
 * Encode a query parameter value (single encoding pass).
 */
export function encodeParam(value) {
  return encodeURIComponent(String(value));
}

/**
 * Parse query params into a plain object using URLSearchParams semantics.
 * - Rejects malformed percent-encoding.
 * - Keeps the last value for duplicate keys (deterministic/predictable).
 * - Enforces length limits.
 */
export function parseQueryParams(url) {
  const out = Object.create(null);
  const raw = url.search.startsWith('?') ? url.search.slice(1) : url.search;
  if (!raw) return { ok: true, value: out };

  if (hasMalformedPercentEncoding(raw)) {
    return { ok: false, error: 'Malformed percent-encoding in query string.' };
  }
  if (raw.length > MAX_QUERY_LENGTH) {
    return { ok: false, error: 'Query string is too long.' };
  }

  const params = new URLSearchParams(raw);
  for (const [key, value] of params.entries()) {
    if (key.length > 64) {
      return { ok: false, error: 'Query parameter name is too long.' };
    }
    if (value.length > MAX_PARAM_LENGTH) {
      return { ok: false, error: `Query parameter "${key}" is too long.` };
    }
    out[key] = value; // last value wins
  }
  return { ok: true, value: out };
}

/**
 * Build a canonical image URL from validated options.
 * Encodes parameters exactly once via URLSearchParams.
 */
export function buildCanonicalImageUrl(origin, options) {
  const url = new URL(`/${options.width}x${options.height}`, origin);
  const params = url.searchParams;
  if (options.text !== `${options.width} × ${options.height}`) params.set('text', options.text);
  if (options.bg !== '#CCCCCC') params.set('bg', options.bg.replace('#', ''));
  if (options._explicitFg) params.set('fg', options.fg.replace('#', ''));
  if (options.font !== 'system') params.set('font', options.font);
  if (options.weight !== 600) params.set('weight', String(options.weight));
  if (options._explicitFontSize) params.set('fs', String(options.fontSize));
  if (options.lines !== null && options.lines !== undefined) params.set('lines', String(options.lines));
  if (options.pattern) params.set('pattern', options.pattern);
  if (options.radius) params.set('radius', String(options.radius));
  if (options.transparent) params.set('transparent', '1');
  if (options.align && options.align !== 'center') params.set('align', options.align);
  if (options.format && options.format !== 'svg') params.set('format', options.format);
  return url.toString();
}

/**
 * Determine a safe same-origin redirect target.
 * Returns a URL object or null. Never allows external/protocol-relative targets.
 */
export function safeRedirectTarget(requestUrl, targetPath, { preserveSearch = true } = {}) {
  if (typeof targetPath !== 'string' || !targetPath.startsWith('/') || targetPath.startsWith('//')) {
    return null;
  }
  const target = new URL(targetPath, requestUrl.origin);
  if (target.origin !== requestUrl.origin) return null;
  if (preserveSearch && requestUrl.search) {
    const existing = new URLSearchParams(requestUrl.search);
    for (const [k, v] of existing.entries()) {
      if (!target.searchParams.has(k)) target.searchParams.set(k, v);
    }
  }
  return target;
}

export function normalizePathname(pathname) {
  let p = pathname.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
}
