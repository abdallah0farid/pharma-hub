/* PHARMA HUB — app logic
   Created by Abdallah Farid
   Static site: reads data/library.json and data/search-index.json, both built
   from the batch's own files. No backend, no tracking, no accounts. */

const PH = (() => {
  'use strict';

  /* ------------------------------ i18n ------------------------------ */
  const I18N = {
    en: {
      'brand.sub': 'Abdallah Farid',
      'nav.home': 'Home',
      'nav.subjects': 'Subjects',
      'nav.study': 'My stats',
      'nav.tools': 'Tools',
      'nav.search': 'Search',
      'nav.status': 'Admin',
      'nav.guide': 'Site guide',
      'nav.about': 'About',
      'nav.grades': 'Grade calculator',
      'nav.favs': 'Favourite files',
      'nav.glossary': 'Subject glossary',
      'nav.timeline': 'Exam timeline',
      'nav.card': 'Progress card',
      'timeline.link': 'See the exam timeline',
      'subject.glossary': 'Subject glossary',
      'subject.card': 'Progress card',
      'subject.doneAll': 'Every file finished',
      'fav.add': 'Add to favourites',
      'fav.remove': 'Remove from favourites',
      'fav.added': 'Added to favourites',
      'fav.removed': 'Removed from favourites',
      'nav.menu': 'Menu',
      'nav.lang': 'العربية',
      'nav.langLabel': 'Switch language to Arabic',
      'nav.searchLabel': 'Search materials',

      'hero.eyebrow': 'Pharmacy 1 · Finals library',
      'hero.h1a': 'Your Pharmacy',
      'hero.h1b': 'Journey Starts Here.',
      'hero.sub': 'Every lecture, slide deck and PDF of your batch in one place. Open any file inside the site, or download it, on any device.',
      'hero.subAr': 'كل محتوى دفعتك في مكان واحد — محاضرات وسلايدات وملفات، تفتحها جوه الموقع على أي جهاز أو تحمّلها.',
      'hero.cta1': 'Explore subjects',
      'hero.cta2': 'Search materials',
      'hero.cta3': 'AI assistant',
      'hero.soon': 'Not active yet',
      'hero.badge': 'Live library · always up to date',
      'hero.meta1': 'Works on phone, tablet and desktop',
      'hero.meta2': 'Files open inside the site',
      'hero.meta3': 'Free, no account needed',

      'stats.subjects': 'Subjects',
      'stats.files': 'Files',
      'stats.pages': 'Pages & slides',
      'stats.size': 'Library size',
      'stats.filesNote': 'Files, not links',
      'stats.pagesNote': 'Counted from every file',
      'stats.subjectsNote': 'Semester 1',

      'home.subjects.title': 'Semester 1 subjects',
      'home.subjects.all': 'All subjects',
      'home.latest.eyebrow': 'New',
      'home.latest.title': 'Latest uploads',
      'home.latest.lead': 'Newest first, ready to open.',
      'home.recent.title': 'Recently opened',
      'home.recent.lead': 'Saved in this browser only. Nothing is sent anywhere.',
      'home.recent.empty': 'Files you open will show up here.',

      'subjects.title': 'Subjects',
      'subjects.lead': 'Semester 1. Every file keeps its own name, inside its subject.',
      'subjects.open': 'Open subject',
      'subjects.folder': 'Files folder',
      'subjects.lectures': 'lectures',
      'subjects.pages': 'pages',
      'subjects.files': 'files',

      'filter.all': 'All',
      'filter.pdf': 'PDF',
      'filter.pptx': 'Presentations',
      'filter.video': 'Video',
      'filter.image': 'Images',
      'filter.exam': 'Exams',
      'filter.summary': 'Summaries',
      'filter.lecture': 'Lecture',
      'filter.empty.hint': 'No files of this type in this subject yet.',

      'file.open': 'Open',
      'file.deckOriginal': 'Original explanation + ai',
      'file.deckNarration': 'Explain AI',
      'file.orig': 'original',
      'install.title': 'Install PHARMA HUB',
      'install.body': 'Put the library on your home screen: it opens like an app, keeps working when the connection drops, and your progress stays on this device.',
      'install.cta': 'Install',
      'install.later': 'Not now',
      'install.by': 'Abdallah Farid',
      'install.iosSteps': 'On iPhone: open this page in Safari, tap Share, then “Add to Home Screen”.',
      'install.androidSteps': 'On Android in Chrome: tap the ⋮ menu at the top right, then “Install app” (or “Add to Home screen”).',
      'deck.trackOriginal': 'Original audio',
      'deck.trackNarration': 'AI explanation',
      'deck.prev': 'Prev',
      'deck.next': 'Next',
      'deck.play': 'Play',
      'deck.pause': 'Pause',
      'deck.playOriginal': 'Play original',
      'deck.playNarration': 'Play narration',
      'deck.tapPlay': 'Tap play',
      'deck.pending': 'Narration pending',
      'deck.notGenerated': 'Narration not generated yet',
      'deck.auto': 'Auto-play the next slide',
      'deck.slideText': 'Slide text',
      'deck.mindmap': 'Mind map',
      'deck.originalFile': 'Original',
      'deck.noOriginalAudio': 'This slide has no original audio inside the file',
      'deck.title': 'Narrated deck',
      'deck.counter': 'Slide {n} of {total}',
      'deck.fullscreen': 'Full screen',
      'deck.playAria': 'Play',
      'file.download': 'Download',
      'file.originalOne': 'Original',
      'file.pages': 'pages',
      'file.slides': 'slides',
      'file.lecture': 'Lecture',
      'file.added': 'Added',
      'file.copy': 'copy',
      'file.original': 'PDF',
      'file.options': 'Options',
      'file.readOriginal': 'Read the original',
      'comp.eyebrow': 'Comprehensive questions',
      'comp.title': 'The whole course, question by question',
      'comp.lead': 'The questions file, and its answers right under it. Open either one inside the site, or download it exactly as it is.',
      'comp.questions': 'Questions',
      'comp.answers': 'Answers',
      'subject.empty.title': 'No files here yet',
      'subject.empty.body': 'This subject is on the platform and its files are on the way. Nothing is missing on your side.',
      'subject.empty.back': 'Back to the subjects',
      'file.questions': 'Questions',
      'file.cards': 'Flashcards',
      'file.sheet': 'Sheet + answers',
      'menu.solve': 'Solve the questions online',
      'menu.solveSub': '{n} questions, marked as you go',
      'menu.sheet': 'Open the study sheet',
      'menu.sheetSub': 'Questions with the answer key at the end',
      'menu.print': 'Print it or save as PDF',
      'menu.printSub': 'Opens the print dialog',
      'menu.cards': 'Flashcards for this lecture',
      'menu.cardsSub': '{n} cards',
      'menu.view': 'View the file inside the site',
      'menu.viewSub': 'Opens the original PDF right here',
      'menu.originalFile': 'Open the PDF file',
      'menu.originalSub': 'The untouched original',
      'menu.download': 'Download the original',
      'menu.downloadSub': 'Same file, same bytes',
      'menu.close': 'Close',
      'file.studyNote': 'Questions and flashcards on {a} of {b} files.',
      'subject.exam': 'Subject exam',

      'subject.back': 'All subjects',
      'subject.filesFolder': 'Open the files folder',
      'subject.searchInside': 'Search inside this subject',
      'subject.count': 'files',

      'search.title': 'Search',
      'search.lead': 'Searches file names and the text inside every PDF and slide deck.',
      'search.placeholder': 'Try "acids and bases", "alkene", "gravimetry"…',
      'search.hint': 'Type at least 2 letters.',
      'search.results': 'results',
      'search.result': 'result',
      'search.none.title': 'Nothing matched',
      'search.none.body': 'No file name or page text contains that. Try a shorter word, or browse the subject pages.',
      'search.inName': 'in the file name',
      'search.inContent': 'inside the document',
      'search.loading': 'Searching the library…',
      'search.recent': 'Recent searches',
      'search.suggest': 'Try one of these',

      'pitch.eyebrow': 'YOUR LIBRARY',
      'pitch.title': 'Your whole batch, in one place.',
      'pitch.lead': 'Eight subjects, seventy files, and twenty-eight lectures explained slide by slide out loud. Open, listen, revise. No account, no digging through links.',
      'pitch.c1.t': 'Every lecture of the batch',
      'pitch.c1.b': 'Eight subjects, every file under its own name, and a page for each subject. Open a file inside the site or download it.',
      'pitch.c2.t': 'Slides that talk',
      'pitch.c2.b': 'Twenty-eight lectures narrated slide by slide. Press play and listen, and every slide starts on its own as you flip.',
      'pitch.c3.t': 'Mind maps',
      'pitch.c3.b': 'A map for every lecture, readable whole on a phone without dragging sideways.',
      'pitch.c4.t': 'Questions and flashcards',
      'pitch.c4.b': 'Four question banks written from the lectures and 608 flashcards, with a mistake notebook and progress kept on your device.',
      'pitch.c5.t': 'Search inside the files',
      'pitch.c5.b': 'Type a word and find it inside the PDFs and slides, not just in titles. Ctrl+K from any page.',
      'pitch.c6.t': 'Opens on any device',
      'pitch.c6.b': 'Phone, tablet and desktop, and you can add it to your home screen so it opens like an app.',
      'pitch.close': 'Start with your subjects. Everything else is two taps away.',
      'lock.title': 'Private page',
      'lock.body': 'This admin page is private. Enter the username and password to open it.',
      'lock.user': 'Username',
      'lock.pass': 'Password',
      'lock.cta': 'Open the board',
      'lock.error': 'Wrong username or password.',
      'lock.throttled': 'Too many wrong attempts. Try again in {s} seconds.',
      'lock.out': 'Log out',
      'visits.title': 'Site visits',
      'visits.note': 'Counts once each time someone opens the site, not once per page.',
      'status.title': 'Control center',
      'status.lead': 'All the data and information: edit, add or remove.',
      'status.legend.live': 'Working now',
      'status.legend.backend': 'Needs a backend',
      'status.legend.key': 'Needs an API key',
      'status.legend.planned': 'Planned',
      'status.needs.title': 'What the next phases need from you',
      'status.summary.live': 'Working now',
      'status.summary.backend': 'Needs a backend',
      'status.summary.key': 'Needs an API key',
      'status.summary.planned': 'Planned',

      'about.title': 'About PHARMA HUB',
      'about.lead': 'PHARMA HUB was created to bring pharmacy students together through knowledge, technology, and smarter learning experiences.',
      'about.creator': 'Founder & Creator',
      'about.name': 'Abdallah Farid',
      'about.tagline': 'Study Smarter. Understand Deeper. Achieve More.',

      'modal.download': 'Download',
      'modal.original': 'Open the original',
      'modal.close': 'Close',
      'modal.loading': 'Loading preview…',
      'modal.blocked': 'If the preview stays empty, open the original file instead.',

      'toast.download': 'Download started',
      'toast.copied': 'Link copied',

      'footer.made': 'Abdallah Farid',
      'footer.for': 'Made for Pharmacy Students.',
      'footer.source': 'The files are the batch originals, opened and downloaded exactly as they are.',
      'footer.note': 'A static site with no accounts, no cookies and no tracking.',

      'error.title': 'Could not load the library',
      'error.body': 'The data file did not load. Reload the page.',

      'palette.placeholder': 'Search files, subjects, pages…',
      'palette.files': 'Files',
      'palette.pages': 'Pages',
      'palette.go': 'Go to',
      'palette.none': 'No matches',
      'lang.name': 'English'
    },
    ar: {
      'brand.sub': 'Abdallah Farid',
      'nav.home': 'الرئيسية',
      'nav.subjects': 'المواد',
      'nav.study': 'إحصائياتي',
      'nav.tools': 'الأدوات',
      'nav.search': 'بحث',
      'nav.status': 'Admin',
      'nav.guide': 'شرح الموقع',
      'nav.about': 'عن المنصة',
      'nav.grades': 'حاسبة الدرجات',
      'nav.favs': 'الملفات المفضلة',
      'nav.glossary': 'قاموس المصطلحات',
      'nav.timeline': 'تايم لاين الامتحانات',
      'nav.card': 'كارت التقدّم',
      'timeline.link': 'شوف تايم لاين الامتحانات',
      'subject.glossary': 'مصطلحات المادة',
      'subject.card': 'كارت التقدّم',
      'subject.doneAll': 'خلصت كل الملفات',
      'fav.add': 'ضيفه للمفضلة',
      'fav.remove': 'شيله من المفضلة',
      'fav.added': 'اتضاف للمفضلة',
      'fav.removed': 'اتشال من المفضلة',
      'nav.menu': 'القائمة',
      'nav.lang': 'English',
      'nav.langLabel': 'تغيير اللغة إلى الإنجليزية',
      'nav.searchLabel': 'ابحث في الملفات',

      'hero.eyebrow': 'فارما ١ · مكتبة الفاينل',
      'hero.h1a': 'رحلتك في الصيدلة',
      'hero.h1b': 'تبدأ من هنا.',
      'hero.sub': 'كل محاضرة وسلايد وملف PDF لدفعتك في مكان واحد. تفتح أي ملف جوه الموقع، أو تحمّله، على أي جهاز.',
      'hero.subAr': 'Every lecture, slide deck and PDF of your batch in one place. Open any file inside the site, or download it, on any device.',
      'hero.cta1': 'استكشف المواد',
      'hero.cta2': 'ابحث في الملفات',
      'hero.cta3': 'المساعد الذكي',
      'hero.soon': 'لسه مش شغال',
      'hero.badge': 'المكتبة شغالة · محدّثة على طول',
      'hero.meta1': 'شغال على الموبايل والتابلت والكمبيوتر',
      'hero.meta2': 'الملفات تفتح جوه الموقع',
      'hero.meta3': 'مجاني، ومن غير حساب',

      'stats.subjects': 'المواد',
      'stats.files': 'الملفات',
      'stats.pages': 'الصفحات والسلايدات',
      'stats.size': 'حجم المكتبة',
      'stats.filesNote': 'ملفات مش لينكات',
      'stats.pagesNote': 'محسوبة من كل ملف',
      'stats.subjectsNote': 'الفصل الأول',

      'home.subjects.title': 'مواد الفصل الأول',
      'home.subjects.all': 'كل المواد',
      'home.latest.eyebrow': 'جديد',
      'home.latest.title': 'آخر ما اتضاف',
      'home.latest.lead': 'الأحدث الأول، جاهز تفتحه على طول.',
      'home.recent.title': 'اتفتح قريب',
      'home.recent.lead': 'محفوظ في المتصفح ده بس. مفيش حاجة بتتبعت لأي مكان.',
      'home.recent.empty': 'أي ملف تفتحه هيظهر هنا.',

      'subjects.title': 'المواد',
      'subjects.lead': 'الفصل الأول. كل ملف محتفظ باسمه الأصلي، جوه مادته.',
      'subjects.open': 'افتح المادة',
      'subjects.folder': 'فولدر الملفات',
      'subjects.lectures': 'محاضرة',
      'subjects.pages': 'صفحة',
      'subjects.files': 'ملف',

      'filter.all': 'الكل',
      'filter.pdf': 'PDF',
      'filter.pptx': 'عروض',
      'filter.video': 'فيديو',
      'filter.image': 'صور',
      'filter.exam': 'امتحانات',
      'filter.summary': 'ملخصات',
      'filter.lecture': 'محاضرة',
      'filter.empty.hint': 'مفيش ملفات من النوع ده في المادة دي لحد دلوقتي.',

      'file.open': 'افتح',
      'file.deckOriginal': 'شرح أصلي + AI',
      'file.deckNarration': 'شرح AI',
      'file.orig': 'الأصل',
      'install.title': 'ثبّت PHARMA HUB',
      'install.body': 'خلّي المكتبة على شاشتك الرئيسية: تفتح زي أي تطبيق، وتشتغل من غير نت، وتقدمك محفوظ على جهازك.',
      'install.cta': 'ثبّت',
      'install.later': 'مش دلوقتي',
      'install.by': 'Abdallah Farid',
      'install.iosSteps': 'على الآيفون: افتح الصفحة دي في سفاري، دوس زر المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».',
      'install.androidSteps': 'على أندرويد في كروم: دوس على قائمة ⋮ فوق على اليمين، وبعدين «تثبيت التطبيق» (أو «إضافة إلى الشاشة الرئيسية»).',
      'deck.trackOriginal': 'الصوت الأصلي',
      'deck.trackNarration': 'شرح AI',
      'deck.prev': 'السابق',
      'deck.next': 'التالي',
      'deck.play': 'شغّل',
      'deck.pause': 'إيقاف مؤقت',
      'deck.playOriginal': 'شغّل الصوت الأصلي',
      'deck.playNarration': 'شغّل شرح AI',
      'deck.tapPlay': 'دوس شغّل',
      'deck.pending': 'الشرح لسه ما اتولّدش',
      'deck.notGenerated': 'الشرح الصوتي للملف ده لسه ما اتولّدش',
      'deck.auto': 'شغّل السلايد اللي بعدها أوتوماتيك',
      'deck.slideText': 'نص السلايد',
      'deck.mindmap': 'خريطة ذهنية',
      'deck.originalFile': 'الملف الأصلي',
      'deck.noOriginalAudio': 'السلايد دي مالهاش صوت أصلي جوه الملف',
      'deck.title': 'شرح مصوّر',
      'deck.counter': 'سلايد {n} من {total}',
      'deck.fullscreen': 'ملء الشاشة',
      'deck.playAria': 'شغّل',
      'file.download': 'تحميل',
      'file.originalOne': 'الأصل',
      'file.pages': 'صفحة',
      'file.slides': 'سلايد',
      'file.lecture': 'محاضرة',
      'file.added': 'اتضاف',
      'file.copy': 'نسخة',
      'file.original': 'PDF',
      'file.options': 'خيارات',
      'file.readOriginal': 'اقرأ الأصل',
      'comp.eyebrow': 'الأسئلة الشاملة',
      'comp.title': 'المنهج كله أسئلة',
      'comp.lead': 'ملف الأسئلة، وتحته الحل بتاعه على طول. تفتح أي واحد فيهم جوه الموقع، أو تنزّله زي ما هو بالظبط.',
      'comp.questions': 'الأسئلة',
      'comp.answers': 'الحل',
      'subject.empty.title': 'لسه مفيش ملفات هنا',
      'subject.empty.body': 'المادة موجودة على المنصة وملفاتها في الطريق. مفيش حاجة ناقصة عندك.',
      'subject.empty.back': 'ارجع للمواد',
      'file.questions': 'أسئلة',
      'file.cards': 'فلاش كاردز',
      'file.sheet': 'ورقة وإجابات',
      'menu.solve': 'حل الأسئلة أونلاين',
      'menu.solveSub': '{n} سؤال، وتصحح أول بأول',
      'menu.sheet': 'افتح ورقة المذاكرة',
      'menu.sheetSub': 'الأسئلة والإجابات في آخرها',
      'menu.print': 'اطبعها أو احفظها PDF',
      'menu.printSub': 'بتفتح نافذة الطباعة',
      'menu.cards': 'فلاش كاردز المحاضرة',
      'menu.cardsSub': '{n} كارت',
      'menu.view': 'اعرض الملف جوه الموقع',
      'menu.viewSub': 'الأصل بيفتح هنا على طول',
      'menu.originalFile': 'افتح ملف الـPDF',
      'menu.originalSub': 'الأصل زي ما هو',
      'menu.download': 'حمّل الأصل',
      'menu.downloadSub': 'نفس الملف ونفس البايتات',
      'menu.close': 'قفل',
      'file.studyNote': 'الأسئلة والفلاش كاردز على {a} من {b} ملف.',
      'subject.exam': 'امتحان المادة',

      'subject.back': 'كل المواد',
      'subject.filesFolder': 'افتح فولدر الملفات',
      'subject.searchInside': 'ابحث جوه المادة دي',
      'subject.count': 'ملف',

      'search.title': 'بحث',
      'search.lead': 'بيدور في أسماء الملفات وفي النص اللي جوه كل PDF وكل عرض.',
      'search.placeholder': 'جرّب "acids and bases" أو "alkene" أو "gravimetry"…',
      'search.hint': 'اكتب حرفين على الأقل.',
      'search.results': 'نتيجة',
      'search.result': 'نتيجة',
      'search.none.title': 'مفيش نتيجة',
      'search.none.body': 'مفيش اسم ملف أو نص صفحة فيه الكلمة دي. جرّب كلمة أقصر، أو اتفرج على صفحات المواد.',
      'search.inName': 'في اسم الملف',
      'search.inContent': 'جوه الملف',
      'search.loading': 'بيدور في المكتبة…',
      'search.recent': 'بحث سابق',
      'search.suggest': 'جرّب واحدة من دول',

      'pitch.eyebrow': 'مكتبتك',
      'pitch.title': 'دفعتك كلها في مكان واحد.',
      'pitch.lead': 'تمانية مواد وسبعين ملف، وتمانية وعشرين محاضرة مشروحة سلايد سلايد بالصوت. تفتح، تسمع، وتذاكر، من غير حساب ومن غير ما تدور في لينكات كتير.',
      'pitch.c1.t': 'كل محاضرات الدفعة',
      'pitch.c1.b': 'تمانية مواد، وكل ملف باسمه الأصلي، وصفحة لوحدها لكل مادة. تفتح الملف جوه الموقع أو تنزّله.',
      'pitch.c2.t': 'سلايدات بالصوت',
      'pitch.c2.b': 'تمانية وعشرين محاضرة مشروحة سلايد سلايد. تشغّل وتسمع، وكل سلايد بيشتغل لوحده أول ما تقلب عليه.',
      'pitch.c3.t': 'خرائط ذهنية',
      'pitch.c3.b': 'خريطة لكل محاضرة، تشوفها كاملة على الموبايل من غير ما تسحب يمين وشمال.',
      'pitch.c4.t': 'أسئلة وفلاش كاردز',
      'pitch.c4.b': 'أربع بنوك أسئلة من نص المحاضرات و٦٠٨ فلاش كارد، مع سجل أخطاء وتقدّم بيتحفظ على جهازك.',
      'pitch.c5.t': 'بحث جوه الملفات',
      'pitch.c5.b': 'تكتب كلمة وتلاقيها جوه الـPDF والسلايدات مش في العنوان بس، وCtrl+K من أي صفحة.',
      'pitch.c6.t': 'تفتح على أي جهاز',
      'pitch.c6.b': 'موبايل وتابلت وكمبيوتر، وتقدر تنزّلها على الشاشة الرئيسية وتفتح زي أي تطبيق.',
      'pitch.close': 'ابدأ من موادك، والباقي خطوتين.',
      'lock.title': 'صفحة خاصة',
      'lock.body': 'مركز التحكم ده خاص. اكتب اسم المستخدم وكلمة السر عشان تفتحه.',
      'lock.user': 'اسم المستخدم',
      'lock.pass': 'كلمة السر',
      'lock.cta': 'دخول',
      'lock.error': 'اسم المستخدم أو كلمة السر غلط.',
      'lock.throttled': 'محاولات غلط كتير. حاول تاني بعد {s} ثانية.',
      'lock.out': 'خروج',
      'visits.title': 'عدد زيارات الموقع',
      'visits.note': 'بيزيد مرة كل ما حد يفتح الموقع، مش مع كل صفحة.',
      'status.title': 'مركز تحكم',
      'status.lead': 'كل الداتا والمعلومات: تعديل أو إضافة أو إزالة',
      'status.legend.live': 'شغال دلوقتي',
      'status.legend.backend': 'محتاج سيرفر',
      'status.legend.key': 'محتاج مفتاح API',
      'status.legend.planned': 'مخطط له',
      'status.needs.title': 'المراحل الجاية محتاجة منك إيه',
      'status.summary.live': 'شغال دلوقتي',
      'status.summary.backend': 'محتاج سيرفر',
      'status.summary.key': 'محتاج مفتاح API',
      'status.summary.planned': 'مخطط له',

      'about.title': 'عن PHARMA HUB',
      'about.lead': 'PHARMA HUB اتعمل عشان يجمع طلبة الصيدلة حوالين المعرفة والتكنولوجيا وتجربة مذاكرة أذكى.',
      'about.creator': 'المؤسس والمنشئ',
      'about.name': 'عبدالله فريد',
      'about.tagline': 'ذاكر أذكى. افهم أعمق. اوصل أبعد.',

      'modal.download': 'تحميل',
      'modal.original': 'افتح الأصل',
      'modal.close': 'إغلاق',
      'modal.loading': 'بيحمّل المعاينة…',
      'modal.blocked': 'لو المعاينة فضلت فاضية، افتح الملف الأصلي.',

      'toast.download': 'التحميل بدأ',
      'toast.copied': 'اللينك اتنسخ',

      'footer.made': 'Abdallah Farid',
      'footer.for': 'اتعمل لطلبة الصيدلة.',
      'footer.source': 'الملفات هي أصول الدفعة، بتتفتح وتتنزّل زي ما هي بالظبط.',
      'footer.note': 'موقع ثابت من غير حسابات ومن غير كوكيز ومن غير تتبع.',

      'error.title': 'المكتبة مش راضية تحمّل',
      'error.body': 'ملف البيانات مفتحش. اعمل ريفريش للصفحة.',

      'palette.placeholder': 'ابحث في الملفات والمواد والصفحات…',
      'palette.files': 'ملفات',
      'palette.pages': 'صفحات',
      'palette.go': 'اذهب إلى',
      'palette.none': 'مفيش نتائج',
      'lang.name': 'العربية'
    }
  };

  const ICONS = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-35 12 12)"/><path d="M9.1 14.9 14.9 9.1"/><circle cx="17.4" cy="6.4" r="1.5" fill="currentColor" stroke="none"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5 9 12l3.5 3.5L20 7"/><path d="M15.5 7H20v4.5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1" fill="currentColor" stroke="none"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18.5 14.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5h4.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.8 10.8 6.4-3.9M8.8 13.2l6.4 3.9"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.5L5.2 17a2.4 2.4 0 0 0 2.1 3.5h9.4a2.4 2.4 0 0 0 2.1-3.5L14 8.5V3"/><path d="M7.4 14h9.2"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c0-8 5-14 16-15 0 11-6 16-13 15"/><path d="M9 15c2-3 5-5 8-6"/></svg>',
    molecule: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="17" r="2.2"/><circle cx="19" cy="17" r="2.2"/><path d="M10.6 7 6.4 15.1M13.4 7l4.2 8.1M7.2 17h9.6"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="m15.2 8.8-2 4.4-4.4 2 2-4.4z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2 2 0 0 1 6 3.5h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 18.5A2 2 0 0 1 6 16.5h13"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h3.7l2 2.5h7.3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.5 10.2 12.6 4.5 10.8 10.2 9z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.7l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9.2a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.8v.4"/><circle cx="12" cy="17.4" r="1" fill="currentColor" stroke="none"/><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="6.2" width="11.6" height="13.6" rx="2.4"/><path d="M7.6 3.6h9a2.4 2.4 0 0 1 2.4 2.4v10.6"/></svg>',
    math: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 4.5H6.8l5.2 7.5-5.2 7.5h10.7"/></svg>',
    language: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8"/><path d="M12 3.4c2.2 2.3 3.4 5.3 3.4 8.6s-1.2 6.3-3.4 8.6c-2.2-2.3-3.4-5.3-3.4-8.6S9.8 5.7 12 3.4z"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8.5 8-4 4 4 4"/><path d="m15.5 8 4 4-4 4"/><path d="m13.4 5.5-2.8 13"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 3.6h5.6l-.7 5 3.3 3.3H6.6l3.3-3.3z"/><path d="M12 11.9V20.4"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="3.4" width="6" height="6" rx="1.2"/><rect x="14.6" y="3.4" width="6" height="6" rx="1.2"/><rect x="3.4" y="14.6" width="6" height="6" rx="1.2"/><path d="M14.6 14.6h2.6v2.6h-2.6zM19.4 19.4h1.2M14.6 20.6h1.4M20.6 14.6v1.4"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.2" width="6" height="10.4" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/><path d="M12 17.8v3"/></svg>'
  };

  /* ------- what he marks on this device: done, continue, notes, plan ------- */
  Object.assign(I18N.en, {
    'file.done': 'Mark done',
    'file.doneOn': 'Done ✓',
    'file.cont': 'Continue · page {n}',
    'file.myNotes': '{n} notes',
    'subj.progress': '{a} of {b} files done',
    'subj.examIn': '{n} days to the exam',
    'subj.examToday': 'Exam day is today',
    'subj.examPast': 'The exam date has passed',
    'subj.planLine': 'About {n} file(s) a day',
    'subj.setDate': 'Set the exam date',
    'subj.quickQuiz': 'Quick quiz · 10',
    'subj.cardsLine': '{n} cards, one lecture at a time',
    'rev.title': 'Questions and revision',
    'rev.lead': '{n} revision and exam papers.',
    'rev.chip': 'Revision',
    'subj.lectures': 'Lectures',
    'file.narration': '{m} min of narration',
    'file.narrationOne': '1 min of narration',
    'file.narrationTwo': '2 min of narration',
    'subj.lecturesLead': '{n} lectures, each with its pages and its own narration.',
    'subj.questionsLine': '20 random questions out of {n}, answered one by one',

    'plan.title': 'Exam countdown and plan',
    'plan.lead': 'Pick the exam date for a subject. The site counts the days left and splits the files you have not marked done over them.',
    'plan.date': 'Exam date',
    'plan.left': '{n} days left',
    'plan.done': '{a} of {b} files done',
    'plan.perDay': '{n} file(s) a day',
    'plan.none': 'All the files are marked done.',
    'plan.clear': 'Clear the date',
    'plan.local': 'The date and the marks are stored in this browser only.',
    'exam.heroEyebrow': 'Final exam · Level 1',
    'exam.heroTitle': 'Organic exam Final',
    'exam.subjectDate': 'Exam:',
    'exam.started': 'It has started. The next exam is on the card below.',
    'exam.done': 'The exams are over.',
    'exam.days': 'days',
    'exam.hours': 'hours',
    'exam.mins': 'min',
    'exam.secs': 'sec',
    'exam.nextUp': 'Next up',
    'exam.schedule': 'From the faculty schedule, Level 1, first semester 2026/2027.',
    'share.open': 'Share the site',
    'share.title': 'Send the site to your class',
    'share.lead': 'This code opens the site on any phone. Point a camera at it, or send the link.',
    'share.qr': 'QR code for the site',
    'share.copyLink': 'Copy the link',
    'share.copied': 'Copied ✓',
    'share.message': 'A message you can paste',
    'share.copyMsg': 'Copy the message',
    'share.native': 'Share',
    'share.close': 'Close',
    'share.wa': 'Got a file? Send it',
    'today.eyebrow': 'Today',
    'today.title': "Today's plan",
    'today.lead': 'The files left in each subject, split over the days before its exam. The dates are the faculty schedule, not estimates.',
    'today.open': "See today's plan",
    'today.passed': 'The exam date has passed.',
    'today.noExam': 'No exam for this subject in the schedule.',
    'today.noFiles': 'No files for this subject yet.',
    'today.daysLeft': '{n} days left',
    'today.perDay': '{n} file(s) today',
    'today.examToday': 'Exam today',
    'today.started': 'The exam has started.',
    'stats.mine': 'My stats',
    'stats.mineLead': 'What you have done on this device, and nothing else.',
    'stats.filesDone': 'Files finished',
    'stats.notes': 'Notes written',
    'stats.quizAvg': 'Quiz average',
    'stats.sessions': 'Quiz sessions',
    'stats.none': 'Nothing yet. Open a file or answer a quiz and these fill up.',
  });
  Object.assign(I18N.ar, {
    'file.done': 'علّم كـ تم',
    'file.doneOn': 'تم ✓',
    'file.cont': 'كمّل من صفحة {n}',
    'file.myNotes': '{n} ملاحظة',
    'subj.progress': '{a} من {b} ملف خلصوا',
    'subj.examIn': 'باقي {n} يوم على الامتحان',
    'subj.examToday': 'الامتحان النهاردة',
    'subj.examPast': 'تاريخ الامتحان عدّى',
    'subj.planLine': 'حوالي {n} ملف في اليوم',
    'subj.setDate': 'حدد تاريخ الامتحان',
    'subj.quickQuiz': 'كويز سريع · 10',
    'subj.cardsLine': '{n} كارت، محاضرة محاضرة',
    'rev.title': 'الأسئلة والمراجعة',
    'rev.lead': '{n} ملفات مراجعة وامتحان.',
    'rev.chip': 'المراجعة',
    'subj.lectures': 'المحاضرات',
    'file.narration': 'شرح {m} دقايق',
    'file.narrationOne': 'شرح دقيقة واحدة',
    'file.narrationTwo': 'شرح دقيقتين',
    'subj.lecturesLead': '{n} محاضرة، كل واحدة بصفحاتها وشرحها لوحدها.',
    'subj.questionsLine': '٢٠ سؤال عشوائي من {n}، إجابة ورا إجابة',

    'plan.title': 'العد التنازلي وخطة المراجعة',
    'plan.lead': 'حدد تاريخ امتحان المادة، والموقع بيحسب الأيام الباقية ويقسم الملفات اللي لسه مخلصتهاش عليها.',
    'plan.date': 'تاريخ الامتحان',
    'plan.left': 'باقي {n} يوم',
    'plan.done': '{a} من {b} ملف خلصوا',
    'plan.perDay': '{n} ملف في اليوم',
    'plan.none': 'كل الملفات متعلّمة كـ تم.',
    'plan.clear': 'امسح التاريخ',
    'plan.local': 'التاريخ والعلامات محفوظين في المتصفح ده بس.',
    'exam.heroEyebrow': 'امتحان الفاينال · المستوى الأول',
    'exam.heroTitle': 'Organic exam Final',
    'exam.subjectDate': 'الامتحان:',
    'exam.started': 'الامتحان بدأ. اللي بعده على الكارت تحت.',
    'exam.done': 'الامتحانات خلصت.',
    'exam.days': 'يوم',
    'exam.hours': 'ساعة',
    'exam.mins': 'دقيقة',
    'exam.secs': 'ثانية',
    'exam.nextUp': 'اللي بعده',
    'exam.schedule': 'من جدول الكلية، المستوى الأول، الفصل الدراسي الأول 2026/2027.',
    'share.open': 'شارك الموقع',
    'share.title': 'ابعت الموقع للدفعة',
    'share.lead': 'الكود ده يفتح الموقع على أي موبايل. صوّره بالكاميرا، أو ابعت اللينك.',
    'share.qr': 'كود QR للموقع',
    'share.copyLink': 'انسخ اللينك',
    'share.copied': 'اتنسخ ✓',
    'share.message': 'رسالة جاهزة تبعتها',
    'share.copyMsg': 'انسخ الرسالة',
    'share.native': 'شارك',
    'share.close': 'إغلاق',
    'share.wa': 'عندك ملف؟ ابعته',
    'today.eyebrow': 'النهاردة',
    'today.title': 'خطة النهاردة',
    'today.lead': 'الملفات اللي باقية في كل مادة، مقسومة على الأيام اللي قبل امتحانها. التواريخ من جدول الكلية، مش تقديرات.',
    'today.open': 'شوف خطة النهاردة',
    'today.passed': 'تاريخ الامتحان عدّى.',
    'today.noExam': 'المادة دي ملهاش امتحان في الجدول.',
    'today.noFiles': 'مفيش ملفات للمادة دي لحد دلوقتي.',
    'today.daysLeft': 'باقي {n} يوم',
    'today.perDay': '{n} ملف النهاردة',
    'today.examToday': 'الامتحان النهاردة',
    'today.started': 'الامتحان بدأ.',
    'stats.mine': 'إحصائياتي',
    'stats.mineLead': 'اللي عملته إنت على الجهاز ده، ومش حاجة تانية.',
    'stats.filesDone': 'ملفات خلصتها',
    'stats.notes': 'ملاحظات كتبتها',
    'stats.quizAvg': 'متوسط الكويز',
    'stats.sessions': 'جلسات كويز',
    'stats.none': 'لسه مفيش حاجة. افتح ملف أو حل كويز والأرقام هتظهر هنا.',
  });
  const tv = (key, vars) => {
    let out = t(key);
    Object.keys(vars || {}).forEach((k) => { out = out.split('{' + k + '}').join(vars[k]); });
    /* English counts one day as "1 day", not "1 days" */
    if (state.lang === 'en' && vars && Number(vars.n) === 1) out = out.replace(/\bdays\b/, 'day');
    return out;
  };
  const store = () => window.PH_STORE || null;
  /* The key a file is remembered under: its own path for the files this site
     serves, its id for the ones that open in the built-in viewer. */
  function fileKey(f) { return f.local && f.view ? f.view : f.id; }
  /* A file this site holds itself downloads as itself, under the name he sees.
     A file that still lives elsewhere keeps its plain link. */
  function servedFile(f) { return !!(f.local || f.served); }
  /* The page in this site that reads a file page by page, when there is one. */
  function readerUrl(f) {
    const sid = fileKey(f);
    if (f.openUrl) {
      const u = f.openUrl;
      return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'id=' + encodeURIComponent(sid) + '&s=' + encodeURIComponent(f.subject || '');
    }
    if (f.exam) {
      return '/exam.html?f=' + encodeURIComponent(f.exam.url) + '&n=' + encodeURIComponent(f.exam.name) +
        '&id=' + encodeURIComponent(f.exam.url) + '&s=' + encodeURIComponent(f.subject || '');
    }
    return '';
  }
  function daysLeft(dateStr) {
    if (!dateStr) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    return Math.round((d - now) / 86400000);
  }
  function planOf(slug, files) {
    const S = store();
    const ids = files.map(fileKey);
    const done = S ? S.doneCount(ids) : 0;
    const total = files.length;
    const left = Math.max(0, total - done);
    const date = S ? S.examDate(slug) : '';
    const days = daysLeft(date);
    const perDay = (days && days > 0) ? Math.ceil(left / days) : left;
    return { date, days, done, total, left, perDay, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* -------------------- exam schedule and countdowns -------------------- */
  /* The eight exams of Level 1, read from the faculty's own schedule and kept
     in data/exams.json as absolute instants with a +02:00 offset, so the
     countdown is right whatever timezone the phone is set to. */
  let examsCache = null;
  async function loadExams() {
    if (examsCache) return examsCache;
    try {
      const r = await fetch('data/exams.json', { cache: 'no-cache' });
      examsCache = await r.json();
    } catch (e) { examsCache = { exams: [] }; }
    return examsCache;
  }
  const examList = () => (examsCache && examsCache.exams) || [];
  const examFor = (slug) => examList().find((e) => e.subject === slug) || null;
  const nextExam = (now) => examList().find((e) => new Date(e.startISO).getTime() > (now || Date.now())) || null;
  function fmtExamWhen(e, lang) {
    if (!e) return '';
    const d = new Date(e.startISO);
    const day = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }).format(d);
    return day + ' · ' + e.start + '–' + e.end;
  }
  function clockParts(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  function clockHtml(p) {
    const pad = (n) => String(n).padStart(2, '0');
    /* English counts one day as "1 day", not "1 days" */
    const dayLabel = (state.lang === 'en' && Number(p.d) === 1) ? 'day' : t('exam.days');
    return `<div class="clock-units">
        <div class="cu"><b>${p.d}</b><span>${dayLabel}</span></div>
        <div class="cu"><b>${pad(p.h)}</b><span>${t('exam.hours')}</span></div>
        <div class="cu"><b>${pad(p.m)}</b><span>${t('exam.mins')}</span></div>
        <div class="cu"><b>${pad(p.s)}</b><span>${t('exam.secs')}</span></div>
      </div>`;
  }
  const examTitle = (e) => (e ? e.short + ' exam Final' : '');

  const state = {
    lang: 'en',
    lib: null,
    index: null,
    indexPromise: null,
    study: null,
    studyPromise: null,
    site: { whatsapp: '' }
  };

  /* ------------------------------ utils ------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

  function fmtSize(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }
  const fmtNum = (n) => (n == null ? '—' : n.toLocaleString('en-US'));
  const icon = (name) => ICONS[name] || '';

  function toast(msg) {
    let el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-open'), 2600);
  }

  /* ------------------------------ i18n apply ------------------------------ */
  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
    $$('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    const langBtn = $('[data-lang-toggle]');
    if (langBtn) {
      const label = langBtn.querySelector('[data-lang-text]');
      if (label) label.textContent = t('nav.lang');
      langBtn.setAttribute('aria-label', t('nav.langLabel'));
    }
    const title = document.body.dataset.titleKey;
    if (title) document.title = t(title) + ' · PHARMA HUB';
  }

  function setLang(lang) {
    state.lang = lang === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem('ph.lang', state.lang); } catch (e) {}
    applyI18n();
    document.dispatchEvent(new CustomEvent('ph:lang'));
  }

  /* ------------------------------ data ------------------------------ */
  async function loadLib() {
    if (state.lib) return state.lib;
    const res = await fetch('data/library.json');
    if (!res.ok) throw new Error('library ' + res.status);
    state.lib = await res.json();
    return state.lib;
  }

  function loadIndex() {
    if (state.index) return Promise.resolve(state.index);
    if (state.indexPromise) return state.indexPromise;
    state.indexPromise = fetch('data/search-index.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => { state.index = j; return j; })
      .catch(() => { state.index = {}; return {}; });
    return state.indexPromise;
  }

  const subjectBySlug = (slug) => (state.lib ? state.lib.subjects.find((s) => s.slug === slug) : null);
  const filesOf = (slug) => (state.lib ? state.lib.files.filter((f) => f.subject === slug) : []);

  /* ------------------------------ components ------------------------------ */
  /* Which lecture file has practice questions / flashcards, keyed by the file id,
     so every file row can carry the study actions that belong to it. */
  function loadStudyIndex() {
    if (state.study) return Promise.resolve(state.study);
    if (state.studyPromise) return state.studyPromise;
    state.studyPromise = fetch('data/study/index.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { subjects: [] }))
      .then((d) => {
        const map = {};
        (d.subjects || []).forEach((sub) => (sub.lectures || []).forEach((l) => {
          const rec = { slug: l.slug, questions: l.questions, cards: l.cards, title: l.title, subject: sub.slug };
          if (l.fileId) map[l.fileId] = rec;
          if (l.file) map[studyKey(l.file)] = rec;
          map['slug:' + l.slug] = rec;
        }));
        state.study = map;
        return map;
      })
      .catch(() => { state.study = {}; return state.study; });
    return state.studyPromise;
  }

  const studyKey = (name) => String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();

  /* One lecture's practice sets. The index can be keyed by the Drive id or, for a
     lecture served from this site, by its file name; either one finds it. */
  function studyOf(f) {
    if (!f || !state.study) return null;
    return state.study[f.id] || state.study[studyKey(f.name)] || null;
  }

  const studyBySlug = (slug) => (state.study && state.study['slug:' + slug]) || null;

  function studyRow(f) {
    const s = studyOf(f);
    if (!s) return '';
    const bits = [];
    // A lecture only shows the Questions chip once a question set exists for it.
    if (s.questions > 0) {
      bits.push(`<button class="study-chip" data-study-menu="${f.id}" aria-haspopup="dialog">${icon('quiz')}${t('file.questions')}<b>${s.questions}</b></button>`);
    }
    if (s.cards > 0) {
      bits.push(`<a class="study-chip" href="/cards?f=${encodeURIComponent(s.slug)}">${icon('cards')}${t('file.cards')}<b>${s.cards}</b></a>`);
    }
    if (s.questions > 0) {
      bits.push(`<a class="study-chip" href="/sheet?f=${encodeURIComponent(s.slug)}">${icon('book')}${t('file.sheet')}</a>`);
    }
    return bits.length ? `<div class="study-actions">${bits.join('')}</div>` : '';
  }

  /* A lecture with its own revision paper carries a chip straight to it. */
  function revRow(f) {
    // A revision paper can belong to more than one lecture (e.g. binary + quantum).
    const rev = state.lib && state.lib.files.find((x) => (Array.isArray(x.revFor) ? x.revFor.indexOf(f.id) !== -1 : x.revFor === f.id));
    if (!rev) return '';
    return `<div class="study-actions"><button class="study-chip rev-chip" type="button" data-preview="${esc(rev.id)}">${icon('book')}${t('rev.chip')}</button></div>`;
  }

  function subjectCard(s) {
    const accent = s.color;
    const pinned = isPinned(s.slug);
    return `<a class="subject-card${pinned ? ' is-pinned' : ''}" href="/subject?s=${s.slug}"
        style="--accent:${accent};--accent-soft:${accent}22;--accent-line:${accent}66" data-subject="${s.slug}">
        <button class="pin-btn${pinned ? ' is-on' : ''}" type="button" data-pin="${esc(s.slug)}"
          aria-pressed="${pinned ? 'true' : 'false'}"
          aria-label="${esc(t(pinned ? 'pin.remove' : 'pin.add'))}" title="${esc(t(pinned ? 'pin.remove' : 'pin.add'))}">${icon('pin')}</button>
        <div class="subject-top">
          <span class="subject-icon">${icon(s.icon)}</span>
          <div>
            <h3>${esc(s.name)}</h3>
            <div class="ar-name" lang="ar" dir="auto">${esc(s.nameAr)}</div>
          </div>
        </div>
        <div class="subject-figs">
          <span><b>${s.fileCount}</b> ${t('subjects.files')}</span>
          <span><b>${s.pages}</b> ${t('subjects.pages')}</span>
          <span><b>${fmtSize(s.size)}</b></span>
        </div>
        ${examChipHtml(s.slug)}
        <div class="subject-foot">
          <span class="subject-go">${t('subjects.open')} ${icon('arrow')}</span>
        </div>
      </a>`;
  }

  /* A small live countdown on each subject card: how long until that subject's
     own exam, from the faculty schedule. Nothing is shown for a subject the
     schedule does not list. */
  function examChipHtml(slug) {
    const e = examFor(slug);
    if (!e) return '';
    return `<div class="exam-chip" data-exam-chip="${esc(slug)}">${examChipText(e)}</div>`;
  }
  function examChipText(e) {
    if (!e) return '';
    const ms = new Date(e.startISO).getTime() - Date.now();
    if (ms <= 0) {
      const end = new Date(e.endISO).getTime();
      return Date.now() < end ? t('today.started') : t('subj.examPast');
    }
    const p = clockParts(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return tv('today.daysLeft', { n: p.d }) + ' · ' + pad(p.h) + ':' + pad(p.m);
  }
  function startExamChips() {
    if (startExamChips._t) return;
    startExamChips._t = setInterval(() => {
      $$('[data-exam-chip]').forEach((el) => {
        const e = examFor(el.dataset.examChip);
        if (e) el.textContent = examChipText(e);
      });
    }, 30000);
  }

  /* The row's way in is the narrated deck; the original file keeps its own chip.
     A PowerPoint original carries his own recorded audio, a PDF carries mine. */
  function deckSlug(f) {
    const d = (f.derived || []).find((x) => x.deck);
    return d ? d.deck : '';
  }
  function primaryOpen(f, cls) {
    const slug = deckSlug(f);
    if (!slug) return `<button class="${cls}" data-preview="${f.id}">${icon('open')}${t('file.open')}</button>`;
    const label = f.ext === 'pptx' ? t('file.deckOriginal') : t('file.deckNarration');
    return `<a class="${cls}" href="deck.html?d=${encodeURIComponent(slug)}">${icon('open')}${esc(label)}</a>`;
  }

  /* Derived copies (a PowerPoint version, a mind map) sit beside the original.
     The original keeps its name, its bytes and the open/download buttons. */
  function derivedRow(f) {
    // A file the site serves itself has no copies to offer, so it gets the same
    // row controls in their own form: the original, its download, and the menu.
    if (f.local) {
      // The open and download buttons already sit at the end of the row, so these
      // are only the things they do not cover: reading the original in place, and the menu.
      const read = f.ext === 'pdf'
        ? `<a class="derived-chip" href="/exam.html?f=${encodeURIComponent(f.view)}&n=${encodeURIComponent(f.name)}">${icon('book')}<span>${t('file.readOriginal')}</span></a>`
        : '';
      return `<div class="derived-row">
          ${read}
          <button class="derived-chip" data-study-menu="${f.id}" aria-haspopup="dialog">${icon('folder')}<span>${t('file.options')}</span></button>
        </div>`;
    }
    const examChip = f.exam
      ? `<a class="derived-chip exam-chip" href="/exam.html?f=${encodeURIComponent(f.exam.url)}&n=${encodeURIComponent(f.exam.name)}">
            ${icon('open')}<span>${esc(f.exam.label)}</span><em>${esc(t('file.original'))}</em>
          </a>`
      : '';
    if (!f.derived || !f.derived.length) return examChip ? `<div class="derived-row">${examChip}</div>` : '';
    return `<div class="derived-row">${examChip}
        ${f.derived.map((d) => {
          if (d.deck) {
            return `<button class="derived-chip" data-preview="${f.id}">
              ${icon('open')}<span>${t('file.original')}</span><em>${t('file.orig')}</em>
            </button>`;
          }
          const target = d.kind === 'mindmap' ? '' : ' target="_blank" rel="noopener"';
          return `<a class="derived-chip" href="${esc(d.url)}"${target}>
            ${icon(d.kind === 'mindmap' ? 'spark' : 'open')}<span>${esc(d.label)}</span><em>${t('file.copy')}</em>
          </a>`;
        }).join('')}
      </div>`;
  }

  /* Done mark, the page he stopped on, and how many notes he wrote on the
     file, right on its row. Nothing is sent anywhere: it is this browser. */
  function markRow(f) {
    const S = store();
    if (!S) return '';
    const id = fileKey(f);
    const done = S.isDone(id);
    const last = S.lastPage(id);
    const notes = S.markCount(id);
    const url = readerUrl(f);
    const bits = [`<button class="study-chip mark-chip${done ? ' is-done' : ''}" data-done-toggle="${esc(id)}" aria-pressed="${done}">
        ${icon('check')}${done ? t('file.doneOn') : t('file.done')}</button>`];
    if (url && last > 1) {
      bits.push(`<a class="study-chip" href="${esc(url)}">${icon('open')}${tv('file.cont', { n: last })}</a>`);
    }
    if (url && notes > 0) {
      bits.push(`<a class="study-chip" href="${esc(url)}">${icon('book')}${tv('file.myNotes', { n: notes })}</a>`);
    }
    return `<div class="study-actions">${bits.join('')}</div>`;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest ? e.target.closest('[data-done-toggle]') : null;
    if (!btn) return;
    e.preventDefault();
    const S = store();
    if (!S) return;
    const on = S.toggleDone(btn.dataset.doneToggle);
    btn.classList.toggle('is-done', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = icon('check') + (on ? t('file.doneOn') : t('file.done'));
  });
  /* the exam date he picks, from either the subject page or the plan card */
  document.addEventListener('change', (e) => {
    const inp = e.target.closest ? e.target.closest('input[data-exam-date]') : null;
    if (!inp) return;
    const S = store();
    if (!S) return;
    S.setExamDate(inp.getAttribute('data-exam-slug') || '', inp.value || '');
  });

  function fileRow(f, opts = {}) {
    const isPptx = f.ext === 'pptx';
    const S = store();
    const favOn = S ? S.isFav(f.id) : false;
    const favLabel = t(favOn ? 'fav.remove' : 'fav.add');
    const pagesLabel = f.pages ? `<span>${fmtNum(f.pages)} ${isPptx ? t('file.slides') : t('file.pages')}</span>` : '';
    const narrMins = f.narrationSeconds ? Math.max(1, Math.round(f.narrationSeconds / 60)) : 0;
    const narrKey = narrMins === 1 ? 'file.narrationOne' : narrMins === 2 ? 'file.narrationTwo' : 'file.narration';
    const narrLabel = f.narrationSeconds ? `<span>${tv(narrKey, { m: narrMins })}</span>` : '';
    const lec = f.lecture ? `<span class="lecture-tag">${t('file.lecture')} ${f.lecture}</span>` : '';
    const subj = opts.showSubject && state.lib
      ? `<span>${esc((state.lib.subjects.find((s) => s.slug === f.subject) || {}).name || '')}</span>` : '';
    return `<div class="file-row" data-file="${f.id}">
        <div class="file-icon ${isPptx ? 'pptx' : ''}">${isPptx ? 'PPTX' : 'PDF'}</div>
        <div>
          <a class="file-name" href="#" data-preview="${f.id}">${esc(f.name)}</a>
          ${f.tag ? `<span class="pair-tag ${f.tag === 'answers' ? 'is-answers' : 'is-questions'}">${t(f.tag === 'answers' ? 'comp.answers' : 'comp.questions')}</span>` : ''}
          <div class="file-meta">
            ${subj}
            ${pagesLabel}
            ${narrLabel}
            <span>${fmtSize(f.size)}</span>
            <span>${t('file.added')} ${esc(f.modified)}</span>
            ${lec}
          </div>
          ${markRow(f)}
          ${derivedRow(f)}
          ${studyRow(f)}
          ${revRow(f)}
        </div>
        <div class="file-actions">
          <button class="fav-btn${favOn ? ' is-on' : ''}" type="button" data-fav="${f.id}" aria-pressed="${favOn}" aria-label="${esc(favLabel)}" title="${esc(favLabel)}">${icon('star')}</button>
          ${f.qr ? `<button class="icon-btn qr-btn" type="button" data-qr="${esc(f.id)}" aria-label="${esc(t('menu.qr'))}" title="${esc(t('menu.qr'))}">${icon('qr')}</button>` : ''}
          ${primaryOpen(f, 'btn btn-sm btn-primary')}
          <a class="btn btn-sm" href="${f.download}" data-download="${f.id}" rel="noopener"${servedFile(f) ? ` download="${esc(f.name)}"` : ''}>${icon('download')}${t('file.download')}</a>
        </div>
      </div>`;
  }

  /* ------------------------------ recent files ------------------------------ */
  const RECENT_KEY = 'ph.recent';
  function readRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }
  function pushRecent(id) {
    try {
      const list = readRecent().filter((x) => x !== id);
      list.unshift(id);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (e) {}
  }

  /* ------------------------------ preview modal ------------------------------ */
  let modalEl = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.innerHTML = `<div class="modal-card">
        <div class="modal-head">
          <span class="modal-title" data-modal-title></span>
          <div class="modal-actions">
            <a class="btn btn-sm" data-modal-download rel="noopener">${icon('download')}<span>${t('modal.download')}</span></a>
            <button class="icon-btn" data-modal-close aria-label="${t('modal.close')}">${icon('close')}</button>
          </div>
        </div>
        <div class="modal-body"><iframe data-modal-frame title="preview" allow="autoplay" loading="lazy"></iframe></div>
      </div>`;
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl || e.target.closest('[data-modal-close]')) closePreview();
    });
    return modalEl;
  }

  function openPreview(id) {
    const f = state.lib && state.lib.files.find((x) => x.id === id);
    if (!f) return;
    // A file the site serves itself gets the site's own page-by-page reader.
    if (f.openUrl) {
      pushRecent(id);
      document.dispatchEvent(new CustomEvent('ph:recent'));
      location.href = readerUrl(f);
      return;
    }
    const el = ensureModal();
    $('[data-modal-title]', el).textContent = f.name;
    $('[data-modal-frame]', el).src = f.preview;
    $('[data-modal-download]', el).href = f.download;
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    pushRecent(id);
    document.dispatchEvent(new CustomEvent('ph:recent'));
  }
  function closePreview() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    const frame = $('[data-modal-frame]', modalEl);
    if (frame) frame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  /* ------------------------------ search ------------------------------ */
  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function highlight(text, terms) {
    let out = esc(text);
    terms.forEach((term) => {
      if (term.length < 2) return;
      const re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function searchAll(query, filters = {}) {
    const lib = state.lib;
    if (!lib) return [];
    const terms = normalize(query).split(' ').filter((x) => x.length >= 2);
    if (!terms.length) return [];
    const results = [];
    lib.files.forEach((f) => {
      if (filters.subject && f.subject !== filters.subject) return;
      if (filters.type && f.ext !== filters.type) return;
      const nameNorm = normalize(f.name);
      const subjName = normalize((lib.subjects.find((s) => s.slug === f.subject) || {}).name || '');
      let score = 0;
      let nameHits = 0;
      terms.forEach((term) => {
        if (nameNorm.includes(term)) { nameHits += 1; score += 12; }
        else if (subjName.includes(term)) { score += 4; }
      });
      let contentHit = null;
      if (state.index && state.index[f.id]) {
        const pages = state.index[f.id];
        for (const [pageNo, pageText] of pages) {
          const pn = normalize(pageText);
          let hits = 0;
          terms.forEach((term) => { if (pn.includes(term)) hits += 1; });
          if (hits === terms.length || (hits > 0 && terms.length === 1)) {
            contentHit = { page: pageNo, text: pageText, hits };
            score += 6 * hits;
            break;
          }
        }
      }
      if (nameHits === terms.length) score += 10;
      if (score > 0) results.push({ file: f, score, contentHit, nameHits });
    });
    results.sort((a, b) => b.score - a.score || a.file.name.localeCompare(b.file.name));
    return results;
  }

  function snippetFor(hit, terms) {
    if (!hit) return '';
    const text = hit.text;
    const norm = normalize(text);
    let pos = -1;
    terms.forEach((term) => {
      if (pos >= 0) return;
      const i = norm.indexOf(term);
      if (i >= 0) pos = i;
    });
    if (pos < 0) pos = 0;
    const start = Math.max(0, pos - 110);
    const slice = text.slice(start, start + 300);
    return (start > 0 ? '… ' : '') + highlight(slice, terms) + ' …';
  }

  /* ------------------------------ pages ------------------------------ */
  async function renderHome() {
    const lib = await loadLib();
    await loadExams();
    const s = lib.stats;

    const subjWrap = $('[data-subjects-preview]');
    if (subjWrap) subjWrap.innerHTML = orderedSubjects(lib.subjects).map(subjectCard).join('');

    const latest = [...lib.files]
      .sort((a, b) => String(b.modifiedISO || '').localeCompare(String(a.modifiedISO || '')))
      .slice(0, 6);
    const latestWrap = $('[data-latest]');
    if (latestWrap) latestWrap.innerHTML = latest.map((f) => fileRow(f, { showSubject: true })).join('');

    renderRecent();
    document.addEventListener('ph:recent', renderRecent);
    renderExamHero();
    startExamChips();
  }

  /* One big countdown under his name. It counts to the first exam that has not
     started, and when that one starts it rolls to the next by itself. */
  async function renderExamHero() {
    const wrap = $('[data-exam-hero]');
    if (!wrap) return;
    await loadExams();
    let shown = '';
    const draw = () => {
      const e = nextExam();
      if (!e) {
        if (shown !== 'done') {
          shown = 'done';
          wrap.innerHTML = `<div class="exam-hero"><p class="exam-hero-eyebrow">${t('exam.heroEyebrow')}</p>
              <h2 class="exam-hero-title">${t('exam.done')}</h2></div>`;
        }
        return;
      }
      const ms = new Date(e.startISO).getTime() - Date.now();
      const key = e.subject + '|' + e.startISO;
      if (key !== shown) {
        shown = key;
        wrap.innerHTML = `<div class="exam-hero">
            <p class="exam-hero-eyebrow">${t('exam.heroEyebrow')}</p>
            <h2 class="exam-hero-title">${esc(examTitle(e))}</h2>
            <p class="exam-hero-sub">${esc(fmtExamWhen(e, state.lang))}</p>
            <div data-clock>${clockHtml(clockParts(ms))}</div>
            <p class="exam-hero-note">${t('exam.schedule')}</p>
            <a class="exam-hero-link" href="/timeline">${t('timeline.link')}${icon('arrow')}</a>
          </div>`;
      } else {
        const c = wrap.querySelector('[data-clock]');
        if (c) c.innerHTML = clockHtml(clockParts(ms));
      }
    };
    draw();
    clearInterval(renderExamHero._t);
    renderExamHero._t = setInterval(draw, 1000);
    if (!renderExamHero._wired) {
      renderExamHero._wired = true;
      document.addEventListener('ph:lang', () => { shown = ''; draw(); });
    }
  }

  function renderRecent() {
    const wrap = $('[data-recent]');
    if (!wrap || !state.lib) return;
    const ids = readRecent();
    const files = ids.map((id) => state.lib.files.find((f) => f.id === id)).filter(Boolean);
    if (!files.length) {
      wrap.innerHTML = `<div class="empty">
          <span class="empty-icon">${icon('folder')}</span>
          <h3>${t('home.recent.title')}</h3>
          <p>${t('home.recent.empty')}</p>
        </div>`;
      return;
    }
    wrap.innerHTML = files.map((f) => fileRow(f, { showSubject: true })).join('');
  }

  async function renderSubjects() {
    const lib = await loadLib();
    await loadExams();
    const wrap = $('[data-subjects]');
    if (wrap) {
      wrap.innerHTML = orderedSubjects(lib.subjects).map(subjectCard).join('');
      startExamChips();
    }
  }

  async function renderSubjectPage() {
    const lib = await loadLib();
    const slug = new URLSearchParams(location.search).get('s') || (lib.subjects[0] && lib.subjects[0].slug);
    const s = subjectBySlug(slug);
    if (!s) { location.replace('/subjects'); return; }
    document.title = s.name + ' · PHARMA HUB';
    document.body.style.setProperty('--accent', s.color);
    const files = filesOf(slug);
    /* revision and exam papers sit in their own section, not mixed into the lectures */
    const revFiles = files.filter((f) => f.group === 'revision');
    const mainFiles = files.filter((f) => f.group !== 'revision');
    /* counts the hero shows before the file list: cards and questions across the subject */
    const cardCount = files.reduce((n, f) => { const st = studyOf(f); return n + (st ? st.cards || 0 : 0); }, 0);
    const quizCount = files.reduce((n, f) => { const st = studyOf(f); return n + (st ? st.questions || 0 : 0); }, 0);

    const hero = $('[data-subject-hero]');
    hero.style.setProperty('--accent', s.color);
    hero.style.setProperty('--accent-soft', s.color + '26');
    hero.innerHTML = `
      <div class="breadcrumb"><a href="subjects.html">${t('subject.back')}</a><span>/</span><span>${esc(s.name)}</span></div>
      <div class="subject-top" style="gap:16px;align-items:center">
        <span class="subject-icon" style="width:52px;height:52px;border-radius:16px">${icon(s.icon)}</span>
        <div>
          <h1>${esc(s.name)}</h1>
          <div class="ar-name" lang="ar" dir="auto" style="color:var(--muted);font-family:var(--font-ar)">${esc(s.nameAr)}</div>
        </div>
      </div>
      <div class="subject-figs" style="margin-top:16px;font-size:.85rem">
        <span><b>${files.length}</b> ${t('subjects.files')}</span>
        <span><b>${s.pdf}</b> PDF</span>
        <span><b>${s.pptx}</b> PPTX</span>
        <span><b>${s.pages}</b> ${t('subjects.pages')}</span>
        <span><b>${fmtSize(s.size)}</b></span>
      </div>
      <div class="subj-progress" data-subj-progress></div>
      <div class="plan-card" data-subj-plan></div>
      <div class="toolbar" style="margin-top:20px;margin-bottom:0">
        ${s.folderUrl ? `<a class="btn btn-sm" href="${s.folderUrl}" target="_blank" rel="noopener">${icon('folder')}${t('subject.filesFolder')}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-primary" href="/review?s=${esc(s.slug)}">${icon('spark')}${t('subject.review')}</a>` : ''}
        ${files.some((f) => { const st = studyOf(f); return st && st.questions > 0; })
          ? `<a class="btn btn-sm btn-primary" href="/mock?s=${esc(s.slug)}">${icon('quiz')}${t('subject.mock')}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-ghost" href="/search?s=${s.slug}">${icon('search')}${t('subject.searchInside')}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-ghost" href="/quiz?s=${s.slug}">${icon('quiz')}${t('subject.exam')}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-ghost" href="/quiz?s=${s.slug}&quick=1">${icon('quiz')}${t('subj.quickQuiz')}</a>` : ''}
        ${cardCount > 0 ? `<a class="btn btn-sm btn-primary" href="/cards?s=${esc(s.slug)}" data-cards-link>${icon('cards')}${t('file.cards')} · ${cardCount}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-ghost" href="/glossary?s=${s.slug}">${icon('book')}${t('subject.glossary')}</a>` : ''}
        ${files.length ? `<a class="btn btn-sm btn-ghost" href="/card?s=${s.slug}">${icon('spark')}${t('subject.card')}</a>` : ''}
      </div>
      <p class="study-note" data-study-note></p>
      ${cardCount > 0 ? `<div class="study-strip">
        <a class="study-tile" href="/cards?s=${esc(s.slug)}">
          <span class="study-tile-ico">${icon('cards')}</span>
          <span class="study-tile-body"><b>${t('file.cards')}</b><em>${tv('subj.cardsLine', { n: cardCount })}</em></span>
          <span class="study-tile-go">${icon('arrow')}</span>
        </a>
        <a class="study-tile" href="/quiz?s=${esc(s.slug)}">
          <span class="study-tile-ico">${icon('quiz')}</span>
          <span class="study-tile-body"><b>${t('subject.exam')}</b><em>${tv('subj.questionsLine', { n: quizCount })}</em></span>
          <span class="study-tile-go">${icon('arrow')}</span>
        </a>
      </div>` : ''}`;

    const withStudy = files.filter((f) => studyOf(f)).length;
    const drawStudyNote = () => {
      const noteEl = $('[data-study-note]');
      if (noteEl) {
        noteEl.textContent = withStudy
          ? t('file.studyNote').replace('{a}', withStudy).replace('{b}', files.length)
          : '';
      }
    };
    drawStudyNote();
    document.addEventListener('ph:lang', drawStudyNote);

    /* the bar he asked for: how many of the subject's files are marked done,
       and the countdown with a plain split of what is left over the days left */
    const progWrap = $('[data-subj-progress]');
    const planWrap = $('[data-subj-plan]');
    const drawMarks = () => {
      const pl = planOf(slug, files);
      if (progWrap) {
        const allDone = pl.total > 0 && pl.done === pl.total;
        progWrap.innerHTML = `<div class="prog-line"><span>${tv('subj.progress', { a: pl.done, b: pl.total })}${allDone ? ` <span class="badge-chip badge-inline"><span class="badge-ico">${icon('check')}</span>${t('subject.doneAll')}</span>` : ''}</span><b>${pl.pct}%</b></div>
          <div class="prog-bar" role="progressbar" aria-valuenow="${pl.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pl.pct}%"></i></div>`;
      }
      if (planWrap) {
        const e = examFor(slug);
        if (!e) { planWrap.innerHTML = ''; return; }
        const ms = new Date(e.startISO).getTime() - Date.now();
        const days = Math.ceil(ms / 86400000);
        const perDay = days > 0 ? Math.ceil(pl.left / days) : pl.left;
        planWrap.innerHTML = `<div class="exam-card">
            <p class="exam-card-line"><b>${t('exam.subjectDate')}</b> ${esc(fmtExamWhen(e, state.lang))}</p>
            <div data-subj-clock>${clockHtml(clockParts(ms))}</div>
            ${pl.total ? `<p class="exam-card-note">${ms > 0 ? (pl.left ? tv('subj.planLine', { n: perDay }) : t('plan.none')) : t('exam.started')}</p>` : ''}
          </div>`;
      }
    };
    await loadExams();
    drawMarks();
    document.addEventListener('ph:lang', drawMarks);
    document.addEventListener('ph:data', drawMarks);
    const tickSubject = () => {
      const box = $('[data-subj-clock]');
      const e = examFor(slug);
      if (!box || !e) return;
      const ms = new Date(e.startISO).getTime() - Date.now();
      box.innerHTML = clockHtml(clockParts(ms));
    };
    setInterval(tickSubject, 1000);

    const listWrap = $('[data-file-list]');
    /* a heading of its own, so the lectures read as one block and the papers as another */
    if (listWrap && mainFiles.length) {
      const head = document.createElement('div');
      head.className = 'list-head';
      head.innerHTML = `<h2>${t('subj.lectures')}</h2><p>${tv('subj.lecturesLead', { n: mainFiles.length })}</p>`;
      listWrap.parentNode.insertBefore(head, listWrap);
    }
    const chipsWrap = $('[data-filters]');
    const countWrap = $('[data-count]');
    const typeCounts = { all: mainFiles.length, pdf: mainFiles.filter((f) => f.ext === 'pdf').length, pptx: mainFiles.filter((f) => f.ext === 'pptx').length };

    const types = [
      { key: 'all', label: 'filter.all' },
      { key: 'pdf', label: 'filter.pdf' },
      { key: 'pptx', label: 'filter.pptx' },
      { key: 'video', label: 'filter.video', off: true },
      { key: 'image', label: 'filter.image', off: true },
      { key: 'exam', label: 'filter.exam', off: true },
      { key: 'summary', label: 'filter.summary', off: true }
    ];

    let activeType = 'all';
    let activeLecture = 'all';

    function draw() {
      const shown = mainFiles.filter((f) => (activeType === 'all' || f.ext === activeType) &&
        (activeLecture === 'all' || String(f.lecture) === String(activeLecture)));
      listWrap.innerHTML = shown.length
        ? shown.map((f) => fileRow(f)).join('')
        : (!mainFiles.length
          ? `<div class="empty"><span class="empty-icon">${icon('folder')}</span><h3>${t('subject.empty.title')}</h3><p>${t('subject.empty.body')}</p><div class="empty-actions"><a class="btn btn-sm" href="/subjects">${t('subject.empty.back')}</a>${waButtonHtml('btn btn-sm btn-primary', s.name)}</div></div>`
          : `<div class="empty"><span class="empty-icon">${icon('folder')}</span><h3>${t('search.none.title')}</h3><p>${t('filter.empty.hint')}</p></div>`);
      if (countWrap) countWrap.textContent = `${shown.length} ${t('subject.count')}`;
    }

    function drawChips() {
      chipsWrap.innerHTML = types.map((ty) => {
        const count = ty.key === 'all' ? typeCounts.all : (typeCounts[ty.key] || 0);
        const disabled = ty.off || count === 0;
        return `<button class="chip" data-type="${ty.key}" aria-pressed="${activeType === ty.key}" ${disabled ? 'disabled' : ''}>
            ${t(ty.label)} <span class="count">${count}</span></button>`;
      }).join('') +
        (s.lectures.length > 1 ? `<span class="chip-sep" aria-hidden="true"></span>` : '') +
        s.lectures.map((n) => `<button class="chip" data-lecture="${n}" aria-pressed="${String(activeLecture) === String(n)}">${t('filter.lecture')} ${n}</button>`).join('');
    }

    chipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-type], button[data-lecture]');
      if (!btn) return;
      if (btn.dataset.type) activeType = btn.dataset.type;
      if (btn.dataset.lecture) activeLecture = activeLecture === btn.dataset.lecture ? 'all' : btn.dataset.lecture;
      drawChips(); draw();
    });

    drawChips(); draw();

    /* the revision papers: one section of their own, under the lectures */
    let revWrap = null;
    const drawRevision = () => {
      if (!revFiles.length) return;
      if (!revWrap) {
        revWrap = document.createElement('div');
        revWrap.className = 'rev-section';
        if (listWrap && listWrap.parentNode) listWrap.parentNode.insertBefore(revWrap, listWrap.nextSibling);
      }
      revWrap.innerHTML = `<div class="rev-head">
          <h2>${t('rev.title')}</h2>
          <p>${tv('rev.lead', { n: revFiles.length })}</p>
        </div>
        <div class="rev-list">${revFiles.map((f) => fileRow(f)).join('')}</div>`;
    };
    drawRevision();
    document.addEventListener('ph:lang', () => { drawChips(); draw(); drawRevision(); });
  }

  async function renderSearchPage() {
    const lib = await loadLib();
    const params = new URLSearchParams(location.search);
    const input = $('[data-search-input]');
    const out = $('[data-results]');
    const meta = $('[data-results-meta]');
    const subjFilter = $('[data-filter-subject]');
    const typeFilter = $('[data-filter-type]');
    const suggestions = $('[data-suggestions]');
    let query = params.get('q') || '';
    let subj = params.get('s') || '';

    if (subjFilter) {
      subjFilter.innerHTML = `<option value="">${t('filter.all')}</option>` +
        lib.subjects.map((s) => `<option value="${s.slug}">${esc(s.name)}</option>`).join('');
      subjFilter.value = subj;
    }

    const suggestTerms = ['alkene', 'alkyne', 'gravimetry', 'acid', 'base', 'prescription', 'skeletal', 'blood', 'dose', 'terminology'];
    if (suggestions) {
      suggestions.innerHTML = `<span class="small muted" style="align-self:center">${t('search.suggest')}:</span>` +
        suggestTerms.map((x) => `<button class="chip" data-suggest="${x}">${x}</button>`).join('');
    }

    input.value = query;

    async function run() {
      query = input.value.trim();
      if (query.length < 2) {
        out.innerHTML = '';
        meta.textContent = t('search.hint');
        return;
      }
      meta.textContent = t('search.loading');
      await loadIndex();
      const terms = normalize(query).split(' ').filter((x) => x.length >= 2);
      const results = searchAll(query, { subject: subj, type: typeFilter ? typeFilter.value : '' });
      meta.textContent = `${results.length} ${results.length === 1 ? t('search.result') : t('search.results')}`;
      if (!results.length) {
        out.innerHTML = `<div class="empty">
            <span class="empty-icon">${icon('search')}</span>
            <h3>${t('search.none.title')}</h3>
            <p>${t('search.none.body')}</p>
            <a class="btn btn-sm" href="subjects.html">${t('nav.subjects')}</a>
          </div>`;
        return;
      }
      out.innerHTML = results.map((r) => {
        const s = lib.subjects.find((x) => x.slug === r.file.subject);
        const pages = r.file.pages ? `<span>${fmtNum(r.file.pages)} ${r.file.ext === 'pptx' ? t('file.slides') : t('file.pages')}</span>` : '';
        const where = r.contentHit
          ? `<span class="page-ref">${r.file.ext === 'pptx' ? 'slide' : 'page'} ${r.contentHit.page}</span>`
          : `<span class="page-ref">${t('search.inName')}</span>`;
        return `<div class="result">
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
              <span class="file-icon ${r.file.ext === 'pptx' ? 'pptx' : ''}" style="width:34px;height:34px;font-size:.58rem">${r.file.ext.toUpperCase()}</span>
              <a href="#" data-preview="${r.file.id}" class="file-name" style="flex:1;min-width:180px">${highlight(r.file.name, terms)}</a>
              ${where}
            </div>
            <div class="file-meta" style="margin-top:6px">
              <span>${esc(s ? s.name : '')}</span>${pages}<span>${fmtSize(r.file.size)}</span>
            </div>
            ${r.contentHit ? `<div class="snippet">${snippetFor(r.contentHit, terms)}</div>` : ''}
            <div class="file-actions" style="margin-top:12px">
              ${primaryOpen(r.file, 'btn btn-sm btn-primary')}
              <a class="btn btn-sm" href="${r.file.download}" rel="noopener"${servedFile(r.file) ? ` download="${esc(r.file.name)}"` : ''}>${icon('download')}${t('file.download')}</a>
            </div>
          </div>`;
      }).join('');
    }

    input.addEventListener('input', debounce(run, 220));
    if (typeFilter) typeFilter.addEventListener('change', run);
    if (subjFilter) subjFilter.addEventListener('change', () => { subj = subjFilter.value; run(); });
    if (suggestions) {
      suggestions.addEventListener('click', (e) => {
        const b = e.target.closest('[data-suggest]');
        if (!b) return;
        input.value = b.dataset.suggest;
        run();
      });
    }
    document.addEventListener('ph:lang', () => { if (subjFilter) { subjFilter.options[0].textContent = t('filter.all'); } run(); });
    if (query) run(); else meta.textContent = t('search.hint');
  }

  function debounce(fn, ms) {
    let id;
    return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); };
  }

  /* ------------------------------ status gate ------------------------------ */
  /* The board is not a public file any more: a Pages Function at /api/status
     returns it only for a correct username and password. The unlock lives in this
     page's memory only, so no refresh, cookie or storage keeps him in. */
  let statusUnlocked = false;
  let statusData = null;

  /* The board is not in any public file: the server function hands it over only
     for a correct username and password. */
  async function askServer(user, pass) {
    const res = await fetch('/api/status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ user: user, pass: pass })
    });
    if (res.ok) return { ok: true, data: await res.json() };
    /* A locked client is told how long to wait, in seconds. */
    let wait = 0;
    if (res.status === 429) wait = parseInt(res.headers.get('retry-after') || '0', 10) || 0;
    return { ok: false, retryAfter: wait };
  }

  /* ------------------------------ visits ------------------------------ */
  /* One counter for the whole site: it goes up when someone opens the site in a
     new browser session, not on every page they move to. */
  const VISIT_KEY = 'ph.visit';
  let visitCount = null;
  function fillVisits(n) {
    const el = document.querySelector('[data-visits]');
    if (el && n) el.textContent = Number(n).toLocaleString('en-US');
  }
  async function touchVisits() {
    let seen = null;
    try { seen = sessionStorage.getItem(VISIT_KEY); } catch (e) {}
    try {
      const res = await fetch('/api/visits', { method: seen ? 'GET' : 'POST', cache: 'no-store' });
      if (!res.ok) return null;
      const j = await res.json();
      const n = Number(j.count) || 0;
      visitCount = n;
      try { sessionStorage.setItem(VISIT_KEY, String(n)); } catch (e) {}
      fillVisits(n);
      return n;
    } catch (e) { return null; }
  }

  async function renderStatusGate() {
    /* Clear anything an older build may have left on the device. */
    try { localStorage.removeItem('ph.status'); } catch (e) {}

    const lock = $('[data-lock]');
    const gated = $('[data-gated]');
    const out = $('[data-lock-out]');
    const form = $('[data-lock-form]');
    const err = $('[data-lock-error]');

    async function showBoard(data) {
      statusUnlocked = true;
      statusData = data || statusData;
      if (lock) lock.hidden = true;
      if (gated) gated.hidden = false;
      if (out) out.hidden = false;
      fillVisits(visitCount || (await touchVisits()));
      await renderStatus(statusData);
    }

    function relock() {
      statusUnlocked = false;
      statusData = null;
      if (lock) lock.hidden = false;
      if (gated) gated.hidden = true;
      if (out) out.hidden = true;
      ['[data-status]', '[data-status-summary]', '[data-legend]', '[data-needs]'].forEach((sel) => {
        const el = $(sel);
        if (el) el.innerHTML = '';
      });
      if (err) err.hidden = true;
      if (form) { form.reset(); }
      const user = $('#lock-user');
      if (user) user.focus();
    }

    if (out) out.addEventListener('click', relock);
    if (statusUnlocked && statusData) { await showBoard(statusData); return; }

    if (lock) lock.hidden = false;
    if (gated) gated.hidden = true;
    if (out) out.hidden = true;
    if (!form) return;
    const user = $('#lock-user');
    if (user) user.focus();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const u = (form.user.value || '').trim().toLowerCase();
      const p = form.pass.value || '';
      const btn = $('.lock-submit', form);
      if (btn) { btn.disabled = true; btn.dataset.busy = '1'; }
      let answer = null;
      try { answer = await askServer(u, p); } catch (e2) { answer = null; }
      if (btn) { btn.disabled = false; delete btn.dataset.busy; }
      if (!answer || !answer.ok) {
        if (err) {
          err.textContent = answer && answer.retryAfter
            ? t('lock.throttled').replace('{s}', answer.retryAfter)
            : t('lock.error');
          err.hidden = false;
        }
        form.pass.value = '';
        form.pass.focus();
        return;
      }
      const data = answer.data;
      if (err) err.hidden = true;
      form.pass.value = '';
      statusData = data;
      await showBoard(data);
    });
  }

  async function renderStatus(data) {
    const wrap = $('[data-status]');
    const summary = $('[data-status-summary]');
    const legend = $('[data-legend]');
    const needs = $('[data-needs]');

    const label = {
      live: 'status.legend.live',
      backend: 'status.legend.backend',
      key: 'status.legend.key',
      planned: 'status.legend.planned'
    };

    function draw() {
      const counts = { live: 0, backend: 0, key: 0, planned: 0 };
      data.phases.forEach((p) => p.items.forEach((i) => { counts[i.status] = (counts[i.status] || 0) + 1; }));

      if (legend) {
        legend.innerHTML = ['live', 'backend', 'key', 'planned']
          .map((k) => `<span class="pill ${k}">${t(label[k])} · ${counts[k]}</span>`).join('');
      }
      if (summary) {
        summary.innerHTML = ['live', 'backend', 'key', 'planned'].map((k) =>
          `<div class="stat"><b>${counts[k]}</b><span>${t(label[k])}</span></div>`).join('');
      }
      if (wrap) {
        wrap.innerHTML = data.phases.map((p) => `
          <section class="phase">
            <div class="phase-head">
              <h3>${esc(state.lang === 'ar' ? p.titleAr : p.title)}</h3>
              <span class="small muted">${esc(p.note || '')}</span>
            </div>
            <div class="status-grid">
              ${p.items.map((i) => `
                <div class="status-item">
                  <div style="display:flex;gap:8px;align-items:flex-start;justify-content:space-between">
                    <h4>${esc(state.lang === 'ar' && i.nameAr ? i.nameAr : i.name)}</h4>
                    <span class="pill ${i.status}">${t(label[i.status])}</span>
                  </div>
                  <p>${esc(state.lang === 'ar' && i.detailAr ? i.detailAr : i.detail)}</p>
                </div>`).join('')}
            </div>
          </section>`).join('');
      }
      if (needs) {
        needs.innerHTML = data.needs.map((n) => `
          <div class="card">
            <h3>${esc(state.lang === 'ar' && n.titleAr ? n.titleAr : n.title)}</h3>
            <p>${esc(state.lang === 'ar' && n.bodyAr ? n.bodyAr : n.body)}</p>
          </div>`).join('');
      }
    }
    draw();
    document.addEventListener('ph:lang', draw);
  }


  /* ------------------------------ narrated deck ------------------------------ */
  async function renderDeck() {
    const slug = new URLSearchParams(location.search).get('d');
    const res = await fetch(`data/decks/${encodeURIComponent(slug || '')}.json`);
    if (!res.ok) throw new Error('deck ' + res.status);
    const deck = await res.json();
    document.title = `${deck.title} · PHARMA HUB`;

    const audio = $('[data-deck-audio]');
    const img = $('[data-deck-img]');
    const progress = $('[data-deck-progress]');
    const statusEl = $('[data-deck-status]');
    const textEl = $('[data-deck-text]');
    const playBtn = $('[data-deck-play]');
    const playLabel = $('[data-deck-play-label]');
    const linksEl = $('[data-deck-links]');
    const crumb = $('[data-deck-crumb]');
    let idx = 0;
    let audioOk = true;
    let playAfterLoad = false;
    // Two tracks per slide: the clip recorded inside his own PowerPoint, and my
    // narration as a side explanation. The original plays by default when it exists.
    const hasOriginal = !!(deck.originalAudio && deck.originalAudio.status === 'embedded');
    /* His own recording is the track the page opens on. The choice is not
       remembered, so every visit starts from the original again; anyone who
       wants the other one taps «شرح AI». */
    let track = hasOriginal ? 'original' : 'narration';
    try { localStorage.removeItem('ph.deckTrack'); } catch (e) {}
    function clipFor(slide) {
      if (track === 'original') return slide.audioOriginal || slide.audio || '';
      return slide.audio || slide.audioOriginal || '';
    }
    function drawTrackLabels() {
      $$('[data-deck-track]').forEach((b) => {
        b.textContent = b.dataset.deckTrack === 'original' ? t('deck.trackOriginal') : t('deck.trackNarration');
      });
      $$('[data-fs-track]').forEach((b) => {
        b.textContent = b.dataset.fsTrack === 'original' ? t('deck.trackOriginal') : t('deck.trackNarration');
      });
    }
    drawTrackLabels();
    document.addEventListener('ph:lang', () => { drawTrackLabels(); drawLinks(); setStatus(); const dt = $('[data-deck-title]'); if (dt) dt.textContent = deck.title; });
    function drawTracks() {
      const box = $('[data-deck-tracks]');
      if (!box) return;
      box.hidden = !hasOriginal;
      $$('[data-fs-track]').forEach((b) => {
        const on = b.dataset.fsTrack === track;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const fsTracks = $('[data-deck-fs-tracks]');
      if (fsTracks) fsTracks.hidden = !hasOriginal;
      $$('[data-deck-track]', box).forEach((b) => {
        const on = b.dataset.deckTrack === track;
        b.classList.toggle('btn-primary', on);
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    /* The play button names the track it will actually play, so the original
       clip and my narration are never confused with each other. */
    function playLabelText() {
      if (!audio.paused) return t('deck.pause');
      const s = deck.slides[idx];
      const playingOriginal = track === 'original' && hasOriginal && s && s.audioOriginal;
      return playingOriginal ? t('deck.playOriginal') : t('deck.playNarration');
    }

    $('[data-deck-title]').textContent = deck.title;
    $('[data-deck-sub]').textContent = deck.subject;
    if (crumb) {
      crumb.innerHTML = `<a href="/subjects">${t('subject.back')}</a><span>/</span>
        <a href="/subject?s=${deck.subjectSlug}">${esc(deck.subject)}</a><span>/</span>
        <span>${esc(deck.original.name)}</span>`;
    }
    function drawLinks() {
      if (!linksEl) return;
      const st = studyBySlug(deck.slug);
      linksEl.innerHTML = `
        ${st && st.cards ? `<a class="btn btn-sm btn-primary" href="/cards?f=${encodeURIComponent(deck.slug)}">${icon('cards')}${esc(t('file.cards'))} · ${st.cards}</a>` : ''}
        ${st && st.questions ? `<a class="btn btn-sm" href="/quiz?f=${encodeURIComponent(deck.slug)}">${icon('quiz')}${esc(t('subject.exam'))} · ${st.questions}</a>` : ''}
        <a class="btn btn-sm" href="${deck.deckUrl}" download>${icon('download')}${esc(deck.deckLabel || 'PowerPoint')}</a>
        ${deck.mindmapUrl ? `<a class="btn btn-sm" href="${deck.mindmapUrl}" target="_blank" rel="noopener">${icon('spark')}${esc(t('deck.mindmap'))}</a>` : ''}
        ${deck.original && deck.original.download ? `<a class="btn btn-sm btn-ghost" href="${deck.original.download}">${icon('download')}${esc(t('deck.originalFile'))}</a>` : ''}`;
    }
    drawLinks();

    function setStatus() {
      if (audioOk && track === 'original' && deck.originalAudio && deck.originalAudio.status === 'embedded') {
        const s = deck.slides[idx];
        if (s && !s.audioOriginal) {
          statusEl.innerHTML = `<span class="pill key">${esc(t('deck.noOriginalAudio'))}</span>`;
          playBtn.disabled = false;
          playLabel.textContent = playLabelText();
          return;
        }
      }
      if (!audioOk) {
        statusEl.innerHTML = `<span class="pill key">${esc(t('deck.notGenerated'))}</span>`;
        playBtn.disabled = true;
        playLabel.textContent = t('deck.pending');
      } else {
        statusEl.textContent = '';
        playBtn.disabled = false;
        playLabel.textContent = playLabelText();
      }
    }

    /* The picture must be on screen before its clip starts, so a clip never
       describes something the viewer cannot see yet. Each slide's image is
       preloaded and decoded first; only then does the clip load and play. */
    const preloaded = new Map();
    function preload(i) {
      const s = deck.slides[i];
      if (!s || !s.image) return Promise.resolve();
      if (preloaded.has(s.image)) return preloaded.get(s.image);
      const p = new Promise((resolve) => {
        const im = new Image();
        im.onload = () => { if (im.decode) im.decode().then(resolve).catch(resolve); else resolve(); };
        im.onerror = () => resolve();
        im.src = s.image;
      });
      preloaded.set(s.image, p);
      return p;
    }
    /* Warm the clips before they are needed. The first slide's clip is fetched as
       soon as the deck opens, and every slide warms the next three, so a tap on
       play has the bytes already in hand instead of starting a download. */
    const warmed = new Map();
    function warm(url) {
      if (!url || warmed.has(url)) return;
      const a = new Audio();
      a.preload = 'auto';
      a.src = url;
      a.load();
      warmed.set(url, a);
      if (warmed.size > 8) {
        const oldest = warmed.keys().next().value;
        const drop = warmed.get(oldest);
        warmed.delete(oldest);
        try { drop.src = ''; } catch (e) {}
      }
    }
    function warmAhead(from) {
      for (let k = 0; k <= 3; k += 1) {
        const s = deck.slides[from + k];
        if (!s) break;
        warm(clipFor(s));
      }
    }
    let showToken = 0;
    async function show(i, autoplay) {
      const token = ++showToken;
      idx = Math.max(0, Math.min(deck.slides.length - 1, i));
      const slide = deck.slides[idx];
      audio.pause();
      progress.textContent = t('deck.counter').replace('{n}', slide.n).replace('{total}', deck.slides.length);
      syncBigPlay();
      if (fsProgress) fsProgress.textContent = progress.textContent;
      textEl.textContent = slide.text || '';
      const clip = clipFor(slide);
      audioOk = !!clip;
      triedAlt = false;
      setStatus();
      await preload(idx);
      if (token !== showToken) return;
      img.src = slide.image;
      if (stageEl) stageEl.style.setProperty('--fs-bg', `url("${slide.image}")`);
      img.alt = `${deck.title} — slide ${slide.n}`;
      img.dataset.slide = String(slide.n);
      try { await img.decode(); } catch (e) {}
      if (token !== showToken) return;
      playAfterLoad = !!autoplay;
      audio.preload = 'auto';
      audio.src = clip;
      audio.dataset.slide = String(slide.n);
      audio.dataset.track = track;
      if (autoplay && audioOk) {
        if (audio.readyState < 3) statusEl.innerHTML = `<span class="pill key" data-loading>جاري تحميل الصوت…</span>`;
        audio.play().catch(() => { playLabel.textContent = t('deck.tapPlay'); });
      }
      preload(idx + 1);
      preload(idx + 2);
      warmAhead(idx + 1);
    }

    const autoBox = $('[data-deck-auto]');
    let autoNext = true;
    try { autoNext = localStorage.getItem('ph.deckAuto') !== 'off'; } catch (e) {}
    if (autoBox) {
      autoBox.checked = autoNext;
      autoBox.addEventListener('change', () => {
        autoNext = autoBox.checked;
        try { localStorage.setItem('ph.deckAuto', autoNext ? 'on' : 'off'); } catch (e) {}
      });
    }
    audio.addEventListener('ended', () => {
      // one advance per clip: ignore an ended event from a clip we already left
      const s = deck.slides[idx];
      const cur = audio.currentSrc || '';
      const expected = s ? clipFor(s) : '';
      if (s && expected && cur && !cur.endsWith(expected)) return;
      if (idx + 1 < deck.slides.length) show(idx + 1, autoNext);
      else setStatus();
    });
    audio.addEventListener('playing', () => {
      const pill = $('[data-loading]');
      if (pill) pill.remove();
    });
    audio.addEventListener('play', () => { playLabel.textContent = t('deck.pause'); syncBigPlay(); });
    audio.addEventListener('pause', () => { if (audioOk) playLabel.textContent = playLabelText(); syncBigPlay(); });
    let triedAlt = false;
    audio.addEventListener('error', () => {
      // accept either .wav or .mp3 for a slide's narration
      const current = audio.getAttribute('src') || '';
      if (!triedAlt && current.endsWith('.wav')) {
        triedAlt = true;
        audio.src = current.replace(/\.wav$/, '.mp3');
        if (playAfterLoad) audio.play().catch(() => { playLabel.textContent = t('deck.tapPlay'); });
        return;
      }
      audioOk = false;
      setStatus();
    });

    /* One obvious play control on the picture itself: shown whenever the clip is
       paused or has not started, gone the moment it plays. */
    const bigPlay = $('[data-deck-bigplay]');
    function syncBigPlay() {
      if (!bigPlay) return;
      const s = deck.slides[idx];
      const hasClip = !!clipFor(s);
      // Only the opening slide carries the big centre button.
      bigPlay.hidden = !(idx === 0 && audio.paused && hasClip);
    }
    if (bigPlay) bigPlay.addEventListener('click', () => {
      playBtn.click();
      syncBigPlay();
    });
    playBtn.addEventListener('click', () => {
      if (!audioOk) return;
      if (audio.paused) audio.play().catch(() => { playLabel.textContent = t('deck.tapPlay'); });
      else audio.pause();
    });
    $$('[data-deck-track]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.deckTrack === track) return;
      track = b.dataset.deckTrack;
      drawTracks();
      warmAhead(idx);
      const wasPlaying = !audio.paused;
      show(idx, wasPlaying);
    }));
    drawTracks();
    warmAhead(0);

    /* Full screen behaves like a video player: the slide is the screen, the
       controls float over the picture, a tap brings them back, and they fade out
       after three idle seconds leaving only the slide. The place in the deck is
       kept: the same slide, playing or paused exactly as it was. */
    const deckEl = $('.deck');
    const fullBtn = $('[data-deck-full]');
    const fsWrap = $('[data-deck-fs]');
    const fsBar = $('[data-deck-fs-bar]');
    const fsProgress = $('[data-fs-progress]');
    const fsPlay = $('[data-fs-play]');
    let fsOn = false;
    let fsTimer = 0;

    function fsSyncPlay() {
      if (fsPlay) {
        fsPlay.textContent = audio.paused ? '▶' : '❚❚';
        fsPlay.setAttribute('aria-label', audio.paused ? t('deck.play') : t('deck.pause'));
        fsPlay.title = audio.paused ? t('deck.play') : t('deck.pause');
      }
      if (fsProgress) fsProgress.textContent = progress.textContent || '';
    }
    function fsShow() {
      if (!fsOn || !fsWrap) return;
      fsWrap.classList.remove('is-hidden');
      clearTimeout(fsTimer);
      fsTimer = setTimeout(fsHide, 3000);
    }
    function fsHide() {
      if (!fsOn || !fsWrap) return;
      fsWrap.classList.add('is-hidden');
      clearTimeout(fsTimer);
    }
    function enterFs() {
      if (!deckEl || fsOn) return;
      fsOn = true;
      deckEl.classList.add('is-fs');
      if (fsWrap) { fsWrap.hidden = false; fsWrap.classList.remove('is-hidden'); }
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      fsSyncPlay();
      // Real full screen where the browser allows it; the fixed overlay is the
      // fallback that keeps iPhone Safari in the same player view.
      try {
        const p = deckEl.requestFullscreen
          ? deckEl.requestFullscreen({ navigationUI: 'hide' })
          : (deckEl.webkitRequestFullscreen ? deckEl.webkitRequestFullscreen() : null);
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
      fsShow();
    }
    function exitFs() {
      if (!fsOn) return;
      fsOn = false;
      clearTimeout(fsTimer);
      if (deckEl) deckEl.classList.remove('is-fs');
      if (fsWrap) fsWrap.hidden = true;
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      try {
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch (e) {}
    }
    if (fullBtn) fullBtn.addEventListener('click', enterFs);
    const stageFsBtn = $('[data-deck-fs-open]');
    if (stageFsBtn) stageFsBtn.addEventListener('click', enterFs);
    /* The player never crops a slide: everything on it stays visible. Any fill
       preference stored by the earlier trial is cleared here. */
    try { localStorage.removeItem('ph.deckFill'); } catch (e) {}
    if (fsWrap) {
      $('[data-fs-close]', fsWrap).addEventListener('click', exitFs);
      $('[data-fs-prev]', fsWrap).addEventListener('click', () => { $('[data-deck-prev]').click(); fsShow(); });
      $('[data-fs-next]', fsWrap).addEventListener('click', () => { $('[data-deck-next]').click(); fsShow(); });
      $('[data-fs-play]', fsWrap).addEventListener('click', () => { playBtn.click(); fsSyncPlay(); fsShow(); });
      $$('[data-fs-track]', fsWrap).forEach((b) => b.addEventListener('click', () => {
        const want = b.dataset.fsTrack;
        const src = want && $(`[data-deck-track="${want}"]`);
        if (src && want !== track) src.click();
        fsShow();
      }));
      if (fsBar) fsBar.addEventListener('pointerdown', fsShow);
    }
    const stageEl = $('.deck-stage');
    if (stageEl) stageEl.addEventListener('click', () => {
      if (!fsOn || !fsWrap) return;
      if (fsWrap.classList.contains('is-hidden')) fsShow(); else fsHide();
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && fsOn) exitFs(); });
    document.addEventListener('webkitfullscreenchange', () => { if (!document.webkitFullscreenElement && fsOn) exitFs(); });
    audio.addEventListener('play', fsSyncPlay);
    audio.addEventListener('pause', fsSyncPlay);
    /* Flipping to another slide plays it straight away: the one tap on the big
       button is only needed for the slide the page opens on. */
    $('[data-deck-prev]').addEventListener('click', () => show(idx - 1, true));
    $('[data-deck-next]').addEventListener('click', () => show(idx + 1, true));

    show(0, false);
  }

  /* ------------------------------ command palette ------------------------------ */
  let paletteEl = null;
  let paletteActive = 0;
  function ensurePalette() {
    if (paletteEl) return paletteEl;
    paletteEl = document.createElement('div');
    paletteEl.className = 'palette';
    paletteEl.innerHTML = `<div class="palette-card">
        <input class="palette-input" type="text" autocomplete="off" spellcheck="false" />
        <div class="palette-list" role="listbox"></div>
      </div>`;
    document.body.appendChild(paletteEl);
    const input = $('.palette-input', paletteEl);
    input.setAttribute('placeholder', t('palette.placeholder'));
    input.addEventListener('input', () => drawPalette(input.value));
    paletteEl.addEventListener('click', (e) => { if (e.target === paletteEl) closePalette(); });
    return paletteEl;
  }

  function paletteItems(q) {
    const items = [];
    const navs = [
      { label: t('nav.home'), href: '/' },
      { label: t('nav.subjects'), href: '/subjects' },
      { label: t('nav.study'), href: '/study' },
      { label: t('nav.grades'), href: '/grades' },
      { label: t('nav.favs'), href: '/favs' },
      { label: t('nav.glossary'), href: '/glossary' },
      { label: t('nav.timeline'), href: '/timeline' },
      { label: t('nav.card'), href: '/card' },
      { label: t('nav.tools'), href: '/tools' },
      { label: t('nav.search'), href: '/search' },
      { label: t('nav.guide'), href: '/guide' },
      { label: t('nav.status'), href: '/status' },
      { label: t('nav.about'), href: '/about' }
    ];
    navs.forEach((n) => items.push({ label: n.label, tag: t('palette.go'), href: n.href }));
    if (state.lib) {
      const term = normalize(q);
      state.lib.subjects.forEach((s) => {
        if (!term || normalize(s.name).includes(term) || normalize(s.nameAr).includes(term))
          items.push({ label: s.name, tag: t('nav.subjects'), href: `/subject?s=${s.slug}` });
      });
      if (term.length >= 2) {
        searchAll(q).slice(0, 8).forEach((r) => items.push({
          label: r.file.name, tag: r.contentHit ? `${t('palette.pages')} ${r.contentHit.page}` : t('palette.files'),
          preview: r.file.id, sub: (state.lib.subjects.find((s) => s.slug === r.file.subject) || {}).name
        }));
      }
    }
    return items.slice(0, 12);
  }

  function drawPalette(q) {
    const list = $('.palette-list', paletteEl);
    const items = paletteItems(q);
    paletteActive = 0;
    list.innerHTML = items.length
      ? items.map((it, i) => `<button class="palette-item ${i === 0 ? 'is-active' : ''}" data-idx="${i}" role="option">
            <span>${esc(it.label)}</span><span class="tag">${esc(it.tag)}</span></button>`).join('')
      : `<div class="palette-item">${t('palette.none')}</div>`;
    list._items = items;
  }

  function openPalette() {
    ensurePalette().classList.add('is-open');
    const input = $('.palette-input', paletteEl);
    input.value = '';
    drawPalette('');
    setTimeout(() => input.focus(), 30);
  }
  function closePalette() { if (paletteEl) paletteEl.classList.remove('is-open'); }

  function paletteChoose(idx) {
    const list = $('.palette-list', paletteEl);
    const it = list && list._items && list._items[idx];
    if (!it) return;
    closePalette();
    if (it.preview) openPreview(it.preview);
    else if (it.href) location.href = it.href;
  }

  /* ------------------------------ global wiring ------------------------------ */
  function wireGlobal() {
    document.addEventListener('click', (e) => {
      const previewBtn = e.target.closest('[data-preview]');
      if (previewBtn) {
        e.preventDefault();
        openPreview(previewBtn.dataset.preview);
        return;
      }
      const dl = e.target.closest('[data-download]');
      if (dl) { pushRecent(dl.dataset.download); toast(t('toast.download')); }
      const studyMenuBtn = e.target.closest('[data-study-menu]');
      if (studyMenuBtn) { e.preventDefault(); openFileMenu(studyMenuBtn.dataset.studyMenu); return; }
      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        e.preventDefault();
        const S2 = store();
        if (!S2) return;
        const id = favBtn.getAttribute('data-fav');
        const on = S2.toggleFav(id);
        favBtn.classList.toggle('is-on', on);
        favBtn.setAttribute('aria-pressed', String(on));
        const lbl = t(on ? 'fav.remove' : 'fav.add');
        favBtn.setAttribute('aria-label', lbl);
        favBtn.setAttribute('title', lbl);
        toast(t(on ? 'fav.added' : 'fav.removed'));
        document.dispatchEvent(new CustomEvent('ph:favs', { detail: { id: id, on: on } }));
        return;
      }
      const langBtn = e.target.closest('[data-lang-toggle]');
      if (langBtn) { setLang(state.lang === 'en' ? 'ar' : 'en'); return; }
      const searchBtn = e.target.closest('[data-open-search]');
      if (searchBtn) { openPalette(); }
      const menuBtn = e.target.closest('[data-open-menu]');
      if (menuBtn) { openPalette(); }
      if (e.target.closest('[data-open-share]')) { openShare(); return; }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
      if (e.key === 'Escape') { closePalette(); closePreview(); }
      if (paletteEl && paletteEl.classList.contains('is-open')) {
        const items = $('.palette-list', paletteEl)._items || [];
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          paletteActive = Math.max(0, Math.min(items.length - 1, paletteActive + (e.key === 'ArrowDown' ? 1 : -1)));
          $$('.palette-item', paletteEl).forEach((el, i) => el.classList.toggle('is-active', i === paletteActive));
        }
        if (e.key === 'Enter') { e.preventDefault(); paletteChoose(paletteActive); }
      }
    });

    if (paletteEl) {
      $('.palette-list', paletteEl).addEventListener('click', (e) => {
        const btn = e.target.closest('[data-idx]');
        if (btn) paletteChoose(Number(btn.dataset.idx));
      });
    }

    // language init
    // Arabic is the default; a visitor who picks English keeps it on the next visit.
    let saved = 'ar';
    try { saved = localStorage.getItem('ph.lang') || 'ar'; } catch (e) {}
    state.lang = saved === 'ar' ? 'ar' : 'en';
    applyI18n();
    setupTheme();

    // PWA: the service worker makes it installable and keeps it working offline.
    // It registers straight away, not on load: Chrome only offers the install
    // prompt on a page the worker already controls, and waiting for every image
    // before registering cost the first visit its install prompt.
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    setupInstall();
  }

  /* ------------------------------ install prompt ------------------------------ */
  /* A quiet suggestion, once, in the site's own language: the browser's real
     install flow where it exists, the Safari steps where it does not. It never
     comes back after he installs or says not now. */
  function setupInstall() {
    const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (standalone) return;
    let off = false;
    try { off = localStorage.getItem('ph.install') === 'off'; } catch (e) {}
    /* Once per visit is enough: after the first page it has been seen, and it
       must not follow him from page to page while he is reading. */
    let seen = false;
    try { seen = sessionStorage.getItem('ph.installShown') === '1'; } catch (e) {}
    if (off) seen = true;
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferred = null;
    let card = null;

    function remember() { try { localStorage.setItem('ph.install', 'off'); } catch (e) {} }
    function close() { if (card) { card.remove(); card = null; } }
    function render(kind, force) {
      if (!force) { try { if (localStorage.getItem('ph.install') === 'off') return; } catch (e) {} }
      close();
      const wrap = document.createElement('div');
      wrap.className = 'install-sheet';
      wrap.innerHTML = `<div class="install-card" role="dialog" aria-live="polite">
          <img class="install-icon" src="assets/img/icon-192.png" alt="" width="48" height="48" />
          <div class="install-body">
            <h4>${t('install.title')}</h4>
            <p>${t('install.body')}</p>
            <p class="install-by">${t('install.by')}</p>
            ${kind === 'ios' ? `<p class="install-steps">${t('install.iosSteps')}</p>` : ''}
            ${kind === 'manual' ? `<p class="install-steps">${t('install.androidSteps')}</p>` : ''}
            <div class="install-actions">
              ${kind === 'native' && deferred ? `<button class="btn btn-sm btn-primary" data-install-go>${t('install.cta')}</button>` : ''}
              <button class="btn btn-sm btn-ghost" data-install-close>${t('install.later')}</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      card = wrap;
      try { sessionStorage.setItem('ph.installShown', '1'); } catch (e) {}
      $('[data-install-close]', wrap).addEventListener('click', () => {
        // opening it from the header button is a deliberate ask: closing it then
        // is not a "not now" for the whole feature
        if (kind !== 'manual') remember();
        close();
      });
      const go = $('[data-install-go]', wrap);
      if (go) go.addEventListener('click', async () => {
        if (!deferred) { remember(); close(); return; }
        deferred.prompt();
        try { await deferred.userChoice; } catch (e) {}
        deferred = null;
        remember();
        close();
      });
      document.addEventListener('ph:lang', () => { if (card) render(kind); }, { once: true });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      // An iPhone never fires this: there is no install button in Safari, only
      // Share -> Add to Home Screen. Keep the iOS steps for iOS.
      if (isIOS) return;
      e.preventDefault();
      deferred = e;
      setTimeout(() => { if (!card && !seen) render('native'); }, 2200);
    });
    window.addEventListener('appinstalled', () => { remember(); close(); });
    if (isIOS && !seen) setTimeout(() => { if (!card && !deferred) render('ios'); }, 2600);

    /* A way in that does not depend on the browser's own prompt: the header
       button is there on every page, and when Chrome has not offered its
       prompt it shows the menu steps instead of nothing. */
    const box = document.querySelector('.nav-right');
    if (box && !box.querySelector('[data-install-open]')) {
      const b = document.createElement('button');
      b.className = 'icon-btn';
      b.setAttribute('data-install-open', '');
      b.setAttribute('aria-label', t('install.title'));
      b.title = t('install.title');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="m8 10.5 4 4 4-4"/><path d="M5 19.5h14"/></svg>';
      box.insertBefore(b, box.firstChild);
      b.addEventListener('click', () => {
        if (deferred) render('native', true);
        else render(isIOS ? 'ios' : 'manual', true);
      });
      document.addEventListener('ph:lang', () => { b.title = t('install.title'); b.setAttribute('aria-label', t('install.title')); });
    }
  }

  /* ------------------------------ file chooser ------------------------------ */
  /* One lecture, everything about it: the Questions chip asks what he wants to do
     instead of jumping straight into the quiz. */
  function closeFileMenu() {
    const m = $('[data-file-menu]');
    if (m) m.remove();
    document.removeEventListener('keydown', menuEsc);
  }
  function menuEsc(e) { if (e.key === 'Escape') closeFileMenu(); }

  function openFileMenu(id) {
    const f = state.lib && state.lib.files.find((x) => x.id === id);
    if (!f) return;
    const st = studyOf(f);
    const slug = st ? st.slug : '';
    closeFileMenu();
    const items = [];
    if (slug && st.questions > 0) {
      items.push(`<a class="chooser-item" href="/quiz?f=${encodeURIComponent(slug)}">${icon('quiz')}<span><b>${t('menu.solve')}</b><em>${t('menu.solveSub').replace('{n}', st.questions)}</em></span></a>`);
      items.push(`<a class="chooser-item" href="/sheet?f=${encodeURIComponent(slug)}">${icon('book')}<span><b>${t('menu.sheet')}</b><em>${t('menu.sheetSub')}</em></span></a>`);
      items.push(`<a class="chooser-item" href="/sheet?f=${encodeURIComponent(slug)}&print=1" target="_blank" rel="noopener">${icon('download')}<span><b>${t('menu.print')}</b><em>${t('menu.printSub')}</em></span></a>`);
    }
    if (slug && st.cards > 0) {
      items.push(`<a class="chooser-item" href="/cards?f=${encodeURIComponent(slug)}">${icon('cards')}<span><b>${t('menu.cards')}</b><em>${t('menu.cardsSub').replace('{n}', st.cards)}</em></span></a>`);
    }
    items.push(`<button class="chooser-item" data-chooser-view="${f.id}">${icon('open')}<span><b>${t('menu.view')}</b><em>${t('menu.viewSub')}</em></span></button>`);
    items.push(`<a class="chooser-item" href="${f.view}" target="_blank" rel="noopener">${icon('folder')}<span><b>${t('menu.originalFile')}</b><em>${t('menu.originalSub')}</em></span></a>`);
    if (f.qr) {
      items.push(`<button class="chooser-item" data-qr="${esc(f.id)}">${icon('qr')}<span><b>${t('menu.qr')}</b><em>${t('menu.qrSub')}</em></span></button>`);
    }
    items.push(`<a class="chooser-item" href="${f.download}" data-download="${f.id}" rel="noopener"${servedFile(f) ? ` download="${esc(f.name)}"` : ''}>${icon('download')}<span><b>${t('menu.download')}</b><em>${t('menu.downloadSub')}</em></span></a>`);

    const wrap = document.createElement('div');
    wrap.className = 'modal is-open';
    wrap.setAttribute('data-file-menu', '');
    wrap.innerHTML = `<div class="modal-card chooser-card" role="dialog" aria-modal="true" aria-label="${esc(f.name)}">
        <div class="modal-head">
          <span class="modal-title">${esc(f.name)}</span>
          <button class="btn btn-sm" data-chooser-close>${t('menu.close')}</button>
        </div>
        <div class="chooser-body">${items.join('')}</div>
      </div>`;
    document.body.appendChild(wrap);
    document.addEventListener('keydown', menuEsc);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-chooser-close]')) { closeFileMenu(); return; }
      const v = e.target.closest('[data-chooser-view]');
      if (v) { closeFileMenu(); openPreview(v.dataset.chooserView); return; }
      const q = e.target.closest('[data-qr]');
      if (q) {
        const file = state.lib && state.lib.files.find((x) => x.id === q.dataset.qr);
        closeFileMenu();
        openQr(file);
        return;
      }
    });
  }

  /* --------------------- exam countdown and plan page --------------------- */
  async function renderPlanPage() {
    const wrap = $('[data-exam-plan]');
    if (!wrap) return;
    const lib = await loadLib();
    await loadExams();
    const rows = lib.subjects.filter((s) => (s.fileCount || 0) > 0 || examFor(s.slug)).map((s) => {
      const files = lib.files.filter((f) => f.subject === s.slug);
      const pl = planOf(s.slug, files);
      const e = examFor(s.slug);
      const ms = e ? new Date(e.startISO).getTime() - Date.now() : 0;
      const days = e ? Math.ceil(ms / 86400000) : null;
      let line;
      if (!e) line = t('subj.noDate');
      else if (days > 0) line = tv('subj.examIn', { n: days }) + (pl.left ? ' · ' + tv('subj.planLine', { n: Math.ceil(pl.left / days) }) : ' · ' + t('plan.none'));
      else line = t('exam.started');
      return `<div class="plan-row">
          <div class="plan-row-main">
            <h4>${esc(s.name)}</h4>
            <p>${e ? esc(fmtExamWhen(e, state.lang)) : ''}</p>
            <p>${tv('plan.done', { a: pl.done, b: pl.total })} · ${esc(line)}</p>
            <div class="prog-bar"><i style="width:${pl.pct}%"></i></div>
          </div>
        </div>`;
    }).join('');
    wrap.innerHTML = `<h2 class="study-h1" style="font-size:1.15rem;margin-bottom:6px">${t('plan.title')}</h2>
      <p class="note-line">${t('plan.lead')}</p>
      <div class="plan-list">${rows || `<p class="note-line">${t('plan.none')}</p>`}</div>
      <p class="note-line">${t('plan.local')}</p>`;
    if (!renderPlanPage.wired) {
      renderPlanPage.wired = true;
      document.addEventListener('ph:data', () => renderPlanPage());
      document.addEventListener('ph:lang', () => renderPlanPage());
    }
  }


  /* ------------------------ the site's own settings ------------------------ */
  /* One small file the site reads for anything that is his to set. The WhatsApp
     number stays empty until he gives one, and nothing that needs it is shown
     while it is empty. */
  async function loadSite() {
    try {
      const r = await fetch('data/site.json', { cache: 'no-cache' });
      if (r.ok) {
        const j = await r.json();
        state.site = { whatsapp: String(j.whatsapp || '').trim() };
      }
    } catch (e) { /* keep the empty default */ }
    return state.site;
  }
  function waNumber() {
    let d = String(state.site.whatsapp || '').replace(/[^0-9]/g, '');
    if (!d) return '';
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = '20' + d.slice(1);
    return d;
  }
  function waHref(subjectName) {
    const n = waNumber();
    if (!n) return '';
    const name = String(subjectName || '').trim();
    const msg = state.lang === 'ar'
      ? (name ? 'عايز أبعت ملف لمادة ' + name + ' على PHARMA HUB' : 'عايز أبعت ملف على PHARMA HUB')
      : (name ? 'I want to send a file for ' + name + ' on PHARMA HUB' : 'I want to send a file on PHARMA HUB');
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
  }
  function waButtonHtml(cls, subjectName) {
    const href = waHref(subjectName);
    if (!href) return '';
    return `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${icon('share')}${esc(t('share.wa'))}</a>`;
  }

  /* ------------------------- share the site ------------------------- */
  const SITE_URL = 'https://pharma-hub.pages.dev';
  function shareMessage() {
    if (state.lang === 'ar') {
      return [
        'أهلاً 👋',
        'ده PHARMA HUB — مكتبة دفعتنا في مكان واحد: كل المحاضرات والملفات بأسمائها الأصلية، تفتح جوه الموقع أو تنزّلها زي ما هي.',
        'ومعاها كويز من بنك الأسئلة، وفلاش كاردز، وخطة مذاكرة لحد كل امتحان.',
        SITE_URL,
        'أي ملف ناقص ابعتلي وأنا أضيفه.'
      ].join('\n');
    }
    return [
      'Hi 👋',
      'This is PHARMA HUB: our batch library in one place. Every lecture and file under its original name, opened inside the site or downloaded as it is.',
      'Plus a quiz built from the question bank, flashcards and a study plan up to each exam.',
      SITE_URL,
      'If a file is missing, send it to me and I will add it.'
    ].join('\n');
  }

  let shareEl = null;
  function buildShare() {
    if (shareEl) return shareEl;
    const nav = $('.nav-right');
    if (nav && !nav.querySelector('[data-open-share]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'icon-btn';
      btn.setAttribute('data-open-share', '');
      btn.setAttribute('data-i18n-label', 'share.open');
      btn.setAttribute('aria-label', t('share.open'));
      btn.innerHTML = icon('share');
      nav.insertBefore(btn, nav.firstChild);
    }
    shareEl = document.createElement('div');
    shareEl.className = 'share-modal';
    shareEl.hidden = true;
    shareEl.innerHTML = `
      <div class="share-card" role="dialog" aria-modal="true" aria-labelledby="share-h">
        <button class="share-x" type="button" data-share-close aria-label="${esc(t('share.close'))}">${icon('close')}</button>
        <h2 id="share-h">${t('share.title')}</h2>
        <p class="share-lead">${t('share.lead')}</p>
        <div class="share-qr"><img src="assets/img/qr-site.svg" alt="${esc(t('share.qr'))}" width="220" height="220" /></div>
        <p class="share-url"><a href="${SITE_URL}" target="_blank" rel="noopener">pharma-hub.pages.dev</a></p>
        <div class="share-actions">
          <button class="btn btn-sm" type="button" data-share-copy-link>${t('share.copyLink')}</button>
          <button class="btn btn-sm btn-primary" type="button" data-share-native>${icon('share')}${t('share.native')}</button>
        </div>
        <div class="share-msg">
          <p class="share-msg-label">${t('share.message')}</p>
          <textarea readonly rows="6" data-share-text></textarea>
          <button class="btn btn-sm" type="button" data-share-copy-msg>${t('share.copyMsg')}</button>
        </div>
        <div class="share-wa">${waButtonHtml('btn btn-sm btn-ghost')}</div>
      </div>`;
    document.body.appendChild(shareEl);
    shareEl.addEventListener('click', (e) => {
      if (e.target === shareEl || e.target.closest('[data-share-close]')) closeShare();
      const copyLink = e.target.closest('[data-share-copy-link]');
      if (copyLink) copyText(SITE_URL, copyLink);
      const copyMsg = e.target.closest('[data-share-copy-msg]');
      if (copyMsg) copyText(shareMessage(), copyMsg);
      const native = e.target.closest('[data-share-native]');
      if (native) {
        if (navigator.share) {
          navigator.share({ title: 'PHARMA HUB', text: shareMessage(), url: SITE_URL }).catch(() => {});
        } else {
          copyText(SITE_URL, native);
        }
      }
    });
    return shareEl;
  }
  function openShare() {
    const el = buildShare();
    const ta = $('[data-share-text]', el);
    if (ta) ta.value = shareMessage();
    el.hidden = false;
    document.body.classList.add('share-open');
    const x = $('[data-share-close]', el);
    if (x) x.focus();
  }
  function closeShare() {
    if (!shareEl) return;
    shareEl.hidden = true;
    document.body.classList.remove('share-open');
  }
  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = t('share.copied');
      setTimeout(() => { btn.textContent = old; }, 1600);
      toast(t('share.copied'));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ------------------------- the faculty emblem ------------------------- */
  /* The file he sent is a JPEG with a white square behind the seal, which reads
     as a white box on the dark bar. The shipped file is a PNG with the white
     removed and a circular mask, and the emblem itself is not cropped. It sits
     inside the wordmark block, on the left of the text, so nothing else in the
     header has to move for it. */
  function buildEmblem() {
    const brand = $('.nav .brand');
    if (!brand || brand.querySelector('.brand-emblem')) return;
    const img = document.createElement('img');
    img.className = 'brand-emblem';
    img.src = 'assets/img/faculty-emblem.png';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'sync';
    brand.appendChild(img);
  }

  /* ------------------------------ boot ------------------------------ */
  async function boot() {
    /* one visit per browser session, counted on the server */
    touchVisits();
    wireGlobal();
    await loadSite();
    buildShare();
    buildEmblem();
    const page = document.body.dataset.page;
    if (page === 'home' || page === 'subject' || page === 'search' || page === 'deck') await loadStudyIndex();
    try {
      if (page === 'home') await renderHome();
      else if (page === 'subjects') await renderSubjects();
      else if (page === 'subject') await renderSubjectPage();
      else if (page === 'search') await renderSearchPage();
      else if (page === 'status') await renderStatusGate();
      else if (page === 'deck') await renderDeck();
      else if (page === 'about') await loadLib();
      else if (page === 'progress') await renderPlanPage();
    } catch (err) {
      const main = $('main');
      if (main) {
        main.insertAdjacentHTML('afterbegin', `<div class="wrap" style="padding-top:40px">
            <div class="empty"><span class="empty-icon">${icon('info')}</span>
            <h3>${t('error.title')}</h3><p>${t('error.body')}</p></div></div>`);
      }
      console.error(err);
    }
  }

  /* --------------------------- new words --------------------------- */
  Object.assign(I18N.en, {
    'theme.toLight': 'Light mode',
    'theme.toDark': 'Dark mode',
    'pin.add': 'Pin this subject to the top',
    'pin.remove': 'Unpin this subject',
    'pin.pinned': 'Pinned to the top.',
    'pin.unpinned': 'Unpinned.',
    'menu.qr': 'QR code for this file',
    'menu.qrSub': 'Scan it and the file opens',
    'qr.hint': 'Point a phone camera at this and the file opens on it, on the page it belongs to.',
    'qr.copy': 'Copy the link',
    'qr.copied': 'Link copied.',
    'qr.close': 'Close',
    'qr.alt': 'QR code that opens this file',
    'qr.none': 'This file has no link of its own.',
    'subject.review': 'Last-hour review',
    'subject.mock': 'Mock exam'
  });
  Object.assign(I18N.ar, {
    'theme.toLight': 'الوضع النهاري',
    'theme.toDark': 'الوضع الليلي',
    'pin.add': 'ثبّت المادة فوق',
    'pin.remove': 'شيل التثبيت',
    'pin.pinned': 'اتثبتت فوق.',
    'pin.unpinned': 'اتشال التثبيت.',
    'menu.qr': 'QR للملف ده',
    'menu.qrSub': 'امسحه يفتح على طول',
    'qr.hint': 'وجّه كاميرا الموبايل عليه، الملف هيفتح على نفس الصفحة اللي هو منها.',
    'qr.copy': 'انسخ اللينك',
    'qr.copied': 'اللينك اتنسخ.',
    'qr.close': 'قفل',
    'qr.alt': 'QR بيفتح الملف ده',
    'qr.none': 'الملف ده مالوش لينك لوحده.',
    'subject.review': 'مراجعة آخر ساعة',
    'subject.mock': 'امتحان تجريبي'
  });

  /* ------------------------------ theme ------------------------------ */
  /* Dark is the site, exactly as it is. Light is his own switch: nothing moves
     until he taps it, and only his choice is remembered. */
  function themeNow() {
    try { return localStorage.getItem('ph.theme') === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function applyTheme(v) {
    const light = v === 'light';
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#EEF3FB' : '#080D1B');
    const btn = $('[data-theme-toggle]');
    if (btn) {
      btn.innerHTML = icon(light ? 'moon' : 'sun');
      btn.setAttribute('aria-pressed', light ? 'true' : 'false');
      btn.setAttribute('aria-label', t(light ? 'theme.toDark' : 'theme.toLight'));
      btn.setAttribute('title', t(light ? 'theme.toDark' : 'theme.toLight'));
    }
  }
  function setupTheme() {
    let host = $('.nav-right');
    if (!host) {
      const inner = $('.nav-inner');
      if (!inner) return;
      host = document.createElement('div');
      host.className = 'nav-right';
      inner.appendChild(host);
    }
    let btn = $('[data-theme-toggle]');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'icon-btn';
      btn.type = 'button';
      btn.setAttribute('data-theme-toggle', '');
      const langBtn = $('[data-lang-toggle]', host);
      if (langBtn) host.insertBefore(btn, langBtn); else host.appendChild(btn);
      btn.addEventListener('click', () => {
        const next = themeNow() === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('ph.theme', next); } catch (e) {}
        applyTheme(next);
      });
    }
    applyTheme(themeNow());
    document.addEventListener('ph:lang', () => applyTheme(themeNow()));
  }

  /* --------------------------- pinned subjects --------------------------- */
  function pins() {
    const S = store();
    const list = S ? S.pref('pins', []) : [];
    return Array.isArray(list) ? list : [];
  }
  function isPinned(slug) { return pins().indexOf(slug) >= 0; }
  function togglePin(slug) {
    const S = store();
    if (!S) return false;
    const list = pins().slice();
    const i = list.indexOf(slug);
    if (i >= 0) list.splice(i, 1); else list.unshift(slug);
    S.setPref('pins', list);
    return i < 0;
  }
  /* pinned first, in the order he pinned them; everything else keeps its order */
  function orderedSubjects(list) {
    const p = pins();
    const rank = (s) => { const i = p.indexOf(s.slug); return i < 0 ? 999 : i; };
    return (list || []).slice().sort((a, b) => rank(a) - rank(b));
  }
  function redrawSubjectGrid() {
    const grid = $('[data-subjects-preview]') || $('[data-subjects]');
    if (!grid || !state.lib) return;
    grid.innerHTML = orderedSubjects(state.lib.subjects).map(subjectCard).join('');
    startExamChips();
  }
  document.addEventListener('click', (e) => {
    const qb = e.target.closest('[data-qr]');
    if (qb && state.lib) {
      e.preventDefault();
      const file = state.lib.files.find((x) => x.id === qb.dataset.qr);
      if (file) openQr(file);
      return;
    }
    const b = e.target.closest('[data-pin]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const on = togglePin(b.dataset.pin);
    toast(t(on ? 'pin.pinned' : 'pin.unpinned'));
    redrawSubjectGrid();
  });

  /* ------------------------------ a QR per file ------------------------------ */
  /* The code holds the file's own link, so a classmate scans it and lands on the
     same page, on the same file, with nothing to install. */
  function openQr(f) {
    if (!f || !f.qr) { toast(t('qr.none')); return; }
    const el = document.createElement('div');
    el.className = 'modal is-open';
    el.setAttribute('data-qr-modal', '');
    el.innerHTML = `<div class="modal-card qr-card" role="dialog" aria-modal="true" aria-label="${esc(f.name)}">
        <div class="modal-head">
          <span class="modal-title">${esc(f.name)}</span>
          <button class="btn btn-sm" data-qr-close>${esc(t('qr.close'))}</button>
        </div>
        <div class="qr-body">
          <img data-qr-img src="${esc(f.qr)}" alt="${esc(t('qr.alt'))}" width="260" height="260" />
          <p class="qr-hint">${esc(t('qr.hint'))}</p>
          <code class="qr-link" data-qr-link dir="ltr">${esc(f.qrTarget || '')}</code>
          <button class="btn btn-sm btn-primary" data-qr-copy>${esc(t('qr.copy'))}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.addEventListener('click', (ev) => {
      if (ev.target === el || ev.target.closest('[data-qr-close]')) close();
    });
    const copy = $('[data-qr-copy]', el);
    copy.addEventListener('click', async () => {
      const link = f.qrTarget || '';
      let ok = false;
      try { await navigator.clipboard.writeText(link); ok = true; } catch (e) { ok = false; }
      if (!ok) {
        const r = document.createRange();
        r.selectNodeContents($('[data-qr-link]', el));
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        ok = true;
      }
      copy.textContent = t('qr.copied');
      setTimeout(() => { copy.textContent = t('qr.copy'); }, 2200);
    });
  }


  /* the site guide page */
  Object.assign(I18N.en, {'guide.eyebrow': 'Site guide', 'guide.title': 'Site guide', 'guide.lead': 'One video that walks you through the whole site, from the lock screen to the last page: opening it, installing it on your phone, and getting to every lecture, slide, sheet and exam.', 'guide.dur': '7 min 24 s · narrated', 'guide.fs': 'Enlarge and go fullscreen', 'guide.dl': 'Download the video', 'guide.dlNote': 'The download is the full-quality 1080p copy, for keeping or sending to someone. The player above streams straight to the phone with nothing to download first.', 'guide.videoLabel': 'Site guide video', 'guide.shrink': 'Shrink the video', 'guide.shrinkText': 'Shrink', 'guide.waEyebrow': 'Questions or suggestions', 'guide.waTitle': 'Send a WhatsApp', 'guide.waLead': 'If something in the video is unclear, or you have an idea for something to add to the site, message me on WhatsApp.', 'guide.waBtn': 'Message me on WhatsApp', 'guide.coversTitle': 'What the video covers', 'guide.c1': 'Opening the site with the password, and what happens when you get it wrong.', 'guide.c2': 'Installing the site as an app on your phone so it opens from the home screen.', 'guide.c3': 'The home page and the exam countdown.', 'guide.c4': 'Subjects, files, filters, and opening any file inside the site.', 'guide.c5': 'The reader, highlighting and notes on a file.', 'guide.c6': 'Slides with the narration, and searching inside the text of a lecture.', 'guide.c7': 'Flashcards and the timed mock exam.', 'guide.c8': 'Grades, favourites, the timeline, the glossaries and the tools.', 'guide.c9': 'Your progress on every device, and how it stays saved.'});
  Object.assign(I18N.ar, {'guide.eyebrow': 'شرح الموقع', 'guide.title': 'شرح الموقع', 'guide.lead': 'فيديو واحد يمشي معاك على الموقع كله، من أول شاشة القفل لحد آخر صفحة: تفتح الموقع، تثبّته على الموبايل، وتوصل لكل محاضرة وسلايد وملزمة وامتحان.', 'guide.dur': '٧ دقايق و٢٤ ثانية · بالصوت', 'guide.fs': 'تكبير وملء الشاشة', 'guide.dl': 'تحميل الفيديو', 'guide.dlNote': 'التحميل هو نسخة 1080p بالجودة الكاملة، مناسبة لو حبيت تحتفظ بيه أو تبعته لحد. الفيديو اللي فوق بيشتغل مباشرة على الموبايل من غير ما تحمّل حاجة.', 'guide.videoLabel': 'فيديو شرح الموقع', 'guide.shrink': 'تصغير الفيديو', 'guide.shrinkText': 'تصغير', 'guide.waEyebrow': 'لأي أسئلة أو اقتراحات', 'guide.waTitle': 'ابعت واتساب', 'guide.waLead': 'لو حاجة مش واضحة في الفيديو، أو عندك اقتراح تزوّد حاجة في الموقع، ابعتلي على واتساب على طول.', 'guide.waBtn': 'كلّمني على واتساب', 'guide.coversTitle': 'الفيديو بيغطي إيه؟', 'guide.c1': 'فتح الموقع بكلمة السر، وإيه اللي بيحصل لو غلطت فيها.', 'guide.c2': 'تثبيت الموقع كتطبيق على الموبايل، ويفتح من الشاشة الرئيسية.', 'guide.c3': 'الصفحة الرئيسية وعدّاد الامتحانات.', 'guide.c4': 'المواد، والملفات، والفلاتر، وفتح أي ملف جوه الموقع.', 'guide.c5': 'القارئ، والتظليل، والملاحظات على الملف.', 'guide.c6': 'السلايدات بالصوت، والبحث جوه نص المحاضرة.', 'guide.c7': 'الفلاش كاردز، والامتحان التجريبي بالمؤقت.', 'guide.c8': 'الدرجات، والمفضلة، والتايم لاين، والقواميس، والأدوات.', 'guide.c9': 'التقدّم بتاعك على كل جهاز، وإزاي بيفضل محفوظ.'});

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { openPreview, setLang, toast, icon, loadLib, loadStudyIndex, fileRow, store, get lang() { return state.lang; } };
})();
