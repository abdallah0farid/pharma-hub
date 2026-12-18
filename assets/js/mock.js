/* PHARMA HUB — the timed mock exam
   Every question here comes from that subject's own question files, through
   data/study/pool.json, which was built from his question banks. Nothing is
   written for him and nothing is padded: if a subject has no questions in the
   pool, it gets no exam and the page says so.

   The clock runs from the moment he starts. At the end the score, the ones he
   missed, and the reasons are shown, and every miss is written into the same
   mistakes list the quiz uses, so it turns up in the last-hour review. */
(() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const STR = {
    en: {
      h1: 'Mock exam',
      sub: 'Timed, from {s}\'s own question files. {n} questions in the pool.',
      back: 'Subjects',
      noQ: 'No question files for {s} on the site, so there is no mock exam for it. Nothing is written in place of them.',
      noQtitle: 'No questions to build an exam from',
      pick: 'How long do you want?',
      short: 'Quick round',
      long: 'Full sitting',
      q10: '10 questions · 12 minutes',
      q20: '20 questions · 25 minutes',
      poolSmall: 'This subject has {n} questions in total, so the exam is that short rather than padded.',
      start: 'Start the exam',
      rules: 'The clock starts now and does not stop. You can move between questions and change an answer until you hand in. When the time is up it hands itself in.',
      timer: 'Time left',
      of: 'Question {a} of {b}',
      prev: 'Previous',
      next: 'Next',
      handIn: 'Hand in',
      confirm: 'Hand in now? Anything unanswered counts as wrong.',
      yes: 'Hand in',
      no: 'Keep going',
      done: 'Handed in',
      score: 'Your score',
      right: 'right',
      wrong: 'wrong',
      blank: 'left blank',
      used: 'in {m}',
      outOfTime: 'The time ran out, so it handed itself in.',
      review: 'What you missed',
      noneWrong: 'Nothing missed. Every answer was right.',
      yourAnswer: 'Your answer',
      rightAnswer: 'The right one',
      again: 'Another exam',
      reviewPage: 'Open the last-hour review',
      toSubject: 'Back to the subject',
      saved: 'The ones you missed are in your mistakes list now.',
      page: 'page {n}'
    },
    ar: {
      h1: 'امتحان تجريبي',
      sub: 'بمؤقت، من ملفات أسئلة {s} نفسها. في البنك {n} سؤال.',
      back: 'المواد',
      noQ: 'مفيش ملفات أسئلة لـ{s} على الموقع، فمفيش امتحان تجريبي ليها. ومش هتألّف أسئلة من عندي.',
      noQtitle: 'مفيش أسئلة أعمل منها امتحان',
      pick: 'تحب الامتحان يبقى قد إيه؟',
      short: 'جولة سريعة',
      long: 'امتحان كامل',
      q10: '10 أسئلة · 12 دقيقة',
      q20: '20 سؤال · 25 دقيقة',
      poolSmall: 'المادة دي فيها {n} سؤال بس، فالامتحان هيبقى قدهم مش هزوّد.',
      start: 'ابدأ الامتحان',
      rules: 'المؤقت بيبدأ دلوقتي ومش بيقف. تقدر تتنقل بين الأسئلة وتغيّر إجابتك لحد ما تسلّم. ولما الوقت يخلص بيسلّم لوحده.',
      timer: 'الوقت الفاضل',
      of: 'سؤال {a} من {b}',
      prev: 'السابق',
      next: 'التالي',
      handIn: 'سلّم',
      confirm: 'تسلّم دلوقتي؟ أي سؤال فاضي هيتحسب غلط.',
      yes: 'سلّم',
      no: 'كمّل',
      done: 'اتسلّم',
      score: 'نتيجتك',
      right: 'صح',
      wrong: 'غلط',
      blank: 'فاضي',
      used: 'في {m}',
      outOfTime: 'الوقت خلص، فالامتحان اتسلّم لوحده.',
      review: 'اللي غلطت فيه',
      noneWrong: 'مفيش ولا غلطة. كل الإجابات صح.',
      yourAnswer: 'إجابتك',
      rightAnswer: 'الصح',
      again: 'امتحان تاني',
      reviewPage: 'افتح مراجعة آخر ساعة',
      toSubject: 'ارجع للمادة',
      saved: 'اللي غلطت فيه بقى في قايمة أخطائك.',
      page: 'صفحة {n}'
    }
  };

  const lang = () => {
    try { return localStorage.getItem('ph.lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  };
  function t(key, vars) {
    const L = lang();
    let s = (STR[L] && STR[L][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  const S = window.PH_STORE;
  const slug = () => new URLSearchParams(location.search).get('s') || '';
  let POOL = [];
  let LIB = null;
  let run = null;

  const pad2 = (n) => String(n).padStart(2, '0');
  const mmss = (ms) => {
    const total = Math.max(0, Math.round(ms / 1000));
    return Math.floor(total / 60) + ':' + pad2(total % 60);
  };
  function shuffle(a) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = x[i]; x[i] = x[j]; x[j] = tmp;
    }
    return x;
  }

  /* the quiz page keeps its scores and mistakes under this one key; the mock
     exam writes to the same place so the numbers stay one story */
  const KEY = 'ph.study.v1';
  function readStudy() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.v) s = { v: 1, attempts: [], topics: {}, mistakes: {}, cards: {}, days: {} };
    s.attempts = Array.isArray(s.attempts) ? s.attempts : [];
    s.topics = s.topics || {};
    s.mistakes = s.mistakes || {};
    s.days = s.days || {};
    return s;
  }
  function writeStudy(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('ph:data'));
  }
  const dayKey = () => {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };

  function subjectOf(sg) {
    return LIB && LIB.subjects.find((x) => x.slug === sg);
  }
  function nameOf(sg) {
    const s = subjectOf(sg);
    if (!s) return '';
    return lang() === 'en' ? s.name : (s.nameAr || s.name);
  }
  function poolOf(sg) { return POOL.filter((q) => q.subjectSlug === sg); }

  /* -------------------------------- render -------------------------------- */
  function head(sg) {
    $('[data-mk-back]').textContent = t('back');
    $('[data-mk-crumb]').textContent = nameOf(sg);
    $('[data-mk-h1]').textContent = t('h1');
    $('[data-mk-sub]').textContent = t('sub', { s: nameOf(sg), n: poolOf(sg).length });
    document.title = t('h1') + ' · ' + (nameOf(sg) || 'PHARMA HUB');
  }

  function render() {
    const sg = slug();
    head(sg);
    const wrap = $('[data-mock]');
    const pool = poolOf(sg);
    if (!LIB || !pool.length) {
      wrap.innerHTML = `<div class="empty"><span class="empty-icon">${window.PH ? window.PH.icon('info') : ''}</span>
          <h3>${esc(t('noQtitle'))}</h3>
          <p>${esc(t('noQ', { s: nameOf(sg) }))}</p>
          <div class="empty-actions"><a class="btn btn-sm" href="/subject?s=${encodeURIComponent(sg)}">${esc(t('toSubject'))}</a></div>
        </div>`;
      return;
    }
    if (run && run.done) { renderResult(); return; }
    if (run) { renderQuestion(); return; }
    renderIdle(pool);
  }

  function renderIdle(pool) {
    const wrap = $('[data-mock]');
    const small = pool.length < 20;
    wrap.innerHTML = `<div class="mk-card">
        <h2 class="mk-title">${esc(t('pick'))}</h2>
        <div class="mk-choices">
          <button class="mk-choice" type="button" data-start="10">
            <b>${esc(t('short'))}</b><span>${esc(t('q10'))}</span>
          </button>
          <button class="mk-choice" type="button" data-start="20" ${pool.length < 2 ? 'disabled' : ''}>
            <b>${esc(t('long'))}</b><span>${esc(t('q20'))}</span>
          </button>
        </div>
        ${small ? `<p class="mk-note">${esc(t('poolSmall', { n: pool.length }))}</p>` : ''}
        <p class="mk-note">${esc(t('rules'))}</p>
      </div>`;
    wrap.querySelectorAll('[data-start]').forEach((b) => {
      b.addEventListener('click', () => start(Number(b.dataset.start), pool));
    });
  }

  function start(n, pool) {
    const take = Math.min(n, pool.length);
    const minutes = take <= 10 ? 12 : 25;
    run = {
      items: shuffle(pool).slice(0, take),
      answers: new Array(take).fill(null),
      i: 0,
      t0: Date.now(),
      limitMs: minutes * 60000,
      done: false,
      timer: null,
      auto: false
    };
    run.timer = setInterval(tick, 500);
    renderQuestion();
  }

  function tick() {
    if (!run || run.done) return;
    const left = run.limitMs - (Date.now() - run.t0);
    const el = $('[data-mk-timer]');
    if (el) el.textContent = mmss(left);
    if (left <= 0) { run.auto = true; submit(); }
  }

  function renderQuestion() {
    const wrap = $('[data-mock]');
    const it = run.items[run.i];
    const chosen = run.answers[run.i];
    const left = run.limitMs - (Date.now() - run.t0);
    wrap.innerHTML = `<div class="mk-bar">
        <span class="mk-count">${esc(t('of', { a: run.i + 1, b: run.items.length }))}</span>
        <span class="mk-right">
          <span class="mk-timer" data-mk-timer>${mmss(left)}</span>
          <button class="mk-handin" type="button" data-mk-handin>${esc(t('handIn'))}</button>
        </span>
      </div>
      <div class="mk-progress"><i style="width:${Math.round(((run.i + 1) / run.items.length) * 100)}%"></i></div>
      <div class="mk-card">
        <p class="mk-q" dir="auto">${esc(it.q)}</p>
        <div class="mk-opts">
          ${(it.c || []).map((c, idx) => `<button class="mk-opt${chosen === idx ? ' is-on' : ''}" type="button" data-opt="${idx}">
              <span class="mk-letter">${String.fromCharCode(65 + idx)}</span>
              <span dir="auto">${esc(c)}</span>
            </button>`).join('')}
        </div>
        <p class="mk-src">${esc(it.title || '')}</p>
        <div class="mk-nav">
          <button class="btn btn-sm" type="button" data-mk-prev ${run.i === 0 ? 'disabled' : ''}>${esc(t('prev'))}</button>
          <button class="btn btn-sm btn-primary" type="button" data-mk-next>${esc(run.i === run.items.length - 1 ? t('handIn') : t('next'))}</button>
        </div>
      </div>`;
    wrap.querySelectorAll('[data-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        run.answers[run.i] = Number(b.dataset.opt);
        wrap.querySelectorAll('[data-opt]').forEach((x) => x.classList.toggle('is-on', x === b));
      });
    });
    $('[data-mk-handin]', wrap).addEventListener('click', askHandIn);
    const prev = $('[data-mk-prev]', wrap);
    if (prev) prev.addEventListener('click', () => { run.i = Math.max(0, run.i - 1); renderQuestion(); });
    $('[data-mk-next]', wrap).addEventListener('click', () => {
      if (run.i < run.items.length - 1) { run.i += 1; renderQuestion(); }
      else askHandIn();
    });
  }

  function askHandIn() {
    const wrap = $('[data-mock]');
    const card = document.createElement('div');
    card.className = 'mk-confirm';
    card.innerHTML = `<div class="mk-confirm-card" role="dialog" aria-modal="true">
        <p>${esc(t('confirm'))}</p>
        <div class="mk-nav">
          <button class="btn btn-sm" type="button" data-mk-no>${esc(t('no'))}</button>
          <button class="btn btn-sm btn-primary" type="button" data-mk-yes>${esc(t('yes'))}</button>
        </div>
      </div>`;
    wrap.appendChild(card);
    $('[data-mk-no]', card).addEventListener('click', () => card.remove());
    $('[data-mk-yes]', card).addEventListener('click', () => { card.remove(); submit(); });
  }

  function submit() {
    if (!run || run.done) return;
    clearInterval(run.timer);
    run.done = true;
    run.ms = Date.now() - run.t0;
    const st = readStudy();
    let correct = 0;
    run.items.forEach((it, idx) => {
      const chosen = run.answers[idx];
      const ok = chosen === it.a;
      if (ok) correct += 1;
      const prev = st.mistakes[it.id];
      if (ok) delete st.mistakes[it.id];
      else {
        st.mistakes[it.id] = {
          id: it.id, slug: it.slug, subjectSlug: it.subjectSlug, chosen, ts: Date.now(),
          count: ((prev && prev.count) || 0) + 1,
          q: it.q, c: it.c, a: it.a, w: it.w, p: it.p, title: it.title, subject: it.subject
        };
      }
      st.topics[it.slug] = st.topics[it.slug] || { seen: 0, correct: 0 };
      st.topics[it.slug].seen += 1;
      if (ok) st.topics[it.slug].correct += 1;
      const dk = dayKey();
      st.days[dk] = st.days[dk] || { answered: 0, correct: 0, cards: 0, pomo: 0 };
      st.days[dk].answered = (st.days[dk].answered || 0) + 1;
      if (ok) st.days[dk].correct = (st.days[dk].correct || 0) + 1;
    });
    st.attempts.unshift({
      ts: Date.now(), scope: 'mock', scopeId: slug(), title: t('h1') + ' · ' + nameOf(slug()),
      total: run.items.length, correct, ms: run.ms
    });
    st.attempts = st.attempts.slice(0, 60);
    writeStudy(st);
    renderResult();
  }

  function renderResult() {
    const wrap = $('[data-mock]');
    const total = run.items.length;
    const right = run.items.filter((it, i) => run.answers[i] === it.a).length;
    const blank = run.answers.filter((a) => a === null).length;
    const wrong = total - right;
    const pct = Math.round((right / total) * 100);
    const rows = run.items.map((it, i) => ({ it, chosen: run.answers[i] })).filter((x) => x.chosen !== x.it.a);
    wrap.innerHTML = `<div class="mk-card mk-result">
        <div class="result-ring" style="--pct:${pct}"><span>${pct}%</span></div>
        <p class="mk-score">${esc(t('score'))}: <b>${right}</b> / ${total} · ${esc(t('used', { m: mmss(run.ms) }))}</p>
        <p class="mk-note">${right} ${esc(t('right'))} · ${wrong} ${esc(t('wrong'))}${blank ? ' · ' + blank + ' ' + esc(t('blank')) : ''}</p>
        ${run.auto ? `<p class="mk-note">${esc(t('outOfTime'))}</p>` : ''}
        <p class="mk-note">${esc(t('saved'))}</p>
      </div>
      <div class="mk-block">
        <h2>${esc(t('review'))}</h2>
        ${rows.length ? rows.map((x) => `<div class="mk-miss">
            <p class="mk-q" dir="auto">${esc(x.it.q)}</p>
            <p class="rv-ans"><span>${esc(t('rightAnswer'))}</span> <b dir="auto">${esc((x.it.c || [])[x.it.a] || '')}</b></p>
            ${x.chosen == null ? '' : `<p class="rv-ans is-bad"><span>${esc(t('yourAnswer'))}</span> <b dir="auto">${esc((x.it.c || [])[x.chosen] || '')}</b></p>`}
            ${x.it.w ? `<p class="rv-why" dir="auto">${esc(x.it.w)}</p>` : ''}
            <p class="rv-src">${esc(x.it.title || '')}${x.it.p ? ' · ' + esc(t('page', { n: x.it.p })) : ''}</p>
          </div>`).join('') : `<p class="note-line">${esc(t('noneWrong'))}</p>`}
      </div>
      <div class="mk-actions">
        <button class="btn btn-sm btn-primary" type="button" data-mk-again>${esc(t('again'))}</button>
        <a class="btn btn-sm" href="/review?s=${encodeURIComponent(slug())}">${esc(t('reviewPage'))}</a>
        <a class="btn btn-sm btn-ghost" href="/subject?s=${encodeURIComponent(slug())}">${esc(t('toSubject'))}</a>
      </div>`;
    const again = $('[data-mk-again]', wrap);
    if (again) again.addEventListener('click', () => { run = null; render(); });
    window.scrollTo(0, 0);
  }

  async function boot() {
    const wrap = $('[data-mock]');
    if (wrap) wrap.innerHTML = '<div class="skeleton" style="height:160px"></div>';
    try { POOL = await fetch('/data/study/pool.json', { cache: 'no-store' }).then((r) => r.json()); } catch (e) { POOL = []; }
    try { LIB = await fetch('/data/library.json', { cache: 'no-store' }).then((r) => r.json()); } catch (e) { LIB = null; }
    render();
  }

  document.addEventListener('ph:lang', () => { if (!run || run.done) render(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
