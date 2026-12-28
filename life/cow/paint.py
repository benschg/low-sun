# colour and relief of the cow: python paint.py low.npz outfolder. Everything is worked out per picture point from its place on the body, so that sheets meet without a visible edge.
import sys,time,numpy as np
from numba import njit,prange
from scipy import ndimage as ni
from PIL import Image
from parts import *
from bones import names,head as BH
t0=time.time();z=np.load(sys.argv[1]);S=2048
P,F,U,lab,weld,AP=z['P'],z['F'],z['U'],z['lab'],z['weld'],z['AP'];part={r[0]:int(r[3]) for r in z['parts']}
Tn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);VN=np.zeros_like(AP)
for c in range(3):np.add.at(VN,weld[F[:,c]],Tn)

for r in z['parts']:
    if r[0].replace('_m','') in('lash','earhair','tassel'):q_=slice(int(r[1]),int(r[1])+int(r[2]));VN[q_]=tuftnormal(r[0],AP[q_])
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
I,Bc=raster(U.astype(float),S);M=I>=0;f=I[M];b=Bc[M].astype(float);p0=(P[F[f]]*b[:,:,None]).sum(1);n0=(VN[F[f]]*b[:,:,None]).sum(1);n0/=np.linalg.norm(n0,axis=1)[:,None];L=lab[f]
E1,E2=P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]];d1,d2=U[:,1]-U[:,0],U[:,2]-U[:,0];D=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];D=np.where(np.abs(D)<1e-14,1e-14,D);TU=((E1*d2[:,1:]-E2*d1[:,1:])/D[:,None])[f]/S;TV=((E2*d1[:,:1]-E1*d2[:,:1])/D[:,None])[f]/S # metres per picture point, along u and up the picture
skin=L<100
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
# ---- the fine surface under each point
B=body();Q,Lf=B.packed();ps=p0.copy();ns=n0.copy();s=np.where(skin)[0];hd=np.zeros(len(p0));u_=(p0-HO)@HU;v_=(p0-HO)@HV
q=p0[s];q=onto(q,Q,Lf,9,.005);far=np.linalg.norm(q-p0[s],axis=1)>.035;q[far]=p0[s][far];ps[s]=q;hh=(u_[s]>-.06)&(v_[s]>-.25)&(p0[s,1]>.95)|(p0[s,2]<.16)
g=np.where(hh[:,None],grad(q,Q,Lf,.0012),(grad(q,Q,Lf,.004)+grad(q,Q,Lf,.007))/2);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;bad=(g*n0[s]).sum(1)<.25;g[bad]=n0[s][bad];ns[s]=g
occ=np.ones(len(p0));o=0
for h,w in((.004,.8),(.010,1.),(.022,.8),(.045,.5)):o=o+w*np.clip((h-field(q+g*h,Q,Lf))/h,0,1)
occ[s]=np.clip(1-.36*o,.38,1);occ[s[far|bad]]=.8;w_=st(-.68,-.74,ps[:,1])*st(.60,.66,ps[:,2])*st(.98,.90,ps[:,2])*(np.abs(ps[:,0])<.2);occ=np.maximum(occ,.8*w_);print('surface %.0f s'%(time.time()-t0),'far',far.sum(),'turned',bad.mean())
x,y,h=np.abs(ps[:,0]),ps[:,1],ps[:,2];u,v=(ps-HO)@HU,(ps-HO)@HV;ax=ps*[1,1,1]
H_=np.zeros(len(p0)) # fine height, metres
# ---- lie of the hair
wh=H(.15,0,0);dirn=np.stack([.10*np.sign(ps[:,0]),-1+0*x,-.55+0*x],1)
def mixd(a,d,m):return a*(1-m[:,None])+np.asarray(d)*m[:,None]
dirn=mixd(dirn,[0,-.75,-.75],st(.55,.8,y));leg=st(.80,.62,h)*np.where((y>.3)&(y<.62)|(y<-.45),1,0)*st(.09,.13,x);dirn=mixd(dirn,[0,-.12,-1],leg);dirn=mixd(dirn,[0,-.45,-1],st(-.62,-.80,y)*(1-leg)*.8);dirn=mixd(dirn,[0,0,-1],st(-.90,-.94,y))
isH=st(-.06,.05,u)*st(.90,.99,y)*st(-.27,-.22,v);rad=ps-wh;rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-6;face=np.where((u>.15)[:,None],HU*.9+rad*.5,rad);cheek=-HU*.6-HV*.75;dh=face*(1-st(-.03,-.08,v))[:,None]+cheek*st(-.03,-.08,v)[:,None];dirn=mixd(dirn,dh,isH)
wv=np.stack([noise(ps,.16,2,1),noise(ps,.16,2,2),noise(ps,.16,2,3)],1);dirn=dirn+wv*.30
for k in('ear_f','ear_b','ear_f_m','ear_b_m'):m=L==part[k];dirn[m]=ES*(np.array([-1,1,1]) if k.endswith('_m') else 1)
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
hair=np.clip(.8*f1+.5*f2,-2.6,2.6)
# ---- coat
C=lambda *a:(np.array(a)/255.)**2.2
col=np.zeros((len(p0),3));base,dark,light,cream=C(121,109,94),C(62,54,47),C(152,139,121),C(180,168,150)
def lay(c,m):
    global col;col=col*(1-m[:,None])+np.asarray(c)*m[:,None]
