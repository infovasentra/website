"""Work list: which texts have a native-speaker recording and which need the synthetic voice."""
import os
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
import json,re,os
from front import norm
from pypinyin import pinyin,Style,lazy_pinyin
H=os.environ.get('AUDIO_CMN',WORK+'/audio-cmn/64k')+'/hsk/cmn-%s.mp3'
def key(t):return re.sub(r'[。！!，、.\s]+$','',re.sub(r'\s+','',t))
PINYIN=re.compile('[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü_]+$')  # pinyin on its own (zh, ǎ, ya_ye_yao): syllables.py
def cy(s):
    a,b=0xdeadbeef,0x41c6ce57;M=0xffffffff
    u=s.encode('utf-16-le')
    for i in range(0,len(u),2):
        c=u[i]|u[i+1]<<8;a=((a^c)*2654435761)&M;b=((b^c)*1597334677)&M
    a=((a^a>>16)*2246822507)&M;a^=((b^b>>13)*3266489909)&M
    b=((b^b>>16)*2246822507)&M;b^=((a^a>>13)*3266489909)&M
    return '%08x%06x'%(b,a&0xffffff)
if __name__=='__main__':
    L=json.load(open(WORK+'/all.json'));K={}
    for x in L:
        k=key(x['t']);e=K.setdefault(k,{'k':k,'t':x['t'],'src':[],'py':[]});e['src'].append(x['src'])
        if x['py'] and x['py'] not in e['py']:e['py'].append(x['py'])
    J=[]
    for k,e in K.items():
        s=re.sub(r'[^\u4e00-\u9fff]','',k);e['id']=cy(k)
        e['syl']=bool(PINYIN.match(k));e['human']=bool(s==k and os.path.exists(H%s))
        e['pri']=0 if any(not q.startswith('book') for q in e['src']) else 1
        e['norm']=k if e['human'] or e['syl'] else norm(e['t'])
        J.append(e)
    assert len({e['id'] for e in J})==len(J)
    J.sort(key=lambda e:(e['pri'],len(e['norm'])));json.dump(J,open(WORK+'/jobs.json','w'),ensure_ascii=False)
    T=[e for e in J if not e['human'] and not e['syl']];print(len(J),len(T),sum(len(e['norm']) for e in T),sum(1 for e in T if e['pri']==0),sum(len(e['norm']) for e in T if e['pri']==0))
