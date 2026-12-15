/* ==========================================================
   CapyLearn – Dashboard
   Dữ liệu thật từ CapyData; hai tài khoản demo dùng dữ liệu chỉ để hiển thị.
   ========================================================== */

// ---------- Lời chào theo giờ ----------
(function greet() {
  const h = new Date().getHours();
  const text = h < 12 ? 'Good morning!' : h < 18 ? 'Good afternoon!' : 'Good evening!';
  document.getElementById('greeting').textContent = t(text);
})();

// ---------- Dữ liệu ----------
let demoUser = null;
try { demoUser = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
const dashboardDemo = window.CapyProgressDemo && window.CapyProgressDemo.get(demoUser);
const demoNotice = document.getElementById('dashboardDemoNotice');
if (demoNotice) {
  demoNotice.hidden = !dashboardDemo;
  demoNotice.textContent = CapyPrefs.lang === 'vi'
    ? 'Dữ liệu mẫu · Chuỗi ngày học, lịch và tiến độ bộ từ chỉ để xem trước.'
    : 'Sample data · Study streak, calendar and vocabulary progress are a preview.';
}
// Tiến độ từ vựng: chỉ các bộ từ đã lưu (mới lưu trước), tối đa 5 bộ
const ALL_SETS = CapyData.getSets();
const SAVED_SETS = CapyData.getSaved()
  .filter((x) => x.type === 'set')
  .map((x) => ALL_SETS.find((s) => s.id === x.id))
  .filter(Boolean);
const MAX_SHOWN = 5;
const VOCAB_SETS = dashboardDemo ? dashboardDemo.sets : SAVED_SETS.slice(0, MAX_SHOWN);

// Số buổi học mỗi ngày (dùng chung, xem js/data.js)
const STUDY_LOG = dashboardDemo
  ? Object.fromEntries(Object.entries(dashboardDemo.log).map(([day, value]) => [day, value.s]))
  : CapyData.getStudyLog();
const key = CapyData.dateKey;
const calcStreaks = CapyData.calcStreaks;

function countUp(el, to) {
  const start = performance.now();
  const step = (t) => {
    const p = Math.min((t - start) / 800, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const { cur, best } = calcStreaks(STUDY_LOG);
countUp(document.getElementById('curStreak'), cur);
countUp(document.getElementById('bestStreak'), best);

// ---------- Lịch nhiệt ----------
const MONTHS = CapyPrefs.months;
const grid = document.getElementById('heatGrid');
const monthName = document.getElementById('monthName');
const nextBtn = document.getElementById('nextMonth');
const now = new Date();
let view = new Date(now.getFullYear(), now.getMonth(), 1);

function renderMonth() {
  const y = view.getFullYear(), m = view.getMonth();
  monthName.textContent = `${MONTHS[m]} ${y}`;
  nextBtn.disabled = y === now.getFullYear() && m === now.getMonth();

  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // Thứ 2 = 0
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayKey = key(now);
  let html = '';
  for (let i = 0; i < firstDow; i++) html += '<span class="cell is-empty"></span>';
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    const k = key(date);
    const n = STUDY_LOG[k] || 0;
    const future = date > now;
    const cls = future ? 'is-future' : n ? `lv${Math.min(n, 3)}` : '';
    const v = { d, m: MONTHS[m], n };
    const label = future ? '' : t(n === 0 ? '{d} {m}: no study' : n === 1 ? '{d} {m}: 1 session' : '{d} {m}: {n} sessions', v);
    html += `<span class="cell ${cls}${k === todayKey ? ' is-today' : ''}" title="${label}"></span>`;
  }
  grid.innerHTML = html;
}

document.getElementById('prevMonth').addEventListener('click', () => {
  view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
  renderMonth();
});
nextBtn.addEventListener('click', () => {
  view = new Date(view.getFullYear(), view.getMonth() + 1, 1);
  renderMonth();
});
renderMonth();

// ---------- Tiến độ bộ từ ----------
const list = document.getElementById('setList');
list.innerHTML = VOCAB_SETS.map((s) => {
  const nm = CapyData.splitName(s.name);
  const canOpen = !dashboardDemo || ALL_SETS.some((real) => real.id === s.id);
  return `
  <li class="set${canOpen ? '' : ' is-preview'}"${canOpen ? ` onclick="location.href='set.html?id=${encodeURIComponent(s.id)}'"` : ''}>
    <img src="${s.icon}" alt="" class="set__icon">
    <div>
      ${nm.tag ? `<span class="set__tag" data-no-i18n>${CapyData.escapeHtml(nm.tag)}</span>` : ''}
      <p class="set__name" data-no-i18n>${CapyData.escapeHtml(nm.title)}</p>
      <p class="set__count">${CapyData.setMeta(s)}</p>
    </div>
    <div class="bar"><div class="bar__fill" data-w="${s.progress}"></div></div>
    <span class="set__pct">${s.progress}%</span>
  </li>`;
}).join('');

if (!dashboardDemo && !SAVED_SETS.length) {
  // chưa lưu bộ nào
  list.innerHTML = `
    <li class="sets-empty">
      <p class="sets-empty__title">${t('No saved sets yet')}</p>
      <p class="sets-empty__text">${t('Save a vocabulary set to track its progress here.')}</p>
      <a href="vocab-sets.html" class="sets-empty__btn">${t('Browse vocabulary sets')}</a>
    </li>`;
} else if (!dashboardDemo && SAVED_SETS.length > MAX_SHOWN) {
  list.insertAdjacentHTML('beforeend', `
    <li><a href="saved.html" class="sets-more">${t('See all {n} saved sets', { n: SAVED_SETS.length })} →</a></li>`);
}

requestAnimationFrame(() =>
  setTimeout(() => list.querySelectorAll('.bar__fill').forEach((b) => (b.style.width = b.dataset.w + '%')), 100)
);
