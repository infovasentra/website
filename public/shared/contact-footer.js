/**
 * Demo class banner and contact footer for the resource pages. Put <footer class="vx-footer"></footer> on a page
 * and load this script after it. The home page footer (index.html) and the page inside the
 * Magic Books (magic-book/company-page.js) have their own copy of these details, so change
 * all three when a number or address changes.
 */
(function () {
  const line = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const icon = body => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const phone = icon(`<path ${line} d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>`);
  const mail = icon(`<g ${line}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></g>`);
  const whatsapp = icon('<path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.78 14.07c-.24.67-1.39 1.28-1.92 1.36-.51.08-1.17.11-3.41-.8-2.86-1.16-4.7-4.08-4.84-4.27-.14-.19-1.16-1.54-1.16-2.94s.73-2.09 1-2.37c.26-.28.58-.35.77-.35h.56c.18 0 .42-.07.65.49.24.58.82 2 .89 2.15.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.03 1.12.99 2.06 1.3 2.35 1.45.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.15.26.1 1.66.78 1.95.92.29.15.49.22.56.34.07.12.07.72-.17 1.39z"/>');
  const instagram = icon(`<g ${line}><rect x="2" y="2" width="20" height="20" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.6 6.4h.01"/></g>`);

  document.querySelectorAll('.vx-footer').forEach(function (el) {
    el.innerHTML = `
      <section class="vx-demo" aria-labelledby="vxDemoTitle">
        <div class="vx-in vx-demo-in">
          <div>
            <h2 id="vxDemoTitle">Learn Chinese with us, live</h2>
            <p>Book a free 30-minute demo class. Meet a certified teacher, practise the four tones and get a learning roadmap made for you.</p>
          </div>
          <div class="vx-demo-actions">
            <a class="demo-btn" href="/#book-demo">Book a free demo class</a>
            <a class="vx-demo-wa" href="https://wa.me/919619999497?text=${encodeURIComponent('Hi VasEntra! I want to book a free demo class to learn Chinese.')}" target="_blank" rel="noopener">${whatsapp}Ask on WhatsApp</a>
          </div>
        </div>
      </section>
      <div class="vx-in">
        <div class="vx-grid">
          <div>
            <a class="vx-brand" href="/"><img class="brand-logo" src="/favicon.svg" alt="" width="46" height="46"><span>Vas<em>Entra</em> Languages</span></a>
            <p>Connecting people through languages and opportunities</p>
          </div>
          <div>
            <h2 class="vx-title">Contact</h2>
            <ul class="vx-list">
              <li>${phone}<span><a href="tel:+919619999497">+91 96199 99497</a> / <a href="tel:+919619999498" aria-label="+91 96199 99498">498</a></span></li>
              <li>${whatsapp}<a href="https://wa.me/919619999497" target="_blank" rel="noopener">WhatsApp</a></li>
              <li>${mail}<a href="mailto:info@vasentra.co">info@vasentra.co</a></li>
              <li>${instagram}<a href="https://www.instagram.com/vasentra.languages/" target="_blank" rel="noopener" aria-label="Instagram: @vasentra.languages">@vasentra.languages</a></li>
            </ul>
          </div>
          <div>
            <h2 class="vx-title">Hours</h2>
            <dl class="vx-hours">
              <dt>India (IST)</dt><dd>9:00 AM – 8:00 PM</dd>
              <dt>China (CST)</dt><dd>11:30 AM – 10:30 PM</dd>
            </dl>
          </div>
        </div>
        <div class="vx-bottom"><span>© ${new Date().getFullYear()} VasEntra Languages. All rights reserved.</span><a href="/">www.vasentra.co</a></div>
      </div>`;
  });
})();
