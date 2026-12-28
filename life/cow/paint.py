# colour and relief of the cow: python paint.py all.npz steps.npz found.png outfolder [c c2 c3 c4 c5: which coat]. Everything is worked out per picture point from its place on the body, so that sheets meet without a visible edge.
# The relief holds the difference between the found cow with all her triangles and the near step of 6000. From her own picture come only the finest hair and the eyes: no patches.
import sys,time,os,numpy as np
from numba import njit,prange
from scipy import ndimage as ni
from PIL import Image
from parts import *
from bones import names,N as BN,head as BH,HU,HV
t0=time.time();z=np.load(sys.argv[1]);S=2048;AP,F,uv,lab,weld,ns_,W0=z['AP'],z['F'],z['uv'],z['lab'],z['weld'],int(z['nskin']),z['W'];P=AP[weld];part={r[0]:int(r[3]) for r in z['parts']};F1=np.load(sys.argv[2])['F0'];sheet=np.full(len(P),-1);sheet[F.ravel()]=np.repeat(lab,3)
Tn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);VN=np.zeros_like(AP)
for c in range(3):np.add.at(VN,weld[F[:,c]],Tn)
VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-15;VN=VN[weld]
@njit
def raster(U,S):
    I=np.full((S,S),-1,np.int32);B=np.zeros((S,S,3),np.float32)
    for f in range(len(U)):
        a=U[f]*S;x0,y0=a[0,0],S-a[0,1];x1,y1=a[1,0],S-a[1,1];x2,y2=a[2,0],S-a[2,1];d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12:continue
        for j in range(max(0,int(min(y0,y1,y2)-1.5)),min(S,int(max(y0,y1,y2)+2.5))):
            for i in range(max(0,int(min(x0,x1,x2)-1.5)),min(S,int(max(x0,x1,x2)+2.5))):
                x,y=i+.5,j+.5;b=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d;c=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d;a_=1-b-c;m=min(a_,b,c)
                if m>=-1e-6 or (m>-.35 and I[j,i]<0 and (abs(m*d)/max(np.hypot(x1-x0,y1-y0),np.hypot(x2-x1,y2-y1),np.hypot(x0-x2,y0-y2)))<1.2):I[j,i]=f;B[j,i,0]=a_;B[j,i,1]=b;B[j,i,2]=c
    return I,B
Ih,Bh=raster(uv[F].astype(float),S);I,Bc=raster(uv[F1].astype(float),S);M=(Ih>=0)|(I>=0)
# where one of the two meshes does not reach, the nearest point of it is taken
def fill(I,B):j=ni.distance_transform_edt(I<0,return_distances=False,return_indices=True);return I[tuple(j)][M],B[tuple(j)][M].astype(float)
f,b=fill(I,Bc);fh,bh=fill(Ih,Bh);p0=(P[F1[f]]*b[:,:,None]).sum(1);n0=(VN[F1[f]]*b[:,:,None]).sum(1);n0/=np.linalg.norm(n0,axis=1)[:,None]+1e-9;ps=(P[F[fh]]*bh[:,:,None]).sum(1);ns=(VN[F[fh]]*bh[:,:,None]).sum(1);ns/=np.linalg.norm(ns,axis=1)[:,None]+1e-9;L=lab[fh];swap=sheet[F1[f][:,0]]!=L;p0[swap]=ps[swap];n0[swap]=ns[swap];print('picture used %.0f%%'%(100*M.mean()),'surface moved by the reduction: 95%% below %.0f mm'%(1000*np.percentile(np.linalg.norm(p0-ps,axis=1),95)))
E1,E2=P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]];d1,d2=uv[F[:,1]]-uv[F[:,0]],uv[F[:,2]]-uv[F[:,0]];D=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];D=np.where(np.abs(D)<1e-14,1e-14,D);TU=((E1*d2[:,1:]-E2*d1[:,1:])/D[:,None])[fh]/S;TV=((E2*d1[:,:1]-E1*d2[:,:1])/D[:,None])[fh]/S # metres per picture point, along u and up the picture
fv=weld[F[fh]];inskin=fv.max(1)<ns_;at=lambda a:np.where(inskin,(a[np.minimum(fv,ns_-1)]*bh).sum(1),0);sk=z['skin'].astype(float);bodyskin=at(sk)>.5;eye=np.zeros(len(F),bool);eye[:len(z['eyes'])]=z['eyes'];eye=eye[fh];horn=np.zeros(len(F),bool);horn[:len(z['horn'])]=z['horn'];horn=horn[fh];skin=bodyskin&~eye&~horn&inskin
occ=np.where(inskin,at(z['ao']),1.)
def full(a,fill=0.):o=np.full((S,S)+a.shape[1:],fill,np.float32);o[M]=a;return o
# ---- noise in space
R0=np.random.default_rng(11);TAB=R0.random((64,64,64)).astype(np.float32)
@njit(parallel=True)
def vn(p,T):
    o=np.empty(len(p),np.float32)
    for i in prange(len(p)):
        q=p[i];k=np.floor(q);g=q-k;g=g*g*(3-2*g);x,y,z=int(k[0])&63,int(k[1])&63,int(k[2])&63;s=0.
        for a in range(2):
            for b in range(2):
                for c in range(2):s+=T[(x+a)&63,(y+b)&63,(z+c)&63]*(g[0] if a else 1-g[0])*(g[1] if b else 1-g[1])*(g[2] if c else 1-g[2])
        o[i]=s
    return o
