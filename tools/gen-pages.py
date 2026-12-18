#!/usr/bin/env python3
"""Generate the PHARMA HUB static pages from one shared shell.

Run:  python3 tools/gen-pages.py     (writes the .html files next to /data)
Every page shares the nav, tabbar and footer so a design change happens once.
"""
import os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

HEAD = """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<script src="/assets/js/gate.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>{title} · PHARMA HUB</title>
<meta name="description" content="{desc}" />
<meta name="theme-color" content="#080D1B" />
<meta property="og:title" content="{title} · PHARMA HUB" />
<meta property="og:description" content="{desc}" />
<meta property="og:type" content="website" />
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" sizes="180x180" href="assets/img/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="PHARMA HUB" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<link rel="manifest" href="manifest.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=Cairo:wght@400;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="assets/css/style.css" />
</head>
<body data-page="{page}"{body_attrs}>
<a class="skip-link" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap nav-inner">
    <a class="brand" href="/" aria-label="PHARMA HUB">
      <span class="brand-mark">{logo}</span>
      <span class="brand-text"><b>PHARMA HUB</b><span data-i18n="brand.sub">Created by Abdallah Farid</span></span>
    </a>
    <nav class="nav-links" aria-label="Main">
      <a href="/"{cur_home} data-i18n="nav.home">Home</a>
      <a href="/subjects"{cur_subjects} data-i18n="nav.subjects">Subjects</a>
      <a href="/study"{cur_study} data-i18n="nav.study">Study</a>
      <a href="/search"{cur_search} data-i18n="nav.search">Search</a>
      <a href="/status"{cur_status} data-i18n="nav.status">Status</a>
      <a href="/about"{cur_about} data-i18n="nav.about">About</a>
    </nav>
    <div class="nav-right">
      <button class="icon-btn" data-open-search data-i18n-label="nav.searchLabel" aria-label="Search materials">{search_icon}</button>
      <span class="kbd-hint">Ctrl K</span>
      <button class="lang-btn" data-lang-toggle aria-label="Switch language"><span data-lang-text>العربية</span></button>
    </div>
  </div>
</header>
<main id="main">
"""

TABBAR = """</main>
<nav class="tabbar" aria-label="Sections">
  <div class="tabbar-inner">
    <a class="tab" href="/"{cur_home}><span>{i_home}</span><span data-i18n="nav.home">Home</span></a>
    <a class="tab" href="/subjects"{cur_subjects}><span>{i_grid}</span><span data-i18n="nav.subjects">Subjects</span></a>
    <a class="tab" href="/study"{cur_study}><span>{i_book}</span><span data-i18n="nav.study">Study</span></a>
    <a class="tab" href="/search"{cur_search}><span>{i_search}</span><span data-i18n="nav.search">Search</span></a>
    <a class="tab" href="/status"{cur_status}><span>{i_status}</span><span data-i18n="nav.status">Status</span></a>
  </div>
</nav>
<footer class="footer">
  <div class="wrap footer-inner">
    <div>
      <p class="tagline" style="color:var(--cyan);font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px" data-i18n="about.tagline">Study Smarter. Understand Deeper. Achieve More.</p>
      <p class="sig" data-i18n="footer.made">Designed &amp; Developed by Abdallah Farid</p>
      <p data-i18n="footer.for">Made for Pharmacy Students.</p>
      <p style="margin-top:10px;max-width:52ch" data-i18n="footer.source">The files are the batch originals, opened and downloaded exactly as they are.</p>
      <p style="margin-top:6px" data-i18n="footer.note">A static site with no accounts, no cookies and no tracking.</p>
    </div>
    <div class="footer-links">
      <a href="/subjects" data-i18n="nav.subjects">Subjects</a>
      <a href="/study" data-i18n="nav.study">Study</a>
      <a href="/tools" data-i18n="nav.tools">Tools</a>
      <a href="/search" data-i18n="nav.search">Search</a>
      <a href="/status" data-i18n="nav.status">Status</a>
      <a href="/about" data-i18n="nav.about">About</a>
    </div>
  </div>
</footer>
<script src="assets/js/app.js" defer></script>
{extra_scripts}
</body>
</html>
"""

