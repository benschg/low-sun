# Moves the hikers and writes the file of each: python clips.py <out folder> a b c d   (needs build.py before; the three meshes come from lod.py)
import sys,os,subprocess,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from core import *
from anim import *
SRC=dict(a='SF02',b='FA01',c='MA05',d='MA01')
CFG=dict(a=dict(walk='f_walk_neutral_01',n=32,stride=1.36,stand='f_idle_look_around_01',base=('f_wave_02',70),wave='R',poles='',mood=.9),
 b=dict(walk='f_walk_neutral_03',n=32,stride=1.18,stand='f_idle_look_around_02',base=('f_gestic_talk_angry_01',430),wave='L',poles='R',mood=.8,L=1.07,ahead=.23),
 c=dict(walk='m_walk_neutral_01',n=32,stride=1.20,stand='m_idle_look_around_01',base=('m_gestic_talk_excited_01',480),wave='R',poles='LR',mood=1.,L=1.14,ahead=.31),
 d=dict(walk='m_walk_neutral_02',n=32,stride=1.38,stand='m_idle_look_around_02',base=('m_wave_02',62),fist=True,wave='R',poles='',mood=1.1))
sgn=dict(L=-1,R=1)
def blur1(a,n):
    for _ in range(n):a=(np.roll(a,1)+2*a+np.roll(a,-1))/4
    return a
class Clip:
    def __init__(s,n):s.R=[];s.root=[];s.pole=dict(L=[None]*n,R=[None]*n);s.jaw=np.zeros(n);s.brow=np.zeros(n);s.lid=np.zeros(n);s.bounce=np.zeros(n)
