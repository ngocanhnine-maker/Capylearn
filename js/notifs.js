/* ==========================================================
   CapyLearn – Trung tâm thông báo 🔔
   - Tự tạo thông báo từ dữ liệu học (mỗi loại có id riêng nên
     không bị lặp, đồng bộ được giữa các máy qua cloud.js)
   - Nút chuông ở menu trái (có số chưa đọc) mở bảng thông báo
   Lưu trong localStorage 'capylearn_notifs':
     [{ id, type, n?, name?, setId?, at, read }]
   ========================================================== */
const CapyNotifs = (function () {
  const KEY = 'capylearn_notifs';
  const MAX = 60;
  const KEEP_DAYS = 60;
  const DAY = 864e5;

  // Thông báo "có gì mới" – thêm dòng mới vào đây khi web có tính năng mới
  const UPDATES = [
    { id: 'update-2026-12-accounts', at: Date.parse('2026-12-09T09:00:00'), text: 'Accounts, password reset and test history are here!' },
  ];

  // Loại thông báo: ảnh / icon, tiêu đề, nội dung, trang mở khi bấm
  const ICONS = {
    chart: '<rect x="4" y="12" width="3.6" height="8" rx="1.4"/><rect x="10.2" y="6" width="3.6" height="14" rx="1.4"/><rect x="16.4" y="9" width="3.6" height="11" rx="1.4"/>',
    share: '<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>',
    megaphone: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12"/>',
    spark: '<path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5z"/><path d="M19 15.5c.3 1.6 1 2.3 2.5 2.5-1.6.3-2.3 1-2.5 2.5-.3-1.6-1-2.3-2.5-2.5 1.6-.3 2.3-1 2.5-2.5z"/>',
  };
  const TYPES = {
    review:    { img: 'assets/notif-review.png', title: 'Time to review!',      body: (x) => t(x.n === 1 ? '{n} word is waiting for you to review!' : '{n} words are waiting for you to review!', { n: x.n }), href: 'saved.html' },
    daily:     { img: 'assets/notif-review.png', title: 'Capy misses you!',     body: () => t('You haven’t studied with Capy today!'), href: 'saved.html' },
    keep:      { img: 'assets/notif-review.png', title: 'Keep your streak!',    body: (x) => t('Don’t forget to keep your {n}-day streak!', { n: x.n }), href: 'saved.html' },
    streak:    { img: 'assets/notif-star.png',   title: (x) => t('{n} days with Capy!', { n: x.n }), body: (x) => t('You’ve studied {n} days in a row!', { n: x.n }), href: 'progress.html' },
    milestone: { img: 'assets/notif-star.png',   title: 'New milestone!',       body: (x) => t('You’ve learned {n} words!', { n: CapyData.fmtNum(x.n) }), href: 'progress.html' },
    done:      { img: 'assets/notif-star.png',   title: 'Set completed!',       body: (x) => t('You’ve finished the set {name}.', { name: x.name }), href: (x) => `set.html?id=${encodeURIComponent(x.setId)}` },
    week:      { icon: 'chart', title: 'Your weekly summary', body: (x) => t(x.last ? 'Last week you learned {n} new words!' : 'This week you learned {n} new words!', { n: CapyData.fmtNum(x.n) }), href: 'progress.html' },
    shared:    { icon: 'share', title: 'New shared set',      body: (x) => x.name ? t('“{name}” was just shared with you.', { name: x.name }) : t('A vocabulary set was just shared with you.'), href: 'saved.html' },
    announce:  { icon: 'megaphone', title: (x) => x.title || t('Announcement'), body: (x) => x.body || '', href: null },
    update:    { icon: 'spark', title: 'What’s new',          body: (x) => t('CapyLearn just got new features!') + (x.text ? ' ' + t(x.text) : ''), href: null },
  };

  // ---------- Lưu trữ ----------
  function read() {
    try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  // Thêm các thông báo chưa có; trả về true nếu có thay đổi
  function addAll(items) {
    const list = read();
    const ids = new Set(list.map((x) => x.id));
    let changed = false;
    items.forEach((it) => {
      if (ids.has(it.id)) return;
      list.push({ at: Date.now(), read: false, ...it });
      ids.add(it.id);
      changed = true;
    });
    const cutoff = Date.now() - KEEP_DAYS * DAY;
    const kept = list.filter((x) => x.at >= cutoff).sort((a, b) => b.at - a.at).slice(0, MAX);
    if (changed || kept.length !== list.length) write(kept);
    return changed;
  }

  // ---------- Tạo thông báo từ dữ liệu học ----------
  const WORD_MILESTONES = [10, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000];
  const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

  function weekStart(d) { // thứ Hai đầu tuần
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }

  function generate() {
    if (typeof CapyData === 'undefined') return;
    const { getSets, getStudyLog, getWordsOn, calcStreaks, dateKey, getWordStatus } = CapyData;
    const now = new Date();
    const today = dateKey(now);
    const hour = now.getHours();
    const log = getStudyLog();
    const studiedToday = !!log[today];
    const { cur } = calcStreaks(log);
    const sets = getSets();
    const out = [];

    // Nhắc ôn tập: số từ đang ở trạng thái "đang học"
    let due = 0;
    sets.forEach((s) => (s.vocab || []).forEach((v) => { if (getWordStatus(s.id, v.w) === 'learning') due++; }));
    if (due > 0) out.push({ id: 'review-' + today, type: 'review', n: due });

    // Chưa học hôm nay: đang có chuỗi thì nhắc giữ chuỗi, không thì nhắc học
    const hasHistory = Object.keys(log).length > 0;
    if (!studiedToday && hasHistory) {
      if (cur >= 2 && hour >= 12) out.push({ id: 'keep-' + today, type: 'keep', n: cur });
      else if (cur < 2 && hour >= 17) out.push({ id: 'daily-' + today, type: 'daily' });
    }

    // Cột mốc chuỗi ngày (chỉ khi hôm nay đã học, nên id theo ngày không lặp)
    if (studiedToday && STREAK_MILESTONES.includes(cur)) out.push({ id: `streak-${cur}-${today}`, type: 'streak', n: cur });

    // Cột mốc số từ đã học (lấy mốc cao nhất đã vượt)
    const learned = sets.reduce((sum, s) => sum + Math.round((s.words * (s.progress || 0)) / 100), 0);
    const mile = WORD_MILESTONES.filter((m) => learned >= m).pop();
    if (mile) out.push({ id: 'milestone-' + mile, type: 'milestone', n: mile });

    // Hoàn thành bộ từ
    sets.forEach((s) => { if (s.progress >= 100) out.push({ id: 'done-' + s.id, type: 'done', setId: s.id, name: s.name }); });

    // Tổng kết tuần: Chủ nhật tổng kết tuần này, các ngày khác bù tuần trước nếu chưa có
    const sumWeek = (start, days) => {
      let n = 0;
      for (let i = 0; i < days; i++) n += getWordsOn(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
      return n;
    };
    const thisWeek = weekStart(now);
    const lastWeek = new Date(thisWeek.getFullYear(), thisWeek.getMonth(), thisWeek.getDate() - 7);
    const have = new Set(read().map((x) => x.id));
    if (now.getDay() === 0 && hour >= 12) {
      const n = sumWeek(thisWeek, 7);
      if (n > 0) out.push({ id: 'week-' + dateKey(thisWeek), type: 'week', n });
    } else if (!have.has('week-' + dateKey(lastWeek))) {
      const n = sumWeek(lastWeek, 7);
      if (n > 0) out.push({ id: 'week-' + dateKey(lastWeek), type: 'week', n, last: true });
    }

    // Thông báo chung từ admin (cloud.js tải về); bỏ các thông báo admin đã xóa
    let anns = null;
    try { anns = JSON.parse(localStorage.getItem('capylearn_announcements')); } catch (e) { /* ignore */ }
    if (Array.isArray(anns)) {
      anns.forEach((a) => out.push({ id: 'ann-' + a.id, type: 'announce', title: a.title, body: a.body, at: Date.parse(a.created_at) || Date.now() }));
      const live = new Set(anns.map((a) => 'ann-' + a.id));
      const list = read();
      const kept = list.filter((x) => x.type !== 'announce' || live.has(x.id) || Date.now() - x.at > 30 * DAY);
      if (kept.length !== list.length) write(kept);
    }

    // Có gì mới
    UPDATES.forEach((u) => out.push({ id: u.id, type: 'update', text: u.text, at: Math.min(u.at, Date.now()) }));

    addAll(out);
  }

  // ---------- Hiển thị ----------
  const unreadCount = () => read().filter((x) => !x.read).length;
  const val = (v, x) => (typeof v === 'function' ? v(x) : t(v));
  const esc = (s) => (typeof CapyData !== 'undefined' ? CapyData.escapeHtml(s) : String(s));

  function ago(ms) {
    const s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 60) return t('Just now');
    const m = Math.floor(s / 60);
    if (m < 60) return t(m === 1 ? '{n} minute ago' : '{n} minutes ago', { n: m });
    const h = Math.floor(m / 60);
    if (h < 24) return t(h === 1 ? '{n} hour ago' : '{n} hours ago', { n: h });
    const d = Math.floor(h / 24);
    if (d < 7) return t(d === 1 ? '{n} day ago' : '{n} days ago', { n: d });
    const dt = new Date(ms);
    return `${dt.getDate()} ${CapyPrefs.months[dt.getMonth()]}`;
  }

  const BELL = '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>';
  const svg = (inner, cls = '', sw = 1.8) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  let panel = null;
  let backdrop = null;
  let filter = 'all';
  let opener = null;

  function build() {
    backdrop = document.createElement('div');
    backdrop.className = 'nt-backdrop';
    backdrop.hidden = true;
    panel = document.createElement('section');
    panel.className = 'nt-panel';
    panel.id = 'ntPanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.tabIndex = -1;
    panel.setAttribute('aria-label', t('Notifications'));
    panel.innerHTML = `
      <header class="nt-head">
        <h2 class="nt-title">${t('Notifications')}</h2>
        <button type="button" class="nt-icon-btn nt-close" aria-label="${t('Close')}" title="${t('Close')}">${svg(BELL, 'nt-bell')}</button>
      </header>
      <div class="nt-bar">
        <div class="nt-tabs" role="tablist">
          <button type="button" class="nt-tab" role="tab" data-f="all">${t('All')}</button>
          <button type="button" class="nt-tab" role="tab" data-f="unread"></button>
        </div>
        <button type="button" class="nt-icon-btn nt-readall" title="${t('Mark all as read')}" aria-label="${t('Mark all as read')}">
          ${svg('<path d="m2.5 12.5 4.5 4.5 8.5-9.5"/><path d="m11.5 16 1 1 8.5-9.5"/>', '', 2)}
        </button>
      </div>
      <div class="nt-body" id="ntBody"></div>`;
    document.body.append(backdrop, panel);

    backdrop.addEventListener('click', close);
    panel.querySelector('.nt-close').addEventListener('click', close);
    panel.querySelectorAll('.nt-tab').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; render(); }));
    panel.querySelector('.nt-readall').addEventListener('click', () => {
      write(read().map((x) => ({ ...x, read: true })));
      render();
    });
    panel.querySelector('#ntBody').addEventListener('click', (e) => {
      const item = e.target.closest('[data-nid]');
      if (!item) return;
      const list = read();
      const n = list.find((x) => x.id === item.dataset.nid);
      if (!n) return;
      if (!n.read) { n.read = true; write(list); }
      const href = TYPES[n.type] && TYPES[n.type].href;
      const url = typeof href === 'function' ? href(n) : href;
      if (url) location.href = url; else render();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
    addEventListener('resize', () => { if (!panel.hidden) place(); });
  }

  function itemHtml(n) {
    const ty = TYPES[n.type];
    if (!ty) return '';
    const media = ty.img
      ? `<img class="nt-img" src="${ty.img}" alt="">`
      : `<span class="nt-tile">${svg(ICONS[ty.icon], '', 2)}</span>`;
    return `
      <li>
        <button type="button" class="nt-item${n.read ? '' : ' is-unread'}" data-nid="${esc(n.id)}">
          ${media}
          <span class="nt-text">
            <span class="nt-item__title" data-no-i18n>${esc(val(ty.title, n))}</span>
            <span class="nt-item__body" data-no-i18n>${esc(val(ty.body, n))}</span>
            <span class="nt-item__time">${ago(n.at)}</span>
          </span>
          ${n.read ? '' : `<span class="nt-dot" aria-label="${t('Unread')}"></span>`}
        </button>
      </li>`;
  }

  function render() {
    if (!panel) return;
    const all = read().filter((x) => TYPES[x.type]);
    const unread = all.filter((x) => !x.read).length;
    panel.querySelectorAll('.nt-tab').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.f === filter);
      b.setAttribute('aria-selected', String(b.dataset.f === filter));
    });
    panel.querySelector('[data-f="unread"]').textContent = unread ? t('Unread ({n})', { n: unread }) : t('Unread');
    panel.querySelector('.nt-readall').disabled = !unread;

    const list = filter === 'unread' ? all.filter((x) => !x.read) : all;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const groups = [
      { label: t('Today'), items: list.filter((x) => x.at >= start.getTime()) },
      { label: t('Earlier'), items: list.filter((x) => x.at < start.getTime()) },
    ].filter((g) => g.items.length);

    panel.querySelector('#ntBody').innerHTML = groups.length
      ? groups.map((g) => `<p class="nt-group">${g.label}</p><ul class="nt-list">${g.items.map(itemHtml).join('')}</ul>`).join('')
      : `<div class="nt-empty"><img src="assets/capy-sleep.png" alt=""><p>${t(filter === 'unread' ? 'You’re all caught up! 🐾' : 'No notifications yet')}</p></div>`;
    updateBadges();
  }

  // Bảng nằm cạnh menu trái (máy tính), hoặc dưới thanh menu (điện thoại)
  function place() {
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const side = document.getElementById('siteSidebar');
    if (innerWidth > 900 && side) {
      const r = side.getBoundingClientRect();
      panel.style.left = (r.right / z + 16) + 'px';
      panel.style.top = '';
    } else {
      panel.style.left = '';
      panel.style.top = side ? (Math.max(0, side.getBoundingClientRect().bottom) / z + 8) + 'px' : '';
    }
  }

  function open(from) {
    if (!panel) build();
    opener = from || document.activeElement;
    render();
    place();
    panel.hidden = false;
    backdrop.hidden = false;
    document.querySelectorAll('.nt-open').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    panel.focus({ preventScroll: true });
  }
  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    backdrop.hidden = true;
    document.querySelectorAll('.nt-open').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (opener && opener.focus) opener.focus();
  }
  const toggle = (from) => (panel && !panel.hidden ? close() : open(from));

  function updateBadges() {
    const n = unreadCount();
    document.querySelectorAll('.nt-badge').forEach((b) => {
      b.textContent = n > 9 ? '9+' : String(n);
      b.hidden = !n;
    });
  }

  // ---------- Nút chuông ở menu trái ----------
  function mountBell() {
    const extra = document.getElementById('sideExtra');
    if (!extra || document.getElementById('sideNotif')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sideNotif';
    btn.className = 'side__link side__link--row nt-open';
    btn.title = t('Notifications');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'ntPanel');
    btn.innerHTML = `
      <span class="side__ico">${svg(BELL)}<span class="nt-badge" hidden></span></span>
      <span class="side__label">${t('Notifications')}</span>`;
    extra.prepend(btn);
    btn.addEventListener('click', () => toggle(btn));
  }

  function init() {
    generate();
    mountBell();
    updateBadges();
    if (location.hash === '#notifications') open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('capy:synced', () => { generate(); updateBadges(); render(); });
  document.addEventListener('capy:announcements', () => { generate(); updateBadges(); render(); });

  return { open, close, toggle, add: addAll, unreadCount };
})();
