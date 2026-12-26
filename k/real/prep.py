from load import *;import json
from scipy.ndimage import gaussian_filter1d as G1,maximum_filter,gaussian_filter
L=np.load('line.npz');SH=int(L['shift']);X0E,X0N=2776115.86038391,1200484.36101069;Q0,w0,z0=L['Q'],L['w'],L['z'];OE,ON=float(Q0[0,0]),float(Q0[0,1])
END=6714+SH;DIP=6625+SH;OLD_=SH-665
Q=Q0[:END+110]
# ---- the course: pieces of 6 m, whose bend at the end is chosen so that the line drawn by the game stays on the surveyed one
def sm(P,s):
    pad=60;a=np.r_[2*P[0]-P[pad:0:-1],P,2*P[-1]-P[-2:-pad-2:-1]];return G1(a,s,axis=0)[pad:-pad]
R=sm(Q,3.5);d=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];S=np.arange(0,d[-1],.5);R=np.c_[np.interp(S,d,R[:,0]),np.interp(S,d,R[:,1])]
t=np.gradient(R,axis=0);H=np.unwrap(np.arctan2(t[:,0],t[:,1]));H=G1(H,4);Zr=G1(np.interp(S*len(Q)/ (d[-1]+1e-9)/1.0*1.0,np.arange(len(Q)),z0[:len(Q)]),14)
sst=lambda x:x*x*(3-2*x)
LEN=6;n=LEN*2;W_=sst((np.arange(n)+.5)/n);N=int((END)//LEN);x,y=R[0];h=H[0];k0=0.;segs=[];mx=0;dev=[]
import bisect
from scipy.spatial import cKDTree
tr=cKDTree(R);z=float(Zr[0]);g0=None;last=0
def run(x,y,h,k0,k1):
    for i in range(n):
        k=k0+(k1-k0)*W_[i];h+=k*.5;x+=math.sin(h)*.5;y+=math.cos(h)*.5
    return x,y,h
from scipy.optimize import minimize_scalar,least_squares
def near(x,y):
    global last
    a=max(0,last-10);b=min(len(R),last+60);j=a+int(np.argmin((R[a:b,0]-x)**2+(R[a:b,1]-y)**2));return j
# all at once over a window: three pieces ahead
KM=1/10.2
def cost(ks,x,y,h,k0,j0):
    o=[];k=k0;s=j0
    for m,k1 in enumerate(ks):
        for half in(0,1):
            pass
        x2,y2,h2=x,y,h
        for i in range(n):
            q=k+(k1-k)*W_[i];h2+=q*.5;x2+=math.sin(h2)*.5;y2+=math.cos(h2)*.5
            if i%6==5:
                s_=min(len(R)-1,s+i+1);a=max(0,s_-6);b=min(len(R),s_+7);jj=a+int(np.argmin((R[a:b,0]-x2)**2+(R[a:b,1]-y2)**2));nx,ny=math.cos(H[jj]),-math.sin(H[jj]);o.append(((x2-R[jj,0])*nx+(y2-R[jj,1])*ny)*1.0)
        o.append((h2-H[min(len(R)-1,s+n)])*2.0);o.append((k1-k)*14);x,y,h,k=x2,y2,h2,k1;s+=n
    return o
j=0;ks=[0,0,0,0,0]
for i in range(N):
    last=j;r=least_squares(cost,np.clip(ks[1:]+[ks[-1]],-KM+1e-4,KM-1e-4),args=(x,y,h,k0,j),bounds=(-KM,KM),max_nfev=14);ks=list(r.x);k1=ks[0];x,y,h=run(x,y,h,k0,k1);k0=k1;j=near(x,y);last=j;dev.append(math.hypot(x-R[j,0],y-R[j,1]))
    # grade: so that the height is right at the end of the next piece
    zt=Zr[min(len(Zr)-1,j+n)];g1=max(.012 if j<DIP else -.09,(z-zt)/(2*LEN)) if g0 is not None else (Zr[0]-Zr[2*n])/(2*LEN)
    if g0 is None:g0=g1
    g1=g0+np.clip(g1-g0,-.02,.02);z-=sum((g0+(g1-g0)*W_)*.5);g0=g1;segs.append([LEN,round(k1,5),round(float(g1),4)]);
dev_=np.array(dev);print('far off at',[(int(i*6),round(float(dev_[i]),2)) for i in np.flatnonzero(dev_>.8)][:30]);print('pieces',len(segs),'off the line: median %.2f, worst %.2f m'%(np.median(dev),max(dev)),'end z',z,Zr[min(len(Zr)-1,j)],'tightest R',1/max(abs(s[1]) for s in segs),'flattest',min(s[2] for s in segs))
hw=[];wm=np.interp(np.arange(0,END+40,20),np.arange(len(w0)),G1(w0,9))
for i,w in enumerate(wm):
    s=i*20;hw.append(round(float(np.clip((w+.55)/2,1.65,1.95 if s<SH else 1.85) if s<1130+SH else np.clip((w+.6)/2,2.75,3.7)),2))
json.dump(dict(segs=segs,h=float(H[0]),z=float(Zr[0]),e=X0E,n=X0N,e0=OE,n0=ON,shift=SH-8,hw=hw),open('course.json','w'))
print('half widths',hw[:12],hw[54:66],max(hw))
# ---- heights
def warp(T,z,x0,y0,es,ns):
    E,N_=np.meshgrid(es,ns);y=(E-2.6e6)/1e6;x=(N_-1.2e6)/1e6
    l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    lon=l*100/36;lat=np.radians(p*100/36);k=2**z;X=((lon+180)/360*k-x0)*512-.5;Y=((1-np.arcsinh(np.tan(lat))/math.pi)/2*k-y0)*512-.5
    return cv2.remap(T,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),X,Y
T14=np.load('t14.npy');T11=np.load('t11.npy')
A,X,Y=warp(T14,14,8635,5765,2774300+np.arange(1820)*2.5,1197300+np.arange(2240)*2.5);B,_,_=warp(T11,11,1078,720,2774300+np.arange(1820)*2.5,1197300+np.arange(2240)*2.5)
f=np.clip(np.minimum.reduce([X,Y,1535-X,2047-Y])/60,0,1);A=A*f+B*(1-f);A.astype(np.float32).tofile('near.f32')
F,X,Y=warp(T11,11,1078,720,2777100-15000+np.arange(1201)*25,1199500-13000+np.arange(1041)*25);F.astype(np.float32).tofile('far.f32');print('far',F.min(),F.max(),'outside',((X<0)|(Y<0)|(X>1535)|(Y>1023)).mean())
# ---- what covers the ground, a metre a cell, from the top left (2774700, 1202755)
c=cv2.imread('cad.png')[...,::-1].astype(int);r,g,b=c[...,0],c[...,1],c[...,2]
def mask(m,k=5):return cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
wood=mask((g>200)&(g-r>45)&(g-b>45));water=mask((b>215)&(b-r>60));rail=mask((r>215)&(r-b>25)&(r-b<60)&(g-b>15)&(r-g<22));sp=c.max(2)-c.min(2);road=mask((sp<14)&(c.mean(2)>205)&(c.mean(2)<236),6);road=cv2.morphologyEx(road,cv2.MORPH_OPEN,np.ones((4,4),np.uint8))
v=f_=cv2.cvtColor(cv2.imread(glob.glob(D+'*-hciymi-*')[0]),cv2.COLOR_BGR2HSV).astype(int)
hue,sat,val=v[...,0],v[...,1],v[...,2]
vh=np.where(sat<70,0,np.where(hue<34,0.8,np.where(hue<46,5.5,np.where(hue<75,14.,np.where(val>120,25.,33.))))).astype(np.float32)
air=cv2.imread('air.png')[...,::-1].astype(np.float32);al=cv2.GaussianBlur(air,(0,0),2.2)
Hh,Ww=5085,3600
VH=np.zeros((Hh,Ww),np.float32);e0=2776000;nt=1200480;sub=cv2.resize(vh,(2400,1980),interpolation=cv2.INTER_NEAREST);VH[2275:2275+1980,1300:3600]=sub[:,:2300]
v2=cv2.cvtColor(cv2.imread(glob.glob(D+'*-7unpwp-*')[0]),cv2.COLOR_BGR2HSV).astype(int);h2,s2,l2=v2[...,0],v2[...,1],v2[...,2];v2=np.where(s2<70,0,np.where(h2<34,0.8,np.where(h2<46,5.5,np.where(h2<75,14.,np.where(l2>120,25.,33.))))).astype(np.float32);VH[295:2275,:2400]=cv2.resize(v2,(2400,1980),interpolation=cv2.INTER_NEAREST)
W1=np.zeros((Hh,Ww),np.uint8);q=cv2.resize(wood,(3600,4455),interpolation=cv2.INTER_NEAREST);W1[:4455]=q
bld=json.load(open('b1.json'));BM=np.zeros((Hh,Ww),np.uint8)
for o in bld:cv2.fillPoly(BM,[np.int32([[round(p[0]-2774700),round(1202755-p[1])] for p in o['poly']])],1)
RD=cv2.resize(road,(3600,4455),interpolation=cv2.INTER_NEAREST)
# trees: tops of the height model; where it is missing, a tree every five metres in what the map calls wood, and what looks like one from the air
sm_=gaussian_filter(VH,1.6);pk=(maximum_filter(sm_,size=5)==sm_)&(sm_>3.2);ys,xs=np.nonzero(pk);rng=np.random.default_rng(3);T=[];bad=BM.copy();bad[:4455]|=RD;bad=cv2.dilate(bad,np.ones((3,3),np.uint8))
seen=np.zeros((Hh//4+2,Ww//4+2),np.uint8)
def put(x,y,h):
    if bad[y,x] or seen[y//4,x//4]:return
    seen[y//4,x//4]=1;l=al[y,x].sum()/3;red=al[y,x,0]>al[y,x,1];conif=l<58 or(l<74 and rng.random()<.45);T.append([round(2774700+x+rng.uniform(-.5,.5),1),round(1202755-y+rng.uniform(-.5,.5),1),round(float(h*rng.uniform(.88,1.12)),1),0 if conif else 1])
for i in rng.permutation(len(ys)):put(int(xs[i]),int(ys[i]),max(4.5,sm_[ys[i],xs[i]]*1.12))
n1=len(T);cov=np.zeros((Hh,Ww),bool);cov[2277:4253,1302:3598]=True;cov[297:2275,2:2398]=True;dark=(al.sum(2)/3<62)&(al.sum(2)>20)
for y in range(3,Hh-3,5):
    for x in range(3,Ww-3,5):
        yy=int(y+rng.uniform(-2,2));xx=int(x+rng.uniform(-2,2))
        if cov[yy,xx]:continue
        if W1[yy,xx] or(dark[yy,xx] and air[yy,xx].sum()>15 and yy<Hh):put(xx,yy,rng.uniform(14,26) if W1[yy,xx] else rng.uniform(8,16))
# a closed canopy has no tops that stand out, and only a few of its trees were found so. what the map calls wood, or stands taller than seven metres and is dark from the air, is filled up until no gap is left: close together along the road, wider apart farther off
_Q=Q0[::4];_k=cKDTree(_Q);can=((VH>7)|((W1>0)&(al.sum(2)/3<80)))&(bad==0);can=cv2.morphologyEx(can.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
# leafy or spruce, by eye from the photograph: [metre of the road from, to, how far from it, share of leafy trees]
LEAFY=[(a+OLD_,b+OLD_,c,d) for a,b,c,d in[(3000,3960,210,.90),(3960,4330,260,.85),(6120,6420,170,.55),(1850,2130,60,.85)]]
def leafy(s,d):
    for a,b,w,k in LEAFY:
        if a<=s<b and d<w:return k
    return None
for t in T:
    d,j=_k.query((t[0],t[1]));k=leafy(j*4,d)
    if k is not None:t[3]=int(rng.random()<k)
grid_={}
def free(e,n,r):
    i,j=int(e//5),int(n//5)
    for a in range(-2,3):
        for b in range(-2,3):
            for p in grid_.get((i+a,j+b),()):
                if (p[0]-e)**2+(p[1]-n)**2<r*r:return False
    return True
def keep(e,n):grid_.setdefault((int(e//5),int(n//5)),[]).append((e,n))
for t in T:keep(t[0],t[1])
ys,xs=np.nonzero(can);E_=2774700+xs+.5;N_=1202755-ys-.5;D_,J_=_k.query(np.c_[E_,N_],distance_upper_bound=520);ok=np.isfinite(D_);n2=len(T)
for i in rng.permutation(np.nonzero(ok)[0]):
    d=D_[i];r=4.3 if d<32 else 5.6 if d<75 else 7.4 if d<200 else 9.5;e=E_[i]+rng.uniform(-.4,.4);n=N_[i]+rng.uniform(-.4,.4)
    if not free(e,n,r):continue
    keep(e,n);v=VH[ys[i],xs[i]];h=float(np.clip(v if v>7 else 15,9,24)*rng.uniform(.72,1.12));k=leafy(int(J_[i])*4,d);l=al[ys[i],xs[i]].sum()/3
    if d<13 and rng.random()<.5:h=rng.uniform(4.5,9)
    T.append([round(e,1),round(n,1),round(h,1),int(rng.random()<k) if k is not None else int(l>=66),1])
print('filled',len(T)-n2)
print('trees',n1,len(T),'conifers',sum(t[3]==0 for t in T))
json.dump(T,open('trees.json','w'))
CV=np.clip(gaussian_filter((np.maximum(np.maximum(VH>4,can),W1&~cov|(dark&~cov))).astype(np.float32),2.5)*1.25,0,1);(CV*255).astype(np.uint8)[:, :].tofile('cover.u8')
np.maximum(RD.astype(np.uint8),0).tofile('roads.u8')
# ---- side roads, yards, water and the railway as nets that lie on the ground
Qt=cKDTree(Q0[:6750+SH]);SURF=[]

from scipy.spatial import Delaunay
def smooth(P,s):
    if len(P)<12:return P
    P=P.astype(float);f=__import__('scipy.ndimage',fromlist=['x']).gaussian_filter1d;return np.c_[f(P[:,0],s,mode='wrap'),f(P[:,1],s,mode='wrap')]
def tri(m,kind,reach,step,eps,whole=None):
    n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)
    dt=cv2.distanceTransform(m if whole is None else whole,cv2.DIST_L2,5)
    for i in range(1,n):
        if st[i,4]<120:continue
        x0,y0,w,h=st[i,:4];yy,xx=np.mgrid[y0:y0+h:6,x0:x0+w:6];e=np.array(en(xx.ravel(),yy.ravel())).T
        if Qt.query(e)[0].min()>reach:continue
        q=(lab[y0:y0+h,x0:x0+w]==i).astype(np.uint8);q=cv2.copyMakeBorder(q,1,1,1,1,cv2.BORDER_CONSTANT,value=0);cs,_=cv2.findContours(q,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);V=[]
        for C in cs:
            P=cv2.approxPolyDP((smooth(C[:,0],3)*8).round().astype(np.int32)[:,None] if kind==9 else C,eps*(8 if kind==9 else 1),True)[:,0].astype(float)/(8 if kind==9 else 1)
            if len(P)<3:continue
            for a,b in zip(P,np.roll(P,-1,0)):
                k=max(1,int(round(np.hypot(*(b-a))/(step*2.6 if kind==9 else step*2))));V+=[(a+(b-a)*t/k) for t in range(k)]
        s2=step*2;gy,gx=np.mgrid[s2/2:h:s2,s2/2:w:s2];gx=gx+(np.arange(gx.shape[0])%2)[:,None]*s2/2;g=np.c_[gx.ravel(),gy.ravel()];g=g[(g[:,0]<w-1)&(g[:,1]<h-1)];ok=(q[1:-1,1:-1][g[:,1].astype(int),g[:,0].astype(int)]>0)&(dt[y0:y0+h,x0:x0+w][g[:,1].astype(int),g[:,0].astype(int)]>s2*.38);V=np.array(V+(g[ok]+1).tolist())
        if len(V)<3:continue
        V=np.unique(np.round(V,1),axis=0);
        if len(V)<4:continue
        t=Delaunay(V).simplices;c_=V[t].mean(1);mid=[(V[t[:,a]]+V[t[:,(a+1)%3]])/2 for a in range(3)];Q_=cv2.dilate(q,np.ones((3,3),np.uint8));I=lambda p:Q_[p[:,1].round().astype(int),p[:,0].round().astype(int)]>0
        t=t[I(c_)&I(mid[0])&I(mid[1])&I(mid[2])];vv=np.array(en(V[:,0]-1+x0,V[:,1]-1+y0)).T
        if not len(t):continue
        d_=Qt.query(vv[t].mean(1))[0];t=t[d_<reach]
        if not len(t):continue
        u,inv=np.unique(t,return_inverse=True);SURF.append(dict(kind=kind,e=[round(float(dt[min(dt.shape[0]-1,max(0,int(round(y0+V[i,1]-1)))),min(dt.shape[1]-1,max(0,int(round(x0+V[i,0]-1))))])/2,2) for i in u],v=np.round(vv[u],2).tolist(),t=inv.reshape(-1).tolist()))
g_=[(Q0[i,0],Q0[i,1],hw[min(len(hw)-1,i//20)]) for i in range(0,min(len(Q0),END+60),4)]
full=road.copy()
for (e,n,w),(e2,n2,_) in zip(g_,g_[1:]):cv2.line(full,tuple(int(round(v*8)) for v in px(e,n)),tuple(int(round(v*8)) for v in px(e2,n2)),1,int(round((w+.3)*4)),cv2.LINE_8,3)
for (e,n,w),(e2,n2,_) in zip(g_,g_[1:]):cv2.line(road,tuple(int(round(v*8)) for v in px(e,n)),tuple(int(round(v*8)) for v in px(e2,n2)),0,int(round((w+.15)*4)),cv2.LINE_8,3)
road=cv2.morphologyEx(road,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
# where a side street meets the main road it runs right up to it
road=((cv2.dilate(road,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))>0)&(full>0)).astype(np.uint8)
cv2.resize(road,(3600,4455),interpolation=cv2.INTER_NEAREST).tofile('roads.u8')
tri(road,9,170,1.7,.7,full);tri(water,8,900,9,2.2);tri(rail,10,420,6,2)
print('surfaces',[(k,sum(len(s['v']) for s in SURF if s['kind']==k),sum(len(s['t'])//3 for s in SURF if s['kind']==k)) for k in(8,9,10)])
json.dump(SURF,open('surf.json','w'))