class Hiker:
    def __init__(s,w):
        s.w=w;s.o=CFG[w];s.rig=Rig(f'{W}/{SRC[w]}.npz');d=np.load(f'{W}/hiker_{w}.npz');s.P,s.N,s.UV,s.W=(d[k].astype(float) for k in('P','N','UV','W'));s.T=d['T'];s.names=[str(x) for x in d['names']];s.tag=d['tag'];r=s.rig;s.H={k:Hand(r,k) for k in'LR'}
        fig=np.isin(s.tag,['body']);s.so=sole(r,s.P[fig],s.W[fig],s.names);s.sx=abs(r.J[r.i['R UpperArm']][0])
    def grip(s,k):return s.H[k].curl(None,72,88,38,(18,34,30))
    def open(s,k,c=1.,sp=0):return s.H[k].curl(None,14*c,18*c,10*c,(9*c,9*c,8*c),sp)
    def fingers(s,R,k,c=1.,sp=0.):
        r=s.rig;h=r.i[k+' Hand'];D=R[h]@r.R0[h].T
        for i,M in (s.grip(k) if k in s.o['poles'] or c<0 else s.open(k,c,sp)).items():R[i]=D@M@r.R0[i]
    def mixfing(s,R,k,A,B,w,env):
        """fingers on the way from posture A to B, spread in between by the fright"""
        r=s.rig;h=r.i[k+' Hand']
        if k in s.o['poles']:return s.fingers(R,k)
        op=s.open(k,.1,9.)
        for i in op:a=A[h].T@A[i];b=B[h].T@B[i];c=r.R0[h].T@op[i]@r.R0[i];q=slerp(m2q(a),m2q(b),w);R[i]=R[h]@q2m(slerp(q,m2q(c),.8*env*(1-.6*w)))
    def lean(s,R,deg,head=.8):
        for n,q in(('Spine',.3),('Spine1',.35),('Spine2',.35)):turn(s.rig,R,n,rot(X,-deg*q))
        for n,q in(('Neck',.5),('Head',.5)):
            M=rot(X,deg*head*q)
            for k in s.rig.below(n):
                if not any(e in s.rig.names[k] for e in('Clav','Arm','Fore','Hand','Finger')):R[k]=M@R[k]
    def ahead(s,R,share,pitch=0.,yaw=0.):
        """turns the head towards looking ahead"""
        r=s.rig;h=r.i['Head'];old=R[h].copy();new=q2m(slerp(m2q(old),m2q(rot(Z,yaw)@rot(X,pitch)@r.R0[h]),share));turn(r,R,'Head',new@old.T)
    def calm(s,R,q):
        """brings the shoulders towards where they lie at rest on the trunk"""
        r=s.rig;e=r.i['Spine2'];D=R[e]@r.R0[e].T
        for h in'LR':k=r.i[h+' Clavicle'];new=q2m(slerp(m2q(R[k]),m2q(D@r.R0[k]),q));turn(r,R,h+' Clavicle',new@R[k].T)
    def abduct(s,R,k,deg,flex=0.):
        turn(s.rig,R,k+' UpperArm',rot(Y,-deg*sgn[k]));f=s.rig.i[k+' Forearm']
        if flex:T=s.rig.fk(R,np.zeros(3));u=T[f]-T[s.rig.i[k+' UpperArm']];w=T[s.rig.i[k+' Hand']]-T[f];turn(s.rig,R,k+' Forearm',rot(np.cross(u,w),flex))
    def stick(s,R,root,k,G,down,hint=None):
        """hand k holds its pole with the middle of the grip at G, the pole pointing down"""
        r=s.rig;el=r.fk(R,root)[r.i[k+' Forearm']];hint=np.array([sgn[k]*.55,-.75,-.25]) if hint is None else hint
        for _ in range(3):q,off=s.H[k].hold(down,G-el+np.array([0,.02,0]));arm(r,R,root,k,G-off,hint,q);el=r.fk(R,root)[r.i[k+' Forearm']]
        return r.fk(R,root)[r.i[k+' Hand']]+off,nz(down)
    def reach(s,R,root,an):
        """lowers the hips until both feet reach the ground"""
        r=s.rig
        for h in'LR':T=r.fk(R,root);l=.988*sum(lens(r,h+' Thigh',h+' Calf',h+' Foot'));d=T[r.i[h+' Thigh']]-an[h];root[2]-=max(0,d[2]-np.sqrt(max(l*l-d[0]**2-d[1]**2,.01)))
    def plant(s,R,root):
        """soles on the ground, for somebody who stands"""
        r=s.rig
        for _ in range(2):
            C=contacts(r,R,root,s.so)
            for h in'LR':
                for k in range(len(R)):leg(r,R[k],root[k],h,r.fk(R[k],root[k])[r.i[h+' Foot']]-[0,0,C[h][k,:,2].min()])
    # ---- walking ----
    def walk(s):
        o=s.o;r=s.rig;R,t=take(r,o['walk']);S0=t[-1,0,1]-t[0,0,1];n=o['n'];root=t[:,0]-np.linspace(0,1,len(t))[:,None]*[0,S0,0];root[:,1]-=root[:,1].mean();R,root=close(R,root);R,root=resample(R,root,n);S=o['stride'];c=Clip(n);root[:,2]-=.012
        for k in range(n):
            s.lean(R[k],7.,head=.62)
            for h in'LR':s.abduct(R[k],h,7.,12.)
        on=ground(r,R,root,s.so,S/n);strike={h:int(np.flatnonzero(on[h]&~np.roll(on[h],1))[0]) for h in'LR'};s.on=on
        for h in o['poles']:
            other='L' if h=='R' else 'R';L=o['L'];y0=.015;ps=.55;hy=[(0,y0+.34),(.28,y0+.13),(ps,y0-S*ps+.60),(.80,y0+.13),(.94,y0+.33)]
            for k in range(n):
                p=((k-strike[other]-.5)/n)%1;y=float(per(p,hy)[0])
                if p<=ps:dy=y-(y0-S*p);z=np.sqrt(L*L-dy*dy-.0036)
                else:u=(p-ps)/(1-ps);e=u*u*(3-2*u);dy=(1-e)*.60+e*.34+.12*np.sin(np.pi*u)**1.3;za=np.sqrt(L*L-.60**2-.0036);zb=np.sqrt(L*L-.34**2-.0036);z=za+(zb-za)*e+.045*np.sin(np.pi*u)
                c.pole[h][k]=s.stick(R[k],root[k],h,np.array([sgn[h]*(s.sx+.075),y,z]),np.array([sgn[h]*.06,-dy,-np.sqrt(L*L-dy*dy-.0036)]))
        for k in range(n):
            s.ahead(R[k],.55,-5)
            for h in'LR':s.fingers(R[k],h,1.7,-3.)
        c.bounce=-.30*np.roll(root[:,2]-root[:,2].mean(),2);c.R,c.root=R,root;return c,dict(fps=FPS,loop=True,stride=S)
    # ---- standing ----
    def stand(s,n=120):
        o=s.o;r=s.rig;R,t=take(r,o['stand']);R,root=close(R,t[:,0].copy());R,root=resample(R,root,n);c=Clip(n);root[:,2]-=.004;T=r.fk(R[0],root[0]);an={h:T[r.i[h+' Foot']] for h in'LR'}
        for k in range(n):
            u=2*np.pi*k/n;root[k]+=[.014*np.sin(u),0,-.003*(1-np.cos(2*u))];turn(r,R[k],'Spine',rot(Y,-1.2*np.sin(u)));s.lean(R[k],3.+.5*np.sin(4*u),head=.9)
            for h in'LR':s.abduct(R[k],h,7.,9.);leg(r,R[k],root[k],h,an[h]+[sgn[h]*.02,(-.03 if h==o['wave'] else .03),0])
            for h in o['poles']:
                tip=np.array([sgn[h]*(s.sx+.21),o['ahead']+.01,0]);G=np.array([sgn[h]*(s.sx+.115),o['ahead'],0])+(r.fk(R[k],root[k])[r.i['Spine2']]-r.J[r.i['Spine2']])*[.8,.5,0]+[0,.02*np.sin(u+1),1.];down=nz(tip-G);c.pole[h][k]=s.stick(R[k],root[k],h,tip-down*o['L'],down,np.array([sgn[h]*.8,-.6,-.25]))
            for h in'LR':s.fingers(R[k],h,1.8+.2*np.sin(u+sgn[h]),-3.)
        for b in(31,88):
            for k,v in((-1,.5),(0,1.),(1,1.),(2,.6),(3,.2)):c.lid[(b+k)%n]=v
        s.plant(R,root)
        c.R,c.root=R,root;return c,dict(fps=FPS,loop=True,stride=0.)
    # ---- shouting ----
    def shout(s,n=75):
        o=s.o;r=s.rig;m,a=o['base'];Rb,t=take(r,m,a-16,a+n);fd=14;q=m2q(Rb);R=np.empty((n,)+Rb.shape[1:]);root=np.empty((n,3));rt=t[:,0]
        for k in range(n):e=max(0,(k-(n-fd))/fd);e=e*e*(3-2*e);b=max(16+k-n,0);R[k]=q2m(slerp(q[16+k],q[b],np.full(q.shape[1],e)));root[k]=rt[16+k]*(1-e)+rt[b]*e
        root[:,:2]=(root[:,:2]-root[:,:2].mean(0))*.8;an={h:np.array([sgn[h]*(.125 if s.sx>.19 else .11),(.075 if h!=o['wave'] else -.075),r.J[r.i[h+' Foot']][2]]) for h in'LR'}
        c=Clip(n);wv=o['wave'];ot='L' if wv=='R' else 'R';beats=5;mo=o['mood'];jaw=np.zeros(n)
        for p,z,v in((2,9,1.),(14,20,.7),(22,31,1.),(41,47,.75),(49,54,.6),(56,68,1.)):
            for k in range(p-3,z+5):jaw[k%n]=max(jaw[k%n],v*float(sm(p-3,p+1,k)*(1-sm(z-1,z+4,k))))
        push=blur1(jaw,3)
        for k in range(n):
            u=2*np.pi*k/n;ph=beats*u;env=1+.22*np.sin(u+.6)+.1*np.sin(2*u);b=np.sin(ph)*env;b2=np.sin(ph-.55)*env;up=.5-.5*np.cos(ph);Rk=R[k]
            for nme,q_ in(('Pelvis',.7),('Spine',.35),('Spine1',.3),('Spine2',.3)):   # keeps the liveliness of the motion, not all of its turning away
                i=r.i[nme];new=q2m(slerp(m2q(Rk[i]),m2q(r.R0[i]),q_))
                if nme=='Pelvis':Rk[i]=new
                else:turn(r,Rk,nme,new@Rk[i].T)
            root[k]+=[.018*sgn[wv]*np.sin(u),.015*push[k],-.035-.010*up*mo];turn(r,Rk,'Spine',rot(Z,sgn[wv]*(5+2.5*b2)*mo));turn(r,Rk,'Spine1',rot(Y,-sgn[wv]*(-3+2.*b2)*mo));s.lean(Rk,5+5*push[k]*mo,head=.55);s.calm(Rk,.75);turn(r,Rk,wv+' Clavicle',rot(Y,-sgn[wv]*(17+3*b)));s.ahead(Rk,.72,-2-3*push[k])
            s.reach(Rk,root[k],an)
            for h in'LR':leg(r,Rk,root[k],h,an[h],rot(Z,-sgn[h]*9)@r.R0[r.i[h+' Foot']])
            S=r.fk(Rk,root[k])[r.i[wv+' UpperArm']];l1,l2=lens(r,wv+' UpperArm',wv+' Forearm',wv+' Hand');g=sgn[wv]
            if wv in o['poles']:
                el=np.radians(16+9*up*env);az=np.radians(38);U=np.array([g*np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)]);F=nz(np.array([g*(.10+np.sin(np.radians(4+9*b))),.22+.16*(1-up),1.]));down=nz(np.array([g*(.42+.20*b2),.80,.30+.30*b2]));q_,off=s.H[wv].hold(down,F);arm(r,Rk,root[k],wv,S+U*l1+F*l2,U-[0,0,.3],q_);c.pole[wv][k]=(r.fk(Rk,root[k])[r.i[wv+' Hand']]+off,down)
            elif o.get('fist'):
                q_=.5-.5*np.cos(ph+.35);el=np.radians(12+16*q_*env);az=np.radians(46+4*b2);U=np.array([g*np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)]);F=nz(np.array([g*(.10+.07*b2),-.10+.62*(1-q_)*env,1.]));f_=nz(F+np.array([0,.30*(1-q_)-.12,0]));p_=nz(np.array([-g*.8,.6,0]));p_=nz(p_-f_*(f_@p_));H=s.H[wv];M=np.stack([f_,p_,np.cross(f_,p_)],1)@np.stack([H.f,H.p,np.cross(H.f,H.p)],1).T;arm(r,Rk,root[k],wv,S+U*l1+F*l2,U-[0,0,.3],M@H.R0)
            else:
                el=np.radians(26+5*b+6*up);az=np.radians(30);U=np.array([g*np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)]);th=np.radians(8+33*b);F=nz(np.array([g*np.sin(th),.16,np.cos(th)]));th2=np.radians(8+13*b+30*b2);f_=nz(np.array([g*np.sin(th2),.05,np.cos(th2)]));p_=nz(Y-f_*(f_@Y));H=s.H[wv];M=np.stack([f_,p_,np.cross(f_,p_)],1)@np.stack([H.f,H.p,np.cross(H.f,H.p)],1).T;arm(r,Rk,root[k],wv,S+U*l1+F*l2,U-[0,0,.3],M@H.R0)
            Tk=r.fk(Rk,root[k]);S=Tk[r.i[ot+' UpperArm']];g=sgn[ot]
            if ot in o['poles']:tip=np.array([g*(s.sx+.24),.16,0]);G=np.array([g*(s.sx+.12),.20+.03*push[k],1.])+(Tk[r.i['Spine2']]-r.J[r.i['Spine2']])*[.7,.5,0];down=nz(tip-G);c.pole[ot][k]=s.stick(Rk,root[k],ot,tip-down*o['L'],down)
            else:arm(r,Rk,root[k],ot,S+np.array([g*(.13+.03*b2),.17+.07*push[k],-.43+.05*push[k]]),np.array([g*.6,-.7,-.2]),None,g*(-25))
            s.fingers(Rk,wv,-1 if o.get('fist') else .25+.25*up,7.);s.fingers(Rk,ot,1.2-.6*push[k],2.)
        c.jaw=jaw;c.brow=-.6*push;c.lid=-.15*push
        for k,v in((35,.5),(36,1.),(37,1.),(38,.5)):c.lid[k]=v
        c.R,c.root=R,root;return c,dict(fps=FPS,loop=True,stride=0.)
    # ---- a hop to his own right ----
    def aside(s,A,B,n=25):
        """from standing (A) in .8 s into the first frame of the shout (B); the last frame is that frame"""
        o=s.o;r=s.rig;c=Clip(n);Ra,ra,Rb,rb=A.R[0],A.root[0],B.R[0],B.root[0];qa,qb=m2q(Ra),m2q(Rb);R=np.empty((n,)+Ra.shape);root=np.empty((n,3));Ta,Tb=r.fk(Ra,ra),r.fk(Rb,rb);wv=o['wave'];arms={h:list(r.below(h+' Clavicle')) for h in'LR'};tt=np.arange(n)*24./(n-1)
        for k,t in enumerate(tt):
            wb=float(sm(5,22,t));wa={h:float(sm(3,15,t) if h==wv else sm(8,23,t)) for h in'LR'};w=np.full(len(qa),wb)
            for h in'LR':w[arms[h]]=wa[h]
            Rk=q2m(slerp(qa,qb,w));env=float(line(t,[(0,0.),(3.5,1.),(9,.8),(15,.5),(24,0.)]));crouch=float(line(t,[(0,0.),(3.5,-.055),(6.5,-.085),(9.5,.015),(12.5,.075),(15.5,.02),(18,-.075),(21,-.02),(24,0.)]));root[k]=ra*(1-wb)+rb*wb+[float(line(t,[(0,0.),(6,-.03),(11,.05),(17,.03),(24,0.)])),-.03*env,crouch]
            roll=float(line(t,[(0,0.),(6,4.),(11,9.),(17,-6.),(24,0.)]));pit=float(line(t,[(0,0.),(3.5,-7.),(7,5.),(12,-3.),(18,11.),(24,0.)]));turn(r,Rk,'Spine',rot(Y,roll*.6));turn(r,Rk,'Spine2',rot(Y,-roll*.35));s.lean(Rk,pit,head=.8)
            for h in'LR':
                turn(r,Rk,h+' Clavicle',rot(Y,-sgn[h]*10*env));e=env*(1-wa[h]) if h==wv else env;turn(r,Rk,h+' UpperArm',rot(X,34*e)@rot(Y,-sgn[h]*20*env));T=r.fk(Rk,root[k]);f=r.i[h+' Forearm'];turn(r,Rk,h+' Forearm',rot(np.cross(T[f]-T[r.i[h+' UpperArm']],T[r.i[h+' Hand']]-T[f]),38*e))
            s.ahead(Rk,.6*env,2.)
            for h in'LR':
                f=r.i[h+' Foot'];a0,b0=(6.,15.5) if h=='R' else (7.5,18.);u=np.clip((t-a0)/(b0-a0),0,1);e=u*u*(3-2*u);air=np.sin(np.pi*u);tilt=26*np.sin(np.pi*np.clip((t-a0+3.2)/(b0-a0+1.),0,1))**1.2;q=np.sin(np.radians(tilt));p=Ta[f]*(1-e)+Tb[f]*e+[(.13*air if h=='R' else -.17*np.sin(np.pi*u**.8)),.03*q,(.085 if h=='R' else .11)*air+.13*q];leg(r,Rk,root[k],h,p,rot(X,-tilt)@q2m(slerp(m2q(Ra[f]),m2q(Rb[f]),e)))
            for h in o['poles']:
                da,db=A.pole[h][0][1],B.pole[h][0][1];hi=r.i[h+' Hand'];M=Rk[hi]@r.R0[hi].T;H=s.H[h];G=r.fk(Rk,root[k])[hi]+M@(H.c-H.w);qd=nz(da*(1-wa[h])+db*wa[h]+[sgn[h]*.45*env,-.35*env,0]);d=nz(nz(M@H.g)*.55+qd*.45) if 0<k<n-1 else (da if k==0 else db);L=o['L']
                if G[2]+d[2]*L<.012:z=-(G[2]-.012)/L;hor=nz(d*[1,1,0]);d=np.array([*(hor[:2]*np.sqrt(max(1-z*z,0))),z])
                c.pole[h][k]=(G,d)
            for h in'LR':s.mixfing(Rk,h,Ra,Rb,wa[h],env)
            R[k]=Rk
        R[-1]=Rb;root[-1]=rb   # the last frame is the first of the shout, to the hair
        c.jaw=np.array([float(line(x,[(0,0.),(3,.45),(8,.6),(15,.35),(24,B.jaw[0])])) for x in tt]);c.brow=np.array([float(line(x,[(0,0.),(3,1.),(14,.8),(24,B.brow[0])])) for x in tt]);c.lid=np.array([float(line(x,[(0,0.),(1.5,.8),(4,-.35),(15,-.3),(24,B.lid[0])])) for x in tt]);c.R,c.root=R,root;return c,dict(fps=FPS,loop=False,stride=0.)
