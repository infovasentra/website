"""Native-speaker clips for pinyin printed on its own: letters (zh, üe), tone marks (ǎ), syllables (hǎo) and rows (ya_ye_yao)."""
import json,os,re
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
import librosa,numpy as np
from pypinyin.contrib.tone_convert import to_tone3
from level import level,mp3
S=os.environ.get('AUDIO_CMN',WORK+'/audio-cmn/64k')+'/syllabs/cmn-%s.mp3'
# Letters are read the way Chinese teachers read them: b as bō, zh as zhī, ia as yā.
READ=dict(zip('b p m f d t n l g k h j q x zh ch sh r z c s'.split(),'bo po mo fo de te ne le ge ke he ji qi xi zhi chi shi ri zi ci si'.split()))
READ.update(dict(zip('i u ü ia ie iao iou iu ian in iang ing iong ua uo uai uei ui uan uen un uang ueng üe üan ün'.split(),
 'yi wu yu ya ye yao you you yan yin yang ying yong wa wo wai wei wei wan wen wen wang weng yue yuan yun'.split())))
TONE={'ju':1,'jue':2,'er':2}
def plain(p):return p.replace('ü','v')
def wav(p):
    """One syllable, trimmed. ong has no recording of its own: it is hōng from the point where the voice starts."""
    if p=='ong':
        x=wav('hong');h=441;low=np.array([np.abs(np.fft.rfft(x[i:i+2*h]))[3:16].sum() for i in range(0,len(x)-2*h,h)])
        i=int(np.where(low>.35*low.max())[0][0])*h;x=x[i:].copy();x[:660]*=np.linspace(0,1,660);return x
    if p!=plain(p) and to_tone3(p)[-1:].isdigit() or re.search('[āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]',p):
        t=to_tone3(p,v_to_u=False).replace('ü','v');base,n=t[:-1],int(t[-1]);b=READ.get(base.replace('v','ü'),base);names=[plain(b)+str(n)]
    else:
        b=plain(READ.get(p,p));names=[b+str(TONE[p])] if p in TONE else [b+str(n) for n in (1,2,3,4)]
    f=next((S%n for n in names if os.path.exists(S%n)),None)
    if not f:raise SystemExit(f'no recording for {p}: {names}')
    x,_=librosa.load(f,sr=44100);on=np.where(np.abs(x)>.02*np.abs(x).max())[0]
    x=x[max(0,on[0]-1300):on[-1]+4400].copy();x[:300]*=np.linspace(0,1,300);x[-1200:]*=np.linspace(1,0,1200)
    return x/np.abs(x).max()
if __name__=='__main__':
    J=[e for e in json.load(open(WORK+'/jobs.json')) if e['syl']];os.makedirs(WORK+'/hmp3',exist_ok=True)
    for e in J:
        parts=[np.zeros(1500,np.float32)]
        for p in e['k'].split('_'):parts+=[wav(p),np.zeros(13000,np.float32)]
        mp3(level(np.concatenate(parts[:-1]).astype(np.float32),44100),44100,f"{WORK}/hmp3/{e['id']}.mp3",'64k')
    print(len(J),'pinyin clips')
