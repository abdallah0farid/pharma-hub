/* PHARMA HUB — grade calculator
   His own rule, applied to the subjects on the exam schedule:
   Organic, Analytical and Medicinal Plants are out of 150 and pass at 90;
   every other subject is out of 50 and passes at 60%, so 30.
   The average is weighted by each subject's total, because the two groups sit
   together. Marks live in this browser only (localStorage), like the rest. */

const GRADES = (() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'ar';
  const isAr = () => lang() === 'ar';
  const store = () => window.PH_STORE || null;

  /* the three he named, and the 50-mark group for everything else */
  const RULE_150 = { total: 150, pass: 90 };
  const RULE_50 = { total: 50, pass: 30 };
  const NAMED = ['organic-chemistry-1', 'analytical-chemistry-1', 'medicinal-plants-1'];

  const STR = {
    en: {
      'g.eyebrow': 'Grade calculator',
      'g.h1': 'Know your average, and what you still need.',
      'g.lead': 'Put your mark in each subject. The average is weighted by each subject\'s total, because the 150-mark and 50-mark subjects sit together. Everything stays on this device: no account, nothing sent anywhere.',
      'g.subjects': 'Subjects',
      'g.rule': 'Organic, Analytical and Medicinal Plants are out of 150 and pass at 90. The rest are out of 50 and pass at 60%, so 30.',
      'g.note': 'The average is the total of your marks over the total marks of the subjects you filled in. It is not an official faculty result.',
      'g.avg': 'Weighted average',
      'g.entered': 'Marks entered',
      'g.passed': 'Subjects passed',
      'g.need': 'Marks still needed to pass everything',
      'g.yourMark': 'Your mark',
      'g.total': 'out of {t} · pass {p}',
      'g.pass': 'Pass',
      'g.fail': 'Below the pass mark',
      'g.needN': '{n} more marks to pass',
      'g.overN': 'Passed by {n} marks',
      'g.none': 'No mark yet',
      'g.clear': 'Clear this mark',
      'g.count': '{n} of {m} subjects have a mark',
      'g.pct': '{n}%'
    },
    ar: {
      'g.eyebrow': 'حاسبة الدرجات',
      'g.h1': 'اعرف معدلك، ومحتاج كام.',
      'g.lead': 'تدخّل درجتك في كل مادة. المعدل موزون بدرجة كل مادة، لأن في مواد من 150 ومواد من 50. كل حاجة بتتحفظ على الجهاز ده بس: مفيش حساب ولا حاجة بتتبعت لأي مكان.',
      'g.subjects': 'المواد',
      'g.rule': 'Organic و Analytical و Medicinal Plants من 150 والنجاح 90. والباقي من 50 والنجاح 60% يعني 30.',
      'g.note': 'المعدل ده مجموع درجاتك على مجموع درجات المواد اللي دخلت درجاتها، مش تقدير رسمي من الكلية.',
      'g.avg': 'المعدل الموزون',
      'g.entered': 'مواد دخلت درجاتها',
      'g.passed': 'مواد ناجح فيها',
      'g.need': 'محتاج كام درجة للنجاح في كل المواد',
      'g.yourMark': 'درجتك',
      'g.total': 'من {t} · النجاح {p}',
      'g.pass': 'ناجح',
      'g.fail': 'أقل من النجاح',
      'g.needN': 'محتاج {n} درجة كمان للنجاح',
      'g.overN': 'عدّيت النجاح بـ {n} درجة',
      'g.none': 'مفيش درجة لسه',
      'g.clear': 'امسح الدرجة',
      'g.count': '{n} من {m} مادة فيها درجة',
      'g.pct': '{n}%'
    }
  };

  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  const num = (n) => {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : String(r);
  };

  let rows = [];
  const marks = () => {
    const S = store();
    return S ? S.allGrades() : {};
  };

  async function loadRows() {
    if (rows.length) return rows;
    const [ex, lib] = await Promise.all([
      fetch('data/exams.json').then((r) => (r.ok ? r.json() : { exams: [] })).catch(() => ({ exams: [] })),
      fetch('data/library.json').then((r) => (r.ok ? r.json() : { subjects: [] })).catch(() => ({ subjects: [] }))
    ]);
    rows = (ex.exams || []).map((e) => {
      const sub = (lib.subjects || []).find((s) => s.slug === e.subject) || {};
      const rule = NAMED.indexOf(e.subject) >= 0 ? RULE_150 : RULE_50;
      return {
        slug: e.subject,
        name: e.name || e.short || e.subject,
        nameAr: sub.nameAr || '',
        code: e.code || '',
        date: e.date || '',
        total: rule.total,
        pass: rule.pass
      };
    });
    return rows;
  }

  function totals() {
    const m = marks();
    let sumMarks = 0, sumWeights = 0, entered = 0, passed = 0, needed = 0;
    rows.forEach((r) => {
      const v = typeof m[r.slug] === 'number' ? m[r.slug] : null;
      if (v !== null) {
        entered += 1;
        sumMarks += Math.min(v, r.total);
        sumWeights += r.total;
        if (v >= r.pass) passed += 1;
      }
      needed += Math.max(0, r.pass - (v === null ? 0 : Math.min(v, r.total)));
    });
    const avg = sumWeights ? (sumMarks / sumWeights) * 100 : null;
    return { sumMarks, sumWeights, entered, passed, needed, avg };
  }

  function summaryHtml() {
    const s = totals();
    const tiles = [
      [t('g.entered'), s.entered + ' / ' + rows.length],
      [t('g.passed'), String(s.passed)],
      [t('g.need'), num(s.needed)]
    ];
    return `<div class="grade-summary">
        <div class="grade-avg"><b>${s.avg === null ? '—' : t('g.pct', { n: num(s.avg) })}</b><span>${esc(t('g.avg'))}</span></div>
        <div class="grade-tiles">
          ${tiles.map((x) => `<div><b>${esc(x[1])}</b><span>${esc(x[0])}</span></div>`).join('')}
        </div>
        <p class="grade-note" style="margin:0">${esc(t('g.count', { n: s.entered, m: rows.length }))}</p>
      </div>`;
  }

  function stateHtml(r) {
    const m = marks();
    const v = typeof m[r.slug] === 'number' ? Math.min(m[r.slug], r.total) : null;
    if (v === null) return `<span class="grade-state-note">${esc(t('g.none'))}</span>`;
    const ok = v >= r.pass;
    const gap = Math.abs(r.pass - v);
    const chip = `<span class="${ok ? 'chip-pass' : 'chip-fail'}">${esc(t(ok ? 'g.pass' : 'g.fail'))}</span>`;
    const pctTxt = `<span>${esc(t('g.pct', { n: num((v / r.total) * 100) }))}</span>`;
    const line = ok ? t('g.overN', { n: num(gap) }) : t('g.needN', { n: num(gap) });
    return `${chip}${pctTxt}<span>${esc(line)}</span>`;
  }

  function rowHtml(r) {
    const m = marks();
    const v = typeof m[r.slug] === 'number' ? Math.min(m[r.slug], r.total) : null;
    const ok = v !== null && v >= r.pass;
    const main = isAr() && r.nameAr ? r.nameAr : r.name;
    const small = isAr() ? (r.nameAr ? r.name : '') : (r.nameAr || '');
    return `<div class="grade-row ${v === null ? '' : ok ? 'is-pass' : 'is-fail'}" data-row="${esc(r.slug)}">
        <div class="grade-head">
          <div><b>${esc(main)}</b>${small ? `<span class="grade-ar">${esc(small)}</span>` : ''}</div>
          <span class="grade-total">${esc(t('g.total', { t: r.total, p: r.pass }))}</span>
        </div>
        <div class="grade-input">
          <input class="field" type="number" inputmode="decimal" min="0" max="${r.total}" step="0.5"
                 data-grade="${esc(r.slug)}" value="${v === null ? '' : v}"
                 placeholder="${esc(t('g.yourMark'))}" aria-label="${esc(t('g.yourMark') + ' — ' + main)}" />
          <span class="grade-of">/ ${r.total}</span>
          ${v === null ? '' : `<button class="fav-btn" type="button" data-grade-clear="${esc(r.slug)}" aria-label="${esc(t('g.clear'))}" title="${esc(t('g.clear'))}">${app() ? app().icon('close') : '×'}</button>`}
        </div>
        <div class="grade-state" data-state="${esc(r.slug)}">${stateHtml(r)}</div>
      </div>`;
  }

  function draw() {
    const list = $('[data-grade-list]');
    if (!list || !rows.length) return;
    $('[data-grade-summary]').innerHTML = summaryHtml();
    list.innerHTML = rows.map(rowHtml).join('');
    const setTxt = (sel, key) => { const el = $(sel); if (el) el.textContent = t(key); };
    setTxt('[data-g="eyebrow"]', 'g.eyebrow');
    setTxt('[data-g="h1"]', 'g.h1');
    setTxt('[data-g="lead"]', 'g.lead');
    setTxt('[data-g="subjects"]', 'g.subjects');
    setTxt('[data-g="rule"]', 'g.rule');
    setTxt('[data-g="note"]', 'g.note');
  }

  function refresh(slug) {
    const row = $('[data-row="' + slug + '"]');
    if (row) {
      const r = rows.find((x) => x.slug === slug);
      const wrap = row.parentNode;
      const tmp = document.createElement('div');
      tmp.innerHTML = rowHtml(r);
      const fresh = tmp.firstElementChild;
      wrap.replaceChild(fresh, row);
    }
    $('[data-grade-summary]').innerHTML = summaryHtml();
  }

  function clampInput(inp) {
    const max = Number(inp.getAttribute('max')) || 0;
    let v = inp.value;
    if (v === '') return '';
    let n = Number(v);
    if (!isFinite(n)) return '';
    if (n < 0) n = 0;
    if (n > max) n = max;
    return n;
  }

  function wire() {
    document.addEventListener('input', (e) => {
      const inp = e.target.closest ? e.target.closest('[data-grade]') : null;
      if (!inp) return;
      const S = store();
      if (!S) return;
      const slug = inp.getAttribute('data-grade');
      const v = clampInput(inp);
      if (v !== '' && String(v) !== inp.value) inp.value = String(v);
      S.setGrade(slug, v === '' ? '' : v);
      const row = $('[data-row="' + slug + '"]');
      const state = row ? row.querySelector('[data-state]') : null;
      if (state) {
        const r = rows.find((x) => x.slug === slug);
        state.innerHTML = stateHtml(r);
        const m = marks();
        const val = typeof m[slug] === 'number' ? Math.min(m[slug], r.total) : null;
        row.classList.toggle('is-pass', val !== null && val >= r.pass);
        row.classList.toggle('is-fail', val !== null && val < r.pass);
        const clearBtn = row.querySelector('[data-grade-clear]');
        if (!clearBtn && val !== null) {
          const btn = document.createElement('button');
          btn.className = 'fav-btn';
          btn.type = 'button';
          btn.setAttribute('data-grade-clear', slug);
          btn.setAttribute('aria-label', t('g.clear'));
          btn.title = t('g.clear');
          btn.innerHTML = app() ? app().icon('close') : '×';
          row.querySelector('.grade-input').appendChild(btn);
        }
      }
      $('[data-grade-summary]').innerHTML = summaryHtml();
    });

    document.addEventListener('click', (e) => {
      const clr = e.target.closest ? e.target.closest('[data-grade-clear]') : null;
      if (!clr) return;
      e.preventDefault();
      const S = store();
      if (!S) return;
      const slug = clr.getAttribute('data-grade-clear');
      S.setGrade(slug, '');
      refresh(slug);
    });

    document.addEventListener('ph:lang', draw);
  }

  async function boot() {
    if (!$('[data-grade-list]')) return;
    await loadRows();
    wire();
    draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { boot };
})();
