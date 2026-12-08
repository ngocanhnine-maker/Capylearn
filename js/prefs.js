/* ==========================================================
   CapyLearn – cài đặt người dùng: giao diện (sáng/tối) + ngôn ngữ
   Nạp trong <head> của MỌI trang:
     <script src="js/prefs.js"></script>
   - Áp theme ngay lập tức (không bị chớp màu)
   - t('English text', {n: 3}) → bản dịch theo ngôn ngữ đang chọn
   - Chữ tĩnh trong HTML được dịch tự động khi trang tải xong
     (khớp nguyên văn câu tiếng Anh). Đoạn có thẻ HTML bên trong
     thì gắn data-i18n="khóa".
   ========================================================== */
(function () {
  const store = {
    get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };

  const theme = store.get('capylearn_theme', 'light');
  const lang = store.get('capylearn_lang', 'en');
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang;

  // ---------- Từ điển Anh → Việt ----------
  const VI = {
    // chung
    'Home': 'Trang chủ',
    'Features': 'Tính năng',
    'About': 'Giới thiệu',
    'FAQs': 'Hỏi đáp',
    'Dashboard': 'Tổng quan',
    'Vocabulary Sets': 'Bộ từ vựng',
    'Practice': 'Luyện tập',
    'Progress': 'Tiến độ',
    'Saved': 'Đã lưu',
    'Settings': 'Cài đặt',
    'Theme': 'Giao diện',
    'Light': 'Sáng',
    'Dark': 'Tối',
    'Language': 'Ngôn ngữ',
    'Log out': 'Đăng xuất',
    '{n} words': '{n} từ',
    'days': 'ngày',

    // trang chủ
    'Start Learning': 'Bắt đầu học',
    'Flashcards': 'Thẻ từ',
    'Learn new words easily': 'Học từ mới thật dễ',
    'Daily Practice': 'Luyện tập mỗi ngày',
    'Turn learning into a habit': 'Biến việc học thành thói quen',
    'Track Progress': 'Theo dõi tiến độ',
    "See how far you've grown": 'Xem bạn đã tiến bộ bao xa',

    // đăng nhập
    'Log in – CapyLearn': 'Đăng nhập – CapyLearn',
    'Welcome back!': 'Chào mừng trở lại!',
    'Log in to CapyLearn': 'Đăng nhập CapyLearn',
    'Email': 'Email',
    'Password': 'Mật khẩu',
    'Log In': 'Đăng nhập',
    'Continue as Guest': 'Dùng thử không cần tài khoản',
    'Don’t have an account?': 'Chưa có tài khoản?',
    'Sign up': 'Đăng ký',
    'Please enter a valid email.': 'Vui lòng nhập email hợp lệ.',
    'Password must be at least 6 characters.': 'Mật khẩu cần ít nhất 6 ký tự.',
    'Welcome back, {name}! 🐾': 'Chào mừng trở lại, {name}! 🐾',
    'Hi Guest! Let’s learn together 🐾': 'Chào bạn! Cùng học nào 🐾',

    // dashboard
    'Dashboard – CapyLearn': 'Tổng quan – CapyLearn',
    'Good morning!': 'Chào buổi sáng!',
    'Good afternoon!': 'Chào buổi chiều!',
    'Good evening!': 'Chào buổi tối!',
    'Keep going, you’re doing great!': 'Cố lên, bạn đang làm rất tốt!',
    'Your study streak': 'Chuỗi ngày học',
    'Current streak': 'Chuỗi hiện tại',
    'Longest streak': 'Chuỗi dài nhất',
    'Mon': 'T2', 'Tue': 'T3', 'Wed': 'T4', 'Thu': 'T5', 'Fri': 'T6', 'Sat': 'T7', 'Sun': 'CN',
    '3+ sessions': '3+ buổi',
    '2 sessions': '2 buổi',
    '1 session': '1 buổi',
    'No study': 'Không học',
    'Vocabulary progress': 'Tiến độ từ vựng',
    '{d} {m}: {n} sessions': '{d} {m}: {n} buổi',
    '{d} {m}: 1 session': '{d} {m}: 1 buổi',
    '{d} {m}: no study': '{d} {m}: không học',

    // bộ từ
    'Vocabulary Sets – CapyLearn': 'Bộ từ vựng – CapyLearn',
    'Choose a set and start learning!': 'Chọn một bộ từ và bắt đầu học nào!',
    'Search for a vocabulary set...': 'Tìm bộ từ vựng...',
    'Create Set': 'Tạo bộ từ',
    'Categories': 'Danh mục',
    'All Sets': 'Tất cả',
    'Academic': 'Học thuật',
    'Language Exams': 'Thi ngôn ngữ',
    'Travel': 'Du lịch',
    'Daily Life': 'Đời sống',
    'Others': 'Khác',
    'No sets here yet': 'Chưa có bộ từ nào ở đây',
    'Try another keyword or create a new set!': 'Thử từ khóa khác hoặc tạo bộ từ mới nhé!',
    'Create a new set': 'Tạo bộ từ mới',
    'Edit set': 'Sửa bộ từ',
    'Set name': 'Tên bộ từ',
    'Category': 'Danh mục',
    'Icon': 'Biểu tượng',
    'Cancel': 'Hủy',
    'Create': 'Tạo',
    'Save': 'Lưu',
    'e.g. IELTS Band 7': 'VD: IELTS Band 7',
    '✏️ Edit': '✏️ Sửa',
    '🗑️ Delete': '🗑️ Xóa',
    'Delete "{name}"?': 'Xóa "{name}"?',

    // danh mục
    'Levels': 'Cấp độ',
    'Exams': 'Kỳ thi',
    'Topics': 'Chủ đề',
    'Uncategorized': 'Chưa phân loại',
    'New category': 'Thêm danh mục',
    'Edit category': 'Sửa danh mục',
    'Category name': 'Tên danh mục',
    'e.g. Movies': 'VD: Phim ảnh',
    'Delete': 'Xóa',
    'This category already exists.': 'Danh mục này đã có rồi.',
    'Delete category "{name}"?': 'Xóa danh mục "{name}"?',
    'Delete category "{name}"? Its {n} sets will move to Uncategorized.': 'Xóa danh mục "{name}"? {n} bộ từ trong đó sẽ chuyển sang Chưa phân loại.',
    '{n} lesson': '{n} bài',
    '{n} lessons': '{n} bài',
    '{n} parts': '{n} phần',

    // luyện tập
    'Practice – CapyLearn': 'Luyện tập – CapyLearn',
    'Review at the right time, remember for longer!': 'Ôn đúng lúc, nhớ lâu hơn!',
    'Review (Spaced Repetition)': 'Ôn tập ngắt quãng',
    'Review your words based on spaced repetition to move them to long-term memory.': 'Ôn từ theo phương pháp lặp lại ngắt quãng để ghi nhớ lâu dài.',
    'How does it work? 🐾': 'Hoạt động thế nào? 🐾',
    'sr_how': 'Mỗi từ sẽ quay lại ngay trước lúc bạn sắp quên: sau <b>1</b>, <b>3</b>, <b>7</b>, <b>14</b> và <b>30</b> ngày. Nhớ được → khoảng cách dài hơn. Quên → bắt đầu lại.',
    'Sets due for review today': 'Bộ từ cần ôn hôm nay',
    'All caught up for today! 🎉': 'Hôm nay bạn đã ôn xong hết! 🎉',
    'Start Review ({n} sets)': 'Bắt đầu ôn ({n} bộ)',
    'Start Review ({n} set)': 'Bắt đầu ôn ({n} bộ)',
    'Review · Day {n}': 'Ôn · Ngày {n}',
    'Learn New Set': 'Học bộ từ mới',
    'Choose a vocabulary set to start learning.': 'Chọn một bộ từ để bắt đầu học.',
    'Browse All Sets': 'Xem tất cả bộ từ',
    'Reviewing {n} words… (review mode coming soon 🐾)': 'Đang ôn {n} từ… (chế độ ôn tập sắp ra mắt 🐾)',
    'Learning “{name}” – flashcards coming soon 🐾': 'Học “{name}” – thẻ từ sắp ra mắt 🐾',

    // sticker capybara ở menu trái
    'Hmph! You haven’t studied for {n} days.': 'Hứ! Bạn bỏ học {n} ngày rồi đó.',
    'Hmph! {n} sets are waiting for review.': 'Hứ! Có {n} bộ từ đang chờ ôn kìa.',
    'Hmph! {n} set is waiting for review.': 'Hứ! Có {n} bộ từ đang chờ ôn kìa.',
    'Still {n} words to learn. Keep going!': 'Còn {n} từ chưa học. Cố lên nào!',
    'All done! Time for a nap 💤': 'Học xong hết rồi! Đi ngủ thôi 💤',

    // tiến độ
    'Progress – CapyLearn': 'Tiến độ – CapyLearn',
    'Track your learning and build long-term memory': 'Theo dõi việc học và xây dựng trí nhớ dài hạn',
    'Learning streak': 'Chuỗi ngày học',
    'Words learned': 'Từ đã học',
    'In progress': 'Đang học',
    '{n} sets': '{n} bộ',
    '{n} set': '{n} bộ',
    '{n} days': '{n} ngày',
    '{n} day': '{n} ngày',
    'Weekly Performance': 'Hiệu suất trong tuần',
    'Words reviewed in the last 7 days': 'Số từ đã ôn trong 7 ngày qua',
    'Review Status': 'Tình trạng ôn tập',
    'Your spaced repetition progress': 'Tiến độ ôn tập ngắt quãng của bạn',
    'Due today': 'Đến hạn hôm nay',
    'In 1–3 days': 'Trong 1–3 ngày',
    'In > 3 days': 'Sau hơn 3 ngày',
    'On track': 'Đúng lịch',
    'Learning Trend': 'Xu hướng học tập',
    'Words reviewed per day, last 30 days': 'Số từ ôn mỗi ngày, 30 ngày qua',
    'words': 'từ',
    'Show as table': 'Xem dạng bảng',
    'Hide table': 'Ẩn bảng',
    'Day': 'Ngày',
    'Words': 'Số từ',
  };

  const MONTHS = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    vi: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
  };

  function t(key, vars) {
    let s = lang === 'vi' && VI[key] != null ? VI[key] : key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }

  // Dịch chữ tĩnh trong trang
  function translatePage(root) {
    if (lang !== 'vi') return;
    if (VI[document.title]) document.title = VI[document.title];

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = VI[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentNode && n.parentNode.nodeName;
        if (p === 'SCRIPT' || p === 'STYLE') return NodeFilter.FILTER_REJECT;
        if (n.parentElement && n.parentElement.closest('[data-no-i18n]')) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const raw = n.nodeValue;
      const key = raw.replace(/\s+/g, ' ').trim();
      if (VI[key] != null) {
        const lead = /^\s/.test(raw) ? ' ' : '';
        const tail = /\s$/.test(raw) ? ' ' : '';
        n.nodeValue = lead + VI[key] + tail;
      }
    });

    root.querySelectorAll('[placeholder]').forEach((el) => {
      const v = VI[el.getAttribute('placeholder')];
      if (v) el.setAttribute('placeholder', v);
    });
  }

  function setTheme(v) {
    store.set('capylearn_theme', v);
    document.documentElement.dataset.theme = v;
  }

  function setLang(v) {
    if (v === lang) return;
    store.set('capylearn_lang', v);
    location.reload(); // tải lại để mọi chữ đổi ngôn ngữ
  }

  window.CapyPrefs = {
    theme: () => document.documentElement.dataset.theme,
    lang,
    setTheme,
    setLang,
    months: MONTHS[lang] || MONTHS.en,
    translatePage,
  };
  window.t = t;

  document.addEventListener('DOMContentLoaded', () => translatePage(document.body));
})();
