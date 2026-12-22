(function () {
  'use strict';

  var UTIL = window.STAT2001 || {};
  var input = document.getElementById('calcInput');
  var errorEl = document.getElementById('calcErr');
  var statusEl = document.getElementById('calcStatus');
  var noteEl = document.getElementById('calcNote');
  var boxArea = document.getElementById('boxplotArea');
  var tableWrap = document.getElementById('calcTableWrap');
  var copyBtn = document.getElementById('copyCalculatorBtn');
  if (!input || !errorEl || !boxArea || !tableWrap) return;

  var STRICT_NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
  var lastCopyText = '';

  function escapeHtml(str) {
    return typeof UTIL.escapeHtml === 'function'
      ? UTIL.escapeHtml(str)
      : String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
  }

  function renderMath(root) {
    if (typeof UTIL.renderMath === 'function') {
      UTIL.renderMath(root);
    }
  }

  function parseNumericInput(raw) {
    var normalized = String(raw || '').replace(/[\u2212\u2013]/g, '-').trim();
    if (!normalized) return { nums: [], invalid: [] };

    // Support semicolon/newline/tab-separated Vietnamese decimal commas (e.g. "5,2; 6,4; 7,1")
    var hasStrongSep = /[;\t\r\n]/.test(normalized);
    var rawTokens;
    var useDecimalComma = false;

    if (hasStrongSep) {
      var candidateTokens = normalized.split(/[;\t\r\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var looksLikeViDecimal = candidateTokens.some(function (t) { return /^[+-]?\d+,\d+$/.test(t); });
      var hasMultiComma = candidateTokens.some(function (t) { return (t.match(/,/g) || []).length > 1; });
      if (looksLikeViDecimal && !hasMultiComma) {
        useDecimalComma = true;
        rawTokens = candidateTokens;
      }
    }

    if (!rawTokens) {
      rawTokens = normalized.split(/[\s,;]+/).filter(Boolean);
    }

    var nums = [];
    var invalid = [];
    rawTokens.forEach(function (tok) {
      var cleaned = useDecimalComma ? tok.replace(',', '.') : tok;
      if (STRICT_NUM_RE.test(cleaned)) {
        var val = Number(cleaned);
        if (isFinite(val)) {
          nums.push(val);
          return;
        }
      }
      invalid.push(tok);
    });

    return { nums: nums, invalid: invalid };
  }

  function medianSorted(arr) {
    var len = arr.length;
    if (len === 0) return NaN;
    var mid = Math.floor(len / 2);
    if (len % 2 === 1) return arr[mid];
    return (arr[mid - 1] + arr[mid]) / 2;
  }

  function computeModes(sorted) {
    var freq = Object.create(null);
    var maxFreq = 0;
    sorted.forEach(function (v) {
      var key = String(v);
      freq[key] = (freq[key] || 0) + 1;
      if (freq[key] > maxFreq) maxFreq = freq[key];
    });
    if (maxFreq <= 1) return { values: [], freq: 1 };
    var modes = [];
    Object.keys(freq).forEach(function (key) {
      if (freq[key] === maxFreq) modes.push(Number(key));
    });
    modes.sort(function (a, b) { return a - b; });
    return { values: modes, freq: maxFreq };
  }

  function fmtNum(value) {
    if (!isFinite(value)) return '—';
    return Number(value.toFixed(4)).toString().replace('.', ',');
  }

  function fmtLabel(value) {
    if (!isFinite(value)) return '—';
    return Number(value.toFixed(2)).toString().replace('.', ',');
  }

  function niceStep(range, targetTicks) {
    var raw = range / (targetTicks || 5);
    if (!isFinite(raw) || raw <= 0) raw = 1;
    var magnitude = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var residual = raw / magnitude;
    var factor;
    if (residual <= 1) factor = 1;
    else if (residual <= 2) factor = 2;
    else if (residual <= 2.5) factor = 2.5;
    else if (residual <= 5) factor = 5;
    else factor = 10;
    return factor * magnitude;
  }

  function buildTicks(minVal, maxVal, targetTicks) {
    var span = maxVal - minVal;
    var pad = span > 0 ? span * 0.06 : Math.max(1, Math.abs(minVal) * 0.1);
    var roughMin = minVal - pad;
    var roughMax = maxVal + pad;
    var step = niceStep(roughMax - roughMin, targetTicks || 5);
    var tickMin = Math.floor(roughMin / step) * step;
    var tickMax = Math.ceil(roughMax / step) * step;
    if (tickMax <= tickMin) {
      tickMin -= step;
      tickMax += step;
    }
    var ticks = [];
    for (var value = tickMin; value <= tickMax + step * 1e-9; value += step) {
      ticks.push(Number(value.toFixed(10)));
    }
    if (!ticks.length) ticks = [tickMin, tickMax];
    return { min: tickMin, max: tickMax, ticks: ticks };
  }

  function drawBoxplotSVG(sorted, q1, med, q3, mean, lowFence, highFence, outliers) {
    var minVal = sorted[0];
    var maxVal = sorted[sorted.length - 1];
    var inliers = sorted.filter(function (v) { return v >= lowFence && v <= highFence; });
    var wLow = inliers.length ? inliers[0] : minVal;
    var wHigh = inliers.length ? inliers[inliers.length - 1] : maxVal;

    var W = 680;
    var H = 198;
    var padL = 52;
    var padR = 28;
    var plotW = W - padL - padR;
    var axis = buildTicks(minVal, maxVal, 5);
    var dMin = axis.min;
    var dMax = axis.max;
    var denom = dMax - dMin || 1;

    function xPos(v) {
      return padL + ((v - dMin) / denom) * plotW;
    }

    var yMid = 86;
    var yBoxTop = 66;
    var yBoxBot = 106;
    var yStrip = 130;
    var yAxis = 152;

    var xWLow = xPos(wLow);
    var xWHigh = xPos(wHigh);
    var xQ1 = xPos(q1);
    var xMed = xPos(med);
    var xQ3 = xPos(q3);
    var xMean = xPos(mean);

    var outlierText = outliers.length ? outliers.map(fmtNum).join(', ') : 'không có';
    var ariaLabel = escapeHtml(
      'Biểu đồ hộp Boxplot: Q1 = ' + fmtNum(q1) +
      ', trung vị = ' + fmtNum(med) +
      ', Q3 = ' + fmtNum(q3) +
      ', trung bình = ' + fmtNum(mean) +
      ', giá trị ngoại lai = ' + outlierText + '.'
    );

    var svg = '<div class="chart-head">' +
      '<div class="chart-title">Biểu đồ hộp (Boxplot) kết hợp phân bố điểm dữ liệu</div>' +
      '<div class="chart-legend" aria-hidden="true">' +
        '<span class="legend-item"><span class="legend-box"></span>Khoảng tứ phân vị</span>' +
        '<span class="legend-item"><span class="legend-median"></span>Trung vị</span>' +
        '<span class="legend-item"><span class="legend-mean"></span>Trung bình</span>' +
        '<span class="legend-item"><span class="legend-point"></span>Giá trị</span>' +
        '<span class="legend-item"><span class="legend-outlier"></span>Ngoại lai</span>' +
      '</div>' +
    '</div>';

    svg += '<svg class="boxplot-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + ariaLabel + '">';

    // Grid lines and x-axis ticks
    axis.ticks.forEach(function (tick) {
      var tx = xPos(tick);
      svg += '<line class="grid-line" x1="' + tx.toFixed(1) + '" y1="24" x2="' + tx.toFixed(1) + '" y2="' + yAxis + '"/>';
      svg += '<line class="axis-tick" x1="' + tx.toFixed(1) + '" y1="' + yAxis + '" x2="' + tx.toFixed(1) + '" y2="' + (yAxis + 5) + '" stroke="#999999" stroke-width="1"/>';
      svg += '<text class="tick-label" x="' + tx.toFixed(1) + '" y="' + (yAxis + 21) + '" text-anchor="middle">' + fmtLabel(tick) + '</text>';
    });
    svg += '<line class="axis-line" x1="' + padL + '" y1="' + yAxis + '" x2="' + (W - padR) + '" y2="' + yAxis + '"/>';

    // Whiskers
    svg += '<line class="whisker" x1="' + xWLow.toFixed(1) + '" y1="' + yMid + '" x2="' + xQ1.toFixed(1) + '" y2="' + yMid + '"/>';
    svg += '<line class="whisker" x1="' + xQ3.toFixed(1) + '" y1="' + yMid + '" x2="' + xWHigh.toFixed(1) + '" y2="' + yMid + '"/>';
    svg += '<line class="whisker" x1="' + xWLow.toFixed(1) + '" y1="' + (yMid - 9) + '" x2="' + xWLow.toFixed(1) + '" y2="' + (yMid + 9) + '"/>';
    svg += '<line class="whisker" x1="' + xWHigh.toFixed(1) + '" y1="' + (yMid - 9) + '" x2="' + xWHigh.toFixed(1) + '" y2="' + (yMid + 9) + '"/>';

    // Interquartile box
    svg += '<rect class="box-rect" x="' + xQ1.toFixed(1) + '" y="' + yBoxTop + '" width="' + Math.max(1, xQ3 - xQ1).toFixed(1) + '" height="' + (yBoxBot - yBoxTop) + '">' +
      '<title>Khoảng tứ phân vị: Q1 = ' + fmtNum(q1) + ', Q3 = ' + fmtNum(q3) + '</title></rect>';

    // Median
    svg += '<line class="median-line" x1="' + xMed.toFixed(1) + '" y1="' + yBoxTop + '" x2="' + xMed.toFixed(1) + '" y2="' + yBoxBot + '">' +
      '<title>Trung vị: ' + fmtNum(med) + '</title></line>';

    // Mean
    svg += '<line class="mean-line" x1="' + xMean.toFixed(1) + '" y1="' + (yBoxTop - 5) + '" x2="' + xMean.toFixed(1) + '" y2="' + (yBoxBot + 5) + '">' +
      '<title>Trung bình: ' + fmtNum(mean) + '</title></line>';
    svg += '<circle class="mean-dot" cx="' + xMean.toFixed(1) + '" cy="' + yMid + '" r="3.4">' +
      '<title>Trung bình: ' + fmtNum(mean) + '</title></circle>';

    // Quartile and median labels with collision avoidance
    var quartilesClose = (xQ3 - xQ1) < 105;
    var q1Anchor = quartilesClose ? 'end' : 'middle';
    var q3Anchor = quartilesClose ? 'start' : 'middle';
    var q1LabelX = Math.max(padL, xQ1 + (quartilesClose ? -6 : 0));
    var q3LabelX = Math.min(W - padR, xQ3 + (quartilesClose ? 6 : 0));
    var medLabelX = Math.max(padL + 24, Math.min(W - padR - 24, xMed));

    svg += '<text class="median-label" x="' + medLabelX.toFixed(1) + '" y="32" text-anchor="middle">Me = ' + fmtNum(med) + '</text>';
    svg += '<text class="stat-label" x="' + q1LabelX.toFixed(1) + '" y="50" text-anchor="' + q1Anchor + '">Q1 = ' + fmtNum(q1) + '</text>';
    svg += '<text class="stat-label" x="' + q3LabelX.toFixed(1) + '" y="50" text-anchor="' + q3Anchor + '">Q3 = ' + fmtNum(q3) + '</text>';

    // Outliers on the box row with staggered labels when clustered
    var lastOutlierX = -Infinity;
    var outlierLevel = 0;
    outliers.forEach(function (ov) {
      var ox = xPos(ov);
      if (ox - lastOutlierX < 40) {
        outlierLevel = (outlierLevel + 1) % 2;
      } else {
        outlierLevel = 0;
      }
      lastOutlierX = ox;
      var labelY = outlierLevel === 0 ? (yMid - 10) : (yMid + 19);

      svg += '<polygon class="outlier-dot" points="' +
        ox.toFixed(1) + ',' + (yMid - 5) + ' ' +
        (ox + 5).toFixed(1) + ',' + yMid + ' ' +
        ox.toFixed(1) + ',' + (yMid + 5) + ' ' +
        (ox - 5).toFixed(1) + ',' + yMid + '">' +
        '<title>Giá trị ngoại lai: ' + fmtNum(ov) + '</title></polygon>';
      svg += '<text class="outlier-label" x="' + ox.toFixed(1) + '" y="' + labelY + '" text-anchor="middle">' + fmtNum(ov) + '</text>';
    });

    // Individual inlier observations below the box
    inliers.forEach(function (value, idx) {
      var cx = xPos(value);
      var jitter = ((idx % 5) - 2) * 3.6;
      var cy = yStrip + jitter;
      svg += '<circle class="data-dot" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3">' +
        '<title>Giá trị: ' + fmtNum(value) + '</title></circle>';
    });

    svg += '</svg>';
    return svg;
  }

  function runCalculator() {
    var parsed = parseNumericInput(input.value);
    var nums = parsed.nums;
    var invalid = parsed.invalid;

    if (statusEl) statusEl.textContent = '';

    if (nums.length < 3) {
      errorEl.textContent = 'Vui lòng nhập ít nhất 3 giá trị số hợp lệ.';
      if (noteEl) noteEl.textContent = invalid.length ? 'Không hợp lệ: ' + invalid.slice(0, 5).join(', ') : '';
      boxArea.innerHTML = '';
      tableWrap.innerHTML = '';
      lastCopyText = '';
      if (copyBtn) copyBtn.disabled = true;
      return;
    }

    errorEl.textContent = '';
    if (noteEl) {
      noteEl.textContent = invalid.length
        ? 'Đã bỏ qua ' + invalid.length + ' mục không phải số: ' + invalid.slice(0, 5).join(', ') + (invalid.length > 5 ? '…' : '')
        : '';
    }

    nums.sort(function (a, b) { return a - b; });
    var n = nums.length;
    var sum = nums.reduce(function (a, b) { return a + b; }, 0);
    var mean = sum / n;
    var med = medianSorted(nums);
    var modeInfo = computeModes(nums);

    var mid = Math.floor(n / 2);
    var lower = nums.slice(0, mid);
    var upper = (n % 2 === 1) ? nums.slice(mid + 1) : nums.slice(mid);
    var q1 = medianSorted(lower);
    var q3 = medianSorted(upper);
    var iqr = q3 - q1;

    var sqSum = nums.reduce(function (a, b) { return a + Math.pow(b - mean, 2); }, 0);
    var sampleVar = sqSum / (n - 1);
    var sampleSD = Math.sqrt(sampleVar);
    var popVar = sqSum / n;
    var popSD = Math.sqrt(popVar);
    var cv = mean !== 0 ? (sampleSD / Math.abs(mean)) * 100 : NaN;

    var lowFence = q1 - 1.5 * iqr;
    var highFence = q3 + 1.5 * iqr;
    var outliers = nums.filter(function (v) { return v < lowFence || v > highFence; });
    var minVal = nums[0];
    var maxVal = nums[n - 1];
    var rangeVal = maxVal - minVal;

    var modeDisplay = modeInfo.values.length
      ? modeInfo.values.map(fmtNum).join(', ') + ' (tần số ' + modeInfo.freq + ')'
      : 'Không có';

    boxArea.innerHTML = drawBoxplotSVG(nums, q1, med, q3, mean, lowFence, highFence, outliers);

    var outlierPlain = outliers.length ? outliers.map(fmtNum).join(', ') : 'Không có';
    var outlierHtml = outliers.length
      ? '<span class="exam-tag">' + escapeHtml(outlierPlain) + '</span>'
      : 'Không có';

    tableWrap.innerHTML = String.raw`
      <table class="ocw-table">
        <thead><tr><th>Đại lượng thống kê</th><th class="right">Giá trị</th></tr></thead>
        <tbody>
          <tr><td>Cỡ mẫu (<span class="math">\(n\)</span>)</td><td class="right">${n}</td></tr>
          <tr><td>Tổng (<span class="math">\(\sum x_i\)</span>)</td><td class="right">${fmtNum(sum)}</td></tr>
          <tr><td>Trung bình mẫu (<span class="math">\(\bar{x}\)</span>)</td><td class="right">${fmtNum(mean)}</td></tr>
          <tr><td>Trung vị (<span class="math">\(M_e\)</span>)</td><td class="right">${fmtNum(med)}</td></tr>
          <tr><td>Mốt (<span class="math">\(M_o\)</span>)</td><td class="right">${escapeHtml(modeDisplay)}</td></tr>
          <tr><td>Tứ phân vị <span class="math">\(Q_1\)</span> (trung vị nửa dưới)</td><td class="right">${fmtNum(q1)}</td></tr>
          <tr><td>Tứ phân vị <span class="math">\(Q_3\)</span> (trung vị nửa trên)</td><td class="right">${fmtNum(q3)}</td></tr>
          <tr><td>Khoảng tứ phân vị <span class="math">\(\mathrm{IQR} = Q_3 - Q_1\)</span></td><td class="right">${fmtNum(iqr)}</td></tr>
          <tr><td>Min / Max / Range</td><td class="right">${fmtNum(minVal)} / ${fmtNum(maxVal)} / ${fmtNum(rangeVal)}</td></tr>
          <tr><td>Phương sai mẫu <span class="math">\(s^2\)</span> (chia <span class="math">\(n - 1\)</span>)</td><td class="right">${fmtNum(sampleVar)}</td></tr>
          <tr><td>Độ lệch chuẩn mẫu <span class="math">\(s\)</span></td><td class="right">${fmtNum(sampleSD)}</td></tr>
          <tr><td>Phương sai quần thể <span class="math">\(\sigma^2\)</span> (chia <span class="math">\(n\)</span>)</td><td class="right">${fmtNum(popVar)}</td></tr>
          <tr><td>Độ lệch chuẩn quần thể <span class="math">\(\sigma\)</span></td><td class="right">${fmtNum(popSD)}</td></tr>
          <tr><td>Hệ số biến thiên <span class="math">\(\mathrm{CV}\,(\%)\)</span></td><td class="right">${isFinite(cv) ? fmtNum(cv) + '%' : '—'}</td></tr>
          <tr><td>Ngưỡng ngoại lai <span class="math">\(\left[Q_1 - 1{,}5\,\mathrm{IQR};\; Q_3 + 1{,}5\,\mathrm{IQR}\right]\)</span></td><td class="right">[${fmtNum(lowFence)} ; ${fmtNum(highFence)}]</td></tr>
          <tr><td>Giá trị ngoại lai phát hiện</td><td class="right">${outlierHtml}</td></tr>
        </tbody>
      </table>`;

    lastCopyText = [
      'Đại lượng thống kê\tGiá trị',
      'Cỡ mẫu (n)\t' + n,
      'Tổng (Sum)\t' + fmtNum(sum),
      'Trung bình mẫu (x̄)\t' + fmtNum(mean),
      'Trung vị (Me)\t' + fmtNum(med),
      'Mốt (Mo)\t' + modeDisplay,
      'Tứ phân vị Q1\t' + fmtNum(q1),
      'Tứ phân vị Q3\t' + fmtNum(q3),
      'IQR (Q3 - Q1)\t' + fmtNum(iqr),
      'Min / Max / Range\t' + fmtNum(minVal) + ' / ' + fmtNum(maxVal) + ' / ' + fmtNum(rangeVal),
      'Phương sai mẫu (s²)\t' + fmtNum(sampleVar),
      'Độ lệch chuẩn mẫu (s)\t' + fmtNum(sampleSD),
      'Phương sai quần thể (σ²)\t' + fmtNum(popVar),
      'Độ lệch chuẩn quần thể (σ)\t' + fmtNum(popSD),
      'Hệ số biến thiên (CV %)\t' + (isFinite(cv) ? fmtNum(cv) + '%' : '—'),
      'Ngưỡng ngoại lai\t[' + fmtNum(lowFence) + ' ; ' + fmtNum(highFence) + ']',
      'Giá trị ngoại lai\t' + outlierPlain
    ].join('\n');

    if (copyBtn) copyBtn.disabled = false;
    renderMath(tableWrap);
  }

  function copyResults() {
    if (!lastCopyText) return;
    function showDone() {
      if (statusEl) {
        statusEl.textContent = 'Đã sao chép bảng kết quả (dạng bảng dán được vào Excel/Word).';
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(lastCopyText).then(showDone).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      try {
        var helper = document.createElement('textarea');
        helper.value = lastCopyText;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
        showDone();
      } catch (_) {
        if (errorEl) errorEl.textContent = 'Không thể tự động sao chép trên trình duyệt này.';
      }
    }
  }

  function loadPreset(key) {
    if (key === 'bai21') {
      input.value = '12, 20, 18, 22, 15, 30, 25, 28, 19, 24, 17, 21, 23, 16, 26';
    } else if (key === 'cau1') {
      input.value = '5, 6, 7, 8, 9, 10, 20';
    }
    runCalculator();
  }

  function clearCalculator() {
    input.value = '';
    errorEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    if (noteEl) noteEl.textContent = '';
    boxArea.innerHTML = '';
    tableWrap.innerHTML = '';
    lastCopyText = '';
    if (copyBtn) copyBtn.disabled = true;
    input.focus();
  }

  document.querySelectorAll('[data-preset]').forEach(function (button) {
    button.addEventListener('click', function () {
      loadPreset(button.getAttribute('data-preset'));
    });
  });

  input.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runCalculator();
    }
  });

  var runButton = document.getElementById('runCalculatorBtn');
  if (runButton) runButton.addEventListener('click', runCalculator);

  var clearButton = document.getElementById('clearCalculatorBtn');
  if (clearButton) clearButton.addEventListener('click', clearCalculator);

  if (copyBtn) copyBtn.addEventListener('click', copyResults);

  runCalculator();
})();
