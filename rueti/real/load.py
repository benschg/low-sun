# the pictures and heights of the corridor from the fork below Buchen down to behind Rüti, all half a metre a pixel, first row in the north. everything in the Swiss grid
import numpy as np,cv2,math,os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__))+'/';ROOT=os.path.normpath(HERE+'../../')+'/';OLD=ROOT+'schiers/real/schiers/';SITE=ROOT+'schiers/site/'
sys.path.insert(1,OLD)                          # kpath.py: the sums of Path in world.js
E0,TOP,E1,BOT=2773050,1201450,2773750,1200250;W,H=(E1-E0)*2,(TOP-BOT)*2
px=lambda e,n:((np.asarray(e)-E0)*2,(TOP-np.asarray(n))*2)
def cad():   # land register. the tiles are 600 x 495 m, counted from E 2774700, N 1202755
    A=np.full((H,W,3),255,np.uint8)
    for c in(-3,-2):
        for r in(2,3,4):
            t=cv2.imread((HERE if r==4 else OLD)+f'raw/cad_{c}_{r}.png')[...,::-1];x=(2774700+600*c-E0)*2;y=(TOP-(1202755-495*r))*2
            a,b,p,q=max(0,x),min(W,x+1200),max(0,y),min(H,y+990);A[p:q,a:b]=t[p-y:q-y,a-x:b-x]
    return A
air=lambda:cv2.imread(HERE+'raw/near.jpg')[...,::-1]
_h={}
def high(kind,e,n):   # height above the sea, bilinear. alti: the ground, cut out under bridges. surf: with bridges, trees and roofs
    if kind not in _h:_h[kind]=np.load(HERE+f'raw/{kind}.npz')['z'].astype(np.float32)/100+700
    X,Y=px(e,n);X=np.float32(np.ravel(X)-.5).reshape(-1,1);Y=np.float32(np.ravel(Y)-.5).reshape(-1,1);return np.concatenate([cv2.remap(_h[kind],X[i:i+30000],Y[i:i+30000],cv2.INTER_LINEAR) for i in range(0,max(1,len(X)),30000)]).reshape(np.shape(e)).astype(float)   # remap takes 32767 at a time
def along(P):   # metres along a line of points, and the direction to its right at each of them
    t=np.gradient(P,axis=0);l=np.hypot(*t.T);return np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))],np.c_[t[:,1]/l,-t[:,0]/l]
def even(P,h=1.):d=along(P)[0];S=np.arange(0,d[-1],h);return np.c_[np.interp(S,d,P[:,0]),np.interp(S,d,P[:,1])]
from kpath import course,path,toEN,toXY,sst,OE,ON,T   # the sums of Path in world.js, in the Swiss grid
def nums(f,name):import re;return json.loads(re.search(r'\b'+name+r'=(\[[^\]]*\])',open(f).read()).group(1))
def schiers():   # the course to Schiers as the game reads it: the first pieces and widths are those of the road to Küblis, the rest its own
    import re;f=ROOT+'schiers/site/run-schiers-course.js';t=open(f).read();n,same=[int(re.search(k+r'=(\d+)',t).group(1)) for k in('SHARED','SAME')];c=course(ROOT+'schiers/site/run-kueblis-course.js');return dict(c,SEGS=c['SEGS'][:2*n]+nums(f,'OWN'),HW=c['HW'][:same//20+1]+nums(f,'WIDE'))
def rueti():     # the course to Rüti in the same way: first that to Schiers, then its own
    import re;f=SITE+'run-rueti-course.js';t=open(f).read();n,same=[int(re.search(k+r'=(\d+)',t).group(1)) for k in('SHARED','SAME')];c=schiers();return dict(c,SEGS=c['SEGS'][:2*n]+nums(f,'OWN'),HW=c['HW'][:same//20+1]+nums(f,'WIDE'))
