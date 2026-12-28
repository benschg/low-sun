# The pictures of a piece, 1024 x 1024, channels as in body_c and body_n (rider/FORM.md), and where each piece of its cloth has gone: WORK/lay.json
# python -I paint.py skin <WORK of T-shirt and jeans> <out, without _c.webp>
# python -I paint.py long <WORK of the piece> <out> <folder with body_c.webp, body_n.webp> <folder of A06> <prefix>     trunk: that of the T-shirt, dot for dot; sleeves from A06, both from the long one
# python -I paint.py tank <WORK> <out> <folder with body_c.webp, body_n.webp>      the trunk of the T-shirt without collar, with a narrow band along neck and armholes
# python -I paint.py button <WORK> <out> <folder of A11> <prefix>      the button shirt on the net of the T-shirt; cloth for a collar that he does not have (piece.py)
# python -I paint.py hoodie <WORK> <out> <folder of A17> <prefix>      sweatshirt cloth from his back, everything else of it our own: ribs, seams, pocket, hood
# python -I paint.py shorts <WORK> <out> <folder of A01> <prefix>
# python -I paint.py chino <WORK> <out> <folder of A14> <prefix>      on the net of the jeans: both men's trousers are laid out alike, to within 25 mm
import sys,json,os,warnings,numpy as np;warnings.simplefilter("ignore")
from PIL import Image,ImageDraw
kind,work,out=sys.argv[1:4];S=1024;rng=np.random.RandomState(11)
lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);enc=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);G=float(lin(np.float64(128/255)))
def freq(a):return np.fft.fftfreq(a.shape[0])[:,None],np.fft.rfftfreq(a.shape[1])[None]
def blur(a,s):y,x=freq(a);return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(x**2+y**2)),s=a.shape).astype(np.float32)
def mblur(a,m,s):w=blur(m.astype(np.float32),s);return blur(a*m,s)/np.maximum(w,1e-4)
def fill(ps,h,w=None):
    m=Image.new('L',(w or h,h));d=ImageDraw.Draw(m)
    for t in ps:d.polygon([tuple(q) for q in t],fill=255,outline=255)
    return np.asarray(m)>0
def grow(m,k):
    m=m.copy()
    for _ in range(k):
        o=m.copy();o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];m=o
    return m
