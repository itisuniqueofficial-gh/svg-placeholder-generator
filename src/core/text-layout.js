/**
 * Text layout and wrapping for SVG placeholders.
 * Uses a simple heuristic based on average character width.
 */

const AVG_CHAR_WIDTH_RATIO = 0.58; // average glyph width relative to font size
const LINE_HEIGHT_RATIO = 1.25;

/**
 * Normalize text: unify line breaks, trim trailing spaces per line,
 * but preserve intentional blank lines only as single separators.
 */
export function normalizeText(text) {
  return String(text).replace(/\r\n?/g, '\n');
}

/**
 * Split text into words while preserving explicit newlines.
 * Returns an array of tokens where '\n' represents a hard break.
 */
function tokenize(text) {
  const tokens = [];
  const lines = normalizeText(text).split('\n');
  lines.forEach((line, index) => {
    const words = line.split(/\s+/).filter(Boolean);
    tokens.push(...words);
    if (index < lines.length - 1) tokens.push('\n');
  });
  return tokens;
}

/**
 * Break a single long word into chunks that fit the max chars per line.
 */
function breakLongWord(word, maxChars) {
  if (word.length <= maxChars) return [word];
  const parts = [];
  let i = 0;
  while (i < word.length) {
    parts.push(word.slice(i, i + maxChars));
    i += maxChars;
  }
  return parts;
}

/**
 * Wrap text into lines that fit within maxWidth at the given font size.
 *
 * @param {string} text
 * @param {object} opts
 * @param {number} opts.maxWidth - available width in px
 * @param {number} opts.fontSize - font size in px
 * @param {number} opts.maxLines - maximum number of lines
 * @returns {string[]} lines
 */
export function wrapText(text, { maxWidth, fontSize, maxLines }) {
  const safeMaxWidth = Math.max(1, maxWidth);
  const safeFontSize = Math.max(1, fontSize);
  const maxChars = Math.max(1, Math.floor(safeMaxWidth / (safeFontSize * AVG_CHAR_WIDTH_RATIO)));
  const limitLines = Math.max(1, maxLines || 1);

  const tokens = tokenize(text);
  if (tokens.length === 0) return [''];

  const lines = [];
  let current = '';

  const pushLine = (line) => {
    lines.push(line);
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === '\n') {
      pushLine(current);
      current = '';
      if (lines.length >= limitLines) break;
      continue;
    }

    const parts = breakLongWord(token, maxChars);
    for (let p = 0; p < parts.length; p++) {
      const part = parts[p];
      if (current === '') {
        current = part;
        continue;
      }
      const candidate = `${current} ${part}`;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        pushLine(current);
        current = part;
        if (lines.length >= limitLines) break;
      }
    }
    if (lines.length >= limitLines) break;
  }

  if (lines.length < limitLines && current !== '') {
    pushLine(current);
  }

  // If we hit the line limit but there are leftover tokens, add ellipsis.
  const totalRenderedChars = lines.join(' ').length;
  const totalSourceChars = normalizeText(text).replace(/\s+/g, ' ').trim().length;
  if (lines.length >= limitLines && totalRenderedChars < totalSourceChars) {
    const last = lines[limitLines - 1] ?? '';
    lines[limitLines - 1] = ellipsize(last, maxChars);
  }

  return lines.slice(0, limitLines).map((l) => l.trimEnd());
}

function ellipsize(line, maxChars) {
  if (maxChars <= 1) return '…';
  const trimmed = line.trimEnd();
  if (trimmed.length <= maxChars - 1) return `${trimmed}…`;
  return `${trimmed.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

/**
 * Compute a font size that fits the text within the given box.
 * Starts from the preferred size and shrinks until it fits or hits minSize.
 */
export function fitText({
  text,
  width,
  height,
  preferredFontSize,
  minFontSize = 6,
  maxLines,
  paddingRatio = 0.1,
}) {
  const horizontalPadding = Math.max(8, Math.round(width * paddingRatio));
  const verticalPadding = Math.max(8, Math.round(height * paddingRatio));
  const maxWidth = Math.max(1, width - horizontalPadding * 2);
  const maxHeight = Math.max(1, height - verticalPadding * 2);

  let fontSize = preferredFontSize;
  let lines = wrapText(text, { maxWidth, fontSize, maxLines: maxLines || 99 });

  while (fontSize > minFontSize) {
    const lineHeight = fontSize * LINE_HEIGHT_RATIO;
    const totalHeight = lines.length * lineHeight;
    const longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
    const estimatedWidth = longest * fontSize * AVG_CHAR_WIDTH_RATIO;
    if (totalHeight <= maxHeight && estimatedWidth <= maxWidth) break;
    fontSize -= 1;
    lines = wrapText(text, { maxWidth, fontSize, maxLines: maxLines || 99 });
  }

  // Apply an explicit maxLines cap after fitting (so we don't shrink unnecessarily).
  if (maxLines && lines.length > maxLines) {
    lines = wrapText(text, { maxWidth, fontSize, maxLines });
  }

  // If still too tall (very constrained box), trim lines.
  const lineHeight = fontSize * LINE_HEIGHT_RATIO;
  const maxFittingLines = Math.max(1, Math.floor(maxHeight / lineHeight));
  if (lines.length > maxFittingLines) {
    const trimmed = lines.slice(0, maxFittingLines);
    const last = trimmed[trimmed.length - 1] ?? '';
    const maxChars = Math.max(1, Math.floor(maxWidth / (fontSize * AVG_CHAR_WIDTH_RATIO)));
    trimmed[trimmed.length - 1] = ellipsize(last, maxChars);
    lines = trimmed;
  }

  return {
    lines,
    fontSize,
    lineHeight: fontSize * LINE_HEIGHT_RATIO,
    box: { maxWidth, maxHeight, horizontalPadding, verticalPadding },
  };
}

export function getLineHeight(fontSize) {
  return fontSize * LINE_HEIGHT_RATIO;
}
