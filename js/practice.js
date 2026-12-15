/* ==========================================================
   CapyLearn – Practice
   ========================================================== */
(function () {
  const { getSets, getDueReviews, escapeHtml } = CapyData;

  const dueList = document.getElementById('dueList');
  const dueEmpty = document.getElementById('dueEmpty');
  const startBtn = document.getElementById('startReview');
  const reviewLabel = document.getElementById('reviewLabel');
  const toast = document.getElementById('toast');
  let user = null;
  try { user = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
  const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(user);

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('is-show'), 2600);
  }

  // ---------- Sets due today ----------
  const due = demo ? demo.reviewSchedule.filter((s) => s.inDays <= 0) : getDueReviews();
  dueEmpty.hidden = due.length > 0;
  if (demo) {
    const vi = CapyPrefs.lang === 'vi';
    const note = document.getElementById('reviewDemoNote');
    note.hidden = false;
    note.textContent = vi
      ? 'Dữ liệu mẫu · Bấm Bắt đầu ôn để học flashcard; kết quả mẫu không lưu vào tài khoản.'
      : 'Sample data · Start Review opens flashcards; sample results are not saved to your account.';
    const upcoming = document.getElementById('reviewDemoUpcoming');
    const next = demo.reviewSchedule.filter((s) => s.inDays > 0);
    upcoming.hidden = false;
    upcoming.innerHTML = `<strong>${vi ? 'Sắp đến hạn ôn' : 'Upcoming reviews'}</strong><ul>${next.map((s) =>
      `<li><span>${escapeHtml(s.name)}</span><span>${vi ? `Sau ${s.inDays} ngày` : `In ${s.inDays} days`} · ${s.due} ${vi ? 'từ' : 'words'}</span></li>`
    ).join('')}</ul>`;
  }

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
    const selected = due.filter((s) => ids.includes(s.id));
    if (!selected.length) return;
    const first = selected[0];
    const set = demo ? demo.sets.find((s) => s.id === first.id) : getSets().find((s) => s.id === first.id);
    if (!set || !Array.isArray(set.vocab) || !set.vocab.length) {
      showToast(t('Word list coming soon'));
      return;
    }
    const next = selected.slice(1).map((s) => s.id);
    const url = new URL('learn.html', location.href);
    url.searchParams.set('id', first.id);
    url.searchParams.set('mode', 'review');
    if (next.length) url.searchParams.set('queue', next.join(','));
    location.href = url.href;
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

  // ---------- Create a test ----------
  // dạng bài (chọn nhiều) · bộ từ (chọn nhiều, từ các bộ đã lưu) · số câu · thời gian · tùy chọn
  const allSets = getSets();
  const savedSets = CapyData.getSaved()
    .filter((x) => x.type === 'set')
    .map((x) => allSets.find((s) => s.id === x.id))
    .filter(Boolean);
  const wc = (s) => (s.vocab ? s.vocab.length : 0); // số từ thật có trong bộ
  const qzErr = document.getElementById('qzError');
  const quizBtn = document.getElementById('createQuiz');
  const quizLabel = document.getElementById('quizLabel');
  const chosen = new Set();

  // --- dạng bài ---
  const typeBtns = [...document.querySelectorAll('.qz-type')];
  const selectedTypes = () => typeBtns.filter((b) => b.classList.contains('is-on')).map((b) => b.dataset.type);
  typeBtns.forEach((b) => b.addEventListener('click', () => {
    const on = !b.classList.contains('is-on');
    if (!on && selectedTypes().length === 1) {          // luôn giữ ít nhất 1 dạng
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      qzErr.textContent = t('Pick at least one question type.');
      return;
    }
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on);
    qzErr.textContent = '';
  }));

  // --- chọn bộ từ (dropdown nhiều lựa chọn) ---
  const dd = document.getElementById('qzDD');
  const ddBtn = document.getElementById('qzDDBtn');
  const ddMenu = document.getElementById('qzDDMenu');
  const ddText = document.getElementById('qzDDText');
  const setList = document.getElementById('qzSetList');
  const tick = '<span class="qz-dd__box"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>';

  setList.innerHTML = savedSets.length
    ? savedSets.map((s) => `
        <li class="qz-dd__item${wc(s) ? '' : ' is-disabled'}" role="option" aria-selected="false" aria-disabled="${!wc(s)}" data-id="${s.id}" tabindex="0">
          ${tick}
          <img src="${s.icon}" alt="">
          <span class="qz-dd__name" data-no-i18n>${escapeHtml(s.name)}</span>
          <span class="qz-dd__meta">${wc(s) ? t('{n} words', { n: wc(s) }) : t('No words yet')}</span>
        </li>`).join('')
    : `<li class="qz-dd__empty">${t('Save some vocabulary sets first, then build a test from them.')}
         <a href="vocab-sets.html">${t('Browse vocabulary sets')} →</a></li>`;

  function openDD(open) {
    ddMenu.hidden = !open;
    ddBtn.setAttribute('aria-expanded', open);
    dd.classList.toggle('is-open', open);
  }
  ddBtn.addEventListener('click', (e) => { e.stopPropagation(); openDD(ddMenu.hidden); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) openDD(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openDD(false); });

  function toggleSet(li) {
    if (li.classList.contains('is-disabled')) { qzErr.textContent = t('This set has no word list yet.'); return; }
    const id = li.dataset.id;
    if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
    li.classList.toggle('is-on', chosen.has(id));
    li.setAttribute('aria-selected', chosen.has(id));
    qzErr.textContent = '';
    updateQuiz();
  }
  setList.addEventListener('click', (e) => { const li = e.target.closest('.qz-dd__item'); if (li) toggleSet(li); });
  setList.addEventListener('keydown', (e) => {
    const li = e.target.closest('.qz-dd__item');
    if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleSet(li); }
  });

  // --- số câu & thời gian ---
  const countSel = document.getElementById('qzCount');
  const timeSel = document.getElementById('qzTime');
  countSel.innerHTML = [10, 20, 30, 50].map((n) => `<option value="${n}">${t('{n} questions', { n })}</option>`).join('');
  timeSel.innerHTML = [0, 5, 10, 15, 20, 30].map((m) =>
    `<option value="${m}"${m === 5 ? ' selected' : ''}>${m ? t('{n} minutes', { n: m }) : t('No time limit')}</option>`).join('');

  function selectedSets() { return allSets.filter((s) => chosen.has(s.id)); }

  function updateQuiz() {
    const sel = selectedSets();
    const words = sel.reduce((sum, s) => sum + wc(s), 0);
    // tóm tắt trên nút dropdown
    ddText.classList.toggle('is-placeholder', !sel.length);
    ddText.textContent = !sel.length ? t('Choose one or more sets...')
      : sel.length === 1 ? sel[0].name
        : t('{n} sets selected', { n: sel.length });
    // không cho chọn nhiều câu hơn số từ đang có
    [...countSel.options].forEach((o) => (o.disabled = sel.length > 0 && words > 0 && +o.value > Math.max(words, 10)));
    if (countSel.selectedOptions[0] && countSel.selectedOptions[0].disabled) countSel.value = '10';
    const n = Math.min(+countSel.value, words || +countSel.value);
    quizLabel.textContent = sel.length && words ? t('Create Test ({n} questions)', { n }) : t('Create Test');
  }
  countSel.addEventListener('change', updateQuiz);

  quizBtn.addEventListener('click', () => {
    const sel = selectedSets();
    const words = sel.reduce((sum, s) => sum + wc(s), 0);
    if (!sel.length) { qzErr.textContent = t('Choose at least one vocabulary set.'); openDD(true); return; }
    if (!words) { qzErr.textContent = t('These sets have no words yet'); return; }
    const test = {
      id: 'test-' + Date.now(),
      types: selectedTypes(),
      sets: sel.map((s) => s.id),
      count: Math.min(+countSel.value, words),
      minutes: +timeSel.value,
      shuffle: document.getElementById('qzShuffle').checked,
      showAnswers: document.getElementById('qzShowAns').checked,
      createdAt: Date.now(),
    };
    try {
      const list = JSON.parse(localStorage.getItem('capylearn_tests') || '[]');
      list.unshift(test);
      localStorage.setItem('capylearn_tests', JSON.stringify(list));
    } catch (err) { /* ignore */ }
    location.href = `test.html?id=${encodeURIComponent(test.id)}`;
  });

  updateQuiz();
})();
