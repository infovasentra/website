/**
 * Magic Book viewer: shows a book from books/<id>/ (page images + book.js).
 * Turning pages, zooming, reading aloud, and remembering the student's place.
 */
(function () {
const $ = id => document.getElementById(id);
const PLAY_SVG = '<svg viewBox="0 0 10 10"><polygon points="2,1 9,5 2,9"/></svg>';
const spread = $('spread'), scroller = $('spreadScroller'), leftPg = $('leftPg'), rightPg = $('rightPg');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let BOOK = null, BOOK_DIR = '', TOTAL = 0, overlays = {};
let SINGLE = false;      // phones and portrait screens show one page at a time
let spreads = [], cur = 0;

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function store(key, value) {
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { return null; }
}

// ── Reading aloud ───────────────────────────────────────────────────────────
let said = null;
function hush() {
  VasEntraVoice.stop();
  document.querySelectorAll('.ob.playing').forEach(b => b.classList.remove('playing'));
}
function speak(text, btn, rate) {
  hush();
  said = { text, btn };
  showSay(true);
  fitSay(text.replace(/_/g, '  '));
  if (btn) btn.classList.add('playing');
  VasEntraVoice.speak(text, { pinyin: btn && btn.dataset.py, rate, onend: () => btn && btn.classList.remove('playing') });
}
function showSay(on) { $('say').hidden = !on; $('hint').hidden = on; }
// Largest size that shows the whole sentence in the strip. A passage too long for it is
// not cut off: the student follows it on the page instead.
function fitSay(text) {
  const p = $('sayText');
  p.textContent = text;
  for (let size = 22; size >= 14; size--) {
    p.style.fontSize = size + 'px';
    if (p.offsetHeight <= $('say').clientHeight - 4) return;
  }
  p.style.fontSize = '15px';
  p.textContent = SINGLE ? 'Follow the text on the page' : 'Listen and follow the text on the page';
}
function closeSay() { hush(); showSay(false); }
$('sayAgain').onclick = () => said && speak(said.text, said.btn);
$('saySlow').onclick = () => said && speak(said.text, said.btn, 0.65);
$('sayClose').onclick = closeSay;

// ── Page-turn sound: a short paper rustle made in the browser ───────────────
let audio = null, soundOn = store('vasentra.flipSound') !== false;
function flipSound() {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const len = 0.5, rate = audio.sampleRate, buf = audio.createBuffer(1, rate * len, rate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / rate;
      // the sheet lifts (swish), then lands (soft tap)
      const swish = Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.38)), 2) * (0.65 + 0.35 * Math.random());
      const tap = t > 0.36 ? Math.exp(-(t - 0.36) * 55) * 0.9 : 0;
      d[i] = (Math.random() * 2 - 1) * (swish * 0.6 + tap);
    }
    const src = audio.createBufferSource(), band = audio.createBiquadFilter(), gain = audio.createGain(), now = audio.currentTime;
    src.buffer = buf;
    src.playbackRate.value = 0.92 + Math.random() * 0.16;
    band.type = 'bandpass'; band.Q.value = 0.7;
    band.frequency.setValueAtTime(1100, now);
    band.frequency.linearRampToValueAtTime(4200, now + 0.24);
    band.frequency.linearRampToValueAtTime(900, now + 0.42);
    gain.gain.value = 0.5;
    src.connect(band).connect(gain).connect(audio.destination);
    src.start();
  } catch (e) { /* no audio on this device */ }
}
function showSound() {
  $('soundBtn').textContent = soundOn ? '🔊' : '🔇';
  $('soundBtn').setAttribute('aria-pressed', soundOn);
  $('soundBtn').title = soundOn ? 'Page flip sound is on' : 'Page flip sound is off';
}
$('soundBtn').onclick = () => { soundOn = !soundOn; store('vasentra.flipSound', soundOn); showSound(); flipSound(); };
showSound();

