/**
 * Escaping helpers for SVG/XML and HTML contexts.
 * Always escape user-controlled values before embedding in markup.
 */

const XML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

const XML_ESCAPE_RE = /[&<>"']/g;

export function escapeXml(value) {
  return String(value).replace(XML_ESCAPE_RE, (ch) => XML_ESCAPE_MAP[ch]);
}

/**
 * Escape text for safe inclusion inside an SVG <text>/<tspan> node.
 * Also strips control characters (except tab/newline) that are not useful in SVG.
 */
export function escapeSvgText(value) {
  const cleaned = String(value).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return escapeXml(cleaned);
}

export function escapeHtml(value) {
  return escapeXml(value);
}

/**
 * Escape a string for safe embedding inside a JavaScript string literal
 * in an inline <script> block. JSON.stringify is used as the base.
 */
export function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
