/* The batch gate.

   Every page, every lecture file and every data file needs the password before
   anything is served. This runs as Cloudflare Pages middleware, in front of the
   static files, so a cold link to a PDF is stopped here too and not in the
   browser. The password never reaches the page: it lives in the project's
   environment variables and is only compared inside this function. */

const COOKIE = 'ph_gate';
const MAX_AGE = 60 * 60 * 24 * 45; // 45 days on that device

const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i += 1) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function cookieValue(request, name) {
  const raw = request.headers.get('cookie') || '';
  const parts = raw.split(';');
  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i].trim();
    if (p.startsWith(name + '=')) return p.slice(name.length + 1);
  }
  return '';
}

async function sign(secret, payload) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return b64url(sig);
}

async function unlocked(request, env) {
  const secret = env.GATE_SECRET || '';
  if (!secret) return false;
  const v = cookieValue(request, COOKIE);
  const dot = v.lastIndexOf('.');
  if (dot < 1) return false;
  const exp = Number(v.slice(0, dot));
  if (!exp || exp < Math.floor(Date.now() / 1000)) return false;
  const want = await sign(secret, 'v1.' + exp);
  const got = v.slice(dot + 1);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i += 1) diff |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}

function lockPage(next) {
  const safeNext = String(next || '/').replace(/[<>"']/g, '');
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#080D1B">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<title>PHARMA HUB · الدخول</title>
<style>
  :root{--bg:#080D1B;--cyan:#00E5FF;--purple:#A855F7;--text:#E8EEFF;--dim:#8B97BA;--line:rgba(120,140,190,.22)}
  *{box-sizing:border-box}
  html,body{margin:0;min-height:100%;background:var(--bg);color:var(--text);
    font-family:"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
  body{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:22px;
    background:
      radial-gradient(60% 50% at 20% 0%,rgba(0,229,255,.12),transparent 70%),
      radial-gradient(55% 45% at 85% 100%,rgba(168,85,247,.14),transparent 70%),
      var(--bg)}
  .card{width:100%;max-width:420px;background:rgba(12,18,36,.86);border:1px solid var(--line);
    border-radius:22px;padding:26px 22px 22px;backdrop-filter:blur(14px);
    box-shadow:0 30px 70px -30px rgba(0,0,0,.9),inset 0 0 0 1px rgba(255,255,255,.02)}
  .brand{display:flex;align-items:center;gap:12px;justify-content:center;margin-bottom:6px}
  .mark{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;
    background:linear-gradient(145deg,rgba(0,229,255,.16),rgba(168,85,247,.16));
    border:1px solid rgba(0,229,255,.35)}
  .brand b{display:block;font-size:1.05rem;letter-spacing:.08em}
  .brand span{display:block;font-size:.78rem;color:var(--cyan);letter-spacing:.02em}
  .brand .who{display:inline-block;margin-top:3px;padding:1px 9px;border-radius:999px;
    border:1px solid rgba(56,232,255,.45);
    background:linear-gradient(180deg,rgba(56,232,255,.10),rgba(168,85,247,.14));
    box-shadow:0 0 10px rgba(56,232,255,.22),inset 0 0 8px rgba(56,232,255,.10)}
  h1{font-size:1.28rem;margin:18px 0 6px;text-align:center;line-height:1.5}
  p.sub{margin:0 0 20px;text-align:center;color:var(--dim);font-size:.88rem;line-height:1.7}
  label{display:block;font-size:.8rem;color:var(--dim);margin:0 0 6px}
  input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid var(--line);
    background:rgba(255,255,255,.04);color:var(--text);font:inherit;font-size:1rem;margin-bottom:14px}
  input:focus{outline:none;border-color:rgba(0,229,255,.6);box-shadow:0 0 0 3px rgba(0,229,255,.12)}
  button{width:100%;padding:14px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:1rem;
    color:#04121A;background:linear-gradient(120deg,var(--cyan),var(--purple));cursor:pointer}
  button[disabled]{opacity:.6;cursor:default}
  .err{margin:0 0 14px;padding:10px 12px;border-radius:10px;font-size:.86rem;
    color:#FF9DB0;background:rgba(255,80,120,.1);border:1px solid rgba(255,80,120,.35);display:none}
  .err.on{display:block}
  .foot{margin-top:16px;text-align:center;font-size:.76rem;color:var(--dim);line-height:1.8}
  .shake{animation:sh .32s}
  @keyframes sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
</style>
</head>
<body>
  <form class="card" id="f" autocomplete="on">
    <div class="brand">
      <span class="mark">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#00E5FF" stroke-width="1.7" stroke-linecap="round">
          <rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-35 12 12)"/>
          <path d="M9.1 14.9 14.9 9.1"/><circle cx="17.4" cy="6.4" r="1.5" fill="#00E5FF" stroke="none"/>
        </svg>
      </span>
      <span><b>PHARMA HUB</b><span class="who">Abdallah Farid</span></span>
    </div>
    <h1>الموقع ده لدفعتنا</h1>
    <p class="sub">اكتب اسم المستخدم والباسورد اللي وصلك عشان تفتح الموقع.</p>
    <p class="err" id="e"></p>
    <label for="u">اسم المستخدم</label>
    <input id="u" name="u" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" required>
    <label for="p">الباسورد</label>
    <input id="p" name="p" type="password" required>
    <button id="b" type="submit">افتح الموقع</button>
    <p class="foot">المحتوى ده لدفعة صيدلة، ولو مش معاك الباسورد كلّم صاحب الموقع.</p>
  </form>
<script>
(function () {
  var f = document.getElementById('f'), e = document.getElementById('e'), b = document.getElementById('b');
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    b.disabled = true;
    e.className = 'err';
    fetch('/api/unlock', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ u: document.getElementById('u').value.trim(), p: document.getElementById('p').value })
    }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j && j.ok) { try { sessionStorage.setItem('ph_gate', '1'); } catch (err) {} location.replace(${JSON.stringify(safeNext)}); return; }
        b.disabled = false;
        e.textContent = (j && j.retryAfter)
          ? 'محاولات كتير. استنى ' + j.retryAfter + ' ثانية وجرب تاني.'
          : 'اليوزر أو الباسورد غلط. جرّب تاني.';
        e.className = 'err on';
        f.classList.remove('shake');
        void f.offsetWidth;
        f.classList.add('shake');
        document.getElementById('p').value = '';
        document.getElementById('p').focus();
      })
      .catch(function () {
        b.disabled = false;
        e.textContent = 'مش قادر أوصل للسيرفر. جرّب تاني.';
        e.className = 'err on';
      });
  });
})();
</script>
<script>
  // the worker is public, so the lock screen can start installing it: by the time
  // the password is in, Chrome already has what it needs to offer the install
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function(){}); } catch (e) {}
</script>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store, must-revalidate',
      'x-robots-tag': 'noindex'
    }
  });
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);

  if (url.pathname === '/api/unlock' || url.pathname === '/api/lock') return next();
  /* the stylesheet, the fonts and the icons are the site's skin, not its
     content: letting them through keeps the lock screen looking like the site
     and keeps the function off every asset request */
  if (url.pathname.startsWith('/assets/')) return next();
  /* Chrome has to be able to read these before it will offer to install the
     site as an app, and it reads them without the page: the manifest, the
     service worker and the tiny favicon. None of them carries a lecture, a
     data file or a page. */
  if (url.pathname === '/manifest.webmanifest') return next();
  if (url.pathname === '/sw.js') return next();
  if (url.pathname === '/favicon.ico') return next();

  if (await unlocked(request, env)) return next();

  const accept = request.headers.get('accept') || '';
  if (!accept.includes('text/html')) {
    return new Response(JSON.stringify({ locked: true }), {
      status: 403,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  }
  return lockPage(url.pathname + url.search);
}