// ── Spreads: pair PDF pages like a printed book ─────────────────────────────
// The cover (PDF 1) sits beside the VasEntra page (AD). Book page 1 (PDF printedPageOffset+1) and every odd
// book page sit on the right, so PDF pages on the right share that parity.
const AD = -1;
function wantSingle() {
  return window.innerWidth < 700 || window.innerWidth / window.innerHeight < 0.75;
}
function setMode(single) {
  SINGLE = single;
  document.body.classList.toggle('single', SINGLE);
  spreads = [];
  if (SINGLE) {
    for (let p = 1; p <= TOTAL; p++) spreads.push([p, 0]);
    spreads.splice(1, 0, [AD, 0]);
    return;
  }
  spreads.push([AD, 1]);
  const rightParity = ((BOOK.printedPageOffset || 0) + 1) % 2;
  let p = 2;
  if (p % 2 === rightParity) { spreads.push([0, 2]); p = 3; }
  for (; p <= TOTAL; p += 2) spreads.push([p, p + 1 <= TOTAL ? p + 1 : 0]);
}
function spreadOf(pdfPage) {
  const i = spreads.findIndex(([l, r]) => l === pdfPage || r === pdfPage);
  return i < 0 ? 0 : i;
}
// A front cover or a last page with no partner is shown as a closed book.
function soloSide(i) {
  const [l, r] = spreads[i];
  if (l === 1) return 'front';
  if (i === spreads.length - 1 && !(l && r)) return l ? 'back' : 'front';
  return '';
}

// ── Drawing pages ───────────────────────────────────────────────────────────
function imgSrc(p) { return `${BOOK_DIR}pages/page-${String(p).padStart(3, '0')}.webp`; }
function imgTag(p) {
  // the ratio holds the space until the image arrives, then the image's own ratio applies
  if (p === AD) return window.VASENTRA_BOOK_PAGE;
  return `<img src="${imgSrc(p)}" alt="Page ${p}" draggable="false" style="aspect-ratio:auto ${BOOK.pageWidth}/${BOOK.pageHeight}">`;
}
function drawPage(el, p) {
  el.className = !p ? 'pg empty' : p === AD ? 'pg ad-pg' : 'pg';
  if (!p) { el.innerHTML = ''; return; }
  const buttons = (overlays[p] || []).map(b => {
    const name = `data-tx="${esc(b.tx)}"${b.py ? ` data-py="${esc(b.py)}"` : ''} title="▶ ${esc(b.py || b.tx)}"`;
    // w and h: the whole cell of a pinyin table is the button
    return b.w
      ? `<button class="ob cell" style="top:${b.t}%;left:${b.l}%;width:${b.w}%;height:${b.h}%" ${name}></button>`
      : `<button class="ob${b.s ? ' small' : ''}" style="top:${b.t}%;left:${b.l}%" ${name}>${PLAY_SVG}</button>`;
  }).join('');
  el.innerHTML = imgTag(p) + (buttons && `<div class="pg-overlay">${buttons}</div>`);
  if (p !== AD) el.firstChild.onload = layout;
}
const warmed = new Map();
function preload(i) {
  (spreads[i] || []).forEach(p => {
    if (p < 1 || warmed.has(p)) return;
    const im = new Image();
    im.src = imgSrc(p);
    warmed.set(p, im);
    if (warmed.size > 10) warmed.delete(warmed.keys().next().value);
  });
}

