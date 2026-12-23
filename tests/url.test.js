import test from 'node:test';
import assert from 'node:assert/strict';
import { request, requestText, getHeader } from './helpers.js';

test('normalizes trailing slash with 301 redirect (same-origin)', async () => {
  const res = await request('/docs/');
  assert.equal(res.status, 301);
  const location = getHeader(res, 'location');
  assert.ok(location);
  assert.match(location, /^https:\/\/example\.com\/docs$/);
});

test('normalizes duplicate slashes with 301 redirect', async () => {
  const res = await request('//img?w=100&h=100');
  assert.equal(res.status, 301);
  const location = getHeader(res, 'location');
  assert.match(location, /^https:\/\/example\.com\/img\?w=100&h=100$/);
});

test('malformed percent-encoding returns 400', async () => {
  const res = await request('/300x200?text=%E0%A4%A');
  assert.equal(res.status, 400);
  const body = await res.text();
  assert.match(body, /Malformed percent-encoding/);
});

test('unicode text is decoded and rendered correctly', async () => {
  const { res, body } = await requestText('/400x200?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87');
  assert.equal(res.status, 200);
  assert.ok(body.includes('नमस्ते'));
});

test('plus and spaces are handled (URLSearchParams semantics)', async () => {
  const { body } = await requestText('/300x100?text=Hello+World');
  assert.ok(body.includes('Hello World'));
});

test('special characters are safely escaped in SVG', async () => {
  const { body } = await requestText('/300x100?text=A%26B%3C%3E%22%27');
  assert.ok(body.includes('A&amp;B&lt;&gt;&quot;&apos;'));
});

test('no redirect loop for root', async () => {
  const res = await request('/', { redirect: 'manual' });
  assert.equal(res.status, 200);
});

test('unknown path does not redirect to external', async () => {
  const res = await request('/%2F%2Fevil.com');
  // Should be 404, not redirect
  assert.notEqual(res.status, 301);
  assert.notEqual(res.status, 302);
});

test('/api redirects to /docs safely', async () => {
  const res = await request('/api');
  assert.equal(res.status, 302);
  assert.match(getHeader(res, 'location') || '', /^https:\/\/example\.com\/docs$/);
});
