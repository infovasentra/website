"""The synthetic Mandarin voice (Kokoro 82M v1.1-zh), the listener that checks it (SenseVoice) and the trimming."""
import os
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
import onnxruntime as o,numpy as np,re,warnings;warnings.filterwarnings('ignore')
K=WORK+'/kokoro-multi-lang-v1_1/'
tok={}
for l in open(K+'tokens.txt',encoding='utf8'):
    l=l.rstrip('\n'); a,b=l.rsplit(' ',1); tok[a if a else ' ']=int(b)
V=np.fromfile(K+'voices.bin',dtype=np.float32).reshape(103,510,256)
def sess(n=4):
    so=o.SessionOptions();so.intra_op_num_threads=n;return o.InferenceSession(WORK+'/dur.onnx',so)
def asr():
    import sherpa_onnx as so
    d=WORK+'/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/'
    return so.OfflineRecognizer.from_sense_voice(model=d+'model.int8.onnx',tokens=d+'tokens.txt',num_threads=2,language='zh',use_itn=False)
def hear(r,w):
    st=r.create_stream();st.accept_waveform(24000,w);r.decode_stream(st);return st.result.text
def synthd(s,ph,vid,speed=1.0,si=None):
    ch=[c for c in ph if c in tok];ids=[tok[c] for c in ch]
    a,d=s.run([s.get_outputs()[0].name,'/Clip_output_0'],{'tokens':np.array([[0]+ids+[0]],dtype=np.int64),'style':V[vid,min(si or len(ids),509)][None],'speed':np.array([speed],dtype=np.float32)})
    return a.squeeze(),d.squeeze(),['^']+ch+['$']

CUTS=(-3.5,-3,-4.2,-2.5,-5,-2)
def clean(w,d,cut=CUTS[0],sr=24000):
    """Drop the stray sound the model makes before the first syllable. `cut` is in model frames
    (25 ms) from where the model says speech starts; too late clips soft starts such as sh, x, w."""
    x=w[max(0,int((float(d[0])+cut)*600)):].copy()
    h=120;n=len(x)//h;en=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));on=np.where(en>max(.006,.02*en.max()))[0]
    x=x[:min(len(x),(on[-1]+1)*h+int(.05*sr))]
    f=int(.02*sr);x[:f]*=np.linspace(0,1,f);f=int(.04*sr);x[-f:]*=np.linspace(1,0,f)
    return np.concatenate([np.zeros(int(.05*sr),np.float32),x,np.zeros(int(.12*sr),np.float32)]).astype(np.float32)
