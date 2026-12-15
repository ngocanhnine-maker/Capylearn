/* ==========================================================
   CapyLearn – Saved (Đã lưu)
   Hiện các bộ từ / thẻ từ đã lưu; lọc, tìm, sắp xếp, bỏ lưu, yêu thích.
   ========================================================== */
(function () {
  const { getSets, saveSets, getCategories, getSaved, toggleSaved, setMeta, splitName, escapeHtml } = CapyData;

  const grid = document.getElementById('svGrid');
  const empty = document.getElementById('svEmpty');
  const search = document.getElementById('svSearch');
  const sort = document.getElementById('svSort');
  const toast = document.getElementById('toast');
  let demoUser = null;
  try { demoUser = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
  const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(demoUser);
  const demoIds = new Set(demo ? demo.sets.map((s) => s.id) : []);
  const demoNotice = document.getElementById('savedDemoNotice');
  if (demoNotice) {
    demoNotice.hidden = !demo;
    demoNotice.textContent = CapyPrefs.lang === 'vi'
      ? 'Dữ liệu mẫu · Các bộ đang học chỉ để xem trước.'
      : 'Sample data · Sets in progress are a preview.';
  }
  // 4 nhóm: đang học · đã học · bộ của bạn · bộ đã lưu từ thư viện
  const FILTERS = {
    learning: (it) => it.type === 'set' && it.set.progress > 0 && it.set.progress < 100,
    done: (it) => it.type === 'set' && it.set.progress >= 100,
    own: (it) => it.own,
    saved: (it) => it.type === 'set' && !it.own,
  };
  const EMPTY = {
    learning: ['No sets in progress', 'Start learning one of your sets and it will show up here.', null],
    done: ['No completed sets yet', 'Finish a set to see it here. You’ve got this!', null],
    own: ['You haven’t created a set yet', 'Create your own set with the words you want to learn.', 'create'],
    saved: ['No saved sets yet', 'Tap the bookmark on any vocabulary set to keep it here.', 'browse'],
  };
  let filter = 'saved';

  const BOOKMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>';

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('is-show'), 2200);
  }

  // Gộp mục đã lưu với dữ liệu bộ từ hiện tại (bộ đã bị xóa thì bỏ qua)
  function items() {
    const sets = getSets();
    const cats = getCategories();
    const actual = getSaved().filter((it) => !demoIds.has(it.id)).map((it) => {
      if (it.type === 'set') {
        const s = sets.find((x) => x.id === it.id);
        if (!s) return null;
        const cat = cats.find((c) => c.id === s.category);
        return { ...it, name: s.name, words: s.words, set: s, own: !!s.own, catLabel: s.own ? t('My set') : cat ? t(cat.label) : t('Uncategorized') };
      }
      return { ...it, name: it.word, words: 1 };
    }).filter(Boolean);
    if (!demo) return actual;
    return [...actual, ...demo.sets.map((s, i) => ({
      id: s.id, type: 'set', name: s.name, words: s.words, set: s,
      own: false, catLabel: t('Topics'), savedAt: Date.now() - i * 1000, demo: true,
    }))];
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const all = items();
    // số lượng trên từng nút lọc
    document.querySelectorAll('.chip').forEach((c) => {
      const n = all.filter(FILTERS[c.dataset.filter]).length;
      c.querySelector('.chip__n').textContent = n ? n : '';
    });
    let list = all.filter((it) => FILTERS[filter](it) && (!q || it.name.toLowerCase().includes(q)));

    const by = sort.value;
    list.sort((a, b) =>
      by === 'old' ? a.savedAt - b.savedAt
        : by === 'az' ? a.name.localeCompare(b.name)
          : by === 'words' ? b.words - a.words
            : b.savedAt - a.savedAt);

    // trạng thái trống phù hợp với từng bộ lọc
    empty.hidden = list.length > 0;
    if (!list.length) {
      const msg = q ? ['No matches', 'Try another keyword.', null] : EMPTY[filter];
      document.getElementById('svEmptyTitle').textContent = t(msg[0]);
      document.getElementById('svEmptyText').textContent = t(msg[1]);
      const btn = document.getElementById('svEmptyBtn');
      btn.hidden = !msg[2];
      if (msg[2] === 'create') { btn.href = 'create-set.html'; btn.textContent = t('Create Set'); }
      if (msg[2] === 'browse') { btn.href = 'vocab-sets.html'; btn.textContent = t('Browse vocabulary sets'); }
    }

    grid.innerHTML = list.map((it, i) => {
      const icon = it.type === 'set'
        ? `<img src="${it.set.icon}" alt="" class="sv-item__icon">`
        : '<span class="sv-item__card-icon">🃏</span>';
      const nm = it.type === 'set' ? splitName(it.name) : { tag: '', title: it.name };
      const meta = it.type === 'set' ? setMeta(it.set) : escapeHtml(it.meaning || '');
      const cat = it.type === 'set' ? `<span class="${it.own ? 'sv-own' : 'sv-item__cat'}" data-no-i18n>${escapeHtml(it.catLabel)}</span>` : '';
      const firstBtn = it.demo ? '' : it.own
        ? `<button type="button" class="icon-btn" data-act="more" aria-label="Tùy chọn">···</button>`
        : `<button type="button" class="icon-btn is-on" data-act="unsave" aria-label="${escapeHtml(t('Remove from saved'))}" title="${escapeHtml(t('Remove from saved'))}">${BOOKMARK}</button>`;
      return `
        <li class="sv-item" data-id="${it.id}" data-type="${it.type}" style="animation-delay:${Math.min(i, 12) * 35}ms">
          ${icon}
          <div>
            ${nm.tag ? `<span class="sv-item__tag-top" data-no-i18n>${escapeHtml(nm.tag)}</span>` : ''}
            <p class="sv-item__name" data-no-i18n>${escapeHtml(nm.title)}</p>
            <p class="sv-item__meta">${meta}</p>
            ${cat}
          </div>
          <div class="sv-actions">
            ${firstBtn}
          </div>
        </li>`;
    }).join('');
  }

  grid.addEventListener('click', (e) => {
    const li = e.target.closest('.sv-item');
    if (!li) return;
    const { id, type } = li.dataset;
    const act = e.target.closest('[data-act]');

    if (act && act.dataset.act === 'unsave') {
      toggleSaved(id, type);
      li.classList.add('is-leaving');
      li.addEventListener('animationend', render, { once: true });
      showToast(t('Removed from Saved'));
      if (window.CapySidebar) CapySidebar.refresh();
      return;
    }
    if (act && act.dataset.act === 'more') {
      const open = li.querySelector('.menu');
      closeMenus();
      if (!open) {
        li.insertAdjacentHTML('beforeend', `
          <div class="menu">
            <button type="button" data-act="edit">${t('✏️ Edit')}</button>
            <button type="button" data-act="delete" class="danger">${t('🗑️ Delete')}</button>
          </div>`);
      }
      e.stopPropagation();
      return;
    }
    if (act && act.dataset.act === 'edit') { closeMenus(); location.href = `create-set.html?id=${encodeURIComponent(id)}`; return; }
    if (act && act.dataset.act === 'delete') {
      closeMenus();
      const s = getSets().find((x) => x.id === id);
      if (s && confirm(t('Delete "{name}"?', { name: s.name }))) {
        saveSets(getSets().filter((x) => x.id !== id));
        toggleSaved(id, 'set');
        render();
        if (window.CapySidebar) CapySidebar.refresh();
      }
      return;
    }
    // bấm vào thẻ: sau này mở trang học flashcard
    if (type === 'set') location.href = `set.html?id=${encodeURIComponent(id)}`;
  });

  function setFilter(name) {
    filter = name;
    document.querySelectorAll('.chip').forEach((c) => {
      const on = c.dataset.filter === name;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-selected', on);
    });
    render();
  }
  document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));
  function closeMenus() { grid.querySelectorAll('.menu').forEach((m) => m.remove()); }
  document.addEventListener('click', (e) => { if (!e.target.closest('.menu')) closeMenus(); });

  // ---------- Tạo / sửa bộ từ của riêng bạn: trang create-set.html ----------
  document.getElementById('createBtn').addEventListener('click', () => { location.href = 'create-set.html'; });

  // thông báo sau khi tạo / sửa xong
  try {
    const flash = sessionStorage.getItem('capylearn_flash');
    if (flash) { sessionStorage.removeItem('capylearn_flash'); setTimeout(() => showToast(flash), 300); }
  } catch (e) { /* ignore */ }

  search.addEventListener('input', render);
  sort.addEventListener('change', render);

  // mở nhóm đầu tiên có dữ liệu; vừa tạo / sửa bộ thì mở "Bộ từ của bạn"
  (function pickStart() {
    let fromCreate = false;
    try { fromCreate = !!sessionStorage.getItem('capylearn_flash'); } catch (e) { /* ignore */ }
    const all = items();
    const first = ['learning', 'done', 'own', 'saved'].find((f) => all.some(FILTERS[f]));
    setFilter(fromCreate ? 'own' : first || 'saved');
  })();
})();
