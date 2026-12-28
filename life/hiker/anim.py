# The movements of the hikers. Motions of the library on the figure's own bones, then: a longer or shorter stride, lean, feet that stay where they stand, arms led by hand where poles, straps or a wave need it. All turns are turns in space (frames x 80 bones).
import numpy as np
from core import *
from gear import sm,noise
FPS=30
X,Y,Z=np.eye(3)
def take(rig,n,a=0,b=None):
    names,R,t=motion(n);ix=[names.index(x) for x in rig.names];b=len(R) if b is None else b;return R[a:b][:,ix],t[a:b][:,ix]
def resample(R,root,n):
    """n frames over the way from the first to the last (which is not kept)"""
    q=m2q(R);u=np.arange(n)*(len(R)-1)/n;i=np.minimum(u.astype(int),len(R)-2);f=u-i;return q2m(slerp(q[i],q[i+1],np.broadcast_to(f[:,None],(n,q.shape[1])))),root[i]*(1-f[:,None])+root[i+1]*f[:,None]
def close(R,root):
    """makes the last frame meet the first (last frame included in what comes in, cut off by resample)"""
    q=m2q(R);n=len(q);e=q2m(q[0])@np.swapaxes(q2m(q[-1]),-1,-2);eq=m2q(e);id_=np.zeros_like(eq);id_[...,0]=1;out=np.empty_like(R)
    for k in range(n):out[k]=q2m(slerp(id_,eq,np.full(len(eq),k/(n-1.))))@R[k]
    return out,root-(root[-1]-root[0])*np.linspace(0,1,n)[:,None]
def turn(rig,R,n,M):
    for k in rig.below(n):R[k]=M@R[k]
def lens(rig,a,b,c):J=rig.J;i=rig.i;return np.linalg.norm(J[i[b]]-J[i[a]]),np.linalg.norm(J[i[c]]-J[i[b]])
def bend(p,g,l1,l2,hint):
    """where the joint between p and g goes, bent towards hint"""
    d=g-p;D=np.linalg.norm(d);D2=min(max(D,abs(l1-l2)+1e-3),(l1+l2)*.9995);d=d/max(D,1e-9);g=p+d*D2;x=(l1*l1-l2*l2+D2*D2)/(2*D2);h=np.sqrt(max(l1*l1-x*x,0));e=nz(hint-d*(hint@d));return p+d*x+e*h,g
def leg(rig,R,root,s,goal,foot=None):
    """brings the ankle to goal; the knee keeps its direction; the foot keeps its turn (or gets foot)"""
    a,b,c=(rig.i[s+' '+q] for q in('Thigh','Calf','Foot'));T=rig.fk(R,root);l1,l2=lens(rig,s+' Thigh',s+' Calf',s+' Foot');kn,g=bend(T[a],goal,l1,l2,T[b]-(T[a]+T[c])/2+nz(R[a]@rig.R0[a].T@Y)*.02);R[a]=between(T[b]-T[a],kn-T[a])@R[a];R[b]=between(T[c]-T[b],g-kn)@R[b]
    if foot is not None:
        k=foot@R[c].T;R[c]=k@R[c];t=rig.i[s+' Toe0'];R[t]=k@R[t]
def frame(a,h):a=nz(a);h=nz(h-a*(a@h));return np.stack([a,h,np.cross(a,h)],1)
def arm(rig,R,root,s,wrist,hint,hand=None,roll=0.):
    """brings the wrist to a place, the elbow towards hint; the hand gets the turn hand, or follows the forearm rolled by roll degrees (+: palm turns down/forward)"""
    a,b,c=(rig.i[s+' '+q] for q in('UpperArm','Forearm','Hand'));T=rig.fk(R,root);l1,l2=lens(rig,s+' UpperArm',s+' Forearm',s+' Hand');el,g=bend(T[a],wrist,l1,l2,hint);J=rig.J
    h0=np.cross(J[b]-J[a],J[c]-J[b]);h=np.cross(el-T[a],g-el);R[a]=frame(el-T[a],h)@frame(J[b]-J[a],h0).T@rig.R0[a];R[b]=frame(g-el,h)@frame(J[c]-J[b],h0).T@rig.R0[b];old=R[c].copy();R[c]=(R[b]@rig.R0[b].T@rig.R0[c]) if hand is None else hand
    if hand is None and roll:R[c]=rot(g-el,roll)@R[c]
    for k in rig.below(s+' Hand'):
        if k!=c:R[k]=R[c]@rig.R0[c].T@rig.R0[k]
