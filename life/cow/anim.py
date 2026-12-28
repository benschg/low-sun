# The movements, worked out bone by bone: body first, then the feet (planted feet stay where they are on the ground), the legs follow by solving for them, last the bell as a pendulum.
import numpy as np
from bones import names,parent,head as BH,tail as BT,HU,HV,COLLAR,BELL
N={n:i for i,n in enumerate(names)};FPS=30;R_=np.radians;TAU=2*np.pi
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def axis(k,a):k=np.array(k,float);k/=np.linalg.norm(k);K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def st(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def bump(t,a,b,c,d):return st(a,b,t)*(1-st(c,d,t))
class Pose:
    """rot: turn of a bone about its start, in the frame of the resting mesh, on top of its parent; mov: shift"""
    def __init__(s):s.rot={};s.mov={}
    def world(s,only=None):
        R=[None]*len(names);T=[None]*len(names)
        for i,n in enumerate(names):
            p=parent[i];l=s.rot.get(n,np.eye(3));m=np.asarray(s.mov.get(n,(0,0,0)),float)
            if p<0:R[i]=l;T[i]=BH[i]+m
            else:R[i]=R[p]@l;T[i]=T[p]+R[p]@(BH[i]-BH[p]+m)
        return R,T
def leg(R,T,side,fore,fet,pitch,knee):
    x=0.
    for _ in range(4):
        m,e=leg_(R,T,side,fore,fet,pitch,knee,x);x+=e
        if abs(e)<1e-5:break
    return m
def leg_(R,T,side,fore,fet,pitch,knee,tilt):
    """solves one leg: fetlock at fet (world), hoof turned by pitch. knee: bend of the knee (fore, given). the hind leg bends stifle and hock together, as the tendons of cattle do"""
    chain=(['blade','arm','forearm','shank','hoof'] if fore else ['thigh','gaskin','hock','foot']);ids=[N[c+side] for c in chain];p=N[('chest' if fore else 'hips')]
    P0,Rp=T[p],R[p];top=ids[0]
    if fore: # the blade is not jointed to the trunk: it glides with the foot
        r=np.clip((fet[1]-FET[side,True][1])/.46,-1.1,1.1);P0=P0+Rp@np.array([0,.075*r,-.030*r*r])
    if fore:
        def run(q):
            a,e=q[0],q[1];Rb=Rp@rx(a*.42+run.b);Tb=P0+Rp@(BH[top]-BH[p]);Rs=[Rb];Ts=[Tb]
            for k,ang in((1,a*.58-run.b),(2,e),(3,-knee)):Ts.append(Ts[-1]+Rs[-1]@(BH[ids[k]]-BH[ids[k-1]]));Rs.append(Rs[-1]@rx(ang))
            return Rs,Ts,Ts[-1]+Rs[-1]@(BH[ids[4]]-BH[ids[3]])
        run.b=0.
    else:
        def run(q):
            a,e=q;Rs=[Rp@rx(a)];Ts=[P0+Rp@(BH[top]-BH[p])]
            for k,ang in((1,-e),(2,.92*e)):Ts.append(Ts[-1]+Rs[-1]@(BH[ids[k]]-BH[ids[k-1]]));Rs.append(Rs[-1]@rx(ang))
            return Rs,Ts,Ts[-1]+Rs[-1]@(BH[ids[3]]-BH[ids[2]])
    # swing the whole leg sideways first so that the plane of the leg meets the foot
    Rp0=Rp;Tb=P0+Rp@(BH[top]-BH[p]);rest=Rp.T@(fet-Tb);r0=BH[ids[-1]]-BH[top];lat=np.arctan2(rest[0],-rest[2])-np.arctan2(r0[0],-r0[2]);Rp=Rp0@ry(-lat-tilt)
    tgt=fet;lo,hi=np.array([-1.3,-.62 if fore else -.55]),np.array([1.3,1.7]);best=(9.,None)
    for q in(np.zeros(2),np.array([.3,.3]),np.array([-.3,.3]),np.array([-.4,0.])):
        lam=1e-3
        for it in range(60):
            f0=run(q)[2];e=(tgt-f0)[1:];m=np.abs(e).max()
            if m<best[0]:best=(m,q.copy())
            if m<1e-5:break
            J=np.stack([(run(q+d)[2]-f0)[1:]/1e-4 for d in np.eye(2)*1e-4],1);q=np.clip(q+np.clip(J.T@np.linalg.solve(J@J.T+lam*np.eye(2)*max(m,.002),e),-.2,.2),lo,hi)
        if best[0]<1e-4:break
    q=best[1]
    Rs,Ts,end=run(q);miss=np.linalg.norm((tgt-end))
    for k,i in enumerate(ids[:-1]):R[i]=Rs[k];T[i]=Ts[k]
    R[ids[-1]]=rx(pitch);T[ids[-1]]=end;return miss,(tgt-end)[0]/np.linalg.norm(tgt-Ts[0])
FET={('R',True):BH[N['hoofR']],('L',True):BH[N['hoofL']],('R',False):BH[N['footR']],('L',False):BH[N['footL']]}
TOE={True:np.array([0,.411,0.]),False:np.array([0,-.832,0.])}
LIP=np.array([0,1.20,.705]);NECK=None # middle of the lips; points and weights of the skin, for the collar
def footpath(ph,duty,step,fore,centre,lift,roll):
    """ph 0..1 from landing. gives shift of the fetlock (y,z) against rest, pitch of the hoof, bend of the knee"""
    y0=centre+step*duty/2;fy=FET['R',fore][1]
    def planted(s):
        y=y0-step*s;p=-R_(roll)*st(duty-.20,duty+.01,s)**1.3;to=TOE[fore][1:]-FET['R',fore][1:];d=(rx(p)[1:,1:]@(-to))+to;return np.array([y,0])+d,p # rolls over the toe
    if ph<=duty:
        d,p=planted(ph);return d,p,0.
    t=(ph-duty)/(1-duty);a,pa=planted(duty);b=np.array([y0,0.]);va=np.array([-step*(1-duty),.55*lift*3])*.6;vb=np.array([-step*(1-duty),-lift*.5])*.8;h=t
    c=(2*h**3-3*h**2+1)*a+(h**3-2*h**2+h)*va+(-2*h**3+3*h**2)*b+(h**3-h**2)*vb;c[1]+=lift*np.sin(np.pi*min(1,h*1.02))**1.3*(1-.35*h)+.016*st(0,.10,h)*(1-st(.86,1.,h))
    p=pa*(1-st(.30,.95,h))-R_(38 if fore else 22)*np.sin(np.pi*np.clip(h/.8,0,1))*(h<.8)+R_(5)*bump(h,.75,.92,.97,1.);return c,p,(R_(47)*np.sin(np.pi*np.clip((h-.0)/.86,0,1))**1.25 if h<.86 else 0.)
def pendulum(A,n,loop,rest,limit=(-.35,.6),damp=2.1,L=.135,seed=0.):
    """A: places of the ring frame by frame. gives turns about x and y"""
    dt=1/FPS/8;q=np.array([rest,seed]);w=np.zeros(2);out=np.zeros((n,2));I=lambda t:np.array([np.interp(t%n,np.arange(n+1),np.r_[A[:,c],A[:1,c]]) for c in range(3)]);from scipy.ndimage import gaussian_filter1d;acc=(np.roll(A,-1,0)-2*A+np.roll(A,1,0))*FPS**2;acc=gaussian_filter1d(acc,1.,axis=0,mode='wrap')
    for rep in range(5):
        for f in range(n):
            for s in range(8):
                g=9.81+acc[f,2];al=np.array([-(g*np.sin(q[0]-rest)+acc[f,1]*-1*np.cos(q[0]-rest))/L*.55,-(g*np.sin(q[1])+acc[f,0]*np.cos(q[1]))/L*.55])-damp*w;w+=al*dt;q=q+w*dt
                if q[0]<rest+limit[0]:q[0]=rest+limit[0];w[0]*=-.3
            out[f]=q
    return out
def gait(n,step,duty,phase,o):
    F=[]
    for i in range(n):
        t=i/n;p=Pose();w=TAU*t;b2=o['bob']*np.cos(2*w+o['bobph']);p.mov['hips']=(o['sway']*np.sin(w+.6),o.get('surge',0)*np.sin(2*w+1.),-o['drop']+b2)
        p.rot['hips']=rz(R_(o['yaw'])*np.sin(w+.3))@ry(R_(o['roll'])*np.sin(w-.5))@rx(R_(o['pitch'])*np.sin(2*w+o['pph']));p.rot['loin']=rz(-R_(o['yaw'])*.9*np.sin(w+.2))@ry(-R_(o['roll'])*.5*np.sin(w-.5));p.rot['back']=rz(-R_(o['yaw'])*.6*np.sin(w))@ry(-R_(o['roll'])*.6*np.sin(w-.6));p.rot['chest']=ry(R_(o['roll'])*.5*np.sin(w+1.2))@rx(-R_(o['pitch'])*.6*np.sin(2*w+o['pph']))
        nod=np.sin(2*w+o['nodph']);p.rot['neck1']=rx(R_(o['neck']*.4+o['nod']*.45*nod))@rz(R_(1.6)*np.sin(w+.4));p.rot['neck2']=rx(R_(o['neck']*.35+o['nod']*.35*nod))@rz(R_(1.2)*np.sin(w+.2));p.rot['neck3']=rx(R_(o['neck']*.25+o['nod']*.2*np.sin(2*w+o['nodph']-.3)));p.rot['head']=rx(R_(o['headp']-o['nod']*.75*np.sin(2*w+o['nodph']-.5)))@rz(-R_(2.2)*np.sin(w+.3));p.rot['jaw']=rx(-R_(o.get('jaw',1.)))
        p.mov['belly']=(o['belly']*np.sin(w-1.1),0,o['belly']*.8*np.cos(2*w+o['bobph']-1.3));p.rot['udder']=ry(R_(o['udder'])*np.sin(w-1.4))@rx(R_(o['udder']*.6)*np.sin(2*w-1.))
        for k in range(5):p.rot['tail%d'%(k+1)]=ry(R_(o['tail']*(.6+.35*k))*np.sin(w-.7*k-.4))@rx(R_(o['tailx']*(1 if k==0 else -.22)+o['tail']*.35*np.sin(2*w-.8*k)))
        for s,q in(('R',1),('L',-1)):p.rot['ear'+s]=rz(q*R_(o['ear']+5*np.sin(2*w+1.+q*.4)))@axis([0,1,0],q*R_(6*np.sin(2*w+o['nodph']+.9)+o.get('eardown',0)))
        F.append(p)
    W=[];miss=0
    for i,p in enumerate(F):
        R,T=p.world()
        for (s,fore),ph in phase.items():
            d,pi,kn=footpath((i/n-ph)%1,duty,step,fore,o['cf'] if fore else o['ch'],o['lf'] if fore else o['lh'],o['roll_toe']);kn*=o.get('knee',1.);f=FET[s,fore]+np.array([(-1 if s=='R' else 1)*o['narrow'],d[0],d[1]]);m=leg(R,T,s,fore,f,pi,kn);miss=max(miss,m);o.setdefault('log',{}).setdefault((s,fore),[]).append((round((i/n-ph)%1,2),round(m*1000)))
        W.append((R,T))
    print('   furthest a foot was missed: %.1f mm'%(miss*1000),[x for k in(('R',True),('R',False)) for x in sorted(o['log'][k]) if x[1]>3]);return W
def still(n,fn,feet=None):
    W=[];miss=0
    for i in range(n):
        p=fn(i/n);R,T=p.world()
        for (s,fore),f in FET.items():d=(feet or {}).get((s,fore),(0,0));miss=max(miss,leg(R,T,s,fore,f+np.array([d[1],d[0],0]),0.,d[2] if len(d)>2 else 0.))
        W.append((R,T))
    print('   furthest a foot was missed: %.1f mm'%(miss*1000));return W
def strap(W):
    """the collar is stiff and goes with the skin under it: the turn and shift that fit that skin best"""
    p,w=NECK;Y=BH[N['collar']]-BELL;Y=Y/np.linalg.norm(Y);n=np.cross([1.,0,0],Y);m=(np.abs((p-COLLAR)@n)<.035)&(np.abs(p[:,1]-.75)<.2);p,w=p[m],w[m];c=p.mean(0);i=N['collar']
    for R,T in W:
        A=np.array(R);q=np.einsum('vb,bvi->vi',w,np.einsum('bij,vj->bvi',A,p)+(np.array(T)-np.einsum('nij,nj->ni',A,BH))[:,None]);d=q.mean(0);U,_,Vt=np.linalg.svd((p-c).T@(q-d));S=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]);R[i]=Vt.T@S@U.T;T[i]=d+R[i]@(BH[i]-c)
    return W
