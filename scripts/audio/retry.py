"""Second chance for short texts that were not heard back correctly: other voices, speeds and cuts.
Usage: python3 retry.py [<worker> <workers>]"""
import glob,json,sys
from voice import *;from front import *;from level import *
os.chdir(WORK);os.makedirs('rmp3',exist_ok=True)
todo={}
for f in glob.glob('log?.jsonl'):
    for l in open(f):
        x=json.loads(l)
        if x[3]>=.5 and len(re.sub(r'\W','',x[2]))<=7 and not re.search('儿|的|哪|了！|呀|啊',x[2]):todo[x[1]]=(x[2],x[3])
w,n=(int(a) for a in sys.argv[1:3]) if len(sys.argv)>2 else (0,1)
s=sess(4//n or 1);r=asr()
for i,(t,q0) in list(todo.items())[w::n]:
    if os.path.exists(f'rmp3/{i}.mp3'):continue
    best=(q0,None)
    for v,sp in ((3,.85),(3,.7),(3,1.0),(6,.8),(6,.9),(10,.85),(48,.85)):
        w,d,_=synthd(s,ph(t),v,sp)
        for cut in CUTS:
            x=clean(w,d,cut);q=dist(py(t),py(hear(r,x)))
            if q<best[0]:best=(q,x)
            if q==0:break
        if best[0]==0:break
    if best[1] is not None:mp3(level(best[1],24000),24000,f'rmp3/{i}.mp3','40k')
    print(t,best[0],flush=True)
