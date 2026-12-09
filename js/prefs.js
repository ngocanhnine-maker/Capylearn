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

  // cỡ hiển thị: thu / phóng cả web (đọc trong css/style.css qua biến --ui-zoom)
  const SIZES = { s: 0.8, m: 0.9, l: 1 };
  const size = SIZES[store.get('capylearn_size', 'm')] ? store.get('capylearn_size', 'm') : 'm';
  document.documentElement.style.setProperty('--ui-zoom', SIZES[size]);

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
    'Back': 'Quay lại',
    'Account': 'Tài khoản',
    'Expand sidebar': 'Mở rộng thanh bên',
    'Collapse sidebar': 'Thu gọn thanh bên',
    'Collapse': 'Thu gọn',
    'Expand': 'Mở rộng',
    'Theme': 'Giao diện',
    'Light': 'Sáng',
    'Dark': 'Tối',
    'Language': 'Ngôn ngữ',
    'Display size': 'Cỡ hiển thị',
    'Small': 'Nhỏ',
    'Medium': 'Vừa',
    'Large': 'Lớn',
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
    'Sign up – CapyLearn': 'Đăng ký – CapyLearn',
    'Nice to meet you!': 'Rất vui được gặp bạn!',
    'Create your account': 'Tạo tài khoản',
    'Your name': 'Tên của bạn',
    'Confirm password': 'Nhập lại mật khẩu',
    'Passwords don’t match.': 'Hai mật khẩu chưa khớp.',
    'Welcome to CapyLearn, {name}! 🎉': 'Chào mừng {name} đến với CapyLearn! 🎉',
    'Check your inbox!': 'Kiểm tra hộp thư nhé!',
    'We sent a confirmation link to': 'Mình đã gửi link xác nhận tới',
    'Open it, then come back to log in 🐾': 'Mở link đó rồi quay lại đăng nhập nhé 🐾',
    'Go to Log In': 'Đến trang đăng nhập',
    'Didn’t get it?': 'Chưa nhận được?',
    'Send again': 'Gửi lại',
    'Sent! Check your inbox 📬': 'Đã gửi! Xem hộp thư nhé 📬',
    'Hide password': 'Ẩn mật khẩu',
    'Reset password – CapyLearn': 'Đặt lại mật khẩu – CapyLearn',
    'Don’t worry!': 'Đừng lo nhé!',
    'Forgot your password?': 'Quên mật khẩu?',
    'Forgot password?': 'Quên mật khẩu?',
    'Enter your email and we’ll send you a link to reset it.': 'Nhập email, mình sẽ gửi link để bạn đặt lại mật khẩu.',
    'Send link': 'Gửi link',
    'Remember it?': 'Nhớ ra rồi?',
    'We sent a reset link to': 'Mình đã gửi link đặt lại mật khẩu tới',
    'Open it to set a new password 🐾': 'Mở link đó để đặt mật khẩu mới nhé 🐾',
    'Set a new password': 'Đặt mật khẩu mới',
    'Pick something you’ll remember this time 🐾': 'Lần này chọn mật khẩu dễ nhớ hơn nhé 🐾',
    'New password': 'Mật khẩu mới',
    'Save password': 'Lưu mật khẩu',
    'This link has expired': 'Link này đã hết hạn',
    'Reset links only work once and for a short time.': 'Link đặt lại chỉ dùng được một lần và trong thời gian ngắn.',
    'Let’s send you a fresh one.': 'Để mình gửi link mới cho bạn nhé.',
    'Send a new link': 'Gửi link mới',
    'Password updated! Welcome back 🐾': 'Đã đổi mật khẩu! Chào mừng trở lại 🐾',
    'Password reset needs the online version.': 'Cần bản online để đặt lại mật khẩu.',
    'Your new password must be different from the old one.': 'Mật khẩu mới phải khác mật khẩu cũ.',
    'This link has expired. Please request a new one.': 'Link đã hết hạn, hãy yêu cầu link mới nhé.',
    'Show password': 'Hiện mật khẩu',
    'Sign Up': 'Đăng ký',
    'Already have an account?': 'Đã có tài khoản?',
    'Wrong email or password.': 'Sai email hoặc mật khẩu.',
    'Please confirm your email first (check your inbox).': 'Bạn cần xác nhận email trước (xem hộp thư nhé).',
    'This email is already registered. Try logging in.': 'Email này đã có tài khoản. Hãy đăng nhập.',
    'Password is too weak. Try a longer one.': 'Mật khẩu yếu quá, thử mật khẩu dài hơn nhé.',
    'Too many tries. Please wait a moment.': 'Thử nhiều lần quá, đợi một lát nhé.',
    'Please wait {n} seconds before trying again.': 'Đợi {n} giây rồi thử lại nhé.',
    'We’ve sent too many emails for now. Please try again in about an hour.': 'Đã gửi quá nhiều email, khoảng 1 tiếng nữa thử lại nhé.',
    'Can’t reach the server. Check your connection.': 'Không kết nối được máy chủ. Kiểm tra mạng nhé.',
    'Something went wrong. Please try again.': 'Có lỗi xảy ra, thử lại nhé.',
    'Check your email to confirm your account 📬': 'Mở email để xác nhận tài khoản nhé 📬',
    'Email can’t be changed here.': 'Không đổi email ở đây được.',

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
    'Let’s start your first lesson!': 'Cùng học bài đầu tiên nào!',
    'All done! Time for a nap 💤': 'Học xong hết rồi! Đi ngủ thôi 💤',

    // đã lưu
    'Saved – CapyLearn': 'Đã lưu – CapyLearn',
    'Sets and cards you saved to learn again later.': 'Các bộ từ và thẻ bạn đã lưu để học lại sau.',
    'Search your saved items...': 'Tìm trong mục đã lưu...',
    'All': 'Tất cả',
    'Sets': 'Bộ từ',
    'Cards': 'Thẻ từ',
    'Favorites': 'Yêu thích',
    'Sort': 'Sắp xếp',
    'Newest saved': 'Mới lưu nhất',
    'Oldest saved': 'Lưu lâu nhất',
    'A → Z': 'A → Z',
    'Most words': 'Nhiều từ nhất',
    'Nothing saved yet': 'Chưa lưu gì cả',
    'Tap the bookmark on any vocabulary set to keep it here.': 'Bấm biểu tượng bookmark trên bộ từ để lưu vào đây.',
    'Browse vocabulary sets': 'Xem các bộ từ',
    'No saved cards yet': 'Chưa có thẻ từ nào',
    'Cards you save while studying flashcards will show up here.': 'Thẻ bạn lưu khi học flashcard sẽ hiện ở đây.',
    'No favorites yet': 'Chưa có mục yêu thích',
    'Tap the heart on a saved item to add it to Favorites.': 'Bấm trái tim trên mục đã lưu để thêm vào Yêu thích.',
    'No matches': 'Không tìm thấy',
    'Try another keyword.': 'Thử từ khóa khác nhé.',
    'Remove from saved': 'Bỏ lưu',
    'Favorite': 'Yêu thích',
    'Removed from Saved': 'Đã bỏ lưu',
    'Added to Favorites 💛': 'Đã thêm vào Yêu thích 💛',
    'Removed from Favorites': 'Đã bỏ khỏi Yêu thích',

    'No saved sets yet': 'Chưa lưu bộ từ nào',
    'Save a vocabulary set to track its progress here.': 'Lưu một bộ từ để theo dõi tiến độ ở đây nhé.',
    'See all {n} saved sets': 'Xem cả {n} bộ đã lưu',

    'My set': 'Bộ của tôi',
    'Set created 🎉': 'Đã tạo bộ từ 🎉',
    'Save a set from the library, or create your own.': 'Lưu bộ từ trong thư viện hoặc tự tạo bộ của riêng bạn.',

    // tạo bài kiểm tra
    'Create a Test': 'Tạo bài kiểm tra',
    'Pick saved sets to quiz yourself on.': 'Chọn các bộ từ đã lưu để tự kiểm tra.',
    'Questions': 'Số câu',
    'Question type': 'Dạng câu hỏi',
    'Multiple choice': 'Trắc nghiệm',
    'Typing': 'Gõ đáp án',
    'Mixed': 'Kết hợp',
    'Create Test': 'Tạo bài kiểm tra',
    'Create Test ({n} questions)': 'Tạo bài kiểm tra ({n} câu)',
    'These sets have no words yet': 'Các bộ này chưa có từ nào',
    'Save some vocabulary sets first, then build a test from them.': 'Hãy lưu vài bộ từ trước, rồi tạo bài kiểm tra từ chúng nhé.',
    'Test created: {n} questions – test mode coming soon 🐾': 'Đã tạo bài kiểm tra {n} câu – chế độ làm bài sắp ra mắt 🐾',

    // tạo bộ từ
    'Create a new set – CapyLearn': 'Tạo bộ từ mới – CapyLearn',
    'Add words to start learning with CapyLearn.': 'Thêm từ vựng để bắt đầu học với CapyLearn.',
    'Manual entry': 'Nhập thủ công',
    'Upload file (CSV/Excel)': 'Tải file (CSV/Excel)',
    'Paste a list': 'Dán danh sách',
    'Set name': 'Tên bộ từ',
    'Topic': 'Chủ đề',
    'Choose a topic': 'Chọn chủ đề',
    'e.g. Finance Vocabulary': 'Ví dụ: Finance Vocabulary',
    'Word': 'Từ vựng',
    'Meaning': 'Nghĩa',
    'Enter a word...': 'Nhập từ vựng...',
    'Enter the meaning...': 'Nhập nghĩa...',
    'Drag to reorder': 'Kéo để đổi thứ tự',
    'Add word': 'Thêm từ',
    '{n} word': '{n} từ',
    'Drop a CSV or Excel file here, or click to choose': 'Thả file CSV hoặc Excel vào đây, hoặc bấm để chọn',
    'Column A: word · Column B: meaning': 'Cột A: từ vựng · Cột B: nghĩa',
    'One word per line. Separate the word and its meaning with a dash, tab, colon or comma.': 'Mỗi dòng một từ. Ngăn cách từ và nghĩa bằng dấu gạch ngang, tab, dấu hai chấm hoặc dấu phẩy.',
    'Add to list': 'Thêm vào danh sách',
    '{n} word found': 'Tìm thấy {n} từ',
    '{n} words found': 'Tìm thấy {n} từ',
    'Added {n} words to the list': 'Đã thêm {n} từ vào danh sách',
    'Reading {name}…': 'Đang đọc {name}…',
    'Imported {n} words from {name}': 'Đã nhập {n} từ từ {name}',
    'Couldn’t read this file. Use 2 columns: word and meaning.': 'Không đọc được file này. Hãy dùng 2 cột: từ vựng và nghĩa.',
    'Create set': 'Tạo bộ từ',
    'Save changes': 'Lưu thay đổi',
    'Please give your set a name.': 'Hãy đặt tên cho bộ từ nhé.',
    'Add at least one word.': 'Thêm ít nhất một từ nhé.',
    'Some words are missing a meaning.': 'Có từ chưa nhập nghĩa.',
    'Changes saved ✨': 'Đã lưu thay đổi ✨',

    // nhóm trong Đã lưu
    'Learning': 'Đang học',
    'Completed': 'Đã học',
    'Your sets': 'Bộ từ của bạn',
    'Saved sets': 'Bộ từ đã lưu',
    'No sets in progress': 'Chưa có bộ nào đang học',
    'Start learning one of your sets and it will show up here.': 'Bắt đầu học một bộ từ của bạn, nó sẽ hiện ở đây.',
    'No completed sets yet': 'Chưa học xong bộ nào',
    'Finish a set to see it here. You’ve got this!': 'Học xong một bộ để thấy nó ở đây nhé. Cố lên!',
    'You haven’t created a set yet': 'Bạn chưa tạo bộ từ nào',
    'Create your own set with the words you want to learn.': 'Tự tạo bộ từ với những từ bạn muốn học.',
    'No saved sets yet': 'Chưa lưu bộ từ nào',

    // tạo bài kiểm tra (v2)
    'Choose question types': 'Chọn dạng bài',
    'Fill in the word': 'Điền từ',
    'Flashcard': 'Flashcard',
    'Choose sets': 'Chọn bộ từ',
    'Choose one or more sets...': 'Chọn một hoặc nhiều bộ từ...',
    '{n} sets selected': 'Đã chọn {n} bộ',
    'Number of questions': 'Số câu hỏi',
    'Time limit': 'Thời gian',
    '{n} questions': '{n} câu',
    '{n} minutes': '{n} phút',
    'No time limit': 'Không giới hạn',
    'More options': 'Tùy chọn khác',
    'Shuffle questions': 'Trộn thứ tự câu hỏi',
    'Show answers after finishing': 'Hiển thị đáp án sau khi làm',
    'Pick at least one question type.': 'Chọn ít nhất một dạng bài nhé.',
    'Choose at least one vocabulary set.': 'Chọn ít nhất một bộ từ nhé.',

    // chi tiết bộ từ
    'new words': 'từ mới',
    'learning': 'đang học',
    'mastered': 'đã thuộc',
    'Start learning': 'Bắt đầu học',
    'Review': 'Ôn lại',
    'Edit': 'Chỉnh sửa',
    'Save set': 'Lưu bộ từ',
    'Search words in this set...': 'Tìm từ vựng trong bộ này...',
    'New': 'Mới',
    'Mastered': 'Đã thuộc',
    'Pronunciation': 'Phiên âm',
    'Status': 'Trạng thái',
    'Listen': 'Nghe phát âm',
    'Click to change status': 'Bấm để đổi trạng thái',
    'Save word': 'Lưu từ',
    'Set not found': 'Không tìm thấy bộ từ',
    'This set may have been deleted.': 'Có thể bộ từ này đã bị xóa.',
    'Review every day to remember longer.': 'Ôn tập mỗi ngày để nhớ lâu hơn.',
    'Word list coming soon': 'Danh sách từ đang được chuẩn bị',
    'The words for this set are being prepared. Meanwhile, you can create your own set.': 'Các từ của bộ này đang được chuẩn bị. Trong lúc chờ, bạn có thể tự tạo bộ từ của mình.',
    'No words here yet': 'Chưa có từ nào ở đây',
    'Try another filter.': 'Thử bộ lọc khác nhé.',
    'Saved to your list 🔖': 'Đã lưu vào danh sách 🔖',
    'Your browser can’t read words aloud.': 'Trình duyệt của bạn không đọc được từ.',
    'Flashcard mode coming soon 🐾': 'Chế độ học flashcard sắp ra mắt 🐾',
    'Review mode coming soon 🐾': 'Chế độ ôn tập sắp ra mắt 🐾',

    // tài khoản
    'Account – CapyLearn': 'Tài khoản – CapyLearn',
    'Vocabulary sets': 'Bộ từ vựng',
    'Practice sessions': 'Bài luyện tập',
    'Mastery': 'Độ thành thạo',
    'Start date': 'Ngày bắt đầu',
    'Edit profile': 'Chỉnh sửa thông tin',
    'Notifications': 'Thông báo',
    'Log in': 'Đăng nhập',
    'Change avatar': 'Đổi ảnh đại diện',
    'Choose an avatar': 'Chọn ảnh đại diện',
    'Display name': 'Tên hiển thị',
    'Close': 'Đóng',
    'Log in to keep your progress safe.': 'Đăng nhập để giữ tiến độ học của bạn.',
    'Please enter a name.': 'Nhập tên của bạn nhé.',
    'Avatar updated 🐾': 'Đã đổi ảnh đại diện 🐾',
    'Profile saved ✨': 'Đã lưu thông tin ✨',
    'Notifications coming soon 🔔': 'Thông báo sắp ra mắt 🔔',

    // flashcard
    'Front side': 'Mặt trước',
    'Back side': 'Mặt sau',
    'Click to flip': 'Bấm để lật thẻ',
    'Flip card': 'Lật thẻ',
    'Previous card': 'Thẻ trước',
    'Next card': 'Thẻ sau',
    'Need review': 'Cần ôn lại',
    'Got it': 'Đã nhớ',
    'Space: flip · ← →: move · 1: need review · 2: got it': 'Space: lật thẻ · ← →: chuyển thẻ · 1: cần ôn lại · 2: đã nhớ',
    'Great job, you’re done!': 'Giỏi lắm, cậu học xong rồi!',
    'A little progress every day': 'Thêm một chút tiến bộ mỗi ngày',
    'Finished': 'Hoàn thành',
    'Review {n} word you missed': 'Ôn lại {n} từ chưa nhớ',
    'Review {n} words you missed': 'Ôn lại {n} từ chưa nhớ',
    'Study again': 'Học lại',
    'Back to the vocabulary set': 'Quay về bộ từ vựng',
    'Word saved 🔖': 'Đã lưu từ 🔖',
    'Learn some words first, then come back to review 🐾': 'Học vài từ trước rồi quay lại ôn nhé 🐾',

    // bài kiểm tra
    'Finish': 'Kết thúc',
    'Full screen': 'Toàn màn hình',
    'Exit full screen': 'Thoát toàn màn hình',
    'Full screen is not available here.': 'Không bật được toàn màn hình ở đây.',
    'Rename test': 'Đổi tên bài',
    'Test name': 'Tên bài kiểm tra',
    'Previous': 'Câu trước',
    'Next': 'Câu tiếp',
    'Submit': 'Nộp bài',
    'Question list': 'Danh sách câu hỏi',
    'Answered': 'Đã trả lời',
    'Current': 'Đang làm',
    'Not answered': 'Chưa trả lời',
    'Question {i} / {n}': 'Câu {i} / {n}',
    'Question {i}': 'Câu {i}',
    '{a} / {n} answered': 'Đã trả lời {a} / {n} câu',
    'What does “{w}” mean?': '“{w}” có nghĩa là gì?',
    'Type the word that means “{m}”': 'Điền từ có nghĩa là “{m}”',
    'Type your answer...': 'Nhập câu trả lời...',
    'Press Enter to go to the next question.': 'Nhấn Enter để sang câu tiếp.',
    'Time’s up! ⏰': 'Hết giờ rồi! ⏰',
    'Submit your test?': 'Nộp bài nhé?',
    '{n} question is not answered yet.': 'Còn {n} câu chưa trả lời.',
    '{n} questions are not answered yet.': 'Còn {n} câu chưa trả lời.',
    'You answered every question. Nice!': 'Bạn đã trả lời hết các câu. Giỏi lắm!',
    'Keep going': 'Làm tiếp',
    'Leave this test?': 'Thoát bài kiểm tra?',
    'Your answers in this attempt won’t be saved.': 'Câu trả lời trong lần làm này sẽ không được lưu.',
    'Leave': 'Thoát',
    'Amazing work!': 'Tuyệt vời quá!',
    'Nice effort!': 'Làm tốt lắm!',
    'Keep practicing, you’ve got this!': 'Luyện thêm chút nữa nhé, cậu làm được mà!',
    'You got {ok} out of {n} right.': 'Bạn đúng {ok} trên {n} câu.',
    'Correct': 'Đúng',
    'Wrong': 'Sai',
    'Time': 'Thời gian',
    'Try again': 'Làm lại',
    'Back to Practice': 'Về trang Luyện tập',
    'Answers': 'Đáp án',
    'Your answer': 'Bạn chọn',
    'Correct answer': 'Đáp án đúng',
    '(no answer)': '(bỏ trống)',
    'No words yet': 'Chưa có từ',
    'This set has no word list yet.': 'Bộ này chưa có danh sách từ.',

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
    // ảnh đại diện
    'Pick a Capy or upload your own photo': 'Chọn một bạn Capy hoặc tải ảnh của cậu lên',
    'Upload photo': 'Tải ảnh lên',
    'Your photo': 'Ảnh của bạn',
    'Adjust your photo': 'Căn chỉnh ảnh',
    'Drag to move · use the slider to zoom': 'Kéo để di chuyển · kéo thanh trượt để phóng to',
    'Zoom': 'Thu phóng',
    'Use this photo': 'Dùng ảnh này',
    'Please choose an image file.': 'Hãy chọn một file ảnh nhé.',
    'This image is too large (max 15 MB).': 'Ảnh lớn quá (tối đa 15 MB).',
    'This image can’t be opened. Try a JPG or PNG.': 'Không mở được ảnh này, thử ảnh JPG hoặc PNG nhé.',
    'Photo preview. Use arrow keys to move, plus and minus to zoom.': 'Xem trước ảnh. Dùng phím mũi tên để di chuyển, phím + và − để phóng to, thu nhỏ.',
    // thông báo
    'Unread': 'Chưa đọc',
    'Unread ({n})': 'Chưa đọc ({n})',
    'Mark all as read': 'Đánh dấu tất cả đã đọc',
    'Today': 'Hôm nay',
    'Earlier': 'Trước đó',
    'Just now': 'Vừa xong',
    '{n} minute ago': '{n} phút trước',
    '{n} minutes ago': '{n} phút trước',
    '{n} hour ago': '{n} giờ trước',
    '{n} hours ago': '{n} giờ trước',
    '{n} day ago': '{n} ngày trước',
    '{n} days ago': '{n} ngày trước',
    'You’re all caught up! 🐾': 'Cậu đã đọc hết rồi! 🐾',
    'No notifications yet': 'Chưa có thông báo nào',
    'Time to review!': 'Đến giờ ôn từ rồi!',
    '{n} word is waiting for you to review!': 'Có {n} từ đang chờ cậu ôn lại!',
    '{n} words are waiting for you to review!': 'Có {n} từ đang chờ cậu ôn lại!',
    'Capy misses you!': 'Capy nhớ cậu rồi!',
    'You haven’t studied with Capy today!': 'Hôm nay cậu chưa học cùng Capy đó!',
    'Keep your streak!': 'Giữ chuỗi ngày học nhé!',
    'Don’t forget to keep your {n}-day streak!': 'Đừng quên giữ chuỗi {n} ngày học nhé!',
    '{n} days with Capy!': '{n} ngày cùng Capy!',
    'You’ve studied {n} days in a row!': 'Cậu đã học liên tục {n} ngày rồi đó.',
    'New milestone!': 'Cột mốc mới!',
    'You’ve learned {n} words!': 'Cậu đã học được {n} từ vựng rồi!',
    'Set completed!': 'Hoàn thành bộ từ!',
    'You’ve finished the set {name}.': 'Cậu đã học hết bộ từ {name}.',
    'Your weekly summary': 'Tổng kết tuần của cậu',
    'This week you learned {n} new words!': 'Tuần này cậu đã học thêm {n} từ mới!',
    'Last week you learned {n} new words!': 'Tuần trước cậu đã học thêm {n} từ mới!',
    'New shared set': 'Bộ từ được chia sẻ',
    '“{name}” was just shared with you.': 'Bộ từ “{name}” vừa được chia sẻ với cậu.',
    'A vocabulary set was just shared with you.': 'Một bộ từ vựng vừa được chia sẻ với cậu.',
    'What’s new': 'Cập nhật ứng dụng',
    'CapyLearn just got new features!': 'CapyLearn vừa có tính năng mới!',
    'Accounts, password reset and test history are here!': 'Giờ đã có tài khoản, đặt lại mật khẩu và lịch sử kiểm tra.',
    'Test History': 'Lịch sử kiểm tra',
    'Your results from the Practice tests': 'Kết quả các bài kiểm tra ở phần Luyện tập',
    'Tests taken': 'Bài đã làm',
    'Average score': 'Điểm trung bình',
    'Best score': 'Điểm cao nhất',
    'No tests yet': 'Chưa có bài kiểm tra nào',
    'Create a test in Practice and your results will show up here.': 'Tạo bài kiểm tra ở phần Luyện tập, kết quả sẽ hiện ở đây.',
    'Create a test': 'Tạo bài kiểm tra',
    '{a}/{b} correct': '{a}/{b} câu đúng',
    'Retake': 'Làm lại',
    'Show less': 'Thu gọn',
    'Show all ({n})': 'Xem tất cả ({n})',
    '{n}s': '{n} giây',
    'Test': 'Bài kiểm tra',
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

  function setSize(v) {
    if (!SIZES[v]) return;
    store.set('capylearn_size', v);
    document.documentElement.style.setProperty('--ui-zoom', SIZES[v]);
    window.dispatchEvent(new Event('resize')); // biểu đồ vẽ lại theo cỡ mới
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
    size: () => {
      const z = parseFloat(document.documentElement.style.getPropertyValue('--ui-zoom'));
      return Object.keys(SIZES).find((k) => SIZES[k] === z) || 'm';
    },
    setSize,
    months: MONTHS[lang] || MONTHS.en,
    translatePage,
  };
  window.t = t;

  document.addEventListener('DOMContentLoaded', () => translatePage(document.body));
})();
