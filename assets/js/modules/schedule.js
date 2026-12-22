(function () {
  'use strict';

  var DATA = window.STAT2001_DATA || {};
  var UTIL = window.STAT2001 || {};
  var container = document.getElementById('scheduleContainer');
  var searchInput = document.getElementById('scheduleSearch');
  var metaEl = document.getElementById('scheduleMeta');
  if (!container) return;

  var STORAGE_KEY = 'stat2001_schedule_class';
  var VALID_FILTERS = { N06: true, N07: true, ALL: true };

  var docsById = {};
  (DATA.officialDocs || []).forEach(function (doc) {
    docsById[doc.id] = doc;
  });

  function escapeHtml(str) {
    return typeof UTIL.escapeHtml === 'function' ? UTIL.escapeHtml(str) : String(str == null ? '' : str);
  }

  function normalizeText(str) {
    return typeof UTIL.normalizeText === 'function'
      ? UTIL.normalizeText(str)
      : String(str == null ? '' : str).toLowerCase().trim();
  }

  function renderMath(root) {
    if (typeof UTIL.renderMath === 'function') {
      UTIL.renderMath(root);
    }
  }

  function readInitialFilter() {
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = (params.get('class') || '').toUpperCase();
      if (VALID_FILTERS[fromUrl]) return fromUrl;
    } catch (_) {
      // Ignore URL parsing errors in legacy browsers
    }
    try {
      var saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (VALID_FILTERS[saved]) return saved;
    } catch (_) {
      // Ignore storage restrictions
    }
    return 'N06';
  }

  function persistFilter(value) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, value);
    } catch (_) {
      // Ignore storage restrictions
    }
    try {
      if (window.history && typeof window.history.replaceState === 'function' && /^https?:$/.test(window.location.protocol)) {
        var url = new URL(window.location.href);
        if (value === 'N06') url.searchParams.delete('class');
        else url.searchParams.set('class', value);
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    } catch (_) {
      // Ignore history API restrictions
    }
  }

  function renderSlides(slides) {
    if (!slides || !slides.length) return '—';
    return slides.map(function (slide) {
      var doc = docsById[slide.id];
      var label = escapeHtml(slide.label);
      if (!doc) return label;
      return '<a href="' + escapeHtml(doc.url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    }).join(' / ');
  }

  function buildScheduleTable(title, rows, queryNorm) {
    var html = '<h3 class="sec-heading">' + escapeHtml(title) + '</h3>';
    html += '<div class="table-wrap"><table class="ocw-table"><thead><tr>' +
      '<th class="center" style="width:44px;">Buổi</th>' +
      '<th class="center" style="width:44px;">Tuần</th>' +
      '<th style="width:155px;">Ngày &amp; Khung giờ</th>' +
      '<th class="center" style="width:74px;">Phòng</th>' +
      '<th class="center" style="width:42px;">Tiết</th>' +
      '<th>Nội dung &amp; Đánh giá</th>' +
      '<th class="center" style="width:82px;">Slide</th>' +
      '</tr></thead><tbody>';

    var shown = 0;
    var total = 0;
    rows.forEach(function (row) {
      if (row.isBreak) {
        if (!queryNorm || normalizeText(row.text).indexOf(queryNorm) !== -1) {
          html += '<tr class="break-row"><td colspan="7" class="center">' + escapeHtml(row.text) + '</td></tr>';
        }
        return;
      }
      total++;
      var slideLabels = (row.slides || []).map(function (s) { return s.label; }).join(' ');
      var hay = normalizeText('buoi ' + row.b + ' ' + row.t + ' ' + row.dt + ' ' + row.rm + ' ' + row.txt + ' ' + slideLabels);
      if (queryNorm && hay.indexOf(queryNorm) === -1) return;
      shown++;
      html += '<tr>' +
        '<td class="center">' + escapeHtml(row.b) + '</td>' +
        '<td class="center">' + escapeHtml(row.t) + '</td>' +
        '<td>' + row.dt + '</td>' +
        '<td class="center nowrap">' + escapeHtml(row.rm) + '</td>' +
        '<td class="center">' + escapeHtml(row.hr) + '</td>' +
        '<td>' + row.txt + '</td>' +
        '<td class="center nowrap">' + renderSlides(row.slides) + '</td>' +
        '</tr>';
    });

    if (shown === 0) {
      html += '<tr><td colspan="7" class="center muted">Không có buổi học nào khớp với từ khóa tìm kiếm.</td></tr>';
    }
    html += '</tbody></table></div>';
    return { html: html, shown: shown, total: total };
  }

  var currentFilter = readInitialFilter();

  function renderSchedule() {
    var rawQuery = searchInput ? searchInput.value : '';
    var queryNorm = normalizeText(rawQuery);
    var out = '';
    var totalShown = 0;
    var totalRows = 0;

    if (currentFilter === 'N06' || currentFilter === 'ALL') {
      var n06 = buildScheduleTable(
        'Lớp N06 — STAT2001-1-2-26(N06) (HCM-304 · 40 SV · Khóa K5 · 15 buổi × 3 tiết = 45 tiết)',
        DATA.scheduleN06 || [],
        queryNorm
      );
      out += n06.html;
      totalShown += n06.shown;
      totalRows += n06.total;
    }
    if (currentFilter === 'N07' || currentFilter === 'ALL') {
      var n07 = buildScheduleTable(
        'Lớp N07 — STAT2001-1-2-26(N07) (HCM-310 · 54 SV · Khóa K5 · 21 buổi = 45 tiết)',
        DATA.scheduleN07 || [],
        queryNorm
      );
      out += n07.html;
      totalShown += n07.shown;
      totalRows += n07.total;
    }

    container.innerHTML = out;
    if (metaEl) {
      metaEl.textContent = queryNorm
        ? 'Tìm thấy ' + totalShown + ' / ' + totalRows + ' buổi học khớp từ khóa.'
        : 'Đang hiển thị ' + totalShown + ' buổi học.';
    }
    renderMath(container);
  }

  function setScheduleFilter(value, shouldPersist) {
    if (!VALID_FILTERS[value]) value = 'N06';
    currentFilter = value;
    document.querySelectorAll('[data-sched]').forEach(function (button) {
      var isActive = button.getAttribute('data-sched') === value;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    if (shouldPersist) persistFilter(value);
    renderSchedule();
  }

  document.querySelectorAll('[data-sched]').forEach(function (button) {
    button.addEventListener('click', function () {
      setScheduleFilter(button.getAttribute('data-sched'), true);
    });
  });

  if (searchInput) {
    var debouncedRender = typeof UTIL.debounce === 'function'
      ? UTIL.debounce(renderSchedule, 100)
      : renderSchedule;
    searchInput.addEventListener('input', debouncedRender);
  }

  setScheduleFilter(currentFilter, false);
})();
