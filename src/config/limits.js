/**
 * Central configuration and limits for the SVG placeholder generator.
 * All values are intentionally conservative to protect edge resources.
 */

export const LIMITS = {
  MIN_WIDTH: 1,
  MAX_WIDTH: 4000,
  MIN_HEIGHT: 1,
  MAX_HEIGHT: 4000,
  DEFAULT_WIDTH: 300,
  DEFAULT_HEIGHT: 150,

  MAX_TEXT_LENGTH: 200,
  MAX_LINES: 20,
  DEFAULT_LINES: 6,

  MIN_FONT_SIZE: 6,
  MAX_FONT_SIZE: 400,

  MIN_FONT_WEIGHT: 100,
  MAX_FONT_WEIGHT: 900,

  MAX_RADIUS: 2000,

  // Cache TTL in seconds for deterministic images.
  CACHE_MAX_AGE: 31536000, // 1 year
  // Short cache for docs/health to allow updates while still being edge-friendly.
  DOCS_MAX_AGE: 300,
};

export const DEFAULTS = {
  bg: '#CCCCCC',
  fg: null, // computed from bg when omitted
  font: 'system',
  weight: 600,
  text: null, // computed as "{w} × {h}" when omitted
  pattern: false,
  nocache: false,
  radius: 0,
  transparent: false,
};

export const FONT_FAMILIES = {
  system:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  serif: "Georgia, 'Times New Roman', Times, serif",
  sans: "Arial, Helvetica, sans-serif",
};

export const ALLOWED_FONTS = Object.keys(FONT_FAMILIES);

export const PATTERN_TYPES = ['dots', 'grid', 'diagonal', 'cross', 'none'];