ICONS = {
    "logo": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-35 12 12)"/><path d="M9.1 14.9 14.9 9.1"/><circle cx="17.4" cy="6.4" r="1.5" fill="currentColor" stroke="none"/></svg>',
    "search": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    "home": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/></svg>',
    "grid": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    "status": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5 9 12l3.5 3.5L20 7"/><path d="M15.5 7H20v4.5"/></svg>',
    "info": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1" fill="currentColor" stroke="none"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/></svg>',
    "spark": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.5 10.2 12.6 4.5 10.8 10.2 9z"/></svg>',
    "book": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2 2 0 0 1 6 3.5h5.5V20H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5.5V20H18a2 2 0 0 1 2 2z"/></svg>',
}


def shell(page, title, desc, body, extra_scripts="", body_attrs=""):
    cur = {k: "" for k in ("home", "subjects", "study", "search", "status", "about", "tools")}
    if page in cur:
        cur[page] = ' aria-current="page"'
    return HEAD.format(
        title=title, desc=desc, page=page, body_attrs=body_attrs,
        logo=ICONS["logo"], search_icon=ICONS["search"],
        cur_home=cur["home"], cur_subjects=cur["subjects"], cur_study=cur["study"],
        cur_search=cur["search"],
        cur_status=cur["status"], cur_about=cur["about"],
    ) + body + TABBAR.format(
        i_home=ICONS["home"], i_grid=ICONS["grid"], i_book=ICONS["book"],
        i_search=ICONS["search"],
        i_status=ICONS["status"], i_info=ICONS["info"],
        cur_home=cur["home"], cur_subjects=cur["subjects"], cur_study=cur["study"],
        cur_search=cur["search"],
        cur_status=cur["status"], cur_about=cur["about"],
        extra_scripts=extra_scripts,
    )