// ── Size and zoom ───────────────────────────────────────────────────────────
// Pages are laid out at their real zoomed size (not CSS-scaled), so text stays sharp.
const ZOOM_MAX = 5, ZOOM_CLICK = 2.2;
let zoom = 1;
function layout() {
  if (!BOOK) return;
  const solo = soloSide(cur), columns = SINGLE || solo ? 1 : 2;
  let ratio = 0;
  spread.querySelectorAll('.pg img').forEach(im => {
    if (im.naturalWidth) ratio = Math.max(ratio, im.naturalHeight / im.naturalWidth);
  });
  ratio = (ratio || BOOK.pageHeight / BOOK.pageWidth) / columns;
  const padX = SINGLE ? 16 : 30, padY = SINGLE ? 24 : 32;
  const base = Math.max(200, Math.min(scroller.clientWidth - padX, (scroller.clientHeight - padY) / ratio));
  spread.style.width = Math.round(base * zoom) + 'px';
  $('zLabel').textContent = Math.round(zoom * 100) + '%';
  $('zOutBtn').disabled = zoom <= 1;
  $('zInBtn').disabled = zoom >= ZOOM_MAX;
  scroller.classList.toggle('zoomed', zoom > 1.02);
}
// Zoom while keeping the point under the finger or pointer in place.
function zoomTo(z, x, y) {
  if (!BOOK) return;
  finishFlip();
  const box = scroller.getBoundingClientRect();
  if (x === undefined) { x = box.left + box.width / 2; y = box.top + box.height / 2; }
  const a = spread.getBoundingClientRect();
  const fx = (x - a.left) / a.width, fy = (y - a.top) / a.height;
  zoom = Math.max(1, Math.min(ZOOM_MAX, z));
  if (zoom < 1.02) zoom = 1;
  layout();
  const b = spread.getBoundingClientRect();
  scroller.scrollLeft += b.left + fx * b.width - x;
  scroller.scrollTop += b.top + fy * b.height - y;
}
$('zInBtn').onclick = () => zoomTo(zoom + 0.25);
$('zOutBtn').onclick = () => zoomTo(zoom - 0.25);
$('zLabel').onclick = () => zoomTo(1);

// Touchpad pinch reaches the page as a wheel event with ctrlKey; so does Ctrl + mouse wheel.
$('viewer').addEventListener('wheel', e => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  const step = e.deltaMode ? e.deltaY * 16 : e.deltaY;
  zoomTo(zoom * Math.exp(-Math.max(-25, Math.min(25, step)) * 0.012), e.clientX, e.clientY);
}, { passive: false });
// Safari on a Mac sends its own gesture events for the touchpad.
let gestureZoom = 1;
const touchDevice = 'ontouchstart' in window;
document.addEventListener('gesturestart', e => { e.preventDefault(); gestureZoom = zoom; }, { passive: false });
document.addEventListener('gesturechange', e => {
  e.preventDefault();
  if (!touchDevice) zoomTo(gestureZoom * e.scale, e.clientX, e.clientY);
}, { passive: false });

// ── Turning pages ───────────────────────────────────────────────────────────
const FLIP_MS = 620;
let flip = null;
function finishFlip() { if (flip) flip(); }

