# The two pictures of the clothed body, 2048 x 2048: colour (grey for what is dyed; alpha: how far the wardrobe's colour goes in) and relief (R G normal, B roughness, A small hollows). The clothes keep the places they have in the source, dot for dot; arms, neck and the colours of the shoes stand where the source has its own arms and shoes.
# ../.venv/bin/python -I atlas.py <folder with the source's _color _normal _specular .tga> <prefix> <WORK> <shoe .glb> <out folder>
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
plain=quilt(grain,free);soft=np.clip(blur(np.maximum(bad,edge).astype(np.float32),5)*1.6,0,1);soft[bad>0]=np.maximum(soft[bad>0],.0);k=np.clip(blur(grow(bad>0,10).astype(np.float32),4),0,1);k[bad>0]=1;k=np.maximum(k,np.clip(blur(edge.astype(np.float32),3)*1.3,0,1))
gr=grain*(1-k)+plain*k;wide=blur(rng.randn(S,S).astype(np.float32),60);wide/=wide.std();v=np.exp(gr*.55-hol*.20+wide*.018);col[m,:3]=enc(np.clip(v*lin(np.float32(128/255)),0,1))[m][:,None]
# the crooked seam goes out of the relief too
nx,ny=nn[...,0].copy(),nn[...,1].copy();ke=np.clip(blur(edge.astype(np.float32),4)*1.3,0,1)
for a in(nx,ny):s=mblur(a,m&~edge,14);a[:]=a*(1-ke)+np.clip(s,-.3,.3)*ke
rel[m,0]=nx[m];rel[m,1]=ny[m];rel[m,2]=(.88-.03*np.clip(wide,-1,1))[m];rel[m,3]=np.clip(1-np.maximum(hol,0)*.75,0,1)[m]
# ---------- trousers: the washed denim, grey. what is worn pale stays paler
m=grow(pants,16);mid=np.exp(np.log(np.maximum(lum,.004))[pants].mean());v=(np.maximum(lum,.004)/mid)**.78;h=height(nn,m);hol=np.clip((mblur(h,m,7)-h)/2.2,-1,1)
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
for s in(1,-1):e=spot((s*.405,.028,1.172),.040);base*=1+np.stack([.05*e,-.10*e,-.11*e],2)
col[m,:3]=enc(np.clip(base*lin(np.float32(128/255)),0,1))[m];col[m,3]=1
# pores and fine lines on top of the sculpted relief
ph=noise(1.1)*.35+noise(2.6)*.5;gx,gy=np.gradient(ph,axis=1),-np.gradient(ph,axis=0);kn=sk&(R[...,2]>.3);rx,ry=np.where(m,R[...,0],0),np.where(m,R[...,1],0);rel[m,0]=(rx-gx*.05)[m];rel[m,1]=(ry-gy*.05)[m];rel[m,2]=(.50+.05*np.clip(b,-2,2)+.03*np.clip(c,-2,2))[m];rel[m,3]=1
# ---------- the owner's shoes: one tile for each flat colour
B=open(shoe,'rb').read();n=int.from_bytes(B[12:16],'little');J=json.loads(B[20:20+n]);tiles={};Z=48
for i,mt in enumerate(J['materials']):
    p=mt['pbrMetallicRoughness'];x=1336+(i%3)*Z;y=1190+(i//3)*Z;assert y+Z<S;c=enc(np.array(p['baseColorFactor'][:3],np.float32));col[y:y+Z,x:x+Z,:3]=c;own=not any(q in mt['name'].lower() for q in('sole','rubber','lace','stitch','foxing','line','eyelet'));col[y:y+Z,x:x+Z,3]=1 if own else 0;rel[y:y+Z,x:x+Z]=(0,0,p['roughnessFactor'],1);tiles[mt['name']]=[(x+Z/2)/S,(y+Z/2)/S];print(mt['name'],[round(float(q*255)) for q in c],'dyed' if own else 'own colour')
json.dump(tiles,open(f'{work}/tiles.json','w'))
q=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8);l=np.sqrt(np.maximum(1,(rel[...,0]**2+rel[...,1]**2)/.98));rel[...,0]/=l;rel[...,1]/=l;rel[...,:2]=rel[...,:2]*.5+.5
Image.fromarray(q(col),'RGBA').save(out+'/body_c.webp',quality=88,exact=True,method=6);A=q(rel);A[...,:2]=np.clip(np.round(rel[...,:2]*255+.0),0,255);Image.fromarray(A,'RGBA').save(out+'/body_n.webp',quality=90,exact=True,method=6)
for n in('body_c','body_n'):print(n,os.path.getsize(f'{out}/{n}.webp')//1024,'KB')
