from load import *;import ctypes,json
from scipy.ndimage import gaussian_filter as GF
from PIL import Image
OUT='/home/claude/schiers/site/assets-kueblis/';lib=ctypes.CDLL('./ray.so')
g=lambda k:cv2.cvtColor(cv2.imread(glob.glob(D+'*-'+k+'-*')[0]),cv2.COLOR_BGR2RGB)
CE,CN=2777050,1199500
T={}
for (x,y),k in dict(zip([(2157,1440),(2158,1440),(2159,1440),(2160,1440),(2157,1441),(2158,1441),(2159,1441),(2160,1441),(2157,1442),(2158,1442),(2159,1442),(2160,1442),(2158,1443),(2159,1443),(2160,1443)],'c87p13 f7vt2y 8jkatd oz5mlo rzuzao onmcds 9gclc8 gb7hnq 5epw9b 5epklm 5laa0q 2xbl93 y9jh0e cz96xz m35qrg'.split())).items():
    im=g(k)[234:746,244:756].astype(np.float64);T[(x,y)]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
A12=np.full((2048,2048),np.nan)
for (x,y),t in T.items():A12[(y-1440)*512:(y-1439)*512,(x-2157)*512:(x-2156)*512]=t
def warp(T_,z,x0,y0,E,N_):
    y=(E-2.6e6)/1e6;x=(N_-1.2e6)/1e6;l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    lon=l*100/36;lat=np.radians(p*100/36);k=2**z;X=((lon+180)/360*k-x0)*512-.5;Y=((1-np.arcsinh(np.tan(lat))/math.pi)/2*k-y0)*512-.5
    return cv2.remap(T_.astype(np.float32),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=np.nan),X,Y
C=12.5;S=2369;e0,n0=CE-14800,CN-14800;E,N_=np.meshgrid(e0+np.arange(S)*C,n0+np.arange(S)*C)
hi,_,_=warp(A12,12,2157,1440,E,N_);lo,_,_=warp(np.load('t11.npy'),11,1078,720,E,N_);lo=lo if not np.isnan(lo).any() else lo.ravel()[__import__('scipy.ndimage',fromlist=['x']).distance_transform_edt(np.isnan(lo),return_distances=False,return_indices=True)[0]*S+__import__('scipy.ndimage',fromlist=['x']).distance_transform_edt(np.isnan(lo),return_distances=False,return_indices=True)[1]].reshape(S,S);bad=np.isnan(hi);w=GF(cv2.erode((~bad).astype(np.uint8),np.ones((25,25))).astype(np.float32),8);FAR=np.where(bad,lo,np.nan_to_num(hi)*w+lo*(1-w)).astype(np.float32);print('far',FAR.min(),FAR.max(),bad.mean());FAR.tofile('far12.f32')
NEAR=np.fromfile('near.f32',np.float32).reshape(2240,1820)
azs=math.radians(272.);sx,sy=math.sin(azs),math.cos(azs);tanel=.11840396830650095/math.hypot(.5114150437472745,.8511375642739817)
def vis(h,cell,ox,oy,step,n):
    o=np.empty((n,n),np.float32);h=np.ascontiguousarray(h,np.float32);P=ctypes.POINTER(ctypes.c_float);lib.vis(h.ctypes.data_as(P),h.shape[1],h.shape[0],ctypes.c_float(cell),ctypes.c_double(ox),ctypes.c_double(oy),ctypes.c_double(step),n,n,ctypes.c_float(sx),ctypes.c_float(sy),ctypes.c_float(tanel),o.ctypes.data_as(P));return o
