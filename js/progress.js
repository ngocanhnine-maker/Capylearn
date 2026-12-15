/* ==========================================================
   CapyLearn – Progress
   Biểu đồ vẽ bằng SVG thuần, tự vẽ lại khi đổi kích thước cửa sổ.
   Dữ liệu thật từ js/data.js; chế độ mẫu chỉ thay phần hiển thị.
   ========================================================== */
(function () {
  const { getSets, getDueReviews, getStudyLog, getWordsOn, calcStreaks } = CapyData;
  const MONTHS = CapyPrefs.months;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const NS = 'http://www.w3.org/2000/svg';

  const today = new Date();
  let user = null;
  try { user = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
  const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(user, today);
  const realSets = getSets();
  const sets = demo ? demo.sets : realSets;
  const log = demo ? Object.fromEntries(Object.entries(demo.log).map(([k, v]) => [k, v.s])) : getStudyLog();
  const wordsOn = demo ? demo.wordsOn : getWordsOn;
  const demoNotice = document.getElementById('progressDemoNotice');
  if (demoNotice) {
    demoNotice.hidden = !demo;
    demoNotice.textContent = CapyPrefs.lang === 'vi'
      ? 'Dữ liệu mẫu · Biểu đồ, từ đã học, lịch ôn và kết quả bài kiểm tra chỉ để xem trước.'
      : 'Sample data · Charts, learned words, review schedule and test results are a preview.';
  }
  const dayAgo = (i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
  const fmtDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

  // ---------- Stats ----------
  const { cur } = calcStreaks(log);
  const wordsLearned = demo
    ? Object.values(demo.status).reduce((sum, statuses) => sum + Object.keys(statuses).length, 0)
    : sets.reduce((sum, s) => sum + Math.round((s.words * s.progress) / 100), 0);
  const inProgress = sets.filter((s) => s.progress > 0 && s.progress < 100).length;
  document.getElementById('statStreak').textContent = t(cur === 1 ? '{n} day' : '{n} days', { n: cur });
  document.getElementById('statWords').textContent = wordsLearned.toLocaleString(CapyPrefs.lang === 'vi' ? 'vi-VN' : 'en-US');
  document.getElementById('statSets').textContent = t(inProgress === 1 ? '{n} set' : '{n} sets', { n: inProgress });

  // ---------- Data ----------
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = dayAgo(6 - i);
    return { d, label: t(DAYS[d.getDay()]), value: wordsOn(d) };
  });
  const trend = Array.from({ length: 30 }, (_, i) => {
    const d = dayAgo(29 - i);
    return { d, value: wordsOn(d) };
  });

  // ---------- helpers ----------
  const tip = document.getElementById('ctip');
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y - r.height - 12;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top < 8) top = y + 16;
    // web đang thu nhỏ bằng CSS zoom → đổi tọa độ màn hình sang px của trang
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    tip.style.left = left / z + 'px';
    tip.style.top = top / z + 'px';
  }
  const hideTip = () => { tip.hidden = true; };

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function niceMax(v) {
    const step = v > 150 ? 50 : 25;
    return Math.max(step * 4, Math.ceil(v / step) * step);
  }
  const wordsTxt = (n) => `<b>${n}</b> ${t('words')}`;

  // ---------- Weekly bar chart ----------
  function drawWeek() {
    const box = document.getElementById('weekChart');
    box.innerHTML = '';
    const W = box.clientWidth, H = box.clientHeight;
    const m = { l: 40, r: 8, t: 22, b: 30 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = niceMax(Math.max(...week.map((w) => w.value)));
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, box);

    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i, y = m.t + ih - (v / max) * ih;
      el('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, class: i ? 'grid-line' : 'base-line' }, svg);
      el('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end', class: 'axis-text' }, svg).textContent = v;
    }

    const slot = iw / week.length;
    const bw = Math.min(56, slot * 0.62);
    const peak = Math.max(...week.map((w) => w.value));
    week.forEach((w, i) => {
      const cx = m.l + slot * i + slot / 2;
      const h = (w.value / max) * ih;
      const x = cx - bw / 2, y = m.t + ih - h, r = Math.min(6, h / 2);
      const bar = el('path', {
        d: h > 0
          ? `M${x},${m.t + ih} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${m.t + ih} Z`
          : '',
        class: 'bar' + (w.value === peak && peak > 0 ? ' is-peak' : ''),
      }, svg);
      if (w.value === peak && peak > 0) {
        el('text', { x: cx, y: y - 7, 'text-anchor': 'middle', class: 'bar-value' }, svg).textContent = w.value;
      }
      el('text', { x: cx, y: H - 6, 'text-anchor': 'middle', class: 'axis-day' }, svg).textContent = w.label;

      const hit = el('rect', { x: m.l + slot * i, y: m.t, width: slot, height: ih, class: 'hit' }, svg);
      hit.addEventListener('mousemove', (e) => {
        bar.classList.add('is-hover');
        showTip(`${w.label}, ${fmtDate(w.d)}<br>${wordsTxt(w.value)}`, e.clientX, e.clientY);
      });
      hit.addEventListener('mouseleave', () => { bar.classList.remove('is-hover'); hideTip(); });
    });
    box.setAttribute('aria-label', week.map((w) => `${w.label}: ${w.value}`).join(', '));
  }

  // ---------- Trend area chart ----------
  function drawTrend() {
    const box = document.getElementById('trendChart');
    box.innerHTML = '';
    const W = box.clientWidth, H = box.clientHeight;
    const m = { l: 40, r: 12, t: 14, b: 30 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = niceMax(Math.max(...trend.map((p) => p.value)));
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, box);
    const X = (i) => m.l + (i / (trend.length - 1)) * iw;
    const Y = (v) => m.t + ih - (v / max) * ih;

    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i, y = Y(v);
      el('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, class: i ? 'grid-line' : 'base-line' }, svg);
      el('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end', class: 'axis-text' }, svg).textContent = v;
    }

    // smooth path (monotone-ish cardinal)
    const pts = trend.map((p, i) => [X(i), Y(p.value)]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const cx = (x0 + x1) / 2;
      d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
    }
    el('path', { d: `${d} L${pts[pts.length - 1][0]},${m.t + ih} L${pts[0][0]},${m.t + ih} Z`, class: 'trend-area' }, svg);
    el('path', { d, class: 'trend-line' }, svg);

    // markers every 3 days + last point
    pts.forEach(([x, y], i) => {
      if (i % 3 === 0 || i === pts.length - 1) el('circle', { cx: x, cy: y, r: 4.5, class: 'trend-dot' }, svg);
    });

    // x labels every 7 days
    trend.forEach((p, i) => {
      if ((i % 7 === 0 && trend.length - 1 - i >= 4) || i === trend.length - 1) {
        const anchor = i === 0 ? 'start' : i === trend.length - 1 ? 'end' : 'middle';
        el('text', { x: X(i), y: H - 6, 'text-anchor': anchor, class: 'axis-day' }, svg).textContent = fmtDate(p.d);
      }
    });

    // crosshair + tooltip
    const cross = el('line', { y1: m.t, y2: m.t + ih, class: 'cross', visibility: 'hidden' }, svg);
    const dot = el('circle', { r: 6, class: 'hover-dot', visibility: 'hidden' }, svg);
    const hit = el('rect', { x: m.l, y: m.t, width: iw, height: ih, class: 'hit' }, svg);
    hit.addEventListener('mousemove', (e) => {
      const rect = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(trend.length - 1, Math.round(((e.clientX - rect.left - m.l) / iw) * (trend.length - 1))));
      const [x, y] = pts[i];
      cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('visibility', 'visible');
      showTip(`${t(DAYS[trend[i].d.getDay()])}, ${fmtDate(trend[i].d)}<br>${wordsTxt(trend[i].value)}`, e.clientX, rect.top + y);
    });
    hit.addEventListener('mouseleave', () => {
      cross.setAttribute('visibility', 'hidden');
      dot.setAttribute('visibility', 'hidden');
      hideTip();
    });
    const total = trend.reduce((s, p) => s + p.value, 0);
    box.setAttribute('aria-label', `${t('Learning Trend')}: ${total} ${t('words')}`);
  }

  // ---------- Review status donut ----------
  function drawDonut() {
    const dueIds = demo ? [] : getDueReviews().map((s) => s.id);
    // chỉ những bộ đã bắt đầu học mới có lịch ôn
    const rest = sets.filter((s) => s.progress > 0 && !dueIds.includes(s.id));
    const groups = demo ? [
      { key: 'Due today', color: 'var(--rs-due)', n: demo.reviewSchedule.filter((s) => s.inDays <= 0).length },
      { key: 'In 1–3 days', color: 'var(--rs-soon)', n: demo.reviewSchedule.filter((s) => s.inDays > 0 && s.inDays <= 3).length },
      { key: 'In > 3 days', color: 'var(--rs-later)', n: demo.reviewSchedule.filter((s) => s.inDays > 3).length },
    ] : [
      { key: 'Due today', color: 'var(--rs-due)', n: dueIds.length },
      { key: 'In 1–3 days', color: 'var(--rs-soon)', n: Math.min(2, rest.length) },
      { key: 'In > 3 days', color: 'var(--rs-later)', n: Math.max(0, rest.length - 2) },
    ];
    const total = groups.reduce((s, g) => s + g.n, 0) || 1;

    // "On track" = số ngày có học trong 30 ngày qua
    const studied = trend.filter((p) => p.value > 0).length;
    const onTrack = Math.round((studied / trend.length) * 100);

    const box = document.getElementById('donut');
    const R = 80, SW = 30, C = 2 * Math.PI * R;
    const svg = el('svg', { viewBox: '0 0 200 200' }, box);
    el('circle', { cx: 100, cy: 100, r: R, fill: 'none', 'stroke-width': SW, style: 'stroke: var(--soft)' }, svg); // vòng nền
    let offset = 0;
    groups.forEach((g) => {
      if (!g.n) return;
      const len = (g.n / total) * C;
      const gap = groups.filter((x) => x.n).length > 1 ? 3 : 0; // khe 2–3px giữa các phần
      const seg = el('circle', {
        cx: 100, cy: 100, r: R, fill: 'none', 'stroke-width': SW,
        'stroke-dasharray': `${Math.max(0, len - gap)} ${C}`,
        'stroke-dashoffset': -offset,
        class: 'donut-seg',
      }, svg);
      seg.style.stroke = g.color;
      seg.addEventListener('mousemove', (e) => {
        seg.classList.add('is-hover');
        showTip(`${t(g.key)}: <b>${t(g.n === 1 ? '{n} set' : '{n} sets', { n: g.n })}</b>`, e.clientX, e.clientY);
      });
      seg.addEventListener('mouseleave', () => { seg.classList.remove('is-hover'); hideTip(); });
      offset += len;
    });
    box.insertAdjacentHTML('beforeend', `
      <div class="donut__center">
        <span class="donut__pct">${onTrack}%</span>
        <span class="donut__label">${t('On track')}</span>
        <svg class="donut__sprout" viewBox="0 0 24 24" fill="none" stroke="var(--rs-soon)" stroke-width="2.2" stroke-linecap="round"><path d="M12 21v-9"/><path d="M12 12c0-3-2-5-6-5 0 3 2 5 6 5z" fill="var(--rs-soon)"/><path d="M12 13c0-3 2-5 6-5 0 3-2 5-6 5z" fill="var(--rs-soon)"/></svg>
      </div>`);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', groups.map((g) => `${t(g.key)}: ${g.n}`).join(', '));

    document.getElementById('donutLegend').innerHTML = groups.map((g) => `
      <li><span class="swatch" style="background:${g.color}"></span>${t(g.key)}
        <span class="count-pill">${t(g.n === 1 ? '{n} set' : '{n} sets', { n: g.n })}</span></li>`).join('');
  }

  // ---------- Table views ----------
  function fillTable(id, rows) {
    document.getElementById(id).innerHTML =
      `<thead><tr><th>${t('Day')}</th><th>${t('Words')}</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td>${t(DAYS[r.d.getDay()])}, ${fmtDate(r.d)}</td><td>${r.value}</td></tr>`).join('') +
      '</tbody>';
  }
  fillTable('weekTable', week);
  fillTable('trendTable', trend);
  document.querySelectorAll('.table-toggle[data-table]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tbl = document.getElementById(btn.dataset.table);
      tbl.hidden = !tbl.hidden;
      btn.textContent = t(tbl.hidden ? 'Show as table' : 'Hide table');
    });
  });

  // ---------- Test history ----------
  function drawTests() {
    let tests = [];
    if (demo) tests = demo.tests;
    else try { tests = JSON.parse(localStorage.getItem('capylearn_tests')) || []; } catch (e) { /* ignore */ }
    const TYPE_LABEL = { choice: 'Multiple choice', fill: 'Fill in the word', flashcard: 'Flashcard' };
    const setName = (id) => { const s = realSets.find((x) => x.id === id); return s ? s.name : ''; };

    // mỗi lần làm bài là một dòng, mới nhất lên đầu
    const runs = [];
    tests.forEach((tst) => (tst.results || []).forEach((r) => {
      if (!r || !r.total) return;
      runs.push({
        test: tst,
        name: tst.name || (tst.sets || []).map(setName).filter(Boolean).join(' · ') || t('Test'),
        pct: Math.round((r.score / r.total) * 100),
        ...r,
      });
    }));
    runs.sort((a, b) => b.at - a.at);

    const $ = (id) => document.getElementById(id);
    const has = runs.length > 0;
    $('thSum').hidden = !has;
    $('thNew').hidden = !has;
    $('thEmpty').hidden = has;
    if (!has) { $('thList').innerHTML = ''; $('thMore').hidden = true; return; }

    const avg = Math.round(runs.reduce((s, r) => s + r.pct, 0) / runs.length);
    $('thCount').textContent = runs.length.toLocaleString(CapyPrefs.lang === 'vi' ? 'vi-VN' : 'en-US');
    $('thAvg').textContent = avg + '%';
    $('thBest').textContent = Math.max(...runs.map((r) => r.pct)) + '%';

    const level = (p) => (p >= 80 ? 'is-good' : p >= 50 ? 'is-mid' : 'is-low');
    const pad = (n) => String(n).padStart(2, '0');
    const when = (ms) => {
      const d = new Date(ms);
      return `${fmtDate(d)} ${d.getFullYear() !== today.getFullYear() ? d.getFullYear() + ' ' : ''}· ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    const dur = (sec) => {
      sec = Math.max(0, Math.round(sec || 0));
      return sec >= 60 ? `${Math.floor(sec / 60)}:${pad(sec % 60)}` : t('{n}s', { n: sec });
    };
    const ICO_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
    const ICO_TIME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
    const ICO_RETRY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>';
    const esc = CapyData.escapeHtml;

    const SHOW = 5;
    let expanded = false;
    function render() {
      const list = expanded ? runs : runs.slice(0, SHOW);
      $('thList').innerHTML = list.map((r) => `
        <li class="th-item ${level(r.pct)}">
          <div class="th-badge" style="--pct:${r.pct}"><span>${r.pct}%</span></div>
          <div class="th-info">
            <p class="th-name" data-no-i18n title="${esc(r.name)}">${esc(r.name)}</p>
            <p class="th-meta">
              <span>${ICO_CAL}${when(r.at)}</span>
              <span>${ICO_TIME}${dur(r.seconds)}</span>
              ${(r.test.types || []).map((ty) => `<span class="th-type">${t(TYPE_LABEL[ty] || ty)}</span>`).join('')}
            </p>
          </div>
          <span class="th-score">${t('{a}/{b} correct', { a: r.score, b: r.total })}</span>
          ${demo ? '' : `<a class="th-retake" href="test.html?id=${encodeURIComponent(r.test.id)}">${ICO_RETRY}${t('Retake')}</a>`}
        </li>`).join('');
      $('thMore').hidden = runs.length <= SHOW;
      $('thMore').textContent = expanded ? t('Show less') : t('Show all ({n})', { n: runs.length });
    }
    $('thMore').onclick = () => { expanded = !expanded; render(); };
    render();
  }
  drawTests();

  // ---------- Render ----------
  function drawAll() { drawWeek(); drawTrend(); }
  drawAll();
  drawDonut();
  let raf;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawAll); });
})();
