/* ==========================================================
   CapyLearn – Quên mật khẩu (forgot.html)
   1. Nhập email → Supabase gửi link đặt lại mật khẩu
   2. Bấm link trong email → quay lại trang này → đặt mật khẩu mới
   ========================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const cloud = typeof CapyCloud !== 'undefined' && CapyCloud.enabled ? CapyCloud : null;
  const panels = ['forgotForm', 'forgotSent', 'resetForm', 'resetBad'];

  function show(id) {
    panels.forEach((p) => { $(p).hidden = p !== id; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  const errText = (err) => (cloud ? cloud.errorText(err) : t('Something went wrong. Please try again.'));

  // ---------- 1. Gửi link ----------
  const form = $('forgotForm');
  const errorEl = $('forgotError');
  const submitBtn = $('forgotSubmit');
  let sentTo = '';

  // điền sẵn email từ trang đăng nhập
  const pre = new URLSearchParams(location.search).get('email');
  if (pre) form.email.value = pre;

  async function send(email) {
    if (!cloud) throw new Error(t('Password reset needs the online version.'));
    await cloud.sendReset(email);
    sentTo = email;
    $('sentEmail').textContent = email;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email;
    email.closest('.field').classList.remove('is-invalid');
    errorEl.textContent = '';
    if (!email.value.trim() || !email.checkValidity()) {
      email.closest('.field').classList.add('is-invalid');
      errorEl.textContent = t('Please enter a valid email.');
      email.focus();
      return;
    }
    submitBtn.disabled = true;
    try {
      await send(email.value.trim());
      show('forgotSent');
    } catch (err) {
      errorEl.textContent = errText(err);
    } finally {
      submitBtn.disabled = false;
    }
  });

  $('resendLink').addEventListener('click', async (e) => {
    e.preventDefault();
    if (!sentTo) return;
    try { await send(sentTo); showToast(t('Sent! Check your inbox 📬')); } catch (err) { showToast(errText(err)); }
  });

  $('resetAgain').addEventListener('click', () => { show('forgotForm'); form.email.focus(); });

  // ---------- 2. Đặt mật khẩu mới ----------
  const rForm = $('resetForm');
  const pw = $('password');
  const pw2 = $('password2');
  const rError = $('resetError');
  const rBtn = $('resetSubmit');

  ['togglePw', 'togglePw2'].forEach((id) => {
    $(id).addEventListener('click', () => {
      const showPw = pw.type === 'password';
      [pw, pw2].forEach((i) => { i.type = showPw ? 'text' : 'password'; });
      ['togglePw', 'togglePw2'].forEach((b) => {
        $(b).classList.toggle('is-showing', showPw);
        $(b).setAttribute('aria-label', t(showPw ? 'Hide password' : 'Show password'));
      });
    });
  });

  function invalid(input, msg) {
    input.closest('.field').classList.add('is-invalid');
    rError.textContent = msg;
    input.focus();
  }

  rForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    rForm.querySelectorAll('.field').forEach((f) => f.classList.remove('is-invalid'));
    rError.textContent = '';
    if (pw.value.length < 6) return invalid(pw, t('Password must be at least 6 characters.'));
    if (pw2.value !== pw.value) return invalid(pw2, t('Passwords don’t match.'));
    rBtn.disabled = true;
    try {
      await cloud.updatePassword(pw.value);
      showToast(t('Password updated! Welcome back 🐾'));
      setTimeout(() => (location.href = 'dashboard.html'), 1100);
    } catch (err) {
      rError.textContent = errText(err);
      rBtn.disabled = false;
    }
  });

  // ---------- Mở từ link trong email ----------
  if (cloud && cloud.linkError) {
    show('resetBad');
  } else if (cloud && cloud.isRecoveryLink) {
    form.hidden = true; // chờ kiểm tra link, tránh nháy form gửi email
    cloud.recoverySession()
      .then((sess) => { show(sess ? 'resetForm' : 'resetBad'); if (sess) pw.focus(); })
      .catch(() => show('resetBad'));
  }
})();
