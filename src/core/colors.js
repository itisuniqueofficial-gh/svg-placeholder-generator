/**
 * Color parsing, normalization, and contrast utilities.
 */

import { escapeXml } from '../utils/escaping.js';

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Normalize a hex color string.
 * Accepts "abc", "#abc", "aabbcc", "#aabbcc".
 * Returns a 6-digit uppercase hex string prefixed with '#', or null if invalid.
 */
export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let value = input.trim();
  if (value === '') return null;
  if (!value.startsWith('#')) value = `#${value}`;
  if (!HEX_RE.test(value)) return null;
  const hex = value.slice(1);
  if (hex.length === 3) {
    const [r, g, b] = hex.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return `#${hex.toUpperCase()}`;
}

/**
 * Parse a normalized #RRGGBB color into RGB components.
 */
export function hexToRgb(hex) {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const value = norm.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

/**
 * Relative luminance per WCAG 2.x.
 */
export function relativeLuminance({ r, g, b }) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

/**
 * Contrast ratio between two luminance values.
 */
export function contrastRatio(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Pick a readable foreground color (black or white) for a given background.
 * Returns '#111111' or '#FFFFFF' for a softer look than pure black.
 */
export function pickForeground(bgHex) {
  const rgb = hexToRgb(bgHex);
  if (!rgb) return '#333333';
  const lum = relativeLuminance(rgb);
  // Contrast against white and near-black.
  const white = contrastRatio(lum, 1);
  const dark = contrastRatio(lum, 0);
  return white >= dark ? '#FFFFFF' : '#222222';
}

/**
 * Validate and normalize a user-supplied color.
 * Returns { ok: true, value } or { ok: false, error }.
 */
export function parseColor(input, fieldName) {
  const normalized = normalizeHex(input);
  if (!normalized) {
    return {
      ok: false,
      error: `Invalid ${fieldName} color. Use a 3- or 6-digit hex value like "ccc" or "#336699".`,
    };
  }
  return { ok: true, value: normalized };
}

/**
 * Sanitize a color for safe attribute embedding (defense in depth).
 * Only returns the value if it matches the strict hex pattern.
 */
export function safeColor(hex) {
  const norm = normalizeHex(hex);
  if (!norm) return '#CCCCCC';
  return escapeXml(norm);
}