HOME = """
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <span class="eyebrow" data-i18n="hero.eyebrow">Pharmacy 1 · Finals library</span>
      <h1><span data-i18n="hero.h1a">Your Pharmacy</span><br /><span class="grad" data-i18n="hero.h1b">Journey Starts Here.</span></h1>
      <p class="lead" style="margin-top:16px" data-i18n="hero.sub">Every lecture, slide deck and PDF of your batch in one place.</p>
      <p class="ar-line" data-i18n="hero.subAr">كل محتوى دفعتك في مكان واحد.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="/subjects">{arrow}<span data-i18n="hero.cta1">Explore subjects</span></a>
        <a class="btn" href="/search">{search}<span data-i18n="hero.cta2">Search materials</span></a>
        <a class="btn btn-ghost" href="/status#ai" aria-describedby="ai-note">
          {spark}<span data-i18n="hero.cta3">AI assistant</span>
          <span class="tag" style="color:#E3B7FF;border-color:rgba(168,85,247,.4);background:rgba(168,85,247,.12)" data-i18n="hero.soon">Not active yet</span>
        </a>
      </div>
      <div class="hero-meta">
        <span><i class="dot"></i><span data-i18n="hero.meta1">Works on phone, tablet and desktop</span></span>
        <span><span data-i18n="hero.meta2">Files open inside the site</span></span>
        <span><span data-i18n="hero.meta3">Free, no account needed</span></span>
      </div>
    </div>
    <div class="hero-visual">
    <div class="hero-canvas" data-hero3d>
      <div class="canvas-fallback" data-canvas-fallback>
        <svg viewBox="0 0 400 400" role="img" aria-label="Capsule and molecule illustration" style="width:min(100%,420px);height:auto">
          <defs>
            <radialGradient id="ph-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.5"/>
              <stop offset="58%" stop-color="#00E5FF" stop-opacity="0.1"/>
              <stop offset="100%" stop-color="#00E5FF" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="ph-cyan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#9FF9FF"/><stop offset="55%" stop-color="#00D8F5"/><stop offset="100%" stop-color="#0088BE"/>
            </linearGradient>
            <linearGradient id="ph-pale" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#BFD0E8"/>
            </linearGradient>
            <clipPath id="ph-pill"><rect x="152" y="86" width="96" height="228" rx="48"/></clipPath>
          </defs>
          <circle cx="200" cy="200" r="188" fill="url(#ph-halo)"/>
          <g transform="rotate(-16 200 212)" opacity="0.75">
            <ellipse cx="200" cy="212" rx="158" ry="54" fill="none" stroke="#387BFF" stroke-width="1.2" opacity="0.55"/>
            <circle cx="358" cy="212" r="5.5" fill="#5BFFC2"/>
            <circle cx="312" cy="250" r="5" fill="#B06BFF"/>
            <circle cx="200" cy="266" r="5" fill="#B06BFF"/>
            <circle cx="88" cy="250" r="5" fill="#5BFFC2"/>
            <circle cx="42" cy="212" r="5" fill="#B06BFF"/>
            <circle cx="88" cy="174" r="5" fill="#5BFFC2"/>
            <circle cx="200" cy="158" r="5" fill="#B06BFF"/>
            <circle cx="312" cy="174" r="5" fill="#B06BFF"/>
          </g>
          <g transform="rotate(-28 200 200)">
            <g clip-path="url(#ph-pill)">
              <rect x="152" y="86" width="96" height="114" fill="url(#ph-cyan)"/>
              <rect x="152" y="200" width="96" height="114" fill="url(#ph-pale)"/>
            </g>
            <rect x="152" y="86" width="96" height="228" rx="48" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.6"/>
            <line x1="152" y1="200" x2="248" y2="200" stroke="#9FF8FF" stroke-width="3"/>
          </g>
        </svg>
      </div>
    </div>
    <div class="hero-credit"><span class="hero-credit-name">Abdallah Farid</span></div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:26px">
  <div class="wrap">
    <div class="stat-grid" data-stats>
      <div class="skeleton" style="height:104px"></div><div class="skeleton" style="height:104px"></div>
      <div class="skeleton" style="height:104px"></div><div class="skeleton" style="height:104px"></div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:8px">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">Semester 1</span>
        <h2 data-i18n="home.subjects.title">Semester 1 subjects</h2>
        <p class="lead" style="margin-top:8px" data-i18n="home.subjects.lead">Five subjects, each with its own page and every file under its original name.</p>
      </div>
      <a class="btn btn-sm btn-ghost" href="/subjects"><span data-i18n="home.subjects.all">All subjects</span>{arrow}</a>
    </div>
    <div class="subject-grid" data-subjects-preview>
      <div class="skeleton" style="height:168px"></div><div class="skeleton" style="height:168px"></div><div class="skeleton" style="height:168px"></div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:8px">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow" data-i18n="home.latest.eyebrow">جديد</span>
        <h2 data-i18n="home.latest.title">Latest uploads</h2>
        <p class="lead" style="margin-top:8px" data-i18n="home.latest.lead">Newest first, ready to open.</p>
      </div>
    </div>
    <div class="file-list" data-latest>
      <div class="skeleton" style="height:74px"></div><div class="skeleton" style="height:74px"></div><div class="skeleton" style="height:74px"></div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:8px">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">This browser</span>
        <h2 data-i18n="home.recent.title">Recently opened</h2>
        <p class="lead" style="margin-top:8px" data-i18n="home.recent.lead">Saved in this browser only.</p>
      </div>
    </div>
    <div class="file-list" data-recent></div>
  </div>
</section>

<section class="section" style="padding-top:8px">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow" data-i18n="pitch.eyebrow">مكتبتك</span>
        <h2 data-i18n="pitch.title">دفعتك كلها في مكان واحد.</h2>
        <p class="lead" style="margin-top:10px" data-i18n="pitch.lead">خمس مواد وخمسة وثلاثين ملف، وعشر محاضرات مشروحة سلايد سلايد بالصوت. تفتح، تسمع، وتذاكر — من غير حساب ومن غير ما تدور في لينكات كتير.</p>
      </div>
    </div>
    <div class="pitch-grid">
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2 2 0 0 1 6 3.5h5.5V20H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5.5V20H18a2 2 0 0 1 2 2z"/></svg></span>
        <h3 data-i18n="pitch.c1.t">كل محاضرات الدفعة</h3>
        <p data-i18n="pitch.c1.b">خمس مواد، وكل ملف باسمه الأصلي، وصفحة لوحدها لكل مادة. تفتح الملف جوه الموقع أو تنزّله.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M10.4 8.4l5.2 3.6-5.2 3.6z"/></svg></span>
        <h3 data-i18n="pitch.c2.t">سلايدات بالصوت</h3>
        <p data-i18n="pitch.c2.b">عشر محاضرات مشروحة سلايد سلايد. تشغّل وتسمع، وكل سلايد بيشتغل لوحده أول ما تقلب عليه.</p>
      </div>
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.8 7.2 9.9 10.4M17.2 7.2 14.1 10.4M6.8 16.8 9.9 13.6M17.2 16.8 14.1 13.6"/></svg></span>
        <h3 data-i18n="pitch.c3.t">خرائط ذهنية</h3>
        <p data-i18n="pitch.c3.b">خريطة لكل محاضرة، تشوفها كاملة على الموبايل من غير ما تسحب يمين وشمال.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="2.6"/><path d="M8.2 9h7.6M8.2 13h7.6M8.2 17h4.2"/></svg></span>
        <h3 data-i18n="pitch.c4.t">أسئلة وفلاش كاردز</h3>
        <p data-i18n="pitch.c4.b">أربع بنوك أسئلة من نص المحاضرات و٦٠٨ فلاش كارد، مع سجل أخطاء وتقدّم بيتحفظ على جهازك.</p>
      </div>
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>
        <h3 data-i18n="pitch.c5.t">بحث جوه الملفات</h3>
        <p data-i18n="pitch.c5.b">تكتب كلمة وتلاقيها جوه الـPDF والسلايدات مش في العنوان بس، وCtrl+K من أي صفحة.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.6 18.6h2.8"/></svg></span>
        <h3 data-i18n="pitch.c6.t">تفتح على أي جهاز</h3>
        <p data-i18n="pitch.c6.b">موبايل وتابلت وكمبيوتر، وتقدر تنزّلها على الشاشة الرئيسية وتفتح زي أي تطبيق.</p>
      </div>
    </div>
    <p class="pitch-close" data-i18n="pitch.close">ابدأ من موادك، والباقي خطوتين.</p>
    <div class="pitch-actions">
      <a class="btn btn-primary" href="/subjects"><span data-i18n="hero.cta1">استكشف المواد</span>{arrow}</a>
      <a class="btn" href="/search"><span data-i18n="hero.cta2">ابحث في الملفات</span></a>
    </div>
  </div>
</section>
"""