def spread(a,m,k=40):                                               # what no cloth covers takes the colour nearest to it
    a=a.copy();m=m.copy()
    for _ in range(k):
        s=np.zeros_like(a);c=np.zeros(m.shape,np.float32)
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            q=np.roll(m,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*q[...,None];c+=q
        n=~m&(c>0);a[n]=(s/np.maximum(c,1)[...,None])[n];m|=n
    a[~m]=a[m].mean(0);return a
def height(nx,ny,nz,m):
    fy,fx=freq(nx);z=np.maximum(nz,.25);p=np.where(m,-nx/z,0);q=np.where(m,ny/z,0);wx,wy=2j*np.pi*fx,2j*np.pi*fy;d=np.abs(wx)**2+np.abs(wy)**2;H=(np.conj(wx)*np.fft.rfft2(p)+np.conj(wy)*np.fft.rfft2(q))/np.maximum(d,1e-12)*(1-np.exp(-d*(150/6.28)**2));H[0,0]=0;return np.fft.irfft2(H,s=nx.shape).astype(np.float32)
def scaled(a,s):                                                    # smaller, every dot the mean of what it covers
    h,w=round(a.shape[0]*s),round(a.shape[1]*s);return np.stack([np.asarray(Image.fromarray(a[...,k].astype(np.float32),'F').resize((w,h),Image.LANCZOS)) for k in range(a.shape[2])],2)
col=np.zeros((S,S,4),np.float32);rel=np.zeros((S,S,4),np.float32);col[...,:3]=G;col[...,3]=1;rel[...,2]=.86;rel[...,3]=1;have=np.zeros((S,S),bool);lay=[]     # colour as light, relief -1..1
def put(c,r,m,x,y):h,w=m.shape;k=m;col[y:y+h,x:x+w][k]=c[k];rel[y:y+h,x:x+w][k]=r[k];have[y:y+h,x:x+w]|=k
def noise(s,n=S):a=blur(rng.randn(n,n).astype(np.float32),s);return a/a.std()
if kind=='skin':
    K=np.load(f'{work}/bare.npz');new=K['part'][K['T'][:,0]]>1;m=fill(K['uv'][K['T'][new]]*S,S);m2=grow(m,9);R=K['relief'].astype(np.float32)/65535*2-1;u=K['uv']*S;P=K['P_strong'];part=K['part']
    a,b,c,d=noise(44),noise(14),noise(3.8),noise(1.0);base=np.stack([1+.012*a+.010*b,1-.018*a-.016*b,1-.024*a-.020*b],2)*(1+.022*c+.018*d)[...,None]
    def spot(p,r,x=None):                                           # round a place on the body
        q=np.linalg.norm(P-np.array(p),axis=1);i=np.where((q<r*2.4)&(part>1))[0];o=np.zeros((S,S),np.float32);w=o.copy()
        for j in i:X,Y=int(u[j,0]),int(u[j,1]);o[max(Y-1,0):Y+2,max(X-1,0):X+2]=np.exp(-(q[j]/r)**2);w[max(Y-1,0):Y+2,max(X-1,0):X+2]=1
        w=blur(w,6);return blur(o,6)/np.maximum(w,1e-3)*np.clip(w*60,0,1)
    for s in(1,-1):                                                 # knees, shins, ankles redder; shoulders have had sun
        for p,r,k in(((s*.150,-.085,.515),.050,1.),((s*.175,-.060,.30),.055,.45),((s*.205,-.010,.10),.05,.6),((s*.20,-.02,1.43),.09,.5),((s*.115,-.13,1.262),.013,2.2)):e=spot(p,r)*k;base*=1+np.stack([.03*e,-.09*e,-.09*e],2)
    ph=noise(1.0)*.35+noise(2.0)*.5;gx,gy=np.gradient(ph,axis=1),-np.gradient(ph,axis=0)
    # short hairs on shin and calf: fine dark strokes downwards, sparse
    h=np.zeros((S,S),np.float32);dr=Image.new('L',(S,S));D=ImageDraw.Draw(dr);z=np.zeros((S,S),np.float32)
    legs=np.where(part==3)[0];zz=P[legs][:,2];use=legs[(zz>.13)&(zz<.62)];pick=rng.choice(use,2600)
    for j in pick:x,y=u[j]+rng.uniform(-5,5,2);t=rng.uniform(-.7,.7);l=rng.uniform(3,7);D.line([(x,y),(x+np.sin(t)*l,y+np.cos(t)*l)],fill=int(rng.uniform(90,200)),width=1)
    h=blur(np.asarray(dr).astype(np.float32)/255,.45);base*=(1-.34*h)[...,None]*np.array([1,1.0,1.02])
    col[...,:3]=np.where(m2[...,None],np.clip(base*G,0,1),G);have=m2;rel[...,0]=np.where(m2,R[...,0]-gx*.05,0);rel[...,1]=np.where(m2,R[...,1]-gy*.05,0);rel[...,2]=.58+.05*np.clip(b,-2,2)+.045*np.clip(c,-2,2)
else:
    D=np.load(f'{work}/cut_{"shirt" if kind in("long","tank","button","buttonlong","hoodie") else "pants"}.npz');U=D['uv'].copy();U[:,1]=1-U[:,1];piece=D['piece'];C2=2048
    tga=lambda f_,pre,n:np.asarray(Image.open(f'{f_}/{pre}_{n}.tga').convert('RGB')).astype(np.float32)/255
if kind in('long','tank'):
    body,src,pre=(sys.argv[4:7]+[None]*2)[:3];s=.655;c0=np.asarray(Image.open(body+'/body_c.webp')).astype(np.float32)/255;n0=np.asarray(Image.open(body+'/body_n.webp')).astype(np.float32)/255
    x0,y0,x1,y1=715,168,1333,1722;a=np.concatenate([lin(c0[y0:y1,x0:x1,:3]),c0[y0:y1,x0:x1,3:]],2);r=n0[y0:y1,x0:x1].copy();r[...,:2]=(r[...,:2]*255-128)/127;m0=fill(U[D['tuv'][piece==0]]*C2,C2)[y0:y1,x0:x1];m=grow(m0,14)
    if kind=='tank':
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);q=np.hypot((xx-1024)/1.18,(yy-978)/.90)
        k=(np.clip((104-q)/8,0,1))[...,None];up=np.arange(y1-y0)+190;up=np.minimum(up,y1-y0-1);a=a*(1-k)+a[up]*k;r=r*(1-k)+r[up]*k   # collar and its seam: plain grain from the chest
        T_=D['tuv'];e_=np.sort(np.concatenate([D['T'][:,[0,1]],D['T'][:,[1,2]],D['T'][:,[2,0]]]),1);eu=np.concatenate([T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]]);_,iv,cn=np.unique(e_,axis=0,return_inverse=True,return_counts=True);nm=[str(x) for x in D['rims']];o=cn[iv.ravel()]==1;o&=~(D['rim'][e_]==nm.index('hem')).any(1);seg=U[eu[o]]*C2-[x0,y0]   # the edges of neck and armholes
        d=np.full(m.shape,99.,np.float32);near=np.zeros(m.shape,np.float32)
        for A_,B_ in seg:
            lo=np.maximum(np.floor(np.minimum(A_,B_))-26,0).astype(int);hi=np.ceil(np.maximum(A_,B_)).astype(int)+27;w=(slice(lo[1],hi[1]),slice(lo[0],hi[0]));px,py=xx[w]-x0,yy[w]-y0;e=B_-A_;t=np.clip(((px-A_[0])*e[0]+(py-A_[1])*e[1])/(e@e+1e-9),0,1);d[w]=np.minimum(d[w],np.hypot(px-A_[0]-t*e[0],py-A_[1]-t*e[1]))
        d=np.where(m0,d,0);ay,ax=np.gradient(np.minimum(blur(d,1.),40));W_=11.5;sm=np.exp(-((d-W_)/1.7)**2);gv=(d-W_)/1.7*sm*.42-np.exp(-((d-1.5)/2.6)**2)*.30*0;st=np.exp(-((d-W_-4.5)/1.0)**2)*.5   # the groove where the band is sewn on, a line of stitches beside it
        r[...,0]=r[...,0]*(1-.5*sm)+gv*ax;r[...,1]=r[...,1]*(1-.5*sm)-gv*ay;a[...,:3]*=(1-.20*sm-.05*st)[...,None]
    a,r,m=scaled(a,s),scaled(r,s),scaled(m[...,None].astype(np.float32),s)[...,0]>.5;put(a,r,m,4,4);lay.append(dict(box=[x0,y0],to=[4,4],s=s,mirror=False));gs=np.log(np.maximum(a[...,0][m],1e-3)).std()
    if kind=='tank':x0=None
