/* ==========================================================
   CapyLearn – Vocabulary Sets
   - Danh mục: tạo mới, đổi tên, xóa (lưu trong trình duyệt)
   - Bộ từ: tìm kiếm, lọc theo danh mục, tạo / sửa / xóa
   ========================================================== */
const { ICONS, getCategories, saveCategories, getSets, saveSets, setMeta, splitName, escapeHtml, isSaved, toggleSaved } = CapyData;
const BOOKMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>';

let cats = getCategories();
let sets = getSets();
let demoUser = null;
try { demoUser = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
const vocabDemo = window.CapyProgressDemo && window.CapyProgressDemo.get(demoUser);
const demoIds = new Set(vocabDemo ? vocabDemo.sets.map((s) => s.id) : []);
const demoNotice = document.getElementById('vocabDemoNotice');
if (demoNotice) {
  demoNotice.hidden = !vocabDemo;
  demoNotice.textContent = CapyPrefs.lang === 'vi'
    ? 'Dữ liệu mẫu · Ba bộ từ và tiến độ học chỉ để xem trước.'
    : 'Sample data · Three vocabulary sets and their progress are a preview.';
}
let activeCat = 'all';
let query = '';
let editingId = null;
let editingCat = null;

const catList = document.getElementById('catList');
const grid = document.getElementById('setGrid');
const empty = document.getElementById('emptyState');
const search = document.getElementById('searchInput');

const CAT_ICONS = {
  all: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  levels: '<path d="M3 20h5v-5h5v-5h5V5h3"/><path d="M3 20h18"/>',
  exams: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2V11"/>',
  topics: '<path d="M20.5 11.5c0 4.1-3.8 7.5-8.5 7.5-1.3 0-2.6-.3-3.7-.8L3.5 19.5l1.4-3.8C4 14.5 3.5 13 3.5 11.5 3.5 7.4 7.3 4 12 4s8.5 3.4 8.5 7.5z"/>',
  custom: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>',
  none: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',
};
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>';

const catLabel = (c) => t(c.label); // tên mặc định (Levels...) có bản dịch, tên tự đặt giữ nguyên
const persistCats = () => saveCategories(cats);
const persistSets = () => saveSets(sets);

// ---------- Categories ----------
function renderCats() {
  const lib = library();
  const count = (id) => lib.filter((s) => s.category === id).length;
  const ids = new Set(cats.map((c) => c.id));
  const uncategorized = lib.filter((s) => !ids.has(s.category)).length;

  const rows = [
    { id: 'all', label: 'All Sets', icon: 'all', n: lib.length, fixed: true },
    ...cats.map((c) => ({ ...c, n: count(c.id) })),
  ];
  if (uncategorized) rows.push({ id: 'none', label: 'Uncategorized', icon: 'none', n: uncategorized, fixed: true });

  catList.innerHTML = rows.map((c) => `
    <li class="cat-row">
      <button type="button" class="cat${c.id === activeCat ? ' is-active' : ''}" data-cat="${c.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${CAT_ICONS[c.icon] || CAT_ICONS.custom}</svg>
        <span class="cat__name" data-no-i18n>${escapeHtml(c.fixed ? t(c.label) : catLabel(c))}</span>
        <span class="cat__count">${c.n}</span>
      </button>
      ${c.fixed ? '' : `<button type="button" class="cat-edit" data-edit-cat="${c.id}" aria-label="${escapeHtml(t('Edit category'))}">${PENCIL}</button>`}
    </li>`).join('');

  if (!rows.some((r) => r.id === activeCat)) activeCat = 'all';
}

catList.addEventListener('click', (e) => {
  const edit = e.target.closest('[data-edit-cat]');
  if (edit) { openCatModal(edit.dataset.editCat); return; }
  const btn = e.target.closest('.cat');
  if (!btn) return;
  activeCat = btn.dataset.cat;
  renderCats();
  renderSets();
});

// ---------- Category modal ----------
const catModal = document.getElementById('catModal');
const catForm = document.getElementById('catForm');
const catName = document.getElementById('catName');
const catDeleteBtn = document.getElementById('catDeleteBtn');

function openCatModal(id = null) {
  editingCat = id;
  const c = id ? cats.find((x) => x.id === id) : null;
  document.getElementById('catModalTitle').textContent = t(c ? 'Edit category' : 'New category');
  document.getElementById('catSaveBtn').textContent = t(c ? 'Save' : 'Create');
  catName.value = c ? catLabel(c) : '';
  catDeleteBtn.hidden = !c;
  catModal.showModal();
  catName.focus();
  catName.select();
}

document.getElementById('addCatBtn').addEventListener('click', () => openCatModal());
document.getElementById('catCancelBtn').addEventListener('click', () => catModal.close());

catForm.addEventListener('submit', (e) => {
  const name = catName.value.trim();
  if (!name) { e.preventDefault(); catName.focus(); return; }
  const dup = cats.some((c) => c.id !== editingCat && catLabel(c).toLowerCase() === name.toLowerCase());
  if (dup) { e.preventDefault(); catName.setCustomValidity(t('This category already exists.')); catName.reportValidity(); return; }

  if (editingCat) {
    // nếu tên không đổi (kể cả đang hiện bản dịch) thì giữ tên gốc
    cats = cats.map((c) => (c.id === editingCat && name !== catLabel(c) ? { ...c, label: name } : c));
  } else {
    const id = 'cat-' + Date.now();
    cats.push({ id, label: name, icon: 'custom' });
    activeCat = id;
  }
  persistCats();
  renderCats();
  renderSets();
  fillCatSelect();
});
catName.addEventListener('input', () => catName.setCustomValidity(''));

catDeleteBtn.addEventListener('click', () => {
  const c = cats.find((x) => x.id === editingCat);
  if (!c) return;
  const n = sets.filter((s) => s.category === c.id).length;
  const msg = n
    ? t('Delete category "{name}"? Its {n} sets will move to Uncategorized.', { name: catLabel(c), n })
    : t('Delete category "{name}"?', { name: catLabel(c) });
  if (!confirm(msg)) return;
  cats = cats.filter((x) => x.id !== c.id);
  sets = sets.map((s) => (s.category === c.id ? { ...s, category: null } : s));
  persistCats();
  persistSets();
  catModal.close();
  if (activeCat === c.id) activeCat = 'all';
  renderCats();
  renderSets();
  fillCatSelect();
});

// ---------- Sets ----------
// Thư viện chỉ gồm bộ có sẵn; bộ tự tạo (own) nằm ở trang Đã lưu
const library = () => vocabDemo
  ? [...vocabDemo.sets, ...sets.filter((s) => !s.own && !demoIds.has(s.id))]
  : sets.filter((s) => !s.own);

function inActiveCat(s) {
  if (activeCat === 'all') return true;
  if (activeCat === 'none') return !cats.some((c) => c.id === s.category);
  return s.category === activeCat;
}

function renderSets() {
  const q = query.trim().toLowerCase();
  const list = library().filter((s) => inActiveCat(s) && (!q || s.name.toLowerCase().includes(q)));

  empty.hidden = list.length > 0;
  grid.innerHTML = list.map((s, i) => {
    const nm = splitName(s.name);
    return `
    <li class="vcard" data-id="${s.id}" style="animation-delay:${Math.min(i, 12) * 35}ms">
      <div class="vcard__top">
        <img src="${s.icon}" alt="" class="vcard__icon">
        <div>
          ${nm.tag ? `<span class="vcard__tag" data-no-i18n>${escapeHtml(nm.tag)}</span>` : ''}
          <p class="vcard__name" data-no-i18n>${escapeHtml(nm.title)}</p>
          <p class="vcard__count">${setMeta(s)}</p>
        </div>
      </div>
      <div class="vcard__bottom">
        <div class="bar"><div class="bar__fill" data-w="${s.progress}"></div></div>
        <span class="vcard__pct">${s.progress}%</span>
      </div>
      ${demoIds.has(s.id) ? '' : `<button type="button" class="vbook${isSaved(s.id) ? ' is-on' : ''}" data-act="save" aria-pressed="${isSaved(s.id)}" aria-label="${escapeHtml(t('Save'))}" title="${escapeHtml(t('Save'))}">${BOOKMARK}</button>
      <button type="button" class="more" aria-label="Tùy chọn">···</button>`}
    </li>`;
  }).join('');

  requestAnimationFrame(() => setTimeout(() =>
    grid.querySelectorAll('.bar__fill').forEach((b) => (b.style.width = b.dataset.w + '%')), 60));
}

search.addEventListener('input', () => { query = search.value; renderSets(); });

// ---------- Card menu ----------
function closeMenus() { grid.querySelectorAll('.menu').forEach((m) => m.remove()); }

grid.addEventListener('click', (e) => {
  const card = e.target.closest('.vcard');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.closest('.more')) {
    e.stopPropagation();
    const open = card.querySelector('.menu');
    closeMenus();
    if (open) return;
    card.insertAdjacentHTML('beforeend', `
      <div class="menu">
        <button type="button" data-act="edit">${t('✏️ Edit')}</button>
        <button type="button" data-act="delete" class="danger">${t('🗑️ Delete')}</button>
      </div>`);
    return;
  }

  const act = e.target.closest('[data-act]');
  if (act) {
    e.stopPropagation();
    closeMenus();
    if (act.dataset.act === 'save') {
      const on = toggleSaved(id);
      act.classList.toggle('is-on', on);
      act.setAttribute('aria-pressed', on);
      act.classList.remove('pop'); void act.offsetWidth; act.classList.add('pop');
      return;
    }
    if (act.dataset.act === 'edit') openModal(id);
    if (act.dataset.act === 'delete') {
      const s = sets.find((x) => x.id === id);
      if (confirm(t('Delete "{name}"?', { name: s.name }))) {
        sets = sets.filter((x) => x.id !== id);
        persistSets();
        renderCats();
        renderSets();
      }
    }
    return;
  }

  // Bấm vào thẻ: sau này mở trang học flashcard của bộ từ này
  location.href = `set.html?id=${encodeURIComponent(id)}`;
});

