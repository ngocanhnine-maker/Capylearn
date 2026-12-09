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

// ---------- Đăng nhập / Đăng ký ----------
const cloud = typeof CapyCloud !== 'undefined' && CapyCloud.enabled ? CapyCloud : null;
const submitBtn = document.getElementById('authSubmit');

// Trang cũ dùng login.html#signup
if (location.hash === '#signup') location.replace('signup.html');

function goDashboard(email) {
  showToast(t('Welcome back, {name}! 🐾', { name: email.split('@')[0] }));
  setTimeout(() => (location.href = 'dashboard.html'), 900);
}

form.addEventListener('submit', async (e) => {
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

  const addr = email.value.trim();

  // Chưa nối cơ sở dữ liệu → đăng nhập trên máy như trước
  if (!cloud) {
    saveUser({ email: addr, guest: false });
    goDashboard(addr);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add('is-loading');
  try {
    await cloud.signIn(addr, pw.value);
    goDashboard(addr);
  } catch (err) {
    errorEl.textContent = CapyCloud.errorText(err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove('is-loading');
  }
});

document.getElementById('guestBtn').addEventListener('click', async () => {
  // đang đăng nhập tài khoản thật thì thoát ra trước, không trộn dữ liệu
  if (cloud) await cloud.signOut();
  saveUser({ guest: true });
  showToast(t('Hi Guest! Let’s learn together 🐾'));
  setTimeout(() => (location.href = 'dashboard.html'), 900);
});


// Quên mật khẩu: mang theo email đã nhập
document.getElementById('forgotLink').addEventListener('click', (e) => {
  const v = form.email.value.trim();
  if (v) e.currentTarget.href = 'forgot.html?email=' + encodeURIComponent(v);
});

// Link xác nhận email hết hạn / lỗi → báo dưới form
if (cloud && cloud.linkError) errorEl.textContent = cloud.errorText(cloud.linkError);

// Tài khoản bị khóa (cloud.js chuyển về đây)
if (location.hash === '#locked') errorEl.textContent = t('This account has been locked. Please contact the admin.');
