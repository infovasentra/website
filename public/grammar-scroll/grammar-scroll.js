/**
 * Grammar Scroll pages, all served by index.html:
 *   index.html                       levels
 *   index.html?level=hsk30-l1        chapters of a level
 *   index.html?level=hsk30-l1&ch=3   the chapter itself (approved subscribers)
 */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const query = new URLSearchParams(location.search);
  const main = $('main');
  const level = window.GRAMMAR_SCROLL_LIBRARY.flatMap(g => g.levels)
    .find(l => l.id === query.get('level') && l.status === 'live');

  const url = ch => `index.html?level=${level.id}${ch ? `&ch=${ch}` : ''}`;
  const folder = ch => `levels/${level.id}/chapter-${String(ch).padStart(2, '0')}`;

  function showLevels() {
    main.innerHTML = window.GRAMMAR_SCROLL_LIBRARY.map(g => `
      <section class="group">
        <div class="group-head"><h2>${esc(g.group)}</h2><span>${esc(g.note)}</span></div>
        <div class="levels">${g.levels.map(l => l.status === 'live' ? `
          <a class="level" style="--c:${l.color}" href="index.html?level=${l.id}">
            <span class="zh">${esc(l.zh)}</span><strong>${esc(l.title)}</strong><span class="go">${l.chapters} chapters →</span>
          </a>` : `
          <div class="level soon">
            <span class="zh">${esc(l.zh)}</span><strong>${esc(l.title)}</strong><span class="go">Coming soon</span>
          </div>`).join('')}
        </div>
      </section>`).join('');
    showAccess();
  }

  function showChapters(chapters) {
    document.title = `${level.title} · Grammar Scroll · VasEntra Languages`;
    $('crumb').hidden = false;
    $('heading').textContent = level.title;
    $('intro').textContent = `${chapters.length} grammar scrolls, one for each chapter. Open one to read it here or download it as a PDF.`;
    main.innerHTML = `<div class="chapters">${chapters.map(c => `
      <a class="chapter" href="${url(c.n)}">
        <img src="${folder(c.n)}/cover.webp" width="400" height="566" alt="" loading="lazy">
        <div>
          <span class="n">Chapter ${c.n}</span>
          <h3 class="zh" lang="zh-CN">${esc(c.title)}</h3>
          <div class="en">${esc(c.english)}</div>
          <ul>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>
      </a>`).join('')}</div>`;
    showAccess();
  }

  function showScroll(chapters, i) {
    const c = chapters[i];
    const prev = chapters[i - 1];
    const next = chapters[i + 1];
    document.title = `Chapter ${c.n} · ${level.title} · Grammar Scroll`;
    $('hero').hidden = true;
    $('tools').hidden = false;
    $('back').href = url();
    $('pick').innerHTML = chapters.map(x => `<option value="${x.n}"${x === c ? ' selected' : ''}>Chapter ${x.n} · ${esc(x.title)}</option>`).join('');
    $('pick').onchange = e => { location.href = url(e.target.value); };
    $('prev').disabled = !prev;
    $('next').disabled = !next;
    $('prev').onclick = () => { location.href = url(prev.n); };
    $('next').onclick = () => { location.href = url(next.n); };
    $('pdf').href = `${folder(c.n)}.pdf`;
    $('pdf').download = `VasEntra ${level.title} Chapter ${String(c.n).padStart(2, '0')} Grammar Scroll.pdf`;
    main.className = '';
    main.innerHTML = `
      <div class="scroll">${Array.from({ length: c.pages }, (_, p) =>
        `<img src="${folder(c.n)}/page-${p + 1}.webp" width="1200" height="1699" alt="${esc(level.title)}, chapter ${c.n} grammar scroll, page ${p + 1} of ${c.pages}"${p > 1 ? ' loading="lazy"' : ''}>`).join('')}
      </div>
      <div class="next">
        <a href="${url()}">All chapters</a>
        ${next ? `<a class="gold" href="${url(next.n)}">Next: Chapter ${next.n} →</a>` : ''}
      </div>`;
  }

  // Same access chip as the Magic Book library.
  function showAccess() {
    const box = $('accessBox');
    const rec = VasEntraAccess.current();
    function approved(r) {
      box.innerHTML = `<span>✓ Access approved for <b>${esc(r.email)}</b></span><button type="button" class="ghost">Sign out</button>`;
      box.querySelector('button').onclick = VasEntraAccess.signOut;
    }
    if (rec && rec.status === 'approved') {
      approved(rec);
      VasEntraAccess.recheck(rec).then(st => {
        if (st === 'denied' || st === 'pending' || st === 'unknown') location.reload();
      });
      return;
    }
    if (rec && rec.status === 'pending') {
      box.querySelector('span').textContent = '⏳ Your request is waiting for approval';
      $('accessBtn').textContent = 'Check status';
    }
    $('accessBtn').onclick = () => VasEntraAccess.require({ feature: 'Grammar Scroll', dismissible: true, onGranted: approved });
  }

  if (!level) { showLevels(); return; }
  const script = document.createElement('script');
  script.src = `levels/${level.id}/level.js`;
  script.onload = () => {
    const chapters = window.GRAMMAR_SCROLL_LEVEL;
    const i = chapters.findIndex(c => c.n === Number(query.get('ch')));
    if (i < 0) showChapters(chapters);
    else VasEntraAccess.require({ feature: 'Grammar Scroll', onGranted: () => showScroll(chapters, i) });
  };
  script.onerror = () => { main.innerHTML = '<p>This level could not load. Check your connection and refresh the page.</p>'; };
  document.body.appendChild(script);
})();
