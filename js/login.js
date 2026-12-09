const form = document.getElementById('loginForm');
const pw = document.getElementById('password');
const eye = document.getElementById('togglePw');
const errorEl = document.getElementById('authError');
const toast = document.getElementById('toast');

// Show / hide password
eye.addEventListener('click', () => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  eye.classList.toggle('is-showing', show);
  eye.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('is-show');
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove('is-show'), 2600);
}

function saveUser(user) {
  // giữ tên, ảnh đại diện, ngày bắt đầu nếu đăng nhập lại cùng tài khoản
  let old = {};
  try { old = JSON.parse(localStorage.getItem('capylearn_user')) || {}; } catch (e) { /* ignore */ }
  const same = (old.email || '') === (user.email || '');
  user = Object.assign({ createdAt: Date.now() }, same ? old : {}, user);
  try { localStorage.setItem('capylearn_user', JSON.stringify(user)); } catch (e) { /* ignore */ }
}

// Login (front-end only for now – no server yet)
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = form.email;
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-invalid'));
  errorEl.textContent = '';

  if (!email.value.trim() || !email.checkValidity()) {
    email.closest('.field').classList.add('is-invalid');
    errorEl.textContent = t('Please enter a valid email.');
    email.focus();
    return;
  }
  if (pw.value.length < 6) {
    pw.closest('.field').classList.add('is-invalid');
    errorEl.textContent = t('Password must be at least 6 characters.');
    pw.focus();
    return;
  }

  saveUser({ email: email.value.trim(), guest: false });
  showToast(t('Welcome back, {name}! 🐾', { name: email.value.split('@')[0] }));
  setTimeout(() => (location.href = 'dashboard.html'), 900);
});

document.getElementById('guestBtn').addEventListener('click', () => {
  saveUser({ guest: true });
  showToast(t('Hi Guest! Let’s learn together 🐾'));
  setTimeout(() => (location.href = 'dashboard.html'), 900);
});
