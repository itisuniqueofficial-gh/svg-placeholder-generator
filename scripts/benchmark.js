/**
 * Simple performance benchmark for core operations.
 * Run: node scripts/benchmark.js
 */
import { performance } from 'node:perf_hooks';
import { generateSvg } from '../src/core/svg-generator.js';
import { parseImageOptions } from '../src/core/validation.js';
import { parseQueryParams, buildCanonicalImageUrl } from '../src/utils/url.js';
import { createEtag } from '../src/utils/cache.js';

function bench(name, fn, iterations = 5000) {
  for (let i = 0; i < Math.min(200, iterations); i++) fn(i);
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn(i);
  const end = performance.now();
  const totalMs = end - start;
  const perOpMs = totalMs / iterations;
  const opsPerSec = Math.round((iterations / totalMs) * 1000);
  return { name, iterations, totalMs: +totalMs.toFixed(2), perOpMs: +perOpMs.toFixed(4), opsPerSec };
}

async function benchAsync(name, fn, iterations = 2000) {
  for (let i = 0; i < Math.min(100, iterations); i++) await fn(i);
  const start = performance.now();
  for (let i = 0; i < iterations; i++) await fn(i);
  const end = performance.now();
  const totalMs = end - start;
  const perOpMs = totalMs / iterations;
  const opsPerSec = Math.round((iterations / totalMs) * 1000);
  return { name, iterations, totalMs: +totalMs.toFixed(2), perOpMs: +perOpMs.toFixed(4), opsPerSec };
}

async function main() {
  const results = [];

  results.push(bench('parseImageOptions (typical)', () => {
    parseImageOptions({ w: '1200', h: '630', text: 'Hello World', bg: '0f172a', fg: 'ffffff', font: 'system', weight: '700', pattern: 'grid' });
  }, 10000));

  results.push(bench('parseQueryParams (typical)', () => {
    parseQueryParams(new URL('https://example.com/1200x630?text=Hello%20World&bg=0f172a&fg=ffffff&font=system&weight=700&pattern=grid'));
  }, 10000));

  results.push(bench('generateSvg (simple)', () => {
    generateSvg({ width: 800, height: 450, bg: '#E5E7EB', fg: '#374151', text: '800 × 450', font: 'system', weight: 600, fontSize: 72, lines: null, pattern: null, radius: 0, transparent: false, align: 'center' });
  }, 5000));

  results.push(bench('generateSvg (wrapped text + pattern)', () => {
    generateSvg({ width: 1200, height: 630, bg: '#0F172A', fg: '#F8FAFC', text: 'This is a longer placeholder text that should wrap across multiple lines nicely', font: 'system', weight: 700, fontSize: 64, lines: 4, pattern: 'grid', radius: 16, transparent: false, align: 'center' });
  }, 3000));

  results.push(bench('buildCanonicalImageUrl', () => {
    buildCanonicalImageUrl('https://example.com', { width: 1200, height: 630, text: 'Hello', bg: '#0F172A', fg: '#FFFFFF', font: 'system', weight: 700, fontSize: 64, lines: null, pattern: 'grid', radius: 0, transparent: false, align: 'center', _explicitFg: true, _explicitFontSize: false });
  }, 10000));

  const sampleSvg = generateSvg({ width: 800, height: 450, bg: '#E5E7EB', fg: '#374151', text: 'Benchmark', font: 'system', weight: 600, fontSize: 72, lines: null, pattern: null, radius: 0, transparent: false, align: 'center' });
  results.push(await benchAsync('createEtag (SHA-256)', async () => {
    await createEtag(sampleSvg);
  }, 2000));

  console.log('\nSVG Placeholder Generator - Benchmarks');
  console.log('======================================');
  for (const r of results) {
    console.log(`${r.name}`);
    console.log(`  ${r.opsPerSec.toLocaleString()} ops/sec | ${r.perOpMs} ms/op | ${r.iterations} iterations (${r.totalMs} ms)`);
  }
  console.log('\nNote: Results vary by machine. Run locally for representative numbers.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
