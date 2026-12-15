/* ==========================================================
   CapyLearn – đồng bộ với Supabase
   Web vẫn đọc / ghi localStorage như cũ (nhanh, chạy được offline).
   File này:
     - Theo dõi mọi lần ghi các khóa capylearn_* cần đồng bộ, đẩy lên
       bảng user_data khi đã đăng nhập.
     - Mỗi lần mở trang: tải dữ liệu từ máy chủ, khóa nào mới hơn thì
       ghi đè vào máy (so theo thời điểm sửa của từng khóa).
     - Tải thư viện bộ từ chung (bảng library_sets) về bộ nhớ đệm
       'capylearn_library' cho data.js dùng.
   Chưa điền js/supabase-config.js → không làm gì cả.
   ========================================================== */
const CapyCloud = (function () {
  const cfg = window.CAPY_SUPABASE || {};
  const enabled = !!(cfg.url && cfg.anonKey);

  const SYNC_KEYS = [
    'capylearn_sets_v2', 'capylearn_categories', 'capylearn_study_log', 'capylearn_saved',
    'capylearn_word_status', 'capylearn_reviewed', 'capylearn_tests', 'capylearn_user',
    'capylearn_sample_v1', 'capylearn_lib_seen', 'capylearn_notifs',
  ];
  const META_KEY = 'capylearn_sync_meta'; // { khóa: thời điểm sửa (ms) }
  const UID_KEY = 'capylearn_uid';        // tài khoản đang dùng dữ liệu trên máy
  const LIB_KEY = 'capylearn_library';
  const ROLE_KEY = 'capylearn_role';          // 'admin' | 'user'
  const ANN_KEY = 'capylearn_announcements';  // thông báo chung từ admin
  // Trang đang làm dở (học, làm bài, soạn bộ từ) thì không tự tải lại
  const NO_RELOAD = ['learn', 'test', 'create-set', 'login', 'signup', 'forgot'];

  // Link trong email (xác nhận / đặt lại mật khẩu) trả về dạng #access_token=…&type=recovery
  // hoặc #error=…&error_code=otp_expired. Đọc trước khi supabase-js xóa khỏi địa chỉ.
  const linkParams = new URLSearchParams(location.hash.slice(1));
  const isRecoveryLink = linkParams.get('type') === 'recovery';
  const linkError = linkParams.get('error_code') || linkParams.get('error')
    ? { code: linkParams.get('error_code') || linkParams.get('error'), message: linkParams.get('error_description') || '' }
    : null;
  // Supabase có thể đưa về trang khác (Site URL) → chuyển sang trang đặt mật khẩu
  if (enabled && isRecoveryLink && !/forgot\.html$/.test(location.pathname)) {
    location.replace('forgot.html' + location.hash);
  }

  const store = window.localStorage;
  const rawSet = Storage.prototype.setItem;
  const rawRemove = Storage.prototype.removeItem;
  const put = (k, v) => { try { rawSet.call(store, k, v); } catch (e) { /* ignore */ } };
  const del = (k) => { try { rawRemove.call(store, k); } catch (e) { /* ignore */ } };

  const readMeta = () => { try { return JSON.parse(store.getItem(META_KEY)) || {}; } catch (e) { return {}; } };
  const writeMeta = (m) => put(META_KEY, JSON.stringify(m));

  let client = null;
  let uid = null;
  const dirty = new Set();
  let flushTimer = null;

  // ---------- Theo dõi các lần ghi ----------
  function touch(key) {
    const meta = readMeta();
    meta[key] = Date.now();
    writeMeta(meta);
    dirty.add(key);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 800);
  }

  if (enabled) {
    Storage.prototype.setItem = function (k, v) {
      rawSet.call(this, k, v);
      if (this === store && SYNC_KEYS.includes(k)) touch(k);
    };
    Storage.prototype.removeItem = function (k) {
      rawRemove.call(this, k);
      if (this === store && SYNC_KEYS.includes(k)) touch(k);
    };
  }

  // ---------- Tải thư viện supabase-js ----------
  const ready = !enabled ? Promise.resolve(null) : new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    s.onload = () => {
      try { client = window.supabase.createClient(cfg.url, cfg.anonKey); } catch (e) { console.warn('[CapyCloud]', e); }
      resolve(client);
    };
    s.onerror = () => { console.warn('[CapyCloud] không tải được supabase-js'); resolve(null); };
    document.head.appendChild(s);
  });

  async function session() {
    const c = await ready;
    if (!c) return null;
    const { data } = await c.auth.getSession();
    return data.session || null;
  }

  // ---------- Đẩy lên ----------
  async function pushKeys(keys) {
    if (!client || !uid || !keys.length) return;
    const meta = readMeta();
    const rows = keys.map((k) => ({ user_id: uid, key: k, value: store.getItem(k), updated_ms: meta[k] || Date.now() }));
    const { error } = await client.from('user_data').upsert(rows, { onConflict: 'user_id,key' });
    if (error) { console.warn('[CapyCloud] push', error.message); keys.forEach((k) => dirty.add(k)); }
  }

  function flush() {
    if (!uid || !dirty.size) return Promise.resolve();
    const keys = [...dirty];
    dirty.clear();
    return pushKeys(keys);
  }

  // ---------- Kéo về + gộp ----------
  // Trả về true nếu dữ liệu trên máy vừa thay đổi
  async function pull(sess) {
    if (!client || !uid) return false;
    const { data, error } = await client.from('user_data').select('key,value,updated_ms');
    if (error) { console.warn('[CapyCloud] pull', error.message); return false; }

    const remote = {};
    data.forEach((r) => {
      if (r.key === 'capylearn_user' && r.value) {
        let profile = null;
        try { profile = JSON.parse(r.value); } catch (e) { /* ignore invalid profile */ }
        if (!profile || String(profile.email || '').toLowerCase() !== String(sess.user.email || '').toLowerCase()) {
          console.warn('[CapyCloud] bỏ qua hồ sơ không thuộc tài khoản đang đăng nhập');
          return;
        }
      }
      remote[r.key] = r;
    });
    const meta = readMeta();
    const toPush = [];
    let changed = false;

    SYNC_KEYS.forEach((k) => {
      const r = remote[k];
      const local = store.getItem(k);
      const lm = meta[k] || 0;
      if (r && Number(r.updated_ms) > lm) {
        if (r.value !== local) {
          if (r.value === null) del(k); else put(k, r.value);
          changed = true;
        }
        meta[k] = Number(r.updated_ms);
      } else if (r ? lm > Number(r.updated_ms) : local !== null) {
        if (!meta[k]) meta[k] = Date.now();
        toPush.push(k);
      }
    });
    writeMeta(meta);
    await pushKeys(toPush);
    return changed;
  }

  async function loadLibrary() {
    if (!client) return false;
    const { data, error } = await client
      .from('library_sets')
      .select('id,name,category,icon,words,unit,parts,vocab')
      .order('sort', { ascending: true });
    if (error) { console.warn('[CapyCloud] library', error.message); return false; }
    if (!data || !data.length) return false;
    const list = data.map((s) => {
      const o = { id: s.id, name: s.name, category: s.category, icon: s.icon, words: s.words, unit: s.unit, parts: s.parts };
      if (Array.isArray(s.vocab) && s.vocab.length) { o.vocab = s.vocab; o.words = s.vocab.length; }
      return o;
    });
    const json = JSON.stringify(list);
    if (json === store.getItem(LIB_KEY)) return false;
    put(LIB_KEY, json);
    return true;
  }

  // Xóa dữ liệu của tài khoản trên máy (khi đăng xuất / đổi tài khoản)
  function clearLocal() {
    SYNC_KEYS.forEach(del);
    del(META_KEY);
    del(UID_KEY);
    del(ROLE_KEY);
    dirty.clear();
  }

  // Ghi thông tin người dùng theo phiên đăng nhập, giữ tên / ảnh đã chọn
  function applyUser(sess) {
    let u = {};
    try { u = JSON.parse(store.getItem('capylearn_user')) || {}; } catch (e) { /* ignore */ }
    const email = sess.user.email;
    if (String(u.email || '').toLowerCase() === String(email || '').toLowerCase() && !u.guest) return false;
    // Chỉ giữ tên/ảnh khi hồ sơ trên máy thực sự thuộc cùng email.
    const sameAccount = String(u.email || '').toLowerCase() === String(email || '').toLowerCase();
    const next = Object.assign({ createdAt: Date.parse(sess.user.created_at) || Date.now() }, sameAccount ? u : {}, { email, guest: false });
    const meta = sess.user.user_metadata || {};
    if (!next.name) next.name = meta.name || email.split('@')[0];
    store.setItem('capylearn_user', JSON.stringify(next));
    return true;
  }

  // Gắn phiên vào máy: đổi tài khoản thì xóa dữ liệu của người trước,
  // còn dữ liệu khách (chưa gắn tài khoản) thì giữ lại để gộp lên.
  async function attach(sess) {
    const prev = store.getItem(UID_KEY);
    if (prev && prev !== sess.user.id) clearLocal();
    // hồ sơ "khách" không được ghi đè hồ sơ trên máy chủ
    let u = null;
    try { u = JSON.parse(store.getItem('capylearn_user')); } catch (e) { /* ignore */ }
    if (u && u.email && String(u.email).toLowerCase() !== String(sess.user.email || '').toLowerCase()) {
      if (prev === sess.user.id) {
        // Dữ liệu học đã thuộc tài khoản hiện tại; chỉ xóa hồ sơ sai email.
        del('capylearn_user');
        const meta = readMeta(); delete meta.capylearn_user; writeMeta(meta);
      } else clearLocal();
      u = null;
    }
    if (u && (u.guest || !u.email)) {
      del('capylearn_user');
      const meta = readMeta(); delete meta.capylearn_user; writeMeta(meta);
    }
    uid = sess.user.id;
    put(UID_KEY, uid);
    const changed = await pull(sess);
    const profileChanged = applyUser(sess);
    await touchProfile();
    return changed || profileChanged;
  }

  // Cập nhật hồ sơ trên máy chủ, lấy vai trò; tài khoản bị khóa thì đăng xuất
  async function touchProfile() {
    let name = '';
    try { name = (JSON.parse(store.getItem('capylearn_user')) || {}).name || ''; } catch (e) { /* ignore */ }
    const { data, error } = await client.rpc('touch_profile', { p_name: name });
    if (error || !data) return; // chưa chạy supabase/admin.sql
    if (data.banned) {
      try { await client.auth.signOut(); } catch (e) { /* ignore */ }
      clearLocal();
      del('capylearn_user');
      uid = null;
      if (!/login\.html$/.test(location.pathname)) location.replace('login.html#locked');
      const err = new Error('User is banned');
      err.code = 'user_banned';
      throw err;
    }
    put(ROLE_KEY, data.role || 'user');
  }

  async function loadAnnouncements() {
    if (!client) return;
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data, error } = await client.from('announcements')
      .select('id,title,body,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(20);
    if (error) return;
    const json = JSON.stringify(data || []);
    if (json === store.getItem(ANN_KEY)) return;
    put(ANN_KEY, json);
    document.dispatchEvent(new CustomEvent('capy:announcements'));
  }

  // ---------- Khởi động mỗi trang ----------
  async function start() {
    const c = await ready;
    if (!c) return;
    const [libChanged, sess] = await Promise.all([loadLibrary(), session(), loadAnnouncements()]);
    let changed = libChanged;
    if (sess) changed = (await attach(sess)) || changed;
    if (!changed) return;

    document.dispatchEvent(new CustomEvent('capy:synced'));
    const page = document.body && document.body.dataset.page;
    if (NO_RELOAD.includes(page)) return;
    // tránh tải lại liên tục
    const last = Number(sessionStorage.getItem('capylearn_sync_reload') || 0);
    if (Date.now() - last < 5000) return;
    sessionStorage.setItem('capylearn_sync_reload', String(Date.now()));
    location.reload();
  }

  if (enabled) {
    const go = () => start().catch((e) => console.warn('[CapyCloud]', e));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    // cố đẩy nốt khi rời trang (nếu không kịp, lần mở trang sau sẽ đẩy tiếp)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  }

  // ---------- Đăng nhập / đăng ký / đăng xuất ----------
  async function signIn(email, password) {
    const c = await ready;
    if (!c) throw new Error('Cloud is not available.');
    const { data, error } = await c.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await attach(data.session);
    return data.session;
  }

  // Trả về phiên nếu đăng nhập luôn được, null nếu cần xác nhận email
  // Link trong email đưa về đúng trang của web (chạy từ file:// thì để Supabase dùng Site URL)
  const pageUrl = (name) => (/^https?:$/.test(location.protocol) ? new URL(name, location.href).href : undefined);
  const loginUrl = () => pageUrl('login.html');

  async function signUp(email, password, name) {
    const c = await ready;
    if (!c) throw new Error('Cloud is not available.');
    const { data, error } = await c.auth.signUp({
      email, password,
      options: { data: name ? { name } : {}, emailRedirectTo: loginUrl() },
    });
    if (error) throw error;
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      const err = new Error('User already registered');
      err.code = 'user_already_exists';
      throw err;
    }
    if (data.session) await attach(data.session);
    return data.session || null;
  }

  async function resendConfirm(email) {
    const c = await ready;
    if (!c) throw new Error('Cloud is not available.');
    const { error } = await c.auth.resend({ type: 'signup', email, options: { emailRedirectTo: loginUrl() } });
    if (error) throw error;
  }

  // ---------- Quên mật khẩu ----------
  async function sendReset(email) {
    const c = await ready;
    if (!c) throw new Error('Cloud is not available.');
    const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: pageUrl('forgot.html') });
    if (error) throw error;
  }

  // Trang mở từ link đặt lại mật khẩu: trả về phiên nếu link còn hiệu lực
  async function recoverySession() {
    if (!isRecoveryLink) return null;
    return session();
  }

  async function updatePassword(password) {
    const c = await ready;
    if (!c) throw new Error('Cloud is not available.');
    const { error } = await c.auth.updateUser({ password });
    if (error) throw error;
    const sess = await session();
    if (sess) await attach(sess);
    return sess;
  }

  async function signOut() {
    if (enabled) {
      try { await flush(); } catch (e) { /* ignore */ }
      const c = await ready;
      if (c) { try { await c.auth.signOut(); } catch (e) { /* ignore */ } }
      if (uid || store.getItem(UID_KEY)) clearLocal();
      uid = null;
    }
    del('capylearn_user');
  }

  // Lỗi từ Supabase → câu dễ hiểu
  function errorText(err) {
    const t = typeof window.t === 'function' ? window.t : (k) => k;
    const code = (err && (err.code || '')) + ' ' + (err && err.message || '');
    if (/invalid_credentials|Invalid login credentials/i.test(code)) return t('Wrong email or password.');
    if (/email_not_confirmed|Email not confirmed/i.test(code)) return t('Please confirm your email first (check your inbox).');
    if (/user_already_exists|already registered/i.test(code)) return t('This email is already registered. Try logging in.');
    if (/user_banned|banned/i.test(code)) return t('This account has been locked. Please contact the admin.');
    if (/same_password/i.test(code)) return t('Your new password must be different from the old one.');
    if (/otp_expired|expired|invalid.*(link|token)/i.test(code)) return t('This link has expired. Please request a new one.');
    if (/weak_password/i.test(code)) return t('Password is too weak. Try a longer one.');
    const wait = /after (\d+) seconds?/i.exec(code);
    if (wait) return t('Please wait {n} seconds before trying again.', { n: wait[1] });
    if (/over_email_send_rate_limit|email rate limit/i.test(code)) return t('We’ve sent too many emails for now. Please try again in about an hour.');
    if (/rate limit|over_request_rate_limit/i.test(code)) return t('Too many tries. Please wait a moment.');
    if (/fetch|network/i.test(code)) return t('Can’t reach the server. Check your connection.');
    return (err && err.message) || t('Something went wrong. Please try again.');
  }

  return {
    enabled,
    errorText,
    ready,
    signIn,
    signUp,
    resendConfirm,
    sendReset,
    recoverySession,
    updatePassword,
    isRecoveryLink,
    linkError,
    signOut,
    flush,
    isSignedIn: () => !!uid,
    isAdmin: () => store.getItem(ROLE_KEY) === 'admin',
    client: () => ready,
    userId: () => uid,
  };
})();
