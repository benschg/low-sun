# Paints the sheep: colour by place on the animal, by lock and by depth in the wool, and finishes the relief. python paint.py <work folder> <folder for sheep_c.webp, sheep_n.webp>
import sys,types,numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.modules['openvdb']=types.ModuleType('openvdb');sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.');import shape as S
W,OUT=sys.argv[1:3];Z=np.load(W+'/low.npz');PX=Z['normal'].shape[0];names=[str(n) for n in Z['names']]
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(p,f,seed=0):
    p=np.asarray(p,float)*f+seed*17.3+100;i=np.floor(p).astype(np.int64);u=p-i;u=u*u*(3-2*u);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=((i[...,0]+a)*73856093^(i[...,1]+b)*19349663^(i[...,2]+c)*83492791)&0x7fffffff;h=(h*1103515245+12345)&0x7fffffff;h=(h^(h>>13))*1274126177&0x7fffffff
                o=o+(h/0x7fffffff*2-1)*(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
    return o
def fbm(p,f,s=0,n=3):return sum(noise(p,f*2**k,s+k*5)/2**k for k in range(n))/1.6
# which part lies where in the picture, and where on the animal: every triangle filled in
part=np.full((PX,PX),-1,np.int16);pos=np.zeros((PX,PX,3),np.float32);res=np.ones((PX,PX),np.float32)*.001
for k,n in enumerate(names):
    p,uv,t=Z[f'full_{n}_p'],Z[f'full_{n}_u'],Z[f'full_{n}_t'];q=np.stack([uv[:,0]*PX,(1-uv[:,1])*PX],1)-.5
    for f in t:
        a,b,c=q[f];lo=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int),0);hi=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1,PX);X,Y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9:continue
        v=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;m=(v>=-.02)&(w>=-.02)&(v+w<=1.02);y,x=Y[m],X[m];part[y,x]=k;pos[y,x]=p[f[0]]*(1-v[m]-w[m])[:,None]+p[f[1]]*v[m][:,None]+p[f[2]]*w[m][:,None]
        A=np.linalg.norm(np.cross(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]]));res[y,x]=np.sqrt(A/abs(d))   # metres to one dot of the picture
