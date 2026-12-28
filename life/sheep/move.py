# Bones, how the mesh hangs on them, and the four clips; writes sheep.bin and sheep.json. python move.py <work folder> <folder for the files>
# Turns are about the axes of the resting animal: about x, positive: nose up. The hooves are given, the legs are reckoned to reach them: a hoof on the ground goes back exactly as fast as the animal goes ahead.
import sys,types,json,numpy as np
sys.modules['openvdb']=types.ModuleType('openvdb');D_=__file__.rsplit('/',1)[0] if '/' in __file__ else '.';sys.path[:0]=[D_,D_+'/..'];import shape as S,pack
from shape import J,head,tohead
d2r=np.pi/180;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));A=lambda *a:np.array(a,float)
m=lambda p,s:np.asarray(p,float)*[s,1,1]
B=[];PAR={};PIV={}
def bone(n,par,piv):B.append(n);PAR[n]=par;PIV[n]=np.asarray(piv,float)
def skeleton(bell):
    bone('pelvis',None,(0,-.33,.66));bone('loin','pelvis',(0,-.20,.69));bone('chest','loin',(0,.02,.69));bone('neck1','chest',(0,.205,.650));bone('neck2','neck1',(0,.292,.712));bone('head','neck2',head(A(0,.004,-.004)));bone('jaw','head',head(A(0,.048,-.028)))
    for s,t in((-1,'L'),(1,'R')):bone('ear'+t,'head',head(A(.046*s,.012,.020)))
    bone('tail1','pelvis',(0,-.440,.700));bone('tail2','tail1',(0,-.486,.600));bone('tail3','tail2',(0,-.500,.480));bone('collar','neck2',S.STRAP);bone('bell','collar',bell);bone('wool_back','loin',(0,0,.7));bone('wool_belly','loin',(0,0,.4));bone('wool_rump','pelvis',(0,-.4,.6))
    for s,t in((-1,'L'),(1,'R')):
        for n,p,j in(('scap','chest','scap'),('arm','scap'+t,'shoulder'),('fore','arm'+t,'elbow'),('cannon','fore'+t,'knee'),('pastern','cannon'+t,'ffet'),('hoof','pastern'+t,'ftoe')):bone(n+t,p,m(J[j],s))
        for n,p,j in(('femur','pelvis','hip'),('tibia','femur'+t,'stifle'),('hcannon','tibia'+t,'hock'),('hpastern','hcannon'+t,'hfet'),('hhoof','hpastern'+t,'htoe')):bone(n+t,p,m(J[j],s))
# ---- how the mesh hangs on the bones
def plane(p,c,n,w):n=np.asarray(n,float)/np.linalg.norm(n);return ss(-w,w,(p-np.asarray(c))@n)
def trunk(p):
    w={};a=ss(-.30,-.08,p[:,1]);b=ss(-.08,.12,p[:,1]);c=plane(p,(0,.225,.645),(0,.80,.55),.085);d=plane(p,(0,.292,.712),(0,.74,.66),.058);e=plane(p,head(A(0,.004,-.005)),(0,.86,.40),.030)
    w['pelvis']=1-a;w['loin']=a*(1-b);w['chest']=a*b*(1-c);w['neck1']=c*(1-d);w['neck2']=c*d*(1-e);w['head']=c*d*e;return w
def limb(p,front):
    """shares of the bones of one leg by joint planes, for points that belong to it"""
    w={};q=p.copy();q[:,0]=np.abs(q[:,0])
    if front:N=('arm','fore','cannon','pastern','hoof');js=((J['elbow'],(0,-.35,-.94),.045),(J['knee'],(0,-.05,-1),.020),(J['ffet'],(0,.18,-1),.013),(J['ftoe'],(0,.40,-.9),.006))
    else:N=('femur','tibia','hcannon','hpastern','hhoof');js=((J['stifle'],(0,-.16,-.98),.050),(J['hock'],(0,.34,-.94),.022),(J['hfet'],(0,.18,-1),.013),(J['htoe'],(0,.40,-.9),.006))
    r=np.ones(len(p))
    for k,(c,n,b) in enumerate(js):a=plane(q,c,n,b);w[N[k]]=r*(1-a);r=r*a
    w[N[4]]=r;return w