n1,n2,n3=noise(ps,.45,3,4),noise(ps,.12,3,5),noise(ps,.035,2,6);col[:]=base;col*=np.exp(.10*n1+.07*n2+.05*n3)[:,None]
d=.70*st(.05,.66,y)*st(1.44,1.22,h)+.22*st(1.0,1.2,h)*st(-.1,-.5,y)*st(.10,.2,x)+.55*st(.50,.9,y)+.42*st(-.25,-.66,y)*st(1.30,1.0,h)+.62*st(.78,.36,h)*st(.08,.14,x)+.25*st(.95,.72,h)*st(.0,.3,y)
lay(dark,np.clip(d+.16*n1+.08*n2,0,.82))
back=st(.10,.02,x)*st(1.25,1.36,h)*st(.75,.45,y);lay(light,np.clip(back*(.55+.3*n2),0,1))
lay(light,np.clip(.42*st(.80,.58,h)*st(.55,.10,y)*st(-.60,-.30,y)+.35*st(-.2,.5,-ns[:,2])*st(.95,.70,h)*st(.55,.10,y)*st(.50,.58,h),0,.75)) # belly
ins=np.clip(-ns[:,0]*np.sign(ps[:,0]),0,1)*st(.08,.14,x);lay(light,ins*st(.36,.62,h)*st(.95,.8,h)*.35) # inside of the legs
lay(C(62,50,41),st(.44,.30,h)*st(.10,.16,h)*np.clip(.42+.35*ns[:,1]+.15*n2,0,.7)*(x>.1));lay(C(150,130,108),st(.155,.115,h)*st(.075,.10,h)*(x>.1)*.45)
# head
hm=isH;lay(dark,hm*np.clip(.72+.14*n1+.10*n2,0,1)*.92);lay(C(128,105,83),hm*st(.045,.0,x)*st(.30,.10,u)*st(-.06,.0,v)*(.55+.3*n2));lay(C(50,41,35),hm*np.clip(st(.20,.34,u)*st(.45,.38,u)*.62+.1*n2,0,1))
eyeS=EYE*[1,1,1];re=np.linalg.norm(np.stack([x,y,h],1)-eyeS,axis=1);lay(C(44,34,28),st(.050,.028,re)*.75);lay(C(22,17,15),st(.0268,.0225,re+.0012*n3)*hm);lay(C(150,128,105),hm*np.exp(-((re-.047)/.010)**2)*.35*st(-.2,.3,v+.05-ps[:,2]*0))
jaw=hm*st(-.12,-.20,v)*st(.40,.33,u)*st(.02,.12,u);lay(light,jaw*.35)
# muzzle: pale ring, dark nose
wob=.007*n2+.004*n3;ringm=hm*st(.408,.452,u+1.6*wob+.10*np.clip(-v-.09,0,.1)+.12*np.clip(v+.01,-.05,0));lay(cream,ringm*np.clip(.90+.10*n3,0,.95));nosep=np.stack([x,u,v],1)
np_=np.clip(np.maximum(st(.468,.480,u+.45*np.clip(v+.045,-.03,.05)*0+wob*.6-.35*np.clip(x-.052,0,.03)),st(.0185,.0120,np.min([np.linalg.norm(nosep-np.array([a,b,c]),axis=1) for a,b,c in((.050,.514,-.047),(.060,.503,-.037),(.066,.488,-.034),(.069,.476,-.038))],axis=0)+wob*.4)),0,1)*st(-.094,-.084,v+wob*.5)*hm;lay(C(46,42,42),np_*.97);lay(C(66,56,53),np_*np.clip(n3,0,1)*.6)
lip=st(.0055,.002,np.abs(v+.0885-.02*0)-.0+.0*u)*st(.40,.42,u)*0;Qs=Q[Q[:,0]==0]
nm=Q[[i for i,a in enumerate(B.name) if a=='nostril']];dn=np.min([np.linalg.norm(np.stack([x,y,h],1)-(k[9:12]*(1-w)+k[12:15]*w),axis=1)-(k[15]*(1-w)+k[16]*w) for k in nm for w in(0,.25,.5,.75,1)],axis=0);hole=st(.0035,-.0005,dn)*hm*(ns@HU>-9);lay(C(20,15,15),np.clip(hole,0,1)*.9)
mouth=B.name.index('mouth');km=Q[[i for i,a in enumerate(B.name) if a=='mouth']];dm=np.min([np.linalg.norm(np.stack([x,y,h],1)-(k[9:12]*(1-w)+k[12:15]*w),axis=1) for k in km for w in np.linspace(0,1,9)],axis=0);lay(C(34,26,25),st(.0055,.0022,dm)*hm*.85)
# udder and teats: by how near the parts of the body are, not by sheet
def near(*n_):return field(np.stack([x,y,h],1),Q[[i for i,a in enumerate(B.name) if a in n_]],Lf)
du_=near('udder');dl_=near('hind leg','thigh','kneecap','flank fold','ham','ham inside','achilles','heel bone','web','tensor');UD=st(.040,.004,du_)*st(-.022,.022,dl_-du_)*st(.86,.72,h)*(y<-.2)*(y>-.92)*skin;TE=st(.006,.001,near('teat'))*st(.565,.54,h)*skin
ud=UD;lay(C(168,139,120),ud*.80);teat=TE;lay(C(146,109,95),teat*.9);lay(C(110,80,70),teat*st(.500,.488,h)*.7)
veins=np.abs(noise(ps,.075,2,9));H_+=UD*st(.10,.0,veins)*.0014
# tail
tl=st(-.90,-.935,y)*(x<.045);lay(light,tl*st(.70,.95,h)*.35);lay(C(56,45,37),tl*st(.66,.52,h)*.95)
hairy=np.ones(len(p0));hairy*=1-.94*np_;hairy*=1-.65*ud;hairy*=1-teat;hairy*=st(.022,.026,re)
# hooves
hf=st(.083,.077,h+.003*n2-.010*np.clip(np.abs(y-np.where(y>0,.46,-.82))-.02,0,.05)*0)*skin*(h<.12);hoofc=C(52,45,40)*(1+.35*noise(ps*[1,1,6],.05,2,12))[:,None];col=col*(1-hf[:,None])+hoofc*hf[:,None];lay(C(108,92,74),hf*st(.030,.0,h)*.55);hairy*=1-hf;H_+=hf*(.0007*np.sin(h*2*np.pi/.0085+3*n2)+.0006*noise(ps*[3,3,.35],.012,2,13));dew=np.isin([1],[1])[0]
dq=Q[[i for i,a in enumerate(B.name) if a=='dewclaw']];dd=np.min([np.linalg.norm(np.stack([x,y,h],1)-(k[9:12]*(1-w)+k[12:15]*w),axis=1)-(k[15]*(1-w)+k[16]*w) for k in dq for w in(.6,1)],axis=0);dc=st(.006,.002,dd)*skin*(h<.135);lay(C(48,41,36),dc*.9);hairy*=1-dc
# ears
for k in('ear_f','ear_f_m','ear_b','ear_b_m'):
    m=L==part[k];sg=np.array([-1,1,1]) if k.endswith('_m') else np.ones(3);r=p0[m]*sg-EAR0;sa=r@ES/EL;ta=np.abs((r@ET-.012*np.sin(np.pi*np.clip(sa,0,1)))/np.maximum(leaf(np.clip(sa,0,1)),.012));nn=n2[m]*.15
    if 'f' in k.split('_')[1]:c=C(150,134,115)*(1+.25*n2[m])[:,None]+0*r;e=st(.55,.95,ta+nn);c=c*(1-e[:,None])+dark*1.5*e[:,None];g_=st(.45,.02,sa)*st(.85,.2,ta);c=c*(1-.55*g_[:,None])+C(150,108,90)*.55*g_[:,None];e=st(.80,.97,sa+nn*.4);c=c*(1-e[:,None])+dark*e[:,None];deep=st(.22,.02,sa)*st(.8,.1,ta);c*=(1-.55*deep)[:,None]
    else:c=dark*1.25*(1+.25*n1[m])[:,None]+0*r;e=st(.86,1.0,ta);c=c*(1-e[:,None])+light*.8*e[:,None]
    col[m]=c;occ[m]=1;H_[m]+=.0006*hair[m]*('_f' in k)