class Hand:
    """the hand of the figure in its own posture: directions of grip (index to little finger), of the fingers, of the palm"""
    def __init__(s,rig,side):
        J=lambda n:rig.J[rig.i[side+' '+n]];s.s=side;s.g=nz(J('Finger4')-J('Finger1'));s.f=nz((J('Finger2')+J('Finger3'))/2-J('Hand'));s.g=nz(s.g-s.f*(s.f@s.g));p=np.cross(s.f,s.g);tip=J('Finger22')-J('Finger2');s.p=p*np.sign(p@(tip-s.f*(tip@s.f)));s.w=J('Hand');s.c=(J('Finger2')+J('Finger3'))/2-s.f*.012+s.p*.027 # middle of what it holds
        s.R0=rig.R0[rig.i[side+' Hand']];s.rig=rig
    def hold(s,down,along):
        """turn of the hand that holds a pole pointing down, with the fingers reaching towards along; and the way from wrist to pole"""
        d=nz(down);a=nz(along-d*(along@d));M=np.stack([d,a,np.cross(d,a)],1)@np.stack([s.g,s.f,np.cross(s.g,s.f)],1).T;return M@s.R0,M@(s.c-s.w)
    def curl(s,R0,mcp,pip,dip,thumb=(0,0,0),spread=0):
        """turns of the finger bones relative to the resting hand"""
        r=s.rig;ax=np.cross(s.f,s.p);out={}
        for n in(1,2,3,4):
            t=0
            for q,d in zip(('','1','2'),(mcp,pip,dip)):t+=d*(1+.06*(n-2));k=r.i[f'{s.s} Finger{n}{q}'];out[k]=rot(ax,t)@(rot(s.p,spread*(2.5-n)*(1 if np.cross(s.p,s.f)@s.g>0 else -1)) if spread else np.eye(3))
        t=np.eye(3)
        for q,d in zip(('','1','2'),thumb):
            k=r.i[f'{s.s} Finger0{q}'];
            ch=r.kids[k];dr=nz(r.J[ch[0]]-r.J[k]) if ch else nz(r.J[k]-r.J[r.par[k]]);t=rot(np.cross(dr,s.p*.75+s.g*.65),d)@t;out[k]=t
        return out
def sole(rig,P,Wn,names):
    out={}
    for s in'LR':
        w=Wn[:,names.index(s+' Foot')]+Wn[:,names.index(s+' Toe0')];q=P[(w>.7)&(P[:,2]<.03)];b=rig.J[rig.i[s+' Toe0']];an=rig.J[rig.i[s+' Foot']];out[s]=(np.array([an[0],q[:,1].min()+.012,q[:,2].min()]),np.array([b[0],b[1],q[:,2].min()]),np.array([b[0]+(b[0]-an[0])*.5,q[:,1].max()-.012,q[:,2].min()]))
    return out
def contacts(rig,R,root,so):
    """for each frame and foot: heel, ball, toe in space"""
    o={}
    for s in'LR':
        f,t=rig.i[s+' Foot'],rig.i[s+' Toe0'];q=[]
        for k in range(len(R)):T=rig.fk(R[k],root[k]);D=R[k][f]@rig.R0[f].T;E=R[k][t]@rig.R0[t].T;q.append([T[f]+D@(so[s][0]-rig.J[f]),T[f]+D@(so[s][1]-rig.J[f]),T[t]+E@(so[s][2]-rig.J[t])])
        o[s]=np.array(q)
    return o