def weigh(name,p,tri):
    n=len(p);Wt=np.zeros((n,len(B)));I={b:i for i,b in enumerate(B)}
    def add(w,k=1.,t=''):
        for b,v in w.items():Wt[:,I[b+t]]+=v*k
    x=np.abs(p[:,0]);y,z=p[:,1],p[:,2]
    if name=='fleece':
        g=ss(.50,.42,z);inner=ss(.018-.008*g,.052-.018*g,x)   # low down the wool belongs to the leg nearly to the middle
        f=ss(.60,.44,z)*inner*ss(.07,.13,y)*ss(.335+.12*ss(.50,.42,z),.28+.12*ss(.50,.42,z),y);h=ss(.62,.45,z)*ss(.012,.050,x)*ss(-.12,-.225,y);sc=.60*ss(.045,.085,x)*ss(.47,.60,z)*ss(.76,.68,z)*ss(.06,.14,y)*ss(.34,.26,y)*(1-f)
        tr=trunk(p);k=1-f-h-sc;add(tr,k)
        for s,t in((-1,'L'),(1,'R')):
            o=p[:,0]*s>0;add(limb(p,1),f*o,t);add(limb(p,0),h*o,t);Wt[:,I['scap'+t]]+=sc*o
        body=k*(1-tr['head']-tr['neck2']-.6*tr['neck1']);a=.55*ss(.52,.42,z)*body;b=.42*ss(.60,.72,z)*body;c=.45*ss(-.30,-.42,y)*ss(.45,.55,z)*body;c*=1-ss(.6,.72,z)*.5;t=a+b+c;Wt*=(1-t)[:,None];Wt[:,I['wool_belly']]+=a;Wt[:,I['wool_back']]+=b;Wt[:,I['wool_rump']]+=c
        # neighbours share, so that nothing tears
        u,inv=np.unique(np.round(p*1e5).astype(int),axis=0,return_inverse=True);inv=inv.reshape(-1);X=np.zeros((len(u),len(B)));X[inv]=Wt;E=np.concatenate([inv[tri][:,[0,1]],inv[tri][:,[1,2]],inv[tri][:,[2,0]]]);E=np.unique(np.sort(E,1),axis=0)
        for _ in range(3):
            q=np.zeros_like(X);c=np.zeros(len(u));np.add.at(q,E[:,0],X[E[:,1]]);np.add.at(q,E[:,1],X[E[:,0]]);np.add.at(c,E[:,0],1);np.add.at(c,E[:,1],1);X=.5*X+.5*q/np.maximum(c,1)[:,None]
        Wt=X[inv]
    elif name=='tail':
        a=plane(p,(0,-.452,.675),(0,-.6,-.8),.03);b=plane(p,PIV['tail2'],(0,-.2,-1),.04);c=plane(p,PIV['tail3'],(0,0,-1),.04);add(dict(pelvis=1-a,tail1=a*(1-b),tail2=a*b*(1-c),tail3=a*b*c))
    elif name=='head':
        l=tohead(p);ly,lz=l[:,1],l[:,2];line=np.interp(ly,[.04,.188,.205,.227,.247,.256],[-.036,-.0325,-.035,-.0345,-.0315,-.0300]);w=ss(.0015,-.0015,lz-line);back=ss(.004,-.030,lz-line);j=np.where(ly>.19,w,back)*ss(.045,.10,ly);add(dict(jaw=j,head=1-j))
    elif name.startswith('ear') or name=='tag':
        t=name[-1] if name!='tag' else 'L';l=tohead(p);a=ss(.044,.068,np.abs(l[:,0]));add({'ear'+t:a,'head':1-a})
    elif name.startswith('eye'):add(dict(head=1.))
    elif name=='strap':add(dict(collar=1.))
    elif name=='bell':add(dict(bell=1.))
    elif name[:-1] in('front','hind'):add(limb(p,name[:-1]=='front'),1.,name[-1])
    return Wt
