#!/usr/bin/env python3
"""Publish a level's chapter PDFs in the Grammar Scroll section.

Usage: python3 scripts/add-grammar-scrolls.py <level-id> <folder with chapter-01.pdf, chapter-02.pdf ...> [folder for corrected PDFs]
Needs: pip install pymupdf pillow

For every chapter it writes public/grammar-scroll/levels/<level-id>/
  chapter-NN/page-N.webp the pages shown in the reader, plus cover.webp for the list,
                         with any retired phone number replaced and the fixes in
                         grammar-scroll-corrections.json applied
and levels/<level-id>/level.js, the chapter list (title, pinyin, English, grammar
points, page count) read from page 1 of each PDF. Students must not be able to
download the scrolls, so the PDFs are never published; name a folder outside the
repository to keep the corrected copies. Check the printed list, then set
the level's status to 'live' in public/grammar-scroll/library.js.
"""
import glob, io, json, os, re, shutil, sys
from concurrent.futures import ProcessPoolExecutor

import pymupdf
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'grammar-scroll', 'levels')
FONT = os.path.join(HERE, 'fonts', 'Baloo2-ExtraBold-latin.ttf')  # the scrolls' own font (OFL)
CORRECTIONS = os.path.join(HERE, 'grammar-scroll-corrections.json')
OLD_PHONE, NEW_PHONE = '99035 44047', '96199 99497'
PAGE_WIDTH = 1200


def spans(page):
    for block in page.get_text('dict')['blocks']:
        for line in block.get('lines', []):
            yield from line['spans']


def replace_phone(doc):
    font = pymupdf.Font(fontfile=FONT)
    for page in doc:
        hits = [s for s in spans(page) if OLD_PHONE in s['text']]
        for s in hits:
            box = pymupdf.Rect(s['bbox'])
            box.y0, box.y1 = box.y0 + box.height * .3, box.y1 - box.height * .3  # stay off neighbouring lines
            page.add_redact_annot(box)
        if hits:
            page.apply_redactions(images=0, graphics=0, text=0)  # remove the text only
        for s in hits:
            text = s['text'].replace(OLD_PHONE, NEW_PHONE)
            x = (s['bbox'][0] + s['bbox'][2] - font.text_length(text, s['size'])) / 2
            writer = pymupdf.TextWriter(page.rect, color=pymupdf.sRGB_to_pdf(s['color']))
            writer.append((x, s['origin'][1]), text, font=font, fontsize=s['size'])
            writer.write_text(page)


def scroll_font(char, weight):
    if ord(char) >= 0x3000:  # subset with only the characters the corrections use
        return pymupdf.Font(fontfile=os.path.join(HERE, 'fonts', 'NotoSansSC-%s-corrections.ttf' % ('Medium' if weight == 'Medium' else 'Bold')))
    return pymupdf.Font(fontfile=os.path.join(HERE, 'fonts', 'Baloo2-%s-latin.ttf' % weight))


def baloo_weight(name):
    return next((w for w in ('ExtraBold', 'Bold') if w in name), 'Medium')


def correct(doc, edits):
    """Replace printed text. Each edit has page (from 1), old, new and optionally:
    box     only look inside this rectangle (points)
    count   how many matches to expect (default 1)
    align   'left' to start where the old text did (default: centre on it)
    shift   move the rest of the line along to fit (Latin text only)
    weight  weight for new Chinese characters (default Medium)
    """
    for e in edits:
        page = doc[e['page'] - 1]
        box = pymupdf.Rect(e.get('box', page.rect))
        hits = []
        for block in page.get_text('rawdict')['blocks']:
            for line in block.get('lines', []):
                chars = [dict(c, size=s['size'], color=s['color'], font=s['font']) for s in line['spans'] for c in s['chars']]
                text = ''.join(c['c'] for c in chars)
                for m in re.finditer(r'(?<!\w)%s(?!\w)' % re.escape(e['old']) if re.fullmatch(r'\w+', e['old']) and ord(e['old'][0]) < 0x3000
                                     else re.escape(e['old']), text):
                    old = chars[m.start():m.end()]
                    if all(box.contains(pymupdf.Point((c['bbox'][0] + c['bbox'][2]) / 2, c['origin'][1])) for c in old):
                        hits.append((old, chars[m.end():] if e.get('shift') else []))
        if len(hits) != e.get('count', 1):
            raise ValueError('%s: found %d matches for %s' % (doc.name, len(hits), e))
        for old, rest in hits:
            for c in old + rest:
                x0, y0, x1, y1 = c['bbox']
                w, h = x1 - x0, y1 - y0
                page.add_redact_annot(pymupdf.Rect(x0 + w * .2, y0 + h * .35, x1 - w * .2, y1 - h * .35))
        page.apply_redactions(images=0, graphics=0, text=0)
        for old, rest in hits:
            first, new = old[0], e['new']
            weight = e.get('weight', baloo_weight(first['font']))
            fonts = [scroll_font(ch, weight) for ch in new]
            widths = [f.text_length(ch, first['size']) for f, ch in zip(fonts, new)]
            x = first['origin'][0]
            end = old[-1]['bbox'][2]
            if e.get('align') != 'left' and not rest:
                x = (first['bbox'][0] + end - sum(widths)) / 2
            same_grid = len(new) == len(old) and all(ord(ch) >= 0x3000 for ch in new)
            placed = []
            for i, (ch, f, w) in enumerate(zip(new, fonts, widths)):
                placed.append((old[i]['origin'][0] if same_grid else x, ch, f, first))
                x += w
            for c in rest:
                placed.append((c['origin'][0] + x - end, c['c'], scroll_font(c['c'], baloo_weight(c['font'])), c))
            for px, ch, f, style in placed:
                writer = pymupdf.TextWriter(page.rect, color=pymupdf.sRGB_to_pdf(style['color']))
                writer.append((px, style['origin'][1]), ch, font=f, fontsize=style['size'])
                writer.write_text(page)


