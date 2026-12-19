/* PHARMA HUB — progress card
   A 1080x1920 story image, drawn on the device with the browser's canvas from
   the progress already saved here. Nothing is uploaded and nothing leaves the
   phone: the download is a local file he can post himself. */

const CARD = (() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'ar';
  const isAr = () => lang() === 'ar';
  const store = () => window.PH_STORE || null;

  const W = 1080;
  const H = 1920;

  const STR = {
    en: {
      'c.eyebrow': 'Progress card',
      'c.h1': 'Your progress, ready to post.',
      'c.lead': 'A story-size image of how far you are in a subject, drawn here on your phone from your own progress. Download it and post it.',
      'c.pick': 'Pick a subject',
      'c.download': 'Download the image',
      'c.note': '1080 × 1920, story size. Nothing is uploaded.',
      'c.files': '{a} of {b} files finished',
      'c.none': 'No files on the site for this subject yet.',
      'c.preview': 'Preview',
      'c.brand': 'PHARMA HUB',
      'c.name': 'Abdallah Farid',
      'c.made': 'Saved on this device',
      'c.cardDone': 'Files finished',
      'c.cardLeft': '{n} files left',
      'c.cardAll': 'Every file finished',
      'c.saveFail': 'The download did not start. Press and hold the image to save it.'
    },
    ar: {
      'c.eyebrow': 'كارت التقدّم',
      'c.h1': 'تقدّمك في صورة جاهزة للنشر.',
      'c.lead': 'صورة بمقاس الستوري بتبيّن وصلت فين في المادة، بتترسم على موبايلك من تقدّمك إنت. نزّلها وانزلها على حسابك.',
      'c.pick': 'اختار مادة',
      'c.download': 'نزّل الصورة',
      'c.note': 'مقاس 1080 × 1920، مقاس الستوري. مفيش أي حاجة بتترفع على النت.',
      'c.files': 'خلصت {a} من {b} ملف',
      'c.none': 'المادة دي مفيهاش ملفات على الموقع لسه.',
      'c.preview': 'معاينة',
      'c.brand': 'PHARMA HUB',
      'c.name': 'Abdallah Farid',
      'c.made': 'محفوظ على الجهاز ده',
      'c.cardDone': 'ملف خلصته',
      'c.cardLeft': 'فاضل {n} ملف',
      'c.cardAll': 'خلصت كل الملفات',
      'c.saveFail': 'التنزيل مابدأش. اضغط مطوّل على الصورة وحمّلها.'
    }
  };

  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  let lib = null;
  let current = null;
  let progress = { done: 0, total: 0, pct: 0 };
  let emblem = null;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadImage(src) {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });
  }

  function readProgress(slug) {
    const s = store();
    const files = (lib.files || []).filter((f) => f.subject === slug);
    const done = s ? files.filter((f) => s.isDone(f.id)).length : 0;
    return { done, total: files.length, pct: files.length ? Math.round((done / files.length) * 100) : 0 };
  }

  function fmtToday() {
    try {
      return new Intl.DateTimeFormat(isAr() ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    } catch (e) { return new Date().toDateString(); }
  }

  async function draw() {
    const cv = $('[data-card-canvas]');
    if (!cv || !current) return;
    await document.fonts.ready.catch(() => {});
    const ctx = cv.getContext('2d');
    const sub = (lib.subjects || []).find((s) => s.slug === current) || {};
    const nameAr = sub.nameAr || sub.name || '';
    const nameEn = sub.name || '';

    // background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070C18');
    bg.addColorStop(0.55, '#0A1124');
    bg.addColorStop(1, '#0B0F22');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow1 = ctx.createRadialGradient(140, 120, 0, 140, 120, 760);
    glow1.addColorStop(0, 'rgba(0,229,255,0.28)');
    glow1.addColorStop(1, 'rgba(0,229,255,0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(W - 80, H - 120, 0, W - 80, H - 120, 820);
    glow2.addColorStop(0, 'rgba(168,85,247,0.26)');
    glow2.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    // frame
    ctx.strokeStyle = 'rgba(140,170,255,0.16)';
    ctx.lineWidth = 3;
    roundRect(ctx, 40, 40, W - 80, H - 80, 44);
    ctx.stroke();

    // brand row
    if (emblem) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(148, 168, 62, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(emblem, 86, 106, 124, 124);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(148, 168, 62, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,229,255,0.35)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    ctx.fillStyle = '#EAF2FF';
    ctx.font = '700 54px Sora, system-ui, sans-serif';
    ctx.fillText('PHARMA HUB', 236, 172);
    ctx.fillStyle = '#7FE9FF';
    ctx.font = '600 34px Cairo, system-ui, sans-serif';
    const nameW = ctx.measureText('Abdallah Farid').width;
    ctx.save();
    ctx.beginPath();
    const nx = 226, ny = 190, nw = nameW + 30, nh = 44;
    const nr = nh / 2;
    ctx.moveTo(nx + nr, ny);
    ctx.arcTo(nx + nw, ny, nx + nw, ny + nh, nr);
    ctx.arcTo(nx + nw, ny + nh, nx, ny + nh, nr);
    ctx.arcTo(nx, ny + nh, nx, ny, nr);
    ctx.arcTo(nx, ny, nx + nw, ny, nr);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(0,229,255,0.55)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0,229,255,0.55)';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();
    ctx.fillText('Abdallah Farid', 241, 220);

    // subject
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 84px Cairo, system-ui, sans-serif';
    ctx.fillText(nameAr, W / 2, 640);
    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(190,205,235,0.72)';
    ctx.font = '400 40px Sora, system-ui, sans-serif';
    ctx.fillText(nameEn, W / 2, 706);

    // the number
    const grad = ctx.createLinearGradient(180, 0, W - 180, 0);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.55, '#A855F7');
    grad.addColorStop(1, '#FF6BD6');
    ctx.fillStyle = grad;
    ctx.font = '700 300px Sora, system-ui, sans-serif';
    ctx.fillText(progress.pct + '%', W / 2, 1050);

    ctx.fillStyle = 'rgba(220,232,255,0.92)';
    ctx.direction = isAr() ? 'rtl' : 'ltr';
    ctx.font = '600 46px Cairo, system-ui, sans-serif';
    ctx.fillText(t('c.files', { a: progress.done, b: progress.total }), W / 2, 1160);

    // bar
    const barW = 800, barH = 28, barX = (W - barW) / 2, barY = 1240;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    roundRect(ctx, barX, barY, barW, barH, 14);
    ctx.fill();
    if (progress.pct > 0) {
      const fillW = Math.max(28, (barW * progress.pct) / 100);
      const bg2 = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      bg2.addColorStop(0, '#00E5FF');
      bg2.addColorStop(1, '#A855F7');
      ctx.fillStyle = bg2;
      roundRect(ctx, barX, barY, fillW, barH, 14);
      ctx.fill();
    }

    // left / done line
    ctx.fillStyle = 'rgba(170,190,225,0.8)';
    ctx.font = '500 38px Cairo, system-ui, sans-serif';
    const left = progress.total - progress.done;
    ctx.fillText(progress.pct === 100 && progress.total ? t('c.cardAll') : t('c.cardLeft', { n: left }), W / 2, 1350);

    // footer
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(140,165,210,0.75)';
    ctx.font = '400 30px Sora, system-ui, sans-serif';
    ctx.fillText('pharma-hub.pages.dev', W / 2, H - 190);
    ctx.font = '400 30px Cairo, system-ui, sans-serif';
    ctx.direction = isAr() ? 'rtl' : 'ltr';
    ctx.fillText(fmtToday(), W / 2, H - 130);
  }

  function chips() {
    const wrap = $('[data-card-picker]');
    if (!wrap) return;
    wrap.innerHTML = (lib.subjects || []).filter((s) => s.fileCount > 0).map((s) => {
      const p = readProgress(s.slug);
      return `<a class="chip${current === s.slug ? ' is-on' : ''}" href="/card?s=${encodeURIComponent(s.slug)}">
          ${esc(isAr() && s.nameAr ? s.nameAr : s.name)}<b>${p.pct}%</b>
        </a>`;
    }).join('');
  }

  function download() {
    const cv = $('[data-card-canvas]');
    if (!cv) return;
    try {
      cv.toBlob((blob) => {
        if (!blob) { app().toast(t('c.saveFail')); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pharma-hub-' + (current || 'progress') + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }, 'image/png');
    } catch (e) {
      app().toast(t('c.saveFail'));
    }
  }

  async function drawAll() {
    const [l, img] = await Promise.all([
      fetch('data/library.json').then((r) => (r.ok ? r.json() : { subjects: [], files: [] })),
      loadImage('assets/img/faculty-emblem.png')
    ]);
    lib = l;
    emblem = img;
    const withFiles = (lib.subjects || []).filter((s) => s.fileCount > 0);
    current = new URLSearchParams(location.search).get('s') || (withFiles[0] && withFiles[0].slug) || '';
    progress = readProgress(current);

    $('[data-c="eyebrow"]').textContent = t('c.eyebrow');
    $('[data-c="h1"]').textContent = t('c.h1');
    $('[data-c="lead"]').textContent = t('c.lead');
    $('[data-c="pick"]').textContent = t('c.pick');
    $('[data-c="note"]').textContent = t('c.note');
    $('[data-c="preview"]').textContent = t('c.preview');
    const btn = $('[data-card-download]');
    if (btn) btn.querySelector('span').textContent = t('c.download');
    chips();
    const sub = (lib.subjects || []).find((s) => s.slug === current);
    document.title = (sub ? (isAr() && sub.nameAr ? sub.nameAr : sub.name) : t('c.eyebrow')) + ' · PHARMA HUB';
    await draw();
  }

  function boot() {
    if (!$('[data-card-canvas]')) return;
    const btn = $('[data-card-download]');
    if (btn) btn.addEventListener('click', download);
    document.addEventListener('ph:lang', drawAll);
    document.addEventListener('ph:data', () => { if (lib) { progress = readProgress(current); draw(); } });
    drawAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { draw: drawAll };
})();
