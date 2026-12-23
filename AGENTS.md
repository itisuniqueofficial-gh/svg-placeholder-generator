# AGENTS.md

Guidelines for humans and coding agents working on this repository.

## Project summary

This is a small, dependency-light Cloudflare Workers project that generates SVG placeholder images. The codebase prioritizes correctness, security, predictable caching, and low operational overhead.

## Architecture

- `src/index.js` — Worker entry point and top-level error boundary.
- `src/router.js` — Request routing, method handling, and response selection.
- `src/config/limits.js` — Central defaults and hard limits.
- `src/core/validation.js` — Input parsing and validation.
- `src/core/svg-generator.js` — SVG rendering.
- `src/core/text-layout.js` — Text wrapping and fitting.
- `src/core/colors.js` — Color parsing and contrast selection.
- `src/utils/cache.js` — Cache keys, ETags, and cache headers.
- `src/utils/response.js` — Response helpers and security headers.
- `src/utils/escaping.js` — HTML/SVG/XML escaping helpers.
- `src/docs/` — Documentation page (HTML/CSS/JS as strings).

## Development rules

1. **Keep it small.** Do not add frameworks or runtime dependencies unless there is a clear need.
2. **Validate at the edge.** Treat all URL/path/query input as untrusted.
3. **Escape output by context.** Use the escaping helpers for SVG/XML/HTML contexts. Never interpolate raw user input into markup.
4. **Preserve deterministic rendering.** Equivalent inputs should produce equivalent SVG output and the same cache identity.
5. **Respect limits.** Enforce maximum dimensions, text length, font size, and line counts.
6. **Keep docs honest.** If you change the API, update the docs page and README in the same change.
7. **No secrets.** Do not commit tokens, credentials, or `.dev.vars` files.

## Testing

Run before committing:

```bash
npm run check
npm test
```

The test suite uses Node's built-in test runner (`node --test`) and imports the Worker module directly (no network required).

## Adding parameters or endpoints

When adding a feature:

- Add validation and defaults in `src/core/validation.js` / `src/config/limits.js`.
- Update SVG generation/layout logic as needed.
- Update cache key construction in `src/utils/cache.js` so new inputs affect cache identity.
- Add/adjust tests in `tests/`.
- Update the docs page and README.

## Style

- ES Modules only.
- Prefer small pure functions.
- Use clear names over cleverness.
- Keep responses and error messages safe and user-facing.
