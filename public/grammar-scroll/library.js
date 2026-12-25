/**
 * Grammar Scroll library: every level shown on the Grammar Scroll page.
 *
 * To add a level:
 *   1. Run: python3 scripts/add-grammar-scrolls.py <level-id> <folder with chapter-01.pdf ...>
 *   2. Change its status below from 'soon' to 'live' and set `chapters`.
 */
window.GRAMMAR_SCROLL_LIBRARY = [
  {
    group: 'HSK 3.0',
    note: 'New HSK Course (HSK 3.0)',
    levels: [
      { id: 'hsk30-l1',  title: 'HSK 3.0 Level 1',  zh: '新HSK教程 1',  status: 'live', chapters: 15, color: '#D9444F' },
      { id: 'hsk30-l2',  title: 'HSK 3.0 Level 2',  zh: '新HSK教程 2',  status: 'live', chapters: 15, color: '#D96F1E' },
      { id: 'hsk30-l3',  title: 'HSK 3.0 Level 3',  zh: '新HSK教程 3',  status: 'live', chapters: 18, color: '#1F8F7C' },
      { id: 'hsk30-l4a', title: 'HSK 3.0 Level 4A', zh: '新HSK教程 4上', status: 'live', chapters: 10, color: '#3F6FE0' },
      { id: 'hsk30-l4b', title: 'HSK 3.0 Level 4B', zh: '新HSK教程 4下', status: 'live', chapters: 10, color: '#7E57D1' },
    ],
  },
  {
    group: 'HSK Classic',
    note: 'HSK Standard Course (HSK 2.0)',
    levels: [
      { id: 'classic-1',  title: 'HSK 1',  zh: 'HSK标准教程 1',  status: 'live', chapters: 15, color: '#D9444F' },
      { id: 'classic-2',  title: 'HSK 2',  zh: 'HSK标准教程 2',  status: 'live', chapters: 15, color: '#D96F1E' },
      { id: 'classic-3',  title: 'HSK 3',  zh: 'HSK标准教程 3',  status: 'live', chapters: 20, color: '#1F8F7C' },
      { id: 'classic-4a', title: 'HSK 4A', zh: 'HSK标准教程 4上', status: 'live', chapters: 10, color: '#3F6FE0' },
      { id: 'classic-4b', title: 'HSK 4B', zh: 'HSK标准教程 4下', status: 'live', chapters: 10, color: '#7E57D1' },
      { id: 'classic-5a', title: 'HSK 5A', zh: 'HSK标准教程 5上', status: 'live', chapters: 18, color: '#14799A' },
      { id: 'classic-5b', title: 'HSK 5B', zh: 'HSK标准教程 5下', status: 'live', chapters: 18, color: '#B0407F' },
      { id: 'classic-6a', title: 'HSK 6A', zh: 'HSK标准教程 6上', status: 'live', chapters: 20, color: '#4B7A2B' },
      { id: 'classic-6b', title: 'HSK 6B', zh: 'HSK标准教程 6下', status: 'live', chapters: 20, color: '#8A5A3C' },
    ],
  },
];
