"""Native-speaker clips for single words, plus one clip per reading for characters such as 长 (cháng / zhǎng)."""
import json,re
import os
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
import librosa,numpy as np
from pypinyin import pinyin,Style
from pypinyin.contrib.tone_convert import to_tone3
from level import level,mp3
from plan import cy
B=os.environ.get('AUDIO_CMN',WORK+'/audio-cmn/64k')
HSK=B+'/hsk/cmn-%s.mp3';SYL=B+'/syllabs/cmn-%s.mp3'
heard=json.load(open(WORK+'/human.json'));J={e['k']:e for e in json.load(open(WORK+'/jobs.json'))}
os.chdir(WORK);os.makedirs('hmp3',exist_ok=True)
def t3(p):return to_tone3(p.strip().lower(),v_to_u=False).replace('ü','v')
def put(src,cid):
    out=f'hmp3/{cid}.mp3'
    x,sr=librosa.load(src,sr=44100);on=np.where(np.abs(x)>.02*np.abs(x).max())[0]
    x=x[max(0,on[0]-1300):on[-1]+4400];f=300;x[:f]*=np.linspace(0,1,f);x[-f*4:]*=np.linspace(1,0,f*4)
    mp3(level(np.concatenate([np.zeros(1500,np.float32),x]),sr),sr,out,'64k')
def source(k,py,many):
    s=SYL%t3(py);h=HSK%k
    if re.search(r'\d',t3(py)) is None:return HSK%'的' if t3(py)=='de' else (h if os.path.exists(h) else None)
    het=len(pinyin(k,style=Style.TONE3,heteronym=True)[0])>1
    H=heard.get(k,{}).get('heard') or [None,None]
    if os.path.exists(h) and not many and (H[1]==[t3(py)] or not het):return h
    return s if os.path.exists(s) else (h if os.path.exists(h) else None)
R={};n=0;syl=[]
for k,e in J.items():
    if e['syl']:continue
    if len(k)==1:
        ps=[p for p in dict.fromkeys(p.lower() for p in e['py']) if '/' not in p]
        if not ps:ps=[{'撇':'piě'}.get(k) or pinyin(k,style=Style.TONE)[0][0]]  # a character printed in a book without pinyin
        many=len(ps)>1 ;src=source(k,ps[0],many) if ps else (HSK%k if e['human'] else None)
        if k=='里':ps=['lǐ'];many=False;src=source(k,'lǐ',False)
        if not src:continue
        put(src,e['id']);n+=1
        if 'syllabs' in src:syl.append(k)
        for p in ps[1:]:
            s=source(k,p,True)
            if s and s!=src:put(s,cy(k+'|'+p));R.setdefault(k,[]).append(p);n+=1
    elif e['human']:put(HSK%k,e['id']);n+=1
# words with a second reading that changes the meaning: made with the synthetic voice, the last tone set by hand
s=None
for k,p,a,b in (('老子','lǎozǐ','5','3'),('买卖','mǎimài','5','4'),('大意','dàyì','5','4')):
    if p not in [q.lower() for q in J.get(k,{}).get('py',[])]:continue
    if s is None:
        from voice import sess,synthd,clean
        from front import ph
        s=sess(2)
    x=ph(k).rstrip('.')[:-1]
    for i,t in ((J[k]['id'],a),(cy(k+'|'+p),b)):
        w,d,_=synthd(s,x+t+'.',3,.8);mp3(level(clean(w,d),24000),24000,f'hmp3/{i}.mp3','40k')
    R.setdefault(k,[]).append(p);n+=2
json.dump(R,open(WORK+'/readings.json','w'),ensure_ascii=False);print(n,R,'\nsyllable recordings:',''.join(syl))
