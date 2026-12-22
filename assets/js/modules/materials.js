(function () {
  'use strict';

  var DATA = window.STAT2001_DATA || {};
  var UTIL = window.STAT2001 || {};
  var docs = DATA.officialDocs || [];
  var tbody = document.getElementById('officialDocsBody');
  var searchInput = document.getElementById('docSearch');
  var metaEl = document.getElementById('docMeta');
  if (!tbody) return;

  var currentFilter = 'ALL';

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

  function renderOfficialDocs() {
    var queryNorm = normalizeText(searchInput ? searchInput.value : '');
    var html = '';
    var count = 0;
    var eligible = 0;

    docs.forEach(function (doc) {
      if (currentFilter !== 'ALL' && doc.cat !== currentFilter) return;
      eligible++;
      var hay = normalizeText(doc.section + ' ' + doc.name + ' ' + doc.desc + ' ' + doc.fmt);
      if (queryNorm && hay.indexOf(queryNorm) === -1) return;
      count++;
      html += '<tr>' +
        '<td class="nowrap"><strong>' + escapeHtml(doc.section) + '</strong></td>' +
        '<td><a href="' + escapeHtml(doc.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(doc.name) + '</a></td>' +
        '<td>' + doc.desc + '</td>' +
        '<td class="nowrap muted">' + escapeHtml(doc.fmt) + '</td>' +
        '</tr>';
    });

    if (count === 0) {
      html = '<tr><td colspan="4" class="center muted">Không tìm thấy tài liệu phù hợp.</td></tr>';
    }
    tbody.innerHTML = html;
    if (metaEl) {
      metaEl.textContent = queryNorm
        ? 'Tìm thấy ' + count + ' / ' + eligible + ' tài liệu khớp từ khóa.'
        : 'Đang hiển thị ' + count + ' / ' + docs.length + ' tài liệu chính thức.';
    }
    renderMath(tbody);
  }

  function setDocFilter(value) {
    currentFilter = value || 'ALL';
    document.querySelectorAll('[data-doccat]').forEach(function (button) {
      var isActive = button.getAttribute('data-doccat') === currentFilter;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    renderOfficialDocs();
  }

  document.querySelectorAll('[data-doccat]').forEach(function (button) {
    button.addEventListener('click', function () {
      setDocFilter(button.getAttribute('data-doccat'));
    });
  });

  if (searchInput) {
    var debouncedRender = typeof UTIL.debounce === 'function'
      ? UTIL.debounce(renderOfficialDocs, 100)
      : renderOfficialDocs;
    searchInput.addEventListener('input', debouncedRender);
  }

  setDocFilter(currentFilter);
})();
