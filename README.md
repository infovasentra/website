# VasEntra — Master Web Platform & Architecture Ledger

> **Session State & Architecture Ledger**  
> **Brand Policy:** Top Header & Bottom Footer: **`VasEntra Languages`**; All other sections: **`VasEntra`**  
> **Taglines:**  
> - *"Your Bridge Between India and China"*  
> - *"Learn Chinese. Connect with China."*  
> - *"Language. Business. Opportunity."*  
> **Official Email:** `info@vasentra.co`  
> **Official Hotline / WhatsApp:** `+91 96199 99497` / `+91 96199 99498`  
> **Repository:** `https://github.com/infovasentra/website.git`  
> **Core Offerings:** Chinese Language Training • Interactive Study Lab • Sourcing • Trade • Recruitment • China Desk • Consulting  
> **Luxury Palette:** Burgundy (`#5E1122`), Dusty Rose (`#C58B8B`), Champagne (`#FAF5EE`), Gold (`#C5982E` / `#E5B73E`)  
> **Design Language:** Apple-Style Frosted Glassmorphism with Warm Champagne Tint, 60fps Micro-Animations  
> **Entity Standard:** Strictly **VasEntra** / **VasEntra Languages** (NO "Pvt. Ltd." or "Private Limited").

---

## 1. VasEntra Divisions — "Every Division, One Family"

The VasEntra mark features a central doorway "V" opening a 6-color segmented ring. In official brand representation, each division lights up its own signature segment while the remaining 5 stay soft grey:

| # | Division | Lit Segment Color | Hex | Core Capabilities |
|---|---|---|---|---|
| **1** | **VasEntra Languages** | Crimson Red (Top-Right) | `#72162B` / `#E11D48` | **Flagship:** HSK 1–6, Kids Mandarin (YCT), Business Chinese, Interactive Study Lab |
| **2** | **VasEntra Sourcing** | Royal Cobalt (Mid-Right) | `#2563EB` | Factory audits, direct vendor negotiation, sample evaluation, Yiwu & Guangzhou procurement |
| **3** | **VasEntra Trade** | Emerald Jade (Bottom-Right) | `#059669` | B2B import-export sales contracts, customs clearance guidance, supply chain logistics |
| **4** | **VasEntra Recruitment** | Electric Purple (Bottom-Left) | `#7C3AED` | Sourcing & supplying bilingual Chinese-speaking Indian talent, translators, and site staff |
| **5** | **VasEntra China Desk** | Mandarin Amber (Left) | `#EA580C` | Bilateral concierge, on-ground delegation escorts, Canton Fair assistance, bilingual mediation |
| **6** | **VasEntra Consulting** | Deep Rose/Plum (Top-Left) | `#BE123C` | Cross-border market entry strategy, contract vetting, commercial dispute advisory |

---

## 2. Interactive Learning Studio & Features

- **Vocabulary Vault:** Filterable HSK 1–3 and Business Chinese words with native audio pronunciation (`zh-CN` Web Speech Synthesis).
- **Sentence Formation Studio:** Gamified block-assembly engine verifying proper Mandarin syntax with grammar rules and audio playback.
- **Word of the Day Widget:** Daily rotating card with character, pinyin, meaning, example sentence, and audio.
- **Study in China Portal:** End-to-end guidance for university admissions, CSC government scholarships, JW202 visa, and 7-step timeline.
- **Mobile Sticky Conversion Dock:** Quick 1-tap `[Call]`, `[WhatsApp]`, and `[Book Free Demo]`.

## Magic Book, Grammar Scroll and Quiz Arena

- `public/magic-book/` is the Magic Book: `index.html` is the library (book covers), `viewer.html?book=<id>` is the full-screen reader.
- Books are listed in `public/magic-book/library.js`. Each live book has a folder `public/magic-book/books/<id>/` with `pages/page-001.jpg …` and `book.js` (page count, Jump menu and the play-button positions). To add a book, copy `books/hsk30-l1/`, replace the pages and `book.js`, and set the book's status to `'live'` in `library.js`.
- `public/quiz-arena/` is a placeholder page for the quiz section. Its name lives in `QUIZ_NAME` in `public/site-config.js`.
- `public/grammar-scroll/` is the Grammar Scroll: levels, chapters and a scrolling reader. Levels are listed in `library.js`. To add one, put its PDFs in a folder as `chapter-01.pdf`, `chapter-02.pdf` … and run `python3 scripts/add-grammar-scrolls.py <level-id> <folder>`, then set the level to `'live'`. The PDFs themselves are never published, because students must not download them; add a third folder outside the repository to keep the corrected copies. `public/shared/no-save.js` switches off right-click, dragging, saving and printing in Magic Book, Grammar Scroll and Quiz Arena.
- All three are for approved subscribers only. See [docs/ACCESS-BACKEND.md](docs/ACCESS-BACKEND.md) for how approval works and how to connect the Google Sheet backend.