print('PAINT filled %.2f of the picture'%((part>=0).mean()),{n:'%.2f mm'%(2000*np.median(res[part==k])) for k,n in enumerate(names)})
rest=Z['rest'].astype(np.float32)*1.8-.6;hit=(Z['rest'].sum(2)>0)&(np.linalg.norm(rest-pos,axis=2)<.08);P=np.where(hit[...,None],rest,pos).astype(float);wool=Z['wool'].astype(np.float32);fold=Z['fold'][...,0].astype(np.float32);fold=np.where(hit,fold,1)
C=np.zeros((PX,PX,3),np.float32);H=np.zeros((PX,PX),np.float32)   # colour as the eye sees it, 0..255, and small relief in metres
rgb=lambda *a:np.array(a,np.float32)
BLACK=np.array((35,32,31),np.float32);C2=np.zeros_like(C)   # the second coat: the black sheep of the flock
def dark(c,ref=200.,to=BLACK):return to*np.clip(c.mean(1)/ref,.3,1.2)[:,None]**.9
def mix(c,to,a):return c+(np.asarray(to,np.float32)-c)*np.asarray(a)[...,None]
M=lambda *n:np.isin(part,[names.index(x) for x in n])
# wool
m=M('fleece','tail');p=P[m];x,y,z=p.T;dep,tip,lk=wool[m].T;fo=fold[m];tl=part[m]==names.index('tail');h=S.tohead(p);big=fbm(p,5,1);mid=fbm(p,17,4);cap=(1-ss(.0,.03,S.onhead(h)))*ss(-.05,.03,h[:,1])
c=np.tile(rgb(222,214,196),(len(p),1));c=mix(c,rgb(207,195,169),np.clip(.35+.6*mid,0,.7));c=mix(c,rgb(230,225,212),ss(.3,1.,(lk*7.3)%1)*.30)
c=mix(c,rgb(196,190,177),ss(.62,.74,z)*(1-ss(.30,.40,y))*(.42+.35*big))                                          # the back: grey from rain and dust
low=ss(.54,.35,z+.05*big);c=mix(c,rgb(186,164,122),np.clip(low*(.55+.45*mid),0,.8))                                # below: yellowish, dirty
br=ss(-.33,-.45,y)*ss(.68,.48,z+.05*mid)*(1-.4*tl);c=mix(c,rgb(160,134,94),np.clip(br*(.32+.5*mid),0,.55));c=mix(c,rgb(176,152,112),np.clip(tl*ss(.70,.45,z)*(.50+.5*mid),0,.6))  # behind and the tail
c=mix(c,rgb(150,126,92),np.clip(ss(.36,.29,z)*(.22+.5*mid),0,.42));c=mix(c,rgb(184,162,124),np.clip(ss(.26,.36,y)*ss(.72,.55,z)*(.30+.5*mid),0,.5))    # cuffs, breast
c=mix(c,rgb(222,213,197),cap*.6);sh=np.clip(.89+.11*ss(.10,.8,fo),0,1);c*=(sh**rgb(.62,.70,.86)[:,None]).T;c*=(1+.04*noise(p,300,9)+.03*mid)[:,None];C[m]=c;H[m]=.00015*noise(p,330,3)
c=np.tile(rgb(62,57,53),(len(p),1));c=mix(c,rgb(49,45,42),np.clip(.3+.7*mid,0,.7));c=mix(c,rgb(82,70,59),np.clip(tip*.45,0,.45));c=mix(c,rgb(88,71,56),np.clip(ss(.60,.76,z)*(.40+.35*big+.25*((lk*7.3)%1)),0,.75)*(1-cap*.6));c=mix(c,rgb(62,51,43),np.clip(ss(.45,.68,z)*(.22+.4*mid),0,.4))   # bleached by the sun along the back
c=mix(c,rgb(70,60,49),np.clip(low*(.12+.35*mid),0,.35));c*=(sh**.5)[:,None]*(1+.05*noise(p,300,9)+.05*mid)[:,None];C2[m]=c
LEN=np.zeros((PX,PX),np.float32);LEN[m]=np.where(tl,S.woollen(p,True),S.woollen(p))+2.*mid*(1-cap)                 # length of the strands, mm
# head
m=M('head');p=S.tohead(P[m]);q=p.copy();q[:,0]=np.abs(q[:,0]);x,y,z=q.T;fo=fold[m];st=p*np.array([1,.22,1]);hair=noise(st,620,5)*.6+noise(st,300,6)*.6;big=fbm(p,24,3)
c=np.tile(rgb(214,206,192),(len(p),1));c=mix(c,rgb(188,173,149),np.clip(.30+.7*big,0,.65))
thin=np.maximum(ss(.030,.012,np.linalg.norm((q-S.EYE)*[1,1,1.15],axis=1))*.75,ss(.016,.004,x)*ss(.07,.13,y)*(z>0)*.45);thin=np.maximum(thin,ss(.024,.010,np.abs(z+.012))*ss(.10,.13,y)*ss(.19,.16,y)*.30);c=mix(c,rgb(186,158,143),thin)   # skin shows through where the hair is short
c=mix(c,rgb(196,177,155),ss(-.02,-.06,z)*.5);mz=ss(.175,.232,y+.016*big);c=mix(c,rgb(196,166,150),mz*.65);nl=np.minimum.reduce([S.cone(q.astype(np.float32),a,b,0,0) for a,b in(((.0205,.2460,-.0035),(.0165,.2510,-.0095)),((.0165,.2510,-.0095),(.0085,.2560,-.0150)))])
c=mix(c,rgb(158,130,120),ss(.0120,.0050,nl)*.60);c=mix(c,rgb(40,29,27),ss(.0058,.0043,nl)*.95);c=mix(c,rgb(150,112,104),ss(.0030,.0008,x)*ss(.235,.250,y)*ss(-.034,-.028,z)*ss(-.004,-.012,z)*.7)
ml=[(0,.2560,-.0300),(.0120,.2480,-.0315),(.0235,.2270,-.0345),(.0280,.2050,-.0350),(.0305,.1880,-.0325)];md=np.minimum.reduce([S.cone(q.astype(np.float32),ml[i],ml[i+1],0,0) for i in range(4)]);c=mix(c,rgb(198,160,140),ss(.012,.003,md)*.45);c=mix(c,rgb(92,60,52),ss(.0030,.0008,md)*.85)
c=mix(c,rgb(150,139,98),np.clip(ss(.022,.006,md)*ss(.17,.21,y)*(.30+.55*fbm(p,60,8)),0,.45))                       # green and brown from the grass
e=q-S.EYE;eu,ev=e@S.EU,e@S.EV;ed=e@S.ED;k=np.clip(1-(eu/.0120)**2,0,1);edge=np.where(ev>0,ev-.0056*k**.8,-ev-.0047*k**.8);near=(np.abs(eu)<.017)&(ed>-.006)&(np.abs(ev)<.026);off=np.maximum(edge,np.abs(eu)-.0124)
c=mix(c,rgb(158,130,116),near*ss(.012,.003,off)*.65);c=mix(c,rgb(44,33,29),near*ss(.0036,.0016,off)*.95)
tr=S.cone(q.astype(np.float32),(.0560,.1030,.0170),(.0470,.1290,-.004),0,0);c=mix(c,rgb(150,112,78),ss(.0075,.0015,tr)*.55)   # where tears run
c=mix(c,rgb(214,205,186),ss(.004,-.02,y)*.5);c*=np.clip(.50+.50*ss(.25,.92,fo),0,1)[:,None]**np.array([.75,.9,1.05]);c*=(1+.095*hair+.03*big)[:,None];C[m]=c;H[m]=.00042*hair*(1-.8*ss(.235,.25,y));wl=1-ss(.0,.03,S.onhead(p));le=1.9+3.2*wl*ss(.10,.05,y);le*=ss(.232,.205,y)*np.where(near,ss(.0022,.0075,off),1);LEN[m]=le
c2=dark(c,196.);c2=mix(c2,rgb(66,58,54),np.clip(ss(.018,.0,x)*ss(.05,.12,y)*(z>0)*.40+.18*(big>0)*big,0,.5));c2=mix(c2,rgb(60,50,47),mz*.45*(c.mean(1)>95));c2=mix(c2,rgb(18,14,13),near*ss(.0036,.0016,off)*.8);C2[m]=c2
# ears
m=M('earL','earR');u,v,sd=wool[m].T;v=v*2-1;ins=sd>.5;p=S.tohead(P[m]);st=noise(np.stack([u*.12*.25,v*.03,sd],1),900,2);c=np.tile(rgb(206,195,178),(len(p),1));pk=ins*ss(.92,.45,np.abs(v)+.10*fbm(p,50,3))*ss(1.02,.75,u);c=mix(c,rgb(198,152,136),pk*.70);c=mix(c,rgb(178,118,106),pk*ss(.35,.0,u)*.65)
hr=ins*ss(.25,.7,np.abs(v))*np.clip(.3+st,0,1);c=mix(c,rgb(232,222,208),hr*.65);c=mix(c,rgb(204,184,160),(1-ins)*.35*ss(.2,1,u));c=mix(c,rgb(190,160,140),ss(.90,1.,np.maximum(np.abs(v),u))*.35);c*=np.clip(.5+.5*fold[m],0,1)[:,None]*(1+.05*st)[:,None]*(1-.18*pk*ss(.4,.0,u))[:,None];C[m]=c;H[m]=.00015*st;LEN[m]=0;C2[m]=mix(dark(c,190.),rgb(68,55,51),pk*.55)
# eyes: amber, the pupil a bar that lies level
m=M('eyeL','eyeR');p=S.tohead(P[m]);p[:,0]=np.abs(p[:,0]);q=p-S.EYE;lv=np.array([0,np.cos(S.PITCH*.85),np.sin(S.PITCH*.85)]);a=lv-lv@S.ED*S.ED;a/=np.linalg.norm(a);b=np.cross(S.ED,a);b*=np.sign(b[2]);a_,b_=q@a,q@b;r=np.hypot(a_,b_);an=np.arctan2(b_,a_)
fi=noise(np.stack([np.cos(an)*3,np.sin(an)*3,r*150],1),2.6,1)+.6*noise(np.stack([np.cos(an)*9,np.sin(an)*9,r*90],1),2.2,3);c=np.tile(rgb(70,47,28),(len(p),1));c=mix(c,rgb(44,29,18),np.clip(.35+.45*fi,0,1));c=mix(c,rgb(92,64,38),ss(.0058,.0038,r)*.45);c=mix(c,rgb(26,18,14),ss(.0076,.0096,r)*.92);c=mix(c,rgb(58,40,34),ss(.0100,.0112,r))
dx=np.maximum(np.abs(a_)-.0031,0);pu=np.hypot(dx,b_*(1+.15*(np.abs(a_)<.002)));c=mix(c,rgb(9,8,11),ss(.0024,.0018,pu));C[m]=c
# legs and hooves
for n,j in(('front','ffet'),('hind','hfet')):
    m=M(n+'L',n+'R');p=P[m].copy();p[:,0]=np.abs(p[:,0]);f=S.J[j];x,y,z=p.T;st=p*np.array([1,1,.25]);hair=noise(st,700,5)*.6+noise(st,350,6)*.5;big=fbm(p,22,7);k=S.J['knee' if n=='front' else 'hock'];fo=fold[m]
    c=np.tile(rgb(224,214,196),(len(p),1));c=mix(c,rgb(200,181,148),np.clip(.35+.5*big,0,.6));c=mix(c,rgb(160,136,100),np.clip(ss(.16,.045,z)*(.55+.6*big),0,.8))
    if n=='front':c=mix(c,rgb(168,143,106),np.clip(np.exp(-((z-k[2]+.005)/.028)**2)*ss(-.005,.015,y-k[1])*(.55+.5*big),0,.75))
    else:c=mix(c,rgb(166,140,100),np.clip(ss(k[2]-.04,k[2]+.03,z)*ss(-.005,-.03,y-k[1])*(.45+.5*big),0,.7))
    top=.044+.42*(y-(f[1]+.024)-.0085);ho=ss(.0016,-.0012,z-top+.002*big)*(y>f[1]-.012);dw=ss(.0225,.0205,-(y-f[1])*-1*-1+0*z) if False else (ss(-.0190,-.0215,y-f[1])*ss(.014,.004,np.abs(z-(f[2]-.012))))
    rg=noise(np.stack([x*2,y*2,(z-top)*70+z*0],1),7,3);hc=mix(np.tile(rgb(82,72,61),(len(p),1)),rgb(48,42,37),np.clip(.5+.6*rg,0,1));hc=mix(hc,rgb(118,100,78),ss(.016,.0,z)*(.45+.4*big));hc=mix(hc,rgb(150,122,104),ss(-.006,.001,z-top)*.55)
    c=mix(c,rgb(186,150,130),ss(.007,.001,z-top)*(y>f[1]-.012)*.35);c=c*(1-ho[:,None])+hc*ho[:,None];c=mix(c,rgb(70,60,50),dw*.85);c*=np.clip(.42+.58*ss(.1,.75,fo),0,1)[:,None]**np.array([.7,.85,1.]);c*=(1+.05*hair*(1-ho))[:,None];C[m]=c;H[m]=.00030*hair*(1-ho)+.00025*rg*ho;LEN[m]=(1.8+2.5*ss(.20,.27,z)+11*ss(.318,.350,z))*(1-ho)*(1-dw)*ss(.0,.010,z-top+.02*(y<=f[1]-.012));C2[m]=dark(c,185.)*(1-ho[:,None])+c*.62*ho[:,None]
