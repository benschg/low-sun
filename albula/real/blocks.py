# the blocks that lie beside the road, each by itself, measured in the ground model: ROAD=filisur python3 blocks.py. two minutes. run prep.py first
# the model with its half metres still has every block over a metre in it, as a bump on the slope. what stands higher than the land round it, narrower than eight metres and steep to all sides, is a block, if the picture shows it grey or white, or lying in the shade of a mountain among others that are
# blocks.json: E, N of the middle, how high it stands out, half its length and half its width, which way it lies (degrees from east to north), a few hundred kB. stones.u8, not in git: how much of the ground is stone, 0 to 254, cells of two metres over LAND of frame.json from its top left corner: for what is smaller than a block, and for the colour of the ground between them
import sys
from way import *
from scipy.ndimage import gaussian_filter as GF,label,find_objects,maximum_filter
G=heights('ground');A=air();RG=reg() if 'reg' in globals() else None
REACH=FRAME.get('STONES',{}).get('REACH',330);LOW=FRAME.get('STONES',{}).get('LOW',1650)       # how far from the road blocks are looked for, and above which height at all: below it stand woods and meadows
disk=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));S=800;M=40            # tiles of 400 m with a rim of 20 m
OUT_=[];ST=np.zeros((BH//2,BW//2),np.uint8)
RD=np.fromfile(HERE+'roads.u8',np.uint8).reshape(BH,BW)
def tile(x,y):
    x0,y0,x1,y1=max(0,x-M),max(0,y-M),min(W,x+S+M),min(H,y+S+M);g=np.array(G[y0:y1,x0:x1]).astype(np.float32);ok=np.isfinite(g)
    if ok.mean()<.2:return
    g=np.where(ok,g,np.nanmedian(g));a=np.array(A[y0:y1,x0:x1]).astype(np.float32);l=a.mean(2)
    # the land without its bumps, and how high each stands out of it. the slope itself is taken off before, or the upper edge of every steep place would be a bump
    b=GF(g,14);d=g-b;top=d-cv2.morphologyEx(d,cv2.MORPH_OPEN,disk(8));top=np.maximum(top,0)
    gy,gx=np.gradient(b,.5);sl=np.hypot(gx,gy)
    # grey or white. in the shade everything is dark and blue: there the relief alone has to tell
    gr=a[...,1]-(a[...,0]+a[...,2])/2;grey=(l>95)&(gr<9)&(a[...,0]-a[...,2]<34);dark=(l<52)&(a[...,2]>=a[...,0]-3);grass=(gr>8)&(l>52)
    gs=GF(grey.astype(np.float32),2.);ds=GF(dark.astype(np.float32),2.)
    rough=np.sqrt(GF((g-GF(g,2.5))**2,4.))                                                   # how bumpy the ground is over a few metres
    # paved ground, houses and the banks of the road are no blocks
    e=np.arange(x0,x1)/2+E0;n=TOP-np.arange(y0,y1)/2;ri=((Y1-n)).astype(int).clip(0,BH-1);ci=((e-X0)).astype(int).clip(0,BW-1);pav=cv2.dilate(RD[np.ix_(ri,ci)],np.ones((5,5),np.uint8))>0
    # how much of the ground is stone
    c=np.clip((gs-.25)/.45,0,1)*np.clip((rough-.03)/.06,.25,1);c=np.maximum(c,np.clip((ds-.4)/.4,0,1)*np.clip((rough-.07)/.09,0,1));c[pav|~ok]=0;c=GF(c,1.5)
    Y,X=np.arange(max(y,0),min(H,y+S)),np.arange(max(x,0),min(W,x+S));q=c[Y[0]-y0:Y[-1]+1-y0,X[0]-x0:X[-1]+1-x0];k=q.shape[0]//4*4,q.shape[1]//4*4;q=q[:k[0],:k[1]].reshape(k[0]//4,4,k[1]//4,4).mean((1,3))
    r0=int(Y1-TOP)+Y[0]//2;c0=int(E0-X0)+X[0]//2;ST[r0//2:r0//2+q.shape[0],c0//2:c0//2+q.shape[1]]=np.maximum(ST[r0//2:r0//2+q.shape[0],c0//2:c0//2+q.shape[1]],(q*254).round().astype(np.uint8))
    # the blocks: from their tops down to half their height
    pk=(top==maximum_filter(top,5))&(top>.38)&ok&~pav;yy,xx=np.nonzero(pk);o=np.argsort(-top[yy,xx]);used=np.zeros(top.shape,bool)
    for i in o:
        r,s=yy[i],xx[i];h=top[r,s]
        if used[r,s]:continue
        w=16;u0,v0=max(0,r-w),max(0,s-w);T=top[u0:r+w+1,v0:s+w+1]>h*.5;lab,_=label(T);m=lab==lab[r-u0,s-v0];n_=int(m.sum());twice=used[u0:r+w+1,v0:s+w+1][m].mean()>.12;used[u0:r+w+1,v0:s+w+1]|=m
        if n_<3 or n_>420 or twice:continue
        ry,rx=np.nonzero(m);cy,cx=ry.mean(),rx.mean();C_=np.cov(np.c_[(rx-cx)*.5,-(ry-cy)*.5].T) if n_>3 else np.eye(2)*.1;va,ve=np.linalg.eigh(C_+np.eye(2)*.02);a_,b_=2*np.sqrt(va[1]),2*np.sqrt(va[0])
        if b_>3.4 or a_>5.2 or a_>2.7*b_+.5 or not .36+.10*max(0,b_-1.2)<h/b_<2.6:continue          # a ridge, a swell of the ground or a wall of rock, not a block
        G_=gs[u0:r+w+1,v0:s+w+1][m].mean();D_=ds[u0:r+w+1,v0:s+w+1][m].mean()
        if G_<.34 and not(D_>.5 and rough[r,s]>.12):continue
        ee=E0+(v0+cx+x0+.5)/2;nn=TOP-(u0+cy+y0+.5)/2
        if not(E0+x/2<=ee<E0+(x+S)/2 and TOP-(y+S)/2<nn<=TOP-y/2):continue
        OUT_.append([round(ee,1),round(nn,1),round(float(h),2),round(float(a_),2),round(float(b_),2),int(round(math.degrees(math.atan2(ve[1,1],ve[0,1]))))%180])
if __name__=='__main__':
    for y in range(0,H,S):
        for x in range(0,W,S):
            c=np.array([E0+(x+S/2)/2,TOP-(y+S/2)/2]);d,s=TW.query(c)
            if d>REACH+300 or not (abs(WAY-c)<S/4+REACH).all(1).any():continue
            if ZW[np.flatnonzero((abs(WAY-c)<S/4+REACH).all(1))].max()<LOW:continue
            tile(x,y)
    B=np.array(OUT_);d,s=TW.query(B[:,:2]);k=(d<REACH)&(d>hw(s)+.6+B[:,3]*.8)&(ZW[s]>LOW);B=B[k];d=d[k];s=s[k];o=np.argsort(s,kind='stable');B=B[o];d=d[o]
    json.dump([[*(float(v) for v in b[:5]),int(b[5])] for b in B],open(HERE+'blocks.json','w'),separators=(',',':'));ST.tofile(HERE+'stones.u8')
    print('blocks',len(B),'within 30, 60, 120, 200 m',[int((d<q).sum()) for q in(30,60,120,200)],'height',np.percentile(B[:,2],[5,50,90,99,100]).round(2),'half length',np.percentile(B[:,3],[5,50,90,99,100]).round(2),os.path.getsize(HERE+'blocks.json')//1000,'kB; ground of stone: %d ha'%((ST>127).sum()*4/1e4))
