/**
 * VasEntra subscriber access gate for Magic Book and the quiz section.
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

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch (e) { return null; }
  }
  function save(rec) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) { /* private mode */ }
  }
  function clear() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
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
      return res.ok && data.ok !== false;
    } catch (e) {
      return false;
    }
  }

  function mailtoLink(rec) {
    var subject = 'Access request: Magic Book & ' + (CFG.QUIZ_NAME || 'Quiz') + ' - ' + rec.name;
    var body = 'Hello VasEntra,\n\nPlease give me subscriber access to Magic Book and ' + (CFG.QUIZ_NAME || 'the quiz section') + '.\n\nName: ' + rec.name + '\nEmail: ' + rec.email + '\n\nThank you!';
    return 'mailto:' + (CFG.OWNER_EMAIL || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function whatsappLink(rec) {
    var text = 'Hello VasEntra, please give me subscriber access to Magic Book and ' + (CFG.QUIZ_NAME || 'the quiz section') + '. Name: ' + rec.name + ', Email: ' + rec.email;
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
    '.vx-back{display:inline-block;margin-top:18px;font-size:13px;color:#8f9bb3;text-decoration:none}.vx-back:hover{color:#F4B400}';

  var root = null;
  function mount() {
    if (root) return root;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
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
      '<p>Magic Book and ' + quiz + ' are for VasEntra subscribers. Enter your name and email to request access. Once we approve you, both open on this device.</p>' +
      '<form id="vxForm" novalidate>' +
      '<label for="vxName">Your name</label><input id="vxName" autocomplete="name" required value="' + esc((prefill && prefill.name) || '') + '">' +
      '<label for="vxEmail">Email address</label><input id="vxEmail" type="email" autocomplete="email" required value="' + esc((prefill && prefill.email) || '') + '">' +
      '<div class="vx-err" id="vxErr">' + esc(error || '') + '</div>' +
      '<button class="vx-btn vx-gold" type="submit" id="vxSubmit">Request access</button>' +
      '</form>' +
      '<p class="vx-small">Already approved? Enter the same email and tap the button to unlock.</p>' +
      backLink(opts) +
      '</div>';
    wireClose(r);
    var form = r.querySelector('#vxForm');
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var name = r.querySelector('#vxName').value.trim();
      var email = normEmail(r.querySelector('#vxEmail').value);
      var err = r.querySelector('#vxErr');
      if (!name) { err.textContent = 'Please enter your name.'; return; }
      if (!validEmail(email)) { err.textContent = 'Please enter a valid email address.'; return; }
      var btn = r.querySelector('#vxSubmit');
      btn.disabled = true; btn.textContent = 'Please wait…';
      var rec = { name: name, email: email, feature: opts.feature, requestedAt: new Date().toISOString() };
      var status = await checkStatus(email);
      if (status === 'approved') {
        rec.status = 'approved'; save(rec); unmount(); opts.onGranted(rec); return;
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
        : '<p>Your request for <b>' + esc(rec.email) + '</b> has reached VasEntra. You will be able to open Magic Book and ' + esc(CFG.QUIZ_NAME || 'the quiz') + ' as soon as we approve it.</p>') +
      '<div class="vx-err" id="vxErr">' + esc(note || '') + '</div>' +
      '<button class="vx-btn vx-ghost" id="vxCheck">I have been approved, check again</button>' +
      '<p class="vx-small">Wrong email? <button class="vx-link" id="vxReset">Use a different email</button></p>' +
      backLink(opts) +
      '</div>';
    wireClose(r);
    r.querySelector('#vxCheck').addEventListener('click', async function () {
      this.disabled = true; this.textContent = 'Checking…';
      var status = await checkStatus(rec.email);
      if (status === 'approved') { rec.status = 'approved'; save(rec); unmount(); opts.onGranted(rec); return; }
      showPending(opts, rec, status === 'offline' ? 'Could not reach the server. Check your internet and try again.' : 'Not approved yet. Please check again a little later.');
    });
    r.querySelector('#vxReset').addEventListener('click', function () { clear(); showForm(opts, { name: rec.name }); });
  }

  async function require(opts) {
    var rec = load();
    if (rec && rec.email) {
      var status = await checkStatus(rec.email);
      // Keep a remembered approval when the server cannot be reached.
      if (status === 'approved' || (rec.status === 'approved' && status === 'offline')) {
        rec.status = 'approved'; save(rec); unmount(); opts.onGranted(rec); return;
      }
      if (status === 'denied') { clear(); showForm(opts, { name: rec.name, email: rec.email }, 'This email does not have access. Please contact VasEntra.'); return; }
      if (rec.status === 'approved') { rec.status = 'pending'; save(rec); }
      showPending(opts, rec);
      return;
    }
    showForm(opts);
  }

  function signOut() { clear(); location.reload(); }

  window.VasEntraAccess = { require: require, signOut: signOut, current: load };
})();
