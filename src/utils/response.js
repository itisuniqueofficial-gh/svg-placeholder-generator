/**
 * HTTP response helpers with consistent security headers.
 */

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Cross-Origin-Resource-Policy': 'cross-origin',
};

export const DOCS_CSP = [
  "default-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "font-src 'self' data:",
  "object-src 'none'",
].join('; ');

export const SVG_CSP = "default-src 'none'; frame-ancestors 'none'";

export function withSecurityHeaders(headers = {}, { csp } = {}) {
  const result = { ...SECURITY_HEADERS, ...headers };
  if (csp) result['Content-Security-Policy'] = csp;
  return result;
}

export function textResponse(body, {
  status = 200,
  headers = {},
  cacheControl,
  contentType = 'text/plain; charset=utf-8',
  csp,
} = {}) {
  const finalHeaders = withSecurityHeaders({
    'Content-Type': contentType,
    ...headers,
  }, { csp });
  if (cacheControl) finalHeaders['Cache-Control'] = cacheControl;
  return new Response(body, { status, headers: finalHeaders });
}

export function htmlResponse(body, {
  status = 200,
  headers = {},
  cacheControl,
} = {}) {
  return textResponse(body, {
    status,
    headers,
    cacheControl,
    contentType: 'text/html; charset=utf-8',
    csp: DOCS_CSP,
  });
}

export function svgResponse(body, {
  status = 200,
  headers = {},
  cacheControl,
  etag,
} = {}) {
  const finalHeaders = withSecurityHeaders({
    'Content-Type': 'image/svg+xml; charset=utf-8',
    ...headers,
  }, { csp: SVG_CSP });
  if (cacheControl) finalHeaders['Cache-Control'] = cacheControl;
  if (etag) finalHeaders['ETag'] = etag;
  // Help caches vary only on encoding; content is deterministic per canonical URL.
  finalHeaders['Vary'] = 'Accept-Encoding';
  return new Response(body, { status, headers: finalHeaders });
}

export function jsonResponse(data, {
  status = 200,
  headers = {},
  cacheControl,
} = {}) {
  const body = JSON.stringify(data, null, 2);
  return textResponse(body, {
    status,
    headers,
    cacheControl,
    contentType: 'application/json; charset=utf-8',
  });
}

export function emptyResponse({
  status = 204,
  headers = {},
} = {}) {
  return new Response(null, { status, headers: withSecurityHeaders(headers) });
}

export function notModifiedResponse({ etag, cacheControl, headers = {} }) {
  const finalHeaders = withSecurityHeaders({
    ...headers,
  });
  if (etag) finalHeaders['ETag'] = etag;
  if (cacheControl) finalHeaders['Cache-Control'] = cacheControl;
  finalHeaders['Vary'] = 'Accept-Encoding';
  return new Response(null, { status: 304, headers: finalHeaders });
}

export function methodNotAllowed(allowed = ['GET', 'HEAD']) {
  return textResponse('Method Not Allowed', {
    status: 405,
    headers: { Allow: allowed.join(', ') },
    cacheControl: 'no-store',
  });
}

export function notFound(message = 'Not Found') {
  return textResponse(message, {
    status: 404,
    cacheControl: 'no-store',
  });
}

export function badRequest(message = 'Bad Request') {
  return textResponse(message, {
    status: 400,
    cacheControl: 'no-store',
  });
}

export function optionsResponse(allowed = ['GET', 'HEAD', 'OPTIONS']) {
  return emptyResponse({
    status: 204,
    headers: {
      Allow: allowed.join(', '),
      'Access-Control-Allow-Methods': allowed.join(', '),
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Max-Age': '86400',
    },
  });
}
