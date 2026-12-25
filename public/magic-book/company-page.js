/**
 * The VasEntra Languages page shown inside every Magic Book, beside the front cover
 * (on phones: right after it). Sizes are in cqw, so the page zooms like a printed one.
 * Contact details also live in index.html and shared/contact-footer.js: change all three.
 */
window.VASENTRA_BOOK_PAGE = (function () {
  const link = (href, label, text) => `<li><b>${label}</b><a href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${text}</a></li>`;
  return `<div class="ad">
    <div class="ad-brand"><img src="/favicon.svg" alt="" draggable="false"><span>Vas<em>Entra</em> Languages</span></div>
    <h2>Speak Mandarin.<br><em>Open Doors.</em></h2>
    <p>Connecting people through languages and opportunities</p>
    <ul class="ad-do">
      <li>Live Mandarin classes, HSK 1 to 5</li>
      <li>Courses for kids, students and business</li>
      <li>Study in China guidance</li>
      <li>Interpretation and translation</li>
    </ul>
    <ul class="ad-contact">
      ${link('tel:+919619999497', 'Call', '+91 96199 99497')}
      ${link('tel:+919619999498', 'Call', '+91 96199 99498')}
      ${link('mailto:info@vasentra.co', 'Email', 'info@vasentra.co')}
      ${link('https://www.vasentra.co', 'Website', 'www.vasentra.co')}
      ${link('https://www.instagram.com/vasentra.languages/', 'Instagram', '@vasentra.languages')}
    </ul>
    <a class="ad-cta" href="https://wa.me/919619999497" target="_blank" rel="noopener">Chat with us on WhatsApp</a>
  </div>`;
})();
