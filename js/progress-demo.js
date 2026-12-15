/* Temporary, display-only fixtures. Set enabled to false to restore real progress.
   Never writes to localStorage or Supabase. Dates follow the last seven days. */
const CAPY_DEMO_VOCAB = [
  'hello:xin chào|goodbye:tạm biệt|please:làm ơn|thanks:cảm ơn|friend:người bạn|family:gia đình|home:nhà|school:trường học|book:quyển sách|water:nước|food:thức ăn|apple:quả táo|morning:buổi sáng|night:ban đêm|happy:vui vẻ|small:nhỏ|learn:học|read:đọc|write:viết|listen:nghe',
  'breakfast:bữa sáng|lunch:bữa trưa|dinner:bữa tối|rice:cơm|bread:bánh mì|noodle:mì|soup:súp|chicken:thịt gà|fish:cá|egg:trứng|milk:sữa|coffee:cà phê|tea:trà|juice:nước ép|sugar:đường|salt:muối|sweet:ngọt|sour:chua|hungry:đói|thirsty:khát',
  'street:đường phố|station:nhà ga|bus:xe buýt|train:tàu hỏa|ticket:vé|map:bản đồ|hotel:khách sạn|market:chợ|shop:cửa hàng|park:công viên|hospital:bệnh viện|bank:ngân hàng|bridge:cây cầu|airport:sân bay|left:bên trái|right:bên phải|near:gần|far:xa|walk:đi bộ|turn:rẽ',
].map((set) => set.split('|').map((item) => {
  const [w, m] = item.split(':');
  return { w, m };
}));
window.CapyProgressDemo = {
  enabled: true,
  get(user, today = new Date()) {
    if (!this.enabled || !user || user.guest) return null;
    const email = String(user.email || '').trim().toLowerCase();
    const profiles = {
      'ngocanh.nine@gmail.com': { words: [18, 26, 12, 32, 40, 22, 30], progress: [85, 65, 45] },
      'linhnguyenbao037@gmail.com': { words: [40, 28, 10, 24, 36, 18, 32], progress: [75, 60, 40] },
    };
    const profile = profiles[email];
    if (!profile) return null;
    const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const log = {};
    profile.words.forEach((w, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
      log[dateKey(d)] = { s: w >= 24 ? 2 : 1, w };
    });
    const names = ['Everyday English', 'Food & Coffee', 'Around Town'];
    const icons = ['assets/set-hsk4.png', 'assets/set-hsk5.png', 'assets/set-daily.png'];
    const reviewDays = [0, 2, 5];
    const ngocanh = email === 'ngocanh.nine@gmail.com';
    const reviewWords = ngocanh ? [6, 8, 5] : [8, 7, 6];
    const learnedCounts = ngocanh ? [[14, 6], [10, 6], [6, 6]] : [[12, 6], [8, 8], [5, 6]];
    const sets = names.map((name, i) => ({
      id: `demo-week-20261215-${i + 1}`, name, category: 'topics', icon: icons[i],
      words: 20, unit: null, parts: 1, vocab: CAPY_DEMO_VOCAB[i], progress: profile.progress[i],
    }));
    const scores = ngocanh ? [7, 8, 7, 9] : [6, 8, 7, 9];
    const tests = scores.map((score, i) => {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - [5, 3, 2, 0][i], 19 + (i % 2), 20 + i * 7);
      const set = sets[i < 2 ? 0 : 1];
      return {
        id: `demo-result-${i + 1}`, name: `${set.name} · Practice`,
        sets: [set.id], types: i < 2 ? ['choice'] : ['choice', 'fill'],
        count: 10, results: [{ score, total: 10, seconds: [246, 219, 284, 193][i], at: day.getTime() }],
      };
    });
    return {
      log,
      sets,
      tests,
      status: Object.fromEntries(sets.map((set, i) => [set.id, Object.fromEntries(set.vocab
        .slice(0, learnedCounts[i][0] + learnedCounts[i][1])
        .map((word, index) => [word.w.toLowerCase(), index < learnedCounts[i][0] ? 'mastered' : 'learning']))])),
      // One set due now, one in two days, one in five days (demo only).
      reviewSchedule: sets.map((set, i) => ({ ...set, inDays: reviewDays[i], due: reviewWords[i], day: [1, 3, 7][i] })),
      wordsOn: (d) => (log[dateKey(d)] || {}).w || 0,
    };
  },
};
