/* ==========================================================
   CapyLearn – Practice
   ========================================================== */
(function () {
  const { getSets, getDueReviews, escapeHtml } = CapyData;

  const dueList = document.getElementById('dueList');
  const dueEmpty = document.getElementById('dueEmpty');
  const startBtn = document.getElementById('startReview');
  const reviewLabel = document.getElementById('reviewLabel');
  const learnList = document.getElementById('learnList');
  const toast = document.getElementById('toast');

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('is-show'), 2600);
  }

  // ---------- Sets due today ----------
  const due = getDueReviews();
  dueEmpty.hidden = due.length > 0;

  dueList.innerHTML = due.map((s) => `
    <li class="due-item is-checked">
      <img src="${s.icon}" alt="" class="due-item__icon">
      <div>
        <p class="due-item__name" data-no-i18n>${escapeHtml(s.name)}</p>
        <p class="due-item__meta">${t('Review · Day {n}', { n: s.day })}</p>
      </div>
      <span class="pill">${t('{n} words', { n: s.due })}</span>
      <label class="check" aria-label="Chọn ${escapeHtml(s.name)}">
        <input type="checkbox" value="${s.id}" checked>
        <span><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
      </label>
    </li>`).join('');

  function updateButton() {
    const checked = dueList.querySelectorAll('input:checked');
    const n = checked.length;
    reviewLabel.textContent = t(n === 1 ? 'Start Review ({n} set)' : 'Start Review ({n} sets)', { n });
    startBtn.disabled = n === 0;
    dueList.querySelectorAll('.due-item').forEach((li) =>
      li.classList.toggle('is-checked', li.querySelector('input').checked));
  }

  // click anywhere on the row toggles its checkbox
  dueList.addEventListener('click', (e) => {
    const li = e.target.closest('.due-item');
    if (!li || e.target.closest('.check')) return;
    const box = li.querySelector('input');
    box.checked = !box.checked;
    updateButton();
  });
  dueList.addEventListener('change', updateButton);
  updateButton();

  startBtn.addEventListener('click', () => {
    const ids = [...dueList.querySelectorAll('input:checked')].map((i) => i.value);
    const words = due.filter((s) => ids.includes(s.id)).reduce((sum, s) => sum + s.due, 0);
    CapyData.markReviewedToday();
    if (window.CapySidebar) CapySidebar.refresh();
    // TODO: chuyển sang trang ôn tập flashcard khi có
    showToast(t('Reviewing {n} words… (review mode coming soon 🐾)', { n: words }));
  });

  // ---------- Info popover ----------
  const infoBtn = document.getElementById('infoBtn');
  const infoPop = document.getElementById('infoPop');
  infoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    infoPop.hidden = !infoPop.hidden;
    infoBtn.setAttribute('aria-expanded', !infoPop.hidden);
  });
  document.addEventListener('click', (e) => {
    if (!infoPop.hidden && !e.target.closest('#infoPop')) {
      infoPop.hidden = true;
      infoBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // ---------- Learn new set ----------
  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';

  learnList.innerHTML = getSets().slice(0, 4).map((s) => `
    <li><a href="#learn-${s.id}" class="learn-item" data-name="${escapeHtml(s.name)}">
      <img src="${s.icon}" alt="" class="learn-item__icon">
      <div>
        <p class="learn-item__name" data-no-i18n>${escapeHtml(s.name)}</p>
        <p class="learn-item__count">${CapyData.setMeta(s)}</p>
      </div>
      ${chevron}
    </a></li>`).join('') + `
    <li><a href="vocab-sets.html" class="learn-item">
      <span class="browse-icon">...</span>
      <p class="learn-item__name">Browse All Sets</p>
      ${chevron}
    </a></li>`;

  learnList.addEventListener('click', (e) => {
    const a = e.target.closest('.learn-item[data-name]');
    if (!a) return;
    e.preventDefault();
    // TODO: chuyển sang trang học flashcard khi có
    showToast(t('Learning “{name}” – flashcards coming soon 🐾', { name: a.dataset.name }));
  });
})();
