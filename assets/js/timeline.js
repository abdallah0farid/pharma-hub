/* PHARMA HUB — exam timeline
   The eight finals in order, with the number of days between each two, so the
   long gaps and the tight ones are visible at a glance. Reads the same
   schedule the countdown reads. */

const TIMELINE = (() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'ar';
  const isAr = () => lang() === 'ar';

  const STR = {
    en: {
      'tl.eyebrow': 'Exam timeline',
      'tl.h1': 'Eight exams, and the gaps between them.',
      'tl.lead': 'Every final in order with the days that separate them, so you can put the long gaps to work and watch the short ones.',
      'tl.gap': '{n} days between',
      'tl.gapOne': '1 day between',
      'tl.longest': 'Longest gap',
      'tl.next': 'Next up',
      'tl.started': 'Done',
      'tl.inDays': 'in {n} days',
      'tl.today': 'today',
      'tl.span': 'First to last exam: {n} days',
      'tl.total': '{n} exams · {a} to {b}',
      'tl.note': 'Dates are the faculty schedule pinned to Cairo time. The countdown on the home page reads the same list.'
    },
    ar: {
      'tl.eyebrow': 'تايم لاين الامتحانات',
      'tl.h1': 'تمان امتحانات، والمسافات اللي بينهم.',
      'tl.lead': 'كل امتحان بالترتيب وكام يوم بينه وبين اللي بعده، تعرف منه الفجوات الطويلة تستغلها والقصيرة تاخد بالك منها.',
      'tl.gap': 'بينهم {n} يوم',
      'tl.gapOne': 'بينهم يوم واحد',
      'tl.longest': 'أطول فجوة',
      'tl.next': 'اللي جاي',
      'tl.started': 'خلص',
      'tl.inDays': 'فاضل {n} يوم',
      'tl.today': 'النهاردة',
      'tl.span': 'من أول امتحان لآخره: {n} يوم',
      'tl.total': '{n} امتحان · من {a} لـ {b}',
      'tl.note': 'المواعيد دي جدول الكلية بتوقيت القاهرة، ونفس الجدول اللي بيقرأ منه العدّاد في الرئيسية.'
    }
  };

  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  const dayMs = 86400000;
  const atMidnight = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

  function fmtDate(iso) {
    const d = new Date(iso);
    try {
      return new Intl.DateTimeFormat(isAr() ? 'ar-EG' : 'en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(d);
    } catch (e) {
      return d.toDateString();
    }
  }

  function fmtShort(iso) {
    const d = new Date(iso);
    try {
      return new Intl.DateTimeFormat(isAr() ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  async function draw() {
    const root = $('[data-timeline]');
    if (!root) return;
    const [ex, lib] = await Promise.all([
      fetch('data/exams.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { exams: [] })),
      fetch('data/library.json').then((r) => (r.ok ? r.json() : { subjects: [] })).catch(() => ({ subjects: [] }))
    ]);
    const exams = (ex.exams || []).slice().sort((a, b) => new Date(a.startISO) - new Date(b.startISO));
    const nameOf = (slug) => {
      const s = (lib.subjects || []).find((x) => x.slug === slug) || {};
      return { ar: s.nameAr || '', en: s.name || slug };
    };

    const now = new Date();
    const today = atMidnight(now);
    let longest = { days: -1, i: -1 };
    const gaps = exams.map((e, i) => {
      if (i === 0) return null;
      const d = Math.round((atMidnight(e.startISO) - atMidnight(exams[i - 1].startISO)) / dayMs);
      if (d > longest.days) longest = { days: d, i: i };
      return d;
    });

    const first = exams[0], last = exams[exams.length - 1];
    const span = first ? Math.round((atMidnight(last.startISO) - atMidnight(first.startISO)) / dayMs) : 0;

    const head = $('[data-tl="eyebrow"]');
    if (head) head.textContent = t('tl.eyebrow');
    const h1 = $('[data-tl="h1"]');
    if (h1) h1.textContent = t('tl.h1');
    const lead = $('[data-tl="lead"]');
    if (lead) lead.textContent = t('tl.lead');
    const note = $('[data-tl="note"]');
    if (note) note.textContent = t('tl.note');
    const sum = $('[data-tl="summary"]');
    if (sum) {
      sum.innerHTML = `<div class="tl-sum">
          <div><b>${exams.length}</b><span>${esc(t('tl.total', { n: exams.length, a: fmtShort(first.startISO), b: fmtShort(last.startISO) }))}</span></div>
          <div><b>${span}</b><span>${esc(t('tl.span', { n: span }))}</span></div>
          ${longest.i > 0 ? `<div><b>${longest.days}</b><span>${esc(t('tl.longest'))} · ${esc(nameOf(exams[longest.i].subject).ar || exams[longest.i].name)}</span></div>` : ''}
        </div>`;
    }

    root.innerHTML = exams.map((e, i) => {
      const d = new Date(e.startISO);
      const daysFromNow = Math.round((atMidnight(e.startISO) - today) / dayMs);
      const isNext = daysFromNow >= 0 && exams.slice(0, i).every((p) => atMidnight(p.startISO) < today);
      const nm = nameOf(e.subject);
      const main = isAr() && nm.ar ? nm.ar : nm.en;
      const sub = isAr() ? nm.en : (nm.ar || '');
      const when = daysFromNow > 0 ? t('tl.inDays', { n: daysFromNow })
        : daysFromNow === 0 ? t('tl.today') : t('tl.started');
      return `<div class="tl-item${isNext ? ' is-next' : ''}">
          <span class="tl-dot" aria-hidden="true"></span>
          <div class="tl-card">
            <div class="tl-card-top">
              <p class="tl-date">${esc(fmtDate(e.startISO))} · ${esc(e.start)}–${esc(e.end)}</p>
              ${isNext ? `<span class="tl-chip">${esc(t('tl.next'))}</span>` : `<span class="tl-when">${esc(when)}</span>`}
            </div>
            <h3>${esc(main)}</h3>
            ${sub ? `<p class="tl-sub">${esc(sub)}${e.code ? ' · ' + esc(e.code) : ''}</p>` : ''}
          </div>
        </div>
        ${i < exams.length - 1 ? `<div class="tl-gap${longest.i === i + 1 ? ' is-long' : ''}">
            <span>${esc(gaps[i + 1] === 1 ? t('tl.gapOne') : t('tl.gap', { n: gaps[i + 1] }))}</span>
          </div>` : ''}`;
    }).join('');

    document.title = (isAr() ? 'تايم لاين الامتحانات' : 'Exam timeline') + ' · PHARMA HUB';
  }

  function boot() {
    if (!$('[data-timeline]')) return;
    draw();
    document.addEventListener('ph:lang', draw);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { draw };
})();