E_=M('eyeL','eyeR');C2[E_]=C[E_]*rgb(1.20,1.28,1.05)
# collar: worn leather, stitched
m=M('strap');p=P[m];w=(p-S.STRAP)@S.SN;d=p-S.STRAP;an=np.arctan2(d[:,0],-d@S.SD);g=fbm(p,60,2);c=np.tile(rgb(104,66,40),(len(p),1));c=mix(c,rgb(66,41,26),np.clip(.4+.6*g,0,.8));c=mix(c,rgb(140,98,64),ss(.0092,.0118,np.abs(w))*.5);s=ss(.0011,.0006,np.abs(np.abs(w)-.0088))*(np.sin(an*130)>-.3);c=mix(c,rgb(176,150,112),s*.7);C[m]=c;H[m]=.0004*g+.0004*s
# bell: old brass
m=M('bell');p=P[m]-Z['bell'];r=np.hypot(p[:,0],(p[:,1]-.006)/.86);g=fbm(p,70,2);c=np.tile(rgb(164,126,64),(len(p),1));c=mix(c,rgb(98,76,42),np.clip(.40+.7*g,0,.85));c=mix(c,rgb(196,160,92),ss(-.050,-.057,p[:,2])*.5);c=mix(c,rgb(38,31,24),(p[:,2]<-.040)*ss(.0262,.0225,r));c=mix(c,rgb(74,68,62),(r<.0075)*(p[:,2]<-.045));c=mix(c,rgb(70,60,48),(p[:,2]>-.0135)*.8);rg=ss(.0012,.0004,np.abs(p[:,2]+.050))+ss(.0012,.0004,np.abs(p[:,2]+.026));c=mix(c,rgb(74,56,32),rg*.5);C[m]=c;H[m]=.0003*g-.0003*rg
# the tag with a number
m=M('tag');a,eu,ev,en=Z['tag'];p=S.tohead(P[m]);p[:,0]*=-1;d=p-a;u,v=d@eu,d@ev-.006
im=Image.new('L',(280,300),0);D=ImageDraw.Draw(im)
def text(t,y,s):
    try:f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',s)
    except OSError:f=ImageFont.load_default(s)
    D.text((140,y),t,255,font=f,anchor='mm')
