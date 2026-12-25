/**
 * Magic Book, Grammar Scroll and Quiz Arena are for reading on the site only.
 * This switches off the browser's usual ways to keep a copy: the right-click and
 * long-press menus, dragging pictures out, and saving or printing the page.
 * It discourages copying. Screenshots and developer tools cannot be blocked.
 */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    img { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
    @media print { body { display: none !important; } }`;
  document.head.appendChild(style);

  document.addEventListener('contextmenu', e => {
    if (!e.target.closest('input, header, footer')) e.preventDefault();
  });
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes(e.key.toLowerCase())) e.preventDefault();
  });
})();
