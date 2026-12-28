# The two pictures of the clothed body, 2048 x 2048: colour (grey for what is dyed; alpha: how far the wardrobe's colour goes in) and relief (R G normal, B roughness, A small hollows). The clothes keep the places they have in the source, dot for dot; arms, neck and the colours of the shoes stand where the source has its own arms and shoes.
# ../.venv/bin/python -I atlas.py <folder with the source's _color _normal _specular .tga> <prefix> <WORK> <shoe .glb>[,<second shoe .glb>] <out folder>
import sys,json,os,numpy as np
from PIL import Image
src,pre,work,shoe,out=sys.argv[1:6];S=2048
im=lambda n:np.asarray(Image.open(f'{src}/{pre}_{n}.tga').convert('RGB')).astype(np.float32)/255
C,N,G=im('color'),im('normal')*2-1,im('specular').mean(2)
lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);enc=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
fy=np.fft.fftfreq(S)[:,None];fx=np.fft.rfftfreq(S)[None]
def blur(a,s):return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(fx**2+fy**2)),s=(S,S)).astype(np.float32)
def mblur(a,m,s):w=blur(m.astype(np.float32),s);return blur(a*m,s)/np.maximum(w,1e-4)
lum=lin(C)@np.array([.2126,.7152,.0722],np.float32)
def fill(ps):                                                       # triangles of the pictures' places, as a mask
    from PIL import ImageDraw
    m=Image.new('L',(S,S));d=ImageDraw.Draw(m)
    for t in ps:d.polygon([tuple(q) for q in t],fill=255,outline=255)
    return np.asarray(m)>0
def cut(n):D=np.load(f'{work}/cut_{n}.npz');u=D['uv'].copy();u[:,1]=1-u[:,1];return fill(u[D['tuv']]*S)
def grow(m,k):
    m=m.copy()
    for _ in range(k):
        o=m.copy();o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];m=o
    return m
def height(n,m):                                                    # the height that belongs to a relief, waves longer than about 150 dots left out
    nz=np.maximum(n[...,2],.25);p=np.where(m,-n[...,0]/nz,0);q=np.where(m,n[...,1]/nz,0);wx,wy=2j*np.pi*fx,2j*np.pi*fy;d=np.abs(wx)**2+np.abs(wy)**2;H=(np.conj(wx)*np.fft.rfft2(p)+np.conj(wy)*np.fft.rfft2(q))/np.maximum(d,1e-12)*(1-np.exp(-d*(150/6.28)**2));H[0,0]=0;return np.fft.irfft2(H,s=(S,S)).astype(np.float32)
shirt,pants=cut('shirt'),cut('pants');col=np.zeros((S,S,4),np.float32);col[...,:3]=.5;col[...,3]=1;rel=np.zeros((S,S,4),np.float32);rel[...,2]=.85;rel[...,3]=1
nn=N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6);rng=np.random.RandomState(7)
# ---------- shirt. the shade is worked out from the relief alone, the grain of the cloth is that of the photograph; where something is printed on it, grain from a plain place
m=grow(shirt,16);h=height(nn,m);hol=np.clip((mblur(h,m,9)-h)/2.2,-1,1)*.6+np.clip((mblur(h,m,26)-h)/7,-1,1)*.4
L=np.log(np.maximum(lum,.002));grain=L-mblur(L,m,5);grain=np.clip(grain,-.35,.35)
prints=[(860,1040,1250,1420),(1080,1540,1317,1704)]                 # x0 y0 x1 y1: the face with its words, the corner with its words
free=(770,1430,1070,1530)
bad=np.zeros((S,S),np.float32)
for x0,y0,x1,y1 in prints:bad[y0:y1,x0:x1]=1
# side edges of the shirt: the source has a crooked seam painted there
yy,xx=np.mgrid[0:S,0:S];tor=shirt&(xx>700)&(xx<1350);edge=np.zeros((S,S),bool);edge[:,731:757]=1;edge[:,1291:1318]=1;edge&=(yy>1150)|(yy<700)
def quilt(a,box,b=26):                                              # more of the same grain: small patches from one place, laid over each other softly
    x0,y0,x1,y1=box;o=np.zeros((S,S),np.float32);w=o.copy();g=np.hanning(2*b+2)[1:-1];g=np.outer(g,g)
    for y in range(0,S-2*b,b):
        for x in range(0,S-2*b,b):
            if not (m[y:y+2*b,x:x+2*b]).any():continue
            i,j=rng.randint(y0,y1-2*b),rng.randint(x0,x1-2*b);o[y:y+2*b,x:x+2*b]+=a[i:i+2*b,j:j+2*b]*g;w[y:y+2*b,x:x+2*b]+=g**2
    return o/np.sqrt(np.maximum(w,1e-6))
