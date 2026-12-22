(function () {
  'use strict';

  var form = document.getElementById('pretestForm');
  var scoreBanner = document.getElementById('quizScoreBanner');
  var progressEl = document.getElementById('quizProgress');
  var gradeButton = document.getElementById('gradePretestBtn');
  var resetButton = document.getElementById('resetPretestBtn');
  if (!form) return;

  var STORAGE_KEY = 'stat2001_pretest_draft_v1';

  function renderMath(root) {
    if (window.STAT2001 && typeof window.STAT2001.renderMath === 'function') {
      window.STAT2001.renderMath(root);
    }
  }

  function setQuizFb(id, statusClass, title, body) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    el.className = 'quiz-fb ' + statusClass;
    el.innerHTML = '<strong>' + title + '</strong> <span>' + body + '</span>';
    renderMath(el);
  }

  function getRadio(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function getSelect(name) {
    var el = form.querySelector('select[name="' + name + '"]');
    return el ? el.value : '';
  }

  function getChecks(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (el) { return el.value; })
      .sort()
      .join(',');
  }

  function formatScore(value) {
    return value.toFixed(2).replace('.', ',');
  }

  function countAnsweredQuestions() {
    var answered = 0;
    if (getRadio('q1')) answered++;
    if (getRadio('q2')) answered++;
    if (getRadio('q3')) answered++;
    if (getRadio('q4')) answered++;
    if (['q5a', 'q5b', 'q5c', 'q5d'].every(function (k) { return !!getRadio(k); })) answered++;
    if (['q6a', 'q6b', 'q6c', 'q6d'].every(function (k) { return !!getRadio(k); })) answered++;
    if (['q7_1', 'q7_2', 'q7_3', 'q7_4'].every(function (k) { return !!getSelect(k); })) answered++;
    if (['q8_1', 'q8_2', 'q8_3', 'q8_4'].every(function (k) { return !!getSelect(k); })) answered++;
    if (getChecks('q9')) answered++;
    if (getChecks('q10')) answered++;
    return answered;
  }

  function updateProgress() {
    if (!progressEl) return;
    var answered = countAnsweredQuestions();
    progressEl.innerHTML =
      '<span>Tiến độ làm bài: <strong>' + answered + ' / 10 câu</strong> đã trả lời</span>' +
      '<span>Tự lưu tạm trên trình duyệt trong phiên hiện tại</span>';
  }

  function saveDraft() {
    try {
      var draft = { radios: {}, selects: {}, checks: {} };
      ['q1', 'q2', 'q3', 'q4', 'q5a', 'q5b', 'q5c', 'q5d', 'q6a', 'q6b', 'q6c', 'q6d'].forEach(function (name) {
        var val = getRadio(name);
        if (val) draft.radios[name] = val;
      });
      ['q7_1', 'q7_2', 'q7_3', 'q7_4', 'q8_1', 'q8_2', 'q8_3', 'q8_4'].forEach(function (name) {
        var val = getSelect(name);
        if (val) draft.selects[name] = val;
      });
      ['q9', 'q10'].forEach(function (name) {
        var val = getChecks(name);
        if (val) draft.checks[name] = val.split(',');
      });
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
  }

  function restoreDraft() {
    try {
      var raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var draft = JSON.parse(raw);
      if (!draft || typeof draft !== 'object') return;

      Object.keys(draft.radios || {}).forEach(function (name) {
        var input = form.querySelector('input[type="radio"][name="' + name + '"][value="' + draft.radios[name] + '"]');
        if (input) input.checked = true;
      });
      Object.keys(draft.selects || {}).forEach(function (name) {
        var select = form.querySelector('select[name="' + name + '"]');
        if (select) select.value = draft.selects[name];
      });
      Object.keys(draft.checks || {}).forEach(function (name) {
        (draft.checks[name] || []).forEach(function (val) {
          var box = form.querySelector('input[type="checkbox"][name="' + name + '"][value="' + val + '"]');
          if (box) box.checked = true;
        });
      });
    } catch (_) {
      // Ignore corrupted or unavailable draft storage
    }
  }

  function gradePretest() {
    var total = 0;

    // Q1
    var ok1 = getRadio('q1') === 'D';
    if (ok1) total += 1;
    setQuizFb('fb1', ok1 ? 'ok' : 'err', ok1 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: D (20). Với 7 số: \(Q_2 = 8,\; Q_1 = 6,\; Q_3 = 10 \Rightarrow \Delta Q = 4\). Ngưỡng trên: \(10 + 1{,}5 \times 4 = 16 \lt 20\).`);

    // Q2
    var ok2 = getRadio('q2') === 'B';
    if (ok2) total += 1;
    setQuizFb('fb2', ok2 ? 'ok' : 'err', ok2 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: B (5,2 giờ). Giá trị đại diện lần lượt là 3, 5, 7 nên \(\bar{x} = \dfrac{2 \cdot 3 + 5 \cdot 5 + 3 \cdot 7}{10} = \dfrac{52}{10} = 5{,}2\).`);

    // Q3
    var ok3 = getRadio('q3') === 'C';
    if (ok3) total += 1;
    setQuizFb('fb3', ok3 ? 'ok' : 'err', ok3 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: C (0,80). Dùng biến cố đối: \(1 - (1 - 0{,}6)(1 - 0{,}5) = 1 - 0{,}20 = 0{,}80\).`);

    // Q4
    var ok4 = getRadio('q4') === 'B';
    if (ok4) total += 1;
    setQuizFb('fb4', ok4 ? 'ok' : 'err', ok4 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: B (0,25). Gọi \(L\) là biến cố sản phẩm bị lỗi: \(P(L) = 0{,}5 \cdot 0{,}02 + 0{,}5 \cdot 0{,}06 = 0{,}04\). Do đó \(P(\text{NCC I} \mid L) = \dfrac{0{,}5 \cdot 0{,}02}{0{,}04} = \dfrac{0{,}01}{0{,}04} = 0{,}25\).`);

    // Q5 (0.25 per sub-item)
    var key5 = { q5a: 'T', q5b: 'T', q5c: 'F', q5d: 'T' };
    var correct5 = 0;
    Object.keys(key5).forEach(function (key) {
      if (getRadio(key) === key5[key]) correct5++;
    });
    total += correct5 * 0.25;
    setQuizFb('fb5', correct5 === 4 ? 'ok' : 'err', 'Đúng ' + correct5 + '/4 ý (+' + formatScore(correct5 * 0.25) + ').',
      String.raw`Đáp án: a) Đúng, b) Đúng, c) Sai, d) Đúng. Lưu ý chuyển tiếp sang STAT2001 (bậc đại học): phương sai mẫu không chệch chia cho \(n - 1\) thay vì chia cho \(n\) như SGK THPT.`);

    // Q6 (0.25 per sub-item)
    var key6 = { q6a: 'T', q6b: 'F', q6c: 'T', q6d: 'F' };
    var correct6 = 0;
    Object.keys(key6).forEach(function (key) {
      if (getRadio(key) === key6[key]) correct6++;
    });
    total += correct6 * 0.25;
    setQuizFb('fb6', correct6 === 4 ? 'ok' : 'err', 'Đúng ' + correct6 + '/4 ý (+' + formatScore(correct6 * 0.25) + ').',
      String.raw`Đáp án: a) Đúng, b) Sai, c) Đúng, d) Sai. Hai biến cố xung khắc có \(P(A \cap B) = 0\) nên không độc lập khi \(P(A), P(B) \gt 0\).`);

    // Q7 (0.25 per pair)
    var key7 = { q7_1: 'C', q7_2: 'A', q7_3: 'D', q7_4: 'B' };
    var correct7 = 0;
    Object.keys(key7).forEach(function (key) {
      if (getSelect(key) === key7[key]) correct7++;
    });
    total += correct7 * 0.25;
    setQuizFb('fb7', correct7 === 4 ? 'ok' : 'err', 'Đúng ' + correct7 + '/4 cặp (+' + formatScore(correct7 * 0.25) + ').',
      'Đáp án: 1–C, 2–A, 3–D, 4–B.');

    // Q8 (0.25 per pair)
    var key8 = { q8_1: 'B', q8_2: 'C', q8_3: 'D', q8_4: 'A' };
    var correct8 = 0;
    Object.keys(key8).forEach(function (key) {
      if (getSelect(key) === key8[key]) correct8++;
    });
    total += correct8 * 0.25;
    setQuizFb('fb8', correct8 === 4 ? 'ok' : 'err', 'Đúng ' + correct8 + '/4 cặp (+' + formatScore(correct8 * 0.25) + ').',
      'Đáp án: 1–B, 2–C, 3–D, 4–A.');

    // Q9 (exact match multi-select)
    var ok9 = getChecks('q9') === 'A,B,D';
    if (ok9) total += 1;
    setQuizFb('fb9', ok9 ? 'ok' : 'err', ok9 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: A, B, D. Ta có \(R = 40 - 10 = 30\); \(\bar{x} = \dfrac{4 \cdot 15 + 10 \cdot 25 + 6 \cdot 35}{20} = 26\); nhóm chứa \(M_e\) và \(M_o\) đều là \([20; 30)\).`);

    // Q10 (exact match multi-select)
    var ok10 = getChecks('q10') === 'A,B,D';
    if (ok10) total += 1;
    setQuizFb('fb10', ok10 ? 'ok' : 'err', ok10 ? 'Đúng (+1,00).' : 'Chưa đúng (0,00).',
      String.raw`Đáp án: A, B, D. C sai vì nếu A, B xung khắc thì \(P(A \mid B) = 0\); E sai vì tổng xác suất các nhánh tại mỗi nút luôn bằng \(1\).`);

    if (scoreBanner) {
      var answered = countAnsweredQuestions();
      var missingNote = answered < 10
        ? ' <span class="muted">(Đã hoàn thành ' + answered + '/10 câu.)</span>'
        : '';
      var comment = total >= 8
        ? 'Nền tảng THPT vững vàng, sẵn sàng bước vào STAT2001.'
        : total >= 5
          ? 'Đạt yêu cầu cơ bản; nên xem lại các câu chưa đúng trước Buổi 2.'
          : 'Khuyến nghị ôn lại phần thống kê mô tả và xác suất cơ bản trong tuần đầu.';

      scoreBanner.hidden = false;
      scoreBanner.setAttribute('tabindex', '-1');
      scoreBanner.innerHTML = '<strong>Kết quả: ' + formatScore(total) + ' / 10,00 điểm.</strong> ' + comment + missingNote;

      var bannerTop = scoreBanner.getBoundingClientRect().top +
        (window.pageYOffset || document.documentElement.scrollTop || 0) - 12;
      window.scrollTo({ top: Math.max(0, bannerTop), behavior: 'auto' });
      scoreBanner.focus({ preventScroll: true });
    }
  }

  function resetPretest() {
    form.reset();
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Ignore storage errors
    }
    if (scoreBanner) {
      scoreBanner.hidden = true;
      scoreBanner.innerHTML = '';
    }
    for (var i = 1; i <= 10; i++) {
      var fb = document.getElementById('fb' + i);
      if (fb) {
        fb.hidden = true;
        fb.className = 'quiz-fb';
        fb.innerHTML = '';
      }
    }
    updateProgress();
  }

  form.addEventListener('change', function () {
    saveDraft();
    updateProgress();
  });

  if (gradeButton) gradeButton.addEventListener('click', gradePretest);
  if (resetButton) resetButton.addEventListener('click', resetPretest);

  restoreDraft();
  updateProgress();
})();
