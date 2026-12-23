import test from 'node:test';
import assert from 'node:assert/strict';
import { request, requestText, getHeader } from './helpers.js';

test('image responses include ETag and cache-control', async () => {
  const res = await request('/640x480?text=Cache+Test&bg=abcdef&fg=111111');
  assert.equal(res.status, 200);
  const etag = getHeader(res, 'etag');
  const cc = getHeader(res, 'cache-control') || '';
  assert.ok(etag);
  assert.match(etag, /^"[a-f0-9]{32}"$/);
  assert.match(cc, /max-age=31536000/);
  assert.match(cc, /immutable/);
});

test('conditional request returns 304 when ETag matches', async () => {
  const first = await request('/500x300?text=ETag&bg=112233&fg=ffffff');
  const etag = getHeader(first, 'etag');
  assert.ok(etag);

  const second = await request('/500x300?text=ETag&bg=112233&fg=ffffff', {
    headers: { 'If-None-Match': etag },
  });
  const body = await second.text();
  assert.equal(second.status, 304);
  assert.equal(body, '');
  assert.equal(getHeader(second, 'etag'), etag);
});

test('different params produce different ETags', async () => {
  const a = await request('/300x200?text=A');
  const b = await request('/300x200?text=B');
  assert.notEqual(getHeader(a, 'etag'), getHeader(b, 'etag'));
});

test('equivalent color formats share same cache identity/etag', async () => {
  // #abc and abc should normalize to same output
  const a = await request('/200x200?bg=abc&fg=000');
  const b = await request('/200x200?bg=%23aabbcc&fg=%23000000');
  assert.equal(getHeader(a, 'etag'), getHeader(b, 'etag'));
});

test('nocache disables immutable caching', async () => {
  const res = await request('/300x200?nocache=1');
  const cc = getHeader(res, 'cache-control') || '';
  assert.match(cc, /no-store/);
  assert.doesNotMatch(cc, /immutable/);
});

test('docs have short cache policy', async () => {
  const res = await request('/');
  const cc = getHeader(res, 'cache-control') || '';
  assert.match(cc, /max-age=300/);
});

test('health is not cached', async () => {
  const res = await request('/health');
  const cc = getHeader(res, 'cache-control') || '';
  assert.match(cc, /no-store/);
});
