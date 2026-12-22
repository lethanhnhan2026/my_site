(function () {
  'use strict';

  var mount = document.querySelector('[data-site-footer]');
  if (!mount) return;

  var nextHtml =
    '<div class="footer-inner">' +
      '&copy; 2026&ndash;2027 Lê Thanh Nhàn &middot; Khoa Đại Cương, Trường Đại học CMC' +
    '</div>';

  if (mount.innerHTML.trim() !== nextHtml) {
    mount.innerHTML = nextHtml;
  }
})();
