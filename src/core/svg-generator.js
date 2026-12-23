/**
 * SVG generation engine.
 * Produces deterministic, accessible SVG markup for the given options.
 */

import { FONT_FAMILIES } from '../config/limits.js';
import { escapeSvgText, escapeXml } from '../utils/escaping.js';
import { safeColor } from './colors.js';
import { fitText } from './text-layout.js';

/**
 * Build a pattern definition for the SVG <defs> section.
 * Returns { def: string, overlay: string } or null.
 */
function buildPattern(pattern, bg, fg, width, height) {
  if (!pattern) return null;
  const id = `pat-${pattern}`;
  // Use foreground at very low opacity for subtlety.
  const stroke = safeColor(fg);
  const fill = safeColor(fg);

  switch (pattern) {
    case 'dots': {
      const def = `
    <pattern id="${id}" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.5" fill="${fill}" fill-opacity="0.18"/>
    </pattern>`;
      return { def, overlay: `<rect width="100%" height="100%" fill="url(#${id})"/>` };
    }
    case 'grid': {
      const def = `
    <pattern id="${id}" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${stroke}" stroke-opacity="0.14" stroke-width="1"/>
    </pattern>`;
      return { def, overlay: `<rect width="100%" height="100%" fill="url(#${id})"/>` };
    }
    case 'diagonal': {
      const def = `
    <pattern id="${id}" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="16" stroke="${stroke}" stroke-opacity="0.12" stroke-width="8"/>
    </pattern>`;
      return { def, overlay: `<rect width="100%" height="100%" fill="url(#${id})"/>` };
    }
    case 'cross': {
      const def = `
    <pattern id="${id}" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${stroke}" stroke-opacity="0.10" stroke-width="1"/>
      <path d="M 0 0 L 24 24 M 24 0 L 0 24" fill="none" stroke="${stroke}" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>`;
      return { def, overlay: `<rect width="100%" height="100%" fill="url(#${id})"/>` };
    }
    default:
      return null;
  }
}

/**
 * Build the accessible label for the SVG.
 */
function buildLabel(text, width, height) {
  const normalized = String(text).replace(/\s+/g, ' ').trim();
  if (normalized === `${width} × ${height}`) {
    return `Placeholder image: ${width} by ${height} pixels`;
  }
  return `Placeholder image: ${normalized}`;
}

/**
 * Generate an SVG string.
 *
 * @param {object} options - validated options from parseImageOptions
 * @returns {string} SVG markup
 */
export function generateSvg(options) {
  const {
    width,
    height,
    bg,
    fg,
    text,
    font,
    weight,
    fontSize: preferredFontSize,
    lines: maxLines,
    pattern,
    radius = 0,
    transparent = false,
    align = 'center',
  } = options;

  const bgColor = safeColor(bg);
  const fgColor = safeColor(fg);
  const fontFamily = FONT_FAMILIES[font] || FONT_FAMILIES.system;
  const safeFontFamily = escapeXml(fontFamily);

  const layout = fitText({
    text,
    width,
    height,
    preferredFontSize,
    minFontSize: 6,
    maxLines: maxLines || undefined,
  });

  const { lines, fontSize, lineHeight } = layout;
  const label = buildLabel(text, width, height);
  const safeLabel = escapeXml(label);

  // Vertical positioning: center the text block.
  const totalTextHeight = lines.length * lineHeight;
  const firstLineBaseline = (height - totalTextHeight) / 2 + fontSize * 0.82;

  const anchor = align === 'left' ? 'start' : align === 'right' ? 'end' : 'middle';
  const xPos = align === 'left' ? Math.max(8, Math.round(width * 0.08)) : align === 'right' ? width - Math.max(8, Math.round(width * 0.08)) : width / 2;

  const tspans = lines
    .map((line, index) => {
      const dy = index === 0 ? 0 : lineHeight;
      const y = index === 0 ? firstLineBaseline : undefined;
      const safeLine = escapeSvgText(line === '' ? ' ' : line);
      if (index === 0) {
        return `    <tspan x="${formatNumber(xPos)}" y="${formatNumber(y)}">${safeLine}</tspan>`;
      }
      return `    <tspan x="${formatNumber(xPos)}" dy="${formatNumber(dy)}">${safeLine}</tspan>`;
    })
    .join('\n');

  const patternDef = buildPattern(pattern, bgColor, fgColor, width, height);
  const safeRadius = Math.max(0, Math.min(Number(radius) || 0, Math.min(width, height) / 2));
  const clipDef = safeRadius > 0 ? `\n    <clipPath id="rclip"><rect width="${width}" height="${height}" rx="${formatNumber(safeRadius)}" ry="${formatNumber(safeRadius)}"/></clipPath>` : '';
  const defsBlock = (patternDef || clipDef)
    ? `  <defs>${patternDef ? patternDef.def : ''}${clipDef}\n  </defs>\n`
    : '';
  const patternOverlay = patternDef ? `  ${patternDef.overlay}\n` : '';
  const bgFill = transparent ? 'none' : bgColor;
  const clipAttr = safeRadius > 0 ? ' clip-path="url(#rclip)"' : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${safeLabel}">
  <title>${safeLabel}</title>
${defsBlock}  <g${clipAttr}>
    <rect width="100%" height="100%" fill="${bgFill}"/>
${patternOverlay}    <text
      x="${formatNumber(xPos)}"
      text-anchor="${anchor}"
      font-family="${safeFontFamily}"
      font-size="${formatNumber(fontSize)}"
      font-weight="${escapeXml(String(weight))}"
      fill="${fgColor}"
      dominant-baseline="alphabetic"
    >
${tspans}
    </text>
  </g>
</svg>`;
}

function formatNumber(n) {
  // Avoid long floating point tails in output.
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Generate a small placeholder favicon SVG.
 */
export function generateFaviconSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="SVG Placeholder icon">
  <title>SVG Placeholder</title>
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#1D4ED8"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#g)"/>
  <rect x="14" y="18" width="36" height="28" rx="4" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.95"/>
  <circle cx="24" cy="27" r="3" fill="#FFFFFF" fill-opacity="0.9"/>
  <path d="M18 41 L28 31 L34 36 L39 29 L46 41 Z" fill="#FFFFFF" fill-opacity="0.9"/>
</svg>`;
}
