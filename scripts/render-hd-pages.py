#!/usr/bin/env python3
"""Render a book PDF to the sharp page images used by the Magic Book viewer.

Usage: python3 scripts/render-hd-pages.py <book.pdf> <out-dir> [first last]

Needs pypdfium2 and Pillow. Writes <out-dir>/page-NNN.webp. Pages are cut to the
PDF crop box, which removes printer's crop marks. Scans below 200 dpi are
enlarged and sharpened; grey scans get their paper whitened.
"""
import os, sys
import pypdfium2 as pdfium
from PIL import Image, ImageFilter

WIDTH = 2000          # page width in pixels for vector pages and good scans
WIDTH_LOW = 1700      # for scans that hold less than about 200 dpi
QUALITY = 76
GREY_SCANS = {'classic-4b'}   # faded grey scans that need the paper whitened


def scan_dpi(page):
    """Resolution of the page-filling scan, or None for vector pages."""
    area = page.get_size()[0] * page.get_size()[1]
    for o in page.get_objects(filter=[pdfium.raw.FPDF_PAGEOBJ_IMAGE], max_depth=2):
        l, b, r, t = o.get_bounds() if hasattr(o, 'get_bounds') else o.get_pos()
        if (r - l) * (t - b) > 0.8 * area:
            return max(o.get_px_size()) / (max(r - l, t - b) / 72)
    return None


def whiten(im, lo=35, hi=226):
    return im.point([max(0, min(255, round((v - lo) * 255 / (hi - lo)))) for v in range(256)] * 3)


def render(page, book):
    dpi = scan_dpi(page)
    low = dpi is not None and dpi < 200
    width = WIDTH_LOW if low else WIDTH
    w, h = page.get_size()
    if low:
        im = page.render(scale=dpi / 72).to_pil().convert('RGB')
        im = im.resize((width, round(width * h / w)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=2.0, percent=110, threshold=3))
    else:
        im = page.render(scale=width / w).to_pil().convert('RGB')
        if dpi:
            im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=3))
    return whiten(im) if book in GREY_SCANS else im


def main():
    pdf, out = sys.argv[1:3]
    book = os.path.basename(pdf)[:-4]
    doc = pdfium.PdfDocument(pdf)
    first, last = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1, len(doc))
    os.makedirs(out, exist_ok=True)
    for n in range(first, last + 1):
        render(doc[n - 1], book).save(os.path.join(out, 'page-%03d.webp' % n), quality=QUALITY, method=4)


if __name__ == '__main__':
    main()
