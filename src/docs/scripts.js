/**
 * Client-side script for the documentation playground.
 * Exported as a string so it can be inlined by the docs page renderer
 * without requiring a separate asset pipeline.
 */
export const CLIENT_SCRIPT = String.raw`(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var form = byId('playground-form');
  var previewImage = byId('preview-image');
  var previewUrl = byId('preview-url');
  var previewMeta = byId('preview-meta');
  var copyUrlBtn = byId('copy-url-btn');
  var copyHtmlBtn = byId('copy-html-btn');
  var copyCssBtn = byId('copy-css-btn');
  var copyStatus = byId('copy-status');
  var resetBtn = byId('reset-btn');

  if (!form || !previewImage || !previewUrl) return;

  function val(id) {
    var el = byId(id);
    return el ? String(el.value).trim() : '';
  }

  function setVal(id, value) {
    var el = byId(id);
    if (el) el.value = value;
  }

  function normalizeHex(value) {
    var v = String(value || '').trim();
    if (!v) return '';
    if (v.charAt(0) !== '#') v = '#' + v;
    return v;
  }

  function buildUrl() {
    var origin = window.location.origin;
    var width = val('f-width') || '800';
    var height = val('f-height') || '450';
    var text = val('f-text');
    var bg = normalizeHex(val('f-bg'));
    var fg = normalizeHex(val('f-fg'));
    var font = val('f-font');
    var weight = val('f-weight');
    var fs = val('f-fs');
    var lines = val('f-lines');
    var pattern = val('f-pattern');
    var radius = val('f-radius');
    var align = val('f-align');

    var params = new URLSearchParams();
    if (bg) params.set('bg', bg.replace('#', ''));
    if (fg) params.set('fg', fg.replace('#', ''));
    if (text) params.set('text', text);
    if (font && font !== 'system') params.set('font', font);
    if (weight && weight !== '600') params.set('weight', weight);
    if (fs) params.set('fs', fs);
    if (lines) params.set('lines', lines);
    if (pattern) params.set('pattern', pattern);
    if (radius) params.set('radius', radius);
    if (align && align !== 'center') params.set('align', align);

    var path = '/' + encodeURIComponent(width) + 'x' + encodeURIComponent(height);
    var query = params.toString();
    return origin + path + (query ? '?' + query : '');
  }

  function updatePreview() {
    var url = buildUrl();
    var width = val('f-width') || '800';
    var height = val('f-height') || '450';
    previewImage.src = url;
    previewImage.width = Math.min(parseInt(width, 10) || 800, 1200);
    previewImage.height = Math.min(parseInt(height, 10) || 450, 1200);
    previewImage.alt = 'Generated placeholder preview: ' + width + ' by ' + height;
    previewUrl.value = url;
    if (previewMeta) {
      previewMeta.textContent = width + ' \u00D7 ' + height + ' \u00B7 SVG';
    }
    clearStatus();
  }

  function showStatus(message, isError) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    copyStatus.style.color = isError ? '#b91c1c' : '#166534';
  }

  function clearStatus() {
    if (copyStatus) copyStatus.textContent = '';
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showStatus(label + ' copied to clipboard.', false);
    } catch (err) {
      showStatus('Could not copy. Please copy manually.', true);
    }
  }

  function syncColorInputs(colorId, textId) {
    var color = byId(colorId);
    var text = byId(textId);
    if (!color || !text) return;
    color.addEventListener('input', function () {
      text.value = color.value.replace('#', '');
      updatePreview();
    });
    text.addEventListener('input', function () {
      var v = normalizeHex(text.value);
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        color.value = v;
      }
      updatePreview();
    });
  }

  var inputs = form.querySelectorAll('input, select');
  for (var i = 0; i < inputs.length; i++) {
    var el = inputs[i];
    if (el.id === 'f-bg' || el.id === 'f-bg-text' || el.id === 'f-fg' || el.id === 'f-fg-text') continue;
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', updatePreview);
  }

  syncColorInputs('f-bg', 'f-bg-text');
  syncColorInputs('f-fg', 'f-fg-text');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    updatePreview();
  });

  if (copyUrlBtn) {
    copyUrlBtn.addEventListener('click', function () { copyText(previewUrl.value, 'URL'); });
  }

  if (copyHtmlBtn) {
    copyHtmlBtn.addEventListener('click', function () {
      var url = previewUrl.value;
      var w = val('f-width') || '800';
      var h = val('f-height') || '450';
      var alt = val('f-text') || ('Placeholder ' + w + ' by ' + h);
      var snippet = '<img src="' + url.replace(/"/g, '&quot;') + '" alt="' + alt.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '" width="' + w + '" height="' + h + '" loading="lazy" />';
      copyText(snippet, 'HTML');
    });
  }

  if (copyCssBtn) {
    copyCssBtn.addEventListener('click', function () {
      var url = previewUrl.value;
      var snippet = '.element {\n  background-image: url("' + url + '");\n  background-size: cover;\n  background-position: center;\n  background-repeat: no-repeat;\n}';
      copyText(snippet, 'CSS');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      setVal('f-width', '800');
      setVal('f-height', '450');
      setVal('f-text', '800 × 450');
      setVal('f-bg', '#e5e7eb');
      setVal('f-bg-text', 'e5e7eb');
      setVal('f-fg', '#374151');
      setVal('f-fg-text', '374151');
      setVal('f-font', 'system');
      setVal('f-weight', '600');
      setVal('f-fs', '');
      setVal('f-lines', '');
      setVal('f-pattern', '');
      setVal('f-radius', '');
      setVal('f-align', 'center');
      updatePreview();
    });
  }

  var copyButtons = document.querySelectorAll('[data-copy-target]');
  for (var j = 0; j < copyButtons.length; j++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-copy-target');
        var target = targetId ? byId(targetId) : null;
        if (!target) return;
        copyText(target.textContent || '', 'Code');
      });
    })(copyButtons[j]);
  }

  updatePreview();
})();`;
