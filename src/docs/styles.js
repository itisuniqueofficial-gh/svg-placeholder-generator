/**
 * Docs CSS exported as a string for inlining into the HTML response.
 * Kept separate from page.js so styles remain easy to maintain.
 */
export const DOCS_CSS = String.raw`/* Minimal, professional, responsive styles for the docs page */
:root {
  --bg: #ffffff;
  --bg-muted: #f7f8fa;
  --bg-code: #f3f4f6;
  --text: #1a1f2b;
  --text-muted: #5c6573;
  --border: #e5e7eb;
  --accent: #2563eb;
  --accent-soft: #eff6ff;
  --radius: 10px;
  --radius-sm: 6px;
  --shadow: 0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03);
  --max-width: 1120px;
  --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
body {
  margin: 0;
  font-family: var(--sans);
  font-size: 16px;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
code, pre, kbd {
  font-family: var(--mono);
  font-size: 0.9em;
}
pre {
  margin: 0;
  padding: 16px 18px;
  background: var(--bg-code);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  line-height: 1.6;
  white-space: pre;
}
code {
  background: #f0f2f5;
  padding: 2px 6px;
  border-radius: 4px;
}
pre code { background: transparent; padding: 0; }

.skip-link {
  position: absolute;
  left: -9999px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.skip-link:focus {
  position: fixed;
  left: 16px;
  top: 16px;
  width: auto;
  height: auto;
  padding: 10px 16px;
  background: var(--accent);
  color: #fff;
  border-radius: 6px;
  z-index: 1000;
}

.container {
  width: 100%;
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 24px;
}

.site-header {
  border-bottom: 1px solid var(--border);
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 50;
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-height: 64px;
  padding: 10px 0;
  flex-wrap: wrap;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text);
  text-decoration: none;
}
.brand:hover { text-decoration: none; color: var(--accent); }
.brand-icon { width: 32px; height: 32px; flex-shrink: 0; }
.nav {
  display: flex;
  gap: 6px 20px;
  flex-wrap: wrap;
  align-items: center;
}
.nav a {
  color: var(--text-muted);
  font-size: 0.92rem;
  font-weight: 500;
  padding: 6px 0;
}
.nav a:hover { color: var(--text); text-decoration: none; }

.hero {
  padding: 64px 0 40px;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(180deg, #fbfcfe 0%, #ffffff 100%);
}
.hero-eyebrow {
  display: inline-block;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 14px;
}
.hero h1 {
  margin: 0 0 16px;
  font-size: clamp(1.9rem, 4.5vw, 3.1rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  max-width: 820px;
}
.hero-lead {
  margin: 0 0 28px;
  font-size: 1.1rem;
  color: var(--text-muted);
  max-width: 700px;
}
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 28px; }
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  font-size: 0.92rem;
  font-weight: 600;
  font-family: var(--sans);
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.btn:hover { text-decoration: none; }
.btn-primary { background: var(--accent); color: #fff; border-color: var(--accent); }
.btn-primary:hover { background: #1d4ed8; border-color: #1d4ed8; }
.btn-secondary { background: #fff; color: var(--text); border-color: var(--border); }
.btn-secondary:hover { background: var(--bg-muted); }
.btn-small { padding: 7px 12px; font-size: 0.82rem; }
.hero-example { max-width: 720px; }
.hero-example-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.section { padding: 56px 0; border-bottom: 1px solid var(--border); }
.section:last-of-type { border-bottom: none; }
.section-muted { background: var(--bg-muted); }
.section-header { margin-bottom: 28px; max-width: 700px; }
.section-header h2 { margin: 0 0 10px; font-size: 1.75rem; line-height: 1.25; letter-spacing: -0.01em; }
.section-header p { margin: 0; color: var(--text-muted); font-size: 1.02rem; }

.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 22px; }
.card h3 { margin: 0 0 8px; font-size: 1.02rem; }
.card p { margin: 0; color: var(--text-muted); font-size: 0.94rem; }

.endpoint-list { display: flex; flex-direction: column; gap: 12px; }
.endpoint { display: flex; gap: 16px; align-items: flex-start; padding: 16px 18px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-sm); }
.endpoint-method { display: inline-block; font-family: var(--mono); font-size: 0.78rem; font-weight: 700; padding: 4px 8px; border-radius: 4px; background: #ecfdf5; color: #166534; white-space: nowrap; min-width: 44px; text-align: center; }
.endpoint-path { font-family: var(--mono); font-size: 0.9rem; color: var(--text); word-break: break-all; }
.endpoint-desc { margin: 4px 0 0; color: var(--text-muted); font-size: 0.88rem; }

.table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); background: #fff; }
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; min-width: 640px; }
th, td { text-align: left; padding: 12px 14px; vertical-align: top; border-bottom: 1px solid var(--border); }
th { background: #fafbfc; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); font-weight: 700; }
tr:last-child td { border-bottom: none; }
td code { font-size: 0.84em; }

.playground { display: grid; grid-template-columns: minmax(0, 420px) minmax(0, 1fr); gap: 24px; align-items: start; }
.playground-form { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 22px; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field-full { grid-column: 1 / -1; }
.field label { font-size: 0.82rem; font-weight: 600; color: var(--text); }
.field-hint { font-size: 0.76rem; color: var(--text-muted); margin-top: -2px; }
.field input[type="text"], .field input[type="number"], .field select {
  width: 100%; padding: 10px 12px; font-size: 0.9rem; font-family: var(--sans); color: var(--text);
  background: #fff; border: 1px solid #d1d5db; border-radius: 6px; min-height: 42px;
}
.field input[type="color"] { width: 100%; height: 42px; padding: 4px; border: 1px solid #d1d5db; border-radius: 6px; background: #fff; cursor: pointer; }
.field input:focus, .field select:focus { outline: 2px solid #bfdbfe; outline-offset: 1px; border-color: var(--accent); }
.color-input-wrap { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 8px; align-items: center; }
.form-actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }

.preview-panel { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 22px; position: sticky; top: 84px; }
.preview-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.preview-header h3 { margin: 0; font-size: 1rem; }
.preview-meta { font-size: 0.8rem; color: var(--text-muted); font-family: var(--mono); }
.preview-frame {
  display: flex; align-items: center; justify-content: center; min-height: 260px; padding: 24px;
  background-color: #f8f9fb;
  background-image: linear-gradient(45deg, #eef0f3 25%, transparent 25%), linear-gradient(-45deg, #eef0f3 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eef0f3 75%), linear-gradient(-45deg, transparent 75%, #eef0f3 75%);
  background-size: 20px 20px; background-position: 0 0, 0 10px, 10px -10px, -10px 0;
  border: 1px solid var(--border); border-radius: 8px; overflow: auto;
}
.preview-frame img { display: block; max-width: 100%; height: auto; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
.preview-url-block { margin-top: 16px; }
.preview-url-block label { display: block; font-size: 0.8rem; font-weight: 600; margin-bottom: 6px; color: var(--text-muted); }
.url-row { display: flex; gap: 8px; }
.url-row input { flex: 1; min-width: 0; padding: 10px 12px; font-size: 0.82rem; font-family: var(--mono); color: var(--text); background: var(--bg-code); border: 1px solid var(--border); border-radius: 6px; }
.copy-status { display: block; min-height: 1.2em; margin-top: 6px; font-size: 0.78rem; color: #166534; }

.example-block { margin-bottom: 20px; }
.example-block:last-child { margin-bottom: 0; }
.example-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; flex-wrap: wrap; }
.example-header h3 { margin: 0; font-size: 0.95rem; }

.site-footer { padding: 32px 0; border-top: 1px solid var(--border); background: #fff; }
.footer-inner { display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; align-items: flex-start; }
.footer-brand { font-weight: 700; margin-bottom: 4px; }
.footer-muted { color: var(--text-muted); font-size: 0.88rem; margin: 0; }
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.footer-links a { color: var(--text-muted); font-size: 0.88rem; }
.footer-links a:hover { color: var(--text); }

.muted { color: var(--text-muted); }
.mt-8 { margin-top: 8px; }
.mt-16 { margin-top: 16px; }
.mt-24 { margin-top: 24px; }
.mb-0 { margin-bottom: 0; }

@media (max-width: 980px) {
  .playground { grid-template-columns: 1fr; }
  .preview-panel { position: static; }
  .grid-3 { grid-template-columns: 1fr; }
}
@media (max-width: 720px) {
  .grid-2 { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
  .field-full { grid-column: span 1; }
  .hero { padding: 44px 0 32px; }
  .section { padding: 44px 0; }
  .endpoint { flex-direction: column; gap: 8px; }
  .url-row { flex-direction: column; }
  .url-row .btn { width: 100%; justify-content: center; }
  .header-inner { align-items: flex-start; }
}`;
