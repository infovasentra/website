"""Copy finished clips into public/audio/zh (clips already there stay as they are, unless --all), write the readings into mandarin.js and list texts without a clip."""
import glob,json,re,shutil
import os,sys
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');OUT=ROOT+'/public/audio/zh'
os.makedirs(OUT,exist_ok=True)
have=set() if '--all' in sys.argv else set(os.listdir(OUT))
for d in ('mp3','rmp3','hmp3'):  # a native-speaker clip wins over a synthetic one
    for f in glob.glob(f'{WORK}/{d}/*.mp3'):
        if not f.endswith('.tmp.mp3') and os.path.basename(f) not in have:shutil.copyfile(f,OUT+'/'+os.path.basename(f))
p=ROOT+'/public/audio/mandarin.js';s=open(p,encoding='utf8').read();r=json.load(open(WORK+'/readings.json'))
s=re.sub(r'/\*READINGS\*/.*?/\*END\*/',lambda m:'/*READINGS*/'+json.dumps(r,ensure_ascii=False)+'/*END*/',s);open(p,'w',encoding='utf8').write(s)
J=json.load(open(WORK+'/jobs.json'));miss=[e['t'] for e in J if not os.path.exists(f"{OUT}/{e['id']}.mp3")]
print(len(J),'texts,',len(miss),'without a clip',miss[:10])