def strokes(ls,w):                                                  # soft lines with a pen of this width
    from PIL import ImageDraw
    i=Image.new('L',(S,S));d=ImageDraw.Draw(i)
    for l in ls:d.line(l,fill=255,width=w,joint='curve')
    return np.asarray(i)>0
odd=strokes([[(776,186),(765,212),(757,282)],[(916,360),(905,420)],[(750,362),(918,388)]],15)   # three crooked lines painted near the hem of the back
grain-=.8*mblur(grain,m,1.8);edge|=odd
# the sleeves: the source has them crumpled below the armhole, painted in light and in relief, and an arm that is lifted squeezes that together. plain cloth instead, and a seam of our own that runs along the armhole
slv=m&(yy>850)&(yy<1112)&((xx<600)|(xx>1440));isl=shirt&(yy>850)&(yy<1190)&((xx<600)|(xx>1440));top=isl&~np.roll(isl,1,0)&(yy<1090);py,px_=np.where(top);arm=np.full((S,S),99,np.float32);iy,ix=np.where(isl&(yy<1112))
for a in range(0,len(iy),20000):b_=slice(a,a+20000);arm[iy[b_],ix[b_]]=np.sqrt((iy[b_,None].astype(np.float32)-py[None])**2+(ix[b_,None].astype(np.float32)-px_[None])**2).min(1)
print('armhole, dots',len(py));low=np.clip((1112-yy)/14,0,1)*slv
plain=quilt(grain,free);soft=np.clip(blur(np.maximum(bad,edge).astype(np.float32),5)*1.6,0,1);soft[bad>0]=np.maximum(soft[bad>0],.0);k=np.clip(blur(grow(bad>0,10).astype(np.float32),4),0,1);k[bad>0]=1;k=np.maximum(k,np.clip(blur(edge.astype(np.float32),3)*1.3,0,1));k=np.maximum(k,low);hol*=(1-.5)*(1-.8*low)
gr=grain*(1-k)+plain*k;wide=blur(rng.randn(S,S).astype(np.float32),60);wide/=wide.std();v=np.exp(gr*.62-hol*.13+wide*.012);col[m,:3]=enc(np.clip(v*lin(np.float32(128/255)),0,1))[m][:,None]
# the crooked seam goes out of the relief too
nx,ny=nn[...,0].copy(),nn[...,1].copy();ke=np.clip(blur(edge.astype(np.float32),4)*1.3,0,1)
for a in(nx,ny):s=mblur(a,m&~edge,14);a[:]=a*(1-ke)+np.clip(s,-.3,.3)*ke
for a in(nx,ny):                                                     # the wide folds of the source go down to a third: the cloth simulation brings its own, and both together were too dark. the sleeves are plain
    w_=mblur(a,m,4.5);a[m]-=(.67*w_)[m];a*=1-low
sm=np.exp(-((arm-13)/1.6)**2);ay,ax_=np.gradient(np.minimum(arm,40));gv=(arm-13)/1.6*sm*.30;nx+=gv*ax_;ny-=gv*ay;col[...,:3]*=(1-.10*sm)[...,None]
# a ribbed collar: fine ribs across, from the edge to the seam round it
DC=np.load(f'{work}/cut_shirt.npz');nk=[str(x) for x in DC['rims']].index('neck');us=np.unique(DC['tuv'][np.isin(DC['T'],np.where(DC['rim']==nk)[0])]);ring=DC['uv'][us]*[1,-1]*S+[0,S];c=ring.mean(0);ring=ring[np.argsort(np.arctan2(*(ring-c).T[::-1]))];q=np.concatenate([ring,ring[:1]]);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];s=np.linspace(0,t[-1],1600);q=np.stack([np.interp(s,t,q[:,k]) for k in(0,1)],1);x0,y0=(q.min(0)-40).astype(int);x1,y1=(q.max(0)+40).astype(int);gy_,gx_=np.mgrid[y0:y1,x0:x1];g=np.stack([gx_.ravel(),gy_.ravel()],1)+.5;D2=((g[:,None]-q[None])**2).sum(2);i=D2.argmin(1);d=np.sqrt(D2[np.arange(len(g)),i]).reshape(gx_.shape);n=round(t[-1]/5.2);w=np.exp(-((d-9)/7.5)**4)*np.where(d<18,1,0);ph=(i/1600*n*2*np.pi).reshape(gx_.shape);tg=np.gradient(q,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);sl=.17*np.cos(ph)*w
nx[y0:y1,x0:x1]+=sl*tg[i,0].reshape(gx_.shape);ny[y0:y1,x0:x1]-=sl*tg[i,1].reshape(gx_.shape);col[y0:y1,x0:x1,:3]*=(1+.028*np.sin(ph)*w-.03*w-.13*np.exp(-((d-18)/1.3)**2))[...,None];print('collar, dots round',round(t[-1]),'ribs',n)
rel[m,0]=nx[m];rel[m,1]=ny[m];rel[m,2]=(.88-.03*np.clip(wide,-1,1))[m];rel[m,3]=np.clip(1-np.maximum(hol,0)*.75,0,1)[m]
# ---------- trousers: the washed denim, grey. what is worn pale stays paler
m=grow(pants,16)
# the curved lines sewn on the back pockets are somebody's mark: they go out, plain denim comes in
def patch(a,pol,s,free,far):
    from PIL import ImageDraw
    i=Image.new('L',(S,S));ImageDraw.Draw(i).polygon(pol,fill=255);M=np.asarray(i)>0;k=np.clip(blur(M.astype(np.float32),2.5)*2-.5,0,1);low=mblur(a,m&(far|~M),s);fine=quilt(np.where(m,a-mblur(a,m,4),0),free);return a*(1-k)+(low+fine)*k