# ---- fewer bones ----
def plan(o):
    """names of the bones that are left, and where the weight of each of the source's bones goes"""
    B=['Pelvis','Spine','Spine1','Spine2','Neck','Head','Jaw','Brow','Lid','Pack'];to={}
    for h in'LR':
        B+=[f'{h} {q}' for q in('Clavicle','UpperArm','Forearm','ForeTwist','Hand')]+([f'{h} Pole'] if h in o['poles'] else [f'{h} {q}' for q in('Thumb','Thumb1','Index','Index1','Fingers','Fingers1')])+[f'{h} {q}' for q in('Thigh','Calf','Foot','Toe')]
        for q in range(5):
            for e in('','1','2'):to[f'{h} Finger{q}{e}']=[(f'{h} Hand',1.)] if h in o['poles'] else [(f"{h} {'Thumb' if q==0 else 'Index' if q==1 else 'Fingers'}{'1' if e else ''}",1.)]
        to[h+' Toe0']=[(h+' Toe',1.)];to['Pole '+h]=[(h+' Pole',1.)]
    for n in('MJaw','MBottomLip','MTongue','LMouthBottom','RMouthBottom'):to[n]=[('Jaw',1.)]
    for n in('LMouthCorner','RMouthCorner','LMasseter','RMasseter'):to[n]=[('Jaw',.45),('Head',.55)]
    for n in('RInnerEyebrow','LInnerEyebrow','MMiddleEyebrow','ROuterEyebrow','LOuterEyebrow'):to[n]=[('Brow',1.)]
    for n in('REyeBlinkTop','LEyeBlinkTop'):to[n]=[('Lid',1.)]
    for n in B:to.setdefault(n,[(n,1.)])
    return B,to
