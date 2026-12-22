(function () {
  'use strict';

  var data = window.STAT2001_DATA || {};
  var util = window.STAT2001 || {};
  var courses = data.courses || [];

  var tableBody = document.getElementById('coursesTableBody');
  var detailsContainer = document.getElementById('courseDetails');
  if (!tableBody || !detailsContainer) return;

  function escapeHtml(str) {
    return typeof util.escapeHtml === 'function' ? util.escapeHtml(str) : String(str == null ? '' : str);
  }

  function renderTable() {
    if (!courses.length) {
      tableBody.innerHTML = '<tr><td colspan="5" class="center muted">Chưa có học phần nào được thêm.</td></tr>';
      return;
    }
    tableBody.innerHTML = courses.map(function (course) {
      return '<tr>' +
        '<td class="nowrap"><strong>' + escapeHtml(course.code) + '</strong></td>' +
        '<td><strong>' + escapeHtml(course.name) + '</strong><br><span class="muted">' + escapeHtml(course.nameEn) + '</span></td>' +
        '<td style="min-width:95px;">' + escapeHtml(course.credits) + '<br><span class="muted">' + escapeHtml(course.creditsDetail) + '</span></td>' +
        '<td class="nowrap">' + escapeHtml(course.term) + '<br><span class="muted">' + escapeHtml(course.termDetail) + '</span></td>' +
        '<td class="nowrap"><a href="' + escapeHtml(course.url) + '">Mở học phần</a></td>' +
        '</tr>';
    }).join('');
  }

  function renderDetails() {
    detailsContainer.innerHTML = courses.map(function (course) {
      var html = '<section class="course-block" id="course-' + escapeHtml(course.code) + '">' +
        '<div class="module-kicker">' + escapeHtml(course.term) + ' &middot; ' + escapeHtml(course.code) + '</div>' +
        '<h4 class="course-block-title">' + escapeHtml(course.name) + '</h4>' +
        '<p class="course-block-subtitle">' + escapeHtml(course.nameEn) + ' &middot; ' + escapeHtml(course.credits) + '</p>' +
        '<p class="prose">' + escapeHtml(course.description) + '</p>';

      if (course.modules && course.modules.length) {
        html += '<div class="module-grid">' + course.modules.map(function (module) {
          return '<a class="module-tile" href="' + escapeHtml(module.href) + '">' +
            '<div class="module-kicker">' + escapeHtml(module.kicker) + '</div>' +
            '<h4 class="module-title">' + escapeHtml(module.title) + '</h4>' +
            '<p class="module-desc">' + escapeHtml(module.desc) + '</p>' +
            '</a>';
        }).join('') + '</div>';
      }

      html += '</section>';
      return html;
    }).join('');

    if (typeof util.renderMath === 'function') {
      util.renderMath(detailsContainer);
    }
  }

  function renderTeaching() {
    renderTable();
    renderDetails();
  }

  window.STAT2001 = Object.assign(window.STAT2001 || {}, {
    renderTeaching: renderTeaching
  });

  renderTeaching();
})();
