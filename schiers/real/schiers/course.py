# heights and widths for the fitted line (line.py), and the file the game reads
import json,sys
from load import *
from kpath import course,path,toEN,toXY,sst,OE,ON
from scipy.ndimage import gaussian_filter1d as G1
from scipy.optimize import lsq_linear
from scipy.spatial import cKDTree
C=course('/home/claude/schiers/site/run-kueblis-course.js');P=path(C);B=np.load('bends.npz');N0=int(B['N0']);segs=list(map(float,B['segs']));XY=B['XY'];R,Z=B['R'],B['Z'];S0=2+6*N0
END=float(sys.argv[1]) if len(sys.argv)>1 else S0+6*len(segs);M=int((END-S0)//6);segs=segs[:M]
i0=int(S0/.5);za=float(P['z'][i0]);g0=C['SEGS'][2*(N0-1)+1]/1e4
# the height the survey gives under the end of every piece, softened a little
Zs=G1(Z,14);zt=np.array([Zs[int(XY[min(len(XY)-1,(k+1)*12-1)][2])] for k in range(M)])
# grades at the ends of the pieces: heights as near to the survey as a road can be that never climbs (a hundredth and a bit at least) and never kinks
A=np.zeros((M,M));b=np.zeros(M)
for k in range(M):
    b[k]=zt[k]-za+6*g0/2;A[k,:k]=-6.;A[k,k]=-3.
D=np.eye(M)-np.eye(M,k=-1);d=np.zeros(M);d[0]=g0;WG=60.
g=np.empty(M);a=0;W_,T_=160,100;zc=za;gc=g0
while a<M:   # window by window
    m=min(W_,M-a);AA=np.tril(np.full((m,m),-6.));AA[np.diag_indices(m)]=-3.;bb=zt[a:a+m]-zc+3*gc;DD=np.eye(m)-np.eye(m,k=-1);dd=np.zeros(m);dd[0]=gc
    s=lsq_linear(np.r_[AA,DD*WG],np.r_[bb,dd*WG],(.012,.30)).x;t=m if a+m>=M else T_
    for k in range(t):v=round(float(s[k]),4);zc-=3*(gc+v);gc=v;g[a+k]=v
    a+=t
z=np.empty(M);zc=za;gc=g0
for k in range(M):zc-=3*(gc+g[k]);gc=g[k];z[k]=zc
off=z-zt;print('height off the survey: median %.2f, 95%% %.2f, worst %.2f / %.2f'%(np.median(abs(off)),np.percentile(abs(off),95),off.min(),off.max()),'over a metre at',[(int(S0+6*(k+1)),round(float(off[k]),1)) for k in range(0,M,5) if abs(off[k])>1]);print('steepest %.3f flattest %.3f, greatest step %.4f'%(g.max(),g.min(),abs(np.diff(np.r_[g0,g])).max()))
# widths: every 20 m, half the asphalt in centimetres. in the needle curves the real road is wider, and there the grey is counted across the course itself
grey=np.load('grey.npy',mmap_mode='r');T=cKDTree(np.load('trace.npz')['Q']);wt=np.load('trace.npz')['w'];k_=np.r_[C['SEGS'][2*(N0-1)]/1e5,segs]
def half(s):
    q=XY[min(len(XY)-1,max(0,int(round((s-S0)*2))))];return (wt[T.query(q[:2])[1]]+.55)/2
def across(s):
    i=min(len(XY)-2,max(1,int(round((s-S0)*2))));e,n=XY[i][:2];dx,dy=XY[i+1][0]-XY[i-1][0],XY[i+1][1]-XY[i-1][1];l=math.hypot(dx,dy);u=np.arange(-6,6.01,.25);X=((e+u*dy/l-E0)*2).round().astype(int);Y=((TOP-n+u*dx/l)*2).round().astype(int);m=grey[Y,X]>0;j=np.flatnonzero(m)
    if not len(j):return 0
    j=j[np.argmin(abs(u[j]))];a=b=j
    while a>0 and m[a-1]:a-=1
    while b<len(m)-1 and m[b+1]:b+=1
    return u[b]-u[a]+.5
bend=lambda s:max(abs(k_[min(len(k_)-1,max(0,int((s+q-S0)/6)))]) for q in(-12,-6,0,6,12))
sF=S0+6*M;HW=list(C['HW'][:S0//20+1]);ROOM=[]
for j in range(len(HW),int(sF//20)+3):
    s=min(j*20,sF);h=np.median([half(s+q) for q in(-8,-4,0,4,8)]);kb=bend(s);up=S0<=s and XY[min(len(XY)-1,int((s-S0)*2))][1]>0
    lo,hi=(1.70,2.45) if s<6745 else (2.15,3.6)
    h=float(np.clip(h,lo,hi))
    if kb>1/16:w=max(across(s+q) for q in(-6,0,6));h=max(h,float(np.clip((w+.5)/2,2.35,2.95)));ROOM.append((s,round(h,2)))
    HW.append(round(h*100))
HW[111]=212;HW[112]=290;HW[113]=235;HW[114]=182   # the needle curve at the fork: shared as far as 2200, then wide, since two streets meet there
print('widths',HW[108:]);print('in the needle curves',len(ROOM),ROOM[:4])
np.savez('profile.npz',z=z,g=g,zt=zt)
json.dump(dict(e=OE,n=ON,shift=0,N0=N0,end=S0+6*M,hw=HW,segs=[[6,a,float(b)] for a,b in zip(segs,g)]),open('course.json','w'))
c=lambda l:json.dumps([int(v) for v in l],separators=(',',':'))
open('/home/claude/schiers/site/run-schiers-course.js','w').write('''// The surveyed line of the road from Tratza to Schiers, true to scale. As far as the fork at Börtji it is the road to Küblis, taken over piece by piece (run-kueblis-course.js), so that the two are one and the same there to the last digit; from there on Nuoiserstrasse, Plattiserstrasse, Buchnerstrasse and Lundnerstrasse, by way of Buchen and Lunden down to the edge of Schiers. After the land register and the height model of swisstopo
// SHARED: so many pieces of LEN metres are the same. FORK: from this metre on the two differ, SAME: as far as here their widths are the same too
// OWN: what follows: for each piece the bend at its end in hundred-thousandths (1/m, + to the right) and the grade there in ten-thousandths. WIDE: half the width of the asphalt from SAME on, every 20 m, in centimetres
import {X0,Y0,HEAD,TOPZ,PANZER,LEN,HW as HW0,SEGS as SEGS0} from './run-kueblis-course.js';
export {X0,Y0,HEAD,TOPZ,PANZER,LEN};
export const SHARED=%d,FORK=2+SHARED*LEN,SAME=%d;
const WIDE=%s,OWN=%s;
export const HW=[...HW0.slice(0,SAME/20+1),...WIDE],SEGS=[...SEGS0.slice(0,SHARED*2),...OWN];
'''%(N0,(S0//20)*20,c(HW[S0//20+1:]),c([v for a,b in zip(segs,g) for v in(round(a*1e5),round(b*1e4))])))
