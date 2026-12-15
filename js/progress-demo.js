/* Temporary, display-only fixtures. Set enabled to false to restore real progress.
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
    const icons = ['assets/set-hsk4.png', 'assets/set-hsk5.png', 'assets/set-daily.png'];
    const reviewDays = [0, 2, 5];
    const reviewWords = email === 'ngocanh.nine@gmail.com' ? [6, 8, 5] : [8, 7, 6];
    const sets = names.map((name, i) => ({
      id: `demo-week-20261215-${i + 1}`, name, icon: icons[i], words: 20, progress: profile.progress[i],
    }));
    return {
      log,
      sets,
      // One set due now, one in two days, one in five days (demo only).
      reviewSchedule: sets.map((set, i) => ({ ...set, inDays: reviewDays[i], due: reviewWords[i], day: [1, 3, 7][i] })),
      wordsOn: (d) => (log[dateKey(d)] || {}).w || 0,
    };
  },
};