if kind=='long':
    # the sleeve. shade from the relief, grain from the photograph, as atlas.py does it
    x0,y0,x1,y1=1470,930,2042,1703;C=tga(src,pre,'body_color')[y0:y1,x0:x1];N=tga(src,pre,'body_normal')[y0:y1,x0:x1]*2-1;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6);m0=fill(U[D['tuv'][piece==2]]*C2-[x0,y0],y1-y0,x1-x0);m=grow(m0,14)
    L=np.log(np.maximum(lin(C)@np.array([.2126,.7152,.0722],np.float32),.002));gr=np.clip(L-mblur(L,m,5),-.35,.35);nx,ny=N[...,0].copy(),N[...,1].copy()
    yy=np.mgrid[y0:y1,x0:x1][0];cuff=np.clip((yy-1592)/10,0,1)       # below the seam of the cuff everything stays
    for q in(nx,ny):w=mblur(q,m,4.5);q-=(.42*(1-cuff)*w)
    h=height(nx,ny,N[...,2],m);hol=(np.clip((mblur(h,m,9)-h)/2.2,-1,1)*.6+np.clip((mblur(h,m,26)-h)/7,-1,1)*.4)*.55
    # the same sleeve as on the T-shirt at the top: plain below the armhole, with our seam along it
    top=m0&~np.roll(m0,1,0)&(yy<1230);py,px=np.where(top);iy,ix=np.where(m&(yy<1260));arm=np.full(m.shape,99.,np.float32)
    for i in range(0,len(iy),20000):b=slice(i,i+20000);arm[iy[b],ix[b]]=np.sqrt((iy[b,None].astype(np.float32)-py[None])**2+(ix[b,None].astype(np.float32)-px[None])**2).min(1)
    k=np.clip((arm-14)/60,0,1);nx*=k;ny*=k;hol*=k;sm=np.exp(-((arm-13)/1.6)**2)*grow(m0,1);ay,ax=np.gradient(np.minimum(arm,40));gv=(arm-13)/1.6*sm*.30;nx+=gv*ax;ny-=gv*ay
    gr*=min(1.,.115/max(gr[m0].std(),1e-6));v=np.exp(gr*.62-hol*.13)*(1-.10*sm)*(1-.05*np.exp(-((yy-1602)/3.)**2));a=np.dstack([np.clip(v*G,0,1)]*3+[np.ones_like(v)]).astype(np.float32);r=np.dstack([nx,ny,np.full_like(nx,.88),np.clip(1-np.maximum(hol,0)*.75,0,1)]).astype(np.float32)
    a,r,ms=scaled(a,s),scaled(r,s),scaled(grow(m0,1)[...,None].astype(np.float32),s)[...,0]>.5;h_,w_=ms.shape;X=4+round((1333-715)*s)+8;put(a,r,ms,X,4);lay.append(dict(box=[2048-x1,y0],to=[X,4+h_+3],s=s,mirror=False));R=r[:,::-1].copy();R[...,0]*=-1;put(a[:,::-1],R,ms[:,::-1],X,4+h_+3);lay.append(dict(box=[x0,y0],to=[X,4],s=s,mirror=False));print('grain: trunk',round(float(gs),3),'sleeve',round(float(np.log(np.maximum(a[...,0][ms],1e-3)).std()),3),'ends at',X+w_,4+2*h_+3)