def ground(rig,R,root,so,v,loop=True,near=.016,flat=.0,passes=2):
    """feet: while one is on the ground it goes back by v metres a frame and does not slide or sink"""
    n=len(R);info={}
    for it in range(passes):
        C=contacts(rig,R,root,so)
        for s in'LR':
            q=C[s];lo=q[...,2].min(1);k=q[...,2].argmin(1);on=lo<np.percentile(lo,20)+near;on=info.get(s,on);info[s]=on;dl=np.zeros((n,3));idx=np.arange(n)
            if on.all():st=[(0,n)]
            else:
                s0=int(np.flatnonzero(on&~np.roll(on,1))[0]) if loop else 0;o2=np.roll(on,-s0);st=[];i=0
                while i<n:
                    if o2[i]:
                        j=i
                        while j<n and o2[j]:j+=1
                        st.append((i+s0,j+s0));i=j
                    else:i+=1
            key=[]
            for a,b in st:
                c=np.zeros((b-a,3))
                for m in range(a+1,b):
                    i,j=(m-1)%n,m%n;p=k[i] if q[i,k[i],2]<=q[i].min()+1e-9 else k[i];slip=q[j,p]-q[i,p]+[0,v,0];c[m-a]=c[m-a-1]+slip*[1,1,0]
                if on.all() and loop:c-=np.linspace(0,1,n)[:,None]*0
                c=-(c-c.mean(0));c[:,2]=-np.array([lo[m%n] for m in range(a,b)]);key.append((a,b,c))
            dl=np.zeros((n,3));wt=np.zeros(n)
            for a,b,c in key:
                for m in range(a,b):dl[m%n]=c[m-a];wt[m%n]=1
            free=np.flatnonzero(wt==0)
            if len(free) and len(key):
                for i in free:
                    p=i;c=0
                    while wt[p%n]==0 and (loop or p>=0) and c<=n:p-=1;c+=1
                    r=i;c=0
                    while wt[r%n]==0 and (loop or r<n) and c<=n:r+=1;c+=1
                    u=(i-p)/max(r-p,1);u=u*u*(3-2*u);A,B=dl[p%n] if (loop or p>=0) else dl[r%n],dl[r%n] if (loop or r<n) else dl[p%n];dl[i]=A*(1-u)+B*u;dl[i,2]=max(dl[i,2],.008*np.sin(np.pi*u)-lo[i])
            for m in range(n):
                f=rig.i[s+' Foot'];T=rig.fk(R[m],root[m]);leg(rig,R[m],root[m],s,T[f]+dl[m])
    return info
def smooth(R,n,loop=True):
    """softens turns over time"""
    q=m2q(R)
    for _ in range(n):
        a=np.roll(q,1,0);b=np.roll(q,-1,0)
        if not loop:a[0]=q[0];b[-1]=q[-1]
        a=np.where((a*q).sum(-1,keepdims=True)<0,-a,a);b=np.where((b*q).sum(-1,keepdims=True)<0,-b,b);q=a+2*q+b;q/=np.linalg.norm(q,axis=-1,keepdims=True)
    return q2m(q)
def per(ph,keys):
    """soft loop through keys (phase 0..1, value)"""
    p=np.array([k[0] for k in keys]);v=np.array([np.atleast_1d(k[1]) for k in keys],float);n=len(p);ph=np.asarray(ph)%1;i=np.searchsorted(p,ph,'right')-1;a=i%n;b=(i+1)%n;pa=p[a]-(i<0);pb=p[b]+(b<=a)*(i>=0);t=(ph-pa)/(pb-pa)
    def tan(k):
        A,B=(k-1)%n,(k+1)%n;return (v[B]-v[A])/(((p[B]-p[A])%1)or 1)
    M=np.array([tan(k) for k in range(n)]);h=pb-pa;return (2*t**3-3*t*t+1)*v[a]+(t**3-2*t*t+t)*h*M[a]+(-2*t**3+3*t*t)*v[b]+(t**3-t*t)*h*M[b]
def line(t,keys):
    """soft way through keys (time, value), flat at both ends"""
    p=[k[0] for k in keys];v=[np.asarray(k[1],float) for k in keys]
    if t<=p[0]:return v[0]
    if t>=p[-1]:return v[-1]
    i=np.searchsorted(p,t,'right')-1;tan=lambda k:0*v[k] if k in(0,len(p)-1) else (v[k+1]-v[k-1])/(p[k+1]-p[k-1])*np.where((v[k+1]-v[k])*(v[k]-v[k-1])>0,1,0);h=p[i+1]-p[i];t=(t-p[i])/h
    return (2*t**3-3*t*t+1)*v[i]+(t**3-2*t*t+t)*h*tan(i)+(-2*t**3+3*t*t)*v[i+1]+(t**3-t*t)*h*tan(i+1)
