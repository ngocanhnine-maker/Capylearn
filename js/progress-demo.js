/* Temporary, display-only fixtures. Set enabled to false to restore real charts.
   Never writes to localStorage or Supabase. Dates follow the last seven days. */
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
    return {
      log,
      sets: names.map((name, i) => ({ id: `demo-week-20261215-${i + 1}`, name, words: 20, progress: profile.progress[i] })),
      // One set due now, one in two days, one in five days (demo only).
      reviewDays: [0, 2, 5],
      wordsOn: (d) => (log[dateKey(d)] || {}).w || 0,
    };
  },
};