def noise(p,size,oct=3,seed=0):
    s=0;w=0
    for k in range(oct):s=s+vn(p/size*2**k+seed*7.31+k*13.7,TAB)*.5**k;w+=.5**k
    return s/w*2-1
def st(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
# ---- her own picture: the finest hair of it, evened out, without patches or spots
T0=(np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(np.float32)/255);lg=np.log(T0.mean(2)+.03);hp=lg-ni.gaussian_filter(lg,3.2);sd=np.sqrt(ni.gaussian_filter(np.minimum(hp**2,.05),14))+.012;gr=ni.gaussian_gradient_magnitude(ni.gaussian_filter(lg,2.),2.);hp=np.clip(hp/sd,-2.5,2.5)*np.clip(1-gr/.05,0,1)
pink=np.clip((T0[:,:,0]-T0[:,:,1]-.085)/.04,0,1)*np.clip((T0.mean(2)-.55)/.1,0,1);pink=ni.gaussian_filter(pink,2.);o=(z['old'][F[fh]]*bh[:,:,None]).sum(1);oc=[(1-o[:,1])*1024-.5,o[:,0]*1024-.5];own=ni.map_coordinates(hp,oc,order=1,mode='nearest')*inskin;pk=ni.map_coordinates(pink,oc,order=1,mode='nearest')*inskin;own3=np.stack([ni.map_coordinates(T0[:,:,k],oc,order=1,mode='nearest') for k in range(3)],1)
x,y,h=np.abs(ps[:,0]),ps[:,1],ps[:,2];Qh=ps-BH[BN['head']];u,v=Qh@HU,Qh@HV;ears=[at(W0[:,BN['ear'+q]]) for q in 'RL'];ear=np.clip(ears[0]+ears[1],0,1);isH=st(.35,.85,at(W0[:,BN['head']]+W0[:,BN['jaw']])+ear)*skin;H_=np.zeros(len(ps))
# ---- lie of the hair
dirn=np.stack([.10*np.sign(ps[:,0]),-1+0*x,-.55+0*x],1)
def mixd(a,d,m):return a*(1-m[:,None])+np.asarray(d)*m[:,None]
dirn=mixd(dirn,[0,-.75,-.75],st(.40,.6,y));leg=st(.72,.55,h)*np.where((y>.1)&(y<.5)|(y<-.78),1,0)*st(.05,.09,x);dirn=mixd(dirn,[0,-.12,-1],leg);dirn=mixd(dirn,[0,-.45,-1],st(-.80,-1.0,y)*(1-leg)*.8);dirn=mixd(dirn,[0,0,-1],st(-1.12,-1.15,y))
wh=BH[BN['head']]+HU*.17+HV*.19;rad=ps-wh;rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-6;dh=mixd(np.where((u>.17)[:,None],HU*.9+rad*.5,rad),-HU*.6-HV*.75,st(.03,-.05,v));dirn=mixd(dirn,dh,isH)
for q in 'RL':i=BN['ear'+q];t_=np.array([.19 if q=='R' else -.19,0,0]);dirn=mixd(dirn,t_*5,at(W0[:,i]))
wv=np.stack([noise(ps,.16,2,1),noise(ps,.16,2,2),noise(ps,.16,2,3)],1);dirn=dirn+wv*.30
a11,a12,a22=(TU*TU).sum(1),(TU*TV).sum(1),(TV*TV).sum(1);r1,r2=(dirn*TU).sum(1),(dirn*TV).sum(1);dt=a11*a22-a12**2+1e-20;du,dv=(r1*a22-r2*a12)/dt,(r2*a11-r1*a12)/dt;l=np.hypot(du,dv)+1e-9;du/=l;dv/=l
DX,DY=full(du),full(-dv);G=full(L.astype(float),-1).astype(np.int32)
@njit(parallel=True)
def lic(N,DX,DY,G,n,st):
    S=len(N);o=np.zeros((S,S),np.float32)
    for j in prange(S):
        for i in range(S):
            if G[j,i]<0:continue
            s=N[j,i];w=1.
            for sg in(-1.,1.):
                x,y=i+.5,j+.5;a,b=DX[j,i],DY[j,i]
                for k in range(n):
                    x+=a*sg*st;y+=b*sg*st;X,Y=int(x),int(y)
                    if X<0 or Y<0 or X>=S or Y>=S or G[Y,X]<0:break
                    c,d=DX[Y,X],DY[Y,X]
                    if a*c+b*d<-.2:break
                    a,b=c,d;q=1-k/n;s+=N[Y,X]*q;w+=q
            o[j,i]=s/w
    return o
rn=np.random.default_rng(4);wn=rn.random((S,S)).astype(np.float32);def_=lambda a:((a[M]-a[M].mean())/a[M].std())
f1=def_(lic(wn,DX,DY,G,14,1.));f2=def_(lic(ni.gaussian_filter(rn.random((S,S)).astype(np.float32),1.3),DX,DY,G,22,1.));f3=def_(lic(ni.gaussian_filter(rn.random((S,S)).astype(np.float32),4.5),DX,DY,G,60,1.));print('hair %.0f s'%(time.time()-t0))
hair=np.clip(.7*f1+.5*f2+.6*own,-2.6,2.6)
# ---- coat
C=lambda *a:(np.array(a)/255.)**2.2
# the coats, one after the other on the same mesh and relief. blaze: the light strip on the face; brow, bridge: eye rings and back of the nose; ring: around the eye; heads, legs: how far the dark goes; horn: root, middle, tip
COAT=dict(
 c =dict(base=(140,125,108),dark=(80,69,60),light=(180,165,146),cream=(190,177,157),blaze=(146,124,101),bridge=(82,68,57),halo=(158,138,115),eye=(58,46,38),nose=(60,53,52),heads=.74,udder=(190,160,140),teat=(168,130,114),tuft=(58,46,38),hoof=(66,57,49),inner=(168,150,130),rim=(74,60,50)),
 c2=dict(base=(120,99,80),dark=(57,47,41),light=(156,133,109),cream=(184,169,148),blaze=(84,68,55),bridge=(44,36,32),halo=(96,78,62),eye=(34,28,25),nose=(48,43,43),heads=.88,udder=(176,146,126),teat=(150,115,101),tuft=(36,30,27),hoof=(52,46,41),inner=(150,130,109),rim=(42,35,31)),
 c3=dict(base=(158,155,149),dark=(92,90,88),light=(191,188,181),cream=(203,199,191),blaze=(168,165,159),bridge=(108,105,102),halo=(84,82,81),eye=(46,44,44),nose=(54,52,53),heads=.42,udder=(196,170,154),teat=(168,136,124),tuft=(70,67,65),hoof=(58,55,52),inner=(182,177,169),rim=(78,75,73)),
 c4=dict(base=(125,82,58),dark=(97,61,44),light=(212,202,186),cream=(216,205,190),halo=(150,92,58),eye=(92,56,40),nose=(196,154,138),udder=(206,170,152),teat=(188,146,130),tuft=(200,188,168),hoof=(134,114,88),inner=(192,160,136),rim=(112,64,41)),
 c5=dict(base=(42,39,38),dark=(33,31,31),light=(210,204,193),cream=(202,190,178),halo=(48,44,42),eye=(26,23,22),nose=(158,122,112),udder=(204,172,157),teat=(182,143,130),tuft=(186,177,162),hoof=(74,66,57),inner=(120,102,92),rim=(38,35,34)))
WHICH=sys.argv[5] if len(sys.argv)>5 else 'c';K={k:v if isinstance(v,float) else C(*v) for k,v in COAT[WHICH].items()};pied=WHICH in('c4','c5');col=np.zeros((len(p0),3));base,dark,light,cream=K['base'],K['dark'],K['light'],K['cream']
def lay(c,m):
    global col;m=np.clip(m,0,1);col=col*(1-m[:,None])+np.asarray(c)*m[:,None]
n1,n2,n3=noise(ps,.45,3,4),noise(ps,.12,3,5),noise(ps,.035,2,6);col[:]=base;col*=np.exp(.09*n1+.06*n2+.04*n3)[:,None]
low=st(.62,.30,h)*(1-st(-1.10,-1.14,y))
ins=np.clip(-ns[:,0]*np.sign(ps[:,0]),0,1)*st(.03,.08,x);hm=isH
if not pied:
  d=.10+.66*st(-.12,.50,y)*st(1.42,1.15,h)+.20*st(1.05,1.25,h)*st(-.2,-.6,y)*st(.10,.2,x)+.35*st(.45,.8,y)+.40*st(-.60,-.95,y)*st(1.32,1.0,h)+.70*low
  lay(dark,np.clip(d+.15*n1+.08*n2+(.12 if WHICH=='c2' else 0),0,.95 if WHICH=='c2' else .88))
  lay(light,st(.10,.02,x)*st(1.28,1.38,h)*st(.55,.3,y)*(.55+.3*n2))
  lay(light,.60*st(-.1,.6,-ns[:,2])*st(.92,.66,h)*st(.30,.0,y)*st(.50,.55,h)+.30*st(.80,.60,h)*st(.15,-.1,y)*st(-.62,-.5,y)) # belly
  lay(light,ins*st(.30,.55,h)*st(.95,.75,h)*.45) # inside of the legs
  lay(light,st(-.95,-1.05,y)*st(1.25,1.0,h)*st(.6,.8,h)*st(.14,.05,x)*.45) # between the hams
  lay(dark*1.12,st(.44,.30,h)*st(.10,.16,h)*np.clip(.40+.35*ns[:,1]+.15*n2,0,.7)*low);lay(light*.88,st(.15,.115,h)*st(.075,.095,h)*low*.40)
  lay(dark*.93,hm*np.clip(K['heads']+.14*n1+.10*n2,0,1)*.92);lay(K['blaze'],hm*st(.05,.0,x)*st(.36,.14,u)*st(.09,.14,v)*(.50+.3*n2));lay(K['bridge'],hm*np.clip(st(.26,.40,u)*st(.52,.44,u)*.6+.1*n2,0,1)*(1-ear))
ep=P[np.unique(F[:len(z['eyes'])][z['eyes']])];EC=np.array([ep[ep[:,0]>0].mean(0),ep[ep[:,0]<0].mean(0)]);re=np.linalg.norm(ps[:,None]-EC[None],axis=2).min(1)
if pied: # white, with patches that have a soft, uneven edge
    if WHICH=='c4':
        f=.30+noise(ps*[1,1,.8]+[3.3,0,0],.62,2,83)+.10*n2+.05*n3+.55*np.exp(-((y-.45)/.28)**2)*st(.6,.9,h)+.45*np.exp(-((y+.80)/.25)**2)*st(.8,1.05,h)-1.3*st(.74,.52,h)-1.2*st(.92,.72,h)*st(.05,-.1,y)*st(-.65,-.5,y)-.35*st(.10,.02,x)*st(1.25,1.35,h)-1.5*st(-1.10,-1.14,y)*st(1.1,.8,h)
        eu,ev=((EC-BH[BN['head']])@HU).mean(),((EC-BH[BN['head']])@HV).mean();ed_=np.hypot(np.where(u<eu,.55,.95)*(u-eu),np.where(v<ev,.62,1.15)*(v-ev))+.030*noise(ps,.10,2,87)+.010*n3+.018*(ps[:,0]<0);face=st(.02,.10,u+.03*n2)*(1-st(.066,.046,ed_)*st(.012,.030,x));cheek=st(-.02,-.10,v+.03*n2)*st(.30,.18,u+.04*n2);f=f*(1-hm)+hm*(1.2-2.4*np.clip(face*(1-cheek),0,1));f=f*(1-ear)+ear*1.2;pt=st(-.09,.09,f+.040*hair)
    else: # hers: without the small dots, edges softened and made uneven
        B0=ni.binary_opening(T0.mean(2)<.33,iterations=3);l_,k_=ni.label(B0);sz=ni.sum(B0,l_,np.arange(k_+1));B0=(sz>1900)[l_]&B0;B0=ni.gaussian_filter(ni.binary_dilation(B0,iterations=3).astype(float),5.);w2=[oc[0]+12*n2+2*n3,oc[1]+12*noise(ps,.12,3,15)+2*noise(ps,.035,2,16)];pt=st(.36,.64,ni.map_coordinates(B0,w2,order=1,mode='nearest')+.045*hair);bl=hm*st(.030,.012,x-.045*st(.22,.10,u)-.010*n2)*st(-.02,.08,v);pt=pt*(1-hm)+hm*(1-bl);pt=pt*(1-ear)+ear;pt*=1-st(-1.10,-1.14,y)*st(.8,.6,h)
    white=light*np.exp(.05*n1+.05*n2)[:,None];white=white*(1-.35*np.clip(.3+.6*n1+.3*n2,0,1))[:,None]+C(176,158,132)*.35*np.clip(.3+.6*n1+.3*n2,0,1)[:,None];tint=np.clip(.35+.5*n1+.4*st(1.2,.8,h),0,1);red=base*(1-tint[:,None])+dark*tint[:,None];col=white*(1-pt[:,None])+red*np.exp(.05*n2)[:,None]*pt[:,None]
lay(K['halo'],hm*np.exp(-((re-.058)/.013)**2)*(.60 if WHICH=='c3' else .17));lay(K['eye'],st(.052,.034,re)*hm*.80)
if not pied:lay(light,hm*st(-.06,-.16,v)*st(.46,.38,u)*st(.05,.16,u)*.35)
wob=.012*n2+.007*n3;ringm=hm*(1-ear)*st(.455,.520,u+wob+.10*np.clip(-v-.05,0,.1));lay(cream,ringm*np.clip(.86+.12*n3,0,.93));pad=st(.552,.566,u+.35*np.clip(v,-.02,.06)+wob*.5)*st(-.050,-.038,v+wob*.4)*hm;lay(K['nose'],pad*.97);lay(K['nose']*1.7 if not pied else (C(120,84,76) if WHICH=='c4' else C(52,44,43)),pad*np.clip(n3,0,1)*.6);lay(C(18,14,14),st(.86,.62,occ)*hm*st(.49,.51,u)*st(-.045,-.03,v)*.97)
from scipy.spatial import cKDTree
cap=[part[k] for k in part if k[:3]=='cap'];lipv=np.unique(weld[F[np.isin(lab,cap)]]);lipv=lipv[lipv<ns_];dl=np.full(len(ps),9.);m=hm>.3;dl[m]=cKDTree(AP[lipv]).query(ps[m])[0];lay(C(50,38,36),st(.0075,.002,dl)*hm*.85);m=np.isin(L,cap);col[m]=C(46,26,25);occ[m]=1
# udder and teats: where she is pink, and a soft edge around it
UD=st(.02,.6,ni.gaussian_filter(full(pk*(y<-.5)),9)[M])*skin*(y<-.5)*st(.74,.62,h);teat=st(.475,.445,h)*st(-1.0,-.97,y)*(y<-.6)*(x<.13)*UD;ud=UD;lay(K['udder'],ud*.85);lay(K['teat'],teat*.8);lay(K['teat']*.6,teat*st(.405,.385,h)*.6);H_+=UD*st(.10,.0,np.abs(noise(ps,.075,2,9)))*.0012
# tail
tl=st(-1.10,-1.135,y)*skin;lay(light,tl*st(.70,.95,h)*.30*(not pied));lay(K['tuft']*1.2,tl*st(.62,.50,h)*.95)
hairy=skin*(1-.94*pad)*(1-.7*ud)*(1-teat)*(1-eye)*st(.022,.030,re)
# hooves
hf=st(.088,.078,h+.004*n2)*skin*(h<.12);hoofc=K['hoof']*(1+.35*noise(ps*[1,1,6],.05,2,12))[:,None];col=col*(1-hf[:,None])+hoofc*hf[:,None];lay(K['hoof']*.5+C(150,132,108)*.5,hf*st(.030,.0,h)*.5);hairy=hairy*(1-hf);H_+=hf*(.0007*np.sin(h*2*np.pi/.0085+3*n2)+.0006*noise(ps*[3,3,.35],.012,2,13))
# ears: pale fringe hair and pink skin inside, dark rim
er=ear*st(.35,.75,ear);front=st(.05,.45,ns[:,1]);lay(K['inner'],er*front*st(.95,.75,occ)*.75);lay(C(170,130,112),er*front*st(.80,.55,occ)*.55);lay(C(52,40,34),er*front*st(.50,.28,occ)*.8);lay(K['rim'],er*st(.30,.36,x)*.7)
# hair over all of it
col*=np.exp(hairy*(.066*hair*(1-.45*isH)+.045*n2+.05*n1))[:,None];tip=np.clip(f2-1.2,0,1)*hairy*.07*(1-.8*isH);col=col*(1-tip[:,None])+(col*1.35 if pied else light*1.05)*tip[:,None];soft=1-.45*isH;hair=hair*soft;crown=st(.085,.035,np.linalg.norm((ps-(BH[BN['head']]+HU*.055+HV*.20))*[.75,1,1],axis=1))*isH*(1-ear)*skin;cw=noise(ps*[1.6,1,1],.030,3,71);col*=np.exp(crown*(.30*cw+.10*hair-.10))[:,None];H_+=crown*.0045*cw # the curly crown between the horns
H_+=(1-.25*isH)*hairy*(.00016*f1+.00020*f2+.00035*f3+.00012*own)
# folds of the neck, the crease behind the shoulder, a hint of the last ribs
wy=y+.10*(h-1.)+.02*noise(ps,.18,2,61);fz=st(.40,.50,y)*st(.80,.70,y)*st(1.25,.95,h)*st(.62,.72,h)*(1-isH);H_+=fz*.0028*np.sin(wy*2*np.pi/.052)*(.55+.45*noise(ps,.12,2,62));H_+=.0016*st(.62,.55,h)*st(.36,.46,h)*np.where(y>.1,1,0)*(y<.5)*np.sin(h*2*np.pi/.03+3*n2)*st(.2,.8,-ns[:,1])
ry=(y+.12*(h-1.)+.55)/.085;H_+=.0009*np.sin(ry*2*np.pi)*st(-.52,-.40,y)*st(-.02,-.16,y)*st(.80,.92,h)*st(1.24,1.08,h)
def cells(p,s,seed):
    q=p/s;k=np.floor(q).astype(int);d1=np.full(len(p),9.);d2=np.full(len(p),9.)
    for a in range(-1,2):
        for b_ in range(-1,2):
            for c in range(-1,2):
                kk=k+[a,b_,c];j=(kk*[73,179,283]+seed);r=np.stack([TAB[j[:,0]&63,j[:,1]&63,(j[:,2]+i*17)&63] for i in range(3)],1);d=np.linalg.norm(kk+r-q,axis=1);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
    return d2-d1
m=(hm>.3)&(u>.42);ce=cells(ps[m],.0052,3);H_[m]+=pad[m]*.0009*st(0,.35,ce);col[m]*=(1-pad[m]*.35*st(.18,.0,ce))[:,None]
# dried mud and dust, only a little
mz=np.maximum.reduce([st(.45,.14,h)*.50,st(-.75,-1.0,y)*st(.92,.60,h)*st(.12,.18,x)*.42])*skin*(1-isH)*(1-tl);mn=.5+.5*noise(ps*[1,1,.75],.075,4,21)+.22*n3;mud=.75*st(-.05,.22,mz-(1-mn)*.92)*(1-hf*.45)*(1-UD);H_+=mud*(.0009+.0006*noise(ps,.012,3,22));mudc=C(120,104,82)*(1+.25*noise(ps,.03,3,23))[:,None];col=col*(1-.8*mud[:,None])+mudc*.8*mud[:,None]
lay(C(138,122,100),np.clip(st(.34,.05,h)*skin*(.24+.2*n2),0,.35))
# ---- eyes: hers, darker around the iris; horns
c=own3**2.2;w=st(.30,.42,own3.max(1));g=(1-w)[:,None]*c*1.3+w[:,None]*C(70,56,48)*(.6+.4*own3);col[eye]=g[eye];occ[eye]=np.maximum(occ[eye],.75)
def near_line(p,pts):
    t=np.zeros(len(p));bd=np.full(len(p),9.);acc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    for i in range(len(pts)-1):
        a_,b_=pts[i],pts[i+1];w=np.clip(((p-a_)@(b_-a_))/((b_-a_)@(b_-a_)),0,1);d=np.linalg.norm(p-a_-w[:,None]*(b_-a_),axis=1);m=d<bd;bd[m]=d[m];t[m]=acc[i]+w[m]*(acc[i+1]-acc[i])
    return t/acc[-1]
hs=P[np.unique(F[:len(z['horn'])][z['horn']])]
for q in(1,-1):
    k=hs[hs[:,0]*q>0];rt=k[np.argsort(np.abs(k[:,0]))[:20]].mean(0);d=np.linalg.norm(k-rt,axis=1);tip_=k[d.argmax()];ln=d.max();m=horn&(ps[:,0]*q>0);t=np.clip(np.linalg.norm(ps[m]-rt,axis=1)/ln,0,1);r=ps[m];w=noise(r,.05,3,31);str_=noise(r,.008,2,32);c=C(104,90,72)*(1-st(.02,.45,t+.08*w))[:,None]+C(172,157,128)*st(.02,.35,t+.08*w)[:,None];e=st(.62,.86,t+.05*w);c=c*(1-e[:,None])+(C(120,100,78) if WHICH=='c4' else C(54,46,42))*e[:,None];c*=(1+.16*str_)[:,None];rg=np.sin(t*2*np.pi*16+2*w)*st(.45,.10,t);c*=(1+.10*rg)[:,None];col[m]=c;H_[m]=.0007*rg+.0003*str_;occ[m]=np.maximum(occ[m],.7)
m=L==part['tassel'];col[m]=K['tuft']+K['tuft']*.75*np.clip(1-(bh[m]*[1,1,0]).sum(1),0,1)[:,None];col[m]*=np.exp(.16*f1[m])[:,None]
# ---- collar, buckle, bell
Sk=(AP[:ns_],weld[F][:len(z['eyes'])][z['skin'][weld[F][:len(z['eyes']),0]]]);c_,(O,X,Y,Z,an_,rc)=collar(Sk);m=L==part['collar'];r=p0[m]-O;sz=r@Z;ang=np.arctan2(r@X,r@Y)%(2*np.pi);fl=X*np.sin(ang)[:,None]+Y*np.cos(ang)[:,None];outer=(n0[m]*fl).sum(1);q=ns[m];q[np.abs(sz)<.037]=fl[np.abs(sz)<.037];ns[m]=q;arc=np.interp(ang,np.r_[an_,2*np.pi],np.r_[0,np.cumsum(.5*(rc+np.roll(rc,-1))*2*np.pi/len(rc))]);w=noise(p0[m],.03,4,41);gr=noise(p0[m],.0045,2,42)
c=C(64,40,26)*(1+.35*w+.16*gr)[:,None];wear=st(.030,.040,np.abs(sz))*st(-.4,.5,w);c=c*(1-.55*wear[:,None])+C(136,98,64)*.55*wear[:,None];stl=np.exp(-((np.abs(sz)-.0325)/.0011)**2)*(np.sin(arc*2*np.pi/.0085)>-.35);c=c*(1-.8*stl[:,None])+C(190,168,128)*.8*stl[:,None];hh_=-.0008*np.exp(-((np.abs(sz)-.0325)/.0022)**2)+.0010*stl+.00025*gr
pit=.047;k_=np.round(arc/pit)*pit;away=np.abs((ang-1.88))>.62;rs=np.hypot(arc-k_,np.abs(sz)-.0185);stud=st(.0066,.0056,rs)*away;c=c*(1-stud[:,None])+C(176,136,74)*(1-.45*st(.003,.0062,rs))[:,None]*stud[:,None];c*=(1-.5*np.exp(-((rs-.0072)/.0012)**2)*away)[:,None];hh_=hh_*(1-stud)+stud*.0032*np.sqrt(np.clip(1-(rs/.0066)**2,0,1))
rz=np.hypot((arc-k_-pit/2+pit*(arc<k_))*1.0,sz);cr=((np.abs(arc-(np.floor(arc/pit)+.5)*pit)<.0022)&(np.abs(sz)<.0075))|((np.abs(sz)<.0022)&(np.abs(arc-(np.floor(arc/pit)+.5)*pit)<.0075));cr=cr*away;c=c*(1-.75*cr[:,None])+C(196,176,140)*.75*cr[:,None];hh_=hh_+.0008*cr;c*=np.where(outer>.3,1,.55)[:,None];col[m]=c;H_[m]=hh_;occ[m]=1
top=BELL[2]-.040;m=L==part['bell_out'];r=p0[m]-BELL;zb=top-p0[m][:,2];an=np.arctan2(r[:,0],r[:,1]);w=noise(p0[m],.05,4,51);w2=noise(p0[m],.012,3,52)
def ridge(c0,w0):return np.exp(-((zb-c0)/w0)**2)
hb=.0016*ridge(.046,.0022)+.0010*ridge(.052,.0014)+.0016*ridge(.112,.0022)+.0010*ridge(.106,.0014)+.0018*ridge(.150,.003)
aa=(an+np.pi/4)%(np.pi/2)-np.pi/4;Rb=np.hypot(r[:,0],r[:,1]);sx=aa*Rb;zc=zb-.079;shield=st(.0205,.0190,np.maximum(np.abs(sx)*1.15,np.where(zc>0,np.hypot(sx,zc*.85),np.abs(zc))));cross=((np.abs(sx)<.0036)&(np.abs(zc)<.0115))|((np.abs(zc)<.0036)&(np.abs(sx)<.0115));hb+=.0013*shield+.0014*ni.gaussian_filter1d(cross.astype(float),0.01);hb+=.0002*w2
c=C(118,92,50)*(1+.30*w+.16*w2)[:,None];pat=st(.10,.55,w+.5*w2)*.55+.35*st(.10,.0,hb/.0016)*shield*0;c=c*(1-pat[:,None])+C(50,43,33)*pat[:,None];hi_=st(.0008,.0018,hb-.0013*shield)+.35*cross;c=c*(1-.35*hi_[:,None])+C(184,154,98)*.62*hi_[:,None];hi_=np.clip(hi_,0,1);lowr=st(.0013,.0004,hb)*(ridge(.049,.010)+ridge(.109,.010)+shield*0+np.exp(-((np.maximum(np.abs(sx)*1.15,np.abs(zc))-.021)/.0016)**2));c*=(1-.62*np.clip(lowr,0,1))[:,None];col[m]=c;H_[m]=hb
m=L==part['bell_out'];ro,do=np.array(OUT).T;dn=np.gradient(ro,do+np.arange(len(do))*1e-6);sl=np.interp(zb,do,np.clip(dn,0,3));q=np.stack([r[:,0]/(Rb+1e-9),r[:,1]/(Rb+1e-9),np.minimum(sl,1.6)],1);q/=np.linalg.norm(q,axis=1)[:,None];ns[m]=q;m=L==part['bell_in'];col[m]=C(66,49,29)*(1+.3*noise(p0[m],.03,3,53))[:,None]*(.35+.65*st(.02,.15,top-p0[m][:,2]))[:,None];m=L==part['bell_ring'];col[m]=C(88,74,58)*(1+.3*noise(p0[m],.012,3,54))[:,None];m=L==part['clapper'];col[m]=C(62,56,50)*(1+.3*noise(p0[m],.012,3,55))[:,None]
m=L==part['buckle'];col[m]=C(150,120,70)*(1+.35*noise(p0[m],.012,3,56))[:,None]
# ---- relief in the frame of the picture, and out
HH=full(H_);idx=ni.distance_transform_edt(~M,return_distances=False,return_indices=True);HH=HH[tuple(idx)];HH=ni.gaussian_filter(HH,.6);gy,gx=np.gradient(HH);same=lambda a:a
gu,gv=gx[M],-gy[M];lu,lv=np.linalg.norm(TU,axis=1)+1e-12,np.linalg.norm(TV,axis=1)+1e-12;tu,tv=TU/lu[:,None],TV/lv[:,None]
edge=ni.binary_erosion(M,iterations=2)[M];gu,gv=gu*edge,gv*edge;nn=ns-tu*np.clip(gu/lu,-1.2,1.2)[:,None]-tv*np.clip(gv/lv,-1.2,1.2)[:,None];nn/=np.linalg.norm(nn,axis=1)[:,None]
Tt=tu-n0*(tu*n0).sum(1)[:,None];Tt/=np.linalg.norm(Tt,axis=1)[:,None]+1e-9;Bt=tv-n0*(tv*n0).sum(1)[:,None];Bt/=np.linalg.norm(Bt,axis=1)[:,None]+1e-9
g11=(Tt*Bt).sum(1);a_,b_=(nn*Tt).sum(1),(nn*Bt).sum(1);det=1-g11**2+1e-6;nt=np.stack([(a_-g11*b_)/det,(b_-g11*a_)/det,np.maximum((nn*n0).sum(1),.12)],1);nt/=np.linalg.norm(nt,axis=1)[:,None]
def down(a,n=1024):
    a=full(a)[tuple(idx)];return a.reshape(n,S//n,n,S//n,-1).mean((1,3))
c=np.clip(down(np.clip(col,0,1)),0,1)**(1/2.2);nt=down(nt);nt/=np.linalg.norm(nt,axis=2)[:,:,None];import os;os.makedirs(sys.argv[4],exist_ok=True)
Image.fromarray(np.round(c*255).astype(np.uint8)).save(sys.argv[4]+f'/cow_{WHICH}.webp',quality=93,method=6)
if WHICH=='c':Image.fromarray(np.round((nt*.5+.5)*255).astype(np.uint8)).save(sys.argv[4]+'/cow_n.webp',quality=93,method=6)
print(WHICH,os.path.getsize(sys.argv[4]+f'/cow_{WHICH}.webp')//1000,'kB, %.0f s'%(time.time()-t0))

for n_,m in(('flank',skin&(y>-.5)&(y<.0)&(h>.85)&(h<1.2)),('shoulder',skin&(y>.2)&(y<.45)&(h>.8)&(h<1.15)),('neck',skin&(y>.5)&(y<.7)&(h>.85)),('head',(isH>.8)&(u<.42)&(ear<.1)),('legs',skin&(h>.15)&(h<.5)&(y>-1.12)),('rump',skin&(y<-.7)&(h>.9)&(y>-1.1))):print('  ',n_,np.round(255*np.clip(col[m],0,1).mean(0)**(1/2.2)).astype(int))