SUBJECTS = """
<section class="section" style="padding-bottom:20px">
  <div class="wrap">
    <span class="eyebrow">Semester 1</span>
    <h1 style="font-size:clamp(1.8rem,1.2rem+2.4vw,2.6rem)" data-i18n="subjects.title">Subjects</h1>
    <p class="lead" style="margin-top:12px" data-i18n="subjects.lead">Semester 1. Every file keeps its own name, inside its subject.</p>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="subject-grid" data-subjects>
      <div class="skeleton" style="height:168px"></div><div class="skeleton" style="height:168px"></div><div class="skeleton" style="height:168px"></div>
    </div>
  </div>
</section>
"""

SUBJECT = """
<section class="section" style="padding-bottom:18px">
  <div class="wrap">
    <div class="subject-hero" data-subject-hero>
      <div class="skeleton" style="height:120px"></div>
    </div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="toolbar">
      <div class="chips" data-filters></div>
      <span class="small muted" style="margin-inline-start:auto" data-count></span>
    </div>
    <div class="file-list" data-file-list>
      <div class="skeleton" style="height:74px"></div><div class="skeleton" style="height:74px"></div>
    </div>
  </div>
</section>
"""

SEARCH = """
<section class="section" style="padding-bottom:18px">
  <div class="wrap">
    <span class="eyebrow">Search</span>
    <h1 style="font-size:clamp(1.8rem,1.2rem+2.4vw,2.6rem)" data-i18n="search.title">Search</h1>
    <p class="lead" style="margin-top:12px" data-i18n="search.lead">Searches file names and the text inside every PDF and slide deck.</p>
    <div style="margin-top:22px">
      <div class="search-input-wrap">
        <span class="search-icon">{search}</span>
        <input class="search-input" type="search" data-search-input data-i18n-ph="search.placeholder" placeholder="Search the library…" autocomplete="off" />
      </div>
    </div>
    <div class="toolbar" style="margin-top:14px">
      <label class="sr-only" for="f-subject">Subject</label>
      <select id="f-subject" class="chip" data-filter-subject style="height:38px"></select>
      <label class="sr-only" for="f-type">Type</label>
      <select id="f-type" class="chip" data-filter-type style="height:38px">
        <option value="" data-i18n="filter.all">All</option>
        <option value="pdf">PDF</option>
        <option value="pptx">PPTX</option>
      </select>
      <span class="small muted" style="margin-inline-start:auto" data-results-meta></span>
    </div>
    <div class="chips" style="margin-top:14px" data-suggestions></div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="file-list" style="gap:12px" data-results></div>
  </div>
</section>
"""

