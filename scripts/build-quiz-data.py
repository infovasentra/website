#!/usr/bin/env python3
"""Build Quiz Arena data: public/quiz-arena/data/<level>.json

Reads the Magic Book build output (/mnt/project-files/books/<id>/vocab.json and
overlays.json) and writes one small JSON file per level:
  {"id", "words": [[w, py, pos, en, lesson, flags]], "sentences": [[tokens, pinyin, lesson]]}
flags: "p" proper noun. Beyond-syllabus / extra words are left out.
Sentences for Jumble come from the book's read-aloud lines (texts, dialogues,
grammar examples), split into single sentences and cut into word tiles with the
book vocabulary. Run:  python3 scripts/build-quiz-data.py [books_dir] [extra_overlays.json for hsk30-l1]
"""
import json, os, re, sys
from pypinyin import pinyin, Style
from pinyin_fixes import fix_parts

BOOKS = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/books'
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'quiz-arena', 'data')
EXTRA_OV = {'hsk30-l1': sys.argv[2] if len(sys.argv) > 2 else '/tmp/hsk30-l1-ov.json'}
LEVELS = ['classic-1', 'classic-2', 'classic-3', 'classic-4a', 'classic-4b',
          'hsk30-l1', 'hsk30-l2', 'hsk30-l3', 'hsk30-l4a', 'hsk30-l4b']
HAN = re.compile(r'^[一-鿿]$')

def norm_pos(p):
    p = (p or '').strip().lower()
    if p in ('pn.', 'proper noun', 'pn'): return 'pn.'
    return p

all_vocab = {}
for lv in LEVELS:
    f = os.path.join(BOOKS, lv, 'vocab.json')
    if os.path.exists(f):
        all_vocab[lv] = json.load(open(f, encoding='utf-8'))
DICT = set(e['w'] for v in all_vocab.values() for e in v if len(e['w']) > 1 and all(HAN.match(c) for c in e['w']))

def _fwd(s):
    toks, i = [], 0
    while i < len(s):
        for L in range(min(5, len(s) - i), 0, -1):
            piece = s[i:i + L]
            if L == 1 or piece in DICT:
                toks.append(piece); i += L; break
    return toks

def _bwd(s):
    toks, j = [], len(s)
    while j > 0:
        for L in range(min(5, j), 0, -1):
            piece = s[j - L:j]
            if L == 1 or piece in DICT:
                toks.insert(0, piece); j -= L; break
    return toks

def tokenize(s):
    # bidirectional maximum matching: fewer tiles wins, then fewer single
    # characters, then the backward cut (keeps 有+时间 instead of 有时+间)
    f, b = _fwd(s), _bwd(s)
    key = lambda t: (len(t), sum(len(x) == 1 for x in t))
    return f if key(f) < key(b) else b

def split_sentences(tx):
    tx = re.sub(r'^[A-Z一-鿿]{1,4}[：:]', '', tx.strip())  # speaker labels like "A：" / "王方："
    parts = re.findall(r'[^。！？]+[。！？]?', tx)
    return [p.strip() for p in parts if p.strip()]

os.makedirs(OUT, exist_ok=True)
summary = {}
for lv, vocab in all_vocab.items():
    words, seen = [], set()
    for e in vocab:
        # leave out words the books mark as beyond the syllabus or extra
        if e.get('beyond_syllabus') or e.get('grammar_only') or e.get('type') == 'extra' or e.get('set') in ('extra', 'beyond'):
            continue
        key = (e['w'], e['py'].replace(' ', '').lower(), e['en'].strip().lower())
        if key in seen: continue
        seen.add(key)
        proper = norm_pos(e.get('pos')) == 'pn.' or e.get('proper_noun') or e.get('type') == 'proper' or e.get('set') == 'proper'
        words.append([e['w'], e['py'], norm_pos(e.get('pos')), e['en'].strip(), int(e['lesson']), 'p' if proper else ''])
    py_of = {}
    for w in words: py_of.setdefault(w[0], set()).add(w[1])
    lessons = sorted(set(w[4] for w in words))
    # sentences
    sents = []
    ovf = EXTRA_OV.get(lv) or os.path.join(BOOKS, lv, 'overlays.json')
    if os.path.exists(ovf):
        d = json.load(open(ovf, encoding='utf-8'))
        ov = d.get('overlays', d)
        lesson_of_word = {}
        for w in words: lesson_of_word.setdefault(w[0], w[4])
        cur = lessons[0]; seen_s = set(); vocab_words = set(w[0] for w in words)
        for page in sorted(ov, key=lambda k: int(k)):
            items = ov[page]
            nl = [lesson_of_word[o['tx']] for o in items if o.get('nw') and o['tx'] in lesson_of_word]
            if nl: cur = max(set(nl), key=nl.count)
            for o in items:
                if o.get('nw'): continue
                for s in split_sentences(o['tx']):
                    body = s.rstrip('。！？')
                    if not re.fullmatch(r'[一-鿿，、]+', body): continue
                    nhan = sum(1 for c in body if HAN.match(c))
                    if nhan < 4 or nhan > 16 or body in vocab_words or s in seen_s: continue
                    toks = tokenize(body)
                    # glue punctuation to the previous tile so commas are never a free tile
                    tiles = []
                    for t in toks:
                        if t in '，、' and tiles: tiles[-1] += t
                        else: tiles.append(t)
                    if len(tiles) < 3 or len(tiles) > 8 or len(set(tiles)) < 2: continue
                    seen_s.add(s)
                    # prefer the book's own pinyin for tiles that are vocab words with a single reading
                    parts = []
                    for t in tiles:
                        core = t.rstrip('，、')
                        if core in py_of and len(py_of[core]) == 1:
                            parts.append(next(iter(py_of[core])))
                        else:
                            parts.append(''.join(x[0] for x in pinyin(core, style=Style.TONE)))
                    sents.append([tiles, ' '.join(fix_parts(tiles, parts)), cur, s[-1] if s[-1] in '。！？' else '。'])
    data = {'id': lv, 'lessons': lessons, 'words': words, 'sentences': sents}
    json.dump(data, open(os.path.join(OUT, lv + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    summary[lv] = (len(words), len(sents), lessons[0], lessons[-1])
for k, v in summary.items(): print(k, 'words', v[0], 'sentences', v[1], 'lessons', v[2], '-', v[3])

# Small index the level picker loads first (counts only; a level's words load when it is picked)
index = {lv: {'words': v[0], 'sentences': v[1], 'from': v[2], 'to': v[3]} for lv, v in summary.items()}
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'))
