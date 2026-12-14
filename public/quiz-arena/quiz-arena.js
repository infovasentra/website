/**
 * Quiz Arena: practice games built on the words of every Magic Book.
 * Data: /quiz-arena/data/index.json (counts) and data/<level>.json (loaded when a level is picked),
 * built by scripts/build-quiz-data.py. Word rows are [chinese, pinyin, pos, english, lesson, flags].
 * Sentence rows are [tiles[], pinyin, lesson, end punctuation].
 * Progress stays on this device: flashcard known/again marks, best Match times, chosen lesson range.
 */
window.QuizArena = (function () {
  'use strict';

  var LEVELS = {
    classic: [
      { id: 'classic-1', label: 'HSK 1' }, { id: 'classic-2', label: 'HSK 2' }, { id: 'classic-3', label: 'HSK 3' },
      { id: 'classic-4a', label: 'HSK 4A' }, { id: 'classic-4b', label: 'HSK 4B' }
    ],
    hsk30: [
      { id: 'hsk30-l1', label: 'Level 1' }, { id: 'hsk30-l2', label: 'Level 2' }, { id: 'hsk30-l3', label: 'Level 3' },
      { id: 'hsk30-l4a', label: 'Level 4A' }, { id: 'hsk30-l4b', label: 'Level 4B' }
    ]
  };
  var GROUP_NAME = { classic: 'HSK Classic', hsk30: 'HSK 3.0' };
  var MODES = [
    { id: 'flash', title: 'Flashcards', desc: 'Flip each card, mark what you know.',
      icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>' },
    { id: 'match', title: 'Match', desc: 'Pair 6 words with their meanings, against the clock.',
      icon: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="13" width="7" height="7" rx="1.5"/><path d="M10 7.5h4v9"/>' },
    { id: 'jumble', title: 'Jumble', desc: 'Put the pieces in order to build a sentence from the book.',
      icon: '<path d="M3 7h13l-3-3M21 17H8l3 3"/>' },
    { id: 'mc', title: 'Multiple choice', desc: 'Pick the right answer out of four.',
      icon: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>' }
  ];
  var MC_COUNT = 10, JUMBLE_COUNT = 8, MATCH_PAIRS = 6;

  var app, INDEX = {}, CACHE = {};
  var S = { tab: 'classic', level: null, data: null, mode: null, g: null, from: 0, to: 0 };
  var timerId = null;

  // ---------- storage ----------
  function lsGet(k, d) { try { var v = localStorage.getItem('qa.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem('qa.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function progress(p) { return '<div class="bar"><i style="width:' + Math.round(p * 100) + '%"></i></div>'; }
  function levelInfo(id) {
    var out = null;
    Object.keys(LEVELS).forEach(function (g) { LEVELS[g].forEach(function (l) { if (l.id === id) out = { group: g, label: l.label, full: GROUP_NAME[g] + ' · ' + l.label }; }); });
    return out;
  }

  var zhVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices();
    zhVoice = vs.filter(function (v) { return /^zh[-_]CN/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null;
  }
  function speak(t) {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = 0.85;
      if (zhVoice) u.voice = zhVoice;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech */ }
  }
  var SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  function sayBtn(text) { return '<button class="say" data-a="say" data-t="' + esc(text) + '" aria-label="Listen">' + SPEAKER + 'Listen</button>'; }

  // ---------- word logic ----------
  // word: {w, py, pos, en, lesson, proper, key, homo}
  function prepare(raw) {
    var count = {};
    raw.words.forEach(function (r) { count[r[0]] = (count[r[0]] || 0) + 1; });
    var words = raw.words.map(function (r, i) {
      return { i: i, w: r[0], py: r[1], pos: r[2], en: r[3], lesson: r[4], proper: r[5] === 'p',
        key: r[0] + '|' + r[1] + '|' + r[3], homo: count[r[0]] > 1, senses: senses(r[3]), pos1: (r[2] || '').split('/')[0] };
    });
    return { id: raw.id, lessons: raw.lessons, words: words, sentences: raw.sentences };
  }
  function senses(en) {
    var out = {};
    String(en).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[;,/]| or /).forEach(function (s) {
      s = s.replace(/[.!?'"]/g, '').replace(/^\s*(to be |to |a |an |the )/, '').replace(/\s+/g, ' ').trim();
      if (s) out[s] = 1;
    });
    return out;
  }
  // Two entries count as "the same meaning" when any sense overlaps.
  function sameMeaning(a, b) {
    if (a.en.trim().toLowerCase() === b.en.trim().toLowerCase()) return true;
    for (var s in a.senses) if (b.senses[s]) return true;
    return false;
  }
  function clash(a, b) { return a.w === b.w || sameMeaning(a, b); }
  function inRange(lesson) { return lesson >= S.from && lesson <= S.to; }
  function pool() { return S.data.words.filter(function (w) { return inRange(w.lesson); }); }
  // Pick n words that never share characters or meaning with each other.
  function pickDistinct(list, n) {
    var out = [];
    shuffle(list).forEach(function (w) {
      if (out.length >= n) return;
      if (out.every(function (o) { return !clash(o, w); })) out.push(w);
    });
    return out;
  }
  // Pinyin + part of speech, shown whenever the characters alone could mean two things.
  function zhSub(w, force) { return (w.homo || force) ? '<small>' + esc(w.py) + (w.pos ? ' · ' + esc(w.pos) : '') + '</small>' : ''; }

  // ---------- views ----------
  function viewHome() {
    stopTimer(); S.level = null; S.g = null;
    var cards = LEVELS[S.tab].map(function (l) {
      var info = INDEX[l.id];
      return '<button class="card' + (info ? '' : ' off') + '" data-a="level" data-id="' + l.id + '"' + (info ? '' : ' disabled') + '>'
        + '<span class="t">' + esc(l.label) + '</span>'
        + '<span class="d">' + (info ? info.words + ' words · lessons ' + info.from + '–' + info.to : 'Words being added') + '</span>'
        + '<span class="tag">' + (info ? 'Play now' : 'Coming soon') + '</span></button>';
    }).join('');
    app.innerHTML =
      '<h1>Choose your level</h1><p class="sub">Four ways to practise the words from your Magic Book.</p>'
      + '<div class="tabs" role="tablist">'
      + Object.keys(GROUP_NAME).map(function (k) { return '<button class="tab" role="tab" aria-selected="' + (S.tab === k) + '" data-a="tab" data-id="' + k + '">' + GROUP_NAME[k] + '</button>'; }).join('')
      + '</div><div class="grid">' + cards + '</div>';
  }

  function loadLevel(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    return fetch('/quiz-arena/data/' + id + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (raw) { CACHE[id] = prepare(raw); return CACHE[id]; });
  }
  function openLevel(id) {
    S.level = id; S.mode = null; S.g = null; stopTimer();
    app.innerHTML = '<button class="back" data-a="home">← All levels</button><p class="sub">Loading ' + esc(levelInfo(id).full) + '…</p>';
    loadLevel(id).then(function (d) {
      if (S.level !== id) return;
      S.data = d;
      var r = lsGet('range.' + id, null), ls = d.lessons;
      S.from = r && ls.indexOf(r[0]) !== -1 ? r[0] : ls[0];
      S.to = r && ls.indexOf(r[1]) !== -1 ? r[1] : ls[ls.length - 1];
      if (S.to < S.from) S.to = S.from;
      viewLevel();
    }).catch(function () {
      app.innerHTML = '<button class="back" data-a="home">← All levels</button><div class="notice">This level could not load. Check your connection and try again.</div>';
    });
  }

  function viewLevel() {
    stopTimer(); S.g = null;
    var d = S.data, all = S.from === d.lessons[0] && S.to === d.lessons[d.lessons.length - 1];
    var n = pool().length, ns = d.sentences.filter(function (s) { return inRange(s[2]); }).length;
    function opts(sel) { return d.lessons.map(function (l) { return '<option value="' + l + '"' + (l === sel ? ' selected' : '') + '>Lesson ' + l + '</option>'; }).join(''); }
    var cards = MODES.map(function (m) {
      return '<button class="card" data-a="mode" data-id="' + m.id + '">'
        + '<span class="mode-ic"><svg viewBox="0 0 24 24">' + m.icon + '</svg></span>'
        + '<span class="t">' + m.title + '</span><span class="d">' + m.desc + '</span></button>';
    }).join('');
    app.innerHTML =
      '<button class="back" data-a="home">← All levels</button>'
      + '<h1>' + esc(levelInfo(S.level).full) + '</h1><p class="sub">Choose the lessons, then a mode.</p>'
      + '<div class="range"><label>From <select data-a="from" aria-label="First lesson">' + opts(S.from) + '</select></label>'
      + '<label>to <select data-a="to" aria-label="Last lesson">' + opts(S.to) + '</select></label>'
      + (all ? '' : '<button class="linkbtn" data-a="allLessons">All lessons</button>')
      + '<span class="count">' + n + ' words · ' + ns + ' sentences</span></div>'
      + '<div class="grid">' + cards + '</div>';
  }
  function setRange(which, v) {
    v = parseInt(v, 10);
    if (which === 'from') { S.from = v; if (S.to < v) S.to = v; } else { S.to = v; if (S.from > v) S.from = v; }
    lsSet('range.' + S.level, [S.from, S.to]);
    viewLevel();
  }
  function rangeLabel() { return S.from === S.to ? 'Lesson ' + S.from : 'Lessons ' + S.from + '–' + S.to; }

  function backBar(title, right) {
    return '<button class="back" data-a="toLevel">← ' + esc(levelInfo(S.level).full) + ' · ' + rangeLabel() + '</button>'
      + '<div class="meta"><b>' + esc(title) + '</b><span>' + (right || '') + '</span></div>';
  }
  function viewSummary(title, big, line, stats, extra, againLabel) {
    stopTimer();
    app.innerHTML = backBar(title, '')
      + '<div class="stage sum"><div class="big">' + esc(big) + '</div><p class="sumline">' + esc(line) + '</p>'
      + '<div class="stats">' + stats.map(function (s) { return '<div class="stat"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>'; }).join('') + '</div>'
      + '<div class="row" style="margin-top:22px"><button class="btn gold" data-a="again">' + esc(againLabel || 'Play again') + '</button>'
      + '<button class="btn" data-a="toLevel">Choose another mode</button></div>' + (extra || '') + '</div>';
  }
  function tooFew(title, msg) {
    app.innerHTML = backBar(title, '') + '<div class="notice">' + esc(msg) + '</div><div class="row"><button class="btn" data-a="toLevel">Change lessons</button></div>';
  }

  // ---------- flashcards ----------
  function flashMarks() { return lsGet('flash.' + S.level, {}); }
  function viewFlashStart() {
    var p = pool(), m = flashMarks();
    var known = p.filter(function (w) { return m[w.key] === 1; }).length;
    var again = p.filter(function (w) { return m[w.key] === 0; }).length;
    var fresh = p.length - known - again;
    S.g = null;
    app.innerHTML = backBar('Flashcards', '')
      + '<div class="stage sum"><div class="stats">'
      + '<div class="stat"><b>' + known + '</b><span>known</span></div><div class="stat"><b>' + again + '</b><span>to practise again</span></div><div class="stat"><b>' + fresh + '</b><span>not seen yet</span></div></div>'
      + '<p class="sumline">Your marks are saved on this device for this level.</p>'
      + '<div class="row" style="margin-top:18px">'
      + '<button class="btn gold" data-a="flashGo" data-set="todo"' + (again + fresh ? '' : ' disabled') + '>Study the ' + (again + fresh) + ' not yet known</button>'
      + '<button class="btn" data-a="flashGo" data-set="all">Study all ' + p.length + '</button></div>'
      + (known + again ? '<div class="row c"><button class="linkbtn" data-a="flashReset">Clear my marks for this level</button></div>' : '')
      + '</div>';
  }
  function startFlash(set) {
    var m = flashMarks(), p = pool();
    if (set === 'todo') p = p.filter(function (w) { return m[w.key] !== 1; });
    // words marked "again" first, then new ones
    var order = shuffle(p).sort(function (a, b) { return (m[a.key] === 0 ? 0 : 1) - (m[b.key] === 0 ? 0 : 1); });
    S.g = { queue: order, total: order.length, known: 0, again: 0, flipped: false, missed: {} };
    viewFlash();
  }
  function viewFlash() {
    var g = S.g;
    if (!g.queue.length) {
      viewSummary('Flashcards', g.known + '/' + g.total, 'Every card in this set is marked as known.',
        [[String(g.known), 'known'], [String(g.again), 'times sent back']], '', 'Study again');
      return;
    }
    var w = g.queue[0];
    var face = g.flipped
      ? '<div class="py">' + esc(w.py) + '</div><div class="en">' + esc(w.en) + '</div>' + (w.pos ? '<div class="pos">' + esc(w.pos) + '</div>' : '') + '<div class="zh" style="font-size:2rem">' + esc(w.w) + '</div>'
      : '<div class="zh">' + esc(w.w) + '</div>' + (w.homo ? '<div class="py">' + esc(w.py) + '</div><div class="pos">' + esc(w.pos || '') + '</div>' : '') + '<div class="hint">Tap the card to see the meaning</div>';
    app.innerHTML = backBar('Flashcards', g.known + ' of ' + g.total + ' known · lesson ' + w.lesson)
      + progress(g.known / g.total)
      + '<div class="stage"><button class="flip" data-a="flip" aria-label="Flip card">' + face + '</button>'
      + '<div class="row c" style="margin-top:12px">' + sayBtn(w.w) + '</div>'
      + '<div class="row"><button class="btn bad" data-a="againCard">Again</button><button class="btn good" data-a="knownCard">Known</button></div></div>';
  }
  function markFlash(w, v) { var m = flashMarks(); m[w.key] = v; lsSet('flash.' + S.level, m); }

  // ---------- match ----------
  function startMatch() {
    var words = pickDistinct(pool(), MATCH_PAIRS);
    if (words.length < 3) { tooFew('Match', 'Pick a wider lesson range: Match needs at least 3 different words.'); return; }
    var idx = words.map(function (_, i) { return i; });
    S.g = { pairs: words, n: words.length, left: shuffle(idx), right: shuffle(idx), done: {}, selL: null, selR: null, wrong: null, mistakes: 0, start: null, elapsed: 0 };
    stopTimer(); viewMatch();
  }
  function bestKey() { return 'best.' + S.level; }
  function viewMatch() {
    var g = S.g;
    var left = g.left.map(function (i) {
      var w = g.pairs[i], cls = 'tile zh' + (g.done[i] ? ' done' : '') + (g.selL === i ? ' sel' : '') + (g.wrong && g.wrong[0] === i ? ' wrong' : '');
      return '<button class="' + cls + '" data-a="mL" data-i="' + i + '">' + esc(w.w) + zhSub(w) + '</button>';
    }).join('');
    var right = g.right.map(function (i) {
      var cls = 'tile' + (g.done[i] ? ' done' : '') + (g.selR === i ? ' sel' : '') + (g.wrong && g.wrong[1] === i ? ' wrong' : '');
      return '<button class="' + cls + '" data-a="mR" data-i="' + i + '">' + esc(g.pairs[i].en) + '</button>';
    }).join('');
    var best = lsGet(bestKey(), null);
    app.innerHTML = backBar('Match', '<span id="timer">' + (g.elapsed / 1000).toFixed(1) + 's</span>' + (best ? ' · best ' + best.toFixed(1) + 's' : ''))
      + progress(Object.keys(g.done).length / g.n)
      + '<div class="stage"><div class="mcols"><div class="mcol">' + left + '</div><div class="mcol">' + right + '</div></div>'
      + '<p class="sub" style="margin:14px 0 0">Tap a Chinese word, then its meaning. The clock starts on your first tap. Mistakes: ' + g.mistakes + '</p></div>';
  }
  function matchTap(side, i) {
    var g = S.g;
    if (g.done[i] || g.wrong) return;
    if (!g.start) {
      g.start = Date.now();
      timerId = setInterval(function () {
        g.elapsed = Date.now() - g.start;
        var el = document.getElementById('timer'); if (el) el.textContent = (g.elapsed / 1000).toFixed(1) + 's';
      }, 100);
    }
    if (side === 'L') { g.selL = (g.selL === i) ? null : i; if (g.selL !== null) speak(g.pairs[i].w); }
    else { g.selR = (g.selR === i) ? null : i; }
    if (g.selL !== null && g.selR !== null) {
      if (g.selL === g.selR) {
        g.done[g.selL] = true; g.selL = null; g.selR = null;
        if (Object.keys(g.done).length === g.n) {
          g.elapsed = Date.now() - g.start; stopTimer();
          var secs = g.elapsed / 1000, prev = lsGet(bestKey(), null), full = g.n === MATCH_PAIRS;
          var isBest = full && (prev === null || secs < prev);
          if (isBest) lsSet(bestKey(), Math.round(secs * 10) / 10);
          viewSummary('Match', secs.toFixed(1) + 's',
            !full ? 'Best times count only for full rounds of 6 pairs.' : isBest ? 'New best time for this level.' : 'Your best: ' + prev.toFixed(1) + 's',
            [[String(g.mistakes), 'mistakes'], [String(g.n), 'pairs matched']], '', 'Next 6 words');
          return;
        }
      } else {
        g.mistakes++; g.wrong = [g.selL, g.selR]; g.selL = null; g.selR = null;
        viewMatch();
        setTimeout(function () { if (S.g === g) { g.wrong = null; viewMatch(); } }, 450);
        return;
      }
    }
    viewMatch();
  }

  // ---------- jumble ----------
  // Sentences from the book when the range has enough; otherwise the characters of multi-character words.
  function jumbleItems() {
    var sents = S.data.sentences.filter(function (s) { return inRange(s[2]); });
    if (sents.length >= 4) {
      return shuffle(sents).slice(0, JUMBLE_COUNT).map(function (s) {
        return { kind: 'sentence', tiles: s[0], answer: s[0].join(''), py: s[1], end: s[3], speakText: s[0].join('') + s[3] };
      });
    }
    var words = pool().filter(function (w) {
      var ch = Array.from(w.w);
      return ch.length >= 2 && ch.length <= 6 && new Set(ch).size > 1 && /^[一-鿿]+$/.test(w.w);
    });
    return pickDistinct(words, JUMBLE_COUNT).map(function (w) {
      return { kind: 'word', tiles: Array.from(w.w), answer: w.w, py: w.py, en: w.en, pos: w.pos, end: '', speakText: w.w };
    });
  }
  function mkJumble(item) {
    var toks = item.tiles.map(function (t, k) { return { id: k, t: t }; });
    var bank = shuffle(toks), tries = 0;
    // never hand out the pieces already in the right order
    while (bank.map(function (b) { return b.t; }).join('') === item.answer && tries++ < 20) bank = shuffle(toks);
    return { item: item, bank: bank, ans: [], fb: null, first: true, showPy: item.kind === 'word' ? false : true };
  }
  function startJumble() {
    var items = jumbleItems();
    if (items.length < 2) { tooFew('Jumble', 'Pick a wider lesson range: there are not enough sentences or words to jumble here.'); return; }
    S.g = { items: items, i: 0, score: 0, cur: mkJumble(items[0]), total: items.length };
    viewJumble();
  }
  function viewJumble() {
    var g = S.g, c = g.cur, it = c.item;
    var slots = c.ans.map(function (t, k) { return '<button class="chipt" data-a="jBack" data-k="' + k + '">' + esc(t.t) + '</button>'; }).join('');
    var bank = c.bank.map(function (t, k) { return '<button class="chipt" data-a="jPick" data-k="' + k + '">' + esc(t.t) + '</button>'; }).join('');
    var head;
    if (it.kind === 'sentence') {
      head = '<p class="prompt">Build this sentence from the book.</p>'
        + '<p class="pinyin-hint">' + esc(it.py) + '</p>'
        + '<div class="row" style="margin:0 0 14px">' + sayBtn(it.speakText) + '</div>'
        + '<p class="help">Listen or read the pinyin, then tap the pieces in order.</p>';
    } else {
      head = '<p class="prompt">' + esc(it.en) + (it.pos ? ' <span class="pos">' + esc(it.pos) + '</span>' : '') + '</p>'
        + (c.showPy ? '<p class="pinyin-hint">' + esc(it.py) + '</p>' : '<p class="help"><button class="linkbtn" data-a="jPy">Show pinyin</button></p>')
        + '<p class="help">Tap the characters in the right order to write this word.</p>';
    }
    var fb = '';
    if (c.fb === 'good') fb = '<div class="fb good">Correct: <span class="zhs">' + esc(it.answer + it.end) + '</span></div>';
    if (c.fb === 'shown') fb = '<div class="fb bad">Answer: <span class="zhs">' + esc(it.answer + it.end) + '</span></div>';
    if (c.fb === 'bad') fb = '<div class="fb bad">Not quite. Rearrange the pieces and check again.</div>';
    var actions;
    if (c.fb === 'good' || c.fb === 'shown') {
      actions = '<div class="row">' + sayBtn(it.speakText) + '<button class="btn gold" data-a="jNext">' + (g.i + 1 < g.total ? 'Next' : 'See results') + '</button></div>';
    } else {
      actions = '<div class="row"><button class="btn" data-a="jReset"' + (c.ans.length ? '' : ' disabled') + '>Reset</button>'
        + '<button class="btn gold" data-a="jCheck"' + (c.bank.length ? ' disabled' : '') + '>Check</button></div>'
        + (c.fb === 'bad' ? '<div class="row"><button class="btn" data-a="jShow">Show answer</button></div>' : '');
    }
    app.innerHTML = backBar('Jumble', (it.kind === 'sentence' ? 'Sentence ' : 'Word ') + (g.i + 1) + ' of ' + g.total)
      + progress(g.i / g.total)
      + '<div class="stage">' + head
      + '<div class="slots" aria-label="Your answer">' + (slots ? slots + (it.end && !c.bank.length ? '<span class="endp">' + esc(it.end) + '</span>' : '') : '<span class="sub" style="margin:0">Your answer appears here</span>') + '</div>'
      + '<div class="bank">' + bank + '</div>' + fb + actions + '</div>';
  }
  function jumbleCheck() {
    var c = S.g.cur;
    // compare the written result, so identical pieces can sit in either slot
    var ok = c.ans.map(function (t) { return t.t; }).join('') === c.item.answer;
    if (ok) { c.fb = 'good'; if (c.first) S.g.score++; speak(c.item.speakText); }
    else { c.fb = 'bad'; c.first = false; }
    viewJumble();
  }
  function jumbleNext() {
    var g = S.g;
    g.i++;
    if (g.i >= g.total) {
      viewSummary('Jumble', g.score + '/' + g.total, g.score === g.total ? 'Every one right first time.' : 'Solved on the first try.',
        [[String(g.score), 'first-try correct'], [String(g.total - g.score), 'needed another go']]);
      return;
    }
    g.cur = mkJumble(g.items[g.i]); viewJumble();
  }

  // ---------- multiple choice ----------
  // Distractors: same level, same part of speech where possible, never the same characters or meaning
  // as the answer or as each other. Proper nouns are matched with proper nouns.
  function distractors(t) {
    var all = S.data.words, chosen = [];
    var tiers = [
      function (w) { return w.proper === t.proper && w.pos1 === t.pos1 && inRange(w.lesson); },
      function (w) { return w.proper === t.proper && w.pos1 === t.pos1; },
      function (w) { return w.proper === t.proper; },
      function () { return true; }
    ];
    for (var k = 0; k < tiers.length && chosen.length < 3; k++) {
      shuffle(all.filter(tiers[k])).forEach(function (w) {
        if (chosen.length >= 3 || w === t || clash(w, t)) return;
        if (chosen.some(function (c) { return clash(c, w); })) return;
        chosen.push(w);
      });
    }
    return chosen;
  }
  function startMC() {
    var p = pool();
    if (p.length < 4) { tooFew('Multiple choice', 'Pick a wider lesson range: there are fewer than 4 words here.'); return; }
    var picks = pickDistinct(p, MC_COUNT);
    var qs = picks.map(function (w, k) {
      return { w: w, type: k % 2 === 0 ? 'zh2en' : 'en2zh', opts: shuffle([w].concat(distractors(w))), chosen: null };
    });
    S.g = { qs: qs, i: 0, score: 0, wrong: [] };
    viewMC();
  }
  function viewMC() {
    var g = S.g, q = g.qs[g.i], w = q.w, answered = q.chosen !== null;
    var prompt = q.type === 'zh2en'
      ? '<div class="zh">' + esc(w.w) + '</div><div class="py">' + (answered || w.homo ? esc(w.py) + (w.homo && w.pos ? ' · ' + esc(w.pos) : '') : '') + '</div>'
      : '<div class="en">' + esc(w.en) + (w.pos ? ' <span class="pos">' + esc(w.pos) + '</span>' : '') + '</div><div class="py">' + (answered ? esc(w.w + '  ' + w.py) : '') + '</div>';
    var opts = q.opts.map(function (o, k) {
      var cls = 'opt' + (q.type === 'en2zh' ? ' zh' : '');
      if (answered) { if (o === w) cls += ' right'; else if (k === q.chosen) cls += ' miss'; }
      var label = q.type === 'zh2en' ? esc(o.en) : esc(o.w) + (answered ? '<small>' + esc(o.py) + '</small>' : zhSub(o));
      return '<button class="' + cls + '" data-a="mcPick" data-k="' + k + '"' + (answered ? ' disabled' : '') + '>' + label + '</button>';
    }).join('');
    var next = answered ? '<div class="row"><button class="btn gold" data-a="mcNext">' + (g.i + 1 < g.qs.length ? 'Next question' : 'See results') + '</button></div>' : '';
    app.innerHTML = backBar('Multiple choice', 'Question ' + (g.i + 1) + ' of ' + g.qs.length + ' · score ' + g.score)
      + progress(g.i / g.qs.length)
      + '<div class="stage"><div class="q">' + prompt + (q.type === 'zh2en' || answered ? '<div style="margin-top:8px">' + sayBtn(w.w) + '</div>' : '') + '</div>'
      + '<div class="opts">' + opts + '</div>' + next + '</div>';
  }
  function mcPick(k) {
    var g = S.g, q = g.qs[g.i];
    if (q.chosen !== null) return;
    q.chosen = k;
    if (q.opts[k] === q.w) g.score++; else g.wrong.push(q.w);
    speak(q.w.w); viewMC();
  }
  function mcNext() {
    var g = S.g;
    g.i++;
    if (g.i < g.qs.length) { viewMC(); return; }
    var pct = Math.round(g.score / g.qs.length * 100);
    var review = g.wrong.length ? '<ul class="review">' + g.wrong.map(function (w) {
      return '<li><span class="zhs">' + esc(w.w) + '</span>' + esc(w.py) + ' · ' + esc(w.en) + '</li>';
    }).join('') + '</ul>' : '';
    viewSummary('Multiple choice', g.score + '/' + g.qs.length,
      pct >= 90 ? 'Excellent work.' : pct >= 60 ? 'Good progress. Another round will lock it in.' : 'Keep going. Try Flashcards first, then come back.',
      [[pct + '%', 'accuracy'], [String(g.qs.length - g.score), 'to review']], review);
  }

  // ---------- events ----------
  function startMode() {
    stopTimer();
    if (S.mode === 'flash') viewFlashStart();
    else if (S.mode === 'match') startMatch();
    else if (S.mode === 'jumble') startJumble();
    else if (S.mode === 'mc') startMC();
  }
  function onClick(e) {
    var el = e.target.closest('[data-a]'); if (!el || el.disabled || el.tagName === 'SELECT') return;
    var a = el.getAttribute('data-a'), g = S.g;
    switch (a) {
      case 'tab': S.tab = el.getAttribute('data-id'); lsSet('tab', S.tab); viewHome(); break;
      case 'home': viewHome(); break;
      case 'level': openLevel(el.getAttribute('data-id')); break;
      case 'toLevel': viewLevel(); break;
      case 'allLessons': S.from = S.data.lessons[0]; S.to = S.data.lessons[S.data.lessons.length - 1]; lsSet('range.' + S.level, [S.from, S.to]); viewLevel(); break;
      case 'mode': S.mode = el.getAttribute('data-id'); startMode(); break;
      case 'again': startMode(); break;
      case 'say': speak(el.getAttribute('data-t')); break;
      case 'flashGo': startFlash(el.getAttribute('data-set')); break;
      case 'flashReset': lsSet('flash.' + S.level, {}); viewFlashStart(); break;
      case 'flip': g.flipped = !g.flipped; viewFlash(); break;
      case 'knownCard': markFlash(g.queue[0], 1); g.queue.shift(); g.known++; g.flipped = false; viewFlash(); break;
      case 'againCard': markFlash(g.queue[0], 0); g.queue.push(g.queue.shift()); g.again++; g.flipped = false; viewFlash(); break;
      case 'mL': matchTap('L', parseInt(el.getAttribute('data-i'), 10)); break;
      case 'mR': matchTap('R', parseInt(el.getAttribute('data-i'), 10)); break;
      case 'jPick': g.cur.ans.push(g.cur.bank.splice(parseInt(el.getAttribute('data-k'), 10), 1)[0]); g.cur.fb = null; viewJumble(); break;
      case 'jBack': g.cur.bank.push(g.cur.ans.splice(parseInt(el.getAttribute('data-k'), 10), 1)[0]); g.cur.fb = null; viewJumble(); break;
      case 'jReset': g.cur.bank = g.cur.bank.concat(g.cur.ans); g.cur.ans = []; g.cur.fb = null; viewJumble(); break;
      case 'jPy': g.cur.showPy = true; viewJumble(); break;
      case 'jCheck': jumbleCheck(); break;
      case 'jShow': g.cur.first = false; g.cur.bank = []; g.cur.ans = g.cur.item.tiles.map(function (t, k) { return { id: k, t: t }; }); g.cur.fb = 'shown'; viewJumble(); break;
      case 'jNext': jumbleNext(); break;
      case 'mcPick': mcPick(parseInt(el.getAttribute('data-k'), 10)); break;
      case 'mcNext': mcNext(); break;
    }
  }
  function onChange(e) {
    var el = e.target;
    if (el.tagName === 'SELECT') setRange(el.getAttribute('data-a'), el.value);
  }

  function start() {
    app = document.getElementById('app');
    app.hidden = false;
    S.tab = lsGet('tab', 'classic'); if (!GROUP_NAME[S.tab]) S.tab = 'classic';
    pickVoice();
    if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = pickVoice;
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    app.innerHTML = '<p class="sub">Loading…</p>';
    fetch('/quiz-arena/data/index.json').then(function (r) { return r.json(); }).then(function (ix) { INDEX = ix; viewHome(); })
      .catch(function () { app.innerHTML = '<div class="notice">Quiz Arena could not load. Check your connection and refresh the page.</div>'; });
  }

  return { start: start, _state: S, _sameMeaning: sameMeaning, _prepare: prepare };
})();