LP=np.log(np.maximum(lum,.004));sewn=grow(LP<mblur(LP,m,9)-.10,1);nn=nn.copy()
for pol,free in(([(119,177),(210,177),(231,210),(226,265),(155,268),(101,247)],(150,115,225,175)),([(1811,212),(1845,176),(1893,176),(1936,232),(1920,262),(1868,266),(1818,276)],(1812,125,1888,178))):
    LP=patch(LP,pol,11,free,~sewn)
    for k in(0,1):nn[...,k]=patch(nn[...,k].copy(),pol,7,free,np.ones_like(m))
lum=np.exp(LP);mid=np.exp(np.log(np.maximum(lum,.004))[pants].mean());v=(np.maximum(lum,.004)/mid)**.78;h=height(nn,m);hol=np.clip((mblur(h,m,7)-h)/2.2,-1,1)
gold=(C[...,0]>C[...,2]*1.22)&(C[...,0]>.22)&pants;gm=np.clip(blur(grow(gold,1).astype(np.float32),1.2)*1.5,0,1)
# threads and rivets keep their own colour, but only where there are many such dots together
gm*=np.clip(blur(gold.astype(np.float32),3)*6-.6,0,1)
g=enc(np.clip(v*lin(np.float32(128/255)),0,.95));col[m,:3]=(g[...,None]*(1-gm[...,None])+C*gm[...,None])[m];col[m,3]=(1-gm)[m];rel[m,0]=nn[...,0][m];rel[m,1]=nn[...,1][m];rel[m,2]=np.clip(.86-.5*G-.45*gm,.25,1)[m];rel[m,3]=np.clip(1-np.maximum(hol,0)*.8,0,1)[m]
# ---------- skin: even, with the slight changes of real skin. redder where bone lies under it and where the sun gets, paler inside the arm
K=np.load(f'{work}/skin.npz');u=K['uv']*S;sk=fill(u[K['T']]);m=grow(sk,14);R=K['relief'].astype(np.float32)/65535*2-1
def noise(s):a=blur(rng.randn(S,S).astype(np.float32),s);return a/a.std()
a,b,c,d=noise(70),noise(22),noise(6),noise(1.3)
base=np.stack([1+.012*a+.010*b,1-.018*a-.016*b,1-.024*a-.020*b],2)*(1+.022*c+.022*d)[...,None]
P=K['P_strong'];U=u
def spot(p,r):                                                      # round a place on the body
    q=np.linalg.norm(P-np.array(p),axis=1);i=np.where(q<r*2.2)[0];o=np.zeros((S,S),np.float32)
    for j in i:x,y=int(U[j,0]),int(U[j,1]);o[max(y-1,0):y+2,max(x-1,0):x+2]=np.exp(-(q[j]/r)**2)
    w=blur((o>0).astype(np.float32),9);return blur(o,9)/np.maximum(w,1e-3)*np.clip(w*60,0,1)