function box(cls, p, rect) {
  const el = document.createElement('div');
  el.className = cls;
  if (rect) Object.assign(el.style, { left: rect.left + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  if (p) el.innerHTML = imgTag(p);
  return el;
}

function show(next, dir) {
  finishFlip();
  const before = spreads[cur], wasSolo = soloSide(cur);
  cur = next;
  closeSay();
  const [l, r] = spreads[cur], solo = soloSide(cur);
  drawPage(leftPg, l);
  drawPage(rightPg, SINGLE ? 0 : r);
  spread.classList.toggle('solo', !!solo);
  spread.classList.toggle('back', solo === 'back');
  layout();
  scroller.scrollTop = 0;
  scroller.scrollLeft = dir < 0 && !SINGLE ? scroller.scrollWidth : 0;
  preload(cur + 1);
  preload(cur - 1);
  showPlace();
  if (!dir) return;
  flipSound();
  if (!calm) animateFlip(before, wasSolo, [l, r], solo, dir);
}

function animateFlip([oldL, oldR], wasSolo, [l, r], solo, dir) {
  const fwd = dir > 0, extra = [], ease = 'cubic-bezier(.45,.05,.35,1)';
  const W = spread.clientWidth, H = spread.clientHeight, half = W / 2;
  let anims = [];
  spread.style.setProperty('--flip', FLIP_MS + 'ms');
  scroller.classList.add('flipping');

  if (SINGLE) {
    // one sheet hinged on the left: it lifts away going forward, comes down going back
    const full = { left: 0, width: W, height: H };
    const leaf = box('leaf', 0, full);
    leaf.append(box('side', fwd ? oldL : l));
    leaf.style.transformOrigin = 'left center';
    if (!fwd) { const under = box('under', oldL, full); extra.push(under); }
    extra.push(leaf);
    const turned = 'rotateY(-105deg)';
    anims.push([leaf, [{ transform: fwd ? 'none' : turned }, { transform: fwd ? turned : 'none' }]]);
  } else if (solo) {
    // closing the book: the cover swings shut
    spread.style.transformOrigin = solo === 'front' ? 'left center' : 'right center';
    const a = solo === 'front' ? 1 : -1;
    anims.push([spread, [
      { transform: `perspective(2400px) translateX(${a * 50}%) rotateY(${-a * 75}deg)`, opacity: 0.4 },
      { transform: 'perspective(2400px) translateX(0) rotateY(0)', opacity: 1 }]]);
  } else {
    // a leaf with the old page on one side and the new page on the other
    const leaf = box('leaf', 0, { left: fwd ? half : 0, width: half, height: H });
    const near = fwd ? (wasSolo ? oldL || oldR : oldR) : oldL, far = fwd ? l : r;
    leaf.append(box(near ? 'side' : 'side blank', near), box(far ? 'side b' : 'side b blank', far));
    leaf.style.transformOrigin = fwd ? 'left center' : 'right center';
    // the half that the leaf lands on keeps its old page until then
    const stay = fwd ? oldL : oldR, landing = fwd ? leftPg : rightPg;
    if (wasSolo) {
      landing.style.visibility = 'hidden';
      spread.style.boxShadow = 'none';
      anims.push([spread, [{ transform: `translateX(${fwd ? -25 : 25}%)` }, { transform: 'none' }]]);
    } else {
      const under = box('under', stay, { left: fwd ? 0 : half, width: half, height: H });
      extra.push(under);
    }
    extra.push(leaf);
    anims.push([leaf, [{ transform: 'rotateY(0)' }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }]]);
  }

  extra.forEach(el => spread.append(el));
  anims = anims.map(([el, frames]) => el.animate(frames, { duration: FLIP_MS, easing: ease, fill: 'both' }));
  const done = () => {
    if (flip !== done) return;
    flip = null;
    anims.forEach(a => a.cancel());
    extra.forEach(el => el.remove());
    leftPg.style.visibility = rightPg.style.visibility = '';
    spread.style.boxShadow = '';
    scroller.classList.remove('flipping');
  };
  flip = done;
  setTimeout(done, FLIP_MS);
}

function go(dir) {
  if (!BOOK || !spreads[cur + dir]) return;
  const from = sectionAt(cur);
  show(cur + dir, dir);
  if (dir > 0) rewardLesson(from, sectionAt(cur));
}
function goToPage(pdfPage) {
  const i = spreadOf(pdfPage);
  if (i !== cur) show(i, i > cur ? 1 : -1);
}
['prevBtn', 'navL', 'mPrev'].forEach(id => { $(id).onclick = () => go(-1); });
['nextBtn', 'navR', 'mNext'].forEach(id => { $(id).onclick = () => go(1); });
$('jumpSel').onchange = e => { if (e.target.value) goToPage(+e.target.value); e.target.value = ''; e.target.blur(); };

// ── Where the student is ────────────────────────────────────────────────────
let sections = [], lessonCount = 0, saved = {};   // sections: the jump menu in page order
const isLesson = s => !!s && /^Lesson/.test(s.label);
function sectionAt(i) {
  const last = Math.max(...spreads[i]);
  return sections.filter(s => s.pdfPage <= last).pop();
}
function showPlace() {
  const [l, r] = spreads[cur], off = BOOK.printedPageOffset || 0, pages = [l, r].filter(Boolean);
  const inBook = pages.filter(p => p > off).map(p => p - off);
  const text = pages.includes(1) ? 'Cover' : pages[0] === AD ? 'About us'
    : inBook.length ? (inBook.length > 1 ? `Pages ${inBook.join(' – ')}` : `Page ${inBook[0]}`) : 'Introduction';
  $('pgInfo').textContent = $('mInfo').textContent = text;
  ['prevBtn', 'navL', 'mPrev'].forEach(id => { $(id).disabled = cur === 0; });
  ['nextBtn', 'navR', 'mNext'].forEach(id => { $(id).disabled = cur === spreads.length - 1; });
  $('progressBar').style.width = (100 * cur / (spreads.length - 1)) + '%';
  const here = sectionAt(cur), stars = (saved.stars || []).length;
  $('lessonChip').hidden = !isLesson(here);
  if (isLesson(here)) $('lessonChip').textContent = `⭐ ${stars}/${lessonCount}  ${here.label}`;
  if (Math.max(...pages) > 1) { saved.page = Math.max(...pages); store('vasentra.book.' + BOOK.id, saved); }
}

let toastTimer = 0;
function toast(text, action, onAction) {
  const el = $('toast');
  clearTimeout(toastTimer);
  el.hidden = true;
  void el.offsetWidth;             // restart the entrance
  el.textContent = text;
  el.classList.toggle('plain', !action);
  if (action) {
    const b = document.createElement('button');
    b.textContent = action;
    b.onclick = () => { el.hidden = true; onAction(); };
    el.append(b);
  }
  el.hidden = false;
  toastTimer = setTimeout(() => { el.hidden = true; }, action ? 9000 : 3200);
}
// Turning from the end of a lesson into the next section earns that lesson's star, once.
function rewardLesson(from, to) {
  if (!isLesson(from) || to === from) return;
  saved.stars = saved.stars || [];
  if (saved.stars.includes(from.pdfPage)) return;
  saved.stars.push(from.pdfPage);
  store('vasentra.book.' + BOOK.id, saved);
  showPlace();
  toast(`⭐ ${from.label.split(' · ')[0]} finished. 加油!`);
  if (calm) return;
  const colors = ['#F4B400', '#ff6b5e', '#5cc2a6', '#7aa2ff', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    const b = document.createElement('i');
    b.className = 'bit';
    b.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * 0.5}s`;
    b.onanimationend = () => b.remove();
    $('viewer').append(b);
  }
}

// ── Mouse, touch and keys on the book ───────────────────────────────────────
// One click turns the page, a double click zooms in on that spot (and back out).
let clickTimer = 0, dragged = false;
// The tap areas of close buttons overlap on touch screens: take the button nearest to the finger.
function nearestPlay(play, x, y) {
  if (!x && !y) return play;       // pressed with the keyboard
  let best = play, least = Infinity;
  play.parentNode.querySelectorAll('.ob').forEach(b => {
    const r = b.getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2);
    if (d < least) { least = d; best = b; }
  });
  return best;
}
spread.addEventListener('click', e => {
  let play = e.target.closest('.ob');
  if (play) {
    play = nearestPlay(play, e.clientX, e.clientY);
    speak(play.dataset.tx, play);
    return;
  }
  if (dragged || !e.target.closest('.pg') || e.target.closest('a')) return;
  const x = e.clientX, y = e.clientY;
  if (clickTimer) {
    clearTimeout(clickTimer);
    clickTimer = 0;
    zoomTo(zoom > 1.02 ? 1 : ZOOM_CLICK, x, y);
    return;
  }
  const r = spread.getBoundingClientRect(), at = (x - r.left) / r.width, solo = soloSide(cur);
  clickTimer = setTimeout(() => {
    clickTimer = 0;
    if (zoom > 1.02) return;       // while zoomed in, a click must not lose the student's place
    if (SINGLE) { if (at < 0.25) go(-1); else if (at > 0.75) go(1); }
    else if (solo) go(-1);
    else go(at < 0.5 ? -1 : 1);
  }, 260);
});

// Drag to move around a zoomed page with the mouse (touch scrolls by itself).
let drag = null;
scroller.addEventListener('pointerdown', e => {
  dragged = false;
  if (e.pointerType !== 'mouse' || e.button || zoom <= 1.02 || !e.target.closest('.pg') || e.target.closest('.ob, a')) return;
  drag = { x: e.clientX, y: e.clientY, left: scroller.scrollLeft, top: scroller.scrollTop };
});
window.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 5) { dragged = true; scroller.classList.add('dragging'); }
  scroller.scrollLeft = drag.left - dx;
  scroller.scrollTop = drag.top - dy;
});
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { drag = null; scroller.classList.remove('dragging'); }));

let pinch = null, swipe = null;
const span = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
scroller.addEventListener('touchstart', e => {
  if (e.touches.length === 2) { pinch = { d: span(e.touches), z: zoom }; swipe = null; }
  else if (e.touches.length === 1) swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
scroller.addEventListener('touchmove', e => {
  if (!pinch || e.touches.length !== 2) return;
  e.preventDefault();
  const t = e.touches;
  zoomTo(pinch.z * span(t) / pinch.d, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
}, { passive: false });
scroller.addEventListener('touchend', e => {
  if (pinch) { if (!e.touches.length) pinch = null; return; }
  if (!swipe || zoom > 1.02) return;
  const dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
}, { passive: true });
scroller.addEventListener('touchcancel', () => { pinch = swipe = null; }, { passive: true });

document.addEventListener('keydown', e => {
  if (!BOOK || e.altKey || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(zoom + 0.25); return; }
  if (e.key === '-') { e.preventDefault(); zoomTo(zoom - 0.25); return; }
  if (e.key === '0') { zoomTo(1); return; }
  if (e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape') closeSay();
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const d = e.key === 'ArrowDown' ? 1 : -1;
    if (zoom > 1.02) scroller.scrollBy({ top: d * 120, behavior: 'smooth' }); else go(d);
  }
});

const root = document.documentElement;
if (!root.requestFullscreen) $('fullBtn').hidden = true;   // iPhone has no full screen for pages
$('fullBtn').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen(); };

window.addEventListener('resize', () => {
  if (!BOOK) return;
  finishFlip();
  if (wantSingle() !== SINGLE) {
    const page = Math.max(...spreads[cur]) || AD;
    setMode(!SINGLE);
    show(spreadOf(page));
  } else layout();
}, { passive: true });

// ── Start: access check, then load the chosen book ──────────────────────────
function bookMessage(html) { scroller.innerHTML = `<div class="book-msg">${html}</div>`; }

function startBook() {
  const id = new URLSearchParams(location.search).get('book') || 'hsk30-l1';
  const entry = (window.MAGIC_BOOK_LIBRARY || []).flatMap(g => g.books).find(b => b.id === id);
  if (!entry || entry.status !== 'live') {
    bookMessage(`${entry ? esc(entry.title) + ' is coming soon.' : 'Book not found.'}<br><a href="index.html">Back to the Magic Book library</a>`);
    return;
  }
  BOOK_DIR = `books/${id}/`;
  const s = document.createElement('script');
  s.src = `${BOOK_DIR}book.js`;
  s.onload = () => {
    BOOK = window.MAGIC_BOOK;
    overlays = BOOK.overlays || {};
    TOTAL = BOOK.totalPages;
    sections = [...(BOOK.jump || [])].sort((a, b) => a.pdfPage - b.pdfPage);
    lessonCount = sections.filter(isLesson).length;
    saved = store('vasentra.book.' + BOOK.id) || {};
    document.title = `${BOOK.title} · Magic Book · VasEntra Languages`;
    $('bookTitle').textContent = '· ' + BOOK.title;
    (BOOK.jump || []).forEach(j => $('jumpSel').add(new Option(j.label, j.pdfPage)));
    setMode(wantSingle());
    const resume = saved.page;
    show(0);
    if (resume > 1 && resume <= TOTAL) toast('Welcome back!', 'Continue where you stopped', () => goToPage(resume));
  };
  s.onerror = () => bookMessage('Could not load this book. Please refresh the page.');
  document.head.appendChild(s);
}

VasEntraAccess.require({ feature: 'Magic Book', onGranted: startBook });
})();