# the photographs, north up: B 4.9 m a point over 9.6 km, C 14.7 m a point over 28.8 km
def quad(nw,ne,sw,se):return np.vstack([np.hstack([g(a)[:980,10:990] for a in p]) for p in((nw,ne),(sw,se))]).astype(np.float32)/255
PB=quad('62nztl','qfs1b3','jkn9c2','a8o6z3');PC=quad('66lo8y','r3v7em','yd6ww8','h6jzrh')
def dem(x0,y1,step,n):   # heights on the points of a picture whose top left is x0,y1
    X=((x0+(np.arange(n)+.5)*step)-e0)/C;Y=((y1-(np.arange(n)+.5)*step)-n0)/C;XX,YY=np.meshgrid(X.astype(np.float32),Y.astype(np.float32));return cv2.remap(FAR,XX,YY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def norm(h,step):
    gy,gx=np.gradient(h,step);nx,ny=-gx,gy;l=np.sqrt(nx*nx+ny*ny+1);return nx/l,ny/l,1/l   # east, north, up
def flat(P,x0,y1,size):   # takes the midday sun of the photograph out of it
    n=P.shape[0];st=size/n;h=dem(x0,y1,st,n);nx,ny,nz=norm(GF(h,1.2),st);L=P**2.2;lum=L@np.float32([.2126,.7152,.0722]);gr=(L[...,1]>L[...,2]*1.35)&(lum>.035)
    q=gr&(np.random.default_rng(1).random(lum.shape)<.12);M=np.c_[np.ones(q.sum()),nx[q],ny[q],nz[q]];c,*_=np.linalg.lstsq(M,lum[q],rcond=None);v=c[1:];print('photo sun: azimuth %.0f'%(math.degrees(math.atan2(v[0],v[1]))%360),'coef',c.round(3))
    pr=c[0]+nx*c[1]+ny*c[2]+nz*c[3];fl=c[0]+c[3];k=np.clip(pr/fl,.42,1.45)**.85
    # where the mountain itself stood in the way the picture is dark and blue: lift it and take the blue out
    lm=GF(lum,5);dk=np.clip((.050-lm)/.040,0,1)*np.clip((.95-pr/fl)*2.2,0,1);k=k*(1-.45*dk);A=L/k[...,None];bl=np.clip((A[...,2]/np.maximum(A[...,1],1e-4)-.72)*3,0,1)*dk;m=A@np.float32([.3,.5,.2]);A=A*(1-bl[...,None])+m[...,None]*np.float32([.98,1.12,.74])*bl[...,None]
    return A
AB=flat(PB,CE-4800,CN+4800,9600);AC=flat(PC,CE-14400,CN+14400,28800)
# the wide pictures were taken on other days: bring them to the colours of the near one where both show the same land
s=AC[int(980*2/3/1):,:];i0=int(1960*(14400-4800)/28800);i1=int(1960*(14400+4800)/28800);sub=cv2.resize(AC[i0:i1,i0:i1],(400,400),interpolation=cv2.INTER_AREA);ref=cv2.resize(AB,(400,400),interpolation=cv2.INTER_AREA);kk=np.median(ref,axis=(0,1))/np.median(sub,axis=(0,1));print('match',kk);AC=AC*kk
def sat(A,s):m=A@np.float32([.2126,.7152,.0722]);return np.clip(m[...,None]+(A-m[...,None])*s,0,1)
def sharp(A,r,k):return np.clip(A+(A-GF(A,(r,r,0)))*k,0,1)
def wr(i,A,h,step,V):
    Image.fromarray((np.clip(A,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(OUT+f'pd_{i}.jpg',quality=86,subsampling=0 if i==19 else 1,optimize=True)
    nx,ny,nz=norm(h,step);Image.fromarray((np.stack([nx*.5+.5,ny*.5+.5,V],-1)*255+.5).clip(0,255).astype(np.uint8)).save(OUT+f'pn_{i}.jpg',quality=88,subsampling=0,optimize=True)
def piece(A,x0A,y1A,stA,x0,y1,size,n=1024):
    s=size/n;X=((x0+(np.arange(n)+.5)*s)-x0A)/stA-.5;Y=(y1A-(y1-(np.arange(n)+.5)*s))/stA-.5;XX,YY=np.meshgrid(X.astype(np.float32),Y.astype(np.float32));return cv2.remap(A.astype(np.float32),XX,YY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
TILES=[]
# 19: the slope itself, 3.6 km
air=cv2.imread('air.png')[...,::-1].astype(np.float32)/255;AIR_=np.vstack([np.zeros((315,3600,3),np.float32),air])
for lay,y1 in((19,1201270),(28,1203070)):
  x0,Z=2774700,3600;a=AIR_[1203070-y1:][:3600];hole=a.sum(2)<.02;hole=cv2.dilate(hole.astype(np.uint8),np.ones((9,9)))>0;sw=GF((~hole).astype(np.float32),4)*(~hole)
  La=a**2.2;b=piece(AB,CE-4800,CN+4800,9600/1960,x0,y1,Z,3600);r=np.median(b[~hole],axis=0)/np.median(La[~hole],axis=0);La=La*r*sw[...,None]+b*(1-sw[...,None]);La=cv2.resize(La,(1024,1024),interpolation=cv2.INTER_AREA)
  n=1024;s=Z/n;X=((x0+(np.arange(n)+.5)*s)-2774300)/2.5;Y=((y1-(np.arange(n)+.5)*s)-1197300)/2.5;XX,YY=np.meshgrid(X.astype(np.float32),Y.astype(np.float32));h=cv2.remap(NEAR,XX,YY,cv2.INTER_CUBIC)
  V=vis(FAR,C,x0+s/2-e0,y1-s/2-n0-(n-1)*s,s,n)[::-1];wr(lay,sat(sharp(np.clip(La,0,1),2,.35),1.18),h,s,V);TILES.append([x0,y1-Z,Z])
for half,A,PZ,base,first,rs in((4800,AB,9600,1960,20,1.18),(14400,AC,28800,1960,24,1.18)):
    m=half*.02;i=first
    for iy in(0,1):
        for ix in(0,1):
            x0=CE-half+ix*half-m;y1=CN+iy*half+m;Z=half+2*m-0;s=Z/1024;al=piece(A,CE-PZ/2,CN+PZ/2,PZ/base,x0,y1,Z);h=dem(x0,y1,s,1024);V=vis(FAR,C,x0+s/2-e0,y1-s/2-n0-1023*s,s,1024)[::-1];wr(i,sat(sharp(np.clip(al,0,1),1.6,.45),rs),h,s,V);TILES.append([x0,y1-Z,Z]);i+=1
print(TILES);import os;print([os.path.getsize(OUT+f'p{t}_{i}.jpg')//1024 for i in range(19,29) for t in'dn'])
q=np.hstack([np.array(Image.open(OUT+f).resize((460,460))) for f in('pd_19.jpg','pn_19.jpg','pd_22.jpg','pn_22.jpg','pd_26.jpg','pn_26.jpg')]);Image.fromarray(q[:, :]).save('rel.jpg')