# hair over all of it
sk=skin|np.isin(L,[part[k] for k in('ear_f','ear_f_m','ear_b','ear_b_m')]);hs=hairy*sk;col*=np.exp(hs*(.062*hair+.045*n2+.05*n1))[:,None];tip=np.clip(f2-1.2,0,1)*hs*.07;col=col*(1-tip[:,None])+light*1.05*tip[:,None];H_+=hs*(.00016*f1+.00020*f2+.00035*f3)
# pebbles of the wet nose
def cells(p,s,seed):
    q=p/s;k=np.floor(q).astype(int);d1=np.full(len(p),9.);d2=np.full(len(p),9.)
    for a in range(-1,2):
        for b_ in range(-1,2):
            for c in range(-1,2):
                kk=k+[a,b_,c];j=(kk*[73,179,283]+seed);r=np.stack([TAB[j[:,0]&63,j[:,1]&63,(j[:,2]+i*17)&63] for i in range(3)],1);d=np.linalg.norm(kk+r-q,axis=1);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
    return d2-d1
ce=cells(ps[hm>.3],.0052,3);H_[hm>.3]+=np_[hm>.3]*.0009*st(0,.35,ce);col[hm>.3]*=(1-np_[hm>.3]*.35*st(.18,.0,ce))[:,None]
# dried mud and dust
mz=np.maximum.reduce([st(.50,.16,h)*.52,st(-.45,-.75,y)*st(.95,.60,h)*st(.12,.18,x)*.46,st(.70,.58,h)*(y<.3)*(y>-.4)*.30,(tl*st(.60,.40,h))*.5])*skin*(1-isH);mn=.5+.5*noise(ps*[1,1,.75],.075,4,21)+.22*n3;mud=.85*st(-.05,.22,mz-(1-mn)*.92)*(1-hf*.45)*(1-UD);H_+=mud*(.0010+.0007*noise(ps,.012,3,22));mudc=C(104,88,68)*(1+.28*noise(ps,.03,3,23))[:,None];col=col*(1-.86*mud[:,None])+mudc*.86*mud[:,None];crack=st(.10,.0,cells(ps[mud>.3],.011,9));col[mud>.3]*=(1-.35*crack)[:,None]
dust=st(.34,.05,h)*skin*(.28+.2*n2);lay(C(126,110,88),np.clip(dust,0,.4))
# ---- the parts
def near_line(p,pts):
    t=np.zeros(len(p));bd=np.full(len(p),9.);acc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    for i in range(len(pts)-1):
        a_,b_=pts[i],pts[i+1];w=np.clip(((p-a_)@(b_-a_))/((b_-a_)@(b_-a_)),0,1);d=np.linalg.norm(p-a_-w[:,None]*(b_-a_),axis=1);m=d<bd;bd[m]=d[m];t[m]=acc[i]+w[m]*(acc[i+1]-acc[i])
    return t/acc[-1]
