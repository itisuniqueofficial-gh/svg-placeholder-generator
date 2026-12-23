/**
 * Request routing for the SVG Placeholder Generator.
 */

import { parseDimensionsPath } from './core/validation.js';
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
  optionsResponse,
} from './utils/response.js';
import { cacheControlForDocs, cacheControlForHealth } from './utils/cache.js';

const ROBOTS_TXT = `User-agent: *
Allow: /
Allow: /docs
Disallow: /img
Disallow: /svg
Disallow: /*x*
Disallow: /health

# Generated SVG images are utility responses, not indexable documentation.
`;

/**
 * Normalize pathname: collapse duplicate slashes, remove trailing slash (except root).
 */
function normalizePathname(pathname) {
  let p = pathname.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
}

function isHeadOrGet(method) {
  return method === 'GET' || method === 'HEAD';
}

function withHead(request, response) {
  if (request.method !== 'HEAD') return response;
  return new Response(null, { status: response.status, headers: response.headers });
}

/**
 * Collect query params into a plain object. Later values win for duplicates.
 */
function queryToObject(url) {
  const obj = {};
  for (const [key, value] of url.searchParams.entries()) {
    obj[key] = value;
  }
  return obj;
}

export async function handleRequest(request) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const pathname = normalizePathname(url.pathname);

  // CORS preflight for API usage (safe, limited).
  if (method === 'OPTIONS') {
    // Only allow preflight for known routes.
    if (pathname === '/img' || pathname === '/svg' || parseDimensionsPath(pathname)) {
      return optionsResponse(['GET', 'HEAD', 'OPTIONS']);
    }
    return methodNotAllowed(['GET', 'HEAD']);
  }

  // Docs / home
  if (pathname === '/' || pathname === '/docs') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const html = renderDocsPage(url);
    const response = htmlResponse(html, { cacheControl: cacheControlForDocs() });
    return withHead(request, response);
  }

  // Health
  if (pathname === '/health') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const body = {
      status: 'ok',
      service: 'svg-placeholder-generator',
      timestamp: new Date().toISOString(),
    };
    const response = jsonResponse(body, { cacheControl: cacheControlForHealth() });
    return withHead(request, response);
  }

  // Robots
  if (pathname === '/robots.txt') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const response = textResponse(ROBOTS_TXT, {
      contentType: 'text/plain; charset=utf-8',
      cacheControl: cacheControlForDocs(),
    });
    return withHead(request, response);
  }

  // Favicon
  if (pathname === '/favicon.ico') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const svg = generateFaviconSvg();
    const response = svgResponse(svg, {
      cacheControl: cacheControlForDocs(),
      headers: { 'X-Robots-Tag': 'noindex' },
    });
    return withHead(request, response);
  }

  // Image endpoints: /img and /svg
  if (pathname === '/img' || pathname === '/svg') {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const params = queryToObject(url);
    // Defaults for query API when omitted
    if (params.w === undefined && params.width === undefined) params.w = '300';
    if (params.h === undefined && params.height === undefined) params.h = '150';
    return handleImageRequest(request, params, url);
  }

  // Dimension path: /{w}x{h}
  const dim = parseDimensionsPath(pathname);
  if (dim) {
    if (!isHeadOrGet(method)) return methodNotAllowed();
    const params = queryToObject(url);
    // Path dimensions take precedence over query dimensions.
    params.w = dim.w;
    params.h = dim.h;
    return handleImageRequest(request, params, url);
  }

  // Anything else
  if (!isHeadOrGet(method)) return methodNotAllowed();
  return notFound('Not Found. See /docs for API documentation.');
}
