/* ==========================================================
   CapyLearn – Đăng ký (signup.html)
   Có Supabase → tạo tài khoản thật (có thể cần xác nhận email).
   Chưa cấu hình → lưu trên máy như đăng nhập cũ.
   ========================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $('signupForm');
  const pw = $('password');
  const pw2 = $('password2');
  const errorEl = $('authError');
  const submitBtn = $('authSubmit');
  const cloud = typeof CapyCloud !== 'undefined' && CapyCloud.enabled ? CapyCloud : null;

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  // Hiện / ẩn mật khẩu (mỗi nút con mắt điều khiển cả 2 ô)
  ['togglePw', 'togglePw2'].forEach((id) => {
    $(id).addEventListener('click', () => {
      const show = pw.type === 'password';
      [pw, pw2].forEach((i) => { i.type = show ? 'text' : 'password'; });
      ['togglePw', 'togglePw2'].forEach((b) => {
        $(b).classList.toggle('is-showing', show);
        $(b).setAttribute('aria-label', t(show ? 'Hide password' : 'Show password'));
      });
    });
  });

  function invalid(input, msg) {
    input.closest('.field').classList.add('is-invalid');
    errorEl.textContent = msg;
    input.focus();
  }

  function saveLocalUser(email, name) {
    let old = {};
    try { old = JSON.parse(localStorage.getItem('capylearn_user')) || {}; } catch (e) { /* ignore */ }
    const keep = old.email === email ? old : {};
    const user = Object.assign({ createdAt: Date.now() }, keep, { email, name, guest: false });
    try { localStorage.setItem('capylearn_user', JSON.stringify(user)); } catch (e) { /* ignore */ }
  }

  function setName(name) {
    try {
      const u = JSON.parse(localStorage.getItem('capylearn_user')) || {};
      u.name = name;
      localStorage.setItem('capylearn_user', JSON.stringify(u));
    } catch (e) { /* ignore */ }
  }

  function welcome(name) {
    showToast(t('Welcome to CapyLearn, {name}! 🎉', { name }));
    setTimeout(() => (location.href = 'dashboard.html'), 1000);
  }

  let pendingEmail = '';
  function showDone(email) {
    pendingEmail = email;
    $('doneEmail').textContent = email;
    form.hidden = true;
    $('signupDone').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-invalid'));
    errorEl.textContent = '';

    const name = form.name.value.trim();
    const email = form.email;
    if (!name) return invalid(form.name, t('Please enter a name.'));
    if (!email.value.trim() || !email.checkValidity()) return invalid(email, t('Please enter a valid email.'));
    if (pw.value.length < 6) return invalid(pw, t('Password must be at least 6 characters.'));
    if (pw2.value !== pw.value) return invalid(pw2, t('Passwords don’t match.'));

    const addr = email.value.trim();

    if (!cloud) {
      saveLocalUser(addr, name);
      welcome(name);
      return;
    }

    submitBtn.disabled = true;
    try {
      const sess = await cloud.signUp(addr, pw.value, name);
      if (sess) { setName(name); welcome(name); }
      else showDone(addr);
    } catch (err) {
      errorEl.textContent = cloud.errorText(err);
    } finally {
      submitBtn.disabled = false;
    }
  });

  $('resendLink').addEventListener('click', async (e) => {
    e.preventDefault();
    if (!cloud || !pendingEmail) return;
    try {
      await cloud.resendConfirm(pendingEmail);
      showToast(t('Sent! Check your inbox 📬'));
    } catch (err) {
      showToast(cloud.errorText(err));
    }
  });
})();
