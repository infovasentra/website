#!/usr/bin/env python3
"""Standard-Mandarin corrections for the pinyin of Quiz Arena sentences.

Sentence pinyin is put together tile by tile, so characters with several
readings (得, 还, 长 ...) and neutral tones used to come out wrong.
build-quiz-data.py calls fix_parts(); running this file repairs the JSON files
that are already in public/quiz-arena/data:  python3 scripts/pinyin_fixes.py
"""
import glob, json, os, re, unicodedata

# whole tiles that always have one correct reading
WORDS = {
    '喜欢': 'xǐhuan', '谢谢': 'xièxie', '妈妈': 'māma', '爸爸': 'bàba', '姐姐': 'jiějie', '妹妹': 'mèimei',
    '爷爷': 'yéye', '奶奶': 'nǎinai', '学生': 'xuésheng', '时候': 'shíhou', '名字': 'míngzi', '衣服': 'yīfu',
    '先生': 'xiānsheng', '休息': 'xiūxi', '多少': 'duōshao', '对不起': 'duìbuqǐ', '客气': 'kèqi', '朋友': 'péngyou',
    '男朋友': 'nánpéngyou', '女朋友': 'nǚpéngyou', '小朋友': 'xiǎopéngyou', '晚上': 'wǎnshang', '事情': 'shìqing',
    '明白': 'míngbai', '清楚': 'qīngchu', '告诉': 'gàosu', '大夫': 'dàifu', '一点儿': 'yìdiǎnr', '有点儿': 'yǒudiǎnr',
    '哪儿': 'nǎr', '玩儿': 'wánr', '面条儿': 'miàntiáor', '一会儿': 'yíhuìr', '一下': 'yíxià', '一些': 'yìxiē',
    '一样': 'yíyàng', '一起': 'yìqǐ', '一边': 'yìbiān', '一直': 'yìzhí', '一共': 'yígòng', '一定': 'yídìng',
    '一般': 'yìbān', '一半': 'yíbàn', '谁': 'shéi', '里': 'li', '边': 'biān',
}
# single tiles whose reading depends on the characters around them; the last match wins
CONTEXT = [
    ('得', r'得', 'de'), ('得', r'(?<=[我还就也])得(?!到|分|意|很|了)|咱们得去', 'děi'), ('得', r'(?<=她)得了', 'dé'),
    ('还', r'还', 'hái'), ('还', r'还给|把.{1,4}还', 'huán'),
    ('长', r'长', 'cháng'), ('长', r'长[高大得着在]|长不大', 'zhǎng'),
    ('只', r'(?<=[一二两三四五六七八九十百千几多这那哪])只(?![是有好能要不用])', 'zhī'),
    ('教', r'教', 'jiāo'), ('假', r'假(?!话)', 'jià'), ('了', r'(?<=去不)了', 'liǎo'), ('儿', r'(?<=[点会事])儿', 'r'),
]


def fix_parts(tiles, parts):
    """tiles: word tiles of a sentence; parts: their pinyin, one string per tile."""
    text = ''.join(tiles)
    readings = {}
    for ch, pattern, py in CONTEXT:
        for m in re.finditer(pattern, text):
            readings[text.index(ch, m.start())] = py
    out, at = [], 0
    for tile, py in zip(tiles, parts):
        core = tile.rstrip('，、')
        if core in WORDS:
            py = WORDS[core]
        elif len(core) == 1 and at in readings:
            py = readings[at]
        out.append(py)
        at += len(tile)
    return out


def _bare(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalpha() and not unicodedata.combining(c))


def split_pinyin(tiles, py):
    """Cut a sentence's pinyin back into one part per tile (a part may contain spaces)."""
    from pypinyin import lazy_pinyin
    words, parts, j = py.split(' '), [], 0
    for tile in tiles:
        want = len(_bare(''.join(lazy_pinyin(tile.rstrip('，、'), v_to_u=True))))
        n = 1
        while j + n < len(words) and len(_bare(''.join(words[j:j + n]))) < want - tile.count('儿') * 1:
            n += 1
        parts.append(' '.join(words[j:j + n]))
        j += n
    return parts if j == len(words) and all(parts) else None


if __name__ == '__main__':
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'quiz-arena', 'data')
    total = 0
    for path in sorted(glob.glob(os.path.join(root, '*.json'))):
        data = json.load(open(path, encoding='utf-8'))
        if 'sentences' not in data:
            continue
        for s in data['sentences']:
            parts = split_pinyin(s[0], s[1])
            if parts is None:
                print('could not align', ''.join(s[0]), '|', s[1])
                continue
            new = ' '.join(fix_parts(s[0], parts))
            total += new != s[1]
            s[1] = new
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('corrected sentences:', total)
