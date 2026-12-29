# the shouts of the people on foot for the game: <main folder>/.tools/voice/env/bin/python life/voices/into_game.py [who:take ...]
# takes what is ticked "in the game" in the voice recorder (site/assets/voice/walk_<who>-<line>-<take>.wav, the newest of each line) and writes site/assets/shout_<who>_<1 to 3>.mp3
# who:take: that take of all three lines instead, from the recordings themselves, ticked or not (to try it out). needs numpy, scipy, lameenc
import json,pathlib,subprocess,sys,numpy as np,lameenc
from scipy.io import wavfile
from scipy.signal import resample_poly
ROOT=pathlib.Path(__file__).resolve().parents[2];OUT=ROOT/'site/assets';LINES=['ahead','ahead2','after'];SR=24000;PEAK=.9
TAKES=pathlib.Path(subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=ROOT,capture_output=True,text=True,check=True).stdout.strip()).parent/'voice-takes'
want=dict(a.split(':') for a in sys.argv[1:]);left=[]
for who in('anna','vreni','ueli','reto'):
    for i,l in enumerate(LINES):
        a,b=0,None
        if who in want:
            w=next(w for w in json.loads((TAKES/'list.json').read_text())['cast'] if w['id']=='walk_'+who);t=next(t for c in w['cues'] if c['id']==l for t in c['takes'] if t['n']==int(want[who]));f=TAKES/(t['raw']+'.wav');a,b=t['e']['a'],t['e']['b']
        else:
            fs=sorted((OUT/'voice').glob(f'walk_{who}-{l}-*.wav'),key=lambda f:int(f.stem.split('-')[2]))
            if not fs:left.append(f'{who} {i+1}');continue
            f=fs[-1]
        r,x=wavfile.read(f);x=x[int(a*r):b and int(b*r)]/32768;x=resample_poly(x,SR,r);n=int(.003*SR);x[:n]*=np.linspace(0,1,n);n=int(.04*SR);x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2;x*=PEAK/abs(x).max()
        e=lameenc.Encoder();e.set_bit_rate(64);e.set_in_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence();q=bytes(e.encode((x*32767).astype('<i2').tobytes())+e.flush());o=OUT/f'shout_{who}_{i+1}.mp3';o.write_bytes(q);print(f'{o.name:20} {len(x)/SR:.2f} s  {len(q)} bytes  from {f.name}')
if left:print('nothing ticked, left as it was:',', '.join(left))
