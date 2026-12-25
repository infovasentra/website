/**
 * VasEntra subscriber access gate for Magic Book, Grammar Scroll and the quiz section.
 *
 * Flow: the student enters name + email -> the request reaches the owner ->
 * the owner approves -> the student's device remembers the approval.
 *
 * Usage on a gated page (after /site-config.js):
 *   VasEntraAccess.require({ feature: 'Magic Book', onGranted: startPage });
 *
 * NOTE: this check runs in the browser, so a determined visitor can bypass it.
 * To truly protect the book pages, the page images must also be served from
 * behind a server-side check. See docs/ACCESS-BACKEND.md.
 */
(function () {
  var CFG = window.VASENTRA_CONFIG || {};
  var STORE_KEY = 'vasentra.access.v1';
  var COOKIE = 'vx_access';
  var DAY = 24 * 60 * 60 * 1000;
  var REMEMBER_MS = 365 * DAY;      // an approval is remembered on this device for 1 year
  var RECHECK_MS = 6 * 60 * 60 * 1000; // ask the server again at most every 6 hours

  // The record lives in localStorage, with a 1-year cookie as a backup copy, so a
  // returning student is let in straight away on the same browser.
  function readCookie() {
    var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)'));
    if (!m) return null;
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  }
  function writeCookie(rec) {
    try {
      var small = { name: rec.name, email: rec.email, status: rec.status, approvedAt: rec.approvedAt, checkedAt: rec.checkedAt };
      document.cookie = COOKIE + '=' + encodeURIComponent(JSON.stringify(small)) +
        '; Max-Age=' + Math.floor(REMEMBER_MS / 1000) + '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    } catch (e) { /* ignore */ }
  }
  function load() {
    var rec = null;
    try { rec = JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch (e) { rec = null; }
    if (!rec || !rec.email) {
      rec = readCookie();
      if (rec && rec.email) { try { localStorage.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) { /* ignore */ } }
    }
    if (rec && rec.status === 'approved' && rec.approvedAt && Date.now() - Date.parse(rec.approvedAt) > REMEMBER_MS) {
      rec.status = 'expired'; // after a year the student confirms their email once more
    }
    return rec && rec.email ? rec : null;
  }
  // confirmed = the server just said this email is approved.
  function save(rec, confirmed) {
    if (rec.status === 'approved' && !rec.approvedAt) rec.approvedAt = new Date().toISOString();
    if (confirmed) rec.checkedAt = new Date().toISOString();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) { /* private mode */ }
    writeCookie(rec);
  }
  function clear() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    document.cookie = COOKIE + '=; Max-Age=0; Path=/; SameSite=Lax';
  }
  function grant(opts, rec, confirmed) {
    rec.status = 'approved';
    save(rec, confirmed);
    unmount();
    opts.onGranted(rec);
    accountChip(rec);
  }
  function normEmail(e) { return String(e || '').trim().toLowerCase(); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

  async function sha256(text) {
    if (!(window.crypto && crypto.subtle)) return '';
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  // ---- Backend calls ---------------------------------------------------------
  // Returns 'approved', 'pending', 'denied' or 'unknown'.
  async function checkStatus(email) {
    email = normEmail(email);
    var hash = await sha256(email);
    if (hash && (CFG.APPROVED_EMAIL_HASHES || []).indexOf(hash) !== -1) return 'approved';
    if (!CFG.ACCESS_ENDPOINT) return 'unknown';
    try {
      var res = await fetch(CFG.ACCESS_ENDPOINT + '?action=status&email=' + encodeURIComponent(email));
      var data = await res.json();
      return data && data.status ? data.status : 'unknown';
    } catch (e) {
      return 'offline';
    }
  }

  // Sends the request to the backend. Returns true if the backend accepted it.
  async function sendRequest(rec) {
    if (!CFG.ACCESS_ENDPOINT) return false;
    try {
      // text/plain keeps this a "simple" request so Apps Script accepts it without CORS preflight.
      var res = await fetch(CFG.ACCESS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'request', name: rec.name, email: rec.email, feature: rec.feature, page: location.href }),
      });
      var data = await res.json().catch(function () { return {}; });
      return res.ok && data.ok === true;
    } catch (e) {
      return false;
    }
  }

  function mailtoLink(rec) {
    var subject = 'Access request: Magic Book, Grammar Scroll & ' + (CFG.QUIZ_NAME || 'Quiz') + ' - ' + rec.name;
    var body = 'Hello VasEntra,\n\nPlease give me subscriber access to Magic Book, Grammar Scroll and ' + (CFG.QUIZ_NAME || 'the quiz section') + '.\n\nName: ' + rec.name + '\nEmail: ' + rec.email + '\n\nThank you!';
    return 'mailto:' + (CFG.OWNER_EMAIL || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function whatsappLink(rec) {
    var text = 'Hello VasEntra, please give me subscriber access to Magic Book, Grammar Scroll and ' + (CFG.QUIZ_NAME || 'the quiz section') + '. Name: ' + rec.name + ', Email: ' + rec.email;
    return 'https://wa.me/' + (CFG.OWNER_WHATSAPP || '') + '?text=' + encodeURIComponent(text);
  }

  // ---- UI ---------------------------------------------------------------------
  var CSS = '' +
    '.vx-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;' +
    'background:radial-gradient(800px 500px at 80% 10%,rgba(244,180,0,.12),transparent 60%),#0d1b33;font-family:Poppins,system-ui,sans-serif;color:#e8ecf4;overflow:auto}' +
    '.vx-card{width:100%;max-width:440px;background:#13233f;border:1px solid rgba(244,180,0,.35);border-radius:18px;padding:30px 28px;box-shadow:0 30px 70px rgba(0,0,0,.5)}' +
    '.vx-badge{display:inline-flex;gap:6px;align-items:center;font-size:12px;font-weight:600;color:#F4B400;background:rgba(244,180,0,.12);border-radius:999px;padding:5px 12px;margin-bottom:14px}' +
    '.vx-card h2{margin:0 0 8px;font-size:22px;color:#fff;line-height:1.25}' +
    '.vx-card p{margin:0 0 18px;font-size:14px;line-height:1.6;color:#b8c3d9}' +
    '.vx-card label{display:block;font-size:12.5px;font-weight:600;color:#cfd6e4;margin:0 0 6px}' +
    '.vx-card input{width:100%;box-sizing:border-box;padding:12px 14px;margin:0 0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#0d1b33;color:#fff;font:inherit;font-size:15px}' +
    '.vx-card input:focus{outline:2px solid #F4B400;border-color:transparent}' +
    '.vx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;padding:13px 16px;border-radius:10px;border:0;font:inherit;font-weight:600;font-size:15px;cursor:pointer;text-decoration:none;margin-top:4px}' +
    '.vx-gold{background:#F4B400;color:#1B1F3B}.vx-gold:hover{background:#FFC933}' +
    '.vx-ghost{background:transparent;color:#F4B400;border:1px solid rgba(244,180,0,.45)}.vx-ghost:hover{background:rgba(244,180,0,.1)}' +
    '.vx-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 10px}' +
    '.vx-err{color:#ff9b8a;font-size:13px;min-height:18px;margin:-6px 0 8px}' +
    '.vx-small{font-size:12.5px!important;color:#8f9bb3!important;margin:14px 0 0!important}' +
    '.vx-link{background:none;border:0;color:#F4B400;font:inherit;font-size:12.5px;cursor:pointer;padding:0;text-decoration:underline}' +
    '.vx-account{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#b8c3d9;max-width:100%}' +
    '.vx-account-mail{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px}' +
    '.vx-account-out{font:inherit;font-size:12px;font-weight:600;color:#F4B400;background:transparent;border:1px solid rgba(244,180,0,.45);border-radius:999px;padding:4px 10px;cursor:pointer}' +
    '.vx-back{display:inline-block;margin-top:18px;font-size:13px;color:#8f9bb3;text-decoration:none}.vx-back:hover{color:#F4B400}';

  var root = null;
  var styled = false;
  function ensureStyle() {
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function mount() {
    if (root) return root;
    ensureStyle();
    root = document.createElement('div');
    root.className = 'vx-gate';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    document.body.appendChild(root);
    return root;
  }
  function unmount() { if (root) { root.remove(); root = null; } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function backLink(opts) {
    return opts.dismissible
      ? '<a class="vx-back" href="#" data-vx-close>Not now</a>'
      : '<a class="vx-back" href="/">← Back to VasEntra Languages</a>';
  }
  function wireClose(r) {
    var c = r.querySelector('[data-vx-close]');
    if (c) c.addEventListener('click', function (e) { e.preventDefault(); unmount(); });
  }

  function showForm(opts, prefill, error) {
    var r = mount();
    var quiz = esc(CFG.QUIZ_NAME || 'Quiz');
    r.innerHTML =
      '<div class="vx-card">' +
      '<span class="vx-badge">🔒 Subscribers only</span>' +
      '<h2>Unlock ' + esc(opts.feature) + '</h2>' +
      '<p>Magic Book, Grammar Scroll and ' + quiz + ' are for VasEntra subscribers. Enter your name and email to request access. Once we approve you, all of them open on this device.</p>' +
      '<form id="vxForm" novalidate>' +
      '<label for="vxName">Your name <span style="font-weight:400;color:#8f9bb3">(not needed if you are already approved)</span></label><input id="vxName" autocomplete="name" value="' + esc((prefill && prefill.name) || '') + '">' +
      '<label for="vxEmail">Email address</label><input id="vxEmail" type="email" autocomplete="email" required value="' + esc((prefill && prefill.email) || '') + '">' +
      '<div class="vx-err" id="vxErr">' + esc(error || '') + '</div>' +
      '<button class="vx-btn vx-gold" type="submit" id="vxSubmit">Request access</button>' +
      '</form>' +
      '<p class="vx-small">Already approved? Just enter your email and tap the button. We remember you on this device for 1 year.</p>' +
      backLink(opts) +
      '</div>';
    wireClose(r);
    var form = r.querySelector('#vxForm');
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var name = r.querySelector('#vxName').value.trim();
      var email = normEmail(r.querySelector('#vxEmail').value);
      var err = r.querySelector('#vxErr');
      if (!validEmail(email)) { err.textContent = 'Please enter a valid email address.'; return; }
      var btn = r.querySelector('#vxSubmit');
      btn.disabled = true; btn.textContent = 'Please wait…';
      var rec = { name: name, email: email, feature: opts.feature, requestedAt: new Date().toISOString() };
      var status = await checkStatus(email);
      if (status === 'approved') { grant(opts, rec, true); return; }
      if (status === 'offline') {
        btn.disabled = false; btn.textContent = 'Request access';
        err.textContent = 'Could not reach the server. Check your internet and try again.'; return;
      }
      if (!name) {
        btn.disabled = false; btn.textContent = 'Request access';
        err.textContent = 'This email is not approved yet. Please add your name to request access.'; return;
      }
      rec.sent = (status === 'pending') ? true : await sendRequest(rec);
      rec.status = 'pending';
      save(rec);
      showPending(opts, rec);
    });
  }

  function showPending(opts, rec, note) {
    var r = mount();
    var manual = !rec.sent;
    r.innerHTML =
      '<div class="vx-card">' +
      '<span class="vx-badge">⏳ Waiting for approval</span>' +
      '<h2>Thanks, ' + esc(rec.name) + '!</h2>' +
      (manual
        ? '<p>One last step: send your request to VasEntra so we can approve <b>' + esc(rec.email) + '</b>. Pick one:</p>' +
          '<div class="vx-row"><a class="vx-btn vx-gold" href="' + esc(mailtoLink(rec)) + '">Send by email</a>' +
          '<a class="vx-btn vx-ghost" href="' + esc(whatsappLink(rec)) + '" target="_blank" rel="noopener">WhatsApp</a></div>'
        : '<p>Your request for <b>' + esc(rec.email) + '</b> has reached VasEntra. You will be able to open Magic Book, Grammar Scroll and ' + esc(CFG.QUIZ_NAME || 'the quiz') + ' as soon as we approve it.</p>') +
      '<div class="vx-err" id="vxErr">' + esc(note || '') + '</div>' +
      '<button class="vx-btn vx-ghost" id="vxCheck">I have been approved, check again</button>' +
      '<p class="vx-small">Wrong email? <button class="vx-link" id="vxReset">Use a different email</button></p>' +
      backLink(opts) +
      '</div>';
    wireClose(r);
    r.querySelector('#vxCheck').addEventListener('click', async function () {
      this.disabled = true; this.textContent = 'Checking…';
      var status = await checkStatus(rec.email);
      if (status === 'approved') { grant(opts, rec, true); return; }
      showPending(opts, rec, status === 'offline' ? 'Could not reach the server. Check your internet and try again.' : 'Not approved yet. Please check again a little later.');
    });
    r.querySelector('#vxReset').addEventListener('click', function () { clear(); showForm(opts, { name: rec.name }); });
  }

  // Revoked = the server answered and the email is no longer approved
  // (owner typed denied, set it back to pending, or deleted the row).
  function revoked(status) { return status === 'denied' || status === 'pending' || status === 'unknown'; }

  function lockAgain(opts, rec) {
    clear();
    var chip = document.getElementById('vxAccount');
    if (chip) chip.remove();
    showForm(opts, { name: rec.name, email: rec.email }, 'This email does not have access any more. Please contact VasEntra.');
  }

  // Asks the server again (at most every 6 hours) without making the student wait.
  // Returns the fresh status, or null when no check was needed.
  async function recheck(rec, force) {
    if (!force && rec.checkedAt && Date.now() - Date.parse(rec.checkedAt) < RECHECK_MS) return null;
    var status = await checkStatus(rec.email);
    if (status === 'approved') save(rec, true);
    else if (revoked(status)) clear();
    return status;
  }

  async function require(opts) {
    var rec = load();
    if (rec && rec.status === 'approved') {
      // Remembered approval: open straight away, then confirm with the server in the background.
      grant(opts, rec);
      var status = await recheck(rec);
      if (status && revoked(status)) {
        if (opts.onRevoked) opts.onRevoked(rec);
        else lockAgain(opts, rec);
      }
      return;
    }
    if (rec && rec.status === 'expired') {
      // A year has passed: the student confirms their email once to unlock again.
      clear();
      showForm(opts, { name: rec.name, email: rec.email }, 'Welcome back! Please confirm your email to continue.');
      return;
    }
    if (rec && rec.email) {
      var st = await checkStatus(rec.email);
      if (st === 'approved') { grant(opts, rec, true); return; }
      if (st === 'denied') { lockAgain(opts, rec); return; }
      if (st === 'unknown') { clear(); showForm(opts, { name: rec.name, email: rec.email }); return; }
      showPending(opts, rec);
      return;
    }
    showForm(opts);
  }

  // Small "signed in as ... · Sign out" chip. Pages can place it with an element
  // marked data-vx-account; otherwise nothing is shown.
  function accountChip(rec) {
    var slot = document.querySelector('[data-vx-account]');
    if (!slot || document.getElementById('vxAccount')) return;
    ensureStyle();
    var el = document.createElement('span');
    el.id = 'vxAccount';
    el.className = 'vx-account';
    el.innerHTML = '<span class="vx-account-mail" title="' + esc(rec.email) + '">✓ ' + esc(rec.email) + '</span>' +
      '<button type="button" class="vx-account-out">Sign out</button>';
    el.querySelector('button').addEventListener('click', signOut);
    slot.appendChild(el);
  }

  function signOut() {
    if (!window.confirm('Sign out of Magic Book, Grammar Scroll and ' + (CFG.QUIZ_NAME || 'the quiz') + ' on this device?')) return;
    clear();
    location.reload();
  }

  // No downloads: these pages are for reading on the site only. Turn off the easy
  // ways to save the page images (right-click "Save image", dragging an image out,
  // long-press on phones, Ctrl/Cmd+S) and print a blank page instead of the content.
  // This stops casual saving, not screenshots.
  (function noSaving() {
    function onImage(e) { return e.target && e.target.closest && e.target.closest('img, canvas, picture'); }
    document.addEventListener('contextmenu', function (e) { if (onImage(e)) e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { if (onImage(e)) e.preventDefault(); });
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) e.preventDefault();
    });
    var css = document.createElement('style');
    css.textContent = 'img,canvas{-webkit-touch-callout:none;-webkit-user-drag:none;user-select:none}' +
      '@media print{body{display:none!important}}';
    (document.head || document.documentElement).appendChild(css);
  })();

  window.VasEntraAccess = { require: require, signOut: signOut, current: load, recheck: recheck };
})();