def bell(W,loop,push=0.,rest=0.,**k):
    strap(W);n=len(W);b=N['bell'];p=N['collar'];A=np.array([T[p]+R[p]@(BH[b]-BH[p]+np.array([0,push*.4,-push])) for R,T in W]);q=pendulum(A,n,loop,rest,**k)
    for i,(R,T) in enumerate(W):R[b]=rx(q[i,0])@ry(-q[i,1]);T[b]=A[i]
    return W
def out(W):
    from scipy.spatial.transform import Rotation as Ro
    a=np.zeros((len(W),len(names),8))
    for i,(R,T) in enumerate(W):R=np.array(R);T=np.array(T);q=Ro.from_matrix(R).as_quat();a[i,:,0]=q[:,3];a[i,:,1:4]=q[:,:3];a[i,:,4:7]=T-np.einsum('nij,nj->ni',R,BH)
    return a
per=lambda t,k,ph=0.:np.sin(TAU*(k*t+ph))
def flick(t,at,w=.035):x=(t-at)/w;return np.exp(-x*x)*np.sin(x*2.2+1.)
def chew(p,t,k,env=1.):p.rot['jaw']=rx(-R_(1+5.5*env*(.5-.5*np.cos(TAU*k*t))))@rz(R_(4.5)*env*np.sin(TAU*k*t-.5));p.mov['jaw']=(.007*env*np.sin(TAU*k*t-.5),0,0)
def tailhang(p,f):
    for k in range(5):p.rot['tail%d'%(k+1)]=f(k)
