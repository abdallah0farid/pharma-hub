/* مركز التحكم: كل رقم في الموقع في مكان واحد.

   The page is the site's own dashboard. It reads the same data files the site
   reads (library, decks, quizzes, cards, study index, glossary, search index)
   and the one number that lives on the server (the visit counter in D1). It
   never invents a number: anything it cannot fetch is shown as "—" with the
   reason, and anything measured in this browser is labelled as such. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var state = {
    library: null, study: null, glossary: null, search: null, visits: null, index: null,
    decks: [], quizzes: {}, cards: {}, health: null, loadedAt: null
  };

  var T = {
    ar: {
      loading: 'بتحميل الأرقام…',
      ready: 'الأرقام محدّثة',
      files: 'ملف', subjects: 'مادة', size: 'الحجم', pages: 'صفحة',
      lectures: 'محاضرة مسجّلة', slides: 'سلايد', narration: 'شرح عربي',
      original: 'صوت الدكتور', questions: 'سؤال', cards: 'فلاش كارد', mindmaps: 'خريطة ذهنية',
      terms: 'مصطلح', docs: 'مستند بحث', visits: 'فتح للموقع',
      minutes: 'دقيقة', seconds: 'ثانية', none: 'مفيش', na: '—'
    }
  };

  /* ------------------------------- helpers ------------------------------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function num(n) {
    if (n == null || isNaN(n)) return '—';
    return Number(n).toLocaleString('en-US');
  }

  function mb(bytes) {
    if (!bytes) return '0 MB';
    var m = bytes / (1024 * 1024);
    return (m >= 100 ? m.toFixed(0) : m.toFixed(1)) + ' MB';
  }

  function mins(seconds) {
    if (!seconds) return '0';
    return (seconds / 60).toFixed(1);
  }

  function mmss(seconds) {
    if (!seconds) return '—';
    var s = Math.round(seconds);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  async function getJSON(url) {
    try {
      var r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  async function head(url) {
    try {
      var r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      return r.ok;
    } catch (e) { return false; }
  }

  async function pool(items, size, fn) {
    var i = 0, out = new Array(items.length);
    var workers = new Array(Math.min(size, items.length || 1)).fill(0).map(async function () {
      while (i < items.length) {
        var k = i++;
        out[k] = await fn(items[k], k);
      }
    });
    await Promise.all(workers);
    return out;
  }

  /* -------------------------------- data -------------------------------- */

  async function load() {
    var lib = await getJSON('/data/library.json');
    var study = await getJSON('/data/study/index.json');
    var glossary = await getJSON('/data/glossary.json');
    var search = await getJSON('/data/search-index.json');
    var visits = await getJSON('/api/visits');
    var index = await getJSON('/data/admin-index.json');

    try {
      var swr = await fetch('/sw.js', { cache: 'no-store' });
      var swt = await swr.text();
      var m = swt.match(/pharma-hub-v\d+/);
      if (m) window.__SW_VERSION = m[0];
    } catch (e) {}

    var slugs = [];
    ((lib && lib.files) || []).forEach(function (f) {
      (f.derived || []).forEach(function (d) {
        if (d.deck && slugs.indexOf(d.deck) === -1) slugs.push(d.deck);
      });
    });

    var decks = [];
    await pool(slugs, 4, async function (slug) {
      var d = await getJSON('/data/decks/' + encodeURIComponent(slug) + '.json');
      if (d) decks.push(d);
    });
    decks.sort(function (a, b) { return String(a.slug).localeCompare(String(b.slug)); });

    /* every quiz and card file that exists on disk, from the index the build
       writes (the browser cannot list a directory) */
    var all = slugs.slice();
    ((study && study.subjects) || []).forEach(function (sub) {
      (sub.lectures || []).forEach(function (l) {
        if (l.slug && all.indexOf(l.slug) === -1) all.push(l.slug);
      });
    });
    if (index) {
      (index.quizzes || []).concat(index.cards || []).forEach(function (x) {
        if (x.slug && all.indexOf(x.slug) === -1) all.push(x.slug);
      });
    }

    var quizzes = {}, cards = {};
    await pool(all, 4, async function (slug) {
      var q = await getJSON('/data/quizzes/' + encodeURIComponent(slug) + '.json');
      if (q && q.questions) quizzes[slug] = q.questions.length;
      var c = await getJSON('/data/flashcards/' + encodeURIComponent(slug) + '.json');
      if (c && c.cards) cards[slug] = c.cards.length;
    });

    state.library = lib || { files: [], subjects: [], stats: {} };
    state.study = study || { subjects: [], totals: {} };
    state.glossary = glossary || { count: 0, terms: [] };
    state.search = search || {};
    state.visits = visits && typeof visits.count === 'number' ? visits.count : null;
    state.index = index || null;
    state.decks = decks;
    state.quizzes = quizzes;
    state.cards = cards;
    state.loadedAt = new Date();
  }

  /* ------------------------------- numbers ------------------------------- */

  function totals() {
    var lib = state.library, files = lib.files || [];
    var t = {
      files: files.length,
      size: files.reduce(function (a, f) { return a + (f.size || 0); }, 0),
      pages: files.reduce(function (a, f) { return a + (f.pages || 0); }, 0),
      subjects: (lib.subjects || []).length,
      subjectsWithContent: (lib.subjects || []).filter(function (s) { return !s.empty; }).length,
      slides: 0, narrationSlides: 0, narrationSeconds: 0,
      originalSlides: 0, originalSeconds: 0, decks: state.decks.length,
      questions: 0, cards: 0, cardFiles: 0, mindmaps: 0, quizzes: 0,
      missingNarration: [], missingOriginal: []
    };
    state.decks.forEach(function (d) {
      (d.slides || []).forEach(function (s) {
        t.slides += 1;
        if (s.audio) { t.narrationSlides += 1; t.narrationSeconds += (s.audioSeconds || 0); }
        else { t.missingNarration.push(d.slug + '#' + s.n); }
        if (s.audioOriginal) { t.originalSlides += 1; t.originalSeconds += (s.audioOriginalSeconds || 0); }
        else { t.missingOriginal.push(d.slug + '#' + s.n); }
      });
    });
    Object.keys(state.quizzes).forEach(function (k) { t.questions += state.quizzes[k]; t.quizzes += 1; });
    Object.keys(state.cards).forEach(function (k) { t.cards += state.cards[k]; t.cardFiles += 1; });
    if (state.index && state.index.mindmaps) t.mindmaps = state.index.mindmaps.length;
    else files.forEach(function (f) {
      (f.derived || []).forEach(function (d) { if (d.kind === 'mindmap') t.mindmaps += 1; });
    });
    t.terms = state.glossary.count || (state.glossary.terms || []).length || 0;
    t.docs = Object.keys(state.search || {}).length;
    return t;
  }

  /* ------------------------------ rendering ------------------------------ */

  function tile(value, label, icon, key) {
    return '<div class="admin-tile' + (key ? ' is-key' : '') + '">' +
      '<i aria-hidden="true">' + (icon || '') + '</i>' +
      '<b>' + value + '</b><span>' + esc(label) + '</span></div>';
  }

  function table(head, rows) {
    return '<div class="admin-scroll"><table class="admin-table"><thead><tr>' +
      head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }

  function row(cells, cls) {
    return '<tr' + (cls ? ' class="' + cls + '"' : '') + '>' + cells.map(function (c) {
      return typeof c === 'object' ? '<td class="' + (c.cls || '') + '">' + c.v + '</td>' : '<td>' + c + '</td>';
    }).join('') + '</tr>';
  }

  function panelOverview() {
    var t = totals();
    var html = '';
    html += '<div class="admin-visits">' +
      '<div class="admin-visits-num">' + (state.visits == null ? '—' : num(state.visits)) + '</div>' +
      '<div class="admin-visits-meta">' +
      '<b>عدد الزيارات</b>' +
      '<span>كل مرة حد يفتح الموقع بتتسجّل مرة واحدة، والرقم محفوظ على السيرفر مش في المتصفح.</span>' +
      (state.visits == null ? '<span class="pill warn">العدّاد مش راجع من السيرفر دلوقتي</span>' : '') +
      '</div></div>';
    html += '<div class="admin-grid">';
    html += tile(num(t.files), 'ملف', '🗂');
    html += tile(num(t.subjectsWithContent), 'مادة فيها محتوى', '📚');
    html += tile(num(t.subjects - t.subjectsWithContent), 'مادة فاضية مستنية ملفات', '📥');
    html += tile(String((t.size / (1024 * 1024)).toFixed(1)), 'حجم الملفات (ميجابايت)', '💾');
    html += tile(num(t.pages), 'صفحة PDF', '📄');
    html += tile(num(t.decks), 'محاضرة مسجّلة', '🎬');
    html += tile(num(t.slides), 'سلايد', '🖼');
    html += tile(mins(t.narrationSeconds), 'دقيقة شرح عربي (' + num(t.narrationSlides) + ' سلايد)', '🎧', true);
    html += tile(mins(t.originalSeconds), 'دقيقة صوت الدكتور (' + num(t.originalSlides) + ' سلايد)', '🎙');
    html += tile(num(t.questions), 'سؤال في ' + num(t.quizzes) + ' اختبار', '❓', true);
    html += tile(num(t.cards), 'فلاش كارد في ' + num(t.cardFiles) + ' ملف', '🃏');
    html += tile(num(t.mindmaps), 'خريطة ذهنية', '🧭');
    html += tile(num(t.terms), 'مصطلح في القاموس', '🔤');
    html += tile(num(t.docs), 'مستند في البحث', '🔎');
    html += '</div>';

    var subjects = (state.library.subjects || []).slice().sort(function (a, b) { return (b.fileCount || 0) - (a.fileCount || 0); });
    var maxFiles = Math.max.apply(null, subjects.map(function (s) { return s.fileCount || 0; }).concat([1]));
    html += '<div class="admin-card"><h3>توزيع الملفات على المواد</h3>' +
      '<p class="hint">عدد الملفات في كل مادة، والحجم والصفحات. المواد الفاضية بتظهر بصفر لأنها مستنية ملفات من الدفعة.</p>' +
      table(['المادة', 'ملفات', 'الحجم', 'صفحات', 'النسبة'], subjects.map(function (s) {
        var pct = Math.round(((s.fileCount || 0) / maxFiles) * 100);
        return row([
          '<a href="/subject?s=' + encodeURIComponent(s.slug) + '">' + esc(s.nameAr || s.name) + '</a>',
          { v: num(s.fileCount || 0), cls: 'num' },
          { v: mb(s.size || 0), cls: 'num' },
          { v: num(s.pages || 0), cls: 'num' },
          { v: '<div class="admin-bar"><span style="width:' + pct + '%"></span></div>' }
        ]);
      })) + '</div>';

    var dev = deviceStats();
    html += '<div class="admin-card"><h3>على الجهاز ده <span class="pill">من المتصفح</span></h3>' +
      '<p class="hint">الأرقام دي محفوظة في المتصفح ده بس (مش على السيرفر)، وبتختلف من جهاز لجهاز.</p>' +
      table(['الحاجة', 'القيمة'], [
        row(['ملفات اتعلّمت عليها', { v: num(dev.done), cls: 'num' }]),
        row(['ملفات في المفضلة', { v: num(dev.favs), cls: 'num' }]),
        row(['ملاحظات مكتوبة', { v: num(dev.notes), cls: 'num' }]),
        row(['محاولات اختبارات', { v: num(dev.attempts), cls: 'num' }]),
        row(['آخر فتح للموقع من الجهاز', dev.last || '—'])
      ]) + '</div>';

    var times = [
      ['بيانات المكتبة', state.library.generatedAt],
      ['بيانات المذاكرة', state.study.generatedAt],
      ['آخر تحديث في المتصفح', state.loadedAt ? state.loadedAt.toLocaleString('ar-EG') : '—']
    ];
    html += '<div class="admin-card"><h3>آخر تحديث للداتا</h3>' +
      table(['الملف', 'آخر بناء'], times.map(function (x) { return row([x[0], x[1] || '—']); })) + '</div>';
    return html;
  }

  function deviceStats() {
    var out = { done: 0, favs: 0, notes: 0, attempts: 0, last: null };
    try {
      var done = JSON.parse(localStorage.getItem('ph.done') || '[]');
      out.done = Array.isArray(done) ? done.length : Object.keys(done || {}).length;
    } catch (e) {}
    try {
      var favs = JSON.parse(localStorage.getItem('ph.favs') || '[]');
      out.favs = Array.isArray(favs) ? favs.length : Object.keys(favs || {}).length;
    } catch (e) {}
    try {
      var notes = JSON.parse(localStorage.getItem('ph.notes') || '{}');
      out.notes = Object.keys(notes || {}).length;
    } catch (e) {}
    try {
      var tries = JSON.parse(localStorage.getItem('ph.quizLog') || '[]');
      out.attempts = Array.isArray(tries) ? tries.length : 0;
    } catch (e) {}
    try { out.last = localStorage.getItem('ph.lastVisit'); } catch (e) {}
    return out;
  }

  function panelSubjects() {
    var files = state.library.files || [];
    var subjects = (state.library.subjects || []).slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
    var rows = subjects.map(function (s) {
      var mine = files.filter(function (f) { return f.subject === s.slug; });
      var decks = state.decks.filter(function (d) { return d.subjectSlug === s.slug; });
      var q = 0, c = 0;
      decks.forEach(function (d) { q += state.quizzes[d.slug] || 0; c += state.cards[d.slug] || 0; });
      var status = s.empty ? '<span class="pill warn">فاضية</span>' : '<span class="pill ok">فيها محتوى</span>';
      return row([
        '<a href="/subject?s=' + encodeURIComponent(s.slug) + '"><b>' + esc(s.nameAr || s.name) + '</b></a><br><span class="small muted">' + esc(s.name) + '</span>',
        { v: num(mine.length), cls: 'num' },
        { v: mb(s.size || 0), cls: 'num' },
        { v: num(s.pages || 0), cls: 'num' },
        { v: num(decks.length), cls: 'num' },
        { v: num(q), cls: 'num' },
        { v: num(c), cls: 'num' },
        status
      ]);
    });
    return '<div class="admin-card"><h3>المواد (' + num(subjects.length) + ')</h3>' +
      '<p class="hint">كل مادة بعدد ملفاتها ومحاضراتها وأسئلتها وكروتها.</p>' +
      table(['المادة', 'ملفات', 'حجم', 'صفحات', 'محاضرات', 'أسئلة', 'كروت', 'الحالة'], rows) + '</div>';
  }

  function panelFiles() {
    var files = (state.library.files || []).slice();
    var subjects = {};
    (state.library.subjects || []).forEach(function (s) { subjects[s.slug] = s.nameAr || s.name; });
    var opts = Object.keys(subjects).map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(subjects[k]) + '</option>';
    }).join('');
    return '<div class="admin-card"><h3>كل الملفات (' + num(files.length) + ')</h3>' +
      '<p class="hint">ابحث بالاسم، أو فلتر بالمادة أو النوع. زر «CSV» بينزّل الجدول كملف تفتحه في Excel.</p>' +
      '<div class="admin-search">' +
      '<input type="search" placeholder="ابحث باسم الملف…" data-files-q>' +
      '<select data-files-subject><option value="">كل المواد</option>' + opts + '</select>' +
      '<select data-files-type><option value="">كل الأنواع</option><option value="pdf">PDF</option><option value="pptx">PowerPoint</option></select>' +
      '<button class="btn btn-sm" type="button" data-files-csv>CSV</button>' +
      '</div><div data-files-table></div></div>';
  }

  function drawFiles() {
    var host = $('[data-files-table]');
    if (!host) return;
    var q = ($('[data-files-q]') || {}).value || '';
    var sub = ($('[data-files-subject]') || {}).value || '';
    var type = ($('[data-files-type]') || {}).value || '';
    var files = (state.library.files || []).filter(function (f) {
      if (sub && f.subject !== sub) return false;
      if (type && f.ext !== type) return false;
      if (q && String(f.name).toLowerCase().indexOf(q.toLowerCase()) === -1) return false;
      return true;
    });
    if (!files.length) { host.innerHTML = '<p class="admin-empty">مفيش ملفات مطابقة للفلتر ده.</p>'; return; }
    var rows = files.map(function (f) {
      var derived = (f.derived || []).map(function (d) { return esc(d.label); }).join(' · ') || '—';
      var link = f.openUrl || f.view || '#';
      return row([
        '<a href="' + esc(link) + '">' + esc(f.name) + '</a>' + (f.tag ? ' <span class="pill">' + esc(f.tag) + '</span>' : ''),
        esc(f.subjectName || f.subject || ''),
        { v: '<span class="pill">' + esc(String(f.ext || '').toUpperCase()) + '</span>' },
        { v: mb(f.size || 0), cls: 'num' },
        { v: f.pages ? num(f.pages) : '—', cls: 'num' },
        { v: f.lecture ? num(f.lecture) : '—', cls: 'num' },
        esc(derived)
      ]);
    });
    host.innerHTML = table(['الملف', 'المادة', 'النوع', 'الحجم', 'صفحات', 'محاضرة', 'أدوات مشتقة'], rows) +
      '<p class="admin-note">' + num(files.length) + ' ملف معروض من ' + num((state.library.files || []).length) + '.</p>';
  }

  function panelAudio() {
    var t = totals();
    var rows = state.decks.map(function (d) {
      var slides = d.slides || [];
      var nar = slides.filter(function (s) { return s.audio; });
      var orig = slides.filter(function (s) { return s.audioOriginal; });
      var narSec = nar.reduce(function (a, s) { return a + (s.audioSeconds || 0); }, 0);
      var origSec = orig.reduce(function (a, s) { return a + (s.audioOriginalSeconds || 0); }, 0);
      var missN = slides.length - nar.length;
      var missO = slides.length - orig.length;
      return row([
        '<a href="/deck?d=' + encodeURIComponent(d.slug) + '"><b>' + esc(d.title) + '</b></a><br><span class="small muted">' + esc(d.subject || '') + '</span>',
        { v: num(slides.length), cls: 'num' },
        { v: num(nar.length) + ' / ' + mins(narSec) + ' د', cls: 'num' },
        { v: missN ? '<span class="pill bad">' + num(missN) + ' ناقص</span>' : '<span class="pill ok">كامل</span>' },
        { v: num(orig.length) + ' / ' + mins(origSec) + ' د', cls: 'num' },
        { v: missO ? '<span class="pill warn">' + num(missO) + ' بدون صوت أصلي</span>' : '<span class="pill ok">كامل</span>' }
      ]);
    });
    var missing = t.missingOriginal.length
      ? '<p class="admin-note">سلايدات مالهاش صوت أصلي جوّه ملف الدكتور: ' + esc(t.missingOriginal.join(' · ')) + '</p>'
      : '<p class="admin-note">كل السلايدات ليها صوت أصلي.</p>';
    return '<div class="admin-grid">' +
      tile(mins(t.narrationSeconds), 'دقيقة شرح عربي في المادة', '🎧', true) +
      tile(mins(t.originalSeconds), 'دقيقة صوت الدكتور', '🎙', true) +
      tile(num(t.narrationSlides) + ' من ' + num(t.slides), 'سلايد عليه شرح عربي', '🖼') +
      tile(num(t.originalSlides) + ' من ' + num(t.slides), 'سلايد عليه صوت الدكتور', '🎬') +
      '</div>' +
      '<div class="admin-card"><h3>الصوت محاضرة بمحاضرة</h3>' +
      '<p class="hint">الدقايق محسوبة من مدة كل مقطع زي ما هي مسجّلة في بيانات المحاضرة.</p>' +
      table(['المحاضرة', 'سلايدات', 'شرح عربي', 'ناقص', 'صوت الدكتور', 'بدون صوت أصلي'], rows) + missing + '</div>';
  }

  function panelStudy() {
    var t = totals();
    var rows = state.decks.map(function (d) {
      var q = state.quizzes[d.slug] || 0;
      var c = state.cards[d.slug] || 0;
      return row([
        '<a href="/deck?d=' + encodeURIComponent(d.slug) + '">' + esc(d.title) + '</a>',
        { v: q ? num(q) : '<span class="pill">مفيش</span>', cls: 'num' },
        { v: c ? num(c) : '<span class="pill">مفيش</span>', cls: 'num' },
        { v: q ? '<a class="btn btn-sm" href="/quiz?f=' + encodeURIComponent(d.slug) + '">اختبر نفسك</a>' : '—' }
      ]);
    });
    var si = state.study || {};
    var lectures = 0, sq = 0, sc = 0;
    (si.subjects || []).forEach(function (s) {
      (s.lectures || []).forEach(function (l) { lectures += 1; sq += l.questions || 0; sc += l.cards || 0; });
    });
    return '<div class="admin-grid">' +
      tile(num(t.questions), 'سؤال في ملفات الاختبارات', '❓', true) + tile(num(t.cards), 'فلاش كارد في الملفات', '🃏', true) +
      tile(num(t.quizzes), 'اختبار جاهز', '📝') + tile(num(lectures), 'محاضرة في فهرس المذاكرة', '📚') +
      '</div><div class="admin-card"><h3>الاختبارات والكروت</h3>' +
      '<p class="hint">الأسئلة من ملفات الدكتور وبنك أسئلته، والكروت مبنية من نفس المحاضرة.</p>' +
      table(['المحاضرة', 'أسئلة', 'كروت', 'اختبار'], rows) +
      '<p class="admin-note">فهرس المذاكرة (اللي صفحة «إحصائياتي» بتستخدمه): ' + num(lectures) + ' محاضرة، ' + num(sq) +
      ' سؤال، ' + num(sc) + ' كارت. الفرق عن أرقام الملفات فوق إن الفهرس بياخد المحاضرات اللي داخلة في المذاكرة بس، ' +
      'والملفات فيها بنوك أسئلة وكروت إضافية مش مربوطة بمحاضرة.</p></div>';
  }

  async function runHealth() {
    var urls = [];
    state.decks.forEach(function (d) {
      (d.slides || []).forEach(function (s) {
        if (s.audio) urls.push({ label: d.slug + ' شرح #' + s.n, url: s.audio });
        if (s.audioOriginal) urls.push({ label: d.slug + ' أصلي #' + s.n, url: s.audioOriginal });
      });
    });
    (state.library.files || []).forEach(function (f) {
      (f.derived || []).forEach(function (d) {
        if (d.kind === 'pptx' && d.url) urls.push({ label: f.name + ' · PowerPoint', url: d.url });
        if (d.kind === 'mindmap' && d.url && d.url.indexOf('/mindmap') !== 0) urls.push({ label: f.name + ' · خريطة', url: d.url });
      });
    });
    urls = urls.slice(0, 260);
    var bad = [];
    await pool(urls, 8, async function (u) {
      var ok = await head(u.url);
      if (!ok) bad.push(u);
    });
    return { checked: urls.length, bad: bad, at: new Date() };
  }

  function panelHealth() {
    var h = state.health;
    var html = '<div class="admin-card"><h3>فحص الملفات ' +
      (h ? (h.bad.length ? '<span class="pill bad">فيه مشاكل</span>' : '<span class="pill ok">كله تمام</span>')
         : '<span class="pill">لسه ما اتعملش</span>') + '</h3>' +
      '<p class="hint">بيفتح كل ملف صوت وكل نسخة PowerPoint وخريطة ذهنية بطلب حقيقي على السيرفر، ويتأكد إنه بيرجّعهم.</p>';
    if (h && h.error) html += '<p class="admin-empty">الفحص وقف: ' + esc(h.error) + '</p>';
    if (h && h.checked) {
      html += table(['الحاجة', 'النتيجة'], [
        row(['ملفات اتفحصت', { v: num(h.checked), cls: 'num' }]),
        row(['ملفات مش موجودة', { v: h.bad.length ? '<span class="pill bad">' + num(h.bad.length) + '</span>' : '<span class="pill ok">صفر</span>' }]),
        row(['آخر فحص', h.at ? h.at.toLocaleString('ar-EG') : '—'])
      ]);
      if (h.bad.length) {
        html += table(['الملف الناقص', 'الرابط'], h.bad.slice(0, 40).map(function (b) {
          return row([esc(b.label), '<code class="small" dir="ltr">' + esc(b.url) + '</code>']);
        }));
      }
    } else {
      html += '<p class="admin-empty">لسه ما اتعملش فحص. اضغط الزرار وهيفحص ' + num(260) + ' ملف بالكتير.</p>';
    }
    html += '<p class="admin-note"><button class="btn btn-sm" type="button" data-health-run>' + (h && h.checked ? 'أعد الفحص' : 'ابدأ الفحص') + '</button></p></div>';

    html += '<div class="admin-card"><h3>حالة الموقع</h3>' + table(['الحاجة', 'القيمة'], [
      row(['نسخة الموقع (service worker)', '<code dir="ltr">' + esc(window.__SW_VERSION || '—') + '</code>']),
      row(['عدّاد الزيارات', state.visits == null ? '<span class="pill warn">مش راجع من السيرفر</span>' : num(state.visits)]),
      row(['الرابط', '<code dir="ltr">' + esc(location.origin) + '</code>']),
      row(['المتصفح', '<span dir="ltr">' + esc(navigator.userAgent.slice(0, 90)) + '</span>'])
    ]) + '<p class="admin-note">النسخة بتتقرا من ملف الـservice worker اللي المتجر شايله دلوقتي.</p></div>';
    return html;
  }

  function panelTools() {
    return '<div class="admin-card"><h3>أدوات</h3>' +
      '<p class="hint">كل الأدوات دي بتشتغل من المتصفح، مفيش حاجة بتتبعت لسيرفر.</p>' +
      '<div class="admin-tools">' +
      '<button class="btn btn-sm" type="button" data-tool="report">حمّل تقرير JSON</button>' +
      '<button class="btn btn-sm" type="button" data-tool="copy">انسخ رابط الموقع</button>' +
      '<button class="btn btn-sm" type="button" data-tool="sw">امسح كاش الموقع</button>' +
      '<button class="btn btn-sm" type="button" data-tool="refresh">حدّث الأرقام</button>' +
      '<a class="btn btn-sm" href="/" >افتح الموقع</a>' +
      '<a class="btn btn-sm" href="https://github.com/abdallah0farid/pharma-hub" target="_blank" rel="noopener">كود الموقع</a>' +
      '</div>' +
      '<p class="admin-note" data-tool-note></p></div>' +
      '<div class="admin-card"><h3>معلومات الموقع</h3>' + table(['الحاجة', 'القيمة'], [
        row(['الرابط', '<code>' + esc(location.origin) + '</code>']),
        row(['الاستضافة', 'Cloudflare Pages (مجاني)']),
        row(['الكود', 'GitHub · abdallah0farid/pharma-hub']),
        row(['قاعدة الزيارات', 'Cloudflare D1']),
        row(['النسخة', esc(window.__SW_VERSION || '—')])
      ]) + '</div>';
  }

  /* ------------------------------- the shell ------------------------------ */

  var PANELS = {
    overview: panelOverview, subjects: panelSubjects, files: panelFiles,
    audio: panelAudio, study: panelStudy, health: panelHealth, tools: panelTools
  };

  function render() {
    var t = totals();
    var sub = $('[data-admin-sub]');
    if (sub) {
      sub.textContent = num(t.files) + ' ملف · ' + num(t.decks) + ' محاضرة · ' + num(t.slides) + ' سلايد · ' +
        mins(t.narrationSeconds) + ' دقيقة شرح عربي · ' + num(t.questions) + ' سؤال · ' + num(t.cards) + ' كارت' +
        (state.visits != null ? ' · ' + num(state.visits) + ' فتح للموقع' : '');
    }
    Object.keys(PANELS).forEach(function (key) {
      var el = $('[data-panel="' + key + '"]');
      if (!el) return;
      el.innerHTML = PANELS[key]();
    });
    drawFiles();
    wirePanels();
  }

  function wirePanels() {
    var q = $('[data-files-q]'), s = $('[data-files-subject]'), ty = $('[data-files-type]');
    [q, s, ty].forEach(function (el) { if (el) el.addEventListener('input', drawFiles); });
    var csv = $('[data-files-csv]');
    if (csv) csv.onclick = exportCSV;
    var run = $('[data-health-run]');
    if (run) run.onclick = async function () {
      run.disabled = true;
      run.textContent = 'بيفحص…';
      try {
        state.health = await runHealth();
      } catch (e) {
        state.health = { checked: 0, bad: [], at: new Date(), error: e && e.message ? e.message : 'خطأ' };
      }
      var host = $('[data-panel="health"]');
      if (host) host.innerHTML = panelHealth();
      wirePanels();
    };
    $$('[data-tool]').forEach(function (b) {
      b.onclick = function () { tool(b.dataset.tool); };
    });
  }

  function exportCSV() {
    var files = state.library.files || [];
    var lines = [['name', 'subject', 'ext', 'size_bytes', 'pages', 'lecture', 'derived'].join(',')];
    files.forEach(function (f) {
      lines.push([JSON.stringify(f.name), f.subject, f.ext, f.size || 0, f.pages || '', f.lecture || '',
        JSON.stringify((f.derived || []).map(function (d) { return d.kind; }).join('|'))].join(','));
    });
    download('pharma-hub-files.csv', lines.join('\n'), 'text/csv;charset=utf-8');
    note('تم تنزيل جدول الملفات (CSV).');
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function note(text) {
    var el = $('[data-tool-note]');
    if (el) el.textContent = text;
  }

  async function tool(name) {
    if (name === 'report') {
      var t = totals();
      download('pharma-hub-report.json', JSON.stringify({
        at: new Date().toISOString(), visits: state.visits, totals: t,
        library: state.library.stats, decks: state.decks.map(function (d) { return { slug: d.slug, slides: (d.slides || []).length }; }),
        quizzes: state.quizzes, cards: state.cards
      }, null, 2));
      note('تم تنزيل التقرير.');
      return;
    }
    if (name === 'copy') {
      try { await navigator.clipboard.writeText(location.origin); note('تم نسخ الرابط.'); }
      catch (e) { note('المتصفح رفض النسخ.'); }
      return;
    }
    if (name === 'sw') {
      try {
        var keys = await caches.keys();
        await Promise.all(keys.map(function (k) { return caches.delete(k); }));
        var regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(function (r) { return r.unregister(); }));
        note('اتمسح الكاش (' + keys.length + ' نسخة). اعمل reload والصفحة هتنزل النسخة الجديدة.');
      } catch (e) { note('مش قادر أمسح الكاش: ' + e.message); }
      return;
    }
    if (name === 'refresh') { await boot(true); note('اتحدّثت الأرقام.'); }
  }

  /* -------------------------------- auth --------------------------------- */

  function showLogin() {
    var l = $('[data-admin-login]'), d = $('[data-admin]');
    if (l) l.hidden = false;
    if (d) d.hidden = true;
  }

  function showDashboard() {
    var l = $('[data-admin-login]'), d = $('[data-admin]');
    if (l) l.hidden = true;
    if (d) d.hidden = false;
  }

  async function sessionValid() {
    try {
      var r = await fetch('/api/status', { method: 'GET', cache: 'no-store' });
      return r.ok;
    } catch (e) { return false; }
  }

  function wireTabs() {
    $$('[data-tab]').forEach(function (btn) {
      btn.onclick = function () {
        $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        $$('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== btn.dataset.tab; });

      };
    });
  }

  function wireLogin() {
    var form = $('[data-admin-form]');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var err = $('[data-admin-error]');
      var btn = $('.lock-submit', form);
      var u = (form.user.value || '').trim().toLowerCase();
      var p = form.pass.value || '';
      if (btn) btn.disabled = true;
      try {
        var r = await fetch('/api/status', {
          method: 'POST', cache: 'no-store',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ user: u, pass: p })
        });
        if (r.ok) {
          if (err) err.hidden = true;
          await boot(true);
          return;
        }
        var j = null;
        try { j = await r.json(); } catch (e2) {}
        if (err) {
          err.textContent = j && j.retry_after
            ? 'محاولات كتير. استنى ' + j.retry_after + ' ثانية وجرب تاني.'
            : (j && j.tries_left != null ? 'اليوزر أو الباسورد غلط. فاضل ' + j.tries_left + ' محاولة.' : 'اليوزر أو الباسورد غلط.');
          err.hidden = false;
        }
        form.pass.value = '';
        form.pass.focus();
      } catch (e3) {
        if (err) { err.textContent = 'مش قادر أوصل للسيرفر.'; err.hidden = false; }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  async function boot(reload) {
    wireTabs();
    wireLogin();
    var out = $('[data-admin-out]');
    if (out) out.onclick = async function () {
      try { await fetch('/api/status', { method: 'DELETE', cache: 'no-store' }); } catch (e) {}
      showLogin();
      location.reload();
    };
    var refresh = $('[data-admin-refresh]');
    if (refresh) refresh.onclick = async function () {
      refresh.disabled = true;
      await load();
      render();
      refresh.disabled = false;
    };

    var demo = document.body.hasAttribute('data-demo');
    if (!demo && !(await sessionValid())) { showLogin(); return; }
    showDashboard();
    var sub = $('[data-admin-sub]');
    if (sub) sub.textContent = T.ar.loading;
    if (!state.library || reload) await load();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(false); });
  else boot(false);
})();