STATUS = """
<section class="section" data-lock hidden>
  <div class="wrap">
    <div class="lock-card">
      <span class="lock-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></span>
      <h1 data-i18n="lock.title">Private page</h1>
      <p data-i18n="lock.body">This status board is private. Enter the username and password to open it.</p>
      <form data-lock-form novalidate>
        <label for="lock-user" data-i18n="lock.user">Username</label>
        <input id="lock-user" name="user" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" />
        <label for="lock-pass" data-i18n="lock.pass">Password</label>
        <input id="lock-pass" name="pass" type="password" autocomplete="current-password" />
        <p class="lock-error" data-lock-error hidden></p>
        <button class="btn btn-primary lock-submit" type="submit" data-i18n="lock.cta">Open the board</button>
      </form>
    </div>
  </div>
</section>

<div data-gated hidden>
<section class="section" style="padding-bottom:20px">
  <div class="wrap">
    <span class="eyebrow">Honest status</span>
    <div class="status-head">
      <h1 style="font-size:clamp(1.8rem,1.2rem+2.4vw,2.6rem)" data-i18n="status.title">Status board</h1>
      <button class="btn btn-sm btn-ghost" type="button" data-lock-out data-i18n="lock.out">Log out</button>
    </div>
    <p class="lead" style="margin-top:12px" data-i18n="status.lead">Every feature from both briefs, with its real status.</p>
    <div class="stat-grid" style="margin-top:24px" data-status-summary></div>
    <div class="status-legend" style="margin-top:22px" data-legend></div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap" data-status></div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="section-head"><h2 data-i18n="status.needs.title">What the next phases need from you</h2></div>
    <div class="grid-2" data-needs></div>
  </div>
</section>
</div>
"""

ABOUT = """
<section class="section" style="padding-bottom:24px">
  <div class="wrap" style="max-width:820px">
    <span class="eyebrow">About</span>
    <h1 style="font-size:clamp(1.8rem,1.2rem+2.4vw,2.6rem)" data-i18n="about.title">About PHARMA HUB</h1>
    <p class="lead" style="margin-top:16px" data-i18n="about.lead">PHARMA HUB was created to bring pharmacy students together.</p>

    <div class="card" style="margin-top:26px">
      <p class="small muted" data-i18n="about.creator">Founder &amp; Creator</p>
      <h2 style="margin-top:6px;font-size:1.5rem">Abdallah Farid</h2>
      <p style="margin-top:10px;color:var(--cyan);font-weight:600" data-i18n="about.tagline">Study Smarter. Understand Deeper. Achieve More.</p>
    </div>

    <div style="margin-top:26px">
    <div class="section-head">
      <div>
        <span class="eyebrow" data-i18n="pitch.eyebrow">مكتبتك</span>
        <h2 data-i18n="pitch.title">دفعتك كلها في مكان واحد.</h2>
        <p class="lead" style="margin-top:10px" data-i18n="pitch.lead">خمس مواد وخمسة وثلاثين ملف، وعشر محاضرات مشروحة سلايد سلايد بالصوت. تفتح، تسمع، وتذاكر — من غير حساب ومن غير ما تدور في لينكات كتير.</p>
      </div>
    </div>
    <div class="pitch-grid">
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2 2 0 0 1 6 3.5h5.5V20H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5.5V20H18a2 2 0 0 1 2 2z"/></svg></span>
        <h3 data-i18n="pitch.c1.t">كل محاضرات الدفعة</h3>
        <p data-i18n="pitch.c1.b">خمس مواد، وكل ملف باسمه الأصلي، وصفحة لوحدها لكل مادة. تفتح الملف جوه الموقع أو تنزّله.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M10.4 8.4l5.2 3.6-5.2 3.6z"/></svg></span>
        <h3 data-i18n="pitch.c2.t">سلايدات بالصوت</h3>
        <p data-i18n="pitch.c2.b">عشر محاضرات مشروحة سلايد سلايد. تشغّل وتسمع، وكل سلايد بيشتغل لوحده أول ما تقلب عليه.</p>
      </div>
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.8 7.2 9.9 10.4M17.2 7.2 14.1 10.4M6.8 16.8 9.9 13.6M17.2 16.8 14.1 13.6"/></svg></span>
        <h3 data-i18n="pitch.c3.t">خرائط ذهنية</h3>
        <p data-i18n="pitch.c3.b">خريطة لكل محاضرة، تشوفها كاملة على الموبايل من غير ما تسحب يمين وشمال.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="2.6"/><path d="M8.2 9h7.6M8.2 13h7.6M8.2 17h4.2"/></svg></span>
        <h3 data-i18n="pitch.c4.t">أسئلة وفلاش كاردز</h3>
        <p data-i18n="pitch.c4.b">أربع بنوك أسئلة من نص المحاضرات و٦٠٨ فلاش كارد، مع سجل أخطاء وتقدّم بيتحفظ على جهازك.</p>
      </div>
      <div class="pitch-card">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>
        <h3 data-i18n="pitch.c5.t">بحث جوه الملفات</h3>
        <p data-i18n="pitch.c5.b">تكتب كلمة وتلاقيها جوه الـPDF والسلايدات مش في العنوان بس، وCtrl+K من أي صفحة.</p>
      </div>
      <div class="pitch-card alt">
        <span class="pitch-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.6 18.6h2.8"/></svg></span>
        <h3 data-i18n="pitch.c6.t">تفتح على أي جهاز</h3>
        <p data-i18n="pitch.c6.b">موبايل وتابلت وكمبيوتر، وتقدر تنزّلها على الشاشة الرئيسية وتفتح زي أي تطبيق.</p>
      </div>
    </div>
    <p class="pitch-close" data-i18n="pitch.close">ابدأ من موادك، والباقي خطوتين.</p>
    <div class="pitch-actions">
      <a class="btn btn-primary" href="/subjects"><span data-i18n="hero.cta1">استكشف المواد</span>{arrow}</a>
      <a class="btn" href="/search"><span data-i18n="hero.cta2">ابحث في الملفات</span></a>
    </div>
    </div>
  </div>
</section>
"""

