"""Generate mono 24 kHz PCM from the original BigSoundBank WAVs (0514, 1318)."""
from array import array
from subprocess import check_output
import math,sys
out=array('h')
for src,peaks,before,length in [(sys.argv[1],[111,146,464,500,536,571,680,716,753,789],7,33),
                                (sys.argv[2],[2398,2454,2510,2568,2624,2685,2802,2915],4,26)]:
 data=array('h',check_output(['ffmpeg','-loglevel','error','-i',src,'-af','highpass=f=70','-ar','24000','-ac','1','-f','s16le','-']))
 for peak in peaks:
  start=(peak-before)*240
  samples=data[start:start+length*240]
  scale=min(27500/max(map(abs,samples)),1600/math.sqrt(sum(x*x for x in samples)/len(samples)))
  for i,sample in enumerate(samples):
   fade=min(1,i/240,(len(samples)-1-i)/1200)
   out.append(round(sample*scale*math.sin(math.pi*.5*fade)**2))
open('audio/concrete.pcm','wb').write(out.tobytes())
