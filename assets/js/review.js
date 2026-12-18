/* PHARMA HUB — last-hour review
   One page per subject, and on it everything he already marked: the lines he
   highlighted, the notes he wrote, the voice notes he recorded, and the
   questions he answered wrong. All of it comes from this device; nothing is
   invented and nothing is fetched from anywhere but the library. */
(() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const STR = {
    en: {
      h1: 'The last hour',
      sub: 'Everything you marked on {s}, in one place. Read it, hear it, and go in.',
      back: 'Subjects',
      highlights: 'Highlights and notes',
      voice: 'Voice notes',
      wrong: 'Questions you got wrong',
      noneHighlights: 'Nothing highlighted on this subject yet. Open a file and drag over a line.',
      noneVoice: 'No voice notes on this subject yet.',
      noneWrong: 'No wrong answers recorded on this subject. Solve a quiz and anything you miss lands here.',
      page: 'page {n}',
      open: 'Open the file',
      yourAnswer: 'Your answer',
      rightAnswer: 'The right one',
      stat: '{a} highlighted · {b} notes · {c} clips · {d} to fix',
      clip: 'Clip {n}',
      notesOf: '{n} on this file',
      empty: 'This subject has no files on the site.',
      back2: 'Back to the subject',
      load: 'Reading your marks…'
    },
    ar: {
      h1: 'مراجعة آخر ساعة',
      sub: 'كل اللي علّمته على {s} في مكان واحد. اقراه، اسمعه، وادخل.',
      back: 'المواد',
      highlights: 'التظليل والملاحظات',
      voice: 'ملاحظاتك الصوتية',
      wrong: 'أسئلة غلطت فيها',
      noneHighlights: 'لسه مفيش حاجة مظللة في المادة دي. افتح ملف واسحب إيدك على سطر.',
      noneVoice: 'لسه مفيش تسجيل صوتي في المادة دي.',
      noneWrong: 'مفيش إجابات غلط متسجلة في المادة دي. حل كويز وأي حاجة تغلط فيها هتلاقيها هنا.',
      page: 'صفحة {n}',
      open: 'افتح الملف',
      yourAnswer: 'إجابتك',
      rightAnswer: 'الصح',
      stat: '{a} تظليل · {b} ملاحظة · {c} تسجيل · {d} يتصلّح',
      clip: 'تسجيل {n}',
      notesOf: '{n} على الملف ده',
      empty: 'المادة دي مفيهاش ملفات على الموقع.',
      back2: 'ارجع للمادة',
      load: 'بقرا علاماتك…'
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
  const slugFromUrl = () => new URLSearchParams(location.search).get('s') || '';
  const fileKey = (f) => (f.local && f.view ? f.view : f.id);
  function readerUrl(f, page) {
    if (!f.openUrl) return '';
    const u = f.openUrl;
    return u + (u.indexOf('?') >= 0 ? '&' : '?')
      + 'id=' + encodeURIComponent(fileKey(f))
      + '&s=' + encodeURIComponent(f.subject || '')
      + (page ? '&p=' + encodeURIComponent(page) : '');
  }

  /* the clips live in the device's own store, the same one the reader writes to */
  function openDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('ph-voice', 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('clips')) r.result.createObjectStore('clips'); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function getClip(id) {
    const db = await openDb();
    return new Promise((res, rej) => {
      const tx = db.transaction('clips', 'readonly');
      const req = tx.objectStore('clips').get(id);
      tx.oncomplete = () => res(req.result || null);
      tx.onerror = () => rej(tx.error);
    });
  }

  /* A question belongs to a lecture, and a lecture belongs to a subject. The
     quiz keeps the lecture slug on a mistake and the mock exam keeps both, so
     the subject is resolved through the study index instead of guessing. */
  let LECT2SUBJ = null;
  function lectureMap() {
    if (LECT2SUBJ) return LECT2SUBJ;
    LECT2SUBJ = {};
    try {
      (STUDY_INDEX.subjects || []).forEach((sub) => {
        (sub.lectures || []).forEach((l) => { if (l.slug) LECT2SUBJ[l.slug] = sub.slug; });
      });
    } catch (e) {}
    return LECT2SUBJ;
  }
  function mistakesOf(slug) {
    let st = null;
    try { st = JSON.parse(localStorage.getItem('ph.study.v1') || 'null'); } catch (e) { st = null; }
    const all = (st && st.mistakes) || {};
    const map = lectureMap();
    return Object.keys(all).map((k) => all[k]).filter((m) => m && (
      m.slug === slug || m.subjectSlug === slug || map[m.slug] === slug
    ));
  }

  let lib = null;
  let STUDY_INDEX = {};
  let started = false;

  async function boot() {
    const wrap = $('[data-review]');
    if (wrap) wrap.innerHTML = `<p class="note-line">${esc(t('load'))}</p>`;
    try {
      lib = await fetch('/data/library.json', { cache: 'no-store' }).then((r) => r.json());
    } catch (e) { lib = null; }
    try {
      STUDY_INDEX = await fetch('/data/study/index.json', { cache: 'no-store' }).then((r) => r.json());
    } catch (e) { STUDY_INDEX = {}; }
    started = true;
    render();
  }

  function render() {
    if (!started || !lib) return;
    const slug = slugFromUrl() || ((lib.subjects.find((s) => s.fileCount) || {}).slug || '');
    const subject = lib.subjects.find((s) => s.slug === slug);
    const files = lib.files.filter((f) => f.subject === slug);
    const name = subject ? (lang() === 'en' ? subject.name : (subject.nameAr || subject.name)) : '';

    $('[data-rv-h1]').textContent = t('h1');
    $('[data-rv-crumb]').textContent = name;
    $('[data-rv-sub]').textContent = t('sub', { s: name });
    $('[data-rv-back]').textContent = t('back');
    document.title = t('h1') + ' · ' + (name || 'PHARMA HUB');

    const rows = files.map((f) => ({ file: f, marks: S ? S.marks(fileKey(f)) : [] }));
    const marks = rows.reduce((a, r) => a.concat(r.marks), []);
    const written = marks.filter((m) => m.note).length;
    const clips = marks.filter((m) => m.audio);
    const mis = mistakesOf(slug);

    $('[data-rv-stats]').innerHTML = `<span class="rv-chip">${esc(t('stat', {
      a: marks.length - clips.length, b: written, c: clips.length, d: mis.length
    }))}</span>`;

    const wrap = $('[data-review]');
    if (!files.length) {
      wrap.innerHTML = `<div class="empty"><span class="empty-icon">${window.PH ? window.PH.icon('folder') : ''}</span>
          <h3>${esc(t('empty'))}</h3>
          <div class="empty-actions"><a class="btn btn-sm" href="/subjects">${esc(t('back'))}</a></div></div>`;
      return;
    }

    const hlRows = rows.filter((r) => r.marks.some((m) => !m.audio || m.text || m.note));
    const hlHtml = hlRows.length
      ? hlRows.map((r) => {
        const items = r.marks.filter((m) => m.text || m.note).sort((a, b) => a.page - b.page);
        if (!items.length) return '';
        const link = readerUrl(r.file);
        return `<div class="rv-file">
            <div class="rv-file-head">
              <h3>${esc(r.file.name)}</h3>
              <a class="rv-open" href="${esc(link)}">${esc(t('open'))}</a>
            </div>
            <ul class="rv-list">
              ${items.map((m) => `<li class="rv-item">
                  <a class="rv-page" href="${esc(readerUrl(r.file, m.page))}">${esc(t('page', { n: m.page }))}</a>
                  ${m.text ? `<p class="rv-quote">${esc(m.text)}</p>` : ''}
                  ${m.note ? `<p class="rv-note">${esc(m.note)}</p>` : ''}
                </li>`).join('')}
            </ul>
          </div>`;
      }).join('')
      : `<p class="note-line">${esc(t('noneHighlights'))}</p>`;

    const clipHtml = clips.length
      ? `<ul class="rv-list">${clips.sort((a, b) => a.page - b.page).map((m, i) => {
        const f = files.find((x) => S.marks(fileKey(x)).some((y) => y.id === m.id)) || {};
        return `<li class="rv-item">
            <a class="rv-page" href="${esc(readerUrl(f, m.page))}">${esc(t('page', { n: m.page }))}</a>
            <div class="rv-clip">
              <audio controls preload="none" data-clip="${esc(m.audio)}"></audio>
              <span class="rv-dur">${esc(t('clip', { n: i + 1 }))}${f.name ? ' · ' + esc(f.name) : ''}</span>
            </div>
            ${m.text ? `<p class="rv-quote">${esc(m.text)}</p>` : ''}
          </li>`;
      }).join('')}</ul>`
      : `<p class="note-line">${esc(t('noneVoice'))}</p>`;

    const wrongHtml = mis.length
      ? `<ul class="rv-list">${mis.map((m) => `<li class="rv-item">
            <p class="rv-q" dir="auto">${esc(m.q)}</p>
            <p class="rv-ans"><span>${esc(t('rightAnswer'))}</span> <b dir="auto">${esc((m.c && m.c[m.a]) || '')}</b></p>
            ${m.chosen != null && m.c ? `<p class="rv-ans is-bad"><span>${esc(t('yourAnswer'))}</span> <b dir="auto">${esc(m.c[m.chosen] || '')}</b></p>` : ''}
            ${m.w ? `<p class="rv-why" dir="auto">${esc(m.w)}</p>` : ''}
            <p class="rv-src">${esc(m.title || '')}${m.p ? ' · ' + esc(t('page', { n: m.p })) : ''}</p>
          </li>`).join('')}</ul>`
      : `<p class="note-line">${esc(t('noneWrong'))}</p>`;

    wrap.innerHTML = `
      <div class="rv-block">
        <h2>${esc(t('highlights'))} <span class="rv-count">${hlRows.reduce((a, r) => a + r.marks.filter((m) => m.text || m.note).length, 0)}</span></h2>
        ${hlHtml}
      </div>
      <div class="rv-block">
        <h2>${esc(t('voice'))} <span class="rv-count">${clips.length}</span></h2>
        ${clipHtml}
      </div>
      <div class="rv-block">
        <h2>${esc(t('wrong'))} <span class="rv-count">${mis.length}</span></h2>
        ${wrongHtml}
      </div>
      <p class="rv-back"><a class="btn btn-sm" href="/subject?s=${encodeURIComponent(slug)}">${esc(t('back2'))}</a></p>`;

    $$('audio[data-clip]', wrap).forEach((a) => {
      getClip(a.dataset.clip).then((blob) => { if (blob) a.src = URL.createObjectURL(blob); }).catch(() => {});
    });
  }

  document.addEventListener('ph:lang', render);
  document.addEventListener('ph:data', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
