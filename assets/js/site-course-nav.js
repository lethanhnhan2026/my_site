(function () {
  'use strict';

  var mount = document.querySelector('[data-course-nav]');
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

  var items = [
    { id: 'overview', href: 'index.html', label: 'Tổng quan' },
    { id: 'syllabus', href: 'syllabus.html', label: 'Đề cương' },
    { id: 'schedule', href: 'schedule.html', label: 'Lịch giảng dạy' },
    { id: 'materials', href: 'materials.html', label: 'Tài liệu chính thức' },
    { id: 'resources', href: 'resources.html', label: 'Tài liệu bổ trợ' },
    { id: 'pretest', href: 'pretest.html', label: 'Kiểm tra đầu vào' },
    { id: 'calculator', href: 'calculator.html', label: 'Công cụ tính toán' },
    { id: 'note', href: 'note.html', label: 'Ghi chú' }
  ];

  var activeId = mount.getAttribute('data-active');
  if (!activeId) {
    var current = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    items.forEach(function (item) {
      if (item.href.toLowerCase() === current) activeId = item.id;
    });
    if (!activeId) activeId = 'overview';
  }

  var listHtml = items.map(function (item) {
    var currentAttr = item.id === activeId ? ' aria-current="page"' : '';
    return '<li><a class="nav-link" href="' + escapeHtml(item.href) + '"' + currentAttr + '>' + escapeHtml(item.label) + '</a></li>';
  }).join('');

  var nextHtml = '<ul class="nav-list">' + listHtml + '</ul>' +
    '<button type="button" class="print-btn" data-print="">In trang này</button>';

  if (normalizeMarkup(mount.innerHTML) !== normalizeMarkup(nextHtml)) {
    mount.innerHTML =
      '<ul class="nav-list">' + listHtml + '</ul>' +
      '<button type="button" class="print-btn" data-print>In trang này</button>';
  }
})();
