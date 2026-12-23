import test from 'node:test';
import assert from 'node:assert/strict';
import { request, requestText, getHeader } from './helpers.js';

test('GET / returns HTML docs page', async () => {
  const { res, body } = await requestText('/');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /text\/html/);
  assert.ok(body.includes('SVG Placeholder Generator'));
  assert.ok(body.includes('Playground'));
  assert.ok(body.includes('id="playground-form"'));
});

test('GET /docs returns HTML docs page', async () => {
  const { res, body } = await requestText('/docs');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /text\/html/);
  assert.ok(body.includes('Getting started'));
});

test('docs include SEO meta tags and canonical', async () => {
  const { body } = await requestText('/');
  assert.ok(body.includes('rel="canonical"'));
  assert.ok(body.includes('meta name="description"'));
  assert.ok(body.includes('property="og:image"'));
  assert.ok(body.includes('name="twitter:card"'));
});

test('HEAD / returns 200 with headers and no body', async () => {
  const res = await request('/', { method: 'HEAD' });
  const body = await res.text();
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /text\/html/);
  assert.equal(body, '');
});

test('HEAD /300x200 returns image headers with no body', async () => {
  const res = await request('/300x200', { method: 'HEAD' });
  const body = await res.text();
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /image\/svg\+xml/);
  assert.ok(getHeader(res, 'etag'));
  assert.equal(body, '');
});

test('GET /health returns ok JSON', async () => {
  const { res, body } = await requestText('/health');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /application\/json/);
  const data = JSON.parse(body);
  assert.equal(data.status, 'ok');
  assert.equal(data.service, 'svg-placeholder-generator');
  assert.ok(data.timestamp);
});

test('GET /robots.txt returns robots directives', async () => {
  const { res, body } = await requestText('/robots.txt');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /text\/plain/);
  assert.ok(body.includes('User-agent: *'));
  assert.ok(body.includes('Allow: /'));
  assert.ok(body.includes('Disallow: /img'));
});

test('GET /favicon.ico returns SVG', async () => {
  const { res, body } = await requestText('/favicon.ico');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /image\/svg\+xml/);
  assert.ok(body.includes('<svg'));
});

test('unknown route returns 404', async () => {
  const { res, body } = await requestText('/nope/not-here');
  assert.equal(res.status, 404);
  assert.match(body, /Not Found/);
});

test('POST is not allowed on image endpoint', async () => {
  const res = await request('/300x200', { method: 'POST' });
  assert.equal(res.status, 405);
  assert.match(getHeader(res, 'allow') || '', /GET/);
});

test('PUT is not allowed on docs', async () => {
  const res = await request('/', { method: 'PUT' });
  assert.equal(res.status, 405);
});

test('DELETE is not allowed on health', async () => {
  const res = await request('/health', { method: 'DELETE' });
  assert.equal(res.status, 405);
});

test('OPTIONS returns CORS/preflight headers for image route', async () => {
  const res = await request('/300x200', { method: 'OPTIONS' });
  assert.equal(res.status, 204);
  assert.match(getHeader(res, 'access-control-allow-methods') || '', /GET/);
});

test('security headers are present on docs', async () => {
  const res = await request('/');
  assert.equal(getHeader(res, 'x-content-type-options'), 'nosniff');
  assert.equal(getHeader(res, 'x-frame-options'), 'DENY');
  assert.ok(getHeader(res, 'content-security-policy'));
  assert.ok(getHeader(res, 'referrer-policy'));
});

test('security headers are present on svg responses', async () => {
  const res = await request('/300x200');
  assert.equal(getHeader(res, 'x-content-type-options'), 'nosniff');
  assert.ok(getHeader(res, 'content-security-policy'));
  assert.match(getHeader(res, 'content-security-policy') || '', /default-src 'none'/);
});

test('duplicate slashes on image path redirect to normalized path', async () => {
  const res = await request('//300x200');
  assert.equal(res.status, 301);
  assert.match(getHeader(res, 'location') || '', /\/300x200$/);
});
