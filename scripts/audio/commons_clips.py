"""Native-speaker clips from Wikimedia Commons (commons.json lists word, file, speaker and licence), and their credit list.
Usage: python3 commons_clips.py <folder with the original files>
Wikimedia refuses downloads without a contact in the user agent, so name the site and go slowly (one file every 15 s)."""
import html,json,os,re,sys
import librosa,numpy as np
from urllib.parse import quote
from level import level,mp3
from plan import cy
HERE=os.path.dirname(os.path.abspath(__file__));PUB=os.path.join(HERE,'..','..','public','audio')
def clip(src,out):
    x,sr=librosa.load(src,sr=44100);h=441;n=len(x)//h;e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));on=np.where(e>.03*e.max())[0]
    x=x[max(0,on[0]*h-2200):(on[-1]+1)*h+4400].copy();f=300;x[:f]*=np.linspace(0,1,f);x[-f*4:]*=np.linspace(1,0,f*4)
    mp3(level(np.concatenate([np.zeros(1500,np.float32),x]),sr),sr,out,'64k')
if __name__=='__main__':
    C=json.load(open(HERE+'/commons.json'));by={}
    for k,c in C.items():
        clip(os.path.join(sys.argv[1],c['file']),f'{PUB}/zh/{cy(k)}.mp3')
        by.setdefault((c['by'],c['licence'],c['licence_url']),[]).append((k,c['file']))
    rows=''.join('\n      <li>%s (<a href="%s">%s</a>): %s</li>'%(html.escape(b),u,l,' '.join(f'<a href="https://commons.wikimedia.org/wiki/File:{quote(f)}" lang="zh">{k}</a>' for k,f in w)) for (b,l,u),w in sorted(by.items(),key=lambda a:-len(a[1])))
    p=PUB+'/credits.html';s=open(p,encoding='utf8').read()
    s=re.sub(r'<!--COMMONS-->.*?<!--END-->',lambda m:'<!--COMMONS-->'+rows+'\n    <!--END-->',s,flags=re.S);open(p,'w',encoding='utf8').write(s)
    print(len(C),'clips')
