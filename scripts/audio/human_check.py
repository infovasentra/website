"""Listen to every native-speaker recording and note what speech recognition hears (human.json)."""
import json,re,librosa
import os
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
from voice import asr
from pypinyin import lazy_pinyin,Style
r=asr();HSK=os.environ.get('AUDIO_CMN',WORK+'/audio-cmn/64k')+'/hsk/cmn-%s.mp3'
out={}
for e in json.load(open(WORK+'/jobs.json')):
    if not e['human']:continue
    a,_=librosa.load(HSK%e['k'],sr=24000);a=a/abs(a).max()*.6
    st=r.create_stream();st.accept_waveform(24000,a);r.decode_stream(st);h=st.result.text
    out[e['k']]={'heard':[h,lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]','',h),style=Style.TONE3)]}
json.dump(out,open(WORK+'/human.json','w'),ensure_ascii=False)