for k in('horn','horn_m'):
    m=L==part[k];r=p0[m]*([-1,1,1] if k=='horn_m' else [1,1,1]);t=near_line(r,np.array([a for a,_ in HORN]));w=noise(r,.05,3,31);str_=noise(r*[1,1,1],.008,2,32);c=C(98,84,68)*(1-st(.02,.35,t+.08*w))[:,None]+C(172,157,128)*st(.02,.35,t+.08*w)[:,None];e=st(.58,.82,t+.05*w);c=c*(1-e[:,None])+C(42,35,32)*e[:,None];c*=(1+.16*str_)[:,None];rg=np.sin(t*2*np.pi*16+2*w)*st(.42,.10,t);c*=(1+.10*rg)[:,None];col[m]=c;H_[m]=.0007*rg+.0003*str_;occ[m]=.75+.25*st(-.02,.08,t)
for k in('eye','eye_m'):
    m=L==part[k];r=p0[m]*([-1,1,1] if k=='eye_m' else [1,1,1])-EYE;a_,b_=r@EB/ER,r@EC/ER;rr=np.hypot(a_,b_);an=np.arctan2(b_,a_);iris=C(27,19,14)*(1+.35*np.sin(an*37)*np.sin(an*23+1))[:,None];pu=st(1.05,.92,np.hypot(a_/.52,b_/.27));c=iris*(1-pu[:,None])+C(9,10,16)*pu[:,None];w=st(.74,.84,rr);c=c*(1-w[:,None])+C(110,92,82)*w[:,None]*(1-.6*st(.9,1.,rr))[:,None];lim=np.exp(-((rr-.74)/.05)**2);c*=(1-.7*lim)[:,None];lid=st(.12,.50,b_);c*=(1-.70*lid)[:,None];col[m]=c;occ[m]=1
