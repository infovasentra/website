"""Record the texts without a native-speaker clip: python3 gen.py <worker> <workers>. Resumes where it stopped.
Every clip is heard back by speech recognition and tried again if the pinyin does not match."""
import json,sys,os,re
from front import *;from voice import *;from level import *
from pypinyin import lazy_pinyin,Style
i,n=int(sys.argv[1]),int(sys.argv[2]);lim=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
J=[e for e in json.load(open(WORK+'/jobs.json')) if not e['human']][i::n][:lim]
os.chdir(WORK);os.makedirs('mp3',exist_ok=True);log=open(f'log{i}.jsonl','a');s=sess(1);r=asr()
py=lambda t:lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]','',t),style=Style.TONE3)
def dist(a,b):
    p=list(range(len(b)+1))
    for x,c in enumerate(a,1):
        q=[x]
        for y,d in enumerate(b,1):q.append(min(p[y]+1,q[-1]+1,p[y-1]+(0 if c==d else .5 if re.sub(r'\d','',c)==re.sub(r'\d','',d) else 1)))
        p=q
    return p[-1]
for e in J:
    out=f"mp3/{e['id']}.mp3"
    if os.path.exists(out):continue
    parts=[]
    for c in chunks(e['norm']):
        want=py(c);best=None;m=len(c)
        for sp,si in ((.8 if m<=4 else .87,None),(.92,None),(.75,None),(.85,25)):
            w,d,_=synthd(s,ph(c),3,sp,si)
            for cut in CUTS if m<=12 else CUTS[:3]:
                x=clean(w,d,cut);h=hear(r,x);q=dist(want,py(h))
                if best is None or q<best[0]:best=(q,x,h,[sp,cut])
                if q==0:break
            if q==0 or (m>12 and q<=1.5) or m>40 :break
        parts.append(best)
    x=np.concatenate([np.concatenate([p[1],np.zeros(int(.12*24000),np.float32)]) for p in parts])
    mp3(level(x,24000),24000,out+'.tmp.mp3','40k');os.replace(out+'.tmp.mp3',out)
    log.write(json.dumps([[ph(c) for c in chunks(e['norm'])],e['id'],e['norm'],sum(p[0] for p in parts),[p[2] for p in parts],[p[3] for p in parts],len(x)/24000],ensure_ascii=False)+'\n');log.flush()