def every_page_edits(doc, words):
    edits = []
    for n, page in enumerate(doc, 1):
        text = page.get_text()
        for old, new in words.items():
            count = len(re.findall(r'\b%s\b' % old, text))
            if count:
                edits.append({'page': n, 'old': old, 'new': new, 'count': count})
    return edits


def describe(page):
    """Title, pinyin, English and grammar points from a scroll's cover page."""
    found = list(spans(page))
    # The type is scaled a little per chapter, so go by position as well as size.
    quote = next(s for s in found if s['text'].startswith('“') and s['size'] < 25 and 'Bold' in s['font'])
    top = quote['bbox'][1]
    title = ''.join(s['text'] for s in found if s['size'] > 28 and 'Poppins' not in s['font'] and s['bbox'][1] < top)
    english = ''.join(s['text'] for s in found if 'Bold' in s['font'] and abs(s['size'] - quote['size']) < .1)
    pinyin = ' '.join(s['text'].strip() for s in found
                      if s['size'] > 12 and 'Medium' in s['font'] and s['bbox'][1] < top)
    cards_top = next(s['bbox'][3] for s in found if 'super-power' in s['text'])
    # Each grammar-point card has its label between the big character and the "= Hindi" line.
    points, big, label, after_big, line_y = [], '', '', False, 0
    for s in found:
        if s['bbox'][1] < cards_top:
            continue
        if s['size'] > 15 and s['color'] == 0xffffff:  # the examples below are dark
            big = s['text'] if not after_big else big + s['text']
            label, after_big, line_y = '', True, 0
        elif s['text'].lstrip().startswith('=') and 'Medium' in s['font']:
            if after_big and label:
                big, label = big.strip(), re.sub(r'\s+', ' ', label).strip()
                points.append(label if big in label else '%s · %s' % (big, label))
            after_big = False
        elif after_big and 'Medium' not in s['font']:
            wrapped = line_y and s['origin'][1] > line_y + 5
            label += (' ' if wrapped else '') + s['text']
            line_y = s['origin'][1]
    return {'title': title, 'pinyin': re.sub(r'\s+', ' ', pinyin).strip(), 'english': re.sub('^“|”$', '', english), 'points': points}


def build(job):
    path, dst, words, edits, keep = job
    name = os.path.splitext(os.path.basename(path))[0]
    doc = pymupdf.open(path)
    info = describe(doc[0])
    edits = every_page_edits(doc, words) + edits
    for e in edits:
        if e['page'] == 1:  # the chapter list repeats the cover
            info = json.loads(json.dumps(info, ensure_ascii=False).replace(e['old'], e['new']))
    correct(doc, edits)
    replace_phone(doc)
    doc.subset_fonts()
    pages_dir = os.path.join(dst, name)
    shutil.rmtree(pages_dir, ignore_errors=True)
    os.makedirs(pages_dir)
    pdf = doc.tobytes(garbage=4, deflate=True)
    if keep:
        with open(os.path.join(keep, name + '.pdf'), 'wb') as f:
            f.write(pdf)
    done = pymupdf.open('pdf', pdf)
    assert not any(OLD_PHONE in p.get_text() for p in done), name + ': old phone number still there'
    for i, page in enumerate(done, 1):
        zoom = PAGE_WIDTH / page.rect.width
        png = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom)).tobytes('png')
        im = Image.open(io.BytesIO(png))
        im.save(os.path.join(pages_dir, 'page-%d.webp' % i), quality=82)
        if i == 1:
            im.resize((400, round(400 * im.height / im.width)), Image.LANCZOS).save(
                os.path.join(pages_dir, 'cover.webp'), quality=80)  # card in the chapter list
    return {'n': int(name.split('-')[1]), **info, 'pages': len(done)}


def main(level, src, keep=None):
    if keep:
        os.makedirs(keep, exist_ok=True)
    dst = os.path.join(OUT, level)
    paths = sorted(glob.glob(os.path.join(src, 'chapter-*.pdf')))
    with open(CORRECTIONS, encoding='utf-8') as f:
        corrections = json.load(f)
    words = corrections['every page']
    jobs = [(p, dst, words, corrections.get('%s/%s' % (level, os.path.splitext(os.path.basename(p))[0]), []), keep) for p in paths]
    with ProcessPoolExecutor() as pool:
        chapters = list(pool.map(build, jobs))
    for c in chapters:
        print(json.dumps(c, ensure_ascii=False))
    with open(os.path.join(dst, 'level.js'), 'w', encoding='utf-8') as f:
        f.write('// Written by scripts/add-grammar-scrolls.py\n')
        f.write('window.GRAMMAR_SCROLL_LEVEL = %s;\n' % json.dumps(chapters, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main(*sys.argv[1:4])
