/* ==========================================================
   CapyLearn – menu bên trái dùng chung (Dashboard, Vocabulary Sets, ...)
   Cách dùng:  <aside class="side" id="siteSidebar"></aside>
               <script src="js/sidebar.js"></script>
   Mục được tô xanh lấy theo <body data-page="...">

   Sticker capybara góc dưới tự đổi theo tình trạng học (CapyData.getMood):
     - giận    : lâu không học / có bộ đến hạn ôn mà chưa ôn
     - bấm máy : còn từ chưa học
     - ngủ     : đã học xong hết
   ========================================================== */
(function () {
  const el = document.getElementById('siteSidebar');
  if (!el) return;
  const page = document.body.dataset.page || '';
  // trang con: tạo bộ → Đã lưu; chi tiết bộ → Đã lưu (bộ tự tạo) hoặc Bộ từ vựng
  const setId = new URLSearchParams(location.search).get('id') || '';
  const activeId = page === 'create-set' ? 'saved'
    : page === 'set' ? (setId.startsWith('own-') ? 'saved' : 'vocab-sets')
      : page;

  const icons = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/>',
    book: '<path d="M12 6.5C9.5 4.8 6 4.5 3 5.2v13.3c3-.7 6.5-.4 9 1.3 2.5-1.7 6-2 9-1.3V5.2c-3-.7-6.5-.4-9 1.3z"/><path d="M12 6.5v13.3"/>',
    layers: '<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="m2.5 12 9.5 5 9.5-5"/><path d="m2.5 16 9.5 5 9.5-5"/>',
    chart: '<rect x="3" y="13" width="4" height="7" rx="1.2"/><rect x="10" y="8" width="4" height="12" rx="1.2"/><rect x="17" y="4" width="4" height="16" rx="1.2"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4.5-6 4.5z"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4.5"/>',
  };

  const links = [
    { id: 'dashboard',  label: 'Dashboard',       href: 'dashboard.html',  icon: 'home' },
    { id: 'vocab-sets', label: 'Vocabulary Sets', href: 'vocab-sets.html', icon: 'book' },
    { id: 'practice',   label: 'Practice',        href: 'practice.html',   icon: 'layers' },
    { id: 'progress',   label: 'Progress',        href: 'progress.html',   icon: 'chart' },
    { id: 'saved',      label: 'Saved',           href: 'saved.html',      icon: 'bookmark' },
  ];
  // Mục Admin chỉ hiện với tài khoản admin (vai trò do cloud.js lưu lại)
  let isAdmin = false;
  try { isAdmin = localStorage.getItem('capylearn_role') === 'admin'; } catch (e) { /* ignore */ }
  if (isAdmin || page === 'admin') links.push({ id: 'admin', label: 'Admin', href: 'admin.html', icon: 'shield' });

  const tr0 = (k) => (window.t ? window.t(k) : k);
  const tools = el.querySelector('.side__tools');
  const logo = el.querySelector('.logo');
  const CHEVRON = '<svg class="side__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  const row = (icon, label, chev) => `
    <span class="side__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg></span>
    <span class="side__label">${label}</span>${chev ? CHEVRON : ''}`;

  el.innerHTML = `
    <div class="side__brand">
      <img src="assets/leaf-right.png" alt="" class="side__leaf">
    </div>
    <nav class="side__nav" id="sideNav">
      ${links.map((l) => `
        <a href="${l.href}" title="${tr0(l.label)}" class="side__link${l.id === activeId ? ' is-active' : ''}"${l.id === activeId ? ' aria-current="page"' : ''}>${row(icons[l.icon], l.label)}</a>`).join('')}
    </nav>
    <hr class="side__sep">
    <div class="side__extra" id="sideExtra"></div>
    <a class="sticker" id="sideSticker" hidden></a>`;

  if (logo) el.querySelector('.side__brand').prepend(logo);

  // Tài khoản + Cài đặt: dùng lại đúng nút của header.js (giữ nguyên sự kiện mở hộp Cài đặt)
  if (tools) {
    const extra = el.querySelector('#sideExtra');
    const user = tools.querySelector('.nav__user');
    const gear = tools.querySelector('#settingsBtn');
    if (user) {
      user.className = `side__link side__link--row${page === 'account' ? ' is-active' : ''}`;
      user.removeAttribute('aria-label');
      user.innerHTML = row('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.2c1.2-2.3 3.2-3.5 5.5-3.5s4.3 1.2 5.5 3.5"/>', tr0('Account'), true);
      extra.append(user);
    }
    if (gear) {
      gear.className = 'side__link side__link--row';
      gear.removeAttribute('aria-label');
      gear.innerHTML = row('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', tr0('Settings'), true);
      extra.append(gear);
    }
    tools.remove();
  }

  // ---------- Thu gọn / mở rộng menu (chỉ trên máy tính) ----------
  const extra = el.querySelector('#sideExtra');
  extra.insertAdjacentHTML('beforeend', `
    <button type="button" class="side__link side__link--row side__collapse" id="sideCollapse" aria-controls="siteSidebar">
      ${row('<path d="m11 7-5 5 5 5"/><path d="m18 7-5 5 5 5"/>', tr0('Collapse'))}
    </button>`);
  const collapseBtn = el.querySelector('#sideCollapse');
  const layout = el.closest('.dash');
  function setCollapsed(on) {
    if (layout) layout.classList.toggle('is-side-collapsed', on);
    collapseBtn.querySelector('.side__label').textContent = tr0(on ? 'Expand' : 'Collapse');
    collapseBtn.title = tr0(on ? 'Expand sidebar' : 'Collapse sidebar');
    collapseBtn.setAttribute('aria-expanded', String(!on));
    try { localStorage.setItem('capylearn_sidebar_collapsed', String(on)); } catch (e) { /* ignore */ }
  }
  let isCollapsed = false;
  try { isCollapsed = localStorage.getItem('capylearn_sidebar_collapsed') === 'true'; } catch (e) { /* ignore */ }
  setCollapsed(isCollapsed);
  collapseBtn.addEventListener('click', () => {
    isCollapsed = !isCollapsed;
    setCollapsed(isCollapsed);
    window.dispatchEvent(new Event('resize')); // biểu đồ vẽ lại theo bề rộng mới
  });
  // các hàng Tài khoản / Cài đặt cũng cần tên khi rê chuột lúc thu gọn
  extra.querySelectorAll('.side__link').forEach((a) => { if (!a.title) a.title = a.querySelector('.side__label').textContent; });

  // Trên điện thoại menu là hàng ngang: cuộn tới mục đang mở
  const nav = el.querySelector('.side__nav');
  const active = el.querySelector('.side__link.is-active');
  if (active && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }

  // ---------- Sticker theo tâm trạng ----------
  const tr = (k, v) => (window.t ? window.t(k, v) : k.replace(/\{(\w+)\}/g, (m, x) => v[x]));

  function renderSticker() {
    if (typeof CapyData === 'undefined') return; // trang không nạp js/data.js
    const mood = CapyData.getMood();
    const MOODS = {
      angry: {
        img: 'sticker-angry',
        href: 'practice.html',
        text: mood.reason === 'away'
          ? tr('Hmph! You haven’t studied for {n} days.', { n: mood.n })
          : tr(mood.n === 1 ? 'Hmph! {n} set is waiting for review.' : 'Hmph! {n} sets are waiting for review.', { n: mood.n }),
      },
      studying: {
        img: 'sticker-studying',
        href: 'vocab-sets.html',
        text: mood.reason === 'new'
          ? tr('Let’s start your first lesson!')
          : tr('Still {n} words to learn. Keep going!', { n: CapyData.fmtNum(mood.n) }),
      },
      done: {
        img: 'sticker-done',
        href: 'progress.html',
        text: tr('All done! Time for a nap 💤'),
      },
    };
    const m = MOODS[mood.state];
    const box = document.getElementById('sideSticker');
    box.href = m.href;
    box.title = m.text.replace(/<[^>]+>/g, '');
    box.className = `sticker sticker--${mood.state}`;
    box.innerHTML = `
      <span class="sticker__bubble">${m.text}</span>
      <img src="assets/${m.img}.png" alt="" class="sticker__img">`;
    box.hidden = false;
  }

  // chờ js/data.js nạp xong (nó nằm sau file này trong trang)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderSticker);
  else renderSticker();

  window.CapySidebar = { refresh: renderSticker };
})();
