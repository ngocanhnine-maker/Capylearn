/* ==========================================================
   CapyLearn – Trang quản trị (admin.html)
   Cần: đăng nhập Supabase + vai trò admin (bảng profiles, xem supabase/admin.sql).
   Quyền thật nằm ở máy chủ (RLS); trang này chỉ là giao diện.
   - Tổng quan: số người học, đăng ký mới, hoạt động, bài kiểm tra
   - Người dùng: tìm kiếm, xem chi tiết, cấp / bỏ quyền admin, khóa / mở khóa
   - Thư viện: thêm / sửa / xóa bộ từ chung (bảng library_sets)
   - Thông báo: gửi tới chuông thông báo của mọi người (bảng announcements)
   ========================================================== */
(async function () {
  const $ = (id) => document.getElementById(id);
  try { await main(); } catch (err) {
    console.error('[admin]', err);
    $('adGate').hidden = false;
    $('adApp').hidden = true;
    $('adGateTitle').textContent = t('Something went wrong');
    $('adGateText').textContent = t('Try reloading the page (Cmd + Shift + R). If it keeps happening, tell the developer:') + '\n' + (err && err.message || err);
  }

  async function main() {
  const { escapeHtml: esc, fmtNum, dateKey, calcStreaks, ICONS } = CapyData;
  const DAY = 864e5;
  const AVATARS = ['avatar-coffee', 'logo-wink', 'capy-glasses', 'capy-reading', 'capy-sleep', 'capy-books'];
  const ICO = (p, sw = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const PENCIL = ICO('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>');
  const TRASH = ICO('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>');

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  // ---------- Cổng vào ----------
  function gate(title, text, btn) {
    $('adGate').hidden = false;
    $('adApp').hidden = true;
    $('adGateTitle').textContent = t(title);
    $('adGateText').innerHTML = text;
    $('adGateBtn').hidden = !btn;
    if (btn) { $('adGateBtn').textContent = t(btn.label); $('adGateBtn').href = btn.href; }
  }

  const cloud = typeof CapyCloud !== 'undefined' && CapyCloud.enabled ? CapyCloud : null;
  if (!cloud) return gate('The database isn’t connected', esc(t('Fill in js/supabase-config.js to use the admin page.')));
  const db = await cloud.client();
  if (!db) return gate('Can’t reach the server', esc(t('Check your connection and reload the page.')));
  const { data: { session } } = await db.auth.getSession();
  if (!session) return gate('Please log in', esc(t('Log in with an admin account to continue.')), { label: 'Log in', href: 'login.html' });
  const me = session.user.id;

  const { data: amAdmin, error: adminErr } = await db.rpc('is_admin');
  if (adminErr) {
    return gate('One more setup step', esc(t('Run supabase/admin.sql in the Supabase SQL Editor, then make yourself an admin:'))
      + `<br><code>update public.profiles set role = 'admin' where email = '${esc(session.user.email)}';</code>`);
  }
  if (!amAdmin) return gate('Admins only', esc(t('This page is only for CapyLearn admins. Ask an admin to give your account access.')), { label: 'Back to Dashboard', href: 'dashboard.html' });

  $('adGate').hidden = true;
  $('adApp').hidden = false;

  // ---------- Dữ liệu ----------
  let profiles = [];
  let learners = []; // profiles + số liệu tính từ user_data
  let library = [];
  let anns = [];

  const parse = (v, d) => { try { const x = JSON.parse(v); return x == null ? d : x; } catch (e) { return d; } };

  async function loadUsers() {
    const [p, u] = await Promise.all([
      db.from('profiles').select('id,email,name,role,banned,created_at,last_seen').order('created_at', { ascending: false }),
      db.from('user_data').select('user_id,key,value').in('key', ['capylearn_study_log', 'capylearn_tests', 'capylearn_sets_v2', 'capylearn_user']),
    ]);
    if (p.error) { toast(p.error.message); return; }
    profiles = p.data || [];
    const byUser = {};
    (u.data || []).forEach((r) => { (byUser[r.user_id] = byUser[r.user_id] || {})[r.key] = r.value; });

    const weekAgo = Date.now() - 7 * DAY;
    learners = profiles.map((pr) => {
      const d = byUser[pr.id] || {};
      const rawLog = parse(d.capylearn_study_log, {});
      const log = {};
      let wordsTotal = 0, wordsWeek = 0;
      Object.entries(rawLog).forEach(([k, v]) => {
        if (!v || !v.s) return;
        log[k] = v.s;
        wordsTotal += v.w || 0;
        if (Date.parse(k + 'T00:00:00') >= weekAgo - DAY) wordsWeek += v.w || 0;
      });
      const sets = parse(d.capylearn_sets_v2, []);
      const learned = Array.isArray(sets) ? sets.reduce((s, x) => s + Math.round(((x.words || 0) * (x.progress || 0)) / 100), 0) : 0;
      const own = Array.isArray(sets) ? sets.filter((x) => String(x.id).startsWith('own-')).length : 0;
      const runs = [];
      (parse(d.capylearn_tests, []) || []).forEach((tst) => (tst.results || []).forEach((r) => {
        if (r && r.total) runs.push({ name: tst.name || t('Test'), pct: Math.round((r.score / r.total) * 100), score: r.score, total: r.total, at: r.at });
      }));
      runs.sort((a, b) => b.at - a.at);
      const profile = parse(d.capylearn_user, {});
      const lastStudy = Object.keys(log).sort().pop();
      return {
        ...pr,
        name: pr.name || profile.name || (pr.email || '').split('@')[0],
        avatar: profile.avatar === 'custom' && profile.avatarData ? profile.avatarData : `assets/${AVATARS.includes(profile.avatar) ? profile.avatar : AVATARS[0]}.png`,
        sticker: !(profile.avatar === 'custom' && profile.avatarData) && profile.avatar && profile.avatar !== 'avatar-coffee',
        studyDays: Object.keys(log).length,
        streak: calcStreaks(log).cur,
        wordsTotal, wordsWeek, learned, own, runs,
        avg: runs.length ? Math.round(runs.reduce((s, r) => s + r.pct, 0) / runs.length) : null,
        active: Math.max(pr.last_seen ? Date.parse(pr.last_seen) : 0, lastStudy ? Date.parse(lastStudy + 'T12:00:00') : 0),
      };
    });
    $('adUsersN').textContent = learners.length;
  }

  async function loadLibrary() {
    const { data, error } = await db.from('library_sets').select('*').order('sort', { ascending: true });
    if (error) { toast(error.message); return; }
    library = data || [];
    $('adLibN').textContent = library.length;
  }

  async function loadAnns() {
    const { data, error } = await db.from('announcements').select('*').order('created_at', { ascending: false }).limit(50);
    if (error) { toast(error.message); return; }
    anns = data || [];
  }

  // ---------- Định dạng ----------
  const months = CapyPrefs.months;
  const fmtDay = (ms) => { const d = new Date(ms); return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`; };
  function ago(ms) {
    if (!ms) return t('Never');
    const m = Math.floor((Date.now() - ms) / 6e4);
    if (m < 2) return t('Just now');
    if (m < 60) return t('{n} minutes ago', { n: m });
    const h = Math.floor(m / 60);
    if (h < 24) return t(h === 1 ? '{n} hour ago' : '{n} hours ago', { n: h });
    const d = Math.floor(h / 24);
    if (d < 30) return t(d === 1 ? '{n} day ago' : '{n} days ago', { n: d });
    return fmtDay(ms);
  }
  const avatarImg = (u, big) => `<img class="ad-avatar${big ? ' ad-avatar--big' : ''}${u.sticker ? ' is-sticker' : ''}" src="${esc(u.avatar)}" alt="">`;
  const badges = (u) => (u.role === 'admin' ? `<span class="ad-badge ad-badge--admin">${t('Admin')}</span>` : '')
    + (u.banned ? `<span class="ad-badge ad-badge--locked">${t('Locked')}</span>` : '')
    + (u.id === me ? `<span class="ad-badge ad-badge--you">${t('You')}</span>` : '');

  // ---------- Tabs ----------
  document.querySelectorAll('.ad-tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  function showTab(id) {
    document.querySelectorAll('.ad-tab').forEach((b) => { b.classList.toggle('is-on', b.dataset.tab === id); b.setAttribute('aria-selected', String(b.dataset.tab === id)); });
    document.querySelectorAll('.ad-panel').forEach((p) => { p.hidden = p.dataset.panel !== id; });
    history.replaceState(null, '', '#' + id);
  }

  // ---------- Tổng quan ----------
  function renderOverview() {
    const weekAgo = Date.now() - 7 * DAY;
    $('ovUsers').textContent = fmtNum(learners.length);
    $('ovNew').textContent = fmtNum(learners.filter((u) => Date.parse(u.created_at) >= weekAgo).length);
    $('ovActive').textContent = fmtNum(learners.filter((u) => u.active >= weekAgo).length);
    $('ovTests').textContent = fmtNum(learners.reduce((s, u) => s + u.runs.length, 0));

    const today = new Date();
    const days = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 13 + i));
    const counts = days.map((d) => learners.filter((u) => dateKey(new Date(u.created_at)) === dateKey(d)).length);
    const max = Math.max(1, ...counts);
    $('ovBars').innerHTML = days.map((d, i) => `
      <div class="ad-bar${i === 13 ? ' is-today' : ''}" title="${d.getDate()} ${months[d.getMonth()]}: ${counts[i]}">
        <span class="ad-bar__n">${counts[i] || ''}</span>
        <span class="ad-bar__fill" style="height:${Math.max(2, (counts[i] / max) * 100)}%"></span>
        <span class="ad-bar__d">${i % 2 === 1 ? `${d.getDate()}/${d.getMonth() + 1}` : ''}</span>
      </div>`).join('');

    const top = learners.filter((u) => u.wordsWeek > 0).sort((a, b) => b.wordsWeek - a.wordsWeek).slice(0, 5);
    $('ovTop').innerHTML = top.length
      ? top.map((u) => `<li>${avatarImg(u)}<div class="ad-who"><p class="ad-who__name" data-no-i18n>${esc(u.name)}</p><p class="ad-who__sub">${t('{n}-day streak', { n: u.streak })}</p></div><span class="ad-pill">${t('{n} words', { n: fmtNum(u.wordsWeek) })}</span></li>`).join('')
      : `<p class="ad-empty">${t('No one has studied this week yet.')}</p>`;
  }

  // ---------- Người dùng ----------
  let usFilter = 'all';
  $('usSearch').addEventListener('input', renderUsers);
  $('usFilter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    usFilter = b.dataset.f;
    $('usFilter').querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('is-on', x === b));
    renderUsers();
  });
  function renderUsers() {
    const q = $('usSearch').value.trim().toLowerCase();
    const list = learners.filter((u) =>
      (usFilter === 'all' || (usFilter === 'admin' && u.role === 'admin') || (usFilter === 'locked' && u.banned))
      && (!q || (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q)));
    $('usBody').innerHTML = list.map((u) => `
      <tr data-uid="${u.id}" tabindex="0">
        <td><div class="ad-learner">${avatarImg(u)}<div class="ad-who"><p class="ad-who__name"><span data-no-i18n>${esc(u.name)}</span>${badges(u)}</p><p class="ad-who__sub" data-no-i18n>${esc(u.email || '')}</p></div></div></td>
        <td>${fmtDay(Date.parse(u.created_at))}</td>
        <td>${ago(u.active)}</td>
        <td class="num">${fmtNum(u.learned)}</td>
        <td class="num">${fmtNum(u.runs.length)}</td>
        <td><button type="button" class="ad-btn ad-btn--sm" tabindex="-1">${t('View')}</button></td>
      </tr>`).join('');
    $('usEmpty').hidden = list.length > 0;
  }
  $('usBody').addEventListener('click', (e) => { const r = e.target.closest('[data-uid]'); if (r) openUser(r.dataset.uid); });
  $('usBody').addEventListener('keydown', (e) => {
    const r = e.target.closest('[data-uid]');
    if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openUser(r.dataset.uid); }
  });

  let curUser = null;
  function openUser(id) {
    curUser = learners.find((u) => u.id === id);
    if (!curUser) return;
    const u = curUser;
    $('usAvatar').src = u.avatar;
    $('usAvatar').classList.toggle('is-sticker', !!u.sticker);
    $('usName').textContent = u.name;
    $('usEmail').textContent = u.email || '';
    $('usBadges').innerHTML = badges(u) + ` <span class="ad-who__sub">${t('Joined {d}', { d: fmtDay(Date.parse(u.created_at)) })} · ${t('Active {ago}', { ago: ago(u.active).toLowerCase() })}</span>`;
    const stats = [
      [fmtNum(u.learned), 'Words learned'],
      [fmtNum(u.studyDays), 'Study days'],
      [t(u.streak === 1 ? '{n} day' : '{n} days', { n: u.streak }), 'Current streak'],
      [fmtNum(u.runs.length), 'Tests taken'],
      [u.avg == null ? '–' : u.avg + '%', 'Average score'],
      [fmtNum(u.own), 'Own sets'],
    ];
    $('usStats').innerHTML = stats.map(([v, l]) => `<div><b>${v}</b><span>${t(l)}</span></div>`).join('');
    $('usTests').innerHTML = u.runs.length
      ? u.runs.slice(0, 5).map((r) => `<li><span data-no-i18n>${esc(r.name)}</span><span>${r.score}/${r.total} · ${r.pct}% · ${fmtDay(r.at)}</span></li>`).join('')
      : `<li class="is-empty">${t('No tests yet')}</li>`;
    const self = u.id === me;
    $('usSelf').hidden = !self;
    $('usRole').disabled = self;
    $('usLock').disabled = self;
    $('usRole').textContent = t(u.role === 'admin' ? 'Remove admin' : 'Make admin');
    $('usLock').textContent = t(u.banned ? 'Unlock account' : 'Lock account');
    if (!$('usModal').open) $('usModal').showModal();
  }
  $('usClose').addEventListener('click', () => $('usModal').close());

  $('usRole').addEventListener('click', async () => {
    const u = curUser;
    const makeAdmin = u.role !== 'admin';
    const ok = await confirmBox(
      t(makeAdmin ? 'Make {name} an admin?' : 'Remove admin from {name}?', { name: u.name }),
      t(makeAdmin ? 'They’ll be able to edit the library, send announcements and manage learners.' : 'They’ll go back to being a normal learner.'),
      t(makeAdmin ? 'Make admin' : 'Remove admin'));
    if (!ok) return;
    const { error } = await db.rpc('admin_set_role', { target: u.id, new_role: makeAdmin ? 'admin' : 'user' });
    if (error) return toast(error.message);
    u.role = makeAdmin ? 'admin' : 'user';
    toast(t(makeAdmin ? '{name} is now an admin 🛡️' : '{name} is no longer an admin', { name: u.name }));
    renderUsers(); openUser(u.id);
  });

  $('usLock').addEventListener('click', async () => {
    const u = curUser;
    const lock = !u.banned;
    const ok = await confirmBox(
      t(lock ? 'Lock {name}’s account?' : 'Unlock {name}’s account?', { name: u.name }),
      t(lock ? 'They won’t be able to log in or sync their data until you unlock it.' : 'They’ll be able to log in again.'),
      t(lock ? 'Lock account' : 'Unlock account'));
    if (!ok) return;
    const { error } = await db.rpc('admin_set_banned', { target: u.id, ban: lock });
    if (error) return toast(error.message);
    u.banned = lock;
    toast(t(lock ? 'Account locked 🔒' : 'Account unlocked 🔓'));
    renderUsers(); openUser(u.id);
  });

  // ---------- Hộp xác nhận ----------
  function confirmBox(title, text, yes) {
    return new Promise((resolve) => {
      const m = $('cfModal');
      $('cfTitle').textContent = title;
      $('cfText').textContent = text;
      $('cfYes').textContent = yes;
      const done = (v) => { m.close(); $('cfYes').onclick = $('cfNo').onclick = null; resolve(v); };
      $('cfYes').onclick = () => done(true);
      $('cfNo').onclick = () => done(false);
      m.onclose = () => resolve(false);
      m.showModal();
    });
  }

  // ---------- Thư viện ----------
  const CAT_LABEL = { levels: 'Levels', exams: 'Exams', topics: 'Topics' };
  let libFilter = 'all';
  $('libSearch').addEventListener('input', renderLibrary);
  $('libFilter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    libFilter = b.dataset.f;
    $('libFilter').querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('is-on', x === b));
    renderLibrary();
  });
  function renderLibrary() {
    const q = $('libSearch').value.trim().toLowerCase();
    const list = library.filter((s) => (libFilter === 'all' || s.category === libFilter) && (!q || s.name.toLowerCase().includes(q)));
    $('libList').innerHTML = list.map((s) => {
      const n = Array.isArray(s.vocab) ? s.vocab.length : 0;
      return `
        <li class="ad-set" data-sid="${esc(s.id)}">
          <img class="ad-set__icon" src="${esc(s.icon || ICONS[0])}" alt="">
          <div>
            <p class="ad-set__name" data-no-i18n>${esc(s.name)}</p>
            <p class="ad-set__meta">
              <span class="ad-tag">${t(CAT_LABEL[s.category] || s.category)}</span>
              ${n ? `<span class="ad-tag ad-tag--ok">${t('{n} words with meanings', { n: fmtNum(n) })}</span>` : `<span class="ad-tag ad-tag--warn">${t('No word list yet')}</span>`}
            </p>
          </div>
          <span class="ad-pill">${t('{n} words', { n: fmtNum(n || s.words || 0) })}</span>
          <div class="ad-set__actions">
            <button type="button" class="ad-icon-btn" data-edit title="${t('Edit')}" aria-label="${t('Edit')}">${PENCIL}</button>
            <button type="button" class="ad-icon-btn ad-icon-btn--danger" data-del title="${t('Delete')}" aria-label="${t('Delete')}">${TRASH}</button>
          </div>
        </li>`;
    }).join('');
    $('libEmpty').hidden = list.length > 0;
  }
  $('libList').addEventListener('click', async (e) => {
    const row = e.target.closest('[data-sid]');
    if (!row) return;
    const set = library.find((s) => s.id === row.dataset.sid);
    if (e.target.closest('[data-edit]')) openSet(set);
    if (e.target.closest('[data-del]')) {
      const ok = await confirmBox(t('Delete “{name}”?', { name: set.name }),
        t('It disappears from the library for new learners. People who already have it keep their copy and progress.'), t('Delete'));
      if (!ok) return;
      const { error } = await db.from('library_sets').delete().eq('id', set.id);
      if (error) return toast(error.message);
      library = library.filter((s) => s.id !== set.id);
      $('adLibN').textContent = library.length;
      renderLibrary();
      toast(t('Set deleted'));
    }
  });
  $('libNew').addEventListener('click', () => openSet(null));

  // ----- Soạn bộ từ -----
  let editing = null;
  let pickedIcon = ICONS[0];
  $('setIcons').innerHTML = ICONS.map((src) => `<button type="button" role="radio" data-icon="${src}" aria-label="${src.split('/').pop()}"><img src="${src}" alt=""></button>`).join('');
  $('setIcons').addEventListener('click', (e) => { const b = e.target.closest('[data-icon]'); if (b) pickIcon(b.dataset.icon); });
  function pickIcon(src) {
    pickedIcon = src;
    $('setIcons').querySelectorAll('[data-icon]').forEach((b) => { b.classList.toggle('is-on', b.dataset.icon === src); b.setAttribute('aria-checked', String(b.dataset.icon === src)); });
  }

  // "từ | /phiên âm/ | nghĩa" hoặc cột dán từ Excel (tab)
  function parseVocab(text) {
    const out = [], bad = [];
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const cols = (line.includes('\t') ? line.split('\t') : line.split('|')).map((c) => c.trim());
      let w, p = '', m;
      if (cols.length >= 3) [w, p, m] = cols;
      else if (cols.length === 2) [w, m] = cols;
      else { bad.push(i + 1); return; }
      if (!w || !m) { bad.push(i + 1); return; }
      const v = { w, m };
      if (p) v.p = p;
      out.push(v);
    });
    return { out, bad };
  }
  const vocabText = (v) => (v || []).map((x) => [x.w, x.p || '', x.m].join(' | ')).join('\n');

  function updateCount() {
    const { out, bad } = parseVocab($('setVocab').value);
    $('setCount').textContent = out.length
      ? t('{n} words', { n: out.length }) + (bad.length ? ' · ' + t('check line {list}', { list: bad.slice(0, 5).join(', ') }) : '')
      : '';
    $('setWordsField').hidden = out.length > 0;
  }
  $('setVocab').addEventListener('input', () => { $('setError').textContent = ''; updateCount(); });

  function openSet(set) {
    editing = set;
    $('setTitle').textContent = t(set ? 'Edit set' : 'New set');
    $('setName').value = set ? set.name : '';
    $('setCat').value = set ? set.category : 'topics';
    $('setVocab').value = set ? vocabText(set.vocab) : '';
    $('setWords').value = set && !(set.vocab && set.vocab.length) ? set.words || 0 : 0;
    $('setError').textContent = '';
    pickIcon(set && set.icon ? set.icon : ICONS[0]);
    updateCount();
    $('setModal').showModal();
    $('setName').focus();
  }
  $('setCancel').addEventListener('click', () => $('setModal').close());

  const slug = (str) => str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  $('setForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('setName').value.trim();
    const category = $('setCat').value;
    const { out: vocab, bad } = parseVocab($('setVocab').value);
    if (!name) { $('setError').textContent = t('Please enter a set name.'); $('setName').focus(); return; }
    if (bad.length) { $('setError').textContent = t('Each line needs a word and a meaning. Check line {list}.', { list: bad.slice(0, 5).join(', ') }); return; }
    const words = vocab.length || Math.max(0, parseInt($('setWords').value, 10) || 0);
    const unit = category === 'levels' ? 'lesson' : words > 80 ? 'part' : null;
    const parts = unit === 'lesson' ? Math.max(1, Math.ceil(words / 20)) : unit === 'part' ? Math.ceil(words / 60) : 1;

    let id = editing ? editing.id : slug(category + '-' + name) || 'set';
    if (!editing) { const base = id; let i = 2; while (library.some((s) => s.id === id)) id = `${base}-${i++}`; }
    const row = {
      id, name, category, icon: pickedIcon, words, unit, parts,
      vocab: vocab.length ? vocab : null,
      sort: editing ? editing.sort : Math.max(-1, ...library.map((s) => s.sort || 0)) + 1,
    };
    $('setSave').disabled = true;
    const { data, error } = await db.from('library_sets').upsert(row).select().single();
    $('setSave').disabled = false;
    if (error) { $('setError').textContent = error.message; return; }
    const i = library.findIndex((s) => s.id === id);
    if (i >= 0) library[i] = data; else library.push(data);
    $('adLibN').textContent = library.length;
    renderLibrary();
    $('setModal').close();
    toast(t(editing ? 'Set updated ✨' : 'Set added to the library 🎉'));
  });

  // ---------- Thông báo ----------
  const MEGAPHONE = ICO('<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12"/>');
  function renderPreview() {
    const title = $('annTitle').value.trim() || t('CapyLearn just got new features!');
    const body = $('annBody').value.trim();
    $('annTitleN').textContent = `${$('annTitle').value.length}/120`;
    $('annBodyN').textContent = `${$('annBody').value.length}/500`;
    $('annPreview').innerHTML = `
      <span class="nt-tile">${MEGAPHONE}</span>
      <span class="nt-text">
        <span class="nt-item__title" data-no-i18n>${esc(title)}</span>
        ${body ? `<span class="nt-item__body" data-no-i18n>${esc(body)}</span>` : ''}
        <span class="nt-item__time">${t('Just now')}</span>
      </span>
      <span class="nt-dot"></span>`;
  }
  $('annTitle').addEventListener('input', renderPreview);
  $('annBody').addEventListener('input', renderPreview);

  $('annForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = $('annTitle').value.trim();
    const body = $('annBody').value.trim();
    $('annError').textContent = '';
    if (!title) { $('annError').textContent = t('Please write a title.'); $('annTitle').focus(); return; }
    const ok = await confirmBox(t('Send to everyone?'), t('All learners will see “{title}” in their notifications.', { title }), t('Send'));
    if (!ok) return;
    $('annSend').disabled = true;
    const { data, error } = await db.from('announcements').insert({ title, body }).select().single();
    $('annSend').disabled = false;
    if (error) { $('annError').textContent = error.message; return; }
    anns.unshift(data);
    $('annTitle').value = '';
    $('annBody').value = '';
    renderPreview();
    renderAnns();
    toast(t('Announcement sent 📣'));
  });

  function renderAnns() {
    $('annList').innerHTML = anns.map((a) => `
      <li data-aid="${a.id}">
        <div>
          <p class="ad-ann__title" data-no-i18n>${esc(a.title)}</p>
          ${a.body ? `<p class="ad-ann__body" data-no-i18n>${esc(a.body)}</p>` : ''}
          <p class="ad-ann__time">${fmtDay(Date.parse(a.created_at))} · ${ago(Date.parse(a.created_at))}</p>
        </div>
        <button type="button" class="ad-icon-btn ad-icon-btn--danger" data-del title="${t('Delete')}" aria-label="${t('Delete')}">${TRASH}</button>
      </li>`).join('');
    $('annEmpty').hidden = anns.length > 0;
  }
  $('annList').addEventListener('click', async (e) => {
    const li = e.target.closest('[data-aid]');
    if (!li || !e.target.closest('[data-del]')) return;
    const a = anns.find((x) => String(x.id) === li.dataset.aid);
    const ok = await confirmBox(t('Delete this announcement?'), t('It will disappear from everyone’s notifications.'), t('Delete'));
    if (!ok) return;
    const { error } = await db.from('announcements').delete().eq('id', a.id);
    if (error) return toast(error.message);
    anns = anns.filter((x) => x !== a);
    renderAnns();
    toast(t('Announcement deleted'));
  });

  // ---------- Bắt đầu ----------
  [$('usModal'), $('setModal'), $('cfModal')].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.close(); }));
  await Promise.all([loadUsers(), loadLibrary(), loadAnns()]);
  renderOverview();
  renderUsers();
  renderLibrary();
  renderAnns();
  renderPreview();
  const start = location.hash.slice(1);
  showTab(['overview', 'users', 'library', 'ann'].includes(start) ? start : 'overview');
  }
})();
