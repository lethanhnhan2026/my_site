(function () {
  'use strict';

  var mount = document.querySelector('[data-course-info]');
  if (!mount) return;

  function normalizeMarkup(html) {
    return String(html || '')
      .replace(/>\s+/g, '>')
      .replace(/\s+</g, '<')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var nextHtml =
    '<h2 class="info-title">THÔNG TIN HỌC PHẦN</h2>' +
    '<div class="info-item"><span class="info-key">Mã học phần</span><span class="info-val">STAT2001</span></div>' +
    '<div class="info-item"><span class="info-key">Số tín chỉ</span><span class="info-val">3 (42 LT · 3 BT/TL · 90 tự học)</span></div>' +
    '<div class="info-item"><span class="info-key">Học trước</span><span class="info-val">Toán kinh tế — CALC2001</span></div>' +
    '<div class="info-item"><span class="info-key">Ngôn ngữ</span><span class="info-val">Tiếng Việt</span></div>' +
    '<div class="info-item"><span class="info-key">Học kỳ</span><span class="info-val">04/01 – 28/03/2027</span></div>' +
    '<div class="info-item"><span class="info-key">Nghỉ Tết</span><span class="info-val">01/02 – 14/02/2027</span></div>' +
    '<a class="drive-link-btn" href="https://drive.google.com/drive/folders/1MWsn1I62widkCYgxiBtGS6F8Mi5v9zz6" target="_blank" rel="noopener noreferrer">Mở thư mục Drive (Slides)</a>';

  if (normalizeMarkup(mount.innerHTML) !== normalizeMarkup(nextHtml)) {
    mount.innerHTML = nextHtml;
  }
})();