text('CH',70,64);text('4172',185,104);im=np.asarray(im)/255.
ix=np.clip((140+u/.0175*140).astype(int),0,279);iy=np.clip((150-v/.0195*150).astype(int),0,299);c=np.tile(rgb(238,192,38),(len(p),1));c=mix(c,rgb(206,158,40),np.clip(.3+.7*fbm(p,90,2),0,.6));front=d@en>.004;c=mix(c,rgb(40,34,26),im[iy,ix]*front*.9);C[m]=c
# relief: the baked one and the small one on top
N=Z['normal'].astype(np.float32)*2-1;bad=(part>=0)&~hit;N[bad]=(0,0,1);N[M('eyeL','eyeR','strap','bell','tag')]=(0,0,1)
soft=M('fleece','tail');N[soft,:2]*=.62;N[M('head'),:2]*=1.25   # the wool softer than it was modelled
m=M('strap','bell','tag');C2[m]=C[m]*np.where(M('strap')[m],.55,.8)[:,None]   # next to black wool the game shows everything lighter
gx=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*res);gy=(np.roll(H,-1,0)-np.roll(H,1,0))/(2*res);ok=(part>=0)
for ax in(0,1):
    for s in(1,-1):ok&=np.roll(part,s,ax)==part
z=np.maximum(N[...,2:],.15);sl=N[...,:2]/z;sl[...,0]-=np.clip(gx,-.5,.5)*ok;sl[...,1]+=np.clip(gy,-.5,.5)*ok;ln=np.linalg.norm(sl,axis=2,keepdims=True);sl*=np.minimum(1,2.2/np.maximum(ln,1e-6));N=np.concatenate([sl,np.ones_like(z)],2);N/=np.linalg.norm(N,axis=2,keepdims=True)
print('PAINT missed by the bake %.4f'%bad[M('fleece','tail','head','frontL','frontR','hindL','hindR','earL','earR')].mean())
# grow the edges outwards, halve, write
def grow(a,m,n):
    a=a*m[...,None];m=m.astype(np.float32)
    for _ in range(n):
        s=a.copy();k=m.copy()
        for ax in(0,1):
            for d in(1,-1):s+=np.roll(a*m[...,None],d,ax);k+=np.roll(m,d,ax)
        new=(m==0)&(k>0);a=np.where(new[...,None],s/np.maximum(k,1)[...,None],a);m=np.where(new,1,m)
    return a,m>0
