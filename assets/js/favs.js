/* PHARMA HUB — favourite files
   The star lives on every file row (subject pages, latest uploads, search).
   This page collects the starred files, grouped by subject, on this device. */

const FAVS = (() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'ar';
  const isAr = () => lang() === 'ar';
  const store = () => window.PH_STORE || null;

  const STR = {
    en: {
      'f.eyebrow': 'Favourites',
      'f.h1': 'The files you starred.',
      'f.lead': 'A star on any file puts it here. Saved on this device only: no account, nothing leaves the phone.',
      'f.count': '{n} files starred',
      'f.countOne': '1 file starred',
      'f.countNone': 'No starred files yet',
      'f.emptyTitle': 'Nothing starred yet',
      'f.emptyBody': 'Open a subject and tap the star beside any file. It shows up here, and stays until you take it off.',
      'f.emptyCta': 'Browse subjects',
      'f.groupN': '· {n} files'
    },
    ar: {
      'f.eyebrow': 'الملفات المفضلة',
      'f.h1': 'الملفات اللي حطيت عليها نجمة.',
      'f.lead': 'أي ملف تدوس على النجمة بتاعته بيظهر هنا. محفوظ على الجهاز ده بس: مفيش حساب ولا حاجة بتطلع من الموبايل.',
      'f.count': '{n} ملف في المفضلة',
      'f.countOne': 'ملف واحد في المفضلة',
      'f.countNone': 'مفيش ملفات في المفضلة لسه',
      'f.emptyTitle': 'مفيش ملفات في المفضلة لسه',
      'f.emptyBody': 'افتح أي مادة ودوس على النجمة اللي جنب الملف. هيظهر هنا، ويفضل لحد ما تشيلها.',
      'f.emptyCta': 'اتفرج على المواد',
      'f.groupN': '· {n} ملف'
    }
  };

  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  async function draw() {
    const root = $('[data-fav-list]');
    if (!root) return;
    const P = app();
    if (!P) return;

    $('[data-f="eyebrow"]').textContent = t('f.eyebrow');
    $('[data-f="h1"]').textContent = t('f.h1');
    $('[data-f="lead"]').textContent = t('f.lead');

    const lib = await P.loadLib();
    await P.loadStudyIndex();
    const S = store();
    const ids = S ? S.favIds() : [];
    const files = ids.map((id) => (lib.files || []).find((f) => f.id === id)).filter(Boolean);

    const countEl = $('[data-f="count"]');
    if (countEl) {
      countEl.textContent = files.length === 0 ? t('f.countNone')
        : files.length === 1 ? t('f.countOne') : t('f.count', { n: files.length });
    }

    if (!files.length) {
      root.innerHTML = `<div class="empty">
          <span class="empty-icon">${P.icon('star')}</span>
          <h3>${esc(t('f.emptyTitle'))}</h3>
          <p>${esc(t('f.emptyBody'))}</p>
          <div class="empty-actions"><a class="btn btn-primary" href="/subjects">${esc(t('f.emptyCta'))}</a></div>
        </div>`;
      return;
    }

    const bySubject = new Map();
    files.forEach((f) => {
      const k = f.subject || '';
      if (!bySubject.has(k)) bySubject.set(k, []);
      bySubject.get(k).push(f);
    });

    const order = (lib.subjects || []).map((s) => s.slug).filter((sl) => bySubject.has(sl));
    bySubject.forEach((_v, k) => { if (order.indexOf(k) < 0) order.push(k); });

    root.innerHTML = order.map((slug) => {
      const sub = (lib.subjects || []).find((s) => s.slug === slug) || { name: slug, nameAr: '' };
      const list = bySubject.get(slug) || [];
      const name = isAr() && sub.nameAr ? sub.nameAr : sub.name;
      return `<div class="fav-group">
          <h3>${esc(name)}<span>${esc(t('f.groupN', { n: list.length }))}</span></h3>
          <div class="file-list">${list.map((f) => P.fileRow(f)).join('')}</div>
        </div>`;
    }).join('');
  }

  function boot() {
    if (!$('[data-fav-list]')) return;
    draw();
    document.addEventListener('ph:lang', draw);
    document.addEventListener('ph:favs', draw);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { draw };
})();
