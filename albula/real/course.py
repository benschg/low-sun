# heights and widths for the bends of line.py, and the file the game reads, site/run-<road>-course.js: ROAD=lapunt python3 course.py
from load import *
from kpath import toXY,HERE,COURSE,F
from scipy.ndimage import gaussian_filter1d as G1
from scipy.optimize import lsq_linear
B=np.load(HERE+'bends.npz');segs=[float(v) for v in B['segs']];x0,y0,head=B['start'];XY=np.r_[[[x0,y0]],B['XY'][:,:2]];L=np.load(HERE+'trace.npz');M=len(segs);LEN=6;END=2+LEN*M   # XY: the course every half metre from metre 2 on
FLAT=(.012,.004)             # the road falls by this much at least, as far as the finish, and behind it, unless the real one falls less or climbs: then as little as that one does over some fifty metres
d=np.r_[0,np.cumsum(np.hypot(*np.diff(L['Q'],axis=0).T))];S=np.arange(0,d[-1],.25);Q=np.c_[np.interp(S,d,L['Q'][:,0]),np.interp(S,d,L['Q'][:,1])];Zs=G1(np.interp(S,d,L['z']),26)   # the survey, softened over some six metres
J=np.empty(len(XY),int);j=8                       # the place of the surveyed middle beside every place of the course
for i,p in enumerate(XY):lo=max(0,j-12);j=lo+int(np.argmin(((Q[lo:j+24]-p)**2).sum(1)));J[i]=j
E=XY[np.r_[1:len(XY),len(XY)-1]]-XY[np.r_[0,0:len(XY)-1]];E/=np.hypot(*E.T)[:,None];off=((XY-Q[J])*np.c_[E[:,1],-E[:,0]]).sum(1);m=np.round(S[J]).astype(int).clip(0,len(L['w'])-1)   # off: how far the course runs to the right of the middle, m: the metre of the survey
real=-np.gradient(G1(np.interp(S,d,L['z']),60),.25)[J]
def least(s):s=np.asarray(s);return np.minimum(np.where(s<F['FINISH']+30,*FLAT),real[np.clip(((s-2)*2).astype(int),0,len(real)-1)]-.004)
# grades at the ends of the pieces: as near to the survey as a road can be that never kinks and climbs only where the real one does. a window of 160 pieces goes down the road, a hundred of them are kept. the first two metres fall like the end of the first piece, as the game has it
zt=Zs[J[12::12]][:M];TOPZ=round(float(Zs[J[0]]),2);g=np.empty(M);a=0;WG=40.;zc=TOPZ;gc=None
while a<M:
    n=min(160,M-a);A=np.tril(np.full((n,n),-6.));A[np.diag_indices(n)]=-3.;D=np.eye(n)-np.eye(n,k=-1);lo=least(2+LEN*(a+np.arange(n)+1));b=zt[a:a+n]-zc;v=np.zeros(n);q=n if a+n>=M else 100
    if gc is None:A[:,0]-=3.;D=D[1:];v=v[1:]
    else:b=b+3*gc;v[0]=gc
    s=lsq_linear(np.r_[A,D*WG],np.r_[b,v*WG],(lo,.30)).x
    for k in range(q):w=round(float(s[k]),4);gc=w if gc is None else gc;zc-=3*(gc+w);gc=w;g[a+k]=w
    a+=q
z=TOPZ-np.cumsum(3*(np.r_[g[0],g[:-1]]+g));dz=z-zt
# half widths every 20 metres, by what lies on both sides of the course itself. on the open road half the width without lay-bys and mouths of side streets, or more where both sides are wider than that for a while. in the tight bends, where the real road is wider, half of all its asphalt, between 2.35 and 4 m, but at most half a metre beyond its nearer edge: the course turns no tighter than nine metres, the real road does, so it runs up to a metre beside the middle there
# BY_EYE: from, to, half width where shade of trees or a paved yard beside the road deceives the measuring, read off the strips (strips.py)
BY_EYE=eye('half')
k=np.r_[0,np.repeat(segs,12)];l=np.where(L['src'][m]==1,off-L['L'][m],np.nan);r=np.where(L['src'][m]==1,L['R'][m]-off,np.nan);both=L['R'][m]-L['L'][m];HW=[];TIGHT=[]
for s in range(0,END+40,20):
    i=min(len(XY)-1,max(0,int((s-2)*2)));q=slice(max(0,i-16),i+17);h=L['w'][m[i]]/2;v=np.minimum(l,r)[q];v=v[np.isfinite(v)]
    if len(v)>16:h=max(h,min(float(np.median(v)),3.6))
    h=max(h,1.45)
    if abs(k[max(0,i-24):i+25]).max()>1/16:low=np.minimum(off-L['L'][m],L['R'][m]-off)[max(0,i-10):i+11];h=float(np.clip(min(max(L['w'][m[i]],np.median(both[q]))/2,np.percentile(low,20)+.5),2.35,4.));TIGHT.append((s,round(float(h),2)))
    for a,b,v in BY_EYE:h=v if a<=s<=b else h
    HW.append(round(h*100))
np.savez(HERE+'profile.npz',z=z,g=g,zt=zt,J=J,off=off,m=m,HW=HW);X0,Y0=toXY(x0,y0);c=lambda v:json.dumps([int(q) for q in v],separators=(',',':'))
open(COURSE,'w').write('''// The surveyed line of the road from the Albula pass, 2312 m, down to %s in Graubünden, true to scale. After the aerial picture, the land register and the height models of swisstopo. Written by albula/real/course.py, which has the numbers of the first line from albula/%s/frame.json
// TURN: how far this world is turned against the compass, degrees. BASE: so many metres above the sea lies height 0 of it
// SEGS: pieces of LEN metres; for each the bend at its end in hundred-thousandths (1/m, + to the right) and the grade there in ten-thousandths. HW: half the width of the asphalt every 20 m, in centimetres
export const TURN=%d,BASE=%d,START=%d,FINISH=%d;
export const X0=%.3f,Y0=%.3f,LEN=%d,HEAD=%.5f,TOPZ=%.2f,HW=%s,SEGS=%s;
'''%(F['title'],NAME,F['TURN'],F['BASE'],F['START'],F['FINISH'],X0,Y0,LEN,head,TOPZ,c(HW),c([v for a,b in zip(segs,g) for v in(round(a*1e5),round(b*1e4))])))
print('pieces',M,'end',END,'height off the survey: median %.2f, 95 %% %.2f, worst %.2f / %.2f'%(np.median(abs(dz)),np.percentile(abs(dz),95),dz.min(),dz.max()),'steepest %.3f, flattest before the finish %.3f, greatest step %.4f'%(g.max(),g[:(F['FINISH']-2)//6].min(),abs(np.diff(g)).max()))
flat=[2+LEN*(i+1) for i in range(M) if g[i]<=float(least(np.array(2.+LEN*(i+1))))+1e-6 and 2+LEN*(i+1)<F['FINISH']+30];print('held at the least fall at',flat);print('heights over 0.15 m off at',[(2+LEN*(i+1),round(float(dz[i]),2)) for i in range(M) if abs(dz[i])>.15])
print('widths %.2f to %.2f m, tight bends'%(min(HW)/50,max(HW)/50),TIGHT)
