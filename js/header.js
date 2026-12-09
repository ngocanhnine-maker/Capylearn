/* ==========================================================
   CapyLearn – thanh menu dùng chung cho mọi trang
   Cách dùng ở trang mới:
     <body data-page="practice">
       <header class="header" id="siteHeader"></header>
       ...
       <script src="js/header.js"></script>
   - Trang chủ (data-page="home"): không có nút quay lại / cài đặt
   - Các trang khác: có nút quay lại (bên trái logo) và nút cài đặt
   ========================================================== */
(function () {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const page = document.body.dataset.page || '';
  const isHome = page === 'home';
  if (!isHome) header.classList.add('header--app');

  // Trang "cha" để quay về khi không có lịch sử trình duyệt
  const PARENT = {
    about: 'index.html',
    login: 'index.html',
    signup: 'login.html',
    forgot: 'login.html',
    dashboard: 'index.html',
    'vocab-sets': 'dashboard.html',
    practice: 'dashboard.html',
    progress: 'dashboard.html',
    saved: 'dashboard.html',
    'create-set': 'saved.html',
    set: 'vocab-sets.html',
    account: 'dashboard.html',
    admin: 'dashboard.html',
  };

  const links = [
    { id: 'home',     label: 'Home',     href: 'index.html' },
    { id: 'features', label: 'Features', href: 'index.html#features' },
    { id: 'about',    label: 'About',    href: 'about.html' },
    { id: 'faqs',     label: 'FAQs',     href: '#' },
  ];

  const navLinks = links
    .map((l) => `<a href="${l.href}" class="nav__link${l.id === page ? ' is-active' : ''}">${l.label}</a>`)
    .join('');

  const backBtn = isHome ? '' : `
      <button type="button" class="hbtn hbtn--back" id="backBtn" aria-label="Quay lại">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>
      </button>`;

  const settings = isHome ? '' : `
        <div class="settings">
          <button type="button" class="hbtn" id="settingsBtn" aria-label="Cài đặt" aria-haspopup="dialog">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3.2"/>
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>
            </svg>
          </button>
        </div>`;

  // Hộp Settings (mở khi bấm nút bánh răng)
  const settingsModal = isHome ? '' : `
    <dialog class="smodal" id="settingsModal" aria-labelledby="smodalTitle">
      <div class="smodal__box" tabindex="-1" autofocus>
        <button type="button" class="smodal__close" id="settingsClose" aria-label="Đóng">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
        <h2 class="smodal__title" id="smodalTitle">Settings</h2>

        <div class="srow">
          <svg class="srow__icon" viewBox="0 0 64 64" aria-hidden="true">
            <g stroke="#D58B3E" stroke-width="4" stroke-linecap="round">
              <path d="M32 4v7M32 53v7M4 32h7M53 32h7M12.2 12.2l5 5M46.8 46.8l5 5M12.2 51.8l5-5M46.8 17.2l5-5"/>
            </g>
            <circle cx="32" cy="32" r="15" fill="#F8C46A" stroke="#C98A3A" stroke-width="2.5"/>
            <circle cx="26.5" cy="30" r="1.8" fill="#5A3221"/><circle cx="37.5" cy="30" r="1.8" fill="#5A3221"/>
            <path d="M28 35q4 3.5 8 0" stroke="#5A3221" stroke-width="2" fill="none" stroke-linecap="round"/>
            <circle cx="23" cy="35" r="2.3" fill="#F2A08F" opacity=".8"/><circle cx="41" cy="35" r="2.3" fill="#F2A08F" opacity=".8"/>
          </svg>
          <span class="srow__label">Theme</span>
          <div class="seg" role="group" aria-label="Theme">
            <button type="button" data-theme-set="light">Light</button>
            <button type="button" data-theme-set="dark">Dark</button>
          </div>
        </div>

        <div class="srow">
          <svg class="srow__icon" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="24" fill="#BCD3EA" stroke="#5B7FA6" stroke-width="3"/>
            <ellipse cx="32" cy="32" rx="10" ry="24" fill="none" stroke="#5B7FA6" stroke-width="3"/>
            <path d="M8 32h48M12 20h40M12 44h40" stroke="#5B7FA6" stroke-width="3" fill="none"/>
          </svg>
          <span class="srow__label">Language</span>
          <div class="seg" role="group" aria-label="Language">
            <button type="button" data-lang-set="en">English</button>
            <button type="button" data-lang-set="vi">Tiếng Việt</button>
          </div>
        </div>

        <div class="srow">
          <svg class="srow__icon" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="27" cy="27" r="17" fill="#DDE5C4" stroke="#6E8A47" stroke-width="3.5"/>
            <path d="M39.5 39.5 56 56" stroke="#7A4120" stroke-width="7" stroke-linecap="round"/>
            <path d="M19 27h16M27 19v16" stroke="#6E8A47" stroke-width="3.5" stroke-linecap="round"/>
          </svg>
          <span class="srow__label">Display size</span>
          <div class="seg seg--3" role="group" aria-label="Display size">
            <button type="button" data-size-set="s">Small</button>
            <button type="button" data-size-set="m">Medium</button>
            <button type="button" data-size-set="l">Large</button>
          </div>
        </div>

        <button type="button" class="srow srow--logout" id="logoutBtn">
          <svg class="srow__icon" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="15" y="6" width="34" height="52" rx="3" fill="#B8693A" stroke="#7A4120" stroke-width="3"/>
            <rect x="21" y="12" width="22" height="16" rx="2" fill="none" stroke="#7A4120" stroke-width="2.5"/>
            <rect x="21" y="33" width="22" height="18" rx="2" fill="none" stroke="#7A4120" stroke-width="2.5"/>
            <circle cx="43" cy="33" r="3" fill="#F5C04C" stroke="#7A4120" stroke-width="1.5"/>
          </svg>
          <span class="srow__label">Log out</span>
        </button>
      </div>
    </dialog>`;

  header.innerHTML = `
    <div class="container header__inner">
      <div class="header__left">
        ${backBtn}
        <a href="index.html" class="logo" aria-label="CapyLearn – trang chủ">
          <img src="assets/logo-wink.png" alt="" class="logo__img">
          <span class="logo__text">
            CapyLearn
            <svg class="logo__underline" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 10 Q100 0 196 7" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>
            </svg>
          </span>
          <svg class="logo__spark" viewBox="0 0 70 70" aria-hidden="true">
            <path d="M14 22 L22 4 M30 34 L50 20 M38 58 L66 56" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
          </svg>
        </a>
      </div>

      <div class="header__right">
        <nav class="nav">
          ${navLinks}
        </nav>
        <div class="header__actions">
          ${settings}
          <a href="account.html" class="nav__user${page === 'account' ? ' is-active' : ''}" aria-label="Tài khoản">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="8.5" r="3.6" fill="currentColor"/>
              <path d="M5.5 19c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2" fill="currentColor"/>
            </svg>
          </a>
        </div>
        <button class="nav-toggle" aria-label="Mở menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>`;

  // Các trang học dùng thanh bên thay cho thanh công cụ phía trên.
  const sidebar = document.getElementById('siteSidebar');
  if (sidebar) {
    // sidebar.js dựng lại 2 nút này thành hàng "Tài khoản" / "Cài đặt"
    const tools = document.createElement('div');
    tools.className = 'side__tools';
    tools.append(header.querySelector('.nav__user'), document.getElementById('settingsBtn'));
    sidebar.append(header.querySelector('.logo'), tools);
  }

  // ---------- Mobile menu ----------
  const toggle = header.querySelector('.nav-toggle');
  const nav = header.querySelector('.nav');
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

  if (isHome) return;

  // ---------- Back ----------
  document.getElementById('backBtn').addEventListener('click', () => {
    const fromThisSite = document.referrer && new URL(document.referrer).origin === location.origin
      && !document.referrer.startsWith(location.href.split('#')[0]);
    if (fromThisSite && history.length > 1) history.back();
    else location.href = PARENT[page] || 'index.html';
  });

  if (sidebar) header.remove();

  // ---------- Settings ----------
  document.body.insertAdjacentHTML('beforeend', settingsModal);
  const sBtn = document.getElementById('settingsBtn');
  const modal = document.getElementById('settingsModal');
  const prefs = window.CapyPrefs;

  function syncSeg() {
    const theme = prefs ? prefs.theme() : 'light';
    const lang = prefs ? prefs.lang : 'en';
    modal.querySelectorAll('[data-theme-set]').forEach((b) => {
      const on = b.dataset.themeSet === theme;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
    const size = prefs && prefs.size ? prefs.size() : 'm';
    modal.querySelectorAll('[data-size-set]').forEach((b) => {
      const on = b.dataset.sizeSet === size;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
    modal.querySelectorAll('[data-lang-set]').forEach((b) => {
      const on = b.dataset.langSet === lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  sBtn.addEventListener('click', () => {
    syncSeg();
    modal.showModal();
    sBtn.classList.add('is-active');
  });
  modal.addEventListener('close', () => sBtn.classList.remove('is-active'));
  document.getElementById('settingsClose').addEventListener('click', () => modal.close());
  // bấm ra ngoài hộp để đóng
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  modal.addEventListener('click', (e) => {
    const th = e.target.closest('[data-theme-set]');
    const lg = e.target.closest('[data-lang-set]');
    if (th && prefs) { prefs.setTheme(th.dataset.themeSet); syncSeg(); }
    if (lg && prefs) prefs.setLang(lg.dataset.langSet);
    const sz = e.target.closest('[data-size-set]');
    if (sz && prefs) { prefs.setSize(sz.dataset.sizeSet); syncSeg(); }
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    if (typeof CapyCloud !== 'undefined') await CapyCloud.signOut();
    else { try { localStorage.removeItem('capylearn_user'); } catch (err) { /* ignore */ } }
    location.href = 'login.html';
  });
})();
