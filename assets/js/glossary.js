/* PHARMA HUB — glossary per subject
   The terms are the ones that actually appear in that subject's own files.
   Every entry was checked against the text of those files before it was added;
   nothing is invented and nothing is padded. The speaker button reads the
   English term aloud with the browser's own voice, so it works offline. */

const GLOSS = (() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'ar';
  const isAr = () => lang() === 'ar';

  const STR = {
    en: {
      'gl.eyebrow': 'Glossary',
      'gl.h1': 'The words your own lectures use.',
      'gl.lead': 'Every term here was taken from that subject\'s own files, with its Arabic meaning beside it. Press the speaker to hear the English word.',
      'gl.pick': 'Pick a subject',
      'gl.search': 'Search a term, in English or Arabic',
      'gl.speak': 'Hear the word',
      'gl.count': '{n} terms',
      'gl.countOne': '1 term',
      'gl.none': 'No term matches that.',
      'gl.empty': 'No terms yet for this subject.',
      'gl.back': 'All subjects',
      'gl.missing': 'No glossary yet for: {list}. Those subjects have no files on the site.',
      'gl.voice': 'This browser has no voice for English. The word is written above it.',
      'gl.opens': 'Open the glossary'
    },
    ar: {
      'gl.eyebrow': 'قاموس المصطلحات',
      'gl.h1': 'المصطلحات اللي محاضراتك بتستخدمها.',
      'gl.lead': 'كل مصطلح هنا مأخوذ من ملفات المادة نفسها، وجنبه معناه بالعربي. دوس على السماعة تسمع الكلمة بالإنجليزي.',
      'gl.pick': 'اختار مادة',
      'gl.search': 'دوّر على مصطلح، بالعربي أو الإنجليزي',
      'gl.speak': 'اسمع الكلمة',
      'gl.count': '{n} مصطلح',
      'gl.countOne': 'مصطلح واحد',
      'gl.none': 'مفيش مصطلح بالاسم ده.',
      'gl.empty': 'مفيش مصطلحات للمادة دي لسه.',
      'gl.back': 'كل المواد',
      'gl.missing': 'مفيش قاموس لسه لـ: {list}. المواد دي مفيهاش ملفات على الموقع.',
      'gl.voice': 'المتصفح ده مفيهوش صوت إنجليزي. الكلمة مكتوبة فوق.',
      'gl.opens': 'افتح القاموس'
    }
  };

  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  let index = [];
  let current = null;
  let query = '';

  async function loadIndex() {
    if (index.length) return index;
    const r = await fetch('data/glossary/index.json', { cache: 'no-cache' });
    index = r.ok ? await r.json() : [];
    return index;
  }

  async function loadSubject(slug) {
    const r = await fetch('data/glossary/' + encodeURIComponent(slug) + '.json', { cache: 'no-cache' });
    if (!r.ok) return null;
    return r.json();
  }

  function speak(text) {
    try {
      if (!('speechSynthesis' in window)) { app().toast(t('gl.voice')); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.92;
      const v = (window.speechSynthesis.getVoices() || []).find((x) => /^en(-|_)?/i.test(x.lang));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (app()) app().toast(t('gl.voice'));
    }
  }

  function headHtml() {
    $('[data-gl="eyebrow"]').textContent = t('gl.eyebrow');
    $('[data-gl="h1"]').textContent = t('gl.h1');
    $('[data-gl="lead"]').textContent = t('gl.lead');
    const inp = $('[data-gl-search]');
    if (inp) inp.setAttribute('placeholder', t('gl.search'));
    const pick = $('[data-gl="pick"]');
    if (pick) pick.textContent = t('gl.pick');
  }

  function chipsHtml() {
    return `<div class="chips gl-chips">${index.map((x) => `
        <a class="chip${current && current.slug === x.slug ? ' is-on' : ''}" href="/glossary?s=${encodeURIComponent(x.slug)}">
          ${esc(isAr() && x.nameAr ? x.nameAr : x.name)}<b>${x.count}</b>
        </a>`).join('')}</div>`;
  }

  function listHtml() {
    const wrap = $('[data-gl-list]');
    if (!wrap) return;
    if (!current) { wrap.innerHTML = ''; return; }
    const q = query.trim().toLowerCase();
    const terms = current.terms.filter((x) => !q
      || x.t.toLowerCase().includes(q) || String(x.ar).toLowerCase().includes(q)
      || String(x.d || '').toLowerCase().includes(q));
    const countEl = $('[data-gl-count]');
    if (countEl) {
      countEl.textContent = terms.length === 1 ? t('gl.countOne') : t('gl.count', { n: terms.length });
    }
    if (!terms.length) {
      wrap.innerHTML = `<p class="empty-line">${esc(t('gl.none'))}</p>`;
      return;
    }
    wrap.innerHTML = terms.map((x) => `
      <div class="gloss-row">
        <div class="gloss-main">
          <div class="gloss-top">
            <b class="gloss-term">${esc(x.t)}</b>
            <button class="fav-btn gloss-say" type="button" data-say="${esc(x.t)}" aria-label="${esc(t('gl.speak'))}" title="${esc(t('gl.speak'))}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>
            </button>
          </div>
          <p class="gloss-ar" lang="ar" dir="rtl">${esc(x.ar)}</p>
          ${x.d ? `<p class="gloss-def">${esc(x.d)}</p>` : ''}
        </div>
      </div>`).join('');
  }

  async function draw() {
    await loadIndex();
    const slug = new URLSearchParams(location.search).get('s') || '';
    if (slug) {
      current = await loadSubject(slug);
      if (!current) {
        const first = index[0];
        if (first) { location.replace('/glossary?s=' + encodeURIComponent(first.slug)); return; }
      }
    }
    headHtml();
    const pickWrap = $('[data-gl-picker]');
    if (pickWrap) pickWrap.innerHTML = chipsHtml();
    const searchWrap = $('[data-gl-searchwrap]');
    if (searchWrap) searchWrap.hidden = !current;
    listHtml();
    const title = current ? (isAr() && current.nameAr ? current.nameAr : current.name) : t('gl.eyebrow');
    document.title = title + ' · PHARMA HUB';
  }

  function wire() {
    const inp = $('[data-gl-search]');
    if (inp) {
      inp.addEventListener('input', () => { query = inp.value; listHtml(); });
    }
    document.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('[data-say]') : null;
      if (!b) return;
      e.preventDefault();
      speak(b.getAttribute('data-say'));
      b.classList.add('is-on');
      setTimeout(() => b.classList.remove('is-on'), 700);
    });
    document.addEventListener('ph:lang', () => { headHtml(); const p = $('[data-gl-picker]'); if (p) p.innerHTML = chipsHtml(); listHtml(); });
  }

  async function boot() {
    if (!$('[data-gl-list]')) return;
    wire();
    await draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { draw };
})();
