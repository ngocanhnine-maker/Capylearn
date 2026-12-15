/* ==========================================================
   CapyLearn – Trang tài khoản (account.html)
   Thông tin lưu ở localStorage 'capylearn_user':
     { email, name, avatar, avatarData?, createdAt, guest }
     avatar = tên ảnh có sẵn, hoặc 'custom' khi dùng ảnh tải lên (avatarData)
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
    if (user.avatar === 'custom' && user.avatarData) {
      $('acAvatar').src = user.avatarData;
      $('acAvatar').classList.remove('is-sticker');
    } else {
      const av = AVATARS.includes(user.avatar) ? user.avatar : AVATARS[0];
      $('acAvatar').src = `assets/${av}.png`;
      $('acAvatar').classList.toggle('is-sticker', av !== 'avatar-coffee');
    }

    const d = new Date(user.createdAt);
    $('acStart').textContent = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

    // bộ từ đã lưu (gồm bộ tự tạo) · số buổi học + bài kiểm tra · độ thành thạo trung bình
    const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(user);
    $('acDemoNotice').hidden = !demo;
    $('acDemoNotice').textContent = CapyPrefs.lang === 'vi'
      ? 'Dữ liệu mẫu · Các số liệu học tập bên dưới chỉ để xem trước.'
      : 'Sample data · The learning totals below are a preview.';
    const sets = getSets();
    const saved = demo ? demo.sets : getSaved().filter((x) => x.type === 'set').map((x) => sets.find((s) => s.id === x.id)).filter(Boolean);
    const log = demo ? Object.fromEntries(Object.entries(demo.log).map(([day, value]) => [day, value.s])) : getStudyLog();
    let tests = 0;
    if (demo) tests = demo.tests.length;
    else try { tests = JSON.parse(localStorage.getItem('capylearn_tests') || '[]').length; } catch (e) { /* ignore */ }
    const sessions = Object.values(log).reduce((a, b) => a + b, 0) + tests;
    const mastery = saved.length ? Math.round(saved.reduce((a, s) => a + (s.progress || 0), 0) / saved.length) : 0;
    $('acSets').textContent = fmtNum(saved.length);
    $('acPractice').textContent = fmtNum(sessions);
    $('acMastery').textContent = `${mastery}%`;

    // khách: nút Đăng nhập thay cho Đăng xuất
    $('acLogoutLabel').textContent = t(guest ? 'Log in' : 'Log out');
    $('acLogout').classList.toggle('is-login', guest);
    $('acPasswordBtn').hidden = !cloudLocked();
  }

  // ---------- Quay lại ----------
  $('acBack').addEventListener('click', (e) => {
    const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromSite && history.length > 1) { e.preventDefault(); history.back(); }
  });

  // ---------- Đổi ảnh đại diện: ảnh có sẵn hoặc ảnh tải lên ----------
  // Ảnh tải lên được cắt vuông 256px, lưu dạng data URL trong user.avatarData
  // (nhỏ, khoảng 20–40 KB) nên đồng bộ được cùng hồ sơ.
  const avModal = $('acAvatarModal');
  const UPLOAD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5"/><path d="M12 15V4.5M7.5 9 12 4.5 16.5 9"/></svg>';

  function renderAvatarList() {
    const cur = user.avatar === 'custom' && user.avatarData ? 'custom' : (AVATARS.includes(user.avatar) ? user.avatar : AVATARS[0]);
    const tiles = [`
      <button type="button" class="ac-avatars__item ac-avatars__upload" id="acAvUpload">
        ${UPLOAD_ICON}<span>${t('Upload photo')}</span>
      </button>`];
    if (user.avatarData) tiles.push(`
      <button type="button" class="ac-avatars__item ac-avatars__photo${cur === 'custom' ? ' is-on' : ''}" data-av="custom" aria-label="${t('Your photo')}">
        <img src="${user.avatarData}" alt="">
      </button>`);
    AVATARS.forEach((a) => tiles.push(`
      <button type="button" class="ac-avatars__item${cur === a ? ' is-on' : ''}" data-av="${a}" aria-label="${a}">
        <img src="assets/${a}.png" alt="">
      </button>`));
    $('acAvatarList').innerHTML = tiles.join('');
  }

  function showStep(step) {
    $('acAvPick').hidden = step !== 'pick';
    $('acAvCrop').hidden = step !== 'crop';
  }

  $('acAvatarBtn').addEventListener('click', () => {
    renderAvatarList();
    showStep('pick');
    avModal.showModal();
  });
  $('acAvatarList').addEventListener('click', (e) => {
    if (e.target.closest('#acAvUpload')) { $('acAvatarFile').click(); return; }
    const b = e.target.closest('[data-av]');
    if (!b) return;
    user.avatar = b.dataset.av;
    writeUser(user);
    render();
    avModal.close();
    toast(t('Avatar updated 🐾'));
  });
  $('acAvatarClose').addEventListener('click', () => avModal.close());

  // ----- Căn chỉnh ảnh -----
  const canvas = $('acCropCanvas');
  const ctx = canvas.getContext('2d');
  const zoomInput = $('acZoom');
  const crop = { img: null, zoom: 1, x: 0, y: 0 }; // x, y: độ lệch tâm (px canvas)
  const S = canvas.width;

  const baseScale = () => Math.max(S / crop.img.naturalWidth, S / crop.img.naturalHeight);
  function clamp() {
    const sc = baseScale() * crop.zoom;
    const maxX = Math.max(0, (crop.img.naturalWidth * sc - S) / 2);
    const maxY = Math.max(0, (crop.img.naturalHeight * sc - S) / 2);
    crop.x = Math.min(maxX, Math.max(-maxX, crop.x));
    crop.y = Math.min(maxY, Math.max(-maxY, crop.y));
  }
  function drawTo(c, size) {
    const k = size / S;
    const sc = baseScale() * crop.zoom * k;
    const w = crop.img.naturalWidth * sc, h = crop.img.naturalHeight * sc;
    c.fillStyle = '#F4DCC4'; // nền cho ảnh PNG trong suốt
    c.fillRect(0, 0, size, size);
    c.drawImage(crop.img, size / 2 - w / 2 + crop.x * k, size / 2 - h / 2 + crop.y * k, w, h);
  }
  const draw = () => { clamp(); drawTo(ctx, S); };

  $('acAvatarFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast(t('Please choose an image file.')); return; }
    if (file.size > 15 * 1024 * 1024) { toast(t('This image is too large (max 15 MB).')); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      Object.assign(crop, { img, zoom: 1, x: 0, y: 0 });
      zoomInput.value = 1;
      showStep('crop');
      draw();
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast(t('This image can’t be opened. Try a JPG or PNG.')); };
    img.src = url;
  });

  function setZoom(z) {
    crop.zoom = Math.min(3, Math.max(1, z));
    zoomInput.value = crop.zoom;
    draw();
  }
  zoomInput.addEventListener('input', () => setZoom(+zoomInput.value));
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(crop.zoom - e.deltaY * 0.002); }, { passive: false });

  // kéo để dời ảnh (chuột + cảm ứng)
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, ox: crop.x, oy: crop.y, k: S / canvas.getBoundingClientRect().width };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    crop.x = drag.ox + (e.clientX - drag.x) * drag.k;
    crop.y = drag.oy + (e.clientY - drag.y) * drag.k;
    draw();
  });
  const endDrag = () => { drag = null; canvas.classList.remove('is-dragging'); };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('keydown', (e) => {
    const step = 12;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) { e.preventDefault(); crop.x += moves[e.key][0]; crop.y += moves[e.key][1]; draw(); }
    if (e.key === '+' || e.key === '=') setZoom(crop.zoom + 0.1);
    if (e.key === '-') setZoom(crop.zoom - 0.1);
  });

  $('acCropBack').addEventListener('click', () => { renderAvatarList(); showStep('pick'); });
  $('acCropSave').addEventListener('click', () => {
    const out = document.createElement('canvas');
    out.width = out.height = 256;
    drawTo(out.getContext('2d'), 256);
    let data = out.toDataURL('image/webp', 0.85);
    if (!/^data:image\/webp/.test(data)) data = out.toDataURL('image/jpeg', 0.85); // Safari cũ
    user.avatar = 'custom';
    user.avatarData = data;
    writeUser(user);
    render();
    avModal.close();
    toast(t('Avatar updated 🐾'));
  });
  avModal.addEventListener('close', () => { crop.img = null; showStep('pick'); });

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

  // ---------- Đổi mật khẩu cho tài khoản đang đăng nhập ----------
  const passwordModal = $('acPasswordModal');
  const passwordForm = $('acPasswordForm');
  const newPassword = $('acNewPassword');
  const confirmPassword = $('acConfirmPassword');
  const passwordError = $('acPasswordError');
  const passwordSave = $('acPasswordSave');
  const passwordToggle = $('acPasswordToggle');

  function resetPasswordForm() {
    passwordForm.reset();
    passwordError.textContent = '';
    [newPassword, confirmPassword].forEach((input) => {
      input.type = 'password';
      input.classList.remove('is-invalid');
    });
    passwordToggle.textContent = t('Show password');
    passwordToggle.setAttribute('aria-pressed', 'false');
  }

  $('acPasswordBtn').addEventListener('click', () => {
    resetPasswordForm();
    passwordModal.showModal();
    newPassword.focus();
  });
  $('acPasswordCancel').addEventListener('click', () => passwordModal.close());
  passwordModal.addEventListener('close', resetPasswordForm);
  passwordModal.addEventListener('click', (e) => { if (e.target === passwordModal) passwordModal.close(); });
  passwordToggle.addEventListener('click', () => {
    const visible = newPassword.type === 'password';
    [newPassword, confirmPassword].forEach((input) => { input.type = visible ? 'text' : 'password'; });
    passwordToggle.textContent = t(visible ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('aria-pressed', String(visible));
  });
  [newPassword, confirmPassword].forEach((input) => input.addEventListener('input', () => {
    input.classList.remove('is-invalid');
    passwordError.textContent = '';
  }));
  passwordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    passwordError.textContent = '';
    if (newPassword.value.length < 6) {
      newPassword.classList.add('is-invalid');
      passwordError.textContent = t('Password must be at least 6 characters.');
      newPassword.focus();
      return;
    }
    if (confirmPassword.value !== newPassword.value) {
      confirmPassword.classList.add('is-invalid');
      passwordError.textContent = t('Passwords don’t match.');
      confirmPassword.focus();
      return;
    }
    if (!cloudLocked() || !CapyCloud.isSignedIn()) {
      passwordError.textContent = t('Please log in again to change your password.');
      return;
    }
    passwordSave.disabled = true;
    try {
      await CapyCloud.updatePassword(newPassword.value);
      passwordModal.close();
      toast(t('Password updated! 🐾'));
    } catch (err) {
      passwordError.textContent = CapyCloud.errorText(err);
    } finally {
      passwordSave.disabled = false;
    }
  });

  // ---------- Thông báo ----------
  $('acNotifBtn').classList.add('nt-open');
  $('acNotifBtn').addEventListener('click', (e) => CapyNotifs.toggle(e.currentTarget));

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
