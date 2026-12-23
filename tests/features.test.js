import test from 'node:test';
import assert from 'node:assert/strict';
import { request, requestText, getHeader } from './helpers.js';

test('GET /api/v1/generate works', async () => {
  const { res, body } = await requestText('/api/v1/generate?w=320&h=100&text=API+v1');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /image\/svg\+xml/);
  assert.ok(body.includes('API v1'));
  assert.ok(body.includes('width="320"'));
});

test('GET /api/v1/health returns ok', async () => {
  const { res, body } = await requestText('/api/v1/health');
  assert.equal(res.status, 200);
  const data = JSON.parse(body);
  assert.equal(data.status, 'ok');
  assert.equal(data.version, 'v1');
});

test('square shorthand /500 works', async () => {
  const { res, body } = await requestText('/500');
  assert.equal(res.status, 200);
  assert.ok(body.includes('width="500"'));
  assert.ok(body.includes('height="500"'));
});

test('transparent background omits fill color', async () => {
  const { body } = await requestText('/200x100?transparent=1');
  assert.ok(body.includes('fill="none"'));
});

test('radius adds rounded corners clip path', async () => {
  const { body } = await requestText('/200x100?radius=20');
  assert.ok(body.includes('clipPath'));
  assert.ok(body.includes('rx="20"'));
});

test('align=left changes text anchor', async () => {
  const { body } = await requestText('/300x100?text=Left&align=left');
  assert.ok(body.includes('text-anchor="start"'));
});

test('align=right changes text anchor', async () => {
  const { body } = await requestText('/300x100?text=Right&align=right');
  assert.ok(body.includes('text-anchor="end"'));
});

test('invalid radius returns 400', async () => {
  const { res } = await requestText('/200x100?radius=99999');
  assert.equal(res.status, 400);
});

test('invalid align returns 400', async () => {
  const { res } = await requestText('/200x100?align=justify');
  assert.equal(res.status, 400);
});

test('invalid transparent returns 400', async () => {
  const { res } = await requestText('/200x100?transparent=maybe');
  assert.equal(res.status, 400);
});

test('image responses include X-Robots-Tag noindex', async () => {
  const res = await request('/300x200');
  assert.match(getHeader(res, 'x-robots-tag') || '', /noindex/);
});

test('CORS allow origin on image responses', async () => {
  const res = await request('/300x200');
  assert.equal(getHeader(res, 'access-control-allow-origin'), '*');
});
