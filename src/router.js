/**
 * Request routing for the SVG Placeholder Generator.
 */

import { parseDimensionsPath, parseFlexibleDimensionPath } from './core/validation.js';
import { handleImageRequest } from './api/image.js';
import { renderDocsPage } from './docs/page.js';
import { generateFaviconSvg } from './core/svg-generator.js';
import {
  htmlResponse,
  svgResponse,
  jsonResponse,
  textResponse,
  methodNotAllowed,
  notFound,
  badRequest,
  optionsResponse,
} from './utils/response.js';
import { cacheControlForDocs, cacheControlForHealth } from './utils/cache.js';
import { parseQueryParams, safeRedirectTarget, normalizePathname } from './utils/url.js';

const ROBOTS_TXT = `User-agent: *
Allow: /
Allow: /docs
Disallow: /img
Disallow: /svg
Disallow: /api/
Disallow: /*x*
Disallow: /health

# Generated SVG images are utility responses, not indexable documentation.
`;

function isHeadOrGet(method) {
  return method === 'GET' || method === 'HEAD';
}

function withHead(request, response) {
  if (request.method !== 'HEAD') return response;
  return new Response(null, { status: response.status, headers: response.headers });
}

function redirect(location, status = 302) {
  return new Response(null, {
    status,
    headers: {
      Location: location,
      'Cache-Control': status === 301 ? 'public, max-age=3600' : 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isImageRoute(pathname) {
  if (pathname === '/img' || pathname === '/svg' || pathname === '/api/v1/generate') return true;
  return !!parseDimensionsPath(pathname) || !!parseFlexibleDimensionPath(pathname);
}

function parseAndValidateQuery(url) {
  return parseQueryParams(url);
}

export async function handleRequest(request) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const originalPath = url.pathname;
  const pathname = normalizePathname(originalPath);

  // Normalize trailing slash / duplicate slashes via safe same-origin redirect.
  if (pathname !== originalPath && (originalPath.endsWith('/') || originalPath.includes('//'))) {
    // Only redirect safe, known-shaped paths to avoid open-redirect surprises.
    if (pathname === '/' || pathname === '/docs' || pathname === '/health' || pathname === '/robots.txt' || pathname === '/favicon.ico' || isImageRoute(pathname) || pathname === '/api/v1/health') {
      const target = safeRedirectTarget(url, pathname, { preserveSearch: true });
      if (target) return redirect(target.toString(), 301);
    }
  }

  // CORS preflight for API usage.
  if (method === 'OPTIONS') {
    if (isImageRoute(pathname)) return optionsResponse(['GET', 'HEAD', 'OPTIONS']);
    return methodNotAllowed(['GET', 'HEAD']);
  }

  // Docs / home
  if (pathname === '/' || pathname === '/docs') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const html = renderDocsPage(url);
    return withHead(request, htmlResponse(html, { cacheControl: cacheControlForDocs() }));
  }

  // Health
  if (pathname === '/health' || pathname === '/api/v1/health') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const body = {
      status: 'ok',
      service: 'svg-placeholder-generator',
      version: 'v1',
      timestamp: new Date().toISOString(),
    };
    return withHead(request, jsonResponse(body, { cacheControl: cacheControlForHealth() }));
  }

  // Robots
  if (pathname === '/robots.txt') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    return withHead(request, textResponse(ROBOTS_TXT, {
      contentType: 'text/plain; charset=utf-8',
      cacheControl: cacheControlForDocs(),
    }));
  }

  // Favicon
  if (pathname === '/favicon.ico') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const svg = generateFaviconSvg();
    return withHead(request, svgResponse(svg, {
      cacheControl: cacheControlForDocs(),
      headers: { 'X-Robots-Tag': 'noindex' },
    }));
  }

  // Parse query params safely (malformed percent-encoding => 400).
  const queryResult = parseAndValidateQuery(url);
  if (!queryResult.ok) {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    return badRequest(queryResult.error);
  }
  const params = queryResult.value;

  // Image endpoints: /img, /svg, /api/v1/generate
  if (pathname === '/img' || pathname === '/svg' || pathname === '/api/v1/generate') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const merged = { ...params };
    if (merged.w === undefined && merged.width === undefined) merged.w = String(300);
    if (merged.h === undefined && merged.height === undefined) merged.h = String(150);
    return handleImageRequest(request, merged, url);
  }

  // Dimension path: /{w}x{h}
  const dim = parseDimensionsPath(pathname) || parseFlexibleDimensionPath(pathname);
  if (dim) {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const merged = { ...params };
    // Path dimensions take precedence over query dimensions.
    merged.w = dim.w;
    merged.h = dim.h;
    return handleImageRequest(request, merged, url);
  }

  // Common alias: /api -> docs (safe same-origin redirect)
  if (pathname === '/api' || pathname === '/api/v1') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const target = safeRedirectTarget(url, '/docs', { preserveSearch: false });
    if (target) return redirect(target.toString(), 302);
  }

  if (!isHeadOrGet(method)) return methodNotAllowed();
  return notFound('Not Found. See /docs for API documentation.');
}