def finish(h,clips,lod=None):
    o=h.o;r=h.rig;B,to=plan(o);assert len(B)<=40,len(B);ix={n:k for k,n in enumerate(B)};P,N=h.P.copy(),h.N.copy()
    for s in o['poles']:   # hands that hold a pole are closed for good
        cu=h.grip(s);pos={r.i[s+' Hand']:(np.eye(3),np.zeros(3))};order=[k for k in range(len(r.par)) if k in cu];Q=np.zeros_like(P);Qn=np.zeros_like(N);tot=np.zeros(len(P))
        for k in order:Mp,tp=pos[r.par[k]];pos[k]=(cu[k],Mp@r.J[k]+tp-cu[k]@r.J[k])
        for k in order:
            if r.names[k] in h.names:w=h.W[:,h.names.index(r.names[k])];Q+=w[:,None]*(P@pos[k][0].T+pos[k][1]);Qn+=w[:,None]*(N@pos[k][0].T);tot+=w
        P=P*(1-tot)[:,None]+Q;N=N*(1-tot)[:,None]+Qn;m=h.W[:,h.names.index('Pole '+s)]>.5;M=between(-Z,h.H[s].g);P[m]=P[m]@M.T+h.H[s].c;N[m]=N[m]@M.T
    N=nz(N);V=np.zeros((len(P),len(B)))
    for k,n in enumerate(h.names):
        for t,q in to.get(n,[('Head',1.)]):
            if t in ix:V[:,ix[t]]+=h.W[:,k]*q
    for s in'LR':   # the turn of the hand is spread over the forearm
        a,b=r.J[r.i[s+' Forearm']],r.J[r.i[s+' Hand']];x=np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1);q=V[:,ix[s+' Forearm']]*np.clip((x-.12)/.8,0,1);V[:,ix[s+' Forearm']]-=q;V[:,ix[s+' ForeTwist']]+=q
    j=np.argsort(-V,1,kind='stable')[:,:4];w=np.take_along_axis(V,j,1);w=np.where(w<.012,0,w);w/=w.sum(1,keepdims=True)
    out={};drive={'Jaw':'MJaw'}
    for s in'LR':drive.update({s+' Thumb':s+' Finger0',s+' Thumb1':s+' Finger01',s+' Index':s+' Finger1',s+' Index1':s+' Finger11',s+' Fingers':s+' Finger3',s+' Fingers1':s+' Finger31',s+' Toe':s+' Toe0'})
    S2=r.J[r.i['Spine2']];pk=np.array([0,S2[1]-.08,S2[2]+.03]);eye=(r.J[r.i['REye']]+r.J[r.i['LEye']])/2;head=r.i['Head'];a,e=r.i['Spine1'],r.i['Spine2']
    for cn,(c,op) in clips.items():
        F=np.zeros((len(c.R),len(B),8))
        for f in range(len(c.R)):
            R=c.R[f];T=r.fk(R,c.root[f]);D=np.einsum('kij,klj->kil',R,r.R0);tr=T-np.einsum('kij,kj->ki',D,r.J)
            for k,b in enumerate(B):
                if b.endswith('Pole'):G,d=c.pole[b[0]][f];M=D[r.i[b[0]+' Hand']];M=between(M@h.H[b[0]].g,d)@M;t=G-M@h.H[b[0]].c
                elif b.endswith('ForeTwist'):fo,hd=r.i[b[0]+' Forearm'],r.i[b[0]+' Hand'];ax=nz(r.J[hd]-r.J[fo]);qk=m2q(D[fo].T@D[hd]);tw=2*np.arctan2(qk[1:]@ax,qk[0]);tw=(tw+np.pi)%(2*np.pi)-np.pi;M=D[fo]@rot(ax,np.degrees(tw)*.9);t=T[fo]-M@r.J[fo]
                elif b=='Pack':M=q2m(slerp(m2q(D[a]),m2q(D[e]),.6));t=.4*(D[a]@pk+tr[a])+.6*(D[e]@pk+tr[e])-M@pk+[0,0,c.bounce[f]]
                elif b=='Jaw':M=D[head]@rot(X,-17*c.jaw[f]);p=r.J[r.i['MJaw']];t=D[head]@(p+np.array([0,.002,-.003])*c.jaw[f])+tr[head]-M@p
                elif b=='Brow':M=D[head];t=tr[head]+M@np.array([0,0,.0055*c.brow[f]])
                elif b=='Lid':M=D[head]@rot(X,-40*c.lid[f]);t=D[head]@eye+tr[head]-M@eye
                else:i=r.i[drive.get(b,b)];M,t=D[i],tr[i]
                F[f,k,:4]=m2q(M);F[f,k,4:7]=t
        out[cn]=(F,op)
    size=[.32,.30,float(P[:,2].max())];UV=h.UV;lods=[h.T]
    if lod is not None:   # near, middle, far
        n=[len(lod[f'P{l}']) for l in range(3)];lods=[lod[f'T{l}']+sum(n[:l]) for l in range(3)];P,N,UV,j,w=(np.concatenate([lod[f'{k}{l}'] for l in range(3)]) for k in('P','N','UV','B','w'))
    return P,N,UV,j,w,lods,out,B,size
def make(w,folder,lod=True):
    import pack
    h=Hiker(w);cl={};cl['walk']=h.walk();cl['stand']=h.stand();sh=h.shout();cl['aside']=h.aside(cl['stand'][0],sh[0]);cl['shout']=sh;A=finish(h,cl);f=f'{W}/lod_{w}'
    if lod:
        np.savez(f+'_in.npz',P=A[0],N=A[1],UV=A[2],B=A[3],w=A[4],T=h.T,tag=h.tag,bones=A[7],pic=np.asarray(Image.open(f'{W}/hiker_{w}_c.png').convert('RGB')));q=subprocess.run([BL,'-b','--factory-startup','-Y','-P',HERE+'/lod.py','--',f+'_in.npz',f+'.npz'],stdin=subprocess.DEVNULL,capture_output=True,text=True)
        if not os.path.exists(f+'.npz'):print(q.stdout[-2000:],q.stderr[-2000:])
        A=finish(h,cl,np.load(f+'.npz'))
    return h,cl,pack.write(folder,'hiker_'+w,*A)
if __name__=='__main__':
    for w in [x for x in sys.argv[2:] if x!='nolod']:make(w,sys.argv[1],'nolod' not in sys.argv)
