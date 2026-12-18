/* The unlock belongs to one browser session, not to the device.

   The server keeps a session cookie, and this file decides when that session
   starts: the first page of a new session clears the cookie and lands on the
   lock screen, so closing the site and opening it again asks for the password
   again. A second tab opened while the site is open is part of the same
   session, so the tabs ask each other instead of logging the browser out. */
(function () {
  'use strict';
  var KEY = 'ph_gate';
  var root = document.documentElement;

  function marked() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return true; }
  }
  function mark() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function lock() {
    root.style.visibility = 'hidden';
    fetch('/api/lock', { method: 'POST', cache: 'no-store' })
      .then(function () { location.replace('/'); })
      .catch(function () { root.style.visibility = ''; });
  }
  function answer() {
    try {
      var ch = new BroadcastChannel('ph_gate');
      ch.onmessage = function (ev) { if (ev.data === 'who') { ch.postMessage('open'); } };
    } catch (e) {}
  }

  if (marked()) { answer(); return; }

  root.style.visibility = 'hidden';
  var settled = false;
  try {
    var ch = new BroadcastChannel('ph_gate');
    ch.onmessage = function (ev) {
      if (settled || ev.data !== 'open') return;
      settled = true;
      mark();
      try { ch.close(); } catch (e) {}
      root.style.visibility = '';
      answer();
    };
    ch.postMessage('who');
    setTimeout(function () {
      if (settled) return;
      settled = true;
      try { ch.close(); } catch (e) {}
      lock();
    }, 250);
  } catch (e) {
    lock();
  }
})();
