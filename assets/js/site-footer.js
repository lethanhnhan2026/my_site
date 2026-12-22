(function () {
  'use strict';

  var mount = document.querySelector('[data-site-footer]');
  if (!mount) return;

  function normalizeMarkup(html) {
    return String(html || '')
      .replace(/>\s+/g, '>')
      .replace(/\s+</g, '<')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var nextHtml =
    '<div class="footer-inner">' +
      '© 2026–2027 Lê Thanh Nhàn · Khoa Đại Cương, Trường Đại học CMC' +
    '</div>';

  if (normalizeMarkup(mount.innerHTML) !== normalizeMarkup(nextHtml)) {
    mount.innerHTML = nextHtml;
  }
})();
