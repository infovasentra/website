#!/usr/bin/env python3
"""Publish a level's chapter PDFs in the Grammar Scroll section.

Usage: python3 scripts/add-grammar-scrolls.py <level-id> <folder with chapter-01.pdf, chapter-02.pdf ...>
Needs: pip install pymupdf pillow

For every chapter it writes public/grammar-scroll/levels/<level-id>/
  chapter-NN.pdf         the download copy, with any retired phone number replaced
  chapter-NN/page-N.webp the pages shown in the reader, plus cover.webp for the list
and levels/<level-id>/level.js, the chapter list (title, pinyin, English, grammar
points, page count) read from page 1 of each PDF. Check the printed list, then set
the level's status to 'live' in public/grammar-scroll/library.js.
"""
import glob, io, json, os, re, shutil, sys
from concurrent.futures import ProcessPoolExecutor

import pymupdf
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'grammar-scroll', 'levels')
FONT = os.path.join(HERE, 'fonts', 'Baloo2-ExtraBold-latin.ttf')  # the scrolls' own font (OFL)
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


def describe(page):
    """Title, pinyin, English and grammar points from a scroll's cover page."""
    found = list(spans(page))
    # The type is scaled a little per chapter, so go by position as well as size.
    quote = next(s for s in found if s['text'].startswith('“') and s['size'] < 25 and 'ExtraBold' in s['font'])
    top = quote['bbox'][1]
    title = ''.join(s['text'] for s in found if s['size'] > 36 and s['bbox'][1] < top)
    english = ''.join(s['text'] for s in found if 'ExtraBold' in s['font'] and abs(s['size'] - quote['size']) < .1)
    pinyin = ' '.join(s['text'].strip() for s in found
                      if s['size'] > 14 and 'Medium' in s['font'] and s['bbox'][1] < top)
    cards_top = next(s['bbox'][3] for s in found if 'super-power' in s['text'])
    # Each grammar-point card has its label between the big character and the "= Hindi" line.
    points, big, label, after_big, line_y = [], '', '', False, 0
    for s in found:
        if s['bbox'][1] < cards_top:
            continue
        if s['size'] > 18:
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
    return {'title': title, 'pinyin': re.sub(r'\s+', ' ', pinyin).strip(), 'english': english.strip('“”'), 'points': points}


def build(job):
    path, dst = job
    name = os.path.splitext(os.path.basename(path))[0]
    doc = pymupdf.open(path)
    info = describe(doc[0])
    replace_phone(doc)
    doc.subset_fonts()
    pages_dir = os.path.join(dst, name)
    shutil.rmtree(pages_dir, ignore_errors=True)
    os.makedirs(pages_dir)
    pdf = os.path.join(dst, name + '.pdf')
    doc.save(pdf, garbage=4, deflate=True)
    done = pymupdf.open(pdf)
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


def main(level, src):
    dst = os.path.join(OUT, level)
    paths = sorted(glob.glob(os.path.join(src, 'chapter-*.pdf')))
    with ProcessPoolExecutor() as pool:
        chapters = list(pool.map(build, [(p, dst) for p in paths]))
    for c in chapters:
        print(json.dumps(c, ensure_ascii=False))
    with open(os.path.join(dst, 'level.js'), 'w', encoding='utf-8') as f:
        f.write('// Written by scripts/add-grammar-scrolls.py\n')
        f.write('window.GRAMMAR_SCROLL_LEVEL = %s;\n' % json.dumps(chapters, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main(*sys.argv[1:3])