NOTFOUND = """
<section class="section">
  <div class="wrap" style="max-width:640px;text-align:center">
    <div class="empty">
      <span class="empty-icon">{info}</span>
      <h1 style="font-size:1.5rem">404</h1>
      <p>This page does not exist. The library is one tap away.</p>
      <a class="btn btn-sm btn-primary" href="/">Back to PHARMA HUB</a>
    </div>
  </div>
</section>
"""

DECK = """
<section class="section" style="padding-bottom:18px">
  <div class="wrap">
    <div class="breadcrumb" data-deck-crumb></div>
    <h1 style="font-size:clamp(1.7rem,1.2rem+2.2vw,2.4rem)" data-deck-title>Narrated deck</h1>
    <p class="lead" style="margin-top:10px" data-deck-sub></p>
    <div class="deck">
      <div class="deck-stage"><img data-deck-img alt="" /></div>
      <aside class="deck-side">
        <div class="deck-progress small" data-deck-progress></div>
        <div class="deck-controls">
          <button class="btn btn-sm" data-deck-prev aria-label="Previous slide">Prev</button>
          <button class="btn btn-primary" data-deck-play><span data-deck-play-label>Play narration</span></button>
          <button class="btn btn-sm" data-deck-next aria-label="Next slide">Next</button>
        </div>
        <label class="deck-auto"><input type="checkbox" data-deck-auto checked /> <span>Auto-play the next slide</span></label>
        <div class="deck-status small" data-deck-status></div>
        <div class="deck-links" data-deck-links></div>
        <details class="deck-text"><summary>Slide text</summary><p data-deck-text></p></details>
      </aside>
    </div>
  </div>
</section>
<audio data-deck-audio preload="metadata"></audio>
"""

STUDY_JS = '<script src="assets/js/study.js" defer></script>'

