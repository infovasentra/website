# Subscriber access for Magic Book and Quiz Arena

Magic Book and the quiz section only open for students you approve.

## How it works today (no backend yet)

1. A student opens Magic Book or the quiz section and enters their name and email.
2. Because no backend is connected yet, the page asks the student to send the request to you by **email** (to info@vasentra.co) or **WhatsApp**, with their name and email filled in.
3. To approve them, run `node scripts/approve-email.mjs student@example.com`, paste the printed line into `APPROVED_EMAIL_HASHES` in `public/site-config.js`, and redeploy the site.
4. The student taps **"I have been approved, check again"**, and their device remembers the approval.

This works, but every approval needs a site update.

## Recommended: Google Sheet + Apps Script (free, about 15 minutes)

This uses your own Google account. Requests land in a Google Sheet, you get an email with a one-click **Approve** link, and the student is emailed when approved. No redeploy is needed.

1. Sign in to the Google account that should receive the requests, then create a new Google Sheet named "VasEntra access".
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code and paste in everything from `docs/access-backend/Code.gs`. Check that `OWNER_EMAIL` at the top is the address that should get the notifications.
3. Click **Deploy → New deployment**. Choose the type **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click Deploy and allow the permissions it asks for (Sheets and sending email).
4. Copy the **Web app URL** (it ends in `/exec`) and paste it into `ACCESS_ENDPOINT` in `public/site-config.js`. Redeploy the site once.

From then on:
- A new request adds a row to the **Requests** tab and emails you an **Approve** link.
- To approve, tap the link, or type `approved` in the Status column. To block someone, type `denied`.
- Approved students are checked again each time they open Magic Book, so changing a row to `denied` locks them out.

## Important: what this gate can and cannot do

The check runs in the student's browser. It stops normal visitors, but someone technical could skip it and open the page image files directly (for example `/magic-book/books/hsk30-l1/pages/page-020.jpg`).

To fully protect the book pages, the images need to be served only after a server-side check. That requires hosting with server functions (for example Netlify Functions, Vercel, or Cloudflare Pages with Access) or a membership service. That can be added later without changing how the pages look.

## Changing the quiz section's name

Edit `QUIZ_NAME` in `public/site-config.js`. The menu, the quiz page and the access form all follow it.