document.addEventListener('click', (e) => { if (!e.target.closest('.menu')) closeMenus(); });

// ---------- Create / edit set modal ----------
const modal = document.getElementById('setModal');
const form = document.getElementById('setForm');
const nameInput = document.getElementById('setName');
const catSelect = document.getElementById('setCat');
const iconPick = document.getElementById('iconPick');

function fillCatSelect() {
  catSelect.innerHTML = cats.map((c) => `<option value="${c.id}">${escapeHtml(catLabel(c))}</option>`).join('');
}
fillCatSelect();

iconPick.innerHTML = ICONS.map((src, i) => `
  <label><input type="radio" name="icon" value="${src}"${i === 0 ? ' checked' : ''}><img src="${src}" alt="Icon ${i + 1}"></label>`).join('');

function openModal(id = null) {
  if (!cats.length) { openCatModal(); return; } // cần ít nhất một danh mục
  editingId = id;
  const s = id ? sets.find((x) => x.id === id) : null;
  document.getElementById('modalTitle').textContent = t(s ? 'Edit set' : 'Create a new set');
  document.getElementById('saveBtn').textContent = t(s ? 'Save' : 'Create');
  nameInput.value = s ? s.name : '';
  const fallback = cats.some((c) => c.id === activeCat) ? activeCat : cats[0].id;
  catSelect.value = s && cats.some((c) => c.id === s.category) ? s.category : fallback;
  const icon = s ? s.icon : ICONS[0];
  iconPick.querySelectorAll('input').forEach((r) => (r.checked = r.value === icon));
  modal.showModal();
  nameInput.focus();
}

document.getElementById('cancelBtn').addEventListener('click', () => modal.close());

form.addEventListener('submit', (e) => {
  const name = nameInput.value.trim();
  if (!name) { e.preventDefault(); nameInput.focus(); return; }
  const data = { name, category: catSelect.value, icon: form.icon.value };

  if (editingId) {
    sets = sets.map((s) => (s.id === editingId ? { ...s, ...data } : s));
  } else {
    sets.unshift({ id: 'set-' + Date.now(), words: 0, progress: 0, unit: null, parts: 1, ...data });
  }
  persistSets();
  renderCats();
  renderSets();
});

renderCats();
renderSets();
