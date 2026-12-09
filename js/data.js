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

  const SAMPLE_SET = {
    ...mk('topics', 'Sample', 20, SPROUT),
    vocab: [
      { w: 'hello', p: '/həˈləʊ/', m: 'xin chào' },
      { w: 'goodbye', p: '/ˌɡʊdˈbaɪ/', m: 'tạm biệt' },
      { w: 'please', p: '/pliːz/', m: 'làm ơn; vui lòng' },
      { w: 'thanks', p: '/θæŋks/', m: 'cảm ơn' },
      { w: 'friend', p: '/frend/', m: 'người bạn' },
      { w: 'family', p: '/ˈfæməli/', m: 'gia đình' },
      { w: 'home', p: '/həʊm/', m: 'nhà; tổ ấm' },
      { w: 'school', p: '/skuːl/', m: 'trường học' },
      { w: 'book', p: '/bʊk/', m: 'quyển sách' },
      { w: 'water', p: '/ˈwɔːtə/', m: 'nước' },
      { w: 'food', p: '/fuːd/', m: 'thức ăn' },
      { w: 'apple', p: '/ˈæpəl/', m: 'quả táo' },
      { w: 'morning', p: '/ˈmɔːnɪŋ/', m: 'buổi sáng' },
      { w: 'night', p: '/naɪt/', m: 'ban đêm' },
      { w: 'happy', p: '/ˈhæpi/', m: 'vui vẻ; hạnh phúc' },
      { w: 'small', p: '/smɔːl/', m: 'nhỏ; bé' },
      { w: 'learn', p: '/lɜːn/', m: 'học; học hỏi' },
      { w: 'read', p: '/riːd/', m: 'đọc' },
      { w: 'write', p: '/raɪt/', m: 'viết' },
      { w: 'listen', p: '/ˈlɪsən/', m: 'lắng nghe' },
    ],
  };
  const copySample = () => ({ ...SAMPLE_SET, vocab: SAMPLE_SET.vocab.map((v) => ({ ...v })) });
  const SAMPLE_MIGRATION_KEY = 'capylearn_sample_v1';

  const DEFAULT_SETS = [
    SAMPLE_SET,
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

  // ---------- Thư viện bộ từ chung (tải từ Supabase qua cloud.js) ----------
  const LIB_KEY = 'capylearn_library';    // bản lưu tạm thư viện từ máy chủ
  const LIB_SEEN_KEY = 'capylearn_lib_seen'; // id bộ thư viện đã từng thêm (bộ đã xóa không tự hiện lại)
  const LIB_FIELDS = ['name', 'category', 'icon', 'words', 'unit', 'parts', 'vocab'];

  function getLibrary() {
    try {
      const list = JSON.parse(localStorage.getItem(LIB_KEY));
      if (Array.isArray(list) && list.length) return list;
    } catch (e) { /* ignore */ }
    return null;
  }

  // Cập nhật tên / từ vựng các bộ thư viện, thêm bộ mới; giữ tiến độ người dùng
  function mergeLibrary(sets, lib) {
    let seen;
    try { seen = JSON.parse(localStorage.getItem(LIB_SEEN_KEY)); } catch (e) { /* ignore */ }
    if (!Array.isArray(seen)) seen = DEFAULT_SETS.map((s) => s.id);
    const seenSet = new Set(seen);
    const byId = new Map(sets.map((s) => [s.id, s]));
    let changed = false;
    lib.forEach((l) => {
      const s = byId.get(l.id);
      if (s) {
        LIB_FIELDS.forEach((f) => {
          if (l[f] !== undefined && l[f] !== null && JSON.stringify(s[f]) !== JSON.stringify(l[f])) { s[f] = l[f]; changed = true; }
        });
      } else if (!seenSet.has(l.id)) {
        sets.push({ ...l, progress: 0 });
        changed = true;
      }
      if (!seenSet.has(l.id)) { seenSet.add(l.id); seen.push(l.id); changed = true; }
    });
    if (changed) {
      try {
        localStorage.setItem(LIB_SEEN_KEY, JSON.stringify(seen));
        localStorage.setItem(KEY, JSON.stringify(sets));
      } catch (e) { /* ignore */ }
    }
    return sets;
  }

  function getSets() {
    const lib = getLibrary();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const sets = JSON.parse(raw);
        if (Array.isArray(sets)) {
          // Thêm một lần cho thư viện đã lưu, giữ nguyên bộ từ và tiến độ hiện có.
          if (!localStorage.getItem(SAMPLE_MIGRATION_KEY)) {
            if (!sets.some((s) => s.id === SAMPLE_SET.id)) sets.unshift(copySample());
            localStorage.setItem(KEY, JSON.stringify(sets));
            localStorage.setItem(SAMPLE_MIGRATION_KEY, 'true');
          }
          return lib ? mergeLibrary(sets, lib) : sets;
        }
      }
    } catch (e) { /* ignore */ }
    if (lib) return lib.map((s) => ({ ...s, progress: 0, vocab: s.vocab ? s.vocab.map((v) => ({ ...v })) : undefined }));
    return DEFAULT_SETS.map((s) => s.id === SAMPLE_SET.id ? copySample() : { ...s });
  }

  function saveSets(sets) {
    try { localStorage.setItem(KEY, JSON.stringify(sets)); } catch (e) { /* ignore */ }
  }

  // ---------- Nhật ký học (lưu trong trình duyệt, ban đầu trống) ----------
  const LOG_KEY = 'capylearn_study_log'; // { 'YYYY-MM-DD': { s: số buổi, w: số từ } }

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function readLog() {
    try { return JSON.parse(localStorage.getItem(LOG_KEY)) || {}; } catch (e) { return {}; }
  }

  // { 'YYYY-MM-DD': số buổi học }
  function getStudyLog() {
    const raw = readLog(), log = {};
    for (const k in raw) if (raw[k] && raw[k].s) log[k] = raw[k].s;
    return log;
  }

  // Số từ đã học / ôn trong một ngày
  function getWordsOn(d) {
    const day = readLog()[dateKey(d)];
    return day ? day.w || 0 : 0;
  }

  // Gọi khi học xong một buổi (dùng cho trang học flashcard sau này)
  function recordStudy(words) {
    const raw = readLog(), k = dateKey(new Date());
    raw[k] = { s: (raw[k] ? raw[k].s : 0) + 1, w: (raw[k] ? raw[k].w : 0) + (words || 0) };
    try { localStorage.setItem(LOG_KEY, JSON.stringify(raw)); } catch (e) { /* ignore */ }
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

  // ---------- Đã lưu (bộ từ + thẻ từ) ----------
  // [{ type: 'set', id, savedAt, fav }]  hoặc  [{ type: 'card', id, word, meaning, setId, savedAt, fav }]
  const SAVED_KEY = 'capylearn_saved';

  function getSaved() {
    try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || []; } catch (e) { return []; }
  }
  function saveSaved(list) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }
  function isSaved(id, type = 'set') {
    return getSaved().some((x) => x.id === id && x.type === type);
  }
  // Lưu / bỏ lưu; trả về true nếu sau khi bấm là đang được lưu
  function toggleSaved(id, type = 'set', extra = {}) {
    const list = getSaved();
    const i = list.findIndex((x) => x.id === id && x.type === type);
    if (i >= 0) list.splice(i, 1);
    else list.unshift({ type, id, savedAt: Date.now(), fav: false, ...extra });
    saveSaved(list);
    return i < 0;
  }
  function toggleFav(id, type = 'set') {
    const list = getSaved();
    const item = list.find((x) => x.id === id && x.type === type);
    if (!item) return false;
    item.fav = !item.fav;
    saveSaved(list);
    return item.fav;
  }

  // ---------- Trạng thái từng từ trong bộ: new | learning | mastered ----------
  const STATUS_KEY = 'capylearn_word_status'; // { setId: { 'từ (chữ thường)': 'learning' | 'mastered' } }
  const wordKey = (w) => String(w).trim().toLowerCase();

  function readStatus() {
    try { return JSON.parse(localStorage.getItem(STATUS_KEY)) || {}; } catch (e) { return {}; }
  }
  function getWordStatus(setId, word) {
    const m = readStatus()[setId];
    return (m && m[wordKey(word)]) || 'new';
  }
  // Đổi trạng thái 1 từ và tính lại tiến độ của bộ (đã thuộc = 100%, đang học = 50%)
  function setWordStatus(setId, word, status) {
    const all = readStatus();
    const m = all[setId] || (all[setId] = {});
    if (status === 'new') delete m[wordKey(word)]; else m[wordKey(word)] = status;
    try { localStorage.setItem(STATUS_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }

    const sets = getSets();
    const set = sets.find((s) => s.id === setId);
    if (set && set.vocab && set.vocab.length) {
      const score = set.vocab.reduce((sum, v) => {
        const st = m[wordKey(v.w)];
        return sum + (st === 'mastered' ? 1 : st === 'learning' ? 0.5 : 0);
      }, 0);
      set.progress = Math.round((score / set.vocab.length) * 100);
      saveSets(sets);
    }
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
    const isNew = Object.keys(log).length === 0;
    if (!isNew && daysAway >= 3) return { state: 'angry', reason: 'away', n: daysAway };

    let reviewedToday = false;
    try { reviewedToday = localStorage.getItem(REVIEWED_KEY) === dateKey(today); } catch (e) { /* ignore */ }
    const due = getDueReviews().length;
    if (due > 0 && !reviewedToday) return { state: 'angry', reason: 'due', n: due };

    const sets = getSets();
    const left = sets.reduce((sum, s) => sum + Math.round((s.words * (100 - s.progress)) / 100), 0);
    if (sets.length && left === 0) return { state: 'done', n: 0 };
    if (isNew) return { state: 'studying', reason: 'new', n: left };
    return { state: 'studying', n: left };
  }

  // Chọn giọng tiếng Anh rõ ràng, độc lập với ngôn ngữ giao diện/thiết bị.
  function useEnglishVoice(utterance) {
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => /^en[-_]US$/i.test(v.lang))
      || voices.find((v) => /^en(?:[-_]|$)/i.test(v.lang));
    utterance.lang = voice ? voice.lang : 'en-US';
    if (voice) utterance.voice = voice;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return {
    useEnglishVoice,
    ICONS, getCategories, saveCategories, getSets, saveSets, getDueReviews, setMeta, splitName, fmtNum,
    dateKey, getStudyLog, getWordsOn, recordStudy, calcStreaks, escapeHtml,
    getMood, markReviewedToday,
    getSaved, isSaved, toggleSaved, toggleFav,
    getWordStatus, setWordStatus,
    DEFAULT_SETS,
  };
})();
