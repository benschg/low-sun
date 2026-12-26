# the exact middle, width and height of the road from Börtji (the fork) by way of Buchen and Lunden to Schiers, from the grey of the land register. begins with the rough line of a route planner (osrm.npy)
from load import *
from scipy.ndimage import gaussian_filter1d as G1
Q0=np.load('osrm.npy');d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q0,axis=0).T))]
at=lambda s:np.c_[np.interp(s,d,Q0[:,0]),np.interp(s,d,Q0[:,1])]
# the planner was sent to a place in a side street of Buchen: this way there and back is left out
a=np.arange(4700,4850,1.);b=np.arange(5150,5300,1.);A=at(a);B=at(b);D=np.hypot(A[:,None,0]-B[None,:,0],A[:,None,1]-B[None,:,1]);i=int(np.flatnonzero(D.min(1)<.6)[0]);j=int(np.argmin(D[i]));print('side trip cut',a[i],b[j])
s=np.r_[np.arange(186,a[i],1.),np.arange(b[j],9400,1.)];Q=at(s)
c=cad()
def grey(x0,y0,x1,y1):
    v=np.array(c[y0:y1,x0:x1]).astype(np.int16);sp=v.max(2)-v.min(2);m=v.mean(2);g=((sp<14)&(m>205)&(m<236)).astype(np.uint8);return cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
# the grey, put together piece by piece round the line only, so that little memory is needed
f='grey.npy'
if not os.path.exists(f):
    g=np.zeros((H,W),np.uint8);seen=set()
    for e,n in Q[::20]:
        X,Y=px(e,n);k=(int(X)//400,int(Y)//400)
        for a_ in(-1,0,1):
            for b_ in(-1,0,1):
                q=(k[0]+a_,k[1]+b_)
                if q in seen or min(q)<0:continue
                seen.add(q);x0,y0=q[0]*400,q[1]*400;p=6;X0,Y0=max(0,x0-p),max(0,y0-p);X1,Y1=min(W,x0+400+p),min(H,y0+400+p)
                if X1<=X0 or Y1<=Y0:continue
                t=grey(X0,Y0,X1,Y1);g[y0:min(H,y0+400),x0:min(W,x0+400)]=t[y0-Y0:y0-Y0+400,x0-X0:x0-X0+400][:H-y0,:W-x0]
    np.save(f,g)
g=np.load(f)
for it in range(5):
    t=np.gradient(G1(Q,3,axis=0),axis=0);t/=np.hypot(*t.T)[:,None];n=np.c_[t[:,1],-t[:,0]]
    u=np.arange(-9,9.01,.25);E=Q[:,None]+n[:,None]*u[None,:,None];X=((E[...,0]-E0)*2).round().astype(int).clip(0,W-1);Y=((TOP-E[...,1])*2).round().astype(int).clip(0,H-1);m=g[Y,X]
    off=np.full(len(Q),np.nan);wd=off.copy()
    for i in range(len(Q)):
        r=m[i];k=np.flatnonzero(r)
        if not len(k):continue
        j=k[np.argmin(abs(u[k]))]
        if abs(u[j])>5:continue
        a=b=j
        while a>0 and r[a-1]:a-=1
        while b<len(r)-1 and r[b+1]:b+=1
        w=u[b]-u[a]+.5
        if w<7.5:off[i]=(u[a]+u[b])/2;wd[i]=w
    ok=~np.isnan(off);S=np.arange(len(Q));print(it,'found',ok.mean().round(3),'off',np.nanpercentile(abs(off),[50,90,99]).round(2),'width',np.nanpercentile(wd,[5,25,50,75,95]))
    miss=np.flatnonzero(~ok);o=np.interp(S,S[ok],off[ok]);med=np.array([np.median(o[max(0,i-5):i+6]) for i in range(len(o))]);o=G1(med,2.5 if it>1 else 4)
    Q=Q+n*o[:,None];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];S2=np.arange(0,d[-1],1.);wd_=np.interp(S2,d[ok],wd[ok]);Q=np.c_[np.interp(S2,d,Q[:,0]),np.interp(S2,d,Q[:,1])]
wm=np.array([np.percentile(wd_[max(0,i-10):i+11],40) for i in range(len(wd_))]);wm=G1(wm,8)
za=h16(*Q.T);zb=h14(*Q.T);print('length',len(Q),'fine heights',(~np.isnan(za)).mean(),'against the coarse ones',np.nanpercentile(abs(za-zb),[50,95,99.5]).round(2));z=np.where(np.isnan(za),zb,za)
np.savez('trace.npz',Q=Q,w=wm,z=z,raw=wd_)
print('not found at',[int(x) for x in miss[::6]][:60])
for i in range(0,len(Q),250):print(i,Q[i].round(1),'w %.1f z %.1f'%(wm[i],z[i]))