for k,c0,c1 in(('lash',C(24,19,16),C(38,30,25)),('earhair',C(120,106,90),C(84,73,62)),('tassel',C(48,38,31),C(66,54,44))):
    for kk in(k,k+'_m'):
        if kk in part:m=L==part[kk];col[m]=c0+(c1-c0)*np.clip(b[m][:,2:3],0,1);col[m]*=np.exp(.18*rn.normal(size=m.sum()))[:,None]
c_,(O,X,Y,Z,an_,rc)=collar(B);m=L==part['collar'];r=p0[m]-O;sz=r@Z;ang=np.arctan2(r@X,r@Y)%(2*np.pi);rad_=np.hypot(r@X,r@Y);outer=(n0[m]*(X*np.sin(ang)[:,None]+Y*np.cos(ang)[:,None])).sum(1);arc=np.interp(ang,np.r_[an_,2*np.pi],np.r_[0,np.cumsum(.5*(rc+np.roll(rc,-1))*2*np.pi/len(rc))]);w=noise(p0[m],.03,4,41);gr=noise(p0[m],.0045,2,42)
c=C(64,40,26)*(1+.35*w+.16*gr)[:,None];wear=st(.030,.040,np.abs(sz))*st(-.4,.5,w);c=c*(1-.55*wear[:,None])+C(136,98,64)*.55*wear[:,None];stl=np.exp(-((np.abs(sz)-.0325)/.0011)**2)*(np.sin(arc*2*np.pi/.0085)>-.35);c=c*(1-.8*stl[:,None])+C(190,168,128)*.8*stl[:,None];hh_=-.0008*np.exp(-((np.abs(sz)-.0325)/.0022)**2)+.0010*stl+.00025*gr
pit=.047;k_=np.round(arc/pit)*pit;away=np.abs((ang-1.88))>.62;rs=np.hypot(arc-k_,np.abs(sz)-.0185);stud=st(.0066,.0056,rs)*away;c=c*(1-stud[:,None])+C(176,136,74)*(1-.45*st(.003,.0062,rs))[:,None]*stud[:,None];c*=(1-.5*np.exp(-((rs-.0072)/.0012)**2)*away)[:,None];hh_=hh_*(1-stud)+stud*.0032*np.sqrt(np.clip(1-(rs/.0066)**2,0,1))
rz=np.hypot((arc-k_-pit/2+pit*(arc<k_))*1.0,sz);cr=((np.abs(arc-(np.floor(arc/pit)+.5)*pit)<.0022)&(np.abs(sz)<.0075))|((np.abs(sz)<.0022)&(np.abs(arc-(np.floor(arc/pit)+.5)*pit)<.0075));cr=cr*away;c=c*(1-.75*cr[:,None])+C(196,176,140)*.75*cr[:,None];hh_=hh_+.0008*cr;c*=np.where(outer>.3,1,.55)[:,None];col[m]=c;H_[m]=hh_;occ[m]=1
top=BELL[2]-.040;m=L==part['bell_out'];r=p0[m]-BELL;zb=top-p0[m][:,2];an=np.arctan2(r[:,0],r[:,1]);w=noise(p0[m],.05,4,51);w2=noise(p0[m],.012,3,52)
def ridge(c0,w0):return np.exp(-((zb-c0)/w0)**2)
hb=.0016*ridge(.046,.0022)+.0010*ridge(.052,.0014)+.0016*ridge(.112,.0022)+.0010*ridge(.106,.0014)+.0018*ridge(.150,.003)
aa=(an+np.pi/4)%(np.pi/2)-np.pi/4;Rb=np.hypot(r[:,0],r[:,1]);sx=aa*Rb;zc=zb-.079;shield=st(.0205,.0190,np.maximum(np.abs(sx)*1.15,np.where(zc>0,np.hypot(sx,zc*.85),np.abs(zc))));cross=((np.abs(sx)<.0036)&(np.abs(zc)<.0115))|((np.abs(zc)<.0036)&(np.abs(sx)<.0115));hb+=.0013*shield+.0014*ni.gaussian_filter1d(cross.astype(float),0.01);hb+=.0002*w2
c=C(118,92,50)*(1+.30*w+.16*w2)[:,None];pat=st(.10,.55,w+.5*w2)*.55+.35*st(.10,.0,hb/.0016)*shield*0;c=c*(1-pat[:,None])+C(50,43,33)*pat[:,None];hi_=st(.0008,.0018,hb-.0013*shield)+.35*cross;c=c*(1-.35*hi_[:,None])+C(184,154,98)*.62*hi_[:,None];hi_=np.clip(hi_,0,1);lowr=st(.0013,.0004,hb)*(ridge(.049,.010)+ridge(.109,.010)+shield*0+np.exp(-((np.maximum(np.abs(sx)*1.15,np.abs(zc))-.021)/.0016)**2));c*=(1-.62*np.clip(lowr,0,1))[:,None];col[m]=c;H_[m]=hb
m=L==part['bell_in'];col[m]=C(66,49,29)*(1+.3*noise(p0[m],.03,3,53))[:,None]*(.35+.65*st(.02,.15,top-p0[m][:,2]))[:,None];m=L==part['bell_ring'];col[m]=C(88,74,58)*(1+.3*noise(p0[m],.012,3,54))[:,None];m=L==part['clapper'];col[m]=C(62,56,50)*(1+.3*noise(p0[m],.012,3,55))[:,None]
m=L==part['buckle'];col[m]=C(150,120,70)*(1+.35*noise(p0[m],.012,3,56))[:,None]
# ---- relief in the frame of the picture, and out
col*=(.30+.70*st(.25,.95,occ))[:,None]**1.0
HH=full(H_);idx=ni.distance_transform_edt(~M,return_distances=False,return_indices=True);HH=HH[tuple(idx)];HH=ni.gaussian_filter(HH,.6);gy,gx=np.gradient(HH);same=lambda a:a
gu,gv=gx[M],-gy[M];lu,lv=np.linalg.norm(TU,axis=1)+1e-12,np.linalg.norm(TV,axis=1)+1e-12;tu,tv=TU/lu[:,None],TV/lv[:,None]
edge=ni.binary_erosion(M,iterations=2)[M];gu,gv=gu*edge,gv*edge;nn=ns-tu*np.clip(gu/lu,-1.2,1.2)[:,None]-tv*np.clip(gv/lv,-1.2,1.2)[:,None];nn/=np.linalg.norm(nn,axis=1)[:,None]
Tt=tu-n0*(tu*n0).sum(1)[:,None];Tt/=np.linalg.norm(Tt,axis=1)[:,None]+1e-9;Bt=tv-n0*(tv*n0).sum(1)[:,None];Bt/=np.linalg.norm(Bt,axis=1)[:,None]+1e-9
g11=(Tt*Bt).sum(1);a_,b_=(nn*Tt).sum(1),(nn*Bt).sum(1);det=1-g11**2+1e-6;nt=np.stack([(a_-g11*b_)/det,(b_-g11*a_)/det,np.maximum((nn*n0).sum(1),.12)],1);nt/=np.linalg.norm(nt,axis=1)[:,None]
def down(a,n=1024):
    a=full(a)[tuple(idx)];return a.reshape(n,S//n,n,S//n,-1).mean((1,3))
c=np.clip(down(np.clip(col,0,1)),0,1)**(1/2.2);nt=down(nt);nt/=np.linalg.norm(nt,axis=2)[:,:,None];import os;os.makedirs(sys.argv[2],exist_ok=True)
Image.fromarray(np.round(c*255).astype(np.uint8)).save(sys.argv[2]+'/cow_c.webp',quality=93,method=6);Image.fromarray(np.round((nt*.5+.5)*255).astype(np.uint8)).save(sys.argv[2]+'/cow_n.webp',quality=93,method=6)
Image.fromarray(np.round(c*255).astype(np.uint8)).save(sys.argv[2]+'/cow_c.png');Image.fromarray(np.round((nt*.5+.5)*255).astype(np.uint8)).save(sys.argv[2]+'/cow_n.png');print([os.path.getsize(sys.argv[2]+f'/cow_{q}.webp')//1000 for q in'cn'],'kB, %.0f s'%(time.time()-t0))
