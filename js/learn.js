/* ==========================================================
   CapyLearn – Học bằng flashcard   (learn.html?id=<bộ>&mode=learn|review)
   - learn : các từ chưa thuộc (mới + đang học), tối đa 20 thẻ
   - review: các từ đang học; nếu không có thì các từ đã thuộc
   Bấm "Đã nhớ" → từ thành "Đã thuộc"; "Cần ôn lại" → "Đang học"
   ========================================================== */
(function () {
  const { getSets, getWordStatus: realWordStatus, setWordStatus, isSaved, toggleSaved, recordStudy, markReviewedToday } = CapyData;
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  let demoUser = null;
  try { demoUser = JSON.parse(localStorage.getItem('capylearn_user')); } catch (e) { /* ignore */ }
  const demo = window.CapyProgressDemo && window.CapyProgressDemo.get(demoUser);
  const demoSet = demo && demo.sets.find((s) => s.id === q.get('id'));
  const set = demoSet || getSets().find((s) => s.id === q.get('id'));
  const getWordStatus = (setId, word) => demoSet
    ? ((demo.status[setId] || {})[String(word).trim().toLowerCase()] || 'new')
    : realWordStatus(setId, word);
  const mode = q.get('mode') === 'review' ? 'review' : 'learn';
  const MAX = 20;
  const setUrl = set ? `set.html?id=${encodeURIComponent(set.id)}` : 'vocab-sets.html';

  $('lnClose').href = setUrl;
  $('lnBack').href = setUrl;
  $('lnBackSet').href = setUrl;
  if (demoSet) {
    $('lnDemoNotice').hidden = false;
    $('lnDemoNotice').textContent = CapyPrefs.lang === 'vi'
      ? 'Bài ôn mẫu · Bạn có thể làm hết bài; kết quả không lưu vào tài khoản.'
      : 'Sample review · Complete the cards; results are not saved to your account.';
    $('lnMark').style.display = 'none';
  }
  $('lnBack').addEventListener('click', (e) => {
    const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromSite && history.length > 1) { e.preventDefault(); history.back(); }
  });

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  const vocab = (set && set.vocab) || [];
  if (!vocab.length) {
    // không có từ để học → quay về trang bộ từ
    location.replace(setUrl);
    return;
  }

  document.title = `${set.name} – Flashcard – CapyLearn`;
  $('lnName').textContent = set.name;
  $('lnMode').textContent = t(mode === 'review' ? 'Review' : 'Flashcard');

  // ---------- Chọn thẻ ----------
  function pick() {
    const st = (v) => getWordStatus(set.id, v.w);
    let list;
    if (mode === 'review') {
      if (demoSet) {
        const due = demo.reviewSchedule.find((s) => s.id === set.id);
        list = [
          ...vocab.filter((v) => st(v) === 'learning'),
          ...vocab.filter((v) => st(v) === 'mastered'),
        ].slice(0, due ? due.due : MAX);
      } else {
        list = vocab.filter((v) => st(v) === 'learning');
        if (!list.length) list = vocab.filter((v) => st(v) === 'mastered');
      }
    } else {
      list = vocab.filter((v) => st(v) !== 'mastered');
    }
    if (!list.length) list = vocab.slice(); // đã thuộc hết → học lại cả bộ
    return list.slice(0, MAX);
  }

  let cards = pick();
  let answers = [];   // 'ok' | 'again' theo từng thẻ
  let pos = 0;
  let flipped = false;
  const cardId = (w) => `${set.id}::${w.toLowerCase()}`;

  // ---------- Hiển thị ----------
  function show() {
    const v = cards[pos];
    flipped = false;
    $('lnCard').classList.remove('is-flipped');
    $('lnWord').textContent = v.w;
    $('lnPron').textContent = v.p || '';
    $('lnPron').hidden = !v.p;
    $('lnMean').textContent = v.m || '—';
    $('lnBackWord').textContent = v.p ? `${v.w} · ${v.p}` : v.w;
    $('lnPos').textContent = `${pos + 1} / ${cards.length}`;
    $('lnPrev').disabled = pos === 0;
    $('lnNext').disabled = pos === cards.length - 1;

    const saved = !demoSet && isSaved(cardId(v.w), 'card');
    $('lnMark').classList.toggle('is-on', saved);
    $('lnMark').setAttribute('aria-pressed', saved);

    // thẻ đã trả lời: tô nhẹ nút đã chọn
    $('lnOk').classList.toggle('is-picked', answers[pos] === 'ok');
    $('lnAgain').classList.toggle('is-picked', answers[pos] === 'again');

    const done = answers.filter(Boolean).length;
    $('lnDone').textContent = `${done}/${cards.length}`;
    $('lnBarFill').style.width = `${(done / cards.length) * 100}%`;
    $('lnBar').setAttribute('aria-valuemax', cards.length);
    $('lnBar').setAttribute('aria-valuenow', done);
  }

  function flip() {
    flipped = !flipped;
    $('lnCard').classList.toggle('is-flipped', flipped);
  }

  function go(i) {
    if (i < 0 || i >= cards.length) return;
    pos = i;
    show();
  }

  function answer(kind) {
    const v = cards[pos];
    answers[pos] = kind;
    if (!demoSet) setWordStatus(set.id, v.w, kind === 'ok' ? 'mastered' : 'learning');
    const btn = kind === 'ok' ? $('lnOk') : $('lnAgain');
    btn.classList.remove('is-bump'); void btn.offsetWidth; btn.classList.add('is-bump');

    // sang thẻ chưa trả lời tiếp theo (vòng lại từ đầu nếu cần)
    for (let k = 1; k <= cards.length; k++) {
      const i = (pos + k) % cards.length;
      if (!answers[i]) { setTimeout(() => go(i), 180); return; }
    }
    setTimeout(finish, 220);
  }

  // ---------- Học xong ----------
  function finish() {
    const ok = answers.filter((a) => a === 'ok').length;
    const again = cards.length - ok;
    if (!demoSet) {
      recordStudy(cards.length);
      if (mode === 'review') markReviewedToday();
    }

    $('lnStudy').hidden = true;
    $('lnFinish').hidden = false;
    $('lnRingNum').textContent = `${cards.length}/${cards.length}`;
    $('lnOkN').textContent = ok;
    $('lnAgainN').textContent = again;

    // vòng tròn: phần xanh = đã nhớ, phần cam nhạt = cần ôn
    const C = 2 * Math.PI * 50;
    const okLen = (ok / cards.length) * C;
    const ringOk = $('lnRingOk');
    const ringAgain = $('lnRingAgain');
    ringAgain.style.strokeDasharray = `${again ? C : 0} ${C}`;
    ringOk.style.strokeDasharray = `${okLen} ${C}`;
    ringOk.style.strokeOpacity = ok ? 1 : 0;   // 0 từ đã nhớ → không vẽ chấm tròn
    // hiệu ứng vẽ dần phần xanh (trạng thái cuối luôn là vẽ đủ)
    ringOk.style.setProperty('--len', `${okLen}px`);
    ringOk.classList.remove('is-drawing'); void ringOk.getBoundingClientRect(); ringOk.classList.add('is-drawing');

    const retry = $('lnRetry');
    if (again) {
      retry.textContent = t(again === 1 ? 'Review {n} word you missed' : 'Review {n} words you missed', { n: again });
      retry.onclick = () => start(cards.filter((_, i) => answers[i] === 'again'));
    } else {
      retry.textContent = t('Study again');
      retry.onclick = () => start(pick());
    }
    retry.focus();
    const queue = (q.get('queue') || '').split(',').filter(Boolean);
    if (queue.length) {
      const next = queue.shift();
      const url = new URL('learn.html', location.href);
      url.searchParams.set('id', next);
      url.searchParams.set('mode', 'review');
      if (queue.length) url.searchParams.set('queue', queue.join(','));
      else url.searchParams.delete('queue');
      $('lnBackSet').href = url.href;
      $('lnBackSet').textContent = CapyPrefs.lang === 'vi' ? 'Bộ ôn tiếp theo' : 'Next review set';
    }
  }

  function start(list) {
    cards = list;
    answers = [];
    pos = 0;
    $('lnFinish').hidden = true;
    $('lnStudy').hidden = false;
    show();
  }

  // ---------- Phát âm ----------
  function speak() {
    if (!('speechSynthesis' in window)) { toast(t('Your browser can’t read words aloud.')); return; }
    const w = cards[pos].w;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(w);
    CapyData.useEnglishVoice(u);
    u.rate = 0.9;
    $('lnSpeak').classList.add('is-playing');
    u.onend = u.onerror = () => $('lnSpeak').classList.remove('is-playing');
    speechSynthesis.speak(u);
  }

  // ---------- Sự kiện ----------
  $('lnCard').addEventListener('click', (e) => { if (!e.target.closest('.ln-tool')) flip(); });
  $('lnSpeak').addEventListener('click', speak);
  $('lnMark').addEventListener('click', () => {
    if (demoSet) return;
    const v = cards[pos];
    const on = toggleSaved(cardId(v.w), 'card', { word: v.w, meaning: v.m, setId: set.id });
    $('lnMark').classList.toggle('is-on', on);
    $('lnMark').setAttribute('aria-pressed', on);
    toast(t(on ? 'Word saved 🔖' : 'Removed from Saved'));
  });
  $('lnPrev').addEventListener('click', () => go(pos - 1));
  $('lnNext').addEventListener('click', () => go(pos + 1));
  $('lnOk').addEventListener('click', () => answer('ok'));
  $('lnAgain').addEventListener('click', () => answer('again'));

  document.addEventListener('keydown', (e) => {
    if ($('lnStudy').hidden || e.target.closest('input, textarea')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target.closest('button, a') && e.target !== $('lnCard')) return;
      e.preventDefault(); flip();
    } else if (e.key === 'ArrowLeft') go(pos - 1);
    else if (e.key === 'ArrowRight') go(pos + 1);
    else if (e.key === '1') answer('again');
    else if (e.key === '2') answer('ok');
  });

  show();
})();
