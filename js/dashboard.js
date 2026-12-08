/* ==========================================================
   CapyLearn – Dashboard
   Dữ liệu hiện là dữ liệu mẫu (chưa có máy chủ).
   Khi có backend, chỉ cần thay STUDY_LOG và VOCAB_SETS.
   ========================================================== */

// ---------- Lời chào theo giờ ----------
(function greet() {
  const h = new Date().getHours();
  const text = h < 12 ? 'Good morning!' : h < 18 ? 'Good afternoon!' : 'Good evening!';
  document.getElementById('greeting').textContent = t(text);
})();

// ---------- Dữ liệu mẫu ----------
const VOCAB_SETS = CapyData.getSets().slice(0, 4);

// Số buổi học mỗi ngày (dùng chung, xem js/data.js)
const STUDY_LOG = CapyData.getStudyLog();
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
list.innerHTML = VOCAB_SETS.map((s) => `
  <li class="set" onclick="location.href='vocab-sets.html'">
    <img src="${s.icon}" alt="" class="set__icon">
    <div>
      <p class="set__name" data-no-i18n>${CapyData.escapeHtml(s.name)}</p>
      <p class="set__count">${CapyData.setMeta(s)}</p>
    </div>
    <div class="bar"><div class="bar__fill" data-w="${s.progress}"></div></div>
    <span class="set__pct">${s.progress}%</span>
  </li>`).join('');

requestAnimationFrame(() =>
  setTimeout(() => list.querySelectorAll('.bar__fill').forEach((b) => (b.style.width = b.dataset.w + '%')), 100)
);