def stand(t):
    p=Pose();sh=per(t,1);p.mov['hips']=(.014*sh,0,-.006+.002*per(t,2));p.rot['hips']=ry(R_(.9)*sh)@rz(R_(.5)*sh);p.rot['chest']=ry(-R_(.6)*sh);br=per(t,2);p.mov['belly']=(.006*br*0,0,-.006*br);p.rot['udder']=ry(R_(1.)*per(t,1,-.12))
    lk=bump(t,.28,.40,.62,.76);nk=-5+1.2*per(t,2,.1);p.rot['neck1']=rx(R_(nk*.5))@rz(-R_(8)*lk);p.rot['neck2']=rx(R_(nk*.4))@rz(-R_(12)*lk);p.rot['neck3']=rx(R_(2*lk))@rz(-R_(13)*lk);p.rot['head']=rx(R_(3+1.*per(t,2,.2)+2*lk))@rz(-R_(12)*lk+R_(1.2)*per(t,1,.3))
    env=1-bump(t,.80,.84,.90,.95);chew(p,t,8,env);p.rot['head']=p.rot['head']@rx(R_(.7)*env*np.cos(TAU*8*t))
    fr=flick(t,.13)+flick(t,.17)*.8+flick(t,.70)*.9;fl=flick(t,.24)+flick(t,.28)*.7+flick(t,.88)
    for s,q,f in(('R',1,fr),('L',-1,fl)):p.rot['ear'+s]=axis([0,1,0],q*R_(10+30*f))@rz(q*R_(4+18*lk+26*f))
    sw=bump(t,.02,.12,.24,.36);s2=bump(t,.50,.56,.66,.78)
    tailhang(p,lambda k:ry(R_((5+5.5*k)*sw*np.sin(TAU*(3*t)-.75*k)+(7+6.5*k)*s2*np.sin(TAU*(4*t)-.8*k)))@rx(R_((-7 if k==0 else 1.4)*(sw+s2*1.3))));return p