# ---------- cloth of a small plain piece of a photograph, and what is sewn into it: for the hoodie and the long button shirt
def patches(p,e):                                                   # p: a piece of it, e: how wide its edges are laid over each other. laid down in patches, so that nothing repeats
    k=np.linspace(0,1,e)[:,None,None];p[:e]=p[:e]*np.sqrt(k)+p[-e:]*np.sqrt(1-k);p=p[:-e];k=k[:,:,0][None];k=k.reshape(1,e,1);p[:,:e]=p[:,:e]*np.sqrt(k)+p[:,-e:]*np.sqrt(1-k);p=p[:,:-e]
    h_,w_=p.shape[:2];A=np.zeros((S,S,3),np.float32);w2=np.zeros((S,S),np.float32)
    for i in range(10):                                             # laid over each other in patches, so that nothing repeats
        w=np.exp(3.2*noise(26))[...,None];o,q_=rng.randint(0,p.shape[0]),rng.randint(0,p.shape[1]);A+=w*np.roll(np.tile(p,(S//p.shape[0]+2,S//p.shape[1]+2,1)),(o,q_),(0,1))[:S,:S];w2+=w[...,0]**2
    return A/np.sqrt(w2)[...,None]
gx=lambda a:np.gradient(a,axis=1);gy=lambda a:np.gradient(a,axis=0)
def groove(d,at,w,k,m=1.):                                      # a seam where d (dots) is at: the cloth goes down to it on both sides
    global v,nx,ny
    q=(d-at)/w;sm=np.exp(-q*q)*m;nx=nx-q*sm*k*gx(d);ny=ny+q*sm*k*gy(d);v=v-.30*k*sm
def stitch(d,at,along,m=1.):                                    # a line of stitches, each 3 mm
    global v,nx,ny
    q=np.exp(-((d-at)/.75)**2)*m;v=v+(.30*(np.sin(along*2*np.pi/2.9)>-.1)-.17)*q;nx=nx+(d-at)*q*.35*gx(d);ny=ny-(d-at)*q*.35*gy(d)
def armhole(m2,M2,row,xx,yy,X):                                     # how far each dot of the sleeve lies from the seam at its top, along the exact outline
    tq=D['tuv'][piece==2];e_=np.sort(np.concatenate([tq[:,[0,1]],tq[:,[1,2]],tq[:,[2,0]]]),1);e_,ct=np.unique(e_,axis=0,return_counts=True);e_=e_[ct==1];q_=(U[e_]*C2-sleeve[:2])*s+[X,4];q_=q_[(q_[...,1].mean(1)<300*s*1.02)&(np.abs(q_[:,1,0]-q_[:,0,0])>.35*np.abs(q_[:,1,1]-q_[:,0,1]))]
    line=np.concatenate([q_[:,0]*(1-k)+q_[:,1]*k for k in np.linspace(0,1,24)]);py,px=line[:,1].astype(np.float32),line[:,0].astype(np.float32);iy,ix=np.where(M2&(row<330));arm=np.full((S,S),99.,np.float32)
    for i in range(0,len(iy),6000):b=slice(i,i+6000);arm[iy[b],ix[b]]=np.sqrt((iy[b,None].astype(np.float32)-py[None])**2+(ix[b,None].astype(np.float32)-px[None])**2).min(1)
    arm=np.where(m2,arm,np.where(arm<20,-arm,99))
    return arm
if kind in('button','buttonlong'):
    src,pre=sys.argv[4:6];s=.655;C=tga(src,pre,'body_color');N=tga(src,pre,'body_normal')*2-1;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6)
    BUT=((1006,1178),(1003,1279),(999,1380),(997.5,1485),(999.5,1584),(1137,1185));horn=np.mean([lin(C[int(y)-3:int(y)+4,int(x)-3:int(x)+4]).reshape(-1,3).mean(0) for x,y in BUT],0);horn=horn*(.30/(horn@np.array([.2126,.7152,.0722])))
    for bx,by,dx,dy in((1000,1081,0,30),*((x,y,0,30) for x,y in BUT[:5]),(*BUT[5],24,2)):   # his buttons go out: ours are made of points (piece.py). the first one our neckline would cut through
        bx,by=int(bx),int(by);i,j=np.mgrid[by-15:by+16,bx-15:bx+16];k=np.clip((13-np.hypot(j-bx,i-by))/3,0,1)[...,None]
        for a in(C,N):a[i,j]=a[i,j]*(1-k)+a[i+dy,j+dx]*k
    T_=D['tuv'];e_=np.sort(np.concatenate([D['T'][:,[0,1]],D['T'][:,[1,2]],D['T'][:,[2,0]]]),1);eu=np.concatenate([T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]]);_,iv,cn=np.unique(e_,axis=0,return_inverse=True,return_counts=True);nm=[str(x) for x in D['rims']];o=(cn[iv.ravel()]==1)&(D['rim'][e_]==nm.index('neck_open')).all(1);seg=U[eu[o]]*C2
    CUFF=np.array([(0,1200),(55,1188),(125,1170),(220,1149),(300,1147),(390,1163),(450,1178),(530,1189),(600,1200)],float)   # where his sleeve ends, dots from its outer side: laid straight along our hem
    for p,(x0,y0,x1,y1,X,Y) in enumerate(((715,168,1333,1722,4,4),(6,895,578,1152,417,4),(1469,895,2041,1152,417,180))):
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32)
        if p:
            e=np.interp(xx if p==1 else 2048-xx,*CUFF.T)-2;ys=yy+(e-1137)*np.clip((yy-1000)/137,0,1.1);ys=np.clip(ys,0,2046);iy=np.floor(ys).astype(int);fy=(ys-iy)[...,None];ix=xx.astype(int);c,n=(a[iy,ix]*(1-fy)+a[iy+1,ix]*fy for a in(C,N))
        else:c,n=C[y0:y1,x0:x1],N[y0:y1,x0:x1]
        if p and kind=='buttonlong':m0=np.zeros((y1-y0,x1-x0),bool);m0[60:230,60:510]=True   # only a piece of plain cloth is taken from it, for the long sleeves and the collar
        else:m0=fill(U[D['tuv'][piece==p]]*C2-[x0,y0],y1-y0,x1-x0)
        m=grow(m0,14);lum=lin(c)@np.array([.2126,.7152,.0722],np.float32);but=np.zeros(m.shape,bool)
        for bx,by in BUT if p==0 else():but|=np.hypot(xx-bx,yy-by)<5.2
        L=np.log(np.maximum(lum,.004));nb=~grow(but,3)&m;L0=np.median(L[m0&nb]);g1,g2=mblur(L,nb,3.),mblur(L,nb,26);fine=np.clip(L-g1,-.6,.6);mid=np.clip(g1-g2,-.35,.35);
        bk=np.zeros(m.shape,np.float32) if p else np.clip((838-yy)/16,0,1)*np.clip((np.minimum(np.abs(xx-(872+6*np.sin((yy-250)/90))),np.abs(xx-1171))-12)/8,0,1)*np.clip((xx-754)/8,0,1)   # his back is full of sharp creases: only the weave stays, and the seams
        fine=fine*(1-bk)+np.clip(L-mblur(L,nb,1.6),-.12,.12)*bk;v=fine*.9+mid*(.42-.34*bk)+np.clip(g2-L0,-.5,.5)*.16   # the wide light and dark are folds of the man who was photographed
        nx,ny=n[...,0].copy(),n[...,1].copy()
        for q in(nx,ny):
            for z,k in((5,.50),(14,.65)):q-=k*mblur(q,m,z)
            if p==0:w=mblur(q,m,2.6);q-=w*(1-1/(1+(w/.10)**2))*.85*(1-np.clip((yy-1130)/40,0,1)*np.exp(-((xx-1150)/110)**4))   # no hard creases of his: ours lie elsewhere. (the pocket keeps its edges)
            q-=bk*mblur(q,m,1.4)*.94
        h=height(nx,ny,n[...,2],m);hol=np.clip((mblur(h,m,7)-h)/2.2,-1,1)
        # seams: the hem 13 mm above the edge, a fine one along the open neck
        if p==0:
            d=np.full(m.shape,99.,np.float32)
            for A_,B_ in seg-[x0,y0]:
                lo=np.maximum(np.floor(np.minimum(A_,B_))-20,0).astype(int);hi=np.ceil(np.maximum(A_,B_)).astype(int)+21;w=(slice(lo[1],hi[1]),slice(lo[0],hi[0]));px,py=xx[w]-x0,yy[w]-y0;e=B_-A_;t=np.clip(((px-A_[0])*e[0]+(py-A_[1])*e[1])/(e@e+1e-9),0,1);d[w]=np.minimum(d[w],np.hypot(px-A_[0]-t*e[0],py-A_[1]-t*e[1]))
            for a,W_,k in((np.where(m0,d,0),6.5,.8),(np.minimum(yy-185,1702-yy),14.5,1.)):
                sm=np.exp(-((a-W_)/1.6)**2)*k;ay,ax=np.gradient(np.clip(blur(a,.8),-20,40));gv=(a-W_)/1.6*sm*.40;nx=nx*(1-.4*sm)+gv*ax;ny=ny*(1-.4*sm)-gv*ay;v-=.16*sm-.10*np.exp(-((a-W_-1.5)/.9)**2)*(np.sin((xx+yy)*2*np.pi/5.)>-.2)*k
            # the band with the buttons: it lies on the cloth under it, and is stitched along both sides. and what the buttons and the pocket throw on the cloth
            xl=np.interp(yy,[1040,1085,1180,1280,1340,1570,1620,1720],[996,995,988,985,981.5,981.5,991,997.5]);xr=np.interp(yy,[1040,1080,1180,1280,1380,1490,1570,1665,1720],[1032,1027,1024,1020,1018.5,1017,1016.5,1025,1032]);on=np.clip((yy-1092)/8,0,1);dl,dr=xx-xl,xr-xx
            q=on*np.exp(-(dl/1.9)**2);nx=nx*(1-.5*q)-.50*q;v-=.50*on*np.where(dl<0,np.exp(-(dl/4.5)**2),0)+.10*on*np.exp(-((dl-1)/1.5)**2);q=on*np.exp(-(dr/1.6)**2);nx+=dr/1.6*q*.35;v-=.22*q
            for d_ in(dl,dr):q=on*np.exp(-((d_-6.2)/1.4)**2);nx=nx-np.where(d_ is dl,1,-1)*(d_-6.2)/1.4*q*.22;v+=q*(.34*(np.sin(yy*2*np.pi/4.6)>-.1)-.24)
            for bx,by in BUT:q=np.hypot(xx-bx+1.2,yy-by-1.5);v-=.42*np.exp(-(np.maximum(q-5.6,0)/2.6)**2)
        g=np.clip(np.exp(v*.75)*G,0,.95);a=np.dstack([g]*3+[np.ones_like(g)]).astype(np.float32);r=np.dstack([nx,ny,np.full_like(nx,.84),np.clip(1-np.maximum(hol,0)*.7,0,1)]).astype(np.float32)
        if but.any():
            a[but,:3]=horn*.8               # under ours, for somebody far off
            a[but,3]=0;r[but,2]=.36
        if p==1:pa,pr=a[1000-y0:1088-y0,114:434].copy(),r[1000-y0:1088-y0,114:434]*[.5,.5,1,1]
        if p and kind=='buttonlong':break
        a,r,ms=scaled(a,s),scaled(r,s),scaled(grow(m0,1)[...,None].astype(np.float32),s)[...,0]>.5;put(a,r,ms,X,Y);lay.append(dict(box=[x0,y0],to=[X,Y],s=s,mirror=False))
    spots=[list(q) for q in BUT];CX,CY,PX,PY=417,360,850,395
    if kind=='buttonlong':                                          # its sleeves, one picture for both: the same cloth, sewn in with a felled seam. a cuff of doubled cloth that lies on the sleeve, closed with a button. above it a slit with its band and a second button, and two pleats
        sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from sets import SETS as SE_
        w=np.dstack([np.log(np.maximum(pa[...,0],.01)/G),pr[...,0],pr[...,1]]);w=w-np.dstack([blur(w[...,k],4) for k in range(3)]);w0=np.median(np.abs(w),(0,1))*1.48;w=scaled((np.tanh(w/w0/2)*w0*2).astype(np.float32),s);A=patches(w,8);yy,xx=np.mgrid[:S,:S].astype(np.float32);v=A[...,0]+.018*noise(20);nx=A[...,1]+.014*noise(9);ny=A[...,2]+.014*noise(9)
        sleeve=sl=(1470,930);X=417;m2=fill((U[D['tuv'][piece==2]]*C2-sl)*s+[X,4],S);M2=grow(m2,9)&(xx>X-4)&(yy<516);row=(yy-4)/s;c=(SE_['BUTTONLONG']['cuff']-930-row)*s;e=(1694-930-row)*s;arm=armhole(m2,M2,row,xx,yy,X);groove(arm,1.0,1.5,.55,M2);stitch(arm,4.6,xx+yy,M2&(row<320))
        xs=X+(1822-1470)*s;xe=xs+9.5;cu=np.clip(.5-c,0,1)*M2;q=np.exp(-(c/1.25)**2)*M2;ny=ny*(1-.6*q)+.58*q;v=v-M2*np.where(c>0,.36*np.exp(-(c/3.2)**2),0)+.05*cu;stitch(-c,3.4,xx,M2);stitch(e,3.2,xx,M2)
        d=xx-xe;q=np.exp(-(d/1.25)**2)*cu;nx=nx*(1-.6*q)+.58*q;v=v-cu*np.where(d>0,.40*np.exp(-(d/3.2)**2),0);stitch(-d,3.2,yy,cu)
        top=76.;h_=7.4;up=M2*np.clip(c,0,1)*np.clip(top+h_-c+.5,0,1);d=h_-np.maximum(np.abs(xx-xs),np.abs(xx-xs)*.7+(c-top)*.9);q=np.exp(-(d/1.2)**2)*up;nx=nx+q*.5*np.sign(xx-xs)*(np.abs(gx(d))>.3);ny=ny-q*.45*(np.abs(gy(d))>.3);v=v-up*(.30*np.where(d<0,np.exp(-(d/2.6)**2),0));stitch(d,2.7,xx+yy,up)
        for x_ in(xs-21,xs-33):d=xx-x_;q=np.exp(-np.maximum(c,0)/24)*np.clip(c,0,1)*M2;nx=nx+(np.exp(-((d+1.6)/1.7)**2)-.7*np.exp(-((d-1.8)/1.7)**2))*.42*q;v=v-.30*np.exp(-((d+.5)/1.6)**2)*q
        B2=[(xe-7.6,4+(1667-930)*s),(xs,4+(SE_['BUTTONLONG']['cuff']-930)*s-42)]
        for x_,y_ in B2:q=np.hypot(xx-x_+.8,yy-y_-1);v=v-.42*np.exp(-(np.maximum(q-3.8,0)/1.8)**2)
        g=np.clip(np.exp(v*.75)*G,0,.95);put(np.dstack([g]*3+[np.ones_like(g)]).astype(np.float32),np.dstack([nx,ny,np.full_like(nx,.84),np.clip(1-np.maximum(-v,0)*.7,.6,1)]).astype(np.float32),M2,0,0);lay+=[dict(box=list(sl),to=[X,4],s=s),dict(box=[2048-2042,930],to=[X,4],s=s,mirror=True)]
        for x_,y_ in B2:x_=1470+(x_-X)/s;y_=930+(y_-4)/s;spots+=[[x_,y_],[2048-x_,y_]]
        CY,PX,PY=520,850,556
    # one button for all of them: horn, a rim, four holes and the thread through them
    yy,xx=np.mgrid[:52,:52].astype(np.float32);R_=20.;x,y=(xx-26)/R_,(yy-26)/R_;q=np.hypot(x,y);hole=np.exp(-((np.hypot(np.abs(x)-.21,np.abs(y)-.21)/.085)**4));th=np.exp(-((np.minimum(np.abs(x-y),np.abs(x+y))/.075)**4))*(np.maximum(np.abs(x),np.abs(y))<.21);w=(1+.10*np.sin(x*7+y*3+np.sin(y*9))-.22*np.exp(-((q-.60)/.07)**2)+.10*np.exp(-((q-.84)/.12)**2))*(1-.88*hole)*np.where(q>1.03,.55,1)
    a=np.dstack([*(np.clip(horn[k]*1.15*w,0,.8)*(1-th)+.10*th for k in range(3)),np.zeros_like(q)]).astype(np.float32);put(a,np.dstack([q*0,q*0,q*0+.30,np.clip(1-.6*hole-.3*np.exp(-((q-.60)/.09)**2),0,1)]).astype(np.float32),np.ones(q.shape,bool),PX-26,PY-26);lay.append(dict(buttons=[[round(float(z),1) for z in q_] for q_ in spots],patch=[PX,PY,R_]))
    # the collar: plain cloth of the sleeve, stitched 5 mm from its edge
    x0,y0,x1,y1=CX,CY,CX+396,CY+70;w_,h_=x1-x0,y1-y0;a,r=scaled(np.concatenate([pa,pa[:,::-1]],1),s)[:h_-6],scaled(np.concatenate([pr,pr[:,::-1]*[-1,1,1,1]],1),s)[:h_-6];a=np.concatenate([a,a[::-1]],0)[:h_,:w_];r=np.concatenate([r,r[::-1]*[1,-1,1,1]],0)[:h_,:w_];yy,xx=np.mgrid[:h_,:w_].astype(np.float32);d=np.minimum(np.minimum(xx-4,w_-5-xx),(h_-5)-yy);W_=3.7;sm=np.exp(-((d-W_)/1.1)**2);ay,ax=np.gradient(d);gv=(d-W_)/1.1*sm*.42;r[...,0]+=gv*ax;r[...,1]-=gv*ay;a[...,:3]*=(1-.15*sm+.10*np.exp(-((d-W_-1.2)/.7)**2)*(np.sin((xx+yy)*2*np.pi/3.4)>-.2))[...,None];put(a.astype(np.float32),r.astype(np.float32),np.ones((h_,w_),bool),x0,y0);lay.append(dict(collar=[x0+4,y0+4,x1-5,y1-5]))
