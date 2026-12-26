# Mandarin audio

Every Listen button (home page, Study Lab, Quiz Arena, Magic Book) plays a clip from
`public/audio/zh/` through `public/audio/mandarin.js`. If a clip is missing, the visitor's
own device voice reads the text instead (Mainland Mandarin voices only).

- Single words: native-speaker recordings from
  [audio-cmn](https://github.com/hugolpz/audio-cmn) (CC BY-SA 4.0). The credit on
  `public/audio/credits.html` is a licence condition, so keep the footer link.
- Another set of words: native-speaker recordings from Wikimedia Commons, listed with speaker and
  licence in `scripts/audio/commons.json`. `commons_clips.py` makes the clips and the credit list.
  The audio originals are not in git. After `install.py --all`, run it again so these clips win.
- Pinyin on its own (initials, finals, tone marks, the syllable table of HSK 1): the syllable
  recordings of audio-cmn, one clip per spelling (`syllables.py`). `ya_ye_yao` plays a row.
- Sentences and other words: the Kokoro 82M v1.1-zh voice (Apache 2.0), `zf_001`. Each clip was
  heard back by speech recognition and compared with the expected pinyin.

## After adding words, sentences or a book

```bash
export AUDIO_WORK=/tmp/tts; mkdir -p $AUDIO_WORK   # keep finished clips there: runs resume
# once: models and recordings
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
(cd $AUDIO_WORK && curl -L $B/tts-models/kokoro-multi-lang-v1_1.tar.bz2 | tar xj
 curl -L $B/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2 | tar xj
 git clone --depth 1 https://github.com/hugolpz/audio-cmn)
pip install sherpa-onnx onnx onnxruntime numpy scipy librosa pypinyin pypinyin_dict jieba cn2an addict
pip install --no-deps --ignore-requires-python misaki==0.9.4     # also needs ffmpeg
python3 scripts/audio/prepare.py
# every time
node scripts/audio/collect.cjs && python3 scripts/audio/plan.py
python3 scripts/audio/human_check.py && python3 scripts/audio/human_clips.py && python3 scripts/audio/syllables.py
for i in 0 1 2 3; do python3 scripts/audio/gen.py $i 4 & done; wait
python3 scripts/audio/retry.py
python3 scripts/audio/install.py
```

A Magic Book button for a character with a second reading carries `py` (its pinyin) in `book.js`,
for example `{"tx": "长", "py": "zhǎng"}`.

Existing clips in `public/audio/zh` can be copied to `$AUDIO_WORK/mp3` first to skip them.
If a sentence is read with the wrong sound, add a rule to `R` in `scripts/audio/front.py`,
delete that clip (work folder and `public/audio/zh`) and run `gen.py` again: `install.py`
keeps clips that are already in `public/audio/zh`.