def grazefn(t):
    p=Pose();sh=per(t,1);tear=sum(np.exp(-(((t*5)%1-.55)/.10)**2) for _ in(0,));side=per(t,1,.1)
    [p.mov.__setitem__(k,(0,ST*.9,ST*.45)) for k in('neck1','neck2','neck3','head')];p.mov['chest']=(0,0,-.045);p.mov['hips']=(.008*sh,.0,-.015);p.rot['hips']=rx(R_(-2.2));p.rot['loin']=rx(R_(-2.0));p.rot['back']=rx(R_(-2.5));p.rot['chest']=rx(R_(-10.5))
    reach=GR+tear*3.2;p.rot['neck1']=rx(R_(reach*.52))@rz(R_(2.5)*side);p.rot['neck2']=rx(R_(reach*.28))@rz(R_(2.5)*side);p.rot['neck3']=rx(R_(reach*.22))@rz(R_(2)*side);p.rot['head']=rx(R_(HP+tear*4.5+1.5*per(t,10,.2)))@rz(R_(4)*per(t,2,.2))@ry(R_(4)*side)
    p.rot['jaw']=rx(-R_(1.+7*(.5+.5*per(t,10))*(1-.7*tear)))@rz(R_(3)*per(t,10,.2));p.mov['belly']=(0,0,-.005*per(t,2));f1=flick(t,.33)+.8*flick(t,.37);f2=flick(t,.66)+flick(t,.71)
    for s,q,f in(('R',1,f1),('L',-1,f2)):p.rot['ear'+s]=axis([0,1,0],q*R_(8+3*per(t,5,.1)+28*f))@rz(q*R_(-6+22*f))
    sw=bump(t,.40,.50,.72,.86);tailhang(p,lambda k:ry(R_((6+6.5*k)*sw*np.sin(TAU*4*t-.8*k)+1.5*per(t,1,-.1*k)))@rx(R_((-8 if k==0 else 1.6)*sw+(3.5 if k==0 else 0))));return p
