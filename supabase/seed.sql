-- ==========================================================
-- CapyLearn – dữ liệu ban đầu cho thư viện bộ từ
-- Chạy sau schema.sql. Chạy lại nhiều lần cũng được (cập nhật theo id).
-- Thêm từ vựng cho một bộ: sửa cột vocab trong Table Editor, dạng
--   [{"w":"word","p":"/phiên âm/","m":"nghĩa"}, …]
-- ==========================================================
insert into public.library_sets (id, name, category, icon, words, unit, parts, vocab, sort) values
  ('topics-sample', 'Sample', 'topics', 'assets/set-hsk4.png', 20, null, 1, '[{"w":"hello","p":"/həˈləʊ/","m":"xin chào"},{"w":"goodbye","p":"/ˌɡʊdˈbaɪ/","m":"tạm biệt"},{"w":"please","p":"/pliːz/","m":"làm ơn; vui lòng"},{"w":"thanks","p":"/θæŋks/","m":"cảm ơn"},{"w":"friend","p":"/frend/","m":"người bạn"},{"w":"family","p":"/ˈfæməli/","m":"gia đình"},{"w":"home","p":"/həʊm/","m":"nhà; tổ ấm"},{"w":"school","p":"/skuːl/","m":"trường học"},{"w":"book","p":"/bʊk/","m":"quyển sách"},{"w":"water","p":"/ˈwɔːtə/","m":"nước"},{"w":"food","p":"/fuːd/","m":"thức ăn"},{"w":"apple","p":"/ˈæpəl/","m":"quả táo"},{"w":"morning","p":"/ˈmɔːnɪŋ/","m":"buổi sáng"},{"w":"night","p":"/naɪt/","m":"ban đêm"},{"w":"happy","p":"/ˈhæpi/","m":"vui vẻ; hạnh phúc"},{"w":"small","p":"/smɔːl/","m":"nhỏ; bé"},{"w":"learn","p":"/lɜːn/","m":"học; học hỏi"},{"w":"read","p":"/riːd/","m":"đọc"},{"w":"write","p":"/raɪt/","m":"viết"},{"w":"listen","p":"/ˈlɪsən/","m":"lắng nghe"}]'::jsonb, 0),
  ('levels-a1-beginner', 'A1 · Beginner', 'levels', 'assets/set-hsk4.png', 500, 'lesson', 25, null, 1),
  ('levels-a2-elementary', 'A2 · Elementary', 'levels', 'assets/set-hsk5.png', 600, 'lesson', 30, null, 2),
  ('levels-b1-intermediate', 'B1 · Intermediate', 'levels', 'assets/set-academic.png', 800, 'lesson', 40, null, 3),
  ('levels-b2-upper-intermediate', 'B2 · Upper-Intermediate', 'levels', 'assets/set-finance.png', 900, 'lesson', 45, null, 4),
  ('levels-c1-advanced', 'C1 · Advanced', 'levels', 'assets/set-chemistry.png', 1000, 'lesson', 50, null, 5),
  ('exams-ielts-academic-words-awl', 'IELTS · Academic Words (AWL)', 'exams', 'assets/set-chemistry.png', 570, 'part', 10, null, 6),
  ('exams-ielts-writing-task-1-describing-charts', 'IELTS · Writing Task 1: Describing Charts', 'exams', 'assets/set-finance.png', 60, null, 1, null, 7),
  ('exams-ielts-writing-task-2-environment', 'IELTS · Writing Task 2: Environment', 'exams', 'assets/set-academic.png', 50, null, 1, null, 8),
  ('exams-ielts-writing-task-2-education', 'IELTS · Writing Task 2: Education', 'exams', 'assets/set-academic.png', 50, null, 1, null, 9),
  ('exams-ielts-writing-task-2-technology', 'IELTS · Writing Task 2: Technology', 'exams', 'assets/set-academic.png', 50, null, 1, null, 10),
  ('exams-ielts-writing-task-2-health', 'IELTS · Writing Task 2: Health', 'exams', 'assets/set-academic.png', 50, null, 1, null, 11),
  ('exams-ielts-writing-task-2-society', 'IELTS · Writing Task 2: Society', 'exams', 'assets/set-academic.png', 50, null, 1, null, 12),
  ('exams-ielts-writing-task-2-work', 'IELTS · Writing Task 2: Work', 'exams', 'assets/set-academic.png', 50, null, 1, null, 13),
  ('exams-ielts-speaking-idioms-phrases', 'IELTS · Speaking: Idioms & Phrases', 'exams', 'assets/set-hsk5.png', 120, 'part', 2, null, 14),
  ('exams-toeic-office-meetings', 'TOEIC · Office & Meetings', 'exams', 'assets/set-finance.png', 60, null, 1, null, 15),
  ('exams-toeic-business-contracts', 'TOEIC · Business & Contracts', 'exams', 'assets/set-finance.png', 60, null, 1, null, 16),
  ('exams-toeic-finance-banking', 'TOEIC · Finance & Banking', 'exams', 'assets/set-finance.png', 60, null, 1, null, 17),
  ('exams-toeic-travel-transport', 'TOEIC · Travel & Transport', 'exams', 'assets/set-daily.png', 60, null, 1, null, 18),
  ('exams-toeic-shopping-services', 'TOEIC · Shopping & Services', 'exams', 'assets/set-hsk5.png', 50, null, 1, null, 19),
  ('exams-toeic-hr-recruitment', 'TOEIC · HR & Recruitment', 'exams', 'assets/set-hsk4.png', 50, null, 1, null, 20),
  ('topics-daily-life', 'Daily Life', 'topics', 'assets/set-hsk4.png', 60, null, 1, null, 21),
  ('topics-family-people', 'Family & People', 'topics', 'assets/set-hsk5.png', 50, null, 1, null, 22),
  ('topics-food-drinks', 'Food & Drinks', 'topics', 'assets/set-hsk5.png', 70, null, 1, null, 23),
  ('topics-travel', 'Travel', 'topics', 'assets/set-daily.png', 60, null, 1, null, 24),
  ('topics-shopping', 'Shopping', 'topics', 'assets/set-finance.png', 50, null, 1, null, 25),
  ('topics-health', 'Health', 'topics', 'assets/set-hsk4.png', 60, null, 1, null, 26),
  ('topics-work-jobs', 'Work & Jobs', 'topics', 'assets/set-finance.png', 60, null, 1, null, 27),
  ('topics-emotions', 'Emotions', 'topics', 'assets/set-hsk5.png', 40, null, 1, null, 28),
  ('topics-nature-weather', 'Nature & Weather', 'topics', 'assets/set-academic.png', 50, null, 1, null, 29),
  ('topics-technology', 'Technology', 'topics', 'assets/set-chemistry.png', 60, null, 1, null, 30),
  ('topics-entertainment', 'Entertainment', 'topics', 'assets/set-hsk5.png', 50, null, 1, null, 31),
  ('topics-education', 'Education', 'topics', 'assets/set-chemistry.png', 60, null, 1, null, 32)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, icon = excluded.icon, words = excluded.words,
  unit = excluded.unit, parts = excluded.parts, vocab = coalesce(excluded.vocab, public.library_sets.vocab), sort = excluded.sort;
