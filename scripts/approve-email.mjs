// Prints the line to paste into APPROVED_EMAIL_HASHES in public/site-config.js.
// Usage: node scripts/approve-email.mjs student@example.com [another@example.com ...]
// Optional: NOTE="Riya, Dec batch" node scripts/approve-email.mjs riya@example.com
import { createHash } from 'node:crypto';

const emails = process.argv.slice(2);
if (!emails.length) {
  console.error('Usage: node scripts/approve-email.mjs student@example.com');
  process.exit(1);
}
for (const raw of emails) {
  const email = raw.trim().toLowerCase();
  const hash = createHash('sha256').update(email).digest('hex');
  // Keep the email itself out of the site: the comment holds only a note you choose.
  console.log(`    '${hash}', // ${process.env.NOTE || 'student'}`);
}
