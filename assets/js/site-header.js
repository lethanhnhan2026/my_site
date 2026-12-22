(function () {
  'use strict';

  var mount = document.querySelector('[data-site-header]');
  if (!mount) return;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeMarkup(html) {
    return String(html || '')
      .replace(/>\s+/g, '>')
      .replace(/\s+</g, '<')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var homeHref = mount.getAttribute('data-site-home') || 'index.html';
  var crumbAttr = mount.getAttribute('data-site-crumb');
  var crumbHtml = '';

  if (crumbAttr) {
    var items = crumbAttr.split(';').map(function (item) {
      var parts = item.split('|');
      return {
        label: (parts[0] || '').trim(),
        href: (parts[1] || '').trim()
      };
    }).filter(function (item) { return item.label; });

    if (items.length) {
      crumbHtml = '<nav class="breadcrumb" aria-label="Đường dẫn"><ol>' +
        items.map(function (item, idx) {
          var isLast = idx === items.length - 1;
          var label = escapeHtml(item.label);
          if (item.href && !isLast) {
            return '<li><a href="' + escapeHtml(item.href) + '">' + label + '</a></li>';
          }
          return '<li><span' + (isLast ? ' aria-current="page"' : '') + '>' + label + '</span></li>';
        }).join('') +
        '</ol></nav>';
    }
  }

  var nextHtml =
    '<div class="masthead-inner">' +
      '<h1 class="course-title"><a href="' + escapeHtml(homeHref) + '">Trang Học Liệu</a></h1>' +
      '<p class="course-subtitle">Lê Thanh Nhàn</p>' +
      crumbHtml +
    '</div>';

  if (normalizeMarkup(mount.innerHTML) !== normalizeMarkup(nextHtml)) {
    mount.innerHTML = nextHtml;
  }
})();
