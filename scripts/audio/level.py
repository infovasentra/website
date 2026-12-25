"""Same loudness for every clip, then MP3."""
import numpy as np,subprocess
def level(x,sr,target=.17):
    h=int(sr*.02);n=len(x)//h;e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));a=e[e>.15*e.max()]
    y=x*(target/np.sqrt((a**2).mean()))
    # smooth limiter: keep the peaks under -1 dB without distorting the voice
    c=.89;pk=np.abs(y);from_=np.maximum(1,pk/c);w=int(sr*.004)
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    return (y/uniform_filter1d(maximum_filter1d(from_,2*w+1),w)).clip(-.98,.98).astype(np.float32)
def mp3(x,sr,out,br):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a',br,'-map_metadata','-1','-id3v2_version','0','-write_xing','0',out],input=x.astype(np.float32).tobytes(),check=True)