def lookfn(t):
    p=Pose();sh=per(t,1);p.mov['hips']=(.005*sh,.010,-.003);p.rot['chest']=rx(R_(1.5));p.rot['neck1']=rx(R_(8.5+.5*sh));p.rot['neck2']=rx(R_(8))@rz(R_(.7)*per(t,1,.2));p.rot['neck3']=rx(R_(5));p.rot['head']=rx(R_(-13+.8*per(t,1,.15)))@rz(R_(1.4)*per(t,1,.4));p.rot['jaw']=rx(-R_(.6));p.mov['belly']=(0,0,-.006*per(t,2));p.rot['udder']=ry(R_(.8)*per(t,1))
    f=flick(t,.62,.05)
    for s,q in(('R',1),('L',-1)):p.rot['ear'+s]=rz(q*R_(42+3*per(t,1,.1*q)-(24*f if q>0 else 0)))@axis([0,1,0],-q*R_(9-(12*f if q>0 else 0)))
    tailhang(p,lambda k:ry(R_(1.6+.8*k)*per(t,1,-.12*k)));return p
GR,HP,ST=-62.,20.,.055 # the skin and the joints of the neck give a little when it is stretched to the ground
def solve_graze():
    """how far neck and head must go down for the lips to touch the grass"""
    global GR,HP
    lip=LIP;h=N['head']
    for GR in np.arange(-8,-100,-.5):
        # the line of the nose at 65 degrees against the ground
        p=grazefn(0.0);R,T=p.world();HP=HP+np.degrees(np.arctan2(*( (R[h]@HU)[[2,1]]*[1,1])))*0+(-65-np.degrees(np.arctan2((R[h]@HU)[2],(R[h]@HU)[1])));p=grazefn(0.0);R,T=p.world();q=T[h]+R[h]@(lip-BH[h])
        if q[2]<.030 or np.degrees(np.arctan2((R[N['neck3']]@(BH[N['head']]-BH[N['neck3']]))[2],(R[N['neck3']]@(BH[N['head']]-BH[N['neck3']]))[1]))<-80:break
    print('   grazing: neck %.1f, head %.1f degrees, lips at'%(GR,HP),q.round(3))
def clips():
    C={};print('stand');C['stand']=(out(bell(still(180,stand),True)),dict(fps=30,loop=True))
    print('graze');solve_graze();C['graze']=(out(bell(still(150,grazefn,{('R',True):(.15,0),('L',True):(-.14,0),('R',False):(-.05,0),('L',False):(.06,0)}),True,push=.03,limit=(-.02,.6))),dict(fps=30,loop=True))
    print('walk');ph={('L',False):0.,('L',True):.24,('R',False):.5,('R',True):.74}
    C['walk']=(out(bell(gait(36,1.5,.62,ph,dict(bob=.009,bobph=.6,sway=.014,drop=.022,yaw=2.2,roll=1.7,pitch=.6,pph=1.,neck=-9,nod=4.2,nodph=.4,headp=4,belly=.010,udder=5,tail=3.,tailx=3,ear=-4,cf=-.01,ch=.05,lf=.075,lh=.055,roll_toe=34,narrow=.02,knee=.85)),True)),dict(fps=30,loop=True,stride=1.5))
    print('trot');ph={('L',False):0.,('R',True):.02,('R',False):.5,('L',True):.52}
    C['trot']=(out(bell(gait(20,1.75,.50,ph,dict(bob=.026,bobph=2.6,sway=.012,drop=.030,surge=.008,yaw=1.8,roll=1.6,pitch=1.3,pph=2.,neck=6,nod=3.,nodph=2.2,headp=-4,belly=.020,udder=9,tail=5.,tailx=-13,ear=14,eardown=2,cf=.0,ch=.05,lf=.13,lh=.095,roll_toe=40,narrow=.025,knee=1.25,jaw=2.)),True,damp=3.)),dict(fps=30,loop=True,stride=1.75))
    print('look');C['look']=(out(bell(still(90,lookfn),True)),dict(fps=30,loop=True));return C
