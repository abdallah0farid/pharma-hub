/* PHARMA HUB — what Abdallah marks on this device.

   One place for the four things the site has to remember between visits:
   which files he finished, the last page he reached in each file, the lines he
   highlighted with their notes, and the exam date he sets for a subject.

   Everything is kept in localStorage under one key, written through on every
   change. It survives a refresh and reopening the installed app on the same
   phone. It does not follow him to another device, and clearing the browser's
   site data wipes it: there is no account and no server to restore from. */
window.PH_STORE = (function () {
  'use strict';
  const KEY = 'ph.userdata.v1';
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { db = {}; }
  db.done = db.done || {};
  db.page = db.page || {};
  db.marks = db.marks || {};
  db.exams = db.exams || {};
  db.prefs = db.prefs || {};
  db.favs = db.favs || {};
  db.grades = db.grades || {};

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('ph:data')); } catch (e) {}
  }
  const key = (id) => String(id || '');

  return {
    /* finished or not */
    isDone(id) { return !!db.done[key(id)]; },
    setDone(id, v) { if (v) db.done[key(id)] = Date.now(); else delete db.done[key(id)]; save(); },
    toggleDone(id) { const v = !db.done[key(id)]; this.setDone(id, v); return v; },
    doneCount(ids) { return (ids || []).filter((i) => db.done[key(i)]).length; },

    /* last page reached */
    lastPage(id) { return Number(db.page[key(id)] || 0); },
    setLastPage(id, n) {
      n = Number(n) || 0;
      if (n < 1) return;
      if (db.page[key(id)] === n) return;
      db.page[key(id)] = n;
      save();
    },

    /* highlights and notes inside a file */
    marks(id) { return (db.marks[key(id)] || []).slice(); },
    addMark(id, m) {
      const k = key(id);
      db.marks[k] = db.marks[k] || [];
      db.marks[k].push(m);
      save();
    },
    removeMark(id, mid) {
      const k = key(id);
      db.marks[k] = (db.marks[k] || []).filter((x) => x.id !== mid);
      save();
    },
    markCount(id) { return (db.marks[key(id)] || []).length; },

    /* exam date per subject (YYYY-MM-DD) */
    examDate(slug) { return db.exams[key(slug)] || ''; },
    setExamDate(slug, d) { if (d) db.exams[key(slug)] = d; else delete db.exams[key(slug)]; save(); },
    allExamDates() { return Object.assign({}, db.exams); },

    /* small preferences (study mode, zoom) */
    pref(k, d) { return db.prefs[k] === undefined ? d : db.prefs[k]; },
    setPref(k, v) { db.prefs[k] = v; save(); },

    /* files he put a star on */
    isFav(id) { return !!db.favs[key(id)]; },
    setFav(id, v) { if (v) db.favs[key(id)] = Date.now(); else delete db.favs[key(id)]; save(); },
    toggleFav(id) { const v = !db.favs[key(id)]; this.setFav(id, v); return v; },
    favIds() { return Object.keys(db.favs); },
    favCount() { return Object.keys(db.favs).length; },

    /* his own mark in each subject, keyed by the subject slug */
    grade(slug) { const v = db.grades[key(slug)]; return typeof v === 'number' ? v : null; },
    setGrade(slug, v) {
      const k = key(slug);
      if (v === '' || v === null || v === undefined) { delete db.grades[k]; save(); return; }
      const n = Number(v);
      if (!isFinite(n)) { delete db.grades[k]; save(); return; }
      db.grades[k] = Math.max(0, n);
      save();
    },
    allGrades() { return Object.assign({}, db.grades); },

    /* everything, for the "download my data" button */
    raw() { return JSON.parse(JSON.stringify(db)); },
    clear() { db = { done: {}, page: {}, marks: {}, exams: {}, prefs: {}, favs: {}, grades: {} }; save(); }
  };
})();
