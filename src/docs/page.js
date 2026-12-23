/**
 * Documentation page renderer.
 * Returns a complete, self-contained HTML document.
 */

import { escapeHtml } from '../utils/escaping.js';
import { CLIENT_SCRIPT } from './scripts.js';

// Styles are inlined at build/runtime by reading the static string below.
// We keep styles in a separate file for maintainability; this module imports
// them as a raw string via a simple bundling-friendly approach: the styles
// are embedded during module load using a template literal copy.
// To avoid a build step, we read? No - Workers can't read files.
// So we inline the CSS by importing from a generated JS constant file.
import { DOCS_CSS } from './styles.js';

function absoluteUrl(origin, path) {
  return new URL(path, origin).toString();
}

function example(origin, path) {
  return escapeHtml(absoluteUrl(origin, path));
}

export function renderDocsPage(url) {
  const origin = url.origin;
  const canonical = absoluteUrl(origin, '/');
  const ogImage = absoluteUrl(origin, '/1200x630?text=SVG+Placeholder+Generator&bg=2563eb&fg=ffffff&font=system&weight=700');
  const title = 'SVG Placeholder Generator – Fast SVG Placeholders on Cloudflare Workers';
  const description =
    'Generate customizable SVG placeholder images with a simple URL. Control size, text, colors, fonts, and patterns. Fast, cache-friendly, and powered by Cloudflare Workers.';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="icon" href="/favicon.ico" type="image/svg+xml">
  <meta name="theme-color" content="#2563eb">

  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:type" content="image/svg+xml">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="SVG Placeholder Generator preview image">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">

  <style>${DOCS_CSS}</style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="SVG Placeholder Generator home">
        <svg class="brand-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#3B82F6"/>
              <stop offset="100%" stop-color="#1D4ED8"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#lg)"/>
          <rect x="14" y="18" width="36" height="28" rx="4" stroke="#fff" stroke-width="2.5"/>
          <circle cx="24" cy="27" r="3" fill="#fff"/>
          <path d="M18 41 L28 31 L34 36 L39 29 L46 41 Z" fill="#fff"/>
        </svg>
        <span>SVG Placeholder</span>
      </a>
      <nav class="nav" aria-label="Primary">
        <a href="#getting-started">Getting started</a>
        <a href="#playground">Playground</a>
        <a href="#endpoints">Endpoints</a>
        <a href="#parameters">Parameters</a>
        <a href="#examples">Examples</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero">
      <div class="container">
        <p class="hero-eyebrow">Cloudflare Workers · SVG API</p>
        <h1>Placeholder images, generated at the edge.</h1>
        <p class="hero-lead">A fast, lightweight SVG placeholder generator. Customize size, text, colors, fonts, and patterns with a simple URL. No database, no dependencies, no fuss.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#playground">Open playground</a>
          <a class="btn btn-secondary" href="#endpoints">View API</a>
        </div>
        <div class="hero-example">
          <span class="hero-example-label">Quick example</span>
          <pre><code>${example(origin, '/800x450?text=Hello+World&bg=2563eb&fg=ffffff')}</code></pre>
        </div>
      </div>
    </section>

    <section class="section" id="getting-started">
      <div class="container">
        <div class="section-header">
          <h2>Getting started</h2>
          <p>Use the image URL anywhere you would use a normal image. The response is a plain SVG with long-lived caching headers.</p>
        </div>
        <div class="grid-3">
          <div class="card">
            <h3>1. Pick a size</h3>
            <p>Put the dimensions in the path, like <code>/600x400</code>. Any size from 1×1 up to 4000×4000 is supported.</p>
          </div>
          <div class="card">
            <h3>2. Customize</h3>
            <p>Add query parameters for text, colors, font, font size, weight, line limit, or a subtle background pattern.</p>
          </div>
          <div class="card">
            <h3>3. Use anywhere</h3>
            <p>Drop the URL into an <code>&lt;img&gt;</code> tag, CSS background, design mockup, or Open Graph image field.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-muted" id="playground">
      <div class="container">
        <div class="section-header">
          <h2>Playground</h2>
          <p>Build a placeholder URL and see the real generated SVG. The preview uses the live <code>/</code> image API on this service.</p>
        </div>

        <div class="playground">
          <form class="playground-form" id="playground-form" aria-label="Placeholder generator controls">
            <div class="form-grid">
              <div class="field">
                <label for="f-width">Width</label>
                <input id="f-width" name="width" type="number" min="1" max="4000" value="800" inputmode="numeric">
              </div>
              <div class="field">
                <label for="f-height">Height</label>
                <input id="f-height" name="height" type="number" min="1" max="4000" value="450" inputmode="numeric">
              </div>
              <div class="field field-full">
                <label for="f-text">Text</label>
                <input id="f-text" name="text" type="text" maxlength="200" value="800 × 450" placeholder="Leave empty for dimensions">
                <span class="field-hint">Max 200 characters. Leave blank to show dimensions.</span>
              </div>
              <div class="field">
                <label for="f-bg-text">Background color</label>
                <div class="color-input-wrap">
                  <input id="f-bg" type="color" value="#e5e7eb" aria-label="Background color picker">
                  <input id="f-bg-text" name="bg" type="text" value="e5e7eb" maxlength="7" placeholder="e5e7eb" autocomplete="off">
                </div>
              </div>
              <div class="field">
                <label for="f-fg-text">Text color</label>
                <div class="color-input-wrap">
                  <input id="f-fg" type="color" value="#374151" aria-label="Text color picker">
                  <input id="f-fg-text" name="fg" type="text" value="374151" maxlength="7" placeholder="374151" autocomplete="off">
                </div>
                <span class="field-hint">Leave empty for automatic contrast.</span>
              </div>
              <div class="field">
                <label for="f-font">Font</label>
                <select id="f-font" name="font">
                  <option value="system" selected>System (sans)</option>
                  <option value="sans">Sans (Arial)</option>
                  <option value="serif">Serif</option>
                  <option value="mono">Monospace</option>
                </select>
              </div>
              <div class="field">
                <label for="f-weight">Font weight</label>
                <select id="f-weight" name="weight">
                  <option value="400">400 (normal)</option>
                  <option value="500">500 (medium)</option>
                  <option value="600" selected>600 (semibold)</option>
                  <option value="700">700 (bold)</option>
                  <option value="800">800</option>
                </select>
              </div>
              <div class="field">
                <label for="f-fs">Font size (px)</label>
                <input id="f-fs" name="fs" type="number" min="6" max="400" placeholder="Auto" inputmode="numeric">
              </div>
              <div class="field">
                <label for="f-lines">Max lines</label>
                <input id="f-lines" name="lines" type="number" min="1" max="20" placeholder="Auto" inputmode="numeric">
              </div>
              <div class="field">
                <label for="f-radius">Radius (px)</label>
                <input id="f-radius" name="radius" type="number" min="0" max="2000" placeholder="0" inputmode="numeric">
              </div>
              <div class="field">
                <label for="f-align">Text align</label>
                <select id="f-align" name="align">
                  <option value="center" selected>Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </div>
              <div class="field field-full">
                <label for="f-pattern">Pattern</label>
                <select id="f-pattern" name="pattern">
                  <option value="" selected>None</option>
                  <option value="dots">Dots</option>
                  <option value="grid">Grid</option>
                  <option value="diagonal">Diagonal</option>
                  <option value="cross">Cross</option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary btn-small">Update preview</button>
              <button type="button" class="btn btn-secondary btn-small" id="reset-btn">Reset</button>
            </div>
          </form>

          <div class="preview-panel" aria-live="polite">
            <div class="preview-header">
              <h3>Preview</h3>
              <span class="preview-meta" id="preview-meta">800 × 450 · SVG</span>
            </div>
            <div class="preview-frame">
              <img id="preview-image" src="${example(origin, '/800x450?text=800+%C3%97+450&bg=e5e7eb&fg=374151')}" alt="Generated placeholder preview: 800 by 450" width="800" height="450" loading="eager">
            </div>
            <div class="preview-url-block">
              <label for="preview-url">Generated URL</label>
              <div class="url-row">
                <input id="preview-url" type="text" readonly value="${example(origin, '/800x450?text=800+%C3%97+450&bg=e5e7eb&fg=374151')}">
                <button type="button" class="btn btn-secondary btn-small" id="copy-url-btn">Copy URL</button>
              </div>
              <span class="copy-status" id="copy-status" role="status" aria-live="polite"></span>
            </div>
            <div class="form-actions mt-16">
              <button type="button" class="btn btn-secondary btn-small" id="copy-html-btn">Copy HTML</button>
              <button type="button" class="btn btn-secondary btn-small" id="copy-css-btn">Copy CSS</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="endpoints">
      <div class="container">
        <div class="section-header">
          <h2>Endpoints</h2>
          <p>All endpoints support <code>GET</code> and <code>HEAD</code>. Unsupported methods return <code>405 Method Not Allowed</code>.</p>
        </div>
        <div class="endpoint-list">
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/{width}x{height}</div>
              <p class="endpoint-desc">Generate an SVG placeholder with the given dimensions. Example: <code>/600x400</code>.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/img?w={width}&amp;h={height}</div>
              <p class="endpoint-desc">Generate an SVG using query parameters. Supports all customization options.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/svg?w={width}&amp;h={height}</div>
              <p class="endpoint-desc">Alias for <code>/img</code>. Same behavior and parameters.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/api/v1/generate?w={width}&amp;h={height}</div>
              <p class="endpoint-desc">Versioned generation API. Same parameters as <code>/img</code>.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/</div>
              <p class="endpoint-desc">This documentation page.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/docs</div>
              <p class="endpoint-desc">API documentation (same as <code>/</code>).</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/health</div>
              <p class="endpoint-desc">Health check endpoint. Returns JSON with service status.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/robots.txt</div>
              <p class="endpoint-desc">Robots directives for crawlers.</p>
            </div>
          </div>
          <div class="endpoint">
            <span class="endpoint-method">GET</span>
            <div>
              <div class="endpoint-path">/favicon.ico</div>
              <p class="endpoint-desc">SVG favicon for the documentation site.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-muted" id="parameters">
      <div class="container">
        <div class="section-header">
          <h2>Parameters</h2>
          <p>Parameters can be passed as query strings. For the <code>/{'{'}w{'}'}x{'{'}h{'}'}</code> route, the path provides width and height; query parameters can still customize the output.</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Type</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>w</code></td>
                <td>integer</td>
                <td><code>300</code> (for /img, /svg)</td>
                <td>Image width in pixels. Range: 1–4000.</td>
              </tr>
              <tr>
                <td><code>h</code></td>
                <td>integer</td>
                <td><code>150</code> (for /img, /svg)</td>
                <td>Image height in pixels. Range: 1–4000.</td>
              </tr>
              <tr>
                <td><code>text</code></td>
                <td>string</td>
                <td><code>{width} × {height}</code></td>
                <td>Custom text to display. Max 200 characters. Use <code>\n</code> is not needed; spaces wrap automatically.</td>
              </tr>
              <tr>
                <td><code>bg</code></td>
                <td>hex color</td>
                <td><code>#CCCCCC</code></td>
                <td>Background color. Accepts 3 or 6 hex digits, with or without <code>#</code>.</td>
              </tr>
              <tr>
                <td><code>fg</code></td>
                <td>hex color</td>
                <td>Auto (contrast)</td>
                <td>Text color. When omitted, a readable color is chosen automatically based on the background.</td>
              </tr>
              <tr>
                <td><code>font</code></td>
                <td>enum</td>
                <td><code>system</code></td>
                <td>Font family. One of: <code>system</code>, <code>sans</code>, <code>serif</code>, <code>mono</code>.</td>
              </tr>
              <tr>
                <td><code>weight</code></td>
                <td>number/string</td>
                <td><code>600</code></td>
                <td>Font weight. 100–900, or <code>normal</code>/<code>bold</code>.</td>
              </tr>
              <tr>
                <td><code>fs</code></td>
                <td>number</td>
                <td>Auto</td>
                <td>Font size in pixels. Range: 6–400. When omitted, the size is calculated from the image dimensions and adjusted to fit.</td>
              </tr>
              <tr>
                <td><code>lines</code></td>
                <td>integer</td>
                <td>Auto</td>
                <td>Maximum number of text lines. Range: 1–20. Long text is wrapped and truncated with an ellipsis when needed.</td>
              </tr>
              <tr>
                <td><code>pattern</code></td>
                <td>enum</td>
                <td>None</td>
                <td>Optional background pattern. One of: <code>dots</code>, <code>grid</code>, <code>diagonal</code>, <code>cross</code>.</td>
              </tr>
              <tr>
                <td><code>radius</code></td>
                <td>integer</td>
                <td><code>0</code></td>
                <td>Rounded corner radius in pixels. Range: 0–2000.</td>
              </tr>
              <tr>
                <td><code>transparent</code></td>
                <td>boolean</td>
                <td><code>false</code></td>
                <td>When <code>1</code> or <code>true</code>, background is transparent (pattern can still be used).</td>
              </tr>
              <tr>
                <td><code>align</code></td>
                <td>enum</td>
                <td><code>center</code></td>
                <td>Text alignment: <code>left</code>, <code>center</code>, <code>right</code>.</td>
              </tr>
              <tr>
                <td><code>nocache</code></td>
                <td>boolean</td>
                <td><code>false</code></td>
                <td>When <code>1</code> or <code>true</code>, responses use no-store caching headers. Useful during development.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section" id="examples">
      <div class="container">
        <div class="section-header">
          <h2>Usage examples</h2>
          <p>Copy any example and adapt it to your needs.</p>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>Basic dimensions</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-basic">Copy</button>
          </div>
          <pre><code id="ex-basic">${example(origin, '/600x400')}</code></pre>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>Custom text and colors</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-custom">Copy</button>
          </div>
          <pre><code id="ex-custom">${example(origin, '/1200x630?text=Open+Graph+Preview&bg=0f172a&fg=f8fafc&font=system&weight=700')}</code></pre>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>HTML image tag</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-html">Copy</button>
          </div>
          <pre><code id="ex-html">&lt;img
  src=&quot;${example(origin, '/800x450?text=Hero+Image&bg=e2e8f0&fg=334155')}&quot;
  alt=&quot;Hero image placeholder&quot;
  width=&quot;800&quot;
  height=&quot;450&quot;
  loading=&quot;lazy&quot;
/&gt;</code></pre>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>CSS background</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-css">Copy</button>
          </div>
          <pre><code id="ex-css">.hero {
  background-image: url(&quot;${example(origin, '/1600x900?text=Banner&bg=1e293b&fg=ffffff&pattern=grid')}&quot;);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}</code></pre>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>Open Graph meta tag</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-og">Copy</button>
          </div>
          <pre><code id="ex-og">&lt;meta property=&quot;og:image&quot; content=&quot;${example(origin, '/1200x630?text=My+Page+Title&bg=2563eb&fg=ffffff&weight=700')}&quot; /&gt;</code></pre>
        </div>

        <div class="example-block">
          <div class="example-header">
            <h3>Query-parameter endpoint</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-query">Copy</button>
          </div>
          <pre><code id="ex-query">${example(origin, '/img?w=400&h=300&text=Query+API&bg=fef3c7&fg=92400e')}</code></pre>
        </div>
      </div>
    </section>

    <section class="section section-muted" id="errors">
      <div class="container">
        <div class="section-header">
          <h2>Error responses</h2>
          <p>The API uses standard HTTP status codes and plain-text error messages for invalid requests.</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>When</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>200 OK</code></td>
                <td>Valid image or documentation request.</td>
                <td>Returns SVG or HTML content.</td>
              </tr>
              <tr>
                <td><code>304 Not Modified</code></td>
                <td>Conditional request with a matching <code>If-None-Match</code> ETag.</td>
                <td>No body; client can use cached copy.</td>
              </tr>
              <tr>
                <td><code>400 Bad Request</code></td>
                <td>Invalid dimensions, colors, font, or other parameters.</td>
                <td><code>Invalid background color. Use a 3- or 6-digit hex value like "ccc" or "#336699".</code></td>
              </tr>
              <tr>
                <td><code>404 Not Found</code></td>
                <td>Unknown route.</td>
                <td><code>Not Found</code></td>
              </tr>
              <tr>
                <td><code>405 Method Not Allowed</code></td>
                <td>Method other than GET/HEAD (or OPTIONS for CORS preflight on image routes).</td>
                <td>Includes an <code>Allow</code> header.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section" id="deployment">
      <div class="container">
        <div class="section-header">
          <h2>Deploy your own</h2>
          <p>This project is built for Cloudflare Workers. You can deploy your own instance in a few commands.</p>
        </div>
        <div class="example-block">
          <div class="example-header">
            <h3>Local development</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-dev">Copy</button>
          </div>
          <pre><code id="ex-dev">npm install
npm run dev</code></pre>
        </div>
        <div class="example-block">
          <div class="example-header">
            <h3>Deploy to Cloudflare Workers</h3>
            <button type="button" class="btn btn-secondary btn-small" data-copy-target="ex-deploy">Copy</button>
          </div>
          <pre><code id="ex-deploy">npm run test
npx wrangler login
npm run deploy</code></pre>
        </div>
        <p class="muted mt-16">See the <a href="https://github.com/itisuniqueofficial-gh/svg-placeholder-generator#readme" rel="noopener noreferrer">README on GitHub</a> for full setup, configuration, and custom domain instructions.</p>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>
        <div class="footer-brand">SVG Placeholder Generator</div>
        <p class="footer-muted">Fast, lightweight SVG placeholders powered by Cloudflare Workers.</p>
        <p class="footer-muted mt-8">Built by <a href="https://github.com/itisuniqueofficial-gh" rel="noopener noreferrer">itisuniqueofficial-gh</a>. Licensed under MIT.</p>
      </div>
      <div class="footer-links" aria-label="Footer links">
        <a href="https://github.com/itisuniqueofficial-gh/svg-placeholder-generator" rel="noopener noreferrer">GitHub</a>
        <a href="/health">Health</a>
        <a href="/robots.txt">Robots</a>
        <a href="#getting-started">Docs</a>
      </div>
    </div>
  </footer>

  <script>${CLIENT_SCRIPT}</script>
</body>
</html>`;

  return html;
}
