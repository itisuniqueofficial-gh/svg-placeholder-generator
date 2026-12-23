/**
 * Input parsing and validation for image generation requests.
 */

import { LIMITS, DEFAULTS, ALLOWED_FONTS, PATTERN_TYPES } from '../config/limits.js';
import { parseColor, pickForeground } from './colors.js';

export const ALIGN_VALUES = ['left', 'center', 'right'];

function toInt(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || !Number.isInteger(value)) return NaN;
    return value;
  }
  const str = String(value).trim();
  if (!/^[+-]?\d+$/.test(str)) return NaN;
  return Number.parseInt(str, 10);
}

function toFloat(value) {
  if (value === null || value === undefined || value === '') return null;
  const str = String(value).trim();
  if (!/^[+-]?\d+(\.\d+)?$/.test(str)) return NaN;
  return Number.parseFloat(str);
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function fail(error) {
  return { ok: false, error };
}

function ok(value) {
  return { ok: true, value };
}

export function parseDimension(value, name, min, max) {
  const n = toInt(value);
  if (n === null) return fail(`Missing ${name}.`);
  if (!Number.isFinite(n) || Number.isNaN(n)) return fail(`Invalid ${name}: must be an integer.`);
  if (n < min || n > max) return fail(`${name} must be between ${min} and ${max}.`);
  return ok(n);
}

export function parseWidth(value) {
  return parseDimension(value, 'width', LIMITS.MIN_WIDTH, LIMITS.MAX_WIDTH);
}

export function parseHeight(value) {
  return parseDimension(value, 'height', LIMITS.MIN_HEIGHT, LIMITS.MAX_HEIGHT);
}

export function parseFontSize(value, width, height) {
  if (value === null || value === undefined || value === '') {
    // Auto: ~8% of the smallest dimension, clamped.
    const auto = Math.round(Math.min(width, height) * 0.18);
    return ok(clamp(auto, LIMITS.MIN_FONT_SIZE, LIMITS.MAX_FONT_SIZE));
  }
  const n = toFloat(value);
  if (!Number.isFinite(n) || Number.isNaN(n)) return fail('Invalid font size.');
  if (n < LIMITS.MIN_FONT_SIZE || n > LIMITS.MAX_FONT_SIZE) {
    return fail(`Font size must be between ${LIMITS.MIN_FONT_SIZE} and ${LIMITS.MAX_FONT_SIZE}.`);
  }
  // Round to 2 decimals max to keep output stable.
  const rounded = Math.round(n * 100) / 100;
  return ok(rounded);
}

export function parseFontWeight(value) {
  if (value === null || value === undefined || value === '') return ok(DEFAULTS.weight);
  const n = toInt(value);
  if (n === null || !Number.isFinite(n) || Number.isNaN(n)) {
    // Also allow keywords
    const allowed = ['normal', 'bold', 'bolder', 'lighter'];
    const str = String(value).trim().toLowerCase();
    if (allowed.includes(str)) return ok(str);
    return fail('Invalid font weight. Use a number between 100 and 900 or normal/bold.');
  }
  if (n < LIMITS.MIN_FONT_WEIGHT || n > LIMITS.MAX_FONT_WEIGHT) {
    return fail(`Font weight must be between ${LIMITS.MIN_FONT_WEIGHT} and ${LIMITS.MAX_FONT_WEIGHT}.`);
  }
  return ok(n);
}

export function parseFont(value) {
  if (value === null || value === undefined || value === '') return ok(DEFAULTS.font);
  const str = String(value).trim().toLowerCase();
  if (!ALLOWED_FONTS.includes(str)) {
    return fail(`Invalid font. Allowed values: ${ALLOWED_FONTS.join(', ')}.`);
  }
  return ok(str);
}

export function parseLines(value) {
  if (value === null || value === undefined || value === '') return ok(null); // auto
  const n = toInt(value);
  if (n === null || !Number.isFinite(n) || Number.isNaN(n)) return fail('Invalid lines value.');
  if (n < 1 || n > LIMITS.MAX_LINES) {
    return fail(`Lines must be between 1 and ${LIMITS.MAX_LINES}.`);
  }
  return ok(n);
}

export function parsePattern(value) {
  if (value === null || value === undefined || value === '') return ok(null);
  const str = String(value).trim().toLowerCase();
  if (str === '' || str === '0' || str === 'false' || str === 'none' || str === 'off') {
    return ok(null);
  }
  if (str === '1' || str === 'true' || str === 'on') return ok('dots');
  if (!PATTERN_TYPES.includes(str)) {
    return fail(`Invalid pattern. Allowed values: ${PATTERN_TYPES.filter((p) => p !== 'none').join(', ')}.`);
  }
  return ok(str);
}

export function parseBooleanFlag(value) {
  if (value === null || value === undefined) return false;
  const str = String(value).trim().toLowerCase();
  return str === '1' || str === 'true' || str === 'yes' || str === 'on' || str === '';
}

export function parseRadius(value) {
  if (value === null || value === undefined || value === '') return ok(DEFAULTS.radius);
  const n = toInt(value);
  if (n === null || !Number.isFinite(n) || Number.isNaN(n)) return fail('Invalid radius.');
  if (n < 0 || n > LIMITS.MAX_RADIUS) return fail(`Radius must be between 0 and ${LIMITS.MAX_RADIUS}.`);
  return ok(n);
}

export function parseAlign(value) {
  if (value === null || value === undefined || value === '') return ok('center');
  const str = String(value).trim().toLowerCase();
  if (!ALIGN_VALUES.includes(str)) return fail(`Invalid align. Allowed values: ${ALIGN_VALUES.join(', ')}.`);
  return ok(str);
}

export function parseTransparent(value) {
  if (value === null || value === undefined || value === '') return ok(DEFAULTS.transparent);
  const str = String(value).trim().toLowerCase();
  if (['1','true','yes','on'].includes(str)) return ok(true);
  if (['0','false','no','off'].includes(str)) return ok(false);
  return fail('Invalid transparent value. Use true/false or 1/0.');
}

export function parseText(value, width, height) {
  if (value === null || value === undefined) {
    return ok(`${width} × ${height}`);
  }
  const str = String(value);
  // Normalize line breaks
  const normalized = str.replace(/\r\n?/g, '\n');
  if (normalized.length === 0) {
    return ok(`${width} × ${height}`);
  }
  if (normalized.length > LIMITS.MAX_TEXT_LENGTH) {
    return fail(`Text is too long. Maximum length is ${LIMITS.MAX_TEXT_LENGTH} characters.`);
  }
  return ok(normalized);
}

export function parseBg(value) {
  if (value === null || value === undefined || value === '') return ok(DEFAULTS.bg);
  return parseColor(value, 'background');
}

export function parseFg(value, bg) {
  if (value === null || value === undefined || value === '') {
    return ok(pickForeground(bg));
  }
  return parseColor(value, 'foreground');
}

/**
 * Parse and validate all image options from a plain object (query-like).
 * Returns { ok: true, value: options } or { ok: false, error }.
 */
export function parseImageOptions(raw) {
  const widthResult = parseWidth(raw.w ?? raw.width);
  if (!widthResult.ok) return widthResult;
  const heightResult = parseHeight(raw.h ?? raw.height);
  if (!heightResult.ok) return heightResult;

  const width = widthResult.value;
  const height = heightResult.value;

  const transparentResult = parseTransparent(raw.transparent ?? raw.tp);
  if (!transparentResult.ok) return transparentResult;
  const transparent = transparentResult.value;

  const bgResult = parseBg(raw.bg ?? raw.background);
  if (!bgResult.ok) return bgResult;
  const bg = bgResult.value;

  const explicitFg = !(raw.fg === undefined && raw.foreground === undefined && raw.color === undefined) && String(raw.fg ?? raw.foreground ?? raw.color ?? '').trim() !== '';
  const fgResult = parseFg(raw.fg ?? raw.foreground ?? raw.color, bg);
  if (!fgResult.ok) return fgResult;

  const textResult = parseText(raw.text ?? raw.label ?? raw.txt, width, height);
  if (!textResult.ok) return textResult;

  const fontResult = parseFont(raw.font);
  if (!fontResult.ok) return fontResult;

  const weightResult = parseFontWeight(raw.weight ?? raw.fw);
  if (!weightResult.ok) return weightResult;

  const fontSizeRaw = raw.fs ?? raw.fontSize ?? raw.size;
  const fontSizeResult = parseFontSize(fontSizeRaw, width, height);
  if (!fontSizeResult.ok) return fontSizeResult;

  const linesResult = parseLines(raw.lines);
  if (!linesResult.ok) return linesResult;

  const patternResult = parsePattern(raw.pattern);
  if (!patternResult.ok) return patternResult;

  const radiusResult = parseRadius(raw.radius ?? raw.r);
  if (!radiusResult.ok) return radiusResult;

  const alignResult = parseAlign(raw.align);
  if (!alignResult.ok) return alignResult;

  const nocache = parseBooleanFlag(raw.nocache ?? raw.noCache);

  return ok({
    width,
    height,
    bg,
    fg: fgResult.value,
    text: textResult.value,
    font: fontResult.value,
    weight: weightResult.value,
    fontSize: fontSizeResult.value,
    lines: linesResult.value,
    pattern: patternResult.value,
    nocache,
    radius: radiusResult.value,
    transparent,
    align: alignResult.value,
    _explicitFg: explicitFg,
    _explicitFontSize: !(fontSizeRaw === null || fontSizeRaw === undefined || fontSizeRaw === ''),
  });
}

/**
 * Parse a "/{w}x{h}" path segment. Returns {w,h} object or null.
 */
export function parseDimensionsPath(pathname) {
  const match = pathname.match(/^\/(\d{1,5})x(\d{1,5})$/i);
  if (!match) return null;
  return { w: match[1], h: match[2] };
}

/**
 * Parse dimension-like alias paths such as /300 or /300x200.json? (we reject extensions).
 */
export function parseFlexibleDimensionPath(pathname) {
  const m = pathname.match(/^\/(\d{1,5})(?:x(\d{1,5}))?$/i);
  if (!m) return null;
  return { w: m[1], h: m[2] ?? m[1] };
}
