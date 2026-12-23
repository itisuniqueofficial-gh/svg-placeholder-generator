# SVG Placeholder Generator

Fast, lightweight, customizable SVG placeholder image generator powered by [Cloudflare Workers](https://workers.cloudflare.com/).

Generate placeholder images on the fly with a simple URL. Control dimensions, text, colors, fonts, and patterns. No database, no external assets, no runtime dependencies.

## Features

- **Dynamic SVG generation** — valid, lightweight SVGs generated at the edge
- **Simple URL API** — `/800x450`, `/img?w=800&h=450`, `/svg?w=800&h=450`
- **Customizable** — text, background/foreground colors, font, weight, size, line limit, patterns
- **Smart defaults** — automatic text sizing, text wrapping, and readable contrast color selection
- **Edge-friendly caching** — immutable cache headers, strong ETags, and `304 Not Modified` support
- **Safe by default** — strict input validation, SVG/XML escaping, security headers, restrictive CSP
- **Built-in docs** — responsive documentation page with a live playground
- **Zero runtime dependencies** — runs on native Web APIs in Cloudflare Workers

## Quick start

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev
```

Then open the local URL shown by Wrangler (usually `http://localhost:8787`).

## API

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET`, `HEAD` | `/` | Documentation website |
| `GET`, `HEAD` | `/docs` | API documentation |
| `GET`, `HEAD` | `/health` | Health check (JSON) |
| `GET`, `HEAD` | `/api/v1/health` | Versioned health check (JSON) |
| `GET`, `HEAD` | `/robots.txt` | Robots directives |
| `GET`, `HEAD` | `/favicon.ico` | Favicon (SVG) |
| `GET`, `HEAD` | `/{width}x{height}` | Generate SVG by dimensions |
| `GET`, `HEAD` | `/{size}` | Square shorthand (e.g. `/500` => 500x500) |
| `GET`, `HEAD` | `/img?w=...&h=...` | Generate SVG via query params |
| `GET`, `HEAD` | `/svg?w=...&h=...` | Alias for `/img` |
| `GET`, `HEAD` | `/api/v1/generate?w=...&h=...` | Versioned generation API |

Unknown routes return `404`. Unsupported methods return `405` with an `Allow` header.

### URL formats

```text
/300x200
/800x450?text=Hello+World&bg=2563eb&fg=ffffff
/img?w=300&h=200&text=Custom
/svg?w=1200&h=630&text=Open+Graph&bg=0f172a&fg=f8fafc
```

### Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `w` | integer | `300` (query endpoints) | Width in pixels (1–4000) |
| `h` | integer | `150` (query endpoints) | Height in pixels (1–4000) |
| `text` | string | `{w} × {h}` | Custom text (max 200 chars) |
| `bg` | hex | `#CCCCCC` | Background color (3 or 6 hex chars, `#` optional) |
| `fg` | hex | auto | Text color (auto-contrast when omitted) |
| `font` | enum | `system` | `system`, `sans`, `serif`, `mono` |
| `weight` | number/string | `600` | `100`–`900`, `normal`, or `bold` |
| `fs` | number | auto | Font size in px (6–400); auto-fits when omitted |
| `lines` | integer | auto | Max text lines (1–20) |
| `pattern` | enum | none | `dots`, `grid`, `diagonal`, `cross` |
| `radius` | integer | `0` | Rounded corner radius in px (0–2000) |
| `transparent` | boolean | `false` | `1`/`true` for transparent background |
| `align` | enum | `center` | Text alignment: `left`, `center`, `right` |
| `nocache` | boolean | `false` | `1`/`true` to disable immutable caching |

Notes:
- For `/{w}x{h}` routes, the path dimensions take precedence over `w`/`h` query params.
- Colors accept `abc`, `#abc`, `aabbcc`, or `#aabbcc`.
- When `fg` is omitted, the service picks a readable light/dark text color based on background luminance.

### Examples

Basic:

```text
/600x400
```

Custom text and colors:

```text
/1200x630?text=Open+Graph+Preview&bg=0f172a&fg=f8fafc&font=system&weight=700
```

HTML:

```html
<img
  src="https://your-worker.example.com/800x450?text=Hero+Image&bg=e2e8f0&fg=334155"
  alt="Hero image placeholder"
  width="800"
  height="450"
  loading="lazy"
/>
```

CSS:

```css
.hero {
  background-image: url("https://your-worker.example.com/1600x900?text=Banner&bg=1e293b&fg=ffffff&pattern=grid");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

Open Graph:

```html
<meta property="og:image" content="https://your-worker.example.com/1200x630?text=My+Page+Title&bg=2563eb&fg=ffffff&weight=700" />
```

### Responses and caching

- **200 OK** — SVG image or documentation response
- **304 Not Modified** — when `If-None-Match` matches the current ETag
- **400 Bad Request** — invalid parameters (plain-text error message)
- **404 Not Found** — unknown route
- **405 Method Not Allowed** — unsupported HTTP method

Image responses include:
- `Content-Type: image/svg+xml; charset=utf-8`
- a strong `ETag`
- `Cache-Control: public, max-age=31536000, s-maxage=31536000, immutable` (unless `nocache=1`)
- `Vary: Accept-Encoding`

Equivalent image configurations normalize to the same cache identity (e.g. `bg=abc` and `bg=%23AABBCC`).

## Project structure

```text
svg-placeholder-generator/
├── src/
│   ├── index.js                 # Worker entry point
│   ├── router.js                # Request routing
│   ├── config/
│   │   └── limits.js            # Defaults and limits
│   ├── api/
│   │   └── image.js             # Image endpoint handler
│   ├── core/
│   │   ├── svg-generator.js     # SVG rendering
│   │   ├── text-layout.js       # Wrapping and fitting
│   │   ├── colors.js            # Color parsing/contrast
│   │   └── validation.js        # Input validation
│   ├── utils/
│   │   ├── cache.js             # Cache keys/ETag/headers
│   │   ├── response.js          # Response helpers
│   │   └── escaping.js          # Escaping utilities
│   └── docs/
│       ├── page.js              # Docs HTML renderer
│       ├── styles.js            # Inlined docs CSS
│       └── scripts.js           # Inlined docs JS
├── tests/
│   ├── helpers.js
│   ├── image.test.js
│   ├── http.test.js
│   └── cache.test.js
├── .github/workflows/ci.yml
├── AGENTS.md
├── LICENSE
├── package.json
├── wrangler.jsonc
└── README.md
```

## Development

### Prerequisites

- Node.js 20+
- npm
- Cloudflare account (for deployment)

### Commands

```bash
npm install          # Install dev dependencies (wrangler)
npm run dev          # Local development server
npm run check        # Syntax/module checks
npm test             # Run automated tests
npm run bench        # Run local performance micro-benchmarks
npm run ci           # check + tests
npm run deploy       # Deploy to Cloudflare Workers
```

## Testing

The test suite uses Node's built-in test runner (`node:test`) and runs against the Worker module directly.

```bash
npm run check
npm test
```

Coverage includes:
- endpoint routing and methods (GET/HEAD/405/404/OPTIONS)
- dimension and parameter validation
- color parsing and contrast selection
- SVG structure and escaping/injection safety
- text wrapping, line limits, and font sizing
- ETag generation and conditional `304` responses
- cache-control behavior (image/docs/health/nocache)
- health, robots, and favicon endpoints

## Deployment (Cloudflare Workers)

1. Authenticate with Cloudflare:

```bash
npx wrangler login
```

2. (Optional) confirm the worker name in `wrangler.jsonc`.

3. Deploy:

```bash
npm run deploy
```

Wrangler will output your `workers.dev` URL after deployment.

### Custom domain

To serve the generator on your own domain:

1. Add your domain/zone to Cloudflare.
2. In the Cloudflare dashboard, go to **Workers & Pages** > your Worker > **Settings** > **Domains & Routes**.
3. Add a custom domain (e.g. `placeholders.example.com`) or a route.
4. Update DNS as prompted by Cloudflare.
5. Verify:

```bash
curl -I https://placeholders.example.com/health
curl "https://placeholders.example.com/600x400?text=Hello"
```

You can also configure routes in `wrangler.jsonc` if you prefer config-as-code (see Cloudflare Wrangler docs).

### Configuration notes

- `wrangler.jsonc` contains no secrets.
- No environment variables are required for basic operation.
- If you add secrets later, use `wrangler secret put <NAME>` and never commit them.

## Security

- Strict validation for dimensions, colors, fonts, sizes, and text length
- XML/SVG/HTML escaping for user-controlled values
- Restrictive Content Security Policy (separate policies for docs and SVG responses)
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`
- No dynamic code execution, no external runtime dependencies
- Errors return safe, generic messages (no stack traces)

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on pushes and pull requests to `main`:
- installs dependencies (`npm ci`)
- runs syntax/module checks
- runs tests
- validates Wrangler bundling with a dry-run
- performs a basic secret-pattern scan

## License

MIT. See [LICENSE](./LICENSE).
