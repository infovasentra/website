/**
 * Magic Book library: every book shown on the Magic Book page.
 *
 * To add a book:
 *   1. Put its folder at books/<id>/ with pages/page-001.jpg ... and book.js
 *      (copy books/hsk30-l1/book.js and edit it).
 *   2. Find its entry below and change status from 'soon' to 'live'
 *      (or add a new entry with the same fields).
 * The cover is page 1 of the book unless `cover` points somewhere else.
 */
window.MAGIC_BOOK_LIBRARY = [
  {
    group: 'HSK 3.0 (new)',
    note: 'New HSK standard, nine levels',
    books: [
      { id: 'hsk30-l1',  title: 'HSK 3.0 Level 1',  zh: '新HSK教程 1',  status: 'live', color: '#EC6B6B' },
      { id: 'hsk30-l2',  title: 'HSK 3.0 Level 2',  zh: '新HSK教程 2',  status: 'soon', color: '#F0A35E' },
      { id: 'hsk30-l3',  title: 'HSK 3.0 Level 3',  zh: '新HSK教程 3',  status: 'soon', color: '#5CC2A6' },
      { id: 'hsk30-l4a', title: 'HSK 3.0 Level 4A', zh: '新HSK教程 4上', status: 'soon', color: '#5B8DEF' },
      { id: 'hsk30-l4b', title: 'HSK 3.0 Level 4B', zh: '新HSK教程 4下', status: 'soon', color: '#A88BEB' },
    ],
  },
  {
    group: 'HSK Classic (2.0)',
    note: 'The six-level HSK standard',
    books: [
      { id: 'hsk20-1', title: 'HSK 1', zh: 'HSK标准教程 1', status: 'soon', color: '#EC6B6B' },
      { id: 'hsk20-2', title: 'HSK 2', zh: 'HSK标准教程 2', status: 'soon', color: '#F0A35E' },
      { id: 'hsk20-3', title: 'HSK 3', zh: 'HSK标准教程 3', status: 'soon', color: '#5CC2A6' },
      { id: 'hsk20-4', title: 'HSK 4', zh: 'HSK标准教程 4', status: 'soon', color: '#5B8DEF' },
      { id: 'hsk20-5', title: 'HSK 5', zh: 'HSK标准教程 5', status: 'soon', color: '#A88BEB' },
    ],
  },
];
