/**
 * Magic Book library: every book shown on the Magic Book page, in two parts.
 *
 * To add a book:
 *   1. Run: python3 scripts/add-magic-book.py <folder with overlays.json + pages/>
 *      It writes books/<id>/ (pages/, book.js, cover.jpg).
 *   2. Find its entry below and change status from 'soon' to 'live'.
 * The library card uses books/<id>/cover.jpg unless `cover` points elsewhere.
 */
window.MAGIC_BOOK_LIBRARY = [
  {
    group: 'HSK Classic',
    note: 'HSK Standard Course (HSK 2.0)',
    books: [
      { id: 'classic-1',  title: 'HSK 1',  zh: 'HSK标准教程 1',  status: 'live', color: '#EC6B6B' },
      { id: 'classic-2',  title: 'HSK 2',  zh: 'HSK标准教程 2',  status: 'live', color: '#F0A35E' },
      { id: 'classic-3',  title: 'HSK 3',  zh: 'HSK标准教程 3',  status: 'live', color: '#5CC2A6' },
      { id: 'classic-4a', title: 'HSK 4A', zh: 'HSK标准教程 4上', status: 'soon', color: '#5B8DEF' },
      { id: 'classic-4b', title: 'HSK 4B', zh: 'HSK标准教程 4下', status: 'live', color: '#A88BEB' },
    ],
  },
  {
    group: 'HSK 3.0',
    note: 'New HSK Course (HSK 3.0)',
    books: [
      { id: 'hsk30-l1',  title: 'HSK 3.0 Level 1',  zh: '新HSK教程 1',  status: 'live', color: '#EC6B6B' },
      { id: 'hsk30-l2',  title: 'HSK 3.0 Level 2',  zh: '新HSK教程 2',  status: 'soon', color: '#F0A35E' },
      { id: 'hsk30-l3',  title: 'HSK 3.0 Level 3',  zh: '新HSK教程 3',  status: 'live', color: '#5CC2A6' },
      { id: 'hsk30-l4a', title: 'HSK 3.0 Level 4A', zh: '新HSK教程 4上', status: 'live', color: '#5B8DEF' },
      { id: 'hsk30-l4b', title: 'HSK 3.0 Level 4B', zh: '新HSK教程 4下', status: 'live', color: '#A88BEB' },
    ],
  },
];
