/**
 * Caching utilities: cache keys, ETag generation, and conditional requests.
 */

import { LIMITS } from '../config/limits.js';

const encoder = new TextEncoder();

/**
 * Build a deterministic cache key URL for an image request.
 * Only the canonical image parameters are included, in a stable order.
 * This ensures equivalent requests share the same cache identity.
 */
export function buildImageCacheKey(requestUrl, options) {
  const url = new URL(requestUrl);
  const canonical = new URL('/_cache/image.svg', url.origin);

  // Stable ordering of parameters (all output-affecting fields).
  canonical.searchParams.set('w', String(options.width));
  canonical.searchParams.set('h', String(options.height));
  canonical.searchParams.set('bg', options.bg);
  canonical.searchParams.set('fg', options.fg);
  canonical.searchParams.set('text', options.text);
  canonical.searchParams.set('font', options.font);
  canonical.searchParams.set('weight', String(options.weight));
  canonical.searchParams.set('fs', String(options.fontSize));
  canonical.searchParams.set('lines', options.lines === null || options.lines === undefined ? '' : String(options.lines));
  canonical.searchParams.set('pattern', options.pattern || '');
  canonical.searchParams.set('radius', String(options.radius || 0));
  canonical.searchParams.set('transparent', options.transparent ? '1' : '0');
  canonical.searchParams.set('align', options.align || 'center');

  return canonical.toString();
}

/**
 * Create a weak ETag from a string body using SHA-256.
 * The quote-wrapped format is required by RFC 7232.
 */
export async function createEtag(body) {
  const data = typeof body === 'string' ? encoder.encode(body) : body;
  const hash = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(hash);
  // Use 16 bytes (32 hex chars) for a compact but strong ETag.
  let hex = '';
  for (let i = 0; i < 16; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return `"${hex}"`;
}

/**
 * Check If-None-Match header against the current ETag.
 * Supports "*" and comma-separated ETag lists (with weak/strong forms).
 */
export function isNotModified(request, etag) {
  const header = request.headers.get('If-None-Match');
  if (!header) return false;
  if (header.trim() === '*') return true;

  // Split on commas, but be tolerant of whitespace.
  const tags = header.split(',').map((t) => t.trim()).filter(Boolean);
  for (const tag of tags) {
    // Compare opaque-tag part. We generate strong ETags but accept weak comparison.
    if (tag === etag) return true;
    if (tag.startsWith('W/') && tag.slice(2) === etag) return true;
  }
  return false;
}

export function cacheControlForImage(options) {
  if (options.nocache) {
    return 'no-store, no-cache, must-revalidate, max-age=0';
  }
  return `public, max-age=${LIMITS.CACHE_MAX_AGE}, s-maxage=${LIMITS.CACHE_MAX_AGE}, immutable`;
}

export function cacheControlForDocs() {
  return `public, max-age=${LIMITS.DOCS_MAX_AGE}, s-maxage=${LIMITS.DOCS_MAX_AGE}, stale-while-revalidate=86400`;
}

export function cacheControlForHealth() {
  return 'no-store, no-cache, must-revalidate, max-age=0';
}