POCKET=dict(top=1462,low=1640,wide=(108,182),turn=1592)               # the pouch in front, dots of the picture: upper and lower edge, half its width at both, from where on its sides go straight down. piece.py makes it stand off
if kind=='hoodie':
    src,pre=sys.argv[4:6];s=.655;C=lin(tga(src,pre,'body_color')[122:446,742:1206])@np.array([.2126,.7152,.0722],np.float32);N=tga(src,pre,'body_normal')[122:446,742:1206]*2-1;L=np.log(np.maximum(C,.01));p=np.dstack([L-blur(L,4.2),N[...,0]-blur(N[...,0],1.8),N[...,1]-blur(N[...,1],1.8)]);p=np.tanh(p/(2.*p.std((0,1))))[12:-12,12:-12];p=scaled(p,s);h_,w_=p.shape[:2];e=26   # his grey melange, without all that is wider than a thread
    A=patches(p,e)
    A*=np.array([.125/A[...,0].std(),.055/A[...,1].std(),.055/A[...,2].std()],np.float32);yy,xx=np.mgrid[:S,:S].astype(np.float32);v=A[...,0]+.020*noise(20)+.018*noise(6);nx=A[...,1]+.016*noise(9);ny=A[...,2]+.016*noise(9)
    def ribs(m,x,period):
        global v,nx,ny
        a=2*np.pi*x/period;v=v*(1-.45*m)+m*(.085*np.sin(a)-.05);nx=nx*(1-.5*m)+m*.48*np.cos(a);ny=ny*(1-.5*m)
    def pucker(d,m):                                                # small folds where the wide cloth is gathered into the narrow band
        global v,nx
        a=rng.randn(S,S).astype(np.float32);fy,fx=freq(a);a=np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*np.pi**2*((13*fy)**2+(2.6*fx)**2)),s=a.shape);a/=a.std();k=np.where(d>0,np.exp(-d/15),0)*m;nx=nx+gx(a)*.42*k;v=v+a*.030*k
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from sets import SETS as SE
    H=SE['HOODIE'];sleeve=(1470,930,2042,1703);X=4+round(618*s)+8;m0=fill((U[D['tuv'][piece==0]]*C2-[715,168])*s+4,S);m2=fill((U[D['tuv'][piece==2]]*C2-sleeve[:2])*s+[X,4],S);M0=grow(m0,9)&(xx<X-3);M2=grow(m2,9)&(xx>X-4)&(yy<516);row=(yy-4)/s
    t=np.where(row+168>1000,H['band'][0]-row-168,row+168-H['band'][1])*s;c=(H['cuff']-930-row)*s                                  # dots above the seam of band and cuff
    along=np.abs(xx-4-309*s);one=np.ones((S,S),np.float32)
    for d,m in((t,M0*one),(c,M2*one)):ribs(m*np.clip(.5-d/2,0,1),xx,5.3);pucker(d-1,m);groove(d,0,1.5,.75,m);stitch(d,4.6,xx,m)
    # the seam of the armhole, on the sleeve's side
    arm=armhole(m2,M2,row,xx,yy,X);groove(arm,1.0,1.5,.6,M2);stitch(arm,5.0,xx+yy,M2&(row<320))
    lay+=[dict(box=[715,168],to=[4,4],s=s),dict(box=[1470,930],to=[X,4],s=s),dict(box=[2048-2042,930],to=[X,4],s=s,mirror=True)]
    # the hood: laid out flat, the edge round the face above. one seam over the head
    x0,y0,x1,y1=X,516,1020,862;k=750.;cx=(x0+x1)/2;MH=(xx>=x0-2)&(xx<=x1+2)&(yy>=y0-2)&(yy<=y1+2);q=np.abs(xx-cx);groove(q+3*(q<.5),1.2,1.5,.6,MH);stitch(q,5.4,yy,MH);groove(yy-y0,21,1.4,.55,MH);stitch(yy-y0,18,xx,MH);lay.append(dict(hood=[cx,y0,k]))
    # the pocket: its slanting sides are open and hemmed
    P_=POCKET;x0,y0=X,874;cx=x0+P_['wide'][1]*s+6;MP=(xx>=x0-2)&(xx<=cx*2-x0+2)&(yy>=y0-3)&(yy<=1021);r_=(yy-y0)/s+P_['top'];w=np.interp(r_,[P_['top'],P_['turn'],P_['low']],[P_['wide'][0],P_['wide'][1],P_['wide'][1]])*s;d=(w-np.abs(xx-cx));sl=(P_['wide'][1]-P_['wide'][0])/(P_['turn']-P_['top']);d=np.where(r_<P_['turn'],d/np.hypot(1,sl),d);groove(yy-y0,4.5,1.3,.4,MP);stitch(yy-y0,3.2,xx,MP);op=MP*np.clip((P_['turn']-4-r_)/3,0,1);groove(d,15,1.3,.45,op);stitch(d,13.4,yy,op);stitch(d,3.2,yy,MP*np.clip((r_-P_['turn'])/3,0,1));lay.append(dict(pocket=[cx,y0,s],**P_))
    v=v-MP*(.16*np.exp(-np.maximum(d,0)/5)+.10*np.exp(-np.maximum(yy-y0,0)/5))
    # and its shadow on the cloth behind it, deep where the hands go in
    r_=row+168;w=np.interp(r_,[P_['top'],P_['turn'],P_['low']],[P_['wide'][0],P_['wide'][1],P_['wide'][1]])*s;q=np.where(r_<P_['turn'],(along-w)/np.hypot(1,sl),along-w);o_=np.maximum(q,(P_['top']-r_)*s);slot=np.clip((P_['turn']-r_)/8,0,1)*np.clip((r_-P_['top'])/8,0,1);on=M0&(r_>P_['top']-40)&(r_<H['band'][0]-4);v=v-on*(.30+.45*slot)*np.where(o_>0,np.exp(-o_/(3.5+2.5*slot)),1.)
    have=M0|M2|MH|MP;g=np.clip(np.exp(v*.95)*G,0,.95);col[...,:3]=np.where(have[...,None],g[...,None],G);rel[...,0]=nx*have;rel[...,1]=ny*have;rel[...,2]=.93;rel[...,3]=np.clip(1-np.maximum(-v,0)*.8,.6,1);x0=None;print('grain',round(float(v[M0].std()),3))
