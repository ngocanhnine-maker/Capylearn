/* ==========================================================
   CapyLearn – Làm bài kiểm tra   (test.html?id=<test id>)
   Bài được tạo ở trang Luyện tập, lưu trong localStorage 'capylearn_tests':
     { id, name?, types:['choice'|'fill'|'flashcard'], sets:[id], count,
       minutes (0 = không giới hạn), shuffle, showAnswers, results:[] }
   ========================================================== */
(function () {
  const { getSets, isSaved, toggleSaved, recordStudy, escapeHtml } = CapyData;
  const $ = (id) => document.getElementById(id);
  const KEY = 'capylearn_tests';
  const LETTERS = ['A', 'B', 'C', 'D'];
  const TYPE_LABEL = { choice: 'Multiple choice', fill: 'Fill in the word', flashcard: 'Flashcard' };

  const readTests = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  function saveTest(test) {
    const list = readTests();
    const i = list.findIndex((x) => x.id === test.id);
    if (i >= 0) list[i] = test; else list.unshift(test);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  const test = readTests().find((x) => x.id === new URLSearchParams(location.search).get('id'));
  if (!test) { location.replace('practice.html'); return; }

  const sets = getSets().filter((s) => test.sets.includes(s.id));
  const pool = [];
  sets.forEach((s) => (s.vocab || []).forEach((v) => {
    if (v.w && !pool.some((p) => p.w.toLowerCase() === v.w.toLowerCase())) pool.push({ ...v, setId: s.id });
  }));
  if (!pool.length) { location.replace('practice.html'); return; }

  if (!test.name) test.name = sets.map((s) => s.name).join(' · ');

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2200);
  }
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // bỏ dấu thanh, khoảng trắng, dấu câu → so đáp án điền từ (gõ "pingguo" cho 苹果 cũng đúng)
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[\s/.,'’ˈˌ:()-]/g, '');

  // ---------- Tạo câu hỏi ----------
  function build() {
    const words = test.shuffle ? shuffle(pool.slice()) : pool.slice();
    const n = Math.min(test.count || 10, words.length);
    let types = Array.from({ length: n }, (_, i) => test.types[i % test.types.length]);
    if (test.shuffle) types = shuffle(types);
    return words.slice(0, n).map((v, i) => {
      const q = { type: types[i], v };
      if (q.type === 'choice') {
        const others = shuffle(pool.filter((p) => p.w !== v.w && p.m && p.m !== v.m).map((p) => p.m));
        const opts = [...new Set([v.m, ...others])].slice(0, 4);
        q.options = shuffle(opts);
        q.correct = q.options.indexOf(v.m);
      }
      return q;
    });
  }

  let qs, answers, cur, startedAt, timerId, done;

  function isAnswered(i) {
    const a = answers[i];
    return a !== undefined && a !== null && a !== '';
  }
  function isCorrect(i) {
    const q = qs[i], a = answers[i];
    if (!isAnswered(i)) return false;
    if (q.type === 'choice') return a === q.correct;
    if (q.type === 'fill') return norm(a) === norm(q.v.w) || (q.v.p && norm(a) === norm(q.v.p));
    return a === 'ok';
  }

  // ---------- Vẽ câu hỏi ----------
  function renderQ() {
    const q = qs[cur], v = q.v;
    $('tsNum').textContent = t('Question {i} / {n}', { i: cur + 1, n: qs.length });
    $('tsType').textContent = t(TYPE_LABEL[q.type]);
    const saved = isSaved(`${v.setId}::${v.w.toLowerCase()}`, 'card');
    $('tsMark').classList.toggle('is-on', saved);
    $('tsMark').setAttribute('aria-pressed', saved);

    const body = $('tsQBody');
    if (q.type === 'choice') {
      body.innerHTML = `
        <p class="ts-prompt">${t('What does “{w}” mean?', { w: `<span data-no-i18n>${escapeHtml(v.w)}</span>` })}</p>
        <div class="ts-opts" role="radiogroup">
          ${q.options.map((o, i) => `
            <button type="button" class="ts-opt${answers[cur] === i ? ' is-on' : ''}" role="radio" aria-checked="${answers[cur] === i}" data-opt="${i}">
              <span class="ts-opt__radio"></span><span class="ts-opt__letter">${LETTERS[i]}.</span>
              <span class="ts-opt__text" data-no-i18n>${escapeHtml(o)}</span>
            </button>`).join('')}
        </div>`;
    } else if (q.type === 'fill') {
      body.innerHTML = `
        <p class="ts-prompt">${t('Type the word that means “{m}”', { m: `<span data-no-i18n>${escapeHtml(v.m)}</span>` })}</p>
        <label class="ts-fill">
          <input type="text" id="tsFillInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${escapeHtml(t('Type your answer...'))}" value="${escapeHtml(answers[cur] || '')}">
        </label>
        <p class="ts-fill__hint">${t('Press Enter to go to the next question.')}</p>`;
      const inp = $('tsFillInput');
      inp.addEventListener('input', () => { answers[cur] = inp.value; renderGrid(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); next(); } });
      setTimeout(() => inp.focus(), 30);
    } else {
      const a = answers[cur];
      body.innerHTML = `
        <div class="ln-card ts-flash${q.flipped ? ' is-flipped' : ''}" id="tsCard" tabindex="0" role="button" aria-label="${escapeHtml(t('Flip card'))}">
          <div class="ln-card__inner">
            <div class="ln-face ln-face--front">
              <p class="ln-face__label">${t('Front side')}</p>
              <p class="ln-word" data-no-i18n>${escapeHtml(v.w)}</p>
              ${v.p ? `<p class="ln-pron" data-no-i18n>${escapeHtml(v.p)}</p>` : ''}
              <p class="ln-hint">${t('Click to flip')}</p>
            </div>
            <div class="ln-face ln-face--back">
              <p class="ln-face__label">${t('Back side')}</p>
              <p class="ln-mean" data-no-i18n>${escapeHtml(v.m || '—')}</p>
              <p class="ln-hint">${t('Click to flip')}</p>
            </div>
          </div>
        </div>
        <div class="ln-answers ts-flash__answers">
          <button type="button" class="ln-ans ln-ans--again${a === 'again' ? ' is-picked' : ''}" data-self="again">${t('Need review')}</button>
          <button type="button" class="ln-ans ln-ans--ok${a === 'ok' ? ' is-picked' : ''}" data-self="ok">${t('Got it')}</button>
        </div>`;
    }

    $('tsPrev').disabled = cur === 0;
    $('tsNextLabel').textContent = t(cur === qs.length - 1 ? 'Submit' : 'Next');
    renderGrid();
  }

  function renderGrid() {
    $('tsGrid').innerHTML = qs.map((_, i) => {
      const cls = i === cur ? ' is-current' : isAnswered(i) ? ' is-answered' : '';
      return `<button type="button" class="ts-cell${cls}" data-go="${i}" aria-label="${escapeHtml(t('Question {i}', { i: i + 1 }))}"${i === cur ? ' aria-current="step"' : ''}>${i + 1}</button>`;
    }).join('');
    const n = qs.filter((_, i) => isAnswered(i)).length;
    $('tsCount').textContent = t('{a} / {n} answered', { a: n, n: qs.length });
  }

  function go(i) {
    if (i < 0 || i >= qs.length) return;
    cur = i;
    renderQ();
  }
  function next() {
    if (cur < qs.length - 1) go(cur + 1);
    else askFinish();
  }

  // ---------- Thời gian ----------
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function tick() {
    const used = Math.floor((Date.now() - startedAt) / 1000);
    if (test.minutes) {
      const left = Math.max(0, test.minutes * 60 - used);
      $('tsTime').textContent = fmt(left);
      $('tsTimer').classList.toggle('is-low', left <= 60);
      if (!left) { toast(t('Time’s up! ⏰')); finish(); }
    } else {
      $('tsTime').textContent = fmt(used);
    }
  }

  // ---------- Nộp bài ----------
  const confirmDlg = $('tsConfirm');
  function ask(title, text, okLabel, onOk) {
    $('tsConfirmTitle').textContent = title;
    $('tsConfirmText').textContent = text;
    $('tsConfirmOk').textContent = okLabel;
    confirmDlg.returnValue = '';
    confirmDlg.onclose = () => { if (confirmDlg.returnValue === 'ok') onOk(); };
    confirmDlg.showModal();
  }
  function askFinish() {
    const left = qs.length - qs.filter((_, i) => isAnswered(i)).length;
    ask(t('Submit your test?'),
      left ? t(left === 1 ? '{n} question is not answered yet.' : '{n} questions are not answered yet.', { n: left }) : t('You answered every question. Nice!'),
      t('Submit'), finish);
  }

  function finish() {
    if (done) return;
    done = true;
    clearInterval(timerId);
    const used = Math.floor((Date.now() - startedAt) / 1000);
    const ok = qs.filter((_, i) => isCorrect(i)).length;
    const total = qs.length;
    const pct = Math.round((ok / total) * 100);

    test.results = (test.results || []).concat({ score: ok, total, seconds: used, at: Date.now() });
    saveTest(test);
    recordStudy(total);

    $('tsBody').hidden = true;
    $('tsFinish').hidden = true;
    $('tsRename').hidden = true;
    $('tsResult').hidden = false;
    $('tsResTitle').textContent = t(pct >= 80 ? 'Amazing work!' : pct >= 50 ? 'Nice effort!' : 'Keep practicing, you’ve got this!');
    $('tsResSub').textContent = t('You got {ok} out of {n} right.', { ok, n: total });
    $('tsResCapy').src = `assets/${pct >= 50 ? 'sticker-done' : 'sticker-studying'}.png`;
    $('tsScore').textContent = `${ok}/${total}`;
    $('tsPct').textContent = `${pct}%`;
    $('tsOkN').textContent = ok;
    $('tsBadN').textContent = total - ok;
    $('tsUsed').textContent = fmt(used);
    $('tsTime').textContent = fmt(used);
    $('tsTimer').classList.remove('is-low');

    const C = 2 * Math.PI * 50, okLen = (ok / total) * C;
    $('tsRingBad').style.strokeDasharray = `${ok < total ? C : 0} ${C}`;
    const ring = $('tsRingOk');
    ring.style.strokeDasharray = `${okLen} ${C}`;
    ring.style.strokeOpacity = ok ? 1 : 0;
    ring.style.setProperty('--len', `${okLen}px`);
    ring.classList.remove('is-drawing'); void ring.getBoundingClientRect(); ring.classList.add('is-drawing');

    // xem lại đáp án (nếu bật khi tạo bài)
    $('tsReview').hidden = !test.showAnswers;
    if (test.showAnswers) {
      $('tsReviewList').innerHTML = qs.map((q, i) => {
        const right = isCorrect(i);
        const a = answers[i];
        const yours = !isAnswered(i) ? t('(no answer)')
          : q.type === 'choice' ? q.options[a]
            : q.type === 'fill' ? a
              : t(a === 'ok' ? 'Got it' : 'Need review');
        const prompt = q.type === 'fill' ? q.v.m : q.v.w;
        const correctTxt = q.type === 'fill' ? q.v.w + (q.v.p ? ` · ${q.v.p}` : '') : q.v.m;
        return `
          <li class="ts-review__item ${right ? 'is-right' : 'is-wrong'}">
            <span class="ts-review__mark">${right ? '✓' : '✗'}</span>
            <div>
              <p class="ts-review__q"><b>${i + 1}.</b> <span data-no-i18n>${escapeHtml(prompt)}</span> <small>${t(TYPE_LABEL[q.type])}</small></p>
              <p class="ts-review__a">${t('Your answer')}: <span data-no-i18n>${escapeHtml(yours)}</span></p>
              ${right ? '' : `<p class="ts-review__a ts-review__a--ok">${t('Correct answer')}: <span data-no-i18n>${escapeHtml(correctTxt)}</span></p>`}
            </div>
          </li>`;
      }).join('');
    }
    $('tsRetry').focus();
  }

  function start() {
    qs = build();
    answers = new Array(qs.length);
    cur = 0;
    done = false;
    startedAt = Date.now();
    $('tsBody').hidden = false;
    $('tsFinish').hidden = false;
    $('tsRename').hidden = false;
    $('tsResult').hidden = true;
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 1000);
    renderQ();
  }

  // ---------- Sự kiện ----------
  $('tsName').textContent = test.name;
  document.title = `${test.name} – CapyLearn`;

  $('tsQBody').addEventListener('click', (e) => {
    const opt = e.target.closest('[data-opt]');
    if (opt) { answers[cur] = +opt.dataset.opt; renderQ(); return; }
    const self = e.target.closest('[data-self]');
    if (self) {
      answers[cur] = self.dataset.self;
      renderQ();
      setTimeout(() => { if (cur < qs.length - 1) go(cur + 1); }, 220);
      return;
    }
    const card = e.target.closest('#tsCard');
    if (card) { qs[cur].flipped = !qs[cur].flipped; card.classList.toggle('is-flipped', qs[cur].flipped); }
  });
  $('tsGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  $('tsPrev').addEventListener('click', () => go(cur - 1));
  $('tsNext').addEventListener('click', next);
  $('tsFinish').addEventListener('click', askFinish);
  $('tsRetry').addEventListener('click', start);
  $('tsMark').addEventListener('click', () => {
    const v = qs[cur].v;
    const on = toggleSaved(`${v.setId}::${v.w.toLowerCase()}`, 'card', { word: v.w, meaning: v.m, setId: v.setId });
    $('tsMark').classList.toggle('is-on', on);
    $('tsMark').setAttribute('aria-pressed', on);
    toast(t(on ? 'Word saved 🔖' : 'Removed from Saved'));
  });

  $('tsBack').addEventListener('click', () => {
    if (done) { location.href = 'practice.html'; return; }
    ask(t('Leave this test?'), t('Your answers in this attempt won’t be saved.'), t('Leave'), () => { done = true; clearInterval(timerId); location.href = 'practice.html'; });
  });

  // đổi tên bài
  const nameEl = $('tsName'), nameInput = $('tsNameInput');
  $('tsRename').addEventListener('click', () => {
    nameInput.value = test.name;
    nameEl.hidden = true;
    nameInput.hidden = false;
    nameInput.focus();
    nameInput.select();
  });
  function saveName() {
    if (nameInput.hidden) return;
    const v = nameInput.value.trim();
    if (v) { test.name = v; saveTest(test); nameEl.textContent = v; document.title = `${v} – CapyLearn`; }
    nameInput.hidden = true;
    nameEl.hidden = false;
  }
  nameInput.addEventListener('blur', saveName);
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveName(); }
    if (e.key === 'Escape') { nameInput.value = test.name; saveName(); }
  });

  // toàn màn hình
  const fullBtn = $('tsFull');
  if (!document.documentElement.requestFullscreen) fullBtn.hidden = true;
  fullBtn.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => toast(t('Full screen is not available here.')));
  });
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    fullBtn.classList.toggle('is-on', on);
    const label = t(on ? 'Exit full screen' : 'Full screen');
    fullBtn.setAttribute('aria-label', label);
    fullBtn.title = label;
  });

  // phím tắt: A–D / 1–4 chọn đáp án · ← → đổi câu · Space lật thẻ
  document.addEventListener('keydown', (e) => {
    if (done || confirmDlg.open || e.target.closest('input, textarea')) return;
    const q = qs[cur];
    const k = e.key.toLowerCase();
    if (q.type === 'choice') {
      const i = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
      if (i >= 0 && i < q.options.length) { answers[cur] = i; renderQ(); return; }
    }
    if (q.type === 'flashcard' && (k === ' ' || k === 'enter') && !e.target.closest('button')) {
      e.preventDefault(); $('tsCard').click(); return;
    }
    if (k === 'arrowleft') go(cur - 1);
    if (k === 'arrowright') go(cur + 1);
  });

  window.addEventListener('beforeunload', (e) => {
    if (!done && answers.some((_, i) => isAnswered(i))) { e.preventDefault(); e.returnValue = ''; }
  });

  start();
})();