STUDY = """
<section class="section" style="padding-bottom:8px">
  <div class="wrap" data-study-hub>
    <p class="eyebrow" data-s="study.eyebrow"></p>
    <h1 class="study-h1" data-s="study.h1"></h1>
    <p class="lead study-lead" data-s="study.lead"></p>
    <div class="study-stats" data-study-stats></div>
  </div>
</section>
<section class="section" style="padding-top:22px">
  <div class="wrap">
    <div class="section-head"><h2 data-s="study.tools"></h2></div>
    <div class="tool-grid" data-study-tools></div>
    <div class="section-head" style="margin-top:44px">
      <h2 data-s="study.subjects"></h2>
      <p class="note-line" data-study-coverage></p>
    </div>
    <div data-study-subjects></div>
  </div>
</section>
"""

QUIZ = """
<section class="section">
  <div class="wrap" data-quiz>
    <p class="note-line">Loading the questions…</p>
  </div>
</section>
"""

CARDS = """
<section class="section">
  <div class="wrap" data-cards>
    <p class="note-line">Loading the cards…</p>
  </div>
</section>
"""

PROGRESS = """
<section class="section" style="padding-bottom:8px">
  <div class="wrap">
    <p class="eyebrow" data-s="study.eyebrow"></p>
    <h1 class="study-h1" data-s="prog.title"></h1>
  </div>
</section>
<section class="section" style="padding-top:6px">
  <div class="wrap" data-progress>
    <p class="note-line">Loading…</p>
  </div>
</section>
"""

TOOLS = """
<section class="section" style="padding-bottom:8px">
  <div class="wrap">
    <p class="eyebrow" data-s="study.eyebrow"></p>
    <h1 class="study-h1" data-s="tool.tools"></h1>
  </div>
</section>
<section class="section" style="padding-top:6px">
  <div class="wrap" data-tools>
    <div class="tabs" role="tablist">
      <button class="tab-btn" data-tab="dict" role="tab" aria-selected="true" data-s="tools.dict"></button>
      <button class="tab-btn" data-tab="calc" role="tab" aria-selected="false" data-s="tools.calc"></button>
      <button class="tab-btn" data-tab="pomo" role="tab" aria-selected="false" data-s="tools.pomo"></button>
    </div>

    <div data-pane="dict" class="pane">
      <div class="dict-top">
        <input class="field" type="search" data-glossary-search placeholder="Search a term in English or Arabic" />
        <span class="small" data-glossary-count></span>
      </div>
      <ul class="gloss-list" data-glossary-list></ul>
    </div>

    <div data-pane="calc" class="pane" hidden>
      <div class="grid-2">
        <div class="card">
          <h3 data-s="tools.molarity"></h3>
          <div class="calc" data-mol>
            <label>Mass (g) / الكتلة <input class="field" type="number" step="any" inputmode="decimal" data-mol-mass /></label>
            <label>Molar mass (g/mol) / الكتلة المولية <input class="field" type="number" step="any" inputmode="decimal" data-mol-mm /></label>
            <label>Volume (mL) / الحجم <input class="field" type="number" step="any" inputmode="decimal" data-mol-vol /></label>
            <output class="calc-out" data-mol-out>—</output>
          </div>
        </div>
        <div class="card">
          <h3 data-s="tools.dilution"></h3>
          <div class="calc" data-dil>
            <label>C1 (mol/L) <input class="field" type="number" step="any" inputmode="decimal" data-dil-c1 /></label>
            <label>V1 (mL) <input class="field" type="number" step="any" inputmode="decimal" data-dil-v1 /></label>
            <label>C2 (mol/L) <input class="field" type="number" step="any" inputmode="decimal" data-dil-c2 /></label>
            <output class="calc-out" data-dil-out>—</output>
          </div>
        </div>
        <div class="card">
          <h3 data-s="tools.percent"></h3>
          <div class="calc" data-pct>
            <label>Solute (mg) / المادة <input class="field" type="number" step="any" inputmode="decimal" data-pct-mass /></label>
            <label>Volume (mL) / الحجم <input class="field" type="number" step="any" inputmode="decimal" data-pct-vol /></label>
            <output class="calc-out" data-pct-out>—</output>
          </div>
        </div>
        <div class="card">
          <h3 data-s="tools.convert"></h3>
          <div class="calc" data-conv>
            <label>Category <select class="field" data-conv-cat>
              <option value="mass">Mass</option><option value="volume">Volume</option><option value="amount">Amount of substance</option><option value="conc">Concentration</option>
            </select></label>
            <label>Value <input class="field" type="number" step="any" inputmode="decimal" value="1" data-conv-val /></label>
            <div class="conv-row">
              <select class="field" data-conv-from></select>
              <span class="conv-arrow">→</span>
              <select class="field" data-conv-to></select>
            </div>
            <output class="calc-out" data-conv-out>—</output>
          </div>
        </div>
      </div>
    </div>

    <div data-pane="pomo" class="pane" hidden>
      <div class="pomo">
        <div class="pomo-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="ring-bg" cx="60" cy="60" r="54" />
            <circle class="ring-fg" cx="60" cy="60" r="54" data-pomo-ring />
          </svg>
          <div class="pomo-time" data-pomo-time>25:00</div>
        </div>
        <div class="pomo-side">
          <p class="pomo-mode" data-pomo-mode></p>
          <div class="pomo-lens">
            <button class="btn btn-sm" data-pomo-len="focus" data-min="25">25</button>
            <button class="btn btn-sm" data-pomo-len="focus" data-min="45">45</button>
            <button class="btn btn-sm" data-pomo-len="break" data-min="5">5</button>
            <button class="btn btn-sm" data-pomo-len="break" data-min="15">15</button>
          </div>
          <div class="hero-cta">
            <button class="btn btn-primary" data-pomo-start data-s="tools.start"></button>
            <button class="btn" data-pomo-reset data-s="tools.reset"></button>
          </div>
          <p class="small"><span data-s="tools.sessions"></span>: <b data-pomo-sessions>0</b></p>
        </div>
      </div>
    </div>
  </div>
</section>
"""