for s in(1,-1):e=spot((s*.405,.028,1.172),.040);base*=1+np.stack([.07*e,-.13*e,-.14*e],2)
for s in(1,-1):e=spot((s*.497,-.165,1.085),.035);base*=1+np.stack([.03*e,-.06*e,-.05*e],2)
col[m,:3]=enc(np.clip(base*lin(np.float32(128/255)),0,1))[m];col[m,3]=1
# a few veins, low and soft: along the forearm and up over the upper arm. (degrees round the arm, 0 in front; how far down, 1 elbow, 2 wrist), as skin.py lays the arm out
VE=[[(58,1.90),(44,1.74),(50,1.58),(30,1.42),(16,1.26),(8,1.12),(-4,.98),(6,.82),(-2,.66),(10,.52)],[(-38,1.88),(-46,1.70),(-34,1.52),(-40,1.36),(-22,1.20),(-4,1.08)],[(50,1.58),(18,1.66),(-12,1.62),(-40,1.62)],[(112,1.88),(96,1.72),(104,1.54),(88,1.38),(92,1.26)],[(96,1.72),(76,1.66),(47,1.67)]]
vn=np.zeros((S,S),np.float32)
from PIL import ImageDraw
for x0,x1,mir in((1490,2030,0),(18,558,1)):
    for w_,l in zip((7,6,5,6,4),VE):
        q=np.array(l,float);t=np.linspace(0,1,90);ti=np.linspace(0,1,len(q));q=np.stack([np.interp(t,ti,q[:,0]),np.interp(t,ti,q[:,1])],1)
        for _ in range(5):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
        q[:,0]+=(3.0 if mir else 2.2)*np.sin(t*23+w_+mir);uu=((q[:,0]/360+.31)%1);uu=1-uu if mir else uu;xy=np.stack([x0+uu*(x1-x0),1186+(q[:,1]-.16)/(1.95-.16)*844],1);im_=Image.new('L',(S,S));ImageDraw.Draw(im_).line([tuple(z) for z in xy],fill=255,width=w_,joint='curve');fade=np.zeros((S,S),np.float32);fade=blur((np.asarray(im_)>0).astype(np.float32),2.6);vn=np.maximum(vn,fade*(.75+.05*w_))
vn*=sk;low=np.clip(blur(rng.randn(S,S).astype(np.float32),30)*60*.5+.75,.35,1);vn*=low;col[...,0]*=1-.030*np.where(sk,vn,0);col[...,1]*=1-.010*np.where(sk,vn,0);vx,vy=np.gradient(vn,axis=1),-np.gradient(vn,axis=0)
# pores and fine lines on top of the sculpted relief
ph=noise(1.1)*.35+noise(2.6)*.5;gx,gy=np.gradient(ph,axis=1),-np.gradient(ph,axis=0);kn=sk&(R[...,2]>.3);rx,ry=np.where(m,R[...,0],0),np.where(m,R[...,1],0);rel[m,0]=(rx-gx*.06-vx*.95)[m];rel[m,1]=(ry-gy*.06-vy*.95)[m];rel[m,2]=(.58+.05*np.clip(b,-2,2)+.045*np.clip(c,-2,2)-.03*np.clip(d,-2,2)*.5)[m];rel[m,3]=1
# ---------- the owner's shoes: one tile for each flat colour
Z=48
for h,sh in enumerate(shoe.split(',')):                             # the first pair is in rider.bin, the second (shoes2.mjs) has its tiles below: tiles.json, tiles_1.json
    B=open(sh,'rb').read();n=int.from_bytes(B[12:16],'little');J=json.loads(B[20:20+n]);tiles={}
    for i,mt in enumerate(J['materials']):
        p=mt['pbrMetallicRoughness'];x=1336+(i%3)*Z;y=1190+(i//3+4*h)*Z;assert y+Z<S and i<12;c=enc(np.array(p['baseColorFactor'][:3],np.float32));col[y:y+Z,x:x+Z,:3]=c;own=not any(q in mt['name'].lower() for q in('sole','rubber','lace','stitch','foxing','line','eyelet'));col[y:y+Z,x:x+Z,3]=1 if own else 0;rel[y:y+Z,x:x+Z]=(0,0,p['roughnessFactor'],1);tiles[mt['name']]=[(x+Z/2)/S,(y+Z/2)/S];print(mt['name'],[round(float(q*255)) for q in c],'dyed' if own else 'own colour')
    json.dump(tiles,open(f"{work}/tiles{'_1' if h else ''}.json",'w'))
q=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8);l=np.sqrt(np.maximum(1,(rel[...,0]**2+rel[...,1]**2)/.98));rel[...,0]/=l;rel[...,1]/=l;rel[...,:2]=rel[...,:2]*.5+.5
Image.fromarray(q(col),'RGBA').save(out+'/body_c.webp',quality=88,exact=True,method=6);A=q(rel);A[...,:2]=np.clip(np.round(rel[...,:2]*255+.0),0,255);Image.fromarray(A,'RGBA').save(out+'/body_n.webp',quality=90,exact=True,method=6)
for n in('body_c','body_n'):print(n,os.path.getsize(f'{out}/{n}.webp')//1024,'KB')
