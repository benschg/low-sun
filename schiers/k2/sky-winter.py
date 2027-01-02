# site/assets/sky-winter.jpg, the sky of a clear cold day for the winter rides: a few long thin streaks of ice cloud, combed by the wind. drawn, not photographed. python3 sky-winter.py [out=<file>] (numpy, pillow)
# The picture goes once round the horizon, from there at the bottom to straight overhead at the top (y: the root of the height), and says how much brighter than the soft sky it is there: 128 is as it is, 85 more is twice as bright (fsSky in site/shaders.js)
# The streaks lie on a level HIGH km up and are seen from below, so overhead they are wide and run together towards the horizon, where they lie flat, as real ones do. seed: another draw of them, wind: from where to where they run, much: how bright they are
import sys,os,numpy as np
from PIL import Image
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);OUT=A.get('out',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../site/assets/sky-winter.jpg'))
W,H,FINE=4096,640,5;HIGH=8.;WIND=np.radians(float(A.get('wind',62)));SEED=int(A.get('seed',31));sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
R=np.random.default_rng(SEED);T=R.random((512,512)).astype(np.float32)
def noise(x,y):   # smooth, 0 to 1, repeats after 512
    i,j=np.floor(x),np.floor(y);u,v=x-i,y-j;u,v=u*u*u*(u*(u*6-15)+10),v*v*v*(v*(v*6-15)+10);i,j=i.astype(int)&511,j.astype(int)&511;p,q=(i+1)&511,(j+1)&511;return (T[j,i]*(1-u)+T[j,p]*u)*(1-v)+(T[q,i]*(1-u)+T[q,p]*u)*v
o=np.zeros((H,W,3));az=(np.arange(W)+.5)/W*2*np.pi
for r in range(H):
    s=0
    for f in range(FINE):   # low down a row takes in many kilometres
        el=np.pi/2*(1-(r+(f+.5)/FINE)/H)**2
        if el<np.radians(2.5):continue
        d=HIGH/np.tan(el);x,y=d*np.sin(az),d*np.cos(az);a,b=x*np.sin(WIND)+y*np.cos(WIND)+300,x*np.cos(WIND)-y*np.sin(WIND)+300   # along the wind and across it
        b=b+5.*(noise(a/34,b/30)-.5)+1.3*(noise(a/11+7,b/9)-.5)   # they are not ruled: long bows
        w=np.minimum(1,1.6*d/90);k=lambda l:1-sst(.12,.5,w*.35/l)   # threads finer than a dot are left out
        bank=sst(.60,.80,.72*noise(a/30+3,b/9+50)+.28*noise(a/13,b/4+9));thread=.50*noise(a/22,b/1.5)+.30*(.5+(noise(a/12+31,b/.62)-.5)*k(.62))+.20*(.5+(noise(a/6+77,b/.27)-.5)*k(.27))
        s=s+bank*sst(.40,.78,thread)*sst(np.radians(3),np.radians(8),el)*(1-.75*sst(np.radians(24),np.radians(60),el))   # overhead less: nobody looks there, and it would only be seen in what mirrors it
    s=s/FINE;e=np.pi/2*(1-(r+.5)/H)**2;t=1-np.exp(-max(0,e-.03)*1.9);blue=np.array([.44,.58,.88])*(1-t)+np.array([.085,.20,.52])*t   # they are white: before the deep blue overhead that is more than lower down, and more in red than in blue
    o[r]=np.log2(1+float(A.get('much',.2))*s[:,None]*np.array([1.,1.,1.02])/blue)/3 if np.ndim(s) else 0
Image.fromarray((128+255*o).round().clip(0,255).astype(np.uint8)).save(OUT,quality=88,optimize=True,subsampling=2);print(OUT,os.path.getsize(OUT)//1000,'kB, streaks on %.0f %% of the sky'%(100*(o.max(2)>.02).mean()),'brightest',(128+255*o.max((0,1))).round())
