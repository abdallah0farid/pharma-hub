/* PHARMA HUB — study tools
   Practice questions, flashcards, progress and the study calculators.
   Everything is static and local: no account, no database, no tracking.
   Progress lives in this browser only (localStorage). */

const STUDY = (() => {
  'use strict';

  /* ------------------------------ helpers ------------------------------ */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // app.js exposes PH as a top-level const, which is not a window property,
  // so reach it through the global lexical binding instead of window.PH.
  const app = () => (typeof PH !== 'undefined' ? PH : null);
  const lang = () => (app() && app().lang) || 'en';
  const isAr = () => lang() === 'ar';

  const STR = {
    en: {
      'study.eyebrow': 'My stats',
      'study.h1': 'Practice it, then keep track of it.',
      'study.lead': 'The questions are Abdallah\'s own question banks, kept exactly as he wrote them: his numbering, his options and his answer key, with his explanation where the bank has one. Your score, your streak and your mistakes stay on this device. No account, nothing paid.',
      'study.tools': 'Study tools',
      'mine.title': 'My stats',
      'mine.lead': 'What you have done on this device, and nothing else.',
      'mine.files': 'Files finished',
      'mine.notes': 'Notes written',
      'mine.avg': 'Quiz average',
      'mine.sessions': 'Quiz sessions',
      'mine.empty': 'Nothing yet. Open a file or answer a quiz and these fill up.',
      'study.subjects': 'Practice by subject',
      'study.coverage': 'His own question banks: {q} questions. Flashcards are ready for {n} files.',
      'stat.streak': 'Day streak',
      'stat.answered': 'Questions answered',
      'stat.accuracy': 'Accuracy',
      'stat.cards': 'Cards known',
      'tool.daily': 'Daily question',
      'tool.dailyText': 'One question a day, the same for everyone. Keeps the streak alive.',
      'tool.quiz': 'Practice quizzes',
      'tool.quizText': 'Per lecture or a full subject exam. Every answer explained.',
      'tool.cards': 'Flashcards',
      'tool.cardsText': 'Term on the front, answer on the back. Flip, mark what you knew.',
      'tool.progress': 'Progress and mistakes',
      'tool.progressText': 'Your scores, your accuracy per subject, and the questions you got wrong.',
      'tool.plan': "Today's plan",
      'tool.planText': 'The files left in each subject, split over the days before its exam.',
      'tool.tools': 'Dictionary and calculators',
      'tool.toolsText': 'Scientific terms, molarity, dilution, unit conversion and a Pomodoro timer.',
      'tool.grades': 'Grade calculator',
      'tool.gradesText': 'Put your mark in each subject: the weighted average, your percentage in each one, and how many marks you still need to pass.',
      'tool.favs': 'Favourite files',
      'tool.gloss': 'Subject glossary',
      'tool.glossText': 'The key terms from that subject\'s own files, English with the Arabic beside it, and a button that reads the word aloud.',
      'tool.timeline': 'Exam timeline',
      'tool.timelineText': 'The eight finals in order with the days between them, so the long gaps and the tight ones are clear.',
      'tool.card': 'Progress card',
      'tool.cardText': 'A story-size image of your progress in a subject, drawn on your phone, ready to post.',
      'badges.title': 'Badges',
      'badges.none': 'No subject finished yet. The first one whose files are all marked finished earns a badge.',
      'badges.note': 'A day counts towards the streak when you answered a question, reviewed a card, ran the timer, or marked a file finished.',
      'tool.favsText': 'Star any file and find every starred file in one place, on this device.',
      'action.practice': 'Practice',
      'action.cards': 'Cards',
      'action.exam': 'Subject exam',
      'action.open': 'Open',
      'action.start': 'Start',
      'action.next': 'Next question',
      'action.finish': 'See result',
      'action.retry': 'Try again',
      'action.retryMistakes': 'Practise my mistakes',
      'action.back': 'Back to study',
      'action.clear': 'Clear my data',
      'action.export': 'Download my data',
      'quiz.question': 'Question {a} of {b}',
      'quiz.correct': 'Correct',
      'quiz.answer': 'The right answer:',
      'quiz.yours': 'What you picked:',
      'quiz.wrong': 'Not quite',
      'quiz.page': 'page {p}',
      'quiz.source': 'From {f}',
      'quiz.result': '{a} of {b} correct',
      'quiz.practice': 'Abdallah\'s own question banks, with his answer key kept as it is. They are not exam questions set by the doctor.',
      'quiz.none': 'Nothing to practise yet here.',
      'quiz.all': 'Random 10 from every subject',
      'quiz.mistakes': 'My mistakes ({n})',
      'quiz.emptyMistakes': 'No mistakes saved yet.',
      'cards.front': 'Tap the card to see the answer',
      'cards.known': 'I knew it',
      'cards.again': 'Again',
      'cards.onlyUnknown': 'Only the ones I missed',
      'cards.shuffle': 'Shuffle',
      'cards.done': 'Deck finished',
      'cards.none': 'No flashcards for this subject yet.',
      'cards.progress': '{i} / {n} · {k} known',
      'prog.title': 'Progress and mistakes',
      'prog.bySubject': 'Accuracy by subject',
      'prog.attempts': 'Recent sessions',
      'prog.mistakes': 'Mistake notebook',
      'prog.noAttempts': 'No sessions yet. Start with a practice quiz.',
      'prog.noMistakes': 'No mistakes saved. Good sign.',
      'prog.local': 'This is stored in this browser only. Clearing site data or using another device starts fresh.',
      'prog.cleared': 'Cleared.',
      'tools.dict': 'Scientific dictionary',
      'tools.calc': 'Calculators',
      'tools.pomo': 'Pomodoro',
      'tools.search': 'Search a term in English or Arabic',
      'tools.molarity': 'Molarity',
      'tools.dilution': 'Dilution (C1V1 = C2V2)',
      'tools.convert': 'Unit converter',
      'tools.percent': 'Concentration in % and ppm',
      'tools.focus': 'Focus',
      'tools.break': 'Break',
      'tools.start': 'Start',
      'tools.pause': 'Pause',
      'tools.reset': 'Reset',
      'tools.sessions': 'Sessions today',
      'tools.noResults': 'No term matches that.',
      'sheet.eyebrow': 'Study sheet',
      'sheet.questions': 'questions',
      'sheet.print': 'Print or save as PDF',
      'sheet.practise': 'Practise these online',
      'sheet.key': 'Answer key',
      'tool.awaiting': 'No question bank for this one yet.',
      'empty.title': 'No question bank for this lecture yet',
      'empty.body': 'The questions come from his own question banks. This lecture has flashcards, and the moment a bank covers it the questions appear here with his answer key, the printable sheet and online solving.',
      'empty.subjects': 'Back to the subjects',
    },
    ar: {
      'study.eyebrow': 'إحصائياتي',
      'study.h1': 'ذاكر بالأسئلة، وتابع مستواك.',
      'study.lead': 'الأسئلة من بنوك أسئلة عبدالله نفسه، زي ما كتبها بالظبط: ترقيمه واختياراته ومفتاح إجاباته، ومعاها شرحه لو موجود في البنك. درجاتك وسلسلة أيامك وأخطاؤك محفوظة على جهازك. بدون حساب وبدون أي حاجة مدفوعة.',
      'study.tools': 'أدوات المذاكرة',
      'mine.title': 'إحصائياتي',
      'mine.lead': 'اللي عملته إنت على الجهاز ده، ومش حاجة تانية.',
      'mine.files': 'ملفات خلصتها',
      'mine.notes': 'ملاحظات كتبتها',
      'mine.avg': 'متوسط الكويز',
      'mine.sessions': 'جلسات كويز',
      'mine.empty': 'لسه مفيش حاجة. افتح ملف أو حل كويز والأرقام هتظهر هنا.',
      'study.subjects': 'ذاكر حسب المادة',
      'study.coverage': 'بنوك أسئلته: {q} سؤال. والفلاش كاردز جاهزة لـ {n} ملف.',
      'stat.streak': 'أيام متتالية',
      'stat.answered': 'أسئلة تمت',
      'stat.accuracy': 'نسبة الصح',
      'stat.cards': 'كروت عرفتها',
      'tool.daily': 'سؤال اليوم',
      'tool.dailyText': 'سؤال واحد كل يوم، واحد للكل. بيحافظ على السلسلة.',
      'tool.quiz': 'اختبارات تدريبية',
      'tool.quizText': 'لكل محاضرة أو امتحان كامل للمادة. وكل إجابة مشروحة.',
      'tool.cards': 'فلاش كاردز',
      'tool.cardsText': 'المصطلح قدام، والإجابة ورا. اقلب وعلّم اللي عرفته.',
      'tool.progress': 'التقدم والأخطاء',
      'tool.progressText': 'درجاتك، ونسبة الصح لكل مادة، والأسئلة اللي غلطت فيها.',
      'tool.plan': 'خطة النهاردة',
      'tool.planText': 'الملفات اللي باقية في كل مادة، مقسومة على الأيام اللي قبل امتحانها.',
      'tool.tools': 'القاموس والحاسبات',
      'tool.toolsText': 'مصطلحات علمية، المولارية، التخفيف، تحويل الوحدات، ومؤقت بومودورو.',
      'tool.grades': 'حاسبة الدرجات',
      'tool.gradesText': 'تدخّل درجة كل مادة وتشوف المعدل الموزون، ونسبتك في كل مادة، ومحتاج كام درجة للنجاح.',
      'tool.favs': 'الملفات المفضلة',
      'tool.gloss': 'قاموس المصطلحات',
      'tool.glossText': 'مصطلحات المادة من ملفاتها نفسها، إنجليزي وجنبه العربي، وزرار يسمّعك الكلمة.',
      'tool.timeline': 'تايم لاين الامتحانات',
      'tool.timelineText': 'التمان امتحانات بالترتيب وكام يوم بين كل واحد والتاني، تعرف منه الفجوات الطويلة والقصيرة.',
      'tool.card': 'كارت التقدّم',
      'tool.cardText': 'صورة بمقاس الستوري لتقدّمك في مادة، بتترسم على موبايلك وجاهزة للنشر.',
      'badges.title': 'الشارات',
      'badges.none': 'لسه مفيش مادة خلصتها. أول مادة تخلص ملفاتها كلها بتاخد شارة.',
      'badges.note': 'اليوم بيتحسب في السلسلة لو جاوبت سؤال، أو راجعت فلاش كارد، أو شغّلت المؤقت، أو علّمت ملف إنه خلص.',
      'tool.favsText': 'تحط نجمة على أي ملف وتلاقي كل الملفات المفضلة في مكان واحد، على الجهاز ده.',
      'action.practice': 'تدريب',
      'action.cards': 'كروت',
      'action.exam': 'امتحان المادة',
      'action.open': 'افتح',
      'action.start': 'ابدأ',
      'action.next': 'السؤال التالي',
      'action.finish': 'شوف النتيجة',
      'action.retry': 'جرّب تاني',
      'action.retryMistakes': 'ذاكر أخطائي',
      'action.back': 'رجوع للمذاكرة',
      'action.clear': 'امسح بياناتي',
      'action.export': 'نزّل بياناتي',
      'quiz.question': 'سؤال {a} من {b}',
      'quiz.correct': 'صح',
      'quiz.answer': 'الإجابة الصح:',
      'quiz.yours': 'اللي اخترته:',
      'quiz.wrong': 'مش للأسف',
      'quiz.page': 'صفحة {p}',
      'quiz.source': 'من {f}',
      'quiz.result': '{a} من {b} صح',
      'quiz.practice': 'أسئلة من بنوك أسئلة عبدالله نفسه، ومفتاح إجاباته زي ما هو. مش أسئلة من الدكتور.',
      'quiz.none': 'لسه مفيش حاجة تتدرب عليها هنا.',
      'quiz.all': '١٠ أسئلة عشوائية من كل المواد',
      'quiz.mistakes': 'أخطائي ({n})',
      'quiz.emptyMistakes': 'مفيش أخطاء محفوظة.',
      'cards.front': 'دوس على الكارت تشوف الإجابة',
      'cards.known': 'عرفتها',
      'cards.again': 'تاني',
      'cards.onlyUnknown': 'اللي غلطت فيه بس',
      'cards.shuffle': 'اخلط',
      'cards.done': 'خلصت الكروت',
      'cards.none': 'مفيش فلاش كاردز للمادة دي لسه.',
      'cards.progress': '{i} / {n} · {k} عرفتها',
      'prog.title': 'التقدم والأخطاء',
      'prog.bySubject': 'نسبة الصح لكل مادة',
      'prog.attempts': 'آخر الجلسات',
      'prog.mistakes': 'دفتر الأخطاء',
      'prog.noAttempts': 'لسه مفيش جلسات. ابدأ باختبار تدريبي.',
      'prog.noMistakes': 'مفيش أخطاء محفوظة. كده تمام.',
      'prog.local': 'البيانات دي على المتصفح ده بس. لو مسحت بيانات الموقع أو استخدمت جهاز تاني هتبدأ من الأول.',
      'prog.cleared': 'تم المسح.',
      'tools.dict': 'القاموس العلمي',
      'tools.calc': 'الحاسبات',
      'tools.pomo': 'بومودورو',
      'tools.search': 'ابحث عن مصطلح بالعربي أو الإنجليزي',
      'tools.molarity': 'المولارية',
      'tools.dilution': 'التخفيف (C1V1 = C2V2)',
      'tools.convert': 'تحويل الوحدات',
      'tools.percent': 'التركيز بـ % و ppm',
      'tools.focus': 'تركيز',
      'tools.break': 'راحة',
      'tools.start': 'ابدأ',
      'tools.pause': 'وقف',
      'tools.reset': 'تصفير',
      'tools.sessions': 'جلسات النهاردة',
      'tools.noResults': 'مفيش مصطلح بالاسم ده.',
      'sheet.eyebrow': 'ورقة مذاكرة',
      'sheet.questions': 'سؤال',
      'sheet.print': 'اطبع أو احفظ PDF',
      'sheet.practise': 'حلّها أونلاين',
      'sheet.key': 'الإجابات',
      'tool.awaiting': 'لسه مفيش بنك أسئلة للمحاضرة دي.',
      'empty.title': 'لسه مفيش بنك أسئلة للمحاضرة دي',
      'empty.body': 'الأسئلة بتيجي من بنوك أسئلته هو. المحاضرة دي فيها فلاش كاردز، وأول ما يوصل بنك يغطيها هتظهر هنا بأسئلته ومفتاح إجاباته، مع ورقة تتطبع وحل أونلاين.',
      'empty.subjects': 'رجوع للمواد',
    },
  };

  const t = (k, vars) => {
    let s = (STR[isAr() ? 'ar' : 'en'][k] || STR.en[k] || k);
    if (vars) Object.keys(vars).forEach((v) => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  };

  /* ------------------------------ storage ------------------------------ */
  const KEY = 'ph.study.v1';
  const dayKey = (d) => {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };

  function blank() {
    return { v: 1, attempts: [], topics: {}, mistakes: {}, cards: {}, days: {} };
  }

  function read() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.v) s = blank();
    s.attempts = Array.isArray(s.attempts) ? s.attempts : [];
    s.topics = s.topics || {};
    s.mistakes = s.mistakes || {};
    s.cards = s.cards || {};
    s.days = s.days || {};
    return s;
  }

  function write(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  function day(s, k) {
    const key = dayKey();
    s.days[key] = s.days[key] || { answered: 0, correct: 0, cards: 0, pomo: 0 };
    if (k) s.days[key][k] = (s.days[key][k] || 0) + 1;
    return s.days[key];
  }

  /* every day he did something on this device counts: a question answered, a
     card reviewed, a pomodoro run, or a file he marked finished (the finish
     time is stored with the file, so it can be read back as a day). */
  function activityDays(s) {
    const days = {};
    Object.keys(s.days || {}).forEach((k) => {
      const rec = s.days[k];
      if (rec && ((rec.answered || 0) > 0 || (rec.cards || 0) > 0 || (rec.pomo || 0) > 0)) days[k] = 1;
    });
    const U = window.PH_STORE;
    if (U) {
      const raw = U.raw();
      Object.keys(raw.done || {}).forEach((id) => {
        const t = raw.done[id];
        const d = new Date(typeof t === 'number' ? t : 0);
        if (d.getTime()) days[dayKey(d)] = 1;
      });
    }
    return days;
  }

  function streak(s) {
    const days = activityDays(s);
    let n = 0;
    const d = new Date();
    for (let i = 0; i < 400; i++) {
      const hit = days[dayKey(d)];
      if (hit) n++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  /* a badge is a subject whose files are all marked finished. Nothing else. */
  function subjectBadges(lib) {
    const U = window.PH_STORE;
    if (!U || !lib) return [];
    const out = [];
    (lib.subjects || []).forEach((sub) => {
      const files = (lib.files || []).filter((f) => f.subject === sub.slug);
      if (!files.length) return;
      const done = files.filter((f) => U.isDone(f.id)).length;
      if (done === files.length) out.push({ sub: sub, done: done, total: files.length });
    });
    return out;
  }

  function badgesHtml(lib) {
    const got = subjectBadges(lib);
    const chips = got.map((b) => `<span class="badge-chip">
        <span class="badge-ico">${ICON.medal}</span>
        ${esc(isAr() && b.sub.nameAr ? b.sub.nameAr : b.sub.name)}<b>${b.done}/${b.total}</b>
      </span>`).join('');
    return `<div class="badge-block">
        <div class="badge-head"><h3>${esc(t('badges.title'))}</h3><span class="badge-count">${got.length}</span></div>
        ${got.length ? `<div class="badge-row">${chips}</div>` : `<p class="note-line">${esc(t('badges.none'))}</p>`}
        <p class="badge-note">${esc(t('badges.note'))}</p>
      </div>`;
  }

  function stats(s) {
    let answered = 0; let correct = 0; let cardsKnown = 0;
    Object.keys(s.topics).forEach((k) => {
      answered += s.topics[k].seen || 0;
      correct += s.topics[k].correct || 0;
    });
    Object.keys(s.cards).forEach((k) => {
      cardsKnown += (s.cards[k].known || []).length;
    });
    return {
      answered,
      correct,
      accuracy: answered ? Math.round((correct / answered) * 100) : 0,
      cardsKnown,
      streak: streak(s),
      mistakes: Object.keys(s.mistakes).length,
    };
  }

  /* ------------------------------ data ------------------------------ */
  let IDX = null;
  let POOL = null;
  let LIB = null;

  const j = (p) => fetch(p, { cache: 'no-cache' }).then((r) => {
    if (!r.ok) throw new Error(p + ' ' + r.status);
    return r.json();
  });

  async function data() {
    if (!IDX) IDX = await j('data/study/index.json');
    return IDX;
  }

  async function pool() {
    if (!POOL) POOL = await j('data/study/pool.json');
    return POOL;
  }

  async function library() {
    if (!LIB) { try { LIB = await j('data/library.json'); } catch (e) { LIB = { files: [] }; } }
    return LIB;
  }

  const fileCount = async () => ((await library()).files || []).length;

  function lectureBySlug(slug) {
    if (!IDX) return null;
    for (const s of IDX.subjects) {
      for (const l of s.lectures) if (l.slug === slug) return Object.assign({ subject: s.name, subjectSlug: s.slug }, l);
    }
    return null;
  }

  const shuffle = (a) => {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) {
      const k = Math.floor(Math.random() * (i + 1));
      [x[i], x[k]] = [x[k], x[i]];
    }
    return x;
  };

  function hashInt(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }

  /* ------------------------------ shared bits ------------------------------ */
  const ICON = {
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.8v.5"/><circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none"/><rect x="3.5" y="3.5" width="17" height="17" rx="4"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="14" rx="2.5"/><path d="M7.5 3.5h9A2.5 2.5 0 0 1 19 6v11"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15V9"/><path d="M12.5 15V6.5"/><path d="M17 15v-4"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a3.5 3.5 0 0 0 4.8 4.6L20 10.5 13 3.5l-1 1.2a3.5 3.5 0 0 0 2.5 1.8z"/><path d="M12.5 11.5 4 20l1.5 1.5 8.5-8.5"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.2 6 3.5h4l2 3.5"/><path d="M15.5 9.2 18 3.5h-4l-2 3.5"/><path d="m12 12.2.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2 2 0 0 1 6 3.5h5.5V20H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5.5V20H18a2 2 0 0 1 2 2z"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5v3A3.5 3.5 0 0 0 9.5 15h5"/><path d="M18 15.5v-3"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17.5 4.6-4.4 3.2 3 2.4-2.2 3.8 3.6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.7l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-1.6.7-3 1.5-4.2"/><path d="M12 21a3 3 0 0 0 3-3c0-2-3-4-3-4s-3 2-3 4a3 3 0 0 0 3 3z"/></svg>',
  };

  function statRow(s) {
    const st = stats(s);
    const items = [
      [st.streak, t('stat.streak'), ICON.flame],
      [st.answered, t('stat.answered'), ICON.quiz],
      [st.accuracy + '%', t('stat.accuracy'), ICON.chart],
      [st.cardsKnown, t('stat.cards'), ICON.cards],
    ];
    return items.map(([v, l, ic]) => `<div class="stat study-stat"><span class="study-stat-ico">${ic}</span><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`).join('');
  }

  /* ------------------------------ my stats ------------------------------ */
  /* Everything here comes from this device: the files he marked done, the notes
     he wrote inside them, and the quizzes he has answered. */
  function drawMyStats(s) {
    const wrap = $('[data-my-stats]');
    if (!wrap) return;
    const store = window.PH_STORE;
    const raw = store && store.raw ? store.raw() : { done: {}, marks: {} };
    const filesDone = Object.keys(raw.done || {}).length;
    let notes = 0;
    Object.keys(raw.marks || {}).forEach((k) => { notes += (raw.marks[k] || []).length; });
    const atts = (s.attempts || []).filter((a) => a && a.total);
    const avg = atts.length ? Math.round(atts.reduce((n, a) => n + (a.correct / a.total) * 100, 0) / atts.length) : null;
    const empty = !filesDone && !notes && !atts.length;
    const tiles = [
      [filesDone, t('mine.files')],
      [notes, t('mine.notes')],
      [avg === null ? '—' : avg + '%', t('mine.avg')],
      [atts.length, t('mine.sessions')],
    ];
    wrap.innerHTML = `<div class="my-stats">
        <div class="my-stats-head"><h2>${esc(t('mine.title'))}</h2><p>${esc(t('mine.lead'))}</p></div>
        <div class="my-stats-grid">${tiles.map(([v, l]) => `<div class="my-stat"><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`).join('')}</div>
        ${empty ? `<p class="note-line" style="margin:10px 0 0">${esc(t('mine.empty'))}</p>` : ''}
      </div>`;
  }

  /* ------------------------------ study hub ------------------------------ */
  async function renderHub() {
    const root = $('[data-study-hub]');
    if (!root) return;
    const idx = await data();
    const s = read();
    const files = await fileCount();
    const S2 = window.PH_STORE;
    const favN = S2 ? S2.favCount() : 0;
    const gradeN = S2 ? Object.keys(S2.allGrades()).length : 0;

    drawMyStats(s);
    $('[data-study-stats]').innerHTML = statRow(s);
    const badgesWrap = $('[data-badges]');
    if (badgesWrap) badgesWrap.innerHTML = badgesHtml(await library());
    const todayRec = s.days[dayKey()];
    const dailyDone = todayRec && todayRec.answered > 0;
    const nMis = Object.keys(s.mistakes).length;

    const noSets = idx.totals.questions === 0;
    const tools = [
      { href: '/glossary', ic: ICON.book, title: t('tool.gloss'), text: t('tool.glossText'), meta: '' },
      { href: '/timeline', ic: ICON.route, title: t('tool.timeline'), text: t('tool.timelineText'), meta: '' },
      { href: '/card', ic: ICON.image, title: t('tool.card'), text: t('tool.cardText'), meta: '' },
      { href: '/grades', ic: ICON.chart, title: t('tool.grades'), text: t('tool.gradesText'), meta: gradeN ? gradeN + '/8' : '' },
      { href: '/favs', ic: ICON.star, title: t('tool.favs'), text: t('tool.favsText'), meta: favN ? String(favN) : '' },
      { href: '/quiz?d=daily', ic: ICON.sun, title: t('tool.daily'), text: noSets ? t('tool.awaiting') : t('tool.dailyText'), meta: dailyDone ? '✓' : '' },
      { href: '/quiz', ic: ICON.quiz, title: t('tool.quiz'), text: noSets ? t('tool.awaiting') : t('tool.quizText'), meta: idx.totals.questions + '' },
      { href: '/cards', ic: ICON.cards, title: t('tool.cards'), text: t('tool.cardsText'), meta: idx.totals.cards + '' },
      { href: '/progress', ic: ICON.chart, title: t('tool.progress'), text: t('tool.progressText'), meta: nMis ? String(nMis) : '' },
      { href: '/tools', ic: ICON.tools, title: t('tool.tools'), text: t('tool.toolsText'), meta: '' },
    ];
    $('[data-study-tools]').innerHTML = tools.map((x) => `
      <a class="tool-card" href="${x.href}">
        <span class="tool-ico">${x.ic}</span>
        <h3>${esc(x.title)}</h3>
        <p>${esc(x.text)}</p>
        ${x.meta ? `<span class="tool-meta">${esc(x.meta)}</span>` : ''}
      </a>`).join('');

    const subjHtml = idx.subjects.map((sub) => {
      const rows = sub.lectures.map((l) => `
        <div class="study-row">
          <div class="study-row-main">
            <h4>${esc(l.title)}</h4>
            <p class="study-row-file">${esc(l.file)}</p>
          </div>
          <div class="study-row-actions">
            ${l.questions > 0 ? `<a class="btn btn-sm" href="/quiz?f=${encodeURIComponent(l.slug)}">${esc(t('action.practice'))} · ${l.questions}</a>` : ''}
            ${l.cards > 0 ? `<a class="btn btn-sm btn-ghost" href="/cards?f=${encodeURIComponent(l.slug)}">${esc(t('action.cards'))} · ${l.cards}</a>` : ''}
          </div>
        </div>`).join('');
      const qTotal = sub.lectures.reduce((a, l) => a + l.questions, 0);
      return `
        <div class="study-subject">
          <div class="study-subject-head">
            <h3>${esc(sub.name)}</h3>
            <div class="study-subject-actions">
              <a class="btn btn-sm" href="/quiz?s=${encodeURIComponent(sub.slug)}">${esc(t('action.exam'))} · ${qTotal}</a>
              <a class="btn btn-sm btn-ghost" href="/subject?s=${encodeURIComponent(sub.slug)}">${esc(t('action.open'))}</a>
            </div>
          </div>
          ${rows}
        </div>`;
    }).join('');
    $('[data-study-subjects]').innerHTML = subjHtml;
    const cov = $('[data-study-coverage]');
    if (cov) cov.textContent = t('study.coverage', { n: idx.totals.lectures, q: idx.totals.questions });
  }

  /* ------------------------------ quiz ------------------------------ */
  const run = { items: [], i: 0, answers: [], scope: '', scopeId: '', subject: '', t0: 0, locked: false };

  function quizSetupHtml() {
    const s = read();
    const nMis = Object.keys(s.mistakes).length;
    return '';
  }

  async function renderQuiz() {
    const root = $('[data-quiz]');
    if (!root) return;
    const qs = new URLSearchParams(location.search);
    const idx = await data();

    if (qs.get('d') === 'daily') return runDaily(idx);
    if (qs.get('m')) return runMistakes();
    if (qs.get('f')) return runLecture(qs.get('f'));
    if (qs.get('s')) return runSubject(qs.get('s'), idx, qs.get('quick') ? 10 : 0);
    return showSetup(idx);
  }

  function showSetup(idx) {
    const s = read();
    const nMis = Object.keys(s.mistakes).length;
    if (!idx.totals.questions) {
      $('[data-quiz]').innerHTML = `<div class="quiz-setup">
          <div class="card"><h3>${esc(t('empty.title'))}</h3><p>${esc(t('empty.body'))}</p>
          <div class="hero-cta" style="margin-top:14px">
            <a class="btn btn-sm" href="/subjects">${esc(t('empty.subjects'))}</a>
            <a class="btn btn-sm btn-ghost" href="/cards">${esc(t('action.cards'))}</a>
          </div></div>
        </div>`;
      return;
    }
    const subjHtml = idx.subjects.map((sub) => {
      const qTotal = sub.lectures.reduce((a, l) => a + l.questions, 0);
      const rows = sub.lectures.map((l) => `
        <div class="study-row">
          <div class="study-row-main"><h4>${esc(l.title)}</h4><p class="study-row-file">${esc(l.file)}</p></div>
          <div class="study-row-actions"><a class="btn btn-sm" href="/quiz?f=${encodeURIComponent(l.slug)}">${esc(t('action.practice'))} · ${l.questions}</a></div>
        </div>`).join('');
      return `<div class="study-subject">
        <div class="study-subject-head"><h3>${esc(sub.name)}</h3>
        <div class="study-subject-actions"><a class="btn btn-sm" href="/quiz?s=${encodeURIComponent(sub.slug)}">${esc(t('action.exam'))} · ${qTotal}</a></div></div>
        ${rows}</div>`;
    }).join('');

    $('[data-quiz]').innerHTML = `
      <div class="quiz-setup">
        <div class="quiz-quick">
          <a class="tool-card" href="/quiz?d=daily"><span class="tool-ico">${ICON.sun}</span><h3>${esc(t('tool.daily'))}</h3><p>${esc(t('tool.dailyText'))}</p></a>
          <a class="tool-card" href="/quiz?m=1"><span class="tool-ico">${ICON.flame}</span><h3>${esc(t('quiz.mistakes', { n: nMis }))}</h3><p>${esc(nMis ? t('action.retryMistakes') : t('quiz.emptyMistakes'))}</p></a>
          <a class="tool-card" href="/quiz?r=1"><span class="tool-ico">${ICON.quiz}</span><h3>${esc(t('quiz.all'))}</h3><p>${esc(t('quiz.practice'))}</p></a>
        </div>
        <p class="note-line">${esc(t('quiz.practice'))}</p>
        ${subjHtml}
      </div>`;
  }

  async function runLecture(slug) {
    const deck = await j('data/quizzes/' + encodeURIComponent(slug) + '.json');
    const lec = lectureBySlug(slug) || {};
    startRun(deck.questions.map((q) => Object.assign({}, q, {
      slug: slug, title: deck.title, subject: deck.subject, subjectSlug: deck.subjectSlug,
      fileId: deck.fileId, file: deck.file,
    })), { scope: 'lecture', scopeId: slug, title: deck.title, subject: deck.subject, file: deck.file });
  }

  async function runSubject(slug, idx, count) {
    const sub = idx.subjects.find((x) => x.slug === slug);
    if (!sub) return showSetup(idx);
    const p = await pool();
    const items = shuffle(p.filter((q) => q.subjectSlug === slug)).slice(0, count || 20);
    startRun(items, { scope: 'subject', scopeId: slug, title: sub.name, subject: sub.name, file: '' });
  }

  async function runMistakes() {
    const s = read();
    const ids = Object.keys(s.mistakes);
    if (!ids.length) {
      $('[data-quiz]').innerHTML = `<div class="quiz-setup"><p class="note-line">${esc(t('quiz.emptyMistakes'))}</p>
        <a class="btn" href="/quiz">${esc(t('action.back'))}</a></div>`;
      return;
    }
    const p = await pool();
    const items = shuffle(p.filter((q) => s.mistakes[q.id])).slice(0, 25);
    startRun(items, { scope: 'mistakes', scopeId: 'mistakes', title: t('prog.mistakes'), subject: '', file: '' });
  }

  async function runDaily(idx) {
    const p = await pool();
    if (!p.length) return;
    const item = p[hashInt(dayKey()) % p.length];
    startRun([item], { scope: 'daily', scopeId: 'daily', title: t('tool.daily'), subject: item.subject, file: '' });
  }

  function startRun(items, meta) {
    // Shuffle the four choices for every question so the position of the right
    // answer never gives it away, and remap the answer index to match.
    run.items = items.map((it) => {
      if (it.keep) return it; // his own paper: his numbering, his option order
      const order = shuffle(it.c.map((_, i) => i));
      return Object.assign({}, it, { c: order.map((i) => it.c[i]), a: order.indexOf(it.a) });
    });
    run.i = 0;
    run.answers = [];
    run.scope = meta.scope;
    run.scopeId = meta.scopeId;
    run.title = meta.title;
    run.subject = meta.subject || '';
    run.file = meta.file || '';
    run.t0 = Date.now();
    run.locked = false;
    drawQuestion();
  }

  function drawQuestion() {
    const it = run.items[run.i];
    const pct = Math.round((run.i / run.items.length) * 100);
    const scopeLine = [run.subject, run.title].filter(Boolean).join(' · ');
    $('[data-quiz]').innerHTML = `
      <div class="quiz-top">
        <div class="quiz-scope">${esc(scopeLine)}</div>
        <div class="quiz-count">${esc(t('quiz.question', { a: run.i + 1, b: run.items.length }))}</div>
      </div>
      <div class="quiz-bar"><i style="width:${pct}%"></i></div>
      <div class="quiz-card">
        <p class="q-text">${esc(it.q)}</p>
        <div class="q-choices" data-choices>
          ${it.c.map((c, i) => `<button class="q-choice" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(c)}</span></button>`).join('')}
        </div>
        <div class="q-feedback" data-fb hidden></div>
      </div>
      <div class="quiz-foot">
        <button class="btn btn-primary" data-next disabled>${esc(run.i + 1 === run.items.length ? t('action.finish') : t('action.next'))}</button>
      </div>`;
    run.locked = false;
    $$('[data-choices] .q-choice').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.i))));
    $('[data-next]').addEventListener('click', () => {
      if (run.i + 1 >= run.items.length) finishRun();
      else { run.i++; drawQuestion(); }
    });
    document.onkeydown = (e) => {
      if (e.key >= '1' && e.key <= '4') { const b = $$('[data-choices] .q-choice')[Number(e.key) - 1]; if (b && !run.locked) b.click(); }
      if (e.key === 'Enter') { const n = $('[data-next]'); if (n && !n.disabled) n.click(); }
    };
  }

  function answer(choice) {
    if (run.locked) return;
    run.locked = true;
    const it = run.items[run.i];
    const ok = choice === it.a;
    run.answers.push({ id: it.id, slug: it.slug, chosen: choice, ok });
    $$('[data-choices] .q-choice').forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      if (i === it.a) b.classList.add('is-correct');
      if (i === choice && !ok) b.classList.add('is-wrong');
    });
    {
      const s = read();
      if (ok) {
        if (s.mistakes[it.id]) { delete s.mistakes[it.id]; write(s); }
      } else {
        const prev = s.mistakes[it.id];
        s.mistakes[it.id] = {
          id: it.id, slug: it.slug, chosen: choice, ts: Date.now(),
          count: ((prev && prev.count) || 0) + 1,
          q: it.q, c: it.c, a: it.a, w: it.w, p: it.p, title: it.title, subject: it.subject,
        };
        write(s);
      }
    }
    const fb = $('[data-fb]');
    fb.hidden = false;
    fb.className = 'q-feedback ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = `<p class="fb-verdict"><span class="v-badge ${ok ? 'ok' : 'bad'}">${esc(ok ? t('quiz.correct') : t('quiz.wrong'))}</span></p>
      <p class="fb-line"><span class="rl-label">${esc(t('quiz.answer'))}</span><span class="rl-text" dir="auto">${esc(it.c[it.a])}</span></p>
      ${ok ? '' : `<p class="fb-line"><span class="rl-label">${esc(t('quiz.yours'))}</span><span class="rl-text" dir="auto">${esc(it.c[choice])}</span></p>`}
      ${it.w ? `<p class="fb-why" dir="auto">${esc(it.w)}</p>` : ''}
      <p class="q-src">${esc(t('quiz.source', { f: it.title }))}${it.p ? ' · ' + esc(t('quiz.page', { p: it.p })) : ''}</p>`;
    const next = $('[data-next]');
    next.disabled = false;
    if (window.innerWidth < 760) {
      try { next.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { next.focus(); }
    } else {
      next.focus();
    }
  }

  function finishRun() {
    document.onkeydown = null;
    const s = read();
    const total = run.items.length;
    const correct = run.answers.filter((a) => a.ok).length;
    const pct = Math.round((correct / total) * 100);

    run.answers.forEach((a) => {
      const it = run.items.find((x) => x.id === a.id) || {};
      const slug = a.slug || it.slug;
      if (slug) {
        s.topics[slug] = s.topics[slug] || { seen: 0, correct: 0 };
        s.topics[slug].seen += 1;
        if (a.ok) s.topics[slug].correct += 1;
      }
      const prev = s.mistakes[a.id];
      const already = prev && prev.ts >= run.t0; // recorded live when it was marked
      if (a.ok) delete s.mistakes[a.id];
      else if (!already) {
        s.mistakes[a.id] = {
          id: a.id, slug: slug, chosen: a.chosen, ts: Date.now(),
          count: ((prev && prev.count) || 0) + 1,
          q: it.q, c: it.c, a: it.a, w: it.w, p: it.p, title: it.title, subject: it.subject,
        };
      }
      day(s, 'answered');
      if (a.ok) day(s, 'correct');
    });
    s.attempts.unshift({
      ts: Date.now(), scope: run.scope, scopeId: run.scopeId, title: run.title,
      total: total, correct: correct, ms: Date.now() - run.t0,
    });
    s.attempts = s.attempts.slice(0, 60);
    write(s);

    const review = run.items.map((it, i) => {
      const a = run.answers[i];
      if (!a) return '';
      return `<li class="review-item ${a.ok ? 'ok' : 'bad'}">
        <p class="review-q" dir="auto">${esc(it.q)}</p>
        <p class="fb-verdict"><span class="v-badge ${a.ok ? 'ok' : 'bad'}">${esc(a.ok ? t('quiz.correct') : t('quiz.wrong'))}</span></p>
        <p class="fb-line"><span class="rl-label">${esc(t('quiz.answer'))}</span><span class="rl-text" dir="auto">${esc(it.c[it.a])}</span></p>
        ${a.ok ? '' : `<p class="fb-line"><span class="rl-label">${esc(t('quiz.yours'))}</span><span class="rl-text" dir="auto">${esc(it.c[a.chosen])}</span></p>`}
        ${it.w ? `<p class="fb-why" dir="auto">${esc(it.w)}</p>` : ''}
        <p class="q-src">${esc(it.title)}${it.p ? ' · ' + esc(t('quiz.page', { p: it.p })) : ''}</p>
      </li>`;
    }).join('');

    const nMis = Object.keys(read().mistakes).length;
    $('[data-quiz]').innerHTML = `
      <div class="result">
        <div class="result-ring" style="--pct:${pct}"><span>${pct}%</span></div>
        <h2>${esc(t('quiz.result', { a: correct, b: total }))}</h2>
        <p class="result-sub">${esc(run.title)}</p>
        <div class="result-actions">
          <button class="btn btn-primary" data-again>${esc(t('action.retry'))}</button>
          ${nMis ? `<a class="btn" href="/quiz?m=1">${esc(t('quiz.mistakes', { n: nMis }))}</a>` : ''}
          <a class="btn btn-ghost" href="/study">${esc(t('action.back'))}</a>
        </div>
        <ol class="review">${review}</ol>
      </div>`;
    const again = $('[data-again]');
    if (again) again.addEventListener('click', () => {
      startRun(shuffle(run.items), { scope: run.scope, scopeId: run.scopeId, title: run.title, subject: run.subject, file: run.file });
    });
  }

  /* ------------------------------ flashcards ------------------------------ */
  const cs = { cards: [], i: 0, flipped: false, known: new Set(), slug: '', title: '', onlyUnknown: false };

  async function renderCards() {
    const root = $('[data-cards]');
    if (!root) return;
    const qs = new URLSearchParams(location.search);
    const idx = await data();
    if (qs.get('f')) return cardsStart(qs.get('f'));
    const s = read();
    const only = qs.get('s');
    const list = only ? idx.subjects.filter((x) => x.slug === only) : idx.subjects;
    const subjHtml = list.map((sub) => {
      const rows = sub.lectures.map((l) => {
        const known = (s.cards[l.slug] && s.cards[l.slug].known || []).length;
        return `<div class="study-row">
          <div class="study-row-main"><h4>${esc(l.title)}</h4><p class="study-row-file">${esc(l.file)}</p></div>
          <div class="study-row-actions"><a class="btn btn-sm" href="/cards?f=${encodeURIComponent(l.slug)}">${esc(t('action.cards'))} · ${l.cards}${known ? ` · ${known}✓` : ''}</a></div>
        </div>`;
      }).join('');
      return `<div class="study-subject"><div class="study-subject-head"><h3>${esc(sub.name)}</h3></div>${rows}</div>`;
    }).join('');
    root.innerHTML = `<div class="quiz-setup">${subjHtml || `<p class="note-line">${esc(t('cards.none'))}</p>`}</div>`;
  }

  async function cardsStart(slug) {
    const deck = await j('data/flashcards/' + encodeURIComponent(slug) + '.json');
    const s = read();
    cs.slug = slug;
    cs.title = deck.title;
    cs.cards = deck.cards;
    cs.i = 0;
    cs.flipped = false;
    cs.known = new Set((s.cards[slug] && s.cards[slug].known) || []);
    drawCard();
  }

  function drawCard() {
    const s = read();
    const total = cs.cards.length;
    const known = cs.known.size;
    if (cs.i >= total) {
      $('[data-cards]').innerHTML = `<div class="result">
        <div class="result-ring" style="--pct:${Math.round((known / total) * 100)}"><span>${known}/${total}</span></div>
        <h2>${esc(t('cards.done'))}</h2>
        <p class="result-sub">${esc(cs.title)}</p>
        <div class="result-actions">
          <button class="btn btn-primary" data-restart>${esc(t('action.retry'))}</button>
          <a class="btn btn-ghost" href="/study">${esc(t('action.back'))}</a>
        </div></div>`;
      $('[data-restart]').addEventListener('click', () => { cs.i = 0; cs.flipped = false; drawCard(); });
      return;
    }
    const c = cs.cards[cs.i];
    $('[data-cards]').innerHTML = `
      <div class="cards-top">
        <div class="quiz-scope">${esc(cs.title)}</div>
        <div class="quiz-count">${esc(t('cards.progress', { i: cs.i + 1, n: total, k: known }))}</div>
      </div>
      <div class="quiz-bar"><i style="width:${Math.round((cs.i / total) * 100)}%"></i></div>
      <button class="flashcard ${cs.flipped ? 'flipped' : ''}" data-flip>
        <span class="flash-side flash-front">${esc(c.f)}</span>
        <span class="flash-side flash-back">${esc(c.b)}</span>
        <span class="flash-hint">${esc(cs.flipped ? '' : t('cards.front'))}</span>
      </button>
      <div class="cards-foot">
        <button class="btn" data-again>${esc(t('cards.again'))}</button>
        <button class="btn btn-primary" data-known>${esc(t('cards.known'))}</button>
      </div>`;
    $('[data-flip]').addEventListener('click', () => { cs.flipped = !cs.flipped; drawCard(); });
    $('[data-known]').addEventListener('click', () => markCard(true));
    $('[data-again]').addEventListener('click', () => markCard(false));
  }

  function markCard(ok) {
    const s = read();
    const c = cs.cards[cs.i];
    s.cards[cs.slug] = s.cards[cs.slug] || { known: [] };
    const list = new Set(s.cards[cs.slug].known);
    if (ok) list.add(c.n); else list.delete(c.n);
    s.cards[cs.slug].known = Array.from(list);
    day(s, 'cards');
    write(s);
    cs.known = list;
    cs.i++;
    cs.flipped = false;
    drawCard();
  }

  /* ------------------------------ progress ------------------------------ */
  async function renderProgress() {
    const root = $('[data-progress]');
    if (!root) return;
    const idx = await data();
    const s = read();
    const st = stats(s);

    const bySubject = idx.subjects.map((sub) => {
      let seen = 0; let correct = 0;
      sub.lectures.forEach((l) => {
        const tp = s.topics[l.slug];
        if (tp) { seen += tp.seen; correct += tp.correct; }
      });
      const pct = seen ? Math.round((correct / seen) * 100) : 0;
      return `<div class="bar-row">
        <div class="bar-head"><span>${esc(sub.name)}</span><b>${seen ? pct + '%' : '—'}</b></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <p class="bar-sub">${seen ? correct + ' / ' + seen : '—'}</p>
      </div>`;
    }).join('');

    const attempts = s.attempts.slice(0, 12).map((a) => {
      const pct = Math.round((a.correct / a.total) * 100);
      const d = new Date(a.ts);
      return `<li class="attempt">
        <div><b>${esc(a.title || a.scope)}</b><span class="attempt-sub">${esc(a.scope)} · ${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="attempt-score ${pct >= 70 ? 'good' : pct >= 40 ? 'mid' : 'low'}">${a.correct}/${a.total}</div>
      </li>`;
    }).join('');

    const mis = Object.values(s.mistakes).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const misHtml = mis.length ? mis.map((m) => `
      <li class="mistake">
        <p class="review-q">${esc(m.q)}</p>
        <p class="review-line"><span>${esc(t('quiz.correct'))}:</span> ${esc(m.c[m.a])}</p>
        <p class="review-line bad"><span>${esc(t('quiz.wrong'))}:</span> ${esc(m.c[m.chosen])}</p>
        ${m.w ? `<p class="review-why">${esc(m.w)}</p>` : ''}
        <p class="q-src">${esc(m.title || '')}${m.p ? ' · ' + esc(t('quiz.page', { p: m.p })) : ''}${m.count > 1 ? ' · ×' + m.count : ''}</p>
      </li>`).join('') : `<li class="empty-line">${esc(t('prog.noMistakes'))}</li>`;

    root.innerHTML = `
      <div class="study-stats">${statRow(s)}</div>
      <div class="grid-2" style="margin-top:22px">
        <div class="card">
          <h3>${esc(t('prog.bySubject'))}</h3>
          ${bySubject}
        </div>
        <div class="card">
          <h3>${esc(t('prog.attempts'))}</h3>
          ${attempts ? `<ul class="attempt-list">${attempts}</ul>` : `<p>${esc(t('prog.noAttempts'))}</p>`}
        </div>
      </div>
      <div class="card" style="margin-top:18px">
        <div class="section-head" style="margin-bottom:14px">
          <h3 style="margin:0">${esc(t('prog.mistakes'))} · ${mis.length}</h3>
          ${mis.length ? `<a class="btn btn-sm" href="/quiz?m=1">${esc(t('action.retryMistakes'))}</a>` : ''}
        </div>
        <ul class="mistake-list">${misHtml}</ul>
      </div>
      <div class="card" style="margin-top:18px">
        <p class="note-line">${esc(t('prog.local'))}</p>
        <div class="hero-cta" style="margin-top:14px">
          <button class="btn btn-sm" data-export>${esc(t('action.export'))}</button>
          <button class="btn btn-sm btn-ghost" data-clear>${esc(t('action.clear'))}</button>
        </div>
      </div>`;

    $('[data-clear]').addEventListener('click', () => {
      if (!confirm(t('action.clear') + '?')) return;
      try { localStorage.removeItem(KEY); } catch (e) {}
      if (app() && app().toast) app().toast(t('prog.cleared'));
      renderProgress();
    });
    $('[data-export]').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(read(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'pharma-hub-study-' + dayKey() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  /* ------------------------------ tools page ------------------------------ */
  const UNITS = {
    mass: { base: 'g', units: { 'µg': 1e-6, mg: 1e-3, g: 1, kg: 1e3 } },
    volume: { base: 'L', units: { 'µL': 1e-6, mL: 1e-3, L: 1, 'dL': 0.1 } },
    amount: { base: 'mol', units: { 'µmol': 1e-6, mmol: 1e-3, mol: 1 } },
    conc: { base: 'M', units: { 'µM': 1e-6, mM: 1e-3, M: 1 } },
  };

  async function renderTools() {
    const root = $('[data-tools]');
    if (!root) return;
    const tabs = root.querySelectorAll('[data-tab]');
    const panes = root.querySelectorAll('[data-pane]');
    const show = (name) => {
      tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
      panes.forEach((p) => { p.hidden = p.dataset.pane !== name; });
    };
    tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.tab)));
    show('dict');

    /* dictionary */
    const g = await j('data/glossary.json');
    const terms = g.terms;
    const input = $('[data-glossary-search]');
    const list = $('[data-glossary-list]');
    const count = $('[data-glossary-count]');
    const drawGlossary = () => {
      const q = (input.value || '').trim().toLowerCase();
      const hits = terms.filter((x) => !q
        || x.t.toLowerCase().includes(q)
        || (x.ar || '').includes(q)
        || (x.d || '').toLowerCase().includes(q));
      count.textContent = hits.length + ' / ' + terms.length;
      list.innerHTML = hits.slice(0, 300).map((x) => `
        <li class="gloss">
          <div class="gloss-head"><b>${esc(x.t)}</b><span class="gloss-ar" lang="ar" dir="rtl">${esc(x.ar || '')}</span></div>
          <p>${esc(x.d || '')}</p>
          <span class="gloss-src">${esc(x.s || '')}</span>
        </li>`).join('') || `<li class="empty-line">${esc(t('tools.noResults'))}</li>`;
    };
    input.addEventListener('input', drawGlossary);
    drawGlossary();

    /* calculators */
    const num = (v) => {
      const n = parseFloat(String(v).replace(',', '.'));
      return Number.isFinite(n) ? n : NaN;
    };
    const fmt = (n) => {
      if (!Number.isFinite(n)) return '—';
      const a = Math.abs(n);
      if (a === 0) return '0';
      if (a >= 1e-4 && a < 1e6) return String(Number(n.toPrecision(6)));
      return n.toExponential(3);
    };
    const out = (el, txt, bad) => { el.textContent = txt; el.classList.toggle('bad', !!bad); };

    const mol = $('[data-mol]');
    mol.addEventListener('input', () => {
      const m = num($('[data-mol-mass]').value);
      const mm = num($('[data-mol-mm]').value);
      const v = num($('[data-mol-vol]').value);
      const r = $('[data-mol-out]');
      if (!(m > 0 && mm > 0 && v > 0)) return out(r, '—');
      const M = (m / mm) / (v / 1000);
      out(r, fmt(M) + ' mol/L  ·  ' + fmt(M * 1000) + ' mmol/L  ·  ' + fmt((m / mm) * 1000) + ' mmol in ' + v + ' mL');
    });

    const dil = $('[data-dil]');
    dil.addEventListener('input', () => {
      const c1 = num($('[data-dil-c1]').value);
      const v1 = num($('[data-dil-v1]').value);
      const c2 = num($('[data-dil-c2]').value);
      const r = $('[data-dil-out]');
      if (!(c1 > 0 && v1 > 0 && c2 > 0)) return out(r, '—');
      const v2 = (c1 * v1) / c2;
      out(r, 'V2 = ' + fmt(v2) + ' mL  ·  add ' + fmt(v2 - v1) + ' mL of solvent to ' + v1 + ' mL');
    });

    const pct = $('[data-pct]');
    pct.addEventListener('input', () => {
      const mg = num($('[data-pct-mass]').value);
      const ml = num($('[data-pct-vol]').value);
      const r = $('[data-pct-out]');
      if (!(mg > 0 && ml > 0)) return out(r, '—');
      const wv = (mg / 1000 / (ml / 1000)) * 100;
      out(r, fmt(wv) + ' % w/v  ·  ' + fmt(wv * 10000) + ' ppm');
    });

    const conv = $('[data-conv]');
    const catSel = $('[data-conv-cat]');
    const fromSel = $('[data-conv-from]');
    const toSel = $('[data-conv-to]');
    const fillUnits = () => {
      const u = Object.keys(UNITS[catSel.value].units);
      fromSel.innerHTML = u.map((x) => `<option value="${x}">${x}</option>`).join('');
      toSel.innerHTML = u.map((x) => `<option value="${x}"${x === u[u.length - 1] ? ' selected' : ''}>${x}</option>`).join('');
      calcConv();
    };
    function calcConv() {
      const c = UNITS[catSel.value].units;
      const v = num($('[data-conv-val]').value);
      const r = $('[data-conv-out]');
      if (!(v >= 0)) return out(r, '—');
      const base = v * c[fromSel.value];
      out(r, fmt(base / c[toSel.value]) + ' ' + toSel.value);
    }
    catSel.addEventListener('change', fillUnits);
    conv.addEventListener('input', calcConv);
    fromSel.addEventListener('change', calcConv);
    toSel.addEventListener('change', calcConv);
    fillUnits();

    /* pomodoro */
    const st = { left: 25 * 60, total: 25 * 60, mode: 'focus', running: false, id: null };
    const clock = $('[data-pomo-time]');
    const ring = $('[data-pomo-ring]');
    const modeLabel = $('[data-pomo-mode]');
    const sessEl = $('[data-pomo-sessions]');
    const drawPomo = () => {
      const m = Math.floor(st.left / 60);
      const s = st.left % 60;
      clock.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      const pct = 1 - st.left / st.total;
      if (ring) ring.style.strokeDashoffset = String(2 * Math.PI * 54 * (1 - pct));
      modeLabel.textContent = st.mode === 'focus' ? t('tools.focus') : t('tools.break');
      const rec = read().days[dayKey()];
      sessEl.textContent = String((rec && rec.pomo) || 0);
    };
    const tick = () => {
      st.left--;
      if (st.left <= 0) {
        st.running = false;
        clearInterval(st.id);
        st.id = null;
        if (st.mode === 'focus') {
          const s = read();
          day(s, 'pomo');
          write(s);
        }
        if (app() && app().toast) app().toast(st.mode === 'focus' ? t('tools.break') + ' · 5:00' : t('tools.focus') + ' · 25:00');
        st.mode = st.mode === 'focus' ? 'break' : 'focus';
        st.total = (st.mode === 'focus' ? 25 : 5) * 60;
        st.left = st.total;
      }
      drawPomo();
    };
    $('[data-pomo-start]').addEventListener('click', () => {
      if (st.running) { clearInterval(st.id); st.id = null; st.running = false; return; }
      st.running = true;
      st.id = setInterval(tick, 1000);
    });
    $('[data-pomo-reset]').addEventListener('click', () => {
      clearInterval(st.id); st.id = null; st.running = false;
      st.total = (st.mode === 'focus' ? 25 : 5) * 60;
      st.left = st.total;
      drawPomo();
    });
    $$('[data-pomo-len]').forEach((b) => b.addEventListener('click', () => {
      clearInterval(st.id); st.id = null; st.running = false;
      st.mode = b.dataset.pomoLen === 'break' ? 'break' : 'focus';
      st.total = Number(b.dataset.min) * 60;
      st.left = st.total;
      drawPomo();
    }));
    drawPomo();
  }

  /* ------------------------------ printable sheet ------------------------------ */
  async function renderSheet() {
    const root = $('[data-sheet]');
    if (!root) return;
    const slug = new URLSearchParams(location.search).get('f');
    let deck;
    try {
      deck = await j('data/quizzes/' + encodeURIComponent(slug || '') + '.json');
    } catch (e) {
      root.innerHTML = `<div class="card"><h3>${esc(t('empty.title'))}</h3><p>${esc(t('empty.body'))}</p>
        <a class="btn btn-sm" href="/subjects" style="margin-top:12px">${esc(t('empty.subjects'))}</a></div>`;
      return;
    }
    const qs = deck.questions;
    const letters = 'ABCD';
    const body = qs.map((q, i) => `
      <li class="sheet-q">
        <p class="sheet-qt">${esc(q.q)}</p>
        <div class="sheet-opts">${q.c.map((c, k) => `<span><b>${letters[k]}</b> ${esc(c)}</span>`).join('')}</div>
      </li>`).join('');
    const key = qs.map((q, i) => `
      <li><b>${q.n || (i + 1)}. ${letters[q.a]}</b> ${esc(q.c[q.a])}${q.w ? ' — ' + esc(q.w) : ''}${q.p ? ` <span class="sheet-page">p${q.p}</span>` : ''}</li>`).join('');
    root.innerHTML = `
      <div class="sheet-head">
        <p class="eyebrow">${esc(t('sheet.eyebrow'))}</p>
        <h1>${esc(deck.title)}</h1>
        <p class="sheet-sub">${esc(deck.subject)} · ${esc(deck.file)} · ${qs.length} ${esc(t('sheet.questions'))}</p>
        <p class="note-line">${esc(deck.note)}</p>
        <div class="sheet-actions">
          <button class="btn btn-sm btn-primary" data-print>${esc(t('sheet.print'))}</button>
          <a class="btn btn-sm" href="/quiz?f=${encodeURIComponent(slug)}">${esc(t('sheet.practise'))}</a>
          <a class="btn btn-sm btn-ghost" href="/cards?f=${encodeURIComponent(slug)}">${esc(t('action.cards'))}</a>
        </div>
      </div>
      <ol class="sheet-list">${body}</ol>
      <section class="sheet-key">
        <h2>${esc(t('sheet.key'))}</h2>
        <ol class="sheet-key-list">${key}</ol>
      </section>`;
    const pb = $('[data-print]');
    if (pb) pb.addEventListener('click', () => window.print());
    if (new URLSearchParams(location.search).get('print') === '1') {
      setTimeout(() => { try { window.print(); } catch (e) {} }, 600);
    }
  }

  /* ------------------------------ boot ------------------------------ */
  function applyStatic() {
    $$('[data-s]').forEach((n) => { n.textContent = t(n.dataset.s); });
  }

  function boot() {
    const page = document.body.dataset.page;
    const run_ = async () => {
      try {
        applyStatic();
        if (page === 'study') await renderHub();
        else if (page === 'quiz') await renderQuiz();
        else if (page === 'cards') await renderCards();
        else if (page === 'progress') await renderProgress();
        else if (page === 'tools') await renderTools();
        else if (page === 'sheet') await renderSheet();
      } catch (err) {
        const root = $('[data-study-hub],[data-quiz],[data-cards],[data-progress],[data-tools]');
        if (root) root.innerHTML = `<div class="card"><h3>Something went wrong loading this page.</h3><p>${esc(String(err && err.message || err))}</p></div>`;
        console.error(err);
      }
    };
    run_();
    document.addEventListener('ph:lang', () => { run_(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { read, stats };
})();
