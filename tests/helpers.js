import worker from '../src/index.js';

/**
 * Call the worker fetch handler with a simple URL.
 */
export async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `https://example.com${path}`;
  const req = new Request(url, options);
  return worker.fetch(req, {}, {});
}

export async function requestText(path, options = {}) {
  const res = await request(path, options);
  const body = await res.text();
  return { res, body };
}

export function getHeader(res, name) {
  return res.headers.get(name);
}