def four(Wt):
    o=np.argsort(-Wt,1)[:,:4];w=np.take_along_axis(Wt,o,1);w[w<.004]=0;return o,w/w.sum(1,keepdims=True)
# ---- turning
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return {'x':A([1,0,0],[0,c,-s],[0,s,c]),'y':A([c,0,s],[0,1,0],[-s,0,c]),'z':A([c,-s,0],[s,c,0],[0,0,1])}[ax]
def quat(R):
    t=np.trace(R)
    if t>0:s=np.sqrt(t+1)*2;q=A(s/4,(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s)
    else:
        i=int(np.argmax(np.diag(R)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(max(1+R[i,i]-R[j,j]-R[k,k],1e-12))*2;q=np.zeros(4);q[0]=(R[k,j]-R[j,k])/s;q[1+i]=s/4;q[1+j]=(R[j,i]+R[i,j])/s;q[1+k]=(R[k,i]+R[i,k])/s
    return q/np.linalg.norm(q)
class Pose:
    def __init__(s):s.L={};s.T={};s.G={}
    def turn(s,b,**k):   # degrees about x, y, z
        R=np.eye(3)
        for a in'zyx':
            if a in k:R=R@rot(a,k[a]*d2r)
        s.L[b]=R
    def move(s,b,v):s.T[b]=np.asarray(v,float)
    def solve(s,b):
        if b in s.G:return s.G[b]
        p=PIV[b];R=s.L.get(b,np.eye(3));t=p-R@p+s.T.get(b,0)
        if PAR[b]:Q,u=s.solve(PAR[b]);R,t=Q@R,Q@t+u
        s.G[b]=(R,t);return s.G[b]
    def at(s,b,p):R,t=s.solve(b);return R@np.asarray(p,float)+t
    def drop(s,*bs):[s.G.pop(b,None) for b in bs]
    def frame(s):return np.stack([np.concatenate([quat(s.solve(b)[0]),s.solve(b)[1],[0]]) for b in B])
W2=lambda v,a:A(v[0]*np.cos(a)-v[1]*np.sin(a),v[0]*np.sin(a)+v[1]*np.cos(a))
MISS=[]
def reach(P,t,front,toe,phi=0.,psi=0.,kappa=0.,scap=0.):
    """sets the bones of one leg so that the tip of the hoof comes to toe (world), the hoof pitched by phi, the pastern by psi (degrees, in the world); kappa: how much the front knee is bent"""
    s=-1 if t=='L' else 1;par='chest' if front else 'pelvis'
    if front:P.turn('scap'+t,x=scap);par='scap'+t;P.drop(par);c=[J['shoulder'],J['elbow'],J['knee'],J['ffet'],J['ftoe']];N=['arm','fore','cannon','pastern','hoof']
    else:c=[J['hip'],J['stifle'],J['hock'],J['hfet'],J['htoe']];N=['femur','tibia','hcannon','hpastern','hhoof']
    c=[m(q,s) for q in c];tip=A(c[3][0],c[3][1]+.024+.0345,0.);R,u=P.solve(par);yz=lambda v:A(v[1],v[2])
    cor=np.asarray(toe,float)+rot('x',phi*d2r)@(c[4]-tip);F=cor-rot('x',psi*d2r)@(c[4]-c[3]);f=R.T@(F-u)                            # where the fetlock has to be, seen from the bone above
    roll=np.arctan2(f[0]-c[3][0],c[0][2]-f[2]);Ry=rot('y',-roll);g=yz(Ry.T@(f-c[0]));a,b,e=yz(c[1]-c[0]),yz(c[2]-c[1]),yz(c[3]-c[2])
    def chain(x):
        if front:p0=-.45*x;p1=p0+x;p2=p1-kappa*d2r
        else:p0=0.;p1=-x;p2=p1+.95*x
        return p0,p1,p2,W2(a,p0)+W2(b,p1)+W2(e,p2)
    lo,hi=(-45*d2r,125*d2r) if front else (-42*d2r,95*d2r);L=np.linalg.norm(g);xs=np.linspace(lo,hi,60);ls=np.array([np.linalg.norm(chain(x)[3]) for x in xs]);lo=xs[int(np.argmax(ls))]
    for _ in range(40):
        x=(lo+hi)/2
        if np.linalg.norm(chain(x)[3])>L:lo=x
        else:hi=x
    p0,p1,p2,v=chain(x);al=np.arctan2(g[1],g[0])-np.arctan2(v[1],v[0]);al=(al+np.pi)%(2*np.pi)-np.pi;MISS.append(abs(np.linalg.norm(v)-L))
    P.L[N[0]+t]=Ry@rot('x',p0+al);P.L[N[1]+t]=rot('x',p1-p0);P.L[N[2]+t]=rot('x',p2-p1);P.drop(*[n+t for n in N]);Q=P.solve(N[2]+t)[0];w=rot('x',psi*d2r);P.L[N[3]+t]=Q.T@w;P.L[N[4]+t]=w.T@rot('x',phi*d2r)
def tip(front,t):s=-1 if t=='L' else 1;j=J['ffet' if front else 'hfet'];return A(j[0]*s,j[1]+.024+.0345,0.)
# ---- small helpers for time
def bump(t,c,w):d=(t-c+.5)%1-.5;return np.where(np.abs(d)<w,.5+.5*np.cos(np.pi*d/w),0.)
def hold(t,a,b,e):   # 0, up at a, down at b, soft over e; round the loop
    d=(t-a)%1;l=(b-a)%1;return float(ss(0,e,d)*(1-ss(l,l+e,d)))
def lag(a,fps,hz,damp,rounds=8):
    """something soft that hangs on a moving thing: a is the acceleration of the thing in every frame, the answer how far the soft thing stays behind"""
    k=16;h=1/fps/k;w=2*np.pi*hz;n=len(a);x=v=0.;o=np.zeros(n);f=np.interp(np.arange(n*k)/k,np.arange(n+1),np.append(a,a[0]))
    for r in range(rounds):
        for i in range(n*k):
            if i%k==0:o[i//k]=x
            v+=h*(-w*w*x-2*damp*w*v-f[i]);x+=h*v
    return o
def accel(z,fps):return (np.roll(z,-1)-2*z+np.roll(z,1))*fps*fps
def settle_bell(P,sw,si=0.):
    R=P.solve('neck2')[0];P.L['bell']=R.T@rot('x',sw*d2r)@rot('y',si*d2r);P.drop('bell')
# ---- the clips
FOOT={('R',1):.018,('L',1):-.012,('R',0):-.030,('L',0):.034}   # nobody stands quite square
def stand():
    n=150;out=[]
    for i in range(n):
        t=i/n;P=Pose();w=np.sin(2*np.pi*t);br=np.sin(2*np.pi*2*t);sway=.009*np.sin(2*np.pi*t+.6)
        P.move('pelvis',(sway,0,-.004-.0015*w));P.turn('pelvis',y=1.3*np.sin(2*np.pi*t+.6));P.turn('chest',y=-.8*np.sin(2*np.pi*t+.6),x=.3*br)
        look=hold(t,.10,.42,.055)*22-hold(t,.62,.86,.05)*13;up=hold(t,.12,.45,.06)*4-hold(t,.62,.88,.06)*5
        P.turn('neck1',z=.40*look,x=-3+.6*up+.4*br);P.turn('neck2',z=.35*look,x=2+.4*up);P.turn('head',z=.45*look,x=.3*up,y=.22*look)
        c=.45+.55*(1-hold(t,.08,.40,.03));k=2*np.pi*6*t;P.turn('jaw',x=-c*(2.6-2.6*np.cos(k)),z=c*3.4*np.sin(k+.5))
        fl=28*float(bump(t,.235,.016)+.7*bump(t,.262,.014)+bump(t,.79,.017));fr=26*float(bump(t,.52,.016)+.6*bump(t,.548,.013))
        P.turn('earL',z=-6+fl,y=fl*.5+4*hold(t,.10,.42,.05));P.turn('earR',z=6-fr,y=-fr*.5-4*hold(t,.10,.42,.05))
        wag=hold(t,.66,.80,.03)*np.sin(2*np.pi*13*t);P.turn('tail1',y=13*wag+1.5*w);P.turn('tail2',y=16*hold(t,.67,.81,.03)*np.sin(2*np.pi*13*t-.7));P.turn('tail3',y=18*hold(t,.68,.82,.03)*np.sin(2*np.pi*13*t-1.4))
        P.move('wool_belly',(0,0,-.0030*br));P.move('wool_back',(0,0,.0012*br));settle_bell(P,.8*br,-.10*look+1.5*np.sin(2*np.pi*5*t)*hold(t,.10,.22,.05))
        for s in'LR':
            for f in(1,0):reach(P,s,f,tip(f,s)+A(0,FOOT[s,f],0))
        out.append(P.frame())
    return np.array(out),dict(fps=30,loop=True,stride=0)
MOUTH=[]
def graze():
    n=150;out=[]
    foot={('L',1):.150,('R',1):-.085,('R',0):.028,('L',0):-.040}
    for i in range(n):
        t=i/n;w=2*np.pi*t;sweep=7*np.sin(w)+3*np.sin(2*w+1);k=(5*t)%1;tear=float(ss(.55,.70,k)*(1-ss(.72,.95,k)));lift=.020*tear+.028*hold(t,.86,.965,.03);nose=-70+5*np.sin(w+1)-5*tear
        def pose(a):
            P=Pose();P.move('pelvis',(.004*np.sin(w),.020,-.012));P.turn('pelvis',x=-2,y=.7*np.sin(w));P.turn('loin',x=-4);P.turn('chest',x=-11,y=-.6*np.sin(w));P.move('neck1',(0,.018,-.022));P.move('neck2',(0,.032,.026));P.move('head',(0,.026,.022));P.turn('neck1',x=-a,z=.55*sweep);P.turn('neck2',x=-.62*a,z=.30*sweep);P.turn('head',x=nose+37+13+1.62*a,z=.35*sweep);return P
        lo,hi=20.,100.
        for _ in range(22):
            a=(lo+hi)/2
            if pose(a).at('head',head(A(0,.2560,-.024)))[2]>.012+lift:lo=a
            else:hi=a
        P=pose(a);ch=2*np.pi*7*t;P.turn('jaw',x=-(3.2-3.2*np.cos(ch)),z=2.6*np.sin(ch+.5));fl=26*float(bump(t,.31,.016)+.7*bump(t,.338,.013));fr=26*float(bump(t,.31,.016)+bump(t,.74,.016))
        P.turn('earL',z=-4+fl,y=6+fl*.4);P.turn('earR',z=4-fr,y=-6-fr*.4);wg=hold(t,.40,.58,.03)
        for q,(b,g) in enumerate((('tail1',11),('tail2',14),('tail3',16))):P.turn(b,y=g*wg*np.sin(2*np.pi*13*t-.7*q)+1.2*np.sin(w-q*.5))
        P.move('wool_belly',(0,0,-.0028*np.sin(2*w)));settle_bell(P,2.5*np.sin(2*np.pi*5*t+1),.12*sweep+1.5*np.sin(2*np.pi*5*t))
        for s in'LR':
            for f in(1,0):o=foot[s,f];reach(P,s,f,tip(f,s)+A(0,o,0),scap=(6 if o>0 else -3) if f else 0,psi=3)
        out.append(P.frame());MOUTH.append((float(P.at('head',head(A(0,.256,-.024)))[2]),a))
    return np.array(out),dict(fps=30,loop=True,stride=0)
def hoofway(u,duty,stride,mid,lift,roll_from,phi_off,phi_sw,phi_land,psi_load):
    """one hoof through its round, u from the moment it touches down: place of the tip ahead of rest, height, pitch of hoof and pastern"""
    D=stride*duty
    if u<duty:
        q=u/duty;y=mid+D/2-stride*u;r=ss(roll_from,1,q);return y,0.,phi_off*r+phi_land*(1-ss(0,.12,q)),psi_load*np.sin(np.pi*min(q/.92,1))**.8*(1-r)+.55*phi_off*r
    q=(u-duty)/(1-duty);h=1-duty;p0,p1,v=mid-D/2,mid+D/2,-stride*h                               # leaves and meets the ground at its speed
    y=(2*q**3-3*q*q+1)*p0+(q**3-2*q*q+q)*v+(3*q*q-2*q**3)*p1+(q**3-q*q)*v;z=lift*(np.sin(np.pi*q**.82))**1.35;a=ss(0,.30,q);b=ss(.42,.97,q);ph=(phi_off*(1-a)+phi_sw*a)*(1-b)+phi_land*b
    return y,z,ph,(.55*phi_off*(1-a)+.75*phi_sw*a)*(1-b)
def gait(n,stride,when,duty,mid,lift,narrow,body,knee,scapk,phis,psis,soft):
    """when: moment each hoof comes down; body(t,P): trunk, neck and head"""
    fps=30;T=[Pose() for _ in range(n)];zz=[];hd=[];th=[]
    for i,P in enumerate(T):body(i/n,P);zz.append(P.at('loin',(0,0,.7))[2]);hd.append(P.at('head',PIV['head']));th.append(P.at('tail1',PIV['tail1'])[2])
    hd=np.array(hd);bz=lag(accel(np.array(zz),fps),fps,soft['hz'],soft['damp']);ta=accel(np.array(th),fps);rz=lag(ta,fps,soft['hz']*1.1,soft['damp']);ha=accel(hd[:,2],fps);hz=lag(ha,fps,3.2,.30);tz=lag(ta,fps,2.2,.35);by=lag(ha,fps,2.6,.22);bx=lag(accel(hd[:,0],fps),fps,2.0,.25);cl=lambda x,a:a*np.tanh(x/a)
    for i,P in enumerate(T):
        t=i/n;P.move('wool_belly',(0,0,cl(bz[i]*soft['k'],.020)));P.move('wool_back',(0,0,cl(bz[i]*soft['k']*.55,.010)));P.move('wool_rump',(0,0,cl(rz[i]*soft['k']*.7,.013)))
        e=cl(hz[i]*soft['ear'],26);P.turn('earL',y=e+soft['back']*.3,z=soft['back']);P.turn('earR',y=-e-soft['back']*.3,z=-soft['back'])
        for q,b in enumerate(('tail1','tail2','tail3')):P.turn(b,x=soft['tup'][q]+cl(-tz[(i-q)%n]*soft['tail'],26)*(.5+.3*q),y=soft['ts']*np.sin(2*np.pi*(t-.08*q)))
        settle_bell(P,cl(by[i]*soft['bell'],38),cl(bx[i]*900,16)+soft['bs']*np.sin(2*np.pi*t+.8))
        for (s,f),c in when.items():
            u=(t-c)%1;y,z,ph,ps=hoofway(u,duty[f],stride,mid[f],lift[f],phis[f][0],phis[f][1],phis[f][2],phis[f][3],psis[f]);q=np.clip((u-duty[f])/(1-duty[f]),0,1);kap=knee*np.sin(np.pi*q**.75)**1.2 if f else 0.
            sg=-1 if s=='L' else 1;reach(P,s,f,tip(f,s)+A(-sg*narrow,y,z),ph,ps,kap,scapk*np.clip(y-mid[f],-.3,.3)/.28)
    return np.array([P.frame() for P in T]),dict(fps=fps,loop=True,stride=stride)
def walk():
    c=lambda t,p,k=1:np.cos(2*np.pi*k*(t-p))
    def body(t,P):
        P.move('pelvis',(.010*c(t,.27),0,-.014+.007*c(t,.40,2)));P.turn('pelvis',z=3.6*c(t,.0),y=2.0*c(t,.27),x=.8*c(t,.15,2));P.turn('loin',z=-2.2*c(t,.02));P.turn('chest',z=-3.6*c(t,.05),y=-2.4*c(t,.10),x=-1+.9*c(t,.42,2))
        nod=c(t,.02,2);P.turn('neck1',x=-9+2.6*nod,z=1.4*c(t,.10));P.turn('neck2',x=-3+1.2*c(t,.05,2),z=.9*c(t,.10));P.turn('head',x=8-2.0*c(t,.07,2),z=.6*c(t,.1))
    return gait(24,.90,{('L',0):0.,('L',1):.23,('R',0):.5,('R',1):.73},{1:.60,0:.61},{1:.030,0:.005},{1:.060,0:.052},.018,body,58,11,{1:(.58,-48,-62,6),0:(.60,-42,-55,5)},{1:9,0:8},dict(hz=4.2,damp=.28,k=1.6,ear=700,back=-7,tail=500,tup=(0,0,0),ts=5,bell=1100,bs=5))
def run():
    c=lambda t,p,k=1:np.cos(2*np.pi*k*(t-p))
    def body(t,P):
        # gathered in the air at .93, stretched out at .42
        g=c(t,.93);pitch=7.5*c(t,.36);P.move('pelvis',(0,-.012*c(t,.2),-.058+.030*c(t,.95)+.016*c(t,.92,2)));P.turn('pelvis',x=pitch*.75+10.5*g,y=1.5*c(t,.1));P.turn('loin',x=-9.0*g-1.0);P.turn('chest',x=-8.0*g+pitch*.15,y=-1.2*c(t,.1))
        w=pitch*.9-6.5*g;P.turn('neck1',x=-14-.50*w+4*c(t,.62));P.turn('neck2',x=-9-.25*w);P.turn('head',x=16-.18*w-3*c(t,.66))
    return gait(12,1.90,{('L',0):0.,('R',0):.075,('L',1):.44,('R',1):.53},{1:.235,0:.245},{1:.060,0:.035},{1:.115,0:.135},.022,body,100,17,{1:(.55,-55,-95,8),0:(.55,-50,-85,6)},{1:20,0:18},dict(hz=4.6,damp=.24,k=.62,ear=330,back=-24,tail=150,tup=(-14,-10,-6),ts=2,bell=420,bs=4))
def buckle(F,p,b,w):
    """lays the collar on the wool as it bends: in every frame the best place for the ring of points under it, and the bell goes along"""
    qr=lambda q,v:v+2*np.cross(q[...,1:4],np.cross(q[...,1:4],v)+q[...,:1]*v);c,l=B.index('collar'),B.index('bell')
    for f in F:
        u=(1+7*ss(.0,.10,(p-S.STRAP)@np.cross(S.SN,[1,0,0])*-1))[:,None];u=u/u.sum();x=(w[...,None]*(qr(f[b][...,:4],p[:,None])+f[b][...,4:7])).sum(1);a,m=(u*p).sum(0),(u*x).sum(0);U,_,V=np.linalg.svd((u*(p-a)).T@(x-m));R=(V.T*[1,1,np.sign(np.linalg.det(V.T@U.T))])@U.T
        t=m-R@a;s=np.cross([1,0,0],S.SN);s=s/np.linalg.norm(s);n=(p-S.STRAP)@s>.045;t=t+R@s*(((x[n]-(p[n]@R.T+t))@(R@s)).mean());f[c,:4]=quat(R);f[c,4:7]=t;f[l,4:7]=R@PIV['bell']+f[c,4:7]-qr(f[l,:4],PIV['bell'])
# ---- all together
def main(W,OUT):
    Z=np.load(W+'/low.npz');skeleton(Z['bell']);names=[str(n) for n in Z['names']];FIRST={};P=[];N=[];U=[];Bn=[];Wt=[];L=[[],[],[]];k=0
    for l,pre in enumerate(('full','mid','far')):
        for n in names:
            if f'{pre}_{n}_p' not in Z:continue
            p,nn,uv,t=(Z[f'{pre}_{n}_{a}'] for a in'pnut');X=weigh(n,p.astype(float),t)
            if n in('fleece','tail'):   # the plainer steps bend exactly like the first
                if pre=='full':g=[(a,b,1-a-b) for a in np.linspace(0,1,7) for b in np.linspace(0,1,7) if a+b<1.001];FIRST[n]=[sum(v[t[:,i]]*np.array(g)[:,i][:,None,None] for i in range(3)).reshape(-1,v.shape[1]) for v in(p,X)]
                else:X=np.array([FIRST[n][1][np.argsort(((FIRST[n][0]-x)**2).sum(1))[:3]].mean(0) for x in p])
            b,w=four(X)
            vo=S.volume(p,t);nw=float((nn[t].mean(1)*np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])).sum());assert nw>0 and(vo>0 or n[:3]=='ear' and pre=='far'),(pre,n,vo,nw);P.append(p);N.append(nn);U.append(np.stack([uv[:,0],1-uv[:,1]],1));Bn.append(b);Wt.append(w);L[l].append(t+k);k+=len(p)
    P=np.concatenate(P);clips={};ring=np.arange(len(Z['full_fleece_p']));q=P[ring];d=(q-S.STRAP)@S.SN;ring=ring[(np.abs(d)<.045)&(q[:,1]>.1)&(q[:,2]>.6)];RB,RW=np.concatenate(Bn)[ring],np.concatenate(Wt)[ring]
    for n,f in(('stand',stand),('graze',graze),('walk',walk),('run',run)):MISS.clear();clips[n]=f();buckle(clips[n][0],P[ring],RB,RW);print('MOVE',n,'legs too short by at most %.1f mm'%(1000*max(MISS)))
    print('MOVE muzzle while grazing %.3f to %.3f m up, neck bent %.0f'%(min(MOUTH)[0],max(MOUTH)[0],MOUTH[0][1]));ok=pack.write(OUT,'sheep',P,np.concatenate(N),np.concatenate(U),np.concatenate(Bn),np.concatenate(Wt),[np.concatenate(l) for l in L],clips,B,(np.abs(P[:,0]).max(),np.abs(P[:,1]).max(),P[:,2].max()))
    j=json.load(open(OUT+'/sheep.json'));j['fur']=1;j['coats']=['c','c2'];json.dump(j,open(OUT+'/sheep.json','w'),separators=(',',':'))   # the game draws strands on it, their length stands in the alpha of the picture
    # do the hooves stay where they stand
    h,v,ix,cl=pack.read(OUT+'/sheep.json')
    for c in('walk','run'):
        o=h['clips'][c];F=cl[o['first']:o['first']+o['n']];worst=0
        for s in'LR':
            for f in(1,0):
                b=B.index(('hoof' if f else 'hhoof')+s);tp=tip(f,s);q=F[:,b];u=q[:,1:4];t=2*np.cross(u,tp);w=tp+q[:,:1]*t+np.cross(u,t)+q[:,4:7]
                for i in range(o['n']):
                    j=(i+1)%o['n']
                    if w[i,2]<.002 and w[j,2]<.002:worst=max(worst,abs(w[j,1]-w[i,1]+o['stride']/o['n']))
        print('MOVE',c,'a hoof on the ground slides at most %.1f mm from one frame to the next'%(worst*1000))
    return ok
if __name__=='__main__':sys.exit(not main(*sys.argv[1:3]))
