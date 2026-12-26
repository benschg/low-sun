# heights and widths for the fitted line (line.py), and the file the game reads: python3 course.py <last metre of the path>
from load import *
from scipy.ndimage import gaussian_filter1d as G1
from scipy.optimize import lsq_linear
from scipy.spatial import cKDTree
C=schiers();P=path(C);B=np.load(HERE+'bends.npz');N0=int(B['N0']);segs=list(map(float,B['segs']));XY=B['XY'];R=B['R'];S0=2+6*N0;SAME=-(-S0//20)*20;L=np.load(HERE+'trace.npz')
END=float(sys.argv[1]);M=int((END-S0)//6);segs=segs[:M];i0=int(S0/.5);za=float(P['z'][i0]);g0=C['SEGS'][2*(N0-1)+1]/1e4;LEAST=.012
# the height of the real road beside every point of the line that was followed. the ground model is cut out under bridges: on this one it still holds the middle of the deck, but nothing to its sides. there the surface model counts, as far as no tree hangs over the road
BRIDGE=(2773352.6,1200855.1);Q=L['Q'];zr=L['zg'].copy();b=int(np.hypot(*(Q-BRIDGE).T).argmin());sl=slice(b-3,b+4);up=L['zs'][sl]-zr[sl];print('bridge: deck less ground model',up.round(2),'height',zr[b].round(2));zr[sl]=np.where(up<3,L['zs'][sl],zr[sl]);e,n=toEN(P['x'],P['y'])
j,k=int(cKDTree(R).query((e[i0],n[i0]))[1]),int(cKDTree(R).query(Q[0])[1]);Z=np.empty(len(R));Z[:j+1]=za+(j-np.arange(j+1))*.5*g0;d=cKDTree(Q).query(R[k:])[1];Z[k:]=zr[d];gap=R[j+1:k];Z[j+1:k]=np.median([high('alti',gap[:,0]+u,gap[:,1]+v) for u,v in((0,0),(.7,0),(-.7,0),(0,.7),(0,-.7))],axis=0)
print('height at the fork: course %.2f, survey %.2f'%(za,float(high('alti',e[i0],n[i0]))))
Zs=G1(Z,14);at=lambda k:int(XY[min(len(XY)-1,(k+1)*12-1)][2]);zt=np.array([Zs[at(k)] for k in range(M)]);raw=np.array([G1(Z,4)[at(k)] for k in range(M)])
# the finish: the last piece that ends before the lowest point of the real road. up to there the road never falls by less than LEAST, behind it it may rise as it really does
F=int(np.argmin(zt[:M]));FINISH=S0+6*(F+1);lo=np.where(np.arange(M)<=F,LEAST,-.13);g=np.empty(M);a=0;W_,T_=160,100;zc=za;gc=g0;WG=float(sys.argv[2]) if len(sys.argv)>2 else 20.
while a<M:   # window by window: heights as near to the survey as a road can be that never kinks
    m=min(W_,M-a);A=np.tril(np.full((m,m),-6.));A[np.diag_indices(m)]=-3.;D=np.eye(m)-np.eye(m,k=-1);dd=np.zeros(m);dd[0]=gc;s=lsq_linear(np.r_[A,D*WG],np.r_[zt[a:a+m]-zc+3*gc,dd*WG],(lo[a:a+m],.30)).x;t=m if a+m>=M else T_
    for q in range(t):v=max(round(float(s[q]),4),float(lo[a+q]));zc-=3*(gc+v);gc=v;g[a+q]=v
    a+=t
z=np.empty(M);zc=za;gc=g0
for q in range(M):zc-=3*(gc+g[q]);gc=g[q];z[q]=zc
off=z-raw;print('height off the survey: median %.2f, 95%% %.2f, worst %.2f / %.2f'%(np.median(abs(off)),np.percentile(abs(off),95),off.min(),off.max()),'over 40 cm at',[(int(S0+6*(k+1)),round(float(off[k]),1)) for k in range(M) if abs(off[k])>.4])
print('steepest %.3f, flattest before the finish %.3f, greatest step %.4f'%(g.max(),g[:F+1].min(),abs(np.diff(np.r_[g0,g])).max()));print('FINISH',FINISH,'at',XY[min(len(XY)-1,(F+1)*12-1)][:2].round(1),'z %.2f'%z[F],'lowest point of the real road %.2f'%zr[950:1100].min(),'END',S0+6*M,'grades from 60 m before it',[(int(S0+6*(k+1)-FINISH),float(g[k])) for k in range(F-10,min(M,F+34))])
# widths: every 20 m, half the asphalt in centimetres, from the grey and its black edge. in the needle curves the real road is wider, and there the grey is counted across the course itself
grey=np.load(HERE+'grey.npy');T_=cKDTree(Q);wt=L['w'];k_=np.r_[C['SEGS'][2*(N0-1)]/1e5,segs];pt=lambda s:min(len(XY)-2,max(1,int(round((s-S0)*2))))
half=lambda s:(wt[T_.query(XY[pt(s)][:2])[1]]+.55)/2
def across(s):
    i=pt(s);e,n=XY[i][:2];dx,dy=XY[i+1][0]-XY[i-1][0],XY[i+1][1]-XY[i-1][1];l=math.hypot(dx,dy);u=np.arange(-6,6.01,.25);X,Y=px(e+u*dy/l,n-u*dx/l);m=grey[Y.round().astype(int).clip(0,H-1),X.round().astype(int).clip(0,W-1)]>0;j=np.flatnonzero(m)
    if not len(j):return 0
    j=j[np.argmin(abs(u[j]))];a=b=j
    while a>0 and m[a-1]:a-=1
    while b<len(m)-1 and m[b+1]:b+=1
    return u[b]-u[a]+.5
bend=lambda s:max(abs(k_[min(len(k_)-1,max(0,int((s+q-S0)/6)))]) for q in(-12,-6,0,6,12));sF=S0+6*M;HW=list(C['HW'][:SAME//20+1]);ROOM=[]
for j in range(len(HW),int(sF//20)+3):
    s=min(j*20,sF);h=float(np.clip(np.median([half(s+q) for q in(-8,-4,0,4,8)]),1.70,2.45))
    if bend(s)>1/16:w=max(across(s+q) for q in(-6,0,6));h=max(h,float(np.clip((w+.5)/2,2.35,2.95)));ROOM.append((s,round(h,2)))
    HW.append(round(h*100))
print('widths from',SAME,HW[SAME//20:]);print('in the tight bends',ROOM)
np.savez(HERE+'profile.npz',z=z,g=g,zt=zt)
json.dump(dict(e=OE,n=ON,shift=0,N0=N0,end=S0+6*M,finish=FINISH,hw=HW,segs=[[6,a,float(b)] for a,b in zip(segs,g)]),open(HERE+'course.json','w'))
c=lambda l:json.dumps([int(v) for v in l],separators=(',',':'))
open(SITE+'run-rueti-course.js','w').write('''// The surveyed line of the road from Tratza to Rüti, true to scale. As far as the needle curve below Buchen it is the road to Schiers, taken over piece by piece (run-schiers-course.js), and that one as far as Börtji the road to Küblis, so that they are one and the same there to the last digit; from there on Josäbodenstrasse, over the stream and down to the lowest point of the road in the hamlet of Rüti. After the land register and the height model of swisstopo
// SHARED: so many pieces of LEN metres are the same as on the way to Schiers. FORK: from this metre on the two differ, SAME: as far as here their widths are the same too
// OWN: what follows: for each piece the bend at its end in hundred-thousandths (1/m, + to the right) and the grade there in ten-thousandths, + downhill: only behind the finish does it rise. WIDE: half the width of the asphalt from SAME on, every 20 m, in centimetres
import {X0,Y0,HEAD,TOPZ,PANZER,LEN,HW as HW0,SEGS as SEGS0} from './run-schiers-course.js';
export {X0,Y0,HEAD,TOPZ,PANZER,LEN};
export const SHARED=%d,FORK=2+SHARED*LEN,SAME=%d;
const WIDE=%s,OWN=%s;
export const HW=[...HW0.slice(0,SAME/20+1),...WIDE],SEGS=[...SEGS0.slice(0,SHARED*2),...OWN];
'''%(N0,SAME,c(HW[SAME//20+1:]),c([v for a,b in zip(segs,g) for v in(round(a*1e5),round(b*1e4))])))
