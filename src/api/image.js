/**
 * Image generation endpoint handler.
 */

import { generateSvg } from '../core/svg-generator.js';
import { parseImageOptions } from '../core/validation.js';
import {
  buildImageCacheKey,
  createEtag,
  isNotModified,
  cacheControlForImage,
} from '../utils/cache.js';
import {
  svgResponse,
  badRequest,
  notModifiedResponse,
} from '../utils/response.js';

/**
 * Handle an SVG image request.
 *
 * @param {Request} request
 * @param {object} rawParams - raw parameter values (strings)
 * @param {URL} url
 * @returns {Promise<Response>}
 */
export async function handleImageRequest(request, rawParams, url) {
  const parsed = parseImageOptions(rawParams);
  if (!parsed.ok) {
    return badRequest(parsed.error);
  }

  const options = parsed.value;
  const cacheControl = cacheControlForImage(options);

  // Build canonical cache key and try the edge cache for deterministic requests.
  const cacheKey = buildImageCacheKey(url.toString(), options);
  const canUseCache = !options.nocache && typeof caches !== 'undefined' && caches.default;

  if (canUseCache) {
    const cache = caches.default;
    const cacheRequest = new Request(cacheKey, { method: 'GET' });
    const cached = await cache.match(cacheRequest);
    if (cached) {
      // For HEAD, return headers only.
      if (request.method === 'HEAD') {
        return new Response(null, {
          status: 200,
          headers: cached.headers,
        });
      }
      // Honor conditional request against cached ETag.
      const cachedEtag = cached.headers.get('ETag');
      if (cachedEtag && isNotModified(request, cachedEtag)) {
        return notModifiedResponse({ etag: cachedEtag, cacheControl });
      }
      return cached;
    }
  }

  const svg = generateSvg(options);
  const etag = await createEtag(svg);

  // Conditional request check (even if not in edge cache).
  if (isNotModified(request, etag)) {
    return notModifiedResponse({ etag, cacheControl });
  }

  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'Access-Control-Allow-Origin': '*',
  };

  const response = svgResponse(svg, { cacheControl, etag, headers });

  if (canUseCache) {
    const cache = caches.default;
    const cacheRequest = new Request(cacheKey, { method: 'GET' });
    // Store a GET response in cache; HEAD will be derived.
    const responseToCache = new Response(svg, {
      status: 200,
      headers: response.headers,
    });
    // Use waitUntil-like behavior is handled by caller if needed; here we just await.
    try {
      await cache.put(cacheRequest, responseToCache);
    } catch {
      // Cache failures should not break the response.
    }
  }

  if (request.method === 'HEAD') {
    return new Response(null, { status: 200, headers: response.headers });
  }

  return response;
}