if kind in('shorts','chino'):
    src,pre=sys.argv[4:6];C=tga(src,pre,'body_color');N=tga(src,pre,'body_normal')*2-1;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6);s=.9;x=4
    if kind=='chino':                                               # nothing of metal or horn: buttons and rivets get the cloth beside them, the ends of belt loops and buckle that of 1 to 2 cm below
        for a in(C,N):
            a[58:79]=a[79:100][::-1]*([1,1,1] if a is C else [1,-1,1])
            for x_,y_,q in((174.5,122.5,13),(294.5,188,10),(1876.5,121,13),(1769,185.5,10)):
                i,j=np.mgrid[int(y_)-q-3:int(y_)+q+4,int(x_)-q-3:int(x_)+q+4];k=np.clip((q-np.hypot(j-x_,i-y_))/2.5,0,1)[...,None];d=2*q+6;a[i,j]=a[i,j]*(1-k)+a[i+(d if q>11 else 0),j+(0 if q>11 else d)]*k
    for p,x0 in((0,6),(1,1484)):
        y0,x1,y1=(44,x0+558,496) if kind=='shorts' else(50,x0+558,862);c=C[y0:y1,x0:x1];n=N[y0:y1,x0:x1];m0=fill(U[D['tuv'][piece==p]]*C2-[x0,y0],y1-y0,x1-x0);m=grow(m0,14);yy,xx=np.mgrid[y0:y1,x0:x1]
        lum=lin(c)@np.array([.2126,.7152,.0722],np.float32);but=np.hypot(xx-(184 if p==0 else 1862),yy-(114.6 if p==0 else 108))<(8.5 if kind=='shorts' else 0)   # the button of the back pocket keeps its colour
        L=np.log(np.maximum(lum,.01));Lp=np.where(but,L[m0].mean(),L);w=mblur(Lp,m,16);v=Lp-w+(w-Lp[m0].mean())*.30;nx,ny=n[...,0].copy(),n[...,1].copy()   # the wide light and dark of the photograph are folds of the man who was photographed
        if kind=='chino':                                           # the net is stretched at the inside of the knee: a ladder of stitches there becomes a dark, ribbed patch. plain cloth instead, with a fine seam on the cut; the stitches of the side seam half as strong
            l,r_=((15,552.6),(1494.6,2032))[p];a,b=xx-l,r_-xx;in_=np.clip((yy-195)/30,0,1)*np.clip((833-yy)/5,0,1);ss=np.interp(yy[:,0],*((( 75,190,350,460,520,600,690,780,850),(275,295,309,315,312,297,278,280,293)) if p==0 else((80,190,250,440,520,600,700,780,840),(1786,1770,1774,1770,1774,1783,1780,1774,1766))))[:,None]
            k=1-in_*(1-.12-.88*np.minimum(np.clip((a-(14 if p==0 else 23))/8,0,1),np.clip((b-7)/6,0,1)));k*=1-.5*np.clip((13-np.abs(xx-ss))/4,0,1);v=(v-(w-Lp[m0].mean())*.30)*k+(w-Lp[m0].mean())*.30;nx*=k;ny*=k;e=np.minimum(a,b);sm=in_*np.exp(-(e/1.6)**2);v-=.16*sm;nx+=np.where(a<b,1,-1)*.22*sm*np.clip(e/1.6,-1,1)
        for q in(nx,ny):w=mblur(q,m,5);q-=.45*w
        h=height(nx,ny,n[...,2],m);hol=np.clip((mblur(h,m,7)-h)/2.2,-1,1);g=np.clip(np.exp(v*.62)*G,0,.95);a=np.dstack([g]*3+[np.ones_like(g)]).astype(np.float32);a[but,:3]=lin(c)[but];a[but,3]=0;r=np.dstack([nx,ny,np.full_like(nx,.84),np.clip(1-np.maximum(hol,0)*.7,0,1)]).astype(np.float32);r[but,2]=.4
        a,r,ms=scaled(a,s),scaled(r,s),scaled(grow(m0,1)[...,None].astype(np.float32),s)[...,0]>.5;put(a,r,ms,x,4);lay.append(dict(box=[x0,y0],to=[x,4],s=s,mirror=False));x+=ms.shape[1]+4
    if kind=='shorts':                                              # one sock for both feet: ribs all round, a wider band at the top. its own colour, nobody dyes it
        x0,y0,x1,y1=8,430,1016,1016;yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);u=(xx-x0)/(x1-x0);t=(yy-y0)/(y1-y0);n=96;ph=u*2*np.pi*n;w=np.sin(ph);k=np.where(t<.13,1.,.62)*np.clip(t/.012,0,1);seam=np.exp(-((t-.13)/.006)**2);g=noise(1.2)[y0:y1,x0:x1];v=.74*(1+.030*w*k+.018*g-.10*seam);a=np.dstack([v,v*.985,v*.945,np.zeros_like(v)]).astype(np.float32)
        r=np.dstack([.40*np.cos(ph)*k,.25*(t-.13)/.006*seam+.05*g,np.full_like(v,.92),1-.20*np.clip(-w,0,1)*k]).astype(np.float32);put(a,r,np.ones(v.shape,bool),x0,y0);lay.append(dict(sock=[x0,y0,x1,y1]))
a=spread(col,have);r=spread(rel,have);l=np.sqrt(np.maximum(1,(r[...,0]**2+r[...,1]**2)/.98));r[...,:2]/=l[...,None];q=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8);os.makedirs(os.path.dirname(out),exist_ok=True)
Image.fromarray(np.dstack([q(enc(np.clip(a[...,:3],0,1))),q(a[...,3])]),'RGBA').save(out+'_c.webp',quality=88,exact=True,method=6);n=np.dstack([np.clip(np.round(r[...,:2]*127+128),0,255).astype(np.uint8),q(r[...,2:])]);Image.fromarray(n,'RGBA').save(out+'_n.webp',quality=90,exact=True,method=6);json.dump(lay,open(f'{work}/{"lay" if kind!="skin" else "lay_skin"}.json','w'));print(kind,[os.path.getsize(out+x)//1024 for x in('_c.webp','_n.webp')],'KB')
