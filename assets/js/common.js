(function () {
  'use strict';

  var HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return HTML_ESCAPE_MAP[ch];
    });
  }

  function stripHtml(value) {
    return String(value == null ? '' : value)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&middot;/gi, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&ndash;|&mdash;/gi, ' ')
      .replace(/\\(?:mathrm|text|displaystyle|left|right|frac|dfrac|sum|bar|hat|overline)\b/g, ' ')
      .replace(/[\\{}()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeText(value) {
    var plain = stripHtml(value).toLowerCase();
    if (typeof plain.normalize === 'function') {
      plain = plain.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return plain.replace(/\u0111/g, 'd').replace(/\s+/g, ' ').trim();
  }

  function debounce(fn, delay) {
    var timer = null;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, delay || 120);
    };
  }

  var MATH_OPTIONS = {
    delimiters: [
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true }
    ],
    throwOnError: false,
    strict: 'ignore',
    errorColor: '#8b2635',
    ignoredClasses: ['no-math']
  };

  function renderMath(root) {
    if (typeof window.renderMathInElement !== 'function') return;
    var target = root || document.body;
    if (!target) return;
    window.renderMathInElement(target, MATH_OPTIONS);
  }

  window.STAT2001 = Object.assign(window.STAT2001 || {}, {
    escapeHtml: escapeHtml,
    stripHtml: stripHtml,
    normalizeText: normalizeText,
    debounce: debounce,
    renderMath: renderMath
  });

  function initCommon() {
    renderMath(document.body);
    document.querySelectorAll('[data-print]').forEach(function (button) {
      button.addEventListener('click', function () {
        window.print();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCommon);
  } else {
    initCommon();
  }
})();
