# the exact middle, width and height of the road from the fork below Buchen by way of Josäbodenstrasse to behind Rüti, from the grey of the land register. begins with the rough line of the official road map (ways.json, swissTLM3D), as road.py of the Schiers road does with that of a route planner
from load import *
from scipy.ndimage import gaussian_filter1d as G1
Q=np.concatenate([np.array(w['at'])[(0 if not i else 1):] for i,w in enumerate(json.load(open(HERE+'ways.json')))]);Q=Q[np.r_[True,np.hypot(*np.diff(Q,axis=0).T)>.05]];Q=even(Q)
FROM=9                                         # the lane begins so many metres from the middle of the needle curve it leaves
Q=Q[FROM:];c=cad().astype(np.int16);sp=c.max(2)-c.min(2);m=c.mean(2)
# the soft rim of every black line on white is grey as well: lines of a single pixel are dropped, or the lane seems to be a metre or two wider wherever it runs aslant. then the names and plot numbers written over the grey are closed
g=((sp<14)&(m>205)&(m<236)).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));np.save(HERE+'grey.npy',g)
for it in range(6):
    n=along(np.c_[G1(Q[:,0],3),G1(Q[:,1],3)])[1];u=np.arange(-9,9.01,.25);P=Q[:,None]+n[:,None]*u[None,:,None];X,Y=px(P[...,0],P[...,1]);v=g[Y.round().astype(int).clip(0,H-1),X.round().astype(int).clip(0,W-1)]
    off=np.full(len(Q),np.nan);wd=off.copy()
    for i,r in enumerate(v):
        k=np.flatnonzero(r)
        if not len(k):continue
        j=k[np.argmin(abs(u[k]))]
        if abs(u[j])>5:continue
        a=b=j
        while a>0 and r[a-1]:a-=1
        while b<len(r)-1 and r[b+1]:b+=1
        w=u[b]-u[a]+.5
        if w<7.5:off[i]=(u[a]+u[b])/2;wd[i]=w
    ok=~np.isnan(off);S=np.arange(len(Q));print(it,'found',ok.mean().round(3),'off',np.nanpercentile(abs(off),[50,90,99]).round(2),'width',np.nanpercentile(wd,[5,25,50,75,95]))
    miss=np.flatnonzero(~ok);o=np.interp(S,S[ok],off[ok]);o=G1(np.array([np.median(o[max(0,i-5):i+6]) for i in range(len(o))]),2.5 if it>1 else 4)
    Q=Q+n*o[:,None];d=along(Q)[0];S2=np.arange(0,d[-1],1.);wd=np.interp(S2,d[ok],wd[ok]);Q=np.c_[np.interp(S2,d,Q[:,0]),np.interp(S2,d,Q[:,1])]
w=G1(np.array([np.percentile(wd[max(0,i-10):i+11],40) for i in range(len(wd))]),8)
# heights: the median over the middle metre and a half of the road, of the ground and of what stands on it
n=along(np.c_[G1(Q[:,0],2),G1(Q[:,1],2)])[1];mid=lambda k:np.median([high(k,*(Q+n*u).T) for u in(-.75,-.4,0,.4,.75)],axis=0);zg,zs=mid('alti'),mid('surf')
np.savez(HERE+'trace.npz',Q=Q,w=w,zg=zg,zs=zs,raw=wd)
print('length',len(Q),'not found at',miss.tolist());print('surface less ground on the road',np.percentile(zs-zg,[1,10,50,90,99]).round(2))
for i in range(0,len(Q),25):print(i,Q[i].round(1),'w %.1f ground %.2f surface %.2f'%(w[i],zg[i],zs[i]))
