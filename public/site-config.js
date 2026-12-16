/**
 * VasEntra site settings shared by the home page, Magic Book and the quiz section.
 * Change a value here and every page follows.
 */
window.VASENTRA_CONFIG = {
  // Name of the quiz section (working name). Change it here only.
  QUIZ_NAME: 'Quiz Arena',

  // Where access requests are announced and who approves them.
  OWNER_EMAIL: 'info@vasentra.co',
  OWNER_WHATSAPP: '919619999497',

  // ------------------------------------------------------------------
  // ACCESS BACKEND ENDPOINT  (see docs/ACCESS-BACKEND.md)
  // Paste the Google Apps Script web-app URL here once it is deployed,
  // e.g. 'https://script.google.com/macros/s/XXXX/exec'.
  // While it is empty, a student's request is sent by email/WhatsApp and
  // approval works through APPROVED_EMAIL_HASHES below.
  // ------------------------------------------------------------------
  ACCESS_ENDPOINT: 'https://script.google.com/macros/s/AKfycbz903sx62OXG7BYyrjdWOn18Lb4bQOlj0axLdFaR_3wMUmxzd3wJ5CHyrM7NECjUA5RBA/exec',

  // Interim approval list used while ACCESS_ENDPOINT is empty.
  // Each entry is the SHA-256 of a lower-case email address, so emails are not
  // published in the page. Make one with:  node scripts/approve-email.mjs student@example.com
  APPROVED_EMAIL_HASHES: [
    '4a72a65cc07cdf7b038d5471d97cba75744b3d31d0e05997e7974015b995beaa', // info@vasentra.co (owner)
  ],
};

// Fill any element marked data-quiz-name with the quiz section's name.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-quiz-name]').forEach(function (el) {
    el.textContent = window.VASENTRA_CONFIG.QUIZ_NAME;
  });
});
