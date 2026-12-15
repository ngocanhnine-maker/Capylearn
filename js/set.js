/* ==========================================================
   CapyLearn – Chi tiết một bộ từ   (set.html?id=...)
   - Thống kê: từ mới / đang học / đã thuộc
   - Bảng từ: nghe phát âm, phiên âm, nghĩa, trạng thái (bấm để đổi), lưu từ
   ========================================================== */
(function () {
  const {
    getSets, getCategories, setMeta, escapeHtml, fmtNum,
    isSaved, toggleSaved, getWordStatus: realWordStatus, setWordStatus,
  } = CapyData;

  const $ = (id) => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('id');
  let demoUser = null;
  try { demoUser = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
  const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(demoUser);
  const demoSet = demo && demo.sets.find((s) => s.id === id);
  const getWordStatus = (setId, word) => demoSet
    ? ((demo.status[setId] || {})[String(word).trim().toLowerCase()] || 'new')
    : realWordStatus(setId, word);
  let set = demoSet || getSets().find((s) => s.id === id);
  let filter = 'all';

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  function showEmpty(title, text, btn) {
    $('stEmpty').hidden = false;
    $('stEmptyTitle').textContent = title;
    $('stEmptyText').textContent = text;
    const b = $('stEmptyBtn');
    if (btn) { b.hidden = false; b.href = btn.href; b.textContent = btn.label; }
  }

  // ---------- Không tìm thấy bộ ----------
  if (!set) {
    $('stName').textContent = t('Set not found');
    document.querySelector('.st-top').hidden = true;
    document.querySelector('.st-bar').hidden = true;
    $('stTable').hidden = true;
    showEmpty(t('Set not found'), t('This set may have been deleted.'), { href: 'vocab-sets.html', label: t('Browse vocabulary sets') });
    return;
  }

  // ---------- Đầu trang ----------
  const cat = getCategories().find((c) => c.id === set.category);
  document.title = `${set.name} – CapyLearn`;
  $('stName').textContent = set.name;
  $('stSub').textContent = [
    setMeta(set),
    set.own ? t('My set') : cat ? t(cat.label) : null,
    t('Review every day to remember longer.'),
  ].filter(Boolean).join(' · ');
  $('stBack').href = set.own ? 'saved.html' : 'vocab-sets.html';
  if (demoSet) {
    $('stDemoNotice').hidden = false;
    $('stDemoNotice').textContent = CapyPrefs.lang === 'vi'
      ? 'Dữ liệu mẫu · Trạng thái từng từ chỉ để xem trước.'
      : 'Sample data · Word statuses are a preview.';
  }

  // bộ tự tạo: Chỉnh sửa · bộ thư viện: Lưu / Bỏ lưu
  if (!demoSet && set.own) {
    const edit = $('stEdit');
    edit.hidden = false;
    edit.href = `create-set.html?id=${encodeURIComponent(set.id)}`;
  } else if (!demoSet) {
    const btn = $('stSave');
    btn.hidden = false;
    const sync = () => {
      const on = isSaved(set.id);
      btn.classList.toggle('is-on', on);
      $('stSaveLabel').textContent = t(on ? 'Saved' : 'Save set');
    };
    btn.addEventListener('click', () => {
      const on = toggleSaved(set.id, 'set');
      sync();
      toast(t(on ? 'Saved to your list 🔖' : 'Removed from Saved'));
    });
    sync();
  }

  const vocab = set.vocab || [];

  // ---------- Bộ chưa có danh sách từ (bộ thư viện) ----------
  if (!vocab.length) {
    $('stNew').textContent = fmtNum(set.words);
    $('stTable').hidden = true;
    document.querySelector('.st-bar').hidden = true;
    showEmpty(
      t('Word list coming soon'),
      t('The words for this set are being prepared. Meanwhile, you can create your own set.'),
      { href: 'create-set.html', label: t('Create Set') },
    );
    ['stStart', 'stReview'].forEach((b) => $(b).addEventListener('click', () => toast(t('Word list coming soon'))));
    return;
  }

  // ---------- Bảng từ ----------
  const STATUS = {
    new: { label: 'New', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5 13.8 10 20.5 12l-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2z"/></svg>' },
    learning: { label: 'Learning', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 3.2"><circle cx="12" cy="12" r="8"/></svg>' },
    mastered: { label: 'Mastered', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' },
  };
  const NEXT = { new: 'learning', learning: 'mastered', mastered: 'new' };
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
  const MARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>';
  const cardId = (w) => `${set.id}::${w.toLowerCase()}`;

  const hasPron = vocab.some((v) => v.p);
  $('stTable').classList.toggle('no-pron', !hasPron);

  function counts() {
    const c = { new: 0, learning: 0, mastered: 0 };
    vocab.forEach((v) => c[getWordStatus(set.id, v.w)]++);
    $('stNew').textContent = fmtNum(c.new);
    $('stLearning').textContent = fmtNum(c.learning);
    $('stMastered').textContent = fmtNum(c.mastered);
  }

  function render() {
    const q = $('stSearch').value.trim().toLowerCase();
    const list = vocab.filter((v) => {
      const st = getWordStatus(set.id, v.w);
      const ok = filter === 'all' ? true : filter === 'saved' ? isSaved(cardId(v.w), 'card') : st === filter;
      return ok && (!q || v.w.toLowerCase().includes(q) || (v.m || '').toLowerCase().includes(q) || (v.p || '').toLowerCase().includes(q));
    });

    $('stEmpty').hidden = list.length > 0;
    if (!list.length) {
      showEmpty(q ? t('No matches') : t('No words here yet'), q ? t('Try another keyword.') : t('Try another filter.'));
      $('stEmptyBtn').hidden = true;
    }

    $('stRows').innerHTML = list.map((v, i) => {
      const st = getWordStatus(set.id, v.w);
      const saved = isSaved(cardId(v.w), 'card');
      return `
        <li class="st-row" data-w="${escapeHtml(v.w)}" style="animation-delay:${Math.min(i, 15) * 25}ms">
          <button type="button" class="st-play" data-act="play" aria-label="${escapeHtml(t('Listen'))}">${PLAY}</button>
          <span class="st-word" data-no-i18n>${escapeHtml(v.w)}</span>
          ${hasPron ? `<span class="st-pron" data-no-i18n>${escapeHtml(v.p || '')}</span>` : ''}
          <span class="st-mean" data-no-i18n>${escapeHtml(v.m || '')}</span>
          <button type="button" class="st-status st-status--${st}" data-act="status" title="${escapeHtml(t('Click to change status'))}"${demoSet ? ' disabled' : ''}>${STATUS[st].icon}${t(STATUS[st].label)}</button>
          ${demoSet ? '' : `<button type="button" class="st-mark${saved ? ' is-on' : ''}" data-act="mark" aria-pressed="${saved}" aria-label="${escapeHtml(t('Save word'))}">${MARK}</button>`}
        </li>`;
    }).join('');
    counts();
  }

  // ---------- Phát âm (giọng đọc có sẵn của trình duyệt) ----------
  function speak(word, btn) {
    if (!('speechSynthesis' in window)) { toast(t('Your browser can’t read words aloud.')); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    CapyData.useEnglishVoice(u);
    u.rate = 0.9;
    btn.classList.add('is-playing');
    u.onend = u.onerror = () => btn.classList.remove('is-playing');
    speechSynthesis.speak(u);
  }

  $('stRows').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const w = btn.closest('.st-row').dataset.w;
    if (btn.dataset.act === 'play') speak(w, btn);
    if (btn.dataset.act === 'status') {
      setWordStatus(set.id, w, NEXT[getWordStatus(set.id, w)]);
      render();
      if (window.CapySidebar) CapySidebar.refresh();
    }
    if (btn.dataset.act === 'mark') {
      const v = vocab.find((x) => x.w === w);
      const on = toggleSaved(cardId(w), 'card', { word: v.w, meaning: v.m, setId: set.id });
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on);
      if (filter === 'saved') render();
    }
  });

  document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    document.querySelectorAll('.chip').forEach((c) => {
      c.classList.toggle('is-on', c === chip);
      c.setAttribute('aria-selected', c === chip);
    });
    render();
  }));
  $('stSearch').addEventListener('input', render);

  // TODO: mở chế độ học flashcard / ôn tập khi có
  const learnUrl = (m) => `learn.html?id=${encodeURIComponent(set.id)}&mode=${m}`;
  $('stStart').addEventListener('click', () => {
    if (demoSet) { toast(CapyPrefs.lang === 'vi' ? 'Dữ liệu mẫu · Chỉ để xem trước.' : 'Sample data · Preview only.'); return; }
    location.href = learnUrl('learn');
  });
  $('stReview').addEventListener('click', () => {
    if (demoSet) { toast(CapyPrefs.lang === 'vi' ? 'Dữ liệu mẫu · Chỉ để xem trước.' : 'Sample data · Preview only.'); return; }
    const any = vocab.some((v) => getWordStatus(set.id, v.w) !== 'new');
    if (!any) { toast(t('Learn some words first, then come back to review 🐾')); return; }
    location.href = learnUrl('review');
  });

  render();
})();
