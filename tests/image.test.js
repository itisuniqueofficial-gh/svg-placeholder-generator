import test from 'node:test';
import assert from 'node:assert/strict';
import { request, requestText, getHeader } from './helpers.js';

test('GET /300x200 returns valid SVG with default text', async () => {
  const { res, body } = await requestText('/300x200');
  assert.equal(res.status, 200);
  assert.match(getHeader(res, 'content-type') || '', /image\/svg\+xml/);
  assert.ok(body.includes('<svg'));
  assert.ok(body.includes('width="300"'));
  assert.ok(body.includes('height="200"'));
  assert.ok(body.includes('300 × 200'));
  assert.ok(body.includes('xmlns="http://www.w3.org/2000/svg"'));
});

test('GET /img?w=400&h=250 returns SVG', async () => {
  const { res, body } = await requestText('/img?w=400&h=250');
  assert.equal(res.status, 200);
  assert.ok(body.includes('width="400"'));
  assert.ok(body.includes('height="250"'));
});

test('GET /svg alias works', async () => {
  const { res, body } = await requestText('/svg?w=120&h=80&text=Hi');
  assert.equal(res.status, 200);
  assert.ok(body.includes('>Hi<'));
});

test('custom text, bg, fg are applied', async () => {
  const { res, body } = await requestText('/500x250?text=Hello+World&bg=336699&fg=ffffff');
  assert.equal(res.status, 200);
  assert.ok(body.includes('Hello World'));
  assert.ok(body.includes('fill="#336699"'));
  assert.ok(body.includes('fill="#FFFFFF"'));
});

test('3-digit hex colors are normalized', async () => {
  const { res, body } = await requestText('/100x100?bg=abc&fg=123');
  assert.equal(res.status, 200);
  assert.ok(body.includes('#AABBCC'));
  assert.ok(body.includes('#112233'));
});

test('auto foreground picks readable color for dark background', async () => {
  const { body } = await requestText('/200x100?bg=000000');
  assert.ok(body.includes('fill="#FFFFFF"'));
});

test('auto foreground picks readable color for light background', async () => {
  const { body } = await requestText('/200x100?bg=ffffff');
  assert.ok(body.includes('fill="#222222"'));
});

test('font family selection works', async () => {
  const mono = await requestText('/200x100?font=mono&text=Code');
  assert.ok(mono.body.includes('monospace'));

  const serif = await requestText('/200x100?font=serif&text=Serif');
  assert.ok(serif.body.includes('Georgia'));
});

test('font weight is applied', async () => {
  const { body } = await requestText('/200x100?weight=700');
  assert.ok(body.includes('font-weight="700"'));
});

test('custom font size is applied', async () => {
  const { body } = await requestText('/400x200?fs=40&text=Big');
  assert.ok(body.includes('font-size="40"'));
});

test('pattern adds pattern defs', async () => {
  const { body } = await requestText('/300x200?pattern=grid');
  assert.ok(body.includes('<pattern'));
  assert.ok(body.includes('patternUnits="userSpaceOnUse"'));
});

test('text is XML-escaped (no injection)', async () => {
  const { res, body } = await requestText('/300x200?text=<script>alert(1)</script>');
  assert.equal(res.status, 200);
  assert.ok(!body.includes('<script>alert(1)</script>'));
  assert.ok(body.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('attribute-breaking chars are escaped', async () => {
  const { res, body } = await requestText('/300x200?text=Hello%22%20onload%3D%22bad');
  assert.equal(res.status, 200);
  assert.ok(!body.includes('onload="bad"'));
  assert.ok(body.includes('&quot;'));
});

test('unicode text is preserved', async () => {
  const { body } = await requestText('/400x200?text=こんにちは%20世界');
  assert.ok(body.includes('こんにちは 世界'));
});

test('long text wraps into multiple tspans', async () => {
  const { body } = await requestText('/300x200?text=This+is+a+long+placeholder+text+that+should+wrap');
  const tspanCount = (body.match(/<tspan/g) || []).length;
  assert.ok(tspanCount >= 2);
});

test('lines parameter limits line count', async () => {
  const { body } = await requestText('/200x200?text=One+two+three+four+five+six+seven+eight&lines=2');
  const tspanCount = (body.match(/<tspan/g) || []).length;
  assert.ok(tspanCount <= 2);
});

test('invalid width returns 400', async () => {
  const { res, body } = await requestText('/0x200');
  assert.equal(res.status, 400);
  assert.match(body, /width/i);
});

test('invalid height returns 400', async () => {
  const { res, body } = await requestText('/200x99999');
  assert.equal(res.status, 400);
  assert.match(body, /height/i);
});

test('invalid bg color returns 400', async () => {
  const { res, body } = await requestText('/200x200?bg=zzzzzz');
  assert.equal(res.status, 400);
  assert.match(body, /background color/i);
});

test('invalid fg color returns 400', async () => {
  const { res, body } = await requestText('/200x200?fg=nope');
  assert.equal(res.status, 400);
  assert.match(body, /foreground color/i);
});

test('invalid font returns 400', async () => {
  const { res, body } = await requestText('/200x200?font=papyrus');
  assert.equal(res.status, 400);
  assert.match(body, /font/i);
});

test('too-long text returns 400', async () => {
  const longText = 'a'.repeat(201);
  const { res, body } = await requestText(`/200x200?text=${longText}`);
  assert.equal(res.status, 400);
  assert.match(body, /too long/i);
});

test('invalid lines returns 400', async () => {
  const { res } = await requestText('/200x200?lines=99');
  assert.equal(res.status, 400);
});

test('invalid font size returns 400', async () => {
  const { res } = await requestText('/200x200?fs=9999');
  assert.equal(res.status, 400);
});

test('query defaults apply for /img without params', async () => {
  const { res, body } = await requestText('/img');
  assert.equal(res.status, 200);
  assert.ok(body.includes('width="300"'));
  assert.ok(body.includes('height="150"'));
});
