/* ==========================================================
   CapyLearn – dữ liệu bộ từ dùng chung
   Lưu trong trình duyệt (localStorage). Khi có máy chủ thì thay
   getSets / saveSets bằng gọi API.
   ========================================================== */
const CapyData = (function () {
  // v2: bộ từ theo Levels / Exams / Topics (bỏ dữ liệu bộ cũ)
  const KEY = 'capylearn_sets_v2';
  const CAT_KEY = 'capylearn_categories';
  try { localStorage.removeItem('capylearn_sets'); } catch (e) { /* ignore */ }

  const ICONS = [
    'assets/set-hsk4.png',      // mầm cây
    'assets/set-hsk5.png',      // hoa
    'assets/set-academic.png',  // núi
    'assets/set-daily.png',     // máy bay
    'assets/set-chemistry.png', // bình hóa học
    'assets/set-finance.png',   // biểu đồ
  ];
  const [SPROUT, FLOWER, MOUNTAIN, PLANE, FLASK, CHART] = ICONS;

  // ---------- Danh mục (tự tạo / sửa được) ----------
  const DEFAULT_CATEGORIES = [
    { id: 'levels', label: 'Levels', icon: 'levels' },
    { id: 'exams',  label: 'Exams',  icon: 'exams' },
    { id: 'topics', label: 'Topics', icon: 'topics' },
  ];

  function getCategories() {
    try {
      const raw = localStorage.getItem(CAT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  }
  function saveCategories(cats) {
    try { localStorage.setItem(CAT_KEY, JSON.stringify(cats)); } catch (e) { /* ignore */ }
  }

  // ---------- Bộ từ mặc định ----------
  // Levels: chia thành bài ~20 từ. Bộ khác: 30–80 từ, dài hơn thì chia Part ~60 từ.
  const slug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function mk(category, name, words, icon) {
    const unit = category === 'levels' ? 'lesson' : words > 80 ? 'part' : null;
    const parts = unit === 'lesson' ? Math.ceil(words / 20) : unit === 'part' ? Math.ceil(words / 60) : 1;
    return { id: slug(category + '-' + name), name, words, progress: 0, category, icon, unit, parts };
  }

  const DEFAULT_SETS = [
    // Levels
    mk('levels', 'A1 · Beginner', 500, SPROUT),
    mk('levels', 'A2 · Elementary', 600, FLOWER),
    mk('levels', 'B1 · Intermediate', 800, MOUNTAIN),
    mk('levels', 'B2 · Upper-Intermediate', 900, CHART),
    mk('levels', 'C1 · Advanced', 1000, FLASK),
    // Exams – IELTS
    mk('exams', 'IELTS · Academic Words (AWL)', 570, FLASK),
    mk('exams', 'IELTS · Writing Task 1: Describing Charts', 60, CHART),
    mk('exams', 'IELTS · Writing Task 2: Environment', 50, MOUNTAIN),
    mk('exams', 'IELTS · Writing Task 2: Education', 50, MOUNTAIN),
    mk('exams', 'IELTS · Writing Task 2: Technology', 50, MOUNTAIN),
    mk('exams', 'IELTS · Writing Task 2: Health', 50, MOUNTAIN),
    mk('exams', 'IELTS · Writing Task 2: Society', 50, MOUNTAIN),
    mk('exams', 'IELTS · Writing Task 2: Work', 50, MOUNTAIN),
    mk('exams', 'IELTS · Speaking: Idioms & Phrases', 120, FLOWER),
    // Exams – TOEIC
    mk('exams', 'TOEIC · Office & Meetings', 60, CHART),
    mk('exams', 'TOEIC · Business & Contracts', 60, CHART),
    mk('exams', 'TOEIC · Finance & Banking', 60, CHART),
    mk('exams', 'TOEIC · Travel & Transport', 60, PLANE),
    mk('exams', 'TOEIC · Shopping & Services', 50, FLOWER),
    mk('exams', 'TOEIC · HR & Recruitment', 50, SPROUT),
    // Topics
    mk('topics', 'Daily Life', 60, SPROUT),
    mk('topics', 'Family & People', 50, FLOWER),
    mk('topics', 'Food & Drinks', 70, FLOWER),
    mk('topics', 'Travel', 60, PLANE),
    mk('topics', 'Shopping', 50, CHART),
    mk('topics', 'Health', 60, SPROUT),
    mk('topics', 'Work & Jobs', 60, CHART),
    mk('topics', 'Emotions', 40, FLOWER),
    mk('topics', 'Nature & Weather', 50, MOUNTAIN),
    mk('topics', 'Technology', 60, FLASK),
    mk('topics', 'Entertainment', 50, FLOWER),
    mk('topics', 'Education', 60, FLASK),
  ];

  // Lịch ôn tập (spaced repetition): id bộ từ -> { due: số từ đến hạn, day: ngày thứ mấy }
  // Chưa học bộ nào nên chưa có gì để ôn.
  const DEFAULT_REVIEWS = {};

  const fmtNum = (n) => n.toLocaleString(typeof CapyPrefs !== 'undefined' && CapyPrefs.lang === 'vi' ? 'vi-VN' : 'en-US');

  // Tên "IELTS · Writing Task 2" → nhãn nhỏ "IELTS" + tên chính
  function splitName(name) {
    const i = name.indexOf(' · ');
    return i > 0 && i <= 8 ? { tag: name.slice(0, i), title: name.slice(i + 3) } : { tag: '', title: name };
  }

  // Dòng phụ dưới tên bộ: "500 words · 25 lessons"
  function setMeta(s) {
    const tt = typeof t === 'function' ? t : (k, v) => k.replace(/\{(\w+)\}/g, (m, x) => v[x]);
    let txt = tt('{n} words', { n: fmtNum(s.words) });
    if (s.unit === 'lesson') txt += ' · ' + tt(s.parts === 1 ? '{n} lesson' : '{n} lessons', { n: s.parts });
    if (s.unit === 'part' && s.parts > 1) txt += ' · ' + tt('{n} parts', { n: s.parts });
    return txt;
  }

  function getDueReviews() {
    const sets = getSets();
    return Object.entries(DEFAULT_REVIEWS)
      .map(([id, r]) => {
        const set = sets.find((x) => x.id === id);
        return set ? { ...set, ...r } : null;
      })
      .filter(Boolean);
  }

  function getSets() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return DEFAULT_SETS.map((s) => ({ ...s }));
  }

  function saveSets(sets) {
    try { localStorage.setItem(KEY, JSON.stringify(sets)); } catch (e) { /* ignore */ }
  }

  // ---------- Lịch học (dữ liệu mẫu) ----------
  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // số ngẫu nhiên cố định theo ngày (0..1) để dữ liệu mẫu không đổi mỗi lần tải trang
  function daySeed(d, salt = 0) {
    const x = Math.sin(d.getTime() / 864e5 + salt) * 10000;
    return x - Math.floor(x);
  }

  // { 'YYYY-MM-DD': số buổi học }
  function getStudyLog() {
    const log = {};
    const today = new Date();
    // 12 ngày liên tiếp gần nhất + chuỗi 28 ngày trước đó + các ngày rải rác
    for (let i = 0; i < 120; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const r = daySeed(d);
      let n;
      if (i < 12) n = 1 + Math.floor(r * 3);
      else if (i === 12) n = 0;
      else if (i > 40 && i <= 68) n = 1 + Math.floor(r * 3);
      else n = r < 0.45 ? 0 : 1 + Math.floor(r * 3) % 3;
      if (n) log[dateKey(d)] = n;
    }
    return log;
  }

  // Số từ đã ôn trong một ngày (mẫu): theo số buổi học hôm đó
  function getWordsOn(d, log = getStudyLog()) {
    const n = log[dateKey(d)] || 0;
    return n ? Math.round(n * 38 + daySeed(d, 7) * 60) : 0;
  }

  function calcStreaks(log) {
    const today = new Date();
    let cur = 0;
    for (let i = 0; ; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      if (log[dateKey(d)]) cur++;
      else if (i === 0) continue; // hôm nay chưa học vẫn giữ chuỗi
      else break;
    }
    let best = 0, run = 0, prev = null;
    Object.keys(log).sort().forEach((k) => {
      const d = new Date(k + 'T00:00:00');
      run = prev && Math.round((d - prev) / 864e5) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    });
    return { cur, best: Math.max(best, cur) };
  }

  // ---------- Tâm trạng capybara ở menu trái ----------
  const REVIEWED_KEY = 'capylearn_reviewed';

  // Gọi khi người dùng bắt đầu ôn tập hôm nay
  function markReviewedToday() {
    try { localStorage.setItem(REVIEWED_KEY, dateKey(new Date())); } catch (e) { /* ignore */ }
  }

  /* Trả về { state, n }:
     - 'angry'    : lâu không học (>= 3 ngày) hoặc có bộ đến hạn ôn mà hôm nay chưa ôn
     - 'done'     : mọi bộ từ đã học xong 100%
     - 'studying' : vẫn còn từ chưa học                                          */
  function getMood() {
    const log = getStudyLog();
    const today = new Date();
    let daysAway = 0;
    while (daysAway < 365) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAway);
      if (log[dateKey(d)]) break;
      daysAway++;
    }
    if (daysAway >= 3) return { state: 'angry', reason: 'away', n: daysAway };

    let reviewedToday = false;
    try { reviewedToday = localStorage.getItem(REVIEWED_KEY) === dateKey(today); } catch (e) { /* ignore */ }
    const due = getDueReviews().length;
    if (due > 0 && !reviewedToday) return { state: 'angry', reason: 'due', n: due };

    const sets = getSets();
    const left = sets.reduce((sum, s) => sum + Math.round((s.words * (100 - s.progress)) / 100), 0);
    if (sets.length && left === 0) return { state: 'done', n: 0 };
    return { state: 'studying', n: left };
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return {
    ICONS, getCategories, saveCategories, getSets, saveSets, getDueReviews, setMeta, splitName, fmtNum,
    dateKey, getStudyLog, getWordsOn, calcStreaks, escapeHtml,
    getMood, markReviewedToday,
  };
})();
