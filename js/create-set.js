/* ==========================================================
   CapyLearn – Tạo / sửa bộ từ của riêng bạn
   create-set.html           → tạo mới
   create-set.html?id=own-…  → sửa bộ đã tạo
   3 cách nhập: thủ công · tải file CSV/Excel · dán danh sách
   ========================================================== */
(function () {
  const { ICONS, getSets, saveSets, getCategories, toggleSaved, isSaved, escapeHtml } = CapyData;

  const editId = new URLSearchParams(location.search).get('id');
  const editing = editId ? getSets().find((s) => s.id === editId && s.own) : null;

  const $ = (id) => document.getElementById(id);
  const rowsEl = $('csRows');
  const nameEl = $('csName');
  const topicEl = $('csTopic');
  const errorEl = $('csError');
  let dirty = false;

  const GRIP = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>';

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  // ---------- Chủ đề ----------
  topicEl.innerHTML = `<option value="">${escapeHtml(t('Choose a topic'))}</option>` +
    getCategories().map((c) => `<option value="${c.id}">${escapeHtml(t(c.label))}</option>`).join('');

  // ---------- Bảng từ ----------
  function rowHTML(word = '', meaning = '') {
    return `
      <li class="cs-row">
        <button type="button" class="cs-handle" aria-label="${escapeHtml(t('Drag to reorder'))}" tabindex="-1">${GRIP}</button>
        <input class="cs-word" value="${escapeHtml(word)}" placeholder="${escapeHtml(t('Enter a word...'))}" aria-label="${escapeHtml(t('Word'))}">
        <input class="cs-mean" value="${escapeHtml(meaning)}" placeholder="${escapeHtml(t('Enter the meaning...'))}" aria-label="${escapeHtml(t('Meaning'))}">
        <button type="button" class="cs-del" aria-label="${escapeHtml(t('Delete'))}">${TRASH}</button>
      </li>`;
  }

  // luôn giữ đúng 1 dòng trống ở cuối để gõ tiếp
  function ensureBlank() {
    const rows = [...rowsEl.children];
    rows.forEach((r) => r.classList.remove('cs-row--blank'));
    const isEmpty = (r) => !r.querySelector('.cs-word').value.trim() && !r.querySelector('.cs-mean').value.trim();
    while (rows.length > 1 && isEmpty(rows[rows.length - 1]) && isEmpty(rows[rows.length - 2])) {
      rows.pop().remove();
    }
    const last = rowsEl.lastElementChild;
    if (!last || !isEmpty(last)) rowsEl.insertAdjacentHTML('beforeend', rowHTML());
    rowsEl.lastElementChild.classList.add('cs-row--blank');
    updateCount();
  }

  function words() {
    return [...rowsEl.children]
      .map((r) => ({ w: r.querySelector('.cs-word').value.trim(), m: r.querySelector('.cs-mean').value.trim(), row: r }))
      .filter((x) => x.w || x.m);
  }

  function updateCount() {
    const n = words().length;
    $('csCount').textContent = n ? t(n === 1 ? '{n} word' : '{n} words', { n }) : '';
  }

  function addWords(list) {
    // thêm vào trước dòng trống cuối, bỏ qua từ đã có
    const have = new Set(words().map((x) => x.w.toLowerCase()));
    let added = 0;
    const blank = rowsEl.lastElementChild;
    list.forEach(({ w, m }) => {
      if (!w || have.has(w.toLowerCase())) return;
      have.add(w.toLowerCase());
      blank.insertAdjacentHTML('beforebegin', rowHTML(w, m));
      added++;
    });
    if (added) dirty = true;
    ensureBlank();
    return added;
  }

  rowsEl.addEventListener('input', (e) => {
    dirty = true;
    e.target.classList.remove('is-invalid');
    ensureBlank();
  });
  rowsEl.addEventListener('click', (e) => {
    const del = e.target.closest('.cs-del');
    if (!del) return;
    del.closest('.cs-row').remove();
    dirty = true;
    ensureBlank();
  });
  // Enter ở ô nghĩa → nhảy xuống dòng dưới
  rowsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const row = e.target.closest('.cs-row');
    if (e.target.classList.contains('cs-word')) row.querySelector('.cs-mean').focus();
    else if (row.nextElementSibling) row.nextElementSibling.querySelector('.cs-word').focus();
  });

  $('csAdd').addEventListener('click', () => {
    ensureBlank();
    rowsEl.lastElementChild.querySelector('.cs-word').focus();
  });

  // ---------- Kéo thả để đổi thứ tự ----------
  let dragRow = null;
  rowsEl.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.cs-handle');
    if (h) h.closest('.cs-row').draggable = true;
  });
  rowsEl.addEventListener('dragstart', (e) => {
    dragRow = e.target.closest('.cs-row');
    if (!dragRow) return;
    dragRow.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  rowsEl.addEventListener('dragover', (e) => {
    if (!dragRow) return;
    e.preventDefault();
    const over = e.target.closest('.cs-row');
    rowsEl.querySelectorAll('.is-over').forEach((r) => r.classList.remove('is-over'));
    if (over && over !== dragRow && !over.classList.contains('cs-row--blank')) over.classList.add('is-over');
  });
  rowsEl.addEventListener('drop', (e) => {
    e.preventDefault();
    const over = e.target.closest('.cs-row');
    if (dragRow && over && over !== dragRow && !over.classList.contains('cs-row--blank')) {
      const after = [...rowsEl.children].indexOf(dragRow) < [...rowsEl.children].indexOf(over);
      over[after ? 'after' : 'before'](dragRow);
      dirty = true;
    }
  });
  rowsEl.addEventListener('dragend', () => {
    if (dragRow) { dragRow.classList.remove('is-dragging'); dragRow.draggable = false; }
    rowsEl.querySelectorAll('.is-over').forEach((r) => r.classList.remove('is-over'));
    dragRow = null;
  });

  // ---------- Tabs ----------
  function showTab(name) {
    document.querySelectorAll('.cs-tab').forEach((b) => {
      const on = b.dataset.tab === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on);
    });
    document.querySelectorAll('.cs-panel').forEach((p) => (p.hidden = p.dataset.panel !== name));
  }
  document.querySelectorAll('.cs-tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

  // ---------- Đọc danh sách dán vào ----------
  // "word - meaning" | "word<TAB>meaning" | "word: meaning" | "word, meaning" | "word = meaning"
  function parseLines(text) {
    return text.split(/\r?\n/).map((line) => {
      line = line.trim();
      if (!line) return null;
      const m = line.match(/\t|\s[-–—=]\s|\s*:\s*|\s*,\s*/);
      if (!m) return { w: line, m: '' };
      return { w: line.slice(0, m.index).trim(), m: line.slice(m.index + m[0].length).trim() };
    }).filter((x) => x && x.w);
  }

  const pasteEl = $('csPaste');
  pasteEl.addEventListener('input', () => {
    const n = parseLines(pasteEl.value).length;
    $('csPasteCount').textContent = n ? t(n === 1 ? '{n} word found' : '{n} words found', { n }) : '';
  });
  $('csPasteAdd').addEventListener('click', () => {
    const list = parseLines(pasteEl.value);
    if (!list.length) { pasteEl.focus(); return; }
    const added = addWords(list);
    pasteEl.value = '';
    $('csPasteCount').textContent = '';
    showTab('manual');
    toast(t('Added {n} words to the list', { n: added }));
  });

  // ---------- Tải file CSV / Excel ----------
  function parseCSV(text) {
    const out = [];
    text.split(/\r?\n/).forEach((line) => {
      if (!line.trim()) return;
      const cells = [];
      let cur = '', q = false;
      const sep = line.includes('\t') ? '\t' : line.includes(';') && !line.includes(',') ? ';' : ',';
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
        else if (c === sep && !q) { cells.push(cur); cur = ''; }
        else cur += c;
      }
      cells.push(cur);
      out.push(cells);
    });
    return out;
  }

  // dòng đầu là tiêu đề ("word", "từ vựng"...) thì bỏ qua
  function rowsToWords(rows) {
    const list = rows.map((r) => ({ w: String(r[0] ?? '').trim(), m: String(r[1] ?? '').trim() })).filter((x) => x.w);
    if (list.length && /^(word|words|term|từ|từ vựng|vocabulary)$/i.test(list[0].w)) list.shift();
    return list;
  }

  function loadXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = () => res(window.XLSX);
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  const fileMsg = $('csFileMsg');
  async function handleFile(file) {
    if (!file) return;
    fileMsg.classList.remove('is-error');
    fileMsg.textContent = t('Reading {name}…', { name: file.name });
    try {
      let rows;
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        const XLSX = await loadXLSX();
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
      } else {
        rows = parseCSV(await file.text());
      }
      const list = rowsToWords(rows);
      if (!list.length) throw new Error('empty');
      const added = addWords(list);
      if (!nameEl.value.trim()) nameEl.value = file.name.replace(/\.[^.]+$/, '');
      fileMsg.textContent = '';
      showTab('manual');
      toast(t('Imported {n} words from {name}', { n: added, name: file.name }));
    } catch (err) {
      fileMsg.classList.add('is-error');
      fileMsg.textContent = t('Couldn’t read this file. Use 2 columns: word and meaning.');
    }
  }

  const drop = $('csDrop');
  $('csFile').addEventListener('change', (e) => { handleFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); });

  // ---------- Lưu ----------
  function pickIcon(name) {
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return ICONS[h % ICONS.length];
  }

  $('csCreate').addEventListener('click', () => {
    errorEl.textContent = '';
    const name = nameEl.value.trim();
    const list = words();
    if (!name) {
      nameEl.classList.add('is-invalid');
      nameEl.focus();
      errorEl.textContent = t('Please give your set a name.');
      return;
    }
    if (!list.length) {
      showTab('manual');
      rowsEl.querySelector('.cs-word').focus();
      errorEl.textContent = t('Add at least one word.');
      return;
    }
    const missing = list.filter((x) => !x.w || !x.m);
    if (missing.length) {
      showTab('manual');
      missing.forEach((x) => x.row.querySelector(x.w ? '.cs-mean' : '.cs-word').classList.add('is-invalid'));
      missing[0].row.querySelector(missing[0].w ? '.cs-mean' : '.cs-word').focus();
      errorEl.textContent = t('Some words are missing a meaning.');
      return;
    }

    const vocab = list.map(({ w, m }) => ({ w, m }));
    const n = vocab.length;
    const data = {
      name,
      category: topicEl.value || null,
      vocab,
      words: n,
      unit: n > 80 ? 'part' : null,
      parts: n > 80 ? Math.ceil(n / 60) : 1,
    };
    let sets = getSets();
    let id = editId;
    if (editing) {
      sets = sets.map((s) => (s.id === editId ? { ...s, ...data } : s));
    } else {
      id = 'own-' + Date.now();
      sets.unshift({ id, icon: pickIcon(name), progress: 0, own: true, ...data });
    }
    saveSets(sets);
    if (!isSaved(id)) toggleSaved(id, 'set'); // bộ tự tạo luôn nằm trong Đã lưu
    dirty = false;
    try { sessionStorage.setItem('capylearn_flash', t(editing ? 'Changes saved ✨' : 'Set created 🎉')); } catch (e) { /* ignore */ }
    location.href = 'saved.html';
  });

  nameEl.addEventListener('input', () => { dirty = true; nameEl.classList.remove('is-invalid'); });
  topicEl.addEventListener('change', () => { dirty = true; });

  // cảnh báo khi rời trang mà chưa lưu
  addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- Khởi tạo ----------
  if (editing) {
    $('csTitle').textContent = t('Edit set');
    $('csCreateLabel').textContent = t('Save changes');
    document.title = t('Edit set') + ' – CapyLearn';
    nameEl.value = editing.name;
    topicEl.value = editing.category && getCategories().some((c) => c.id === editing.category) ? editing.category : '';
    (editing.vocab || []).forEach((v) => rowsEl.insertAdjacentHTML('beforeend', rowHTML(v.w, v.m)));
  }
  ensureBlank();
})();
