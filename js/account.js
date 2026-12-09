/* ==========================================================
   CapyLearn – Trang tài khoản (account.html)
   Thông tin lưu ở localStorage 'capylearn_user':
     { email, name, avatar, createdAt, guest }
   Chưa đăng nhập hoặc dùng thử → hiện "Guest" + nút Đăng nhập
   ========================================================== */
(function () {
  const { getSaved, getSets, getStudyLog, fmtNum } = CapyData;
  const $ = (id) => document.getElementById(id);
  const KEY = 'capylearn_user';
  const AVATARS = ['avatar-coffee', 'logo-wink', 'capy-glasses', 'capy-reading', 'capy-sleep', 'capy-books'];

  function readUser() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { guest: true }; } catch (e) { return { guest: true }; }
  }
  function writeUser(u) {
    try { localStorage.setItem(KEY, JSON.stringify(u)); } catch (e) { /* ignore */ }
  }

  let user = readUser();
  // Tài khoản Supabase: email gắn với đăng nhập, không sửa ở đây
  const cloudLocked = () => typeof CapyCloud !== 'undefined' && CapyCloud.enabled && !isGuest();
  const isGuest = () => !user.email;
  // tài khoản cũ chưa có ngày bắt đầu → lấy hôm nay
  if (!user.createdAt) { user.createdAt = Date.now(); writeUser(user); }

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  // ---------- Thông tin + thống kê ----------
  function render() {
    const guest = isGuest();
    $('acName').textContent = guest ? (user.name || 'Guest') : (user.name || user.email.split('@')[0]);
    $('acEmail').textContent = guest ? t('Log in to keep your progress safe.') : user.email;
    $('acEmail').classList.toggle('is-hint', guest);
    const av = AVATARS.includes(user.avatar) ? user.avatar : AVATARS[0];
    $('acAvatar').src = `assets/${av}.png`;
    $('acAvatar').classList.toggle('is-sticker', av !== 'avatar-coffee');

    const d = new Date(user.createdAt);
    $('acStart').textContent = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

    // bộ từ đã lưu (gồm bộ tự tạo) · số buổi học + bài kiểm tra · độ thành thạo trung bình
    const sets = getSets();
    const saved = getSaved().filter((x) => x.type === 'set').map((x) => sets.find((s) => s.id === x.id)).filter(Boolean);
    const log = getStudyLog();
    let tests = 0;
    try { tests = JSON.parse(localStorage.getItem('capylearn_tests') || '[]').length; } catch (e) { /* ignore */ }
    const sessions = Object.values(log).reduce((a, b) => a + b, 0) + tests;
    const mastery = saved.length ? Math.round(saved.reduce((a, s) => a + (s.progress || 0), 0) / saved.length) : 0;
    $('acSets').textContent = fmtNum(saved.length);
    $('acPractice').textContent = fmtNum(sessions);
    $('acMastery').textContent = `${mastery}%`;

    // khách: nút Đăng nhập thay cho Đăng xuất
    $('acLogoutLabel').textContent = t(guest ? 'Log in' : 'Log out');
    $('acLogout').classList.toggle('is-login', guest);
  }

  // ---------- Quay lại ----------
  $('acBack').addEventListener('click', (e) => {
    const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromSite && history.length > 1) { e.preventDefault(); history.back(); }
  });

  // ---------- Đổi ảnh đại diện ----------
  const avModal = $('acAvatarModal');
  $('acAvatarList').innerHTML = AVATARS.map((a) => `
    <button type="button" class="ac-avatars__item" data-av="${a}" aria-label="${a}">
      <img src="assets/${a}.png" alt="">
    </button>`).join('');
  $('acAvatarBtn').addEventListener('click', () => {
    avModal.querySelectorAll('[data-av]').forEach((b) => b.classList.toggle('is-on', b.dataset.av === (user.avatar || AVATARS[0])));
    avModal.showModal();
  });
  $('acAvatarList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-av]');
    if (!b) return;
    user.avatar = b.dataset.av;
    writeUser(user);
    render();
    avModal.close();
    toast(t('Avatar updated 🐾'));
  });
  $('acAvatarClose').addEventListener('click', () => avModal.close());

  // ---------- Chỉnh sửa thông tin ----------
  const edModal = $('acEditModal');
  $('acEditBtn').addEventListener('click', () => {
    $('acNameInput').value = $('acName').textContent;
    $('acEmailField').hidden = isGuest();
    $('acEmailInput').value = user.email || '';
    $('acEmailInput').readOnly = cloudLocked();
    $('acEmailInput').title = cloudLocked() ? t('Email can’t be changed here.') : '';
    $('acEditError').textContent = '';
    edModal.showModal();
    $('acNameInput').focus();
  });
  $('acEditCancel').addEventListener('click', () => edModal.close());
  $('acEditForm').addEventListener('submit', (e) => {
    const name = $('acNameInput').value.trim();
    const email = $('acEmailInput');
    if (!name) { e.preventDefault(); $('acEditError').textContent = t('Please enter a name.'); return; }
    if (!isGuest() && (!email.value.trim() || !email.checkValidity())) {
      e.preventDefault(); $('acEditError').textContent = t('Please enter a valid email.'); return;
    }
    user.name = name;
    if (!isGuest() && !cloudLocked()) user.email = email.value.trim();
    writeUser(user);
    render();
    toast(t('Profile saved ✨'));
  });
  [edModal, avModal].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.close(); }));

  // ---------- Thông báo ----------
  $('acNotifBtn').addEventListener('click', () => toast(t('Notifications coming soon 🔔')));

  // ---------- Đăng xuất / Đăng nhập ----------
  $('acLogout').addEventListener('click', async () => {
    if (!isGuest()) {
      if (typeof CapyCloud !== 'undefined') await CapyCloud.signOut();
      else { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
    }
    location.href = 'login.html';
  });

  // Dữ liệu từ máy chủ vừa về (trang không tự tải lại) → vẽ lại
  document.addEventListener('capy:synced', () => { user = readUser(); render(); });

  render();
})();
