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
  // approval works only through APPROVED_EMAIL_HASHES below.
  // ------------------------------------------------------------------
  ACCESS_ENDPOINT: 'https://script.google.com/macros/s/AKfycbz903sx62OXG7BYyrjdWOn18Lb4bQOlj0axLdFaR_3wMUmxzd3wJ5CHyrM7NECjUA5RBA/exec',

  // Always-approved emails. They open every subscriber section without a request or
  // approval, whatever the access sheet says. Students are approved in the sheet instead.
  // Each entry is the SHA-256 of a lower-case email address, so emails are not
  // published in the page. Make one with:  node scripts/approve-email.mjs student@example.com
  APPROVED_EMAIL_HASHES: [
    '4a72a65cc07cdf7b038d5471d97cba75744b3d31d0e05997e7974015b995beaa', // info@vasentra.co (owner)
    'd7bb8b4acf895f48a0a5270c747cb80ba92f0e0ca014bc03016e7ed767799744', // owner's Gmail (permanent access)
    '26051a1eb423022fd7ad3956eff89bf9111a6dd2753ad0c70b6c6aa35a3b8fb5', // second owner-approved Gmail (permanent access)
  ],
};

// Fill any element marked data-quiz-name with the quiz section's name.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-quiz-name]').forEach(function (el) {
    el.textContent = window.VASENTRA_CONFIG.QUIZ_NAME;
  });
});