half=lambda a:(a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2])/4
f=(part>=0)&~(bad&M('fleece','tail','head','frontL','frontR','hindL','hindR','earL','earR'));lin=(np.clip(C,0,255)/255)**2.2;A,g=grow(lin,f,20);A[~g]=(np.array([200,188,160])/255)**2.2;B,g=grow(N,f,20);B[~g]=(0,0,1)
A=half(A)**(1/2.2);B=half(B);B/=np.linalg.norm(B,axis=2,keepdims=True);L_,g=grow(LEN[...,None],f,20);L_=L_[...,0]*g
for _ in range(3):
    for ax in(0,1):L_=sum(np.roll(L_,d,ax) for d in range(-2,3))/5
al=np.clip(255-half(L_)/26*127,128,255);K,g=grow((np.clip(C2,0,255)/255)**2.2,f,20);K[~g]=(np.array([46,39,34])/255)**2.2;K=np.concatenate([np.clip(half(K)**(1/2.2),0,1)*255,al[...,None]],2);Image.fromarray(np.uint8(np.round(K)),'RGBA').save(OUT+'/sheep_c2.webp',quality=90,method=6,exact=True,alpha_quality=100);A=np.concatenate([np.clip(A,0,1)*255,al[...,None]],2);Image.fromarray(np.uint8(np.round(A)),'RGBA').save(OUT+'/sheep_c.webp',quality=90,method=6,exact=True,alpha_quality=100);Image.fromarray(np.uint8(np.round((B*.5+.5)*255))).save(OUT+'/sheep_n.webp',quality=93,method=6)
print('PAINT mean colour',(lin[f].mean(0)**(1/2.2)*255).round())