SHEET = """
<section class="section sheet-page">
  <div class="wrap" data-sheet>
    <p class="note-line">Loading the sheet…</p>
  </div>
</section>
"""

PAGES = [
    ("index.html", "home", "Your Pharmacy Journey Starts Here", "PHARMA HUB — the pharmacy learning library of Abdallah Farid's batch. Every lecture, slide deck and PDF of the batch, with in-site preview and download.", HOME, '<script type="module" src="assets/js/hero3d.js"></script>'),
    ("subjects.html", "subjects", "Subjects", "Semester 1 subjects and every file inside them, under their original names.", SUBJECTS, ""),
    ("subject.html", "subject", "Subject", "Files of one subject, with filters, preview and download.", SUBJECT, ""),
    ("search.html", "search", "Search", "Search file names and the text inside every PDF and slide deck.", SEARCH, ""),
    ("status.html", "status", "Status board", "Every feature from the PHARMA HUB briefs and its real implementation status.", STATUS, ""),
    ("about.html", "about", "About", "PHARMA HUB — created by Abdallah Farid for pharmacy students.", ABOUT, ""),
    ("deck.html", "deck", "Narrated deck", "A lecture deck that plays inside the site, with a spoken explanation of every slide.", DECK, ""),
    ("study.html", "study", "Study", "Practice questions, flashcards and progress tracking built from the lecture files. No account, nothing paid.", STUDY, STUDY_JS),
    ("quiz.html", "quiz", "Practice quiz", "Practice questions written from the lecture files, with an explanation and the page for every answer.", QUIZ, STUDY_JS),
    ("cards.html", "cards", "Flashcards", "Flashcards built from the lecture files: term on the front, answer on the back.", CARDS, STUDY_JS),
    ("progress.html", "progress", "Progress", "Your scores, accuracy per subject and mistake notebook, stored on this device only.", PROGRESS, STUDY_JS),
    ("sheet.html", "sheet", "Study sheet", "A printable practice set for one lecture, with the answer key and a short explanation at the end.", SHEET, STUDY_JS),
    ("tools.html", "tools", "Study tools", "Scientific dictionary, molarity and dilution calculators, unit converter and a Pomodoro timer.", TOOLS, STUDY_JS),
]

for name, page, title, desc, body, scripts in PAGES:
    html = shell(page, title, desc, body.replace("{arrow}", ICONS["arrow"]).replace("{search}", ICONS["search"]).replace("{spark}", ICONS["spark"]), scripts)
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
        fh.write(html)
    print("wrote", name)

nf = shell("notfound", "Page not found", "Page not found.", NOTFOUND.format(info=ICONS["info"]))
with open(os.path.join(OUT, "404.html"), "w", encoding="utf-8") as fh:
    fh.write(nf)
print("wrote 404.html")
