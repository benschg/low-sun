# Knee pads and elbow pads, our own work from the first to the last dot: this script reckons their shape, their weights and their pictures. python -I pads.py <own folder> [<folder for looks at the charts>], 65 s. needs numpy and Pillow, no Blender.
# It reads the skin of the three builds (skin.*, rider.json) and writes gear/knees.* and gear/elbows.* and the one sheet they share, gear/pads_c.webp and gear/pads_n.webp. How the files are laid out stands in rider/FORM.md, "Pads". Again whenever skin.bin or the joints have changed.
#
# A pad is made on the limb as if that were a tube: t goes round it (0 in front of the knee, at the tip of the elbow; outward on the left leg), s along it from the joint (down is plus), h stands out from the skin. x = t * R0 is t in metres. Everything below is a function of x and s, so net and picture come from the same lines, and what the net is too coarse for goes into the relief.
#  cap    the hard shell. it turns as one piece, half with the one bone and half with the other, and clears the limb in every bend from FLEX[0] to FLEX[1] (envelope)
#  body   the padded cloth under and round it: with the shell near it, with the limb at its rim
#  straps two bands round the back
# And for the cloth that is worn under it: how far from the middle of the limb it may stand at each place (room), and how far the pad holds it (hold). the game reads that in garments.js
import sys,os,json,numpy as np
from PIL import Image,ImageDraw
OWN=sys.argv[1].rstrip('/')+'/';SHOW=sys.argv[2] if len(sys.argv)>2 else None;OUT=OWN+'gear/';os.makedirs(OUT,exist_ok=True)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12);mix=lambda a,b,t:a+(b-a)*t
BUILDS=('strong','slim','heavy');BONES='Root pelvis spine_01 spine_02 spine_03 clavicle_l upperarm_l lowerarm_l hand_l index_01_l index_02_l index_03_l middle_01_l middle_02_l middle_03_l pinky_01_l pinky_02_l pinky_03_l ring_01_l ring_02_l ring_03_l thumb_01_l thumb_02_l thumb_03_l clavicle_r upperarm_r lowerarm_r hand_r index_01_r index_02_r index_03_r middle_01_r middle_02_r middle_03_r pinky_01_r pinky_02_r pinky_03_r ring_01_r ring_02_r ring_03_r thumb_01_r thumb_02_r thumb_03_r neck_01 head thigh_l calf_l foot_l ball_l thigh_r calf_r foot_r ball_r upperarm_twist_l lowerarm_twist1_l lowerarm_twist2_l'.split(' ')
# ---------- the two kinds. joints: above, here, below. flex: how far the joint opens and shuts from where it is at rest, degrees. R0: radius of the limb, for x. cap, body: corners of the outline (x, s) for x > 0, and how round they are. straps: where each lies and half its width. deep: how much further in the cloth is drawn under the shell, for an arm that is stretched farther than the shell clears (hidden() in own.js does the same with bare skin). foam: how thick the padding is, rise: how far the shell stands out in the middle beyond its rim
KNEE=dict(name='knees',joints=('thigh_l','calf_l','foot_l'),moves=('calf_l','foot_l'),bones=('thigh_l','calf_l'),part=('legs',),hinge=(1,0,.10),flex=(0,140),R0=.068,deep=0,
    cap=([(.012,-.032),(.028,-.017),(.023,.019),(.006,.042)],.031),body=([(.046,-.090),(.070,-.076),(.058,-.039),(.054,.029),(.064,.073),(.038,.088)],.022),straps=((-.088,.0195),(.086,.0195)),foam=.0090,rise=.0118,rim=.0068,rivets=[(.0420,-.0350),(.0365,.0390)],tab=.150)
ELBOW=dict(name='elbows',joints=('upperarm_l','lowerarm_l','hand_l'),moves=('lowerarm_l','hand_l','lowerarm_twist1_l','lowerarm_twist2_l'),bones=('upperarm_l','lowerarm_l','lowerarm_twist1_l'),part=('arms',),hinge=None,flex=(-32,84),R0=.047,deep=.015,
    cap=([(.009,-.025),(.021,-.013),(.0165,.013),(.004,.030)],.0245),body=([(.032,-.071),(.050,-.059),(.041,-.027),(.038,.025),(.045,.060),(.025,.073)],.018),straps=((-.069,.0145),(.071,.0145)),foam=.0078,rise=.0095,rim=.0060,rivets=[(.0318,-.0262),(.0275,.0285)],tab=.105)
# ---------- his skin
TY=dict(f32=np.float32,u16=np.uint16,i16=np.int16,u8=np.uint8);WD=dict(P=3,T=3,bi=4,bw=4,way=3)
of=lambda h,b:{k:(lambda a:a.reshape(-1,WD[k]) if k in WD else a)(np.frombuffer(b,TY[v['type']],v['len']//np.dtype(TY[v['type']]).itemsize,v['off'])) for k,v in h.items() if isinstance(v,dict) and 'off' in v}
Hs=json.load(open(OWN+'skin.json'));SK=of(Hs,open(OWN+'skin.bin','rb').read());JO={k:np.array(v) for k,v in json.load(open(OWN+'rider.json'))['meta']['joints'].items()}
def body_of(b):q=of(Hs['builds'][b],open(OWN+f'skin_{b}.bin','rb').read());return SK['P'].astype(float)+(q['way']*Hs['builds'][b]['step'] if 'way' in q else 0)
def rot(q,v):t=2*np.cross(q[...,1:],v);return v+q[...,:1]*t+np.cross(q[...,1:],t)
def about(axis,a,at):q=np.concatenate([[np.cos(a/2)],np.sin(a/2)*np.asarray(axis)]);return q,at-rot(q,at)   # a turn about a line, as turn and shift
def moved(P,W,q,t):                                                  # by dual quaternions, as the game does it. W: the share of the turn at each point, the rest of it stays where it is
    r=np.outer(W,q);r[:,0]+=1-W;w,(x,y,z)=q[0],q[1:];a,c,d=t;D=np.outer(W,[-.5*(a*x+c*y+d*z),.5*(a*w+c*z-d*y),.5*(c*w+d*x-a*z),.5*(d*w+a*y-c*x)]);n=np.linalg.norm(r,axis=1,keepdims=True);r/=n;D/=n;D-=r*(r*D).sum(1,keepdims=True);V=r[:,1:]
    return P+2*np.cross(V,np.cross(V,P)+r[:,:1]*P)+2*(r[:,:1]*D[:,1:]-D[:,:1]*V+np.cross(V,D[:,1:]))
def cast(O,D,P,T):                                                   # how far from O along D the net is hit last, nan if never. and in which triangle, where in it
    a,e,f=P[T[:,0]],P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]];R=np.full(len(O),np.nan);I=np.zeros(len(O),int);UV=np.zeros((len(O),2))
    for i in range(0,len(O),256):
        o,d=O[i:i+256,None],D[i:i+256,None];h=np.cross(d,f[None]);k=(e[None]*h).sum(-1);ok=abs(k)>1e-12;k=np.where(ok,k,1);s=o-a[None];u=(s*h).sum(-1)/k;q=np.cross(s,e[None]);v=(d*q).sum(-1)/k;t=(f[None]*q).sum(-1)/k;t=np.where(ok&(u>-1e-6)&(v>-1e-6)&(u+v<1+1e-6)&(t>.004),t,-1);j=t.argmax(1);n=np.arange(len(j));m=t[n,j]
        R[i:i+256]=np.where(m>0,m,np.nan);I[i:i+256]=j;UV[i:i+256]=np.stack([u[n,j],v[n,j]],1)
    return R,I,UV
# ---------- the limb as a tube
NT,NS_,S0=64,81,.20;TH=np.arange(NT)/NT*2*np.pi;SS=np.linspace(-S0,S0,NS_)
def wrap(A,i=2):return np.concatenate([A[-i:],A,A[:i]])
def blur(A,a,b):                                                     # over a turns of the grid round, b along
    def one(A,k,axis,ring):
        n=int(np.ceil(3*k));w=np.exp(-.5*(np.arange(-n,n+1)/max(k,1e-6))**2);w/=w.sum();A=np.moveaxis(A,axis,0);B=np.concatenate([A[-n:],A,A[:n]]) if ring else np.concatenate([np.repeat(A[:1],n,0),A,np.repeat(A[-1:],n,0)]);return np.moveaxis(sum(w[i]*B[i:i+len(A)] for i in range(2*n+1)),0,axis)
    return one(one(A,a,0,True) if a else A,b,1,False) if b else one(A,a,0,True)
def at(A,t,s):                                                       # a value of the grid A[t,s] in between
    x=np.mod(np.asarray(t,float)/(2*np.pi)*NT,NT);y=np.clip((np.asarray(s,float)+S0)/(2*S0)*(NS_-1),0,NS_-1.0001);i=np.floor(x).astype(int)%NT;j=np.floor(y).astype(int);f,g=x-np.floor(x),y-j;k=(i+1)%NT;e=(...,*[None]*(A.ndim-2));f,g=f[e],g[e];return (A[i,j]*(1-g)+A[i,j+1]*g)*(1-f)+(A[k,j]*(1-g)+A[k,j+1]*g)*f
class Limb:
    def __init__(L,K):
        L.K=K;a,j,c=(JO[n] for n in K['joints']);u,v=unit(j-a),unit(c-j);k=sst(-.05,.05,SS)[:,None];L.T=unit(u*(1-k)+v*k);T0=unit(u+v)
        H=np.array(K['hinge'],float) if K['hinge'] else np.cross(unit((u-v)-T0*((u-v)@T0)),T0);L.hinge=unit(H);L.H=unit(H-L.T*(L.T@H)[:,None]);L.F=np.cross(L.T,L.H)
        C=np.zeros((NS_,3));m=NS_//2;ds=SS[1]-SS[0]
        for i in range(m+1,NS_):C[i]=C[i-1]+ds*(L.T[i]+L.T[i-1])/2
        for i in range(m-1,-1,-1):C[i]=C[i+1]-ds*(L.T[i]+L.T[i+1])/2
        L.C=C+j;L.j=j
        t,s=np.meshgrid(TH,SS,indexing='ij');L.O=np.broadcast_to(L.C,(NT,NS_,3)).reshape(-1,3);L.D=(L.F[None]*np.cos(TH)[:,None,None]+L.H[None]*np.sin(TH)[:,None,None]).reshape(-1,3)
        near=np.linalg.norm(SK['P']-j,axis=1)<.30;ok=np.zeros(len(SK['P']),bool)
        for p in Hs['meta']['parts']:
            if p['name'] in K['part']:ok[p['off']:p['off']+p['n']]=True
        ok&=near&(SK['P'][:,0]>0);L.tri=SK['T'].astype(int)[ok[SK['T'].astype(int)].all(1)];ids=[BONES.index(n) for n in K['bones']]
        L.share=np.where(np.isin(SK['bi'],[BONES.index(n) for n in K['moves']]),SK['bw'],0).sum(1)/255.
        L.per=np.stack([np.where(SK['bi']==i,SK['bw'],0).sum(1) for i in ids],1)/255.;L.per[:,-1]+=np.maximum(0,1-L.per.sum(1))*(L.share>.5);L.per[:,0]+=np.maximum(0,1-L.per.sum(1));L.b={}
    def put(L,t,s,r):                                                # a place on the tube -> a place on him
        y=np.clip((np.asarray(s,float)+S0)/(2*S0)*(NS_-1),0,NS_-1.0001);j=y.astype(int);g=(y-j)[...,None];C,F,H=(A[j]*(1-g)+A[j+1]*g for A in(L.C,L.F,L.H));return C+np.asarray(r)[...,None]*(unit(F)*np.cos(t)[...,None]+unit(H)*np.sin(t)[...,None])
    def measure(L,b):
        P=body_of(b);R,I,UV=cast(L.O,L.D,P,L.tri);W=(1-UV.sum(1))[:,None]*L.per[L.tri[I,0]]+UV[:,:1]*L.per[L.tri[I,1]]+UV[:,1:]*L.per[L.tri[I,2]]
        R=R.reshape(NT,NS_);W=W.reshape(NT,NS_,-1)
        for A in(R,):                                                # where nothing is hit, beyond the ends of the piece of skin: as the last place that was
            for i in range(NS_//2,NS_):A[:,i]=np.where(np.isnan(A[:,i]),A[:,i-1],A[:,i])
            for i in range(NS_//2,-1,-1):A[:,i]=np.where(np.isnan(A[:,i]),A[:,i+1],A[:,i])
        U=np.maximum(blur(R,.8,1.2),R-.0008);E=U.copy();a0,a1=np.radians(L.K['flex'])
        for a in np.linspace(a0,a1,8):                               # and seen from the shell while the joint bends
            q,t=about(L.hinge,a,L.j);X=moved(P,L.share,q,t);q,t=about(L.hinge,-a/2,L.j);X=rot(q[None],X)+t;R=cast(L.O,L.D,X,L.tri)[0].reshape(NT,NS_);front=np.cos(TH)[:,None]>-.1;E=np.where(front&~np.isnan(R)&(R<U+.05),np.fmax(E,R),E)
        S=blur(E,3,4)
        for _ in range(3):S+=blur(np.maximum(E-S,0),2,2.5)
        E=S;L.b[b]=dict(U=U,E=E);L.W=blur(W,1.5,1.5) if b=='strong' else L.W;print(L.K['name'],b,'radius in front %.1f, round it %.1f, what the shell clears there and at its ends %.1f %.1f %.1f mm'%tuple(1e3*x for x in(at(U,0,0),U[:,NS_//2].mean(),at(E,0,0),at(E,0,-.06)-at(U,0,-.06),at(E,0,.06)-at(U,0,.06))))
# ---------- outlines: how far a place lies inside (minus) or outside
def outline(pts,r):
    q=np.array([*pts,*[(-x,y) for x,y in pts[::-1]]]);n=len(q)
    def f(x,y):
        p=np.stack([x,y],-1);d=np.full(x.shape,9.);s=np.ones(x.shape)
        for i in range(n):
            a,b=q[i],q[i-1];e=b-a;w=p-a;z=w-e*np.clip((w@e)/(e@e),0,1)[...,None];d=np.minimum(d,(z**2).sum(-1));c=np.stack([p[...,1]>=a[1],p[...,1]<b[1],e[0]*w[...,1]>e[1]*w[...,0]]);s*=np.where(c.all(0)|(~c).all(0),-1,1)
        return s*np.sqrt(d)-r
    return f
def reach(f,cx,cy,al):                                               # from (cx, cy) in the direction al: how far to the outline
    lo,hi=np.zeros_like(al),np.full_like(al,.3)
    for _ in range(40):m=(lo+hi)/2;i=f(cx+m*np.sin(al),cy-m*np.cos(al))<0;lo,hi=np.where(i,m,lo),np.where(i,hi,m)
    return lo
# ---------- chance
rng=np.random.default_rng(7)
def lattice(x,y,seed):
    i,j=np.floor(x).astype(np.int64),np.floor(y).astype(np.int64);f,g=x-i,y-j;f,g=f*f*(3-2*f),g*g*(3-2*g);h=lambda a,b:np.modf(np.abs(np.sin(a*127.1+b*311.7+seed*74.7)*43758.5453))[0];return mix(mix(h(i,j),h(i+1,j),f),mix(h(i,j+1),h(i+1,j+1),f),g)
fbm=lambda x,y,seed=0,n=4:sum(lattice(x*2**k,y*2**k,seed+k)*.5**k for k in range(n))/sum(.5**k for k in range(n))
# ---------- the shapes: h above the limb (body, straps) or above the envelope (cap), metres, with everything the relief has to tell
class Pad:
    def __init__(p,K):
        p.K=K;p.cap_,p.body_=outline(*K['cap']),outline(*K['body']);k=K['R0']/.068;p.k=k
        p.riv=[(sx*x,y) for x,y in K['rivets'] for sx in(1,-1)]
    def plate(p,x,s):                                                # the raised middle of the shell: inside minus. it makes room for the rivets
        d=p.cap_(x,s)+.0085*(.5+.5*p.k)
        for a,b in p.riv:d=np.maximum(d,.0082*(.4+.6*p.k)-np.hypot(x-a,s-b))
        return d
    def cap(p,x,s):
        K=p.K;d=-p.cap_(x,s);q,r=(np.array(v) for v in K['cap']);a=q[:,0].max()+r;c,g=(q[:,1].max()+q[:,1].min())/2,(q[:,1].max()-q[:,1].min())/2+r;lens=K['rise']*(1-np.clip((x/a)**2+((s-c)/g)**2,0,1.2));pl=-p.plate(x,s);h=K['foam']+K['rim']-.004+lens*.86
        h+=.0024*sst(-.0010,.0028,pl)                                 # the step up to the plate
        for y0,up in((-.0385*p.k,1),(.0435*p.k,-1)):                  # a slot across it near the upper and the lower end, along the edge there
            w=(s-y0)-up*x*x*5./p.k;h-=.0016*(1-sst(.0010,.0030,np.hypot(w,np.maximum(0,abs(x)-.016*p.k))))
        h-=.0012*(1-sst(0,.0022,d))                                   # the edge is rounded off
        return h
    def body(p,x,s):
        K=p.K;e=-p.body_(x,s);c=p.cap_(x,s);t=K['foam'];tape=.0042*np.sqrt(np.clip(1-(1-np.clip(e/.0022,0,1))**2,0,1));h=tape+(t-.0042)*sst(.0052,.017,e)
        h-=.0010*np.exp(-((e-.0058)/.0009)**2)                        # where the binding ends
        # quilted: a seam goes round the shell, others run out from it to the sides and across above and below
        side=abs(x)/np.maximum(abs(x)+abs(s)*.9,1e-6);ring=abs(c-.0135*(.4+.6*p.k));lines=[ring]
        pitch=.0165*(.45+.55*p.k);out=c>.0135*(.4+.6*p.k);v=abs((s/pitch-.5)-np.round(s/pitch-.5))*pitch;lines.append(np.where(out&(side<.985),v,9))
        l=np.minimum.reduce(lines);inside=sst(.008,.013,e);h-=(.0034*np.exp(-l/.0030)+.0009*np.exp(-(l/.0008)**2))*inside
        return h
    def seams(p,x,s):                                                # the thread in them: how near, and how far along
        K=p.K;e=-p.body_(x,s);c=p.cap_(x,s);ring=c-.0135*(.4+.6*p.k);pitch=.0165*(.45+.55*p.k);v=((s/pitch-.5)-np.round(s/pitch-.5))*pitch;out=ring>.001;side=abs(x)/np.maximum(abs(x)+abs(s)*.9,1e-6)
        a=np.arctan2(x,-s)*np.hypot(x,s);inn=e>.0105;return[(np.where(inn,ring,9),a),(np.where(inn&out&(side<.985),v,9),x),(e-.0036,a)]
    def strap(p,x,y,w):e=w-abs(y);return .0040*np.sqrt(np.clip(1-(1-np.clip(e/.0011,0,1))**2,0,1))+.0016*p.tab(x,y,w)[0]
    def tab(p,x,y,w):                                                # the end of the band, laid back over it and held there, on the outer side of the limb
        L=p.K['tab'];a,b=L-.0275*(.4+.6*p.k),L+.0275*(.4+.6*p.k);d=np.minimum(np.minimum(x-a,b-x),w-.0012-abs(y));return sst(0,.0010,d),d,x-a
# ---------- the nets, each a list of places (x, s, h over what, how much it goes with the shell) and triangles
def rings(cx,cy,al,R):                                                # R: one row for each ring, from outside in
    n=len(al);X=np.concatenate([np.stack([cx+r*np.sin(al),cy-r*np.cos(al)],1) for r in R]);T=[]
    for i in range(len(R)-1):
        a=np.arange(n)+i*n;b=np.roll(np.arange(n),-1)+i*n;T+=[np.stack([a,b,a+n],1),np.stack([b,b+n,a+n],1)]
    return X,np.concatenate(T)
def even(f,cx,cy,n):                                                  # directions so that the points along the outline stand evenly
    a=np.linspace(0,2*np.pi,2001);r=reach(f,cx,cy,a);l=np.concatenate([[0],np.cumsum(np.hypot(np.diff(r*np.sin(a)),np.diff(r*np.cos(a))))]);return np.interp(np.arange(n)/n*l[-1],l,a)
def nets(p):
    K=p.K;o=[];small=K['name']=='elbows'
    # the padding: from its rim in to under the shell
    n=64 if not small else 52;al=even(p.body_,0,0,n);r=reach(p.body_,0,0,al);ri=reach(p.cap_,0,0,al)-.006;R=[r,r-.0008,r-.0022,r-.0045,r-.0062,r-.0105]+[mix(r-.0105,ri,f) for f in(.16,.34,.52,.70,.86,1)];X,T=rings(0,0,al,R);x,s=X.T
    e=-p.body_(x,s);c=p.cap_(x,s);hold=(1-sst(.002,.030*(.35+.65*p.k),c))*sst(.004,.020,e);h=p.body(x,s);low=c<.004;h=np.where(low,np.minimum(h,K['foam']),h);h[:n]=-.0002;o.append(('body',X,h,hold,T,'body'))
    # the shell: a rim that goes down into the padding, the edge, the flange, the step, the plate
    n=52 if not small else 44;al=even(p.cap_,0,0,n);r=reach(p.cap_,0,0,al);rp=np.minimum(reach(p.plate,0,0,al),r-.004);R=[r+.0002,r-.0001,r-.0009,r-.0022,mix(r-.0022,rp+.0010,.5),rp+.0010,rp-.0008,rp-.0029]+[(rp-.0029)*f for f in(.88,.74,.59,.44,.29,.14)];X,T=rings(0,0,al,R);m=len(X);X=np.concatenate([X,[[0,0]]]);a=np.arange(n)+m-n;T=np.concatenate([T,np.stack([a,np.roll(a,-1),np.full(n,m)],1)]);h=p.cap(*X.T);h[:n]=K['foam']-.0035;h[n:2*n]=p.cap(*X[2*n:3*n].T)-.0012;o.append(('cap',X,h,np.ones(len(X)),T,'cap'))
    # rivets, round heads on the flange
    for a,b in p.riv:
        q=np.arange(12)/12*2*np.pi;rr=.0044*(.35+.65*p.k);Y=np.concatenate([np.stack([a+rr*f*np.cos(q),b+rr*f*np.sin(q)],1) for f in(1.06,1,.72,.36)]+[[[a,b]]]);T=[]
        for i in range(3):
            j=np.arange(12)+i*12;k=np.roll(np.arange(12),-1)+i*12;T+=[np.stack([j,k,j+12],1),np.stack([k,k+12,j+12],1)]
        j=np.arange(12)+36;T.append(np.stack([j,np.roll(j,-1),np.full(12,48)],1));h0=float(p.cap(np.array([a]),np.array([b]))[0]);o.append(('rivet',Y,h0+np.repeat([-.0012,.0004,.0014,.0019,.0020],[12,12,12,12,1])*(.5+.5*p.k),np.ones(49),np.concatenate(T),'rivet'))
    # the bands: from under the padding round the back and in again on the other side
    for i,(y0,w) in enumerate(K['straps']):
        x0=reach(p.body_,0,0,np.array([np.arctan2(.085*p.k,-y0)]))[0];x0=np.interp(0,-p.body_(np.linspace(.02,.12,400),np.full(400,y0))[::-1],np.linspace(.02,.12,400)[::-1])-.010;full=2*np.pi*K['R0'];nn=30 if not small else 24;xs=np.linspace(x0,full-x0,nn);L=K['tab'];tb=[L-.0275*(.4+.6*p.k)+d for d in(-.0004,.0010)]+[L+.0275*(.4+.6*p.k)+d for d in(-.0010,.0004)];xs=np.sort(np.concatenate([xs[np.min([abs(xs-t) for t in tb],0)>.0035],tb]));nn=len(xs);ys=w*np.array([-1,-.985,-.93,-.5,0,.5,.93,.985,1]);k=len(ys)
        X=np.stack([np.repeat(xs,k),np.tile(ys,nn)],1);h=p.strap(X[:,0],X[:,1],w);h[abs(abs(X[:,1])-w)<1e-9]=-.0002;a=(np.arange(nn-1)[:,None]*k+np.arange(k-1)).ravel();o.append((f'strap{i}',X+[0,y0],h,np.zeros(len(X)),np.concatenate([np.stack([a,a+1,a+k],1),np.stack([a+1,a+k+1,a+k],1)]),'strap'))
    return o
# ---------- the sheet: where each chart lies (dots), how many dots a metre, turned or not
SIZE=1024;RES=2360.
CH={('knees','body'):(5,5,RES,0),('elbows','body'):(478,5,RES,0),('knees','cap'):(6,566,RES*1.22,0),('elbows','cap'):(380,566,RES*1.30,0),('knees','strap'):(920,474,RES,1),('elbows','strap'):(837,474,RES,1),('knees','rivet'):(400,912,RES*3.2,0),('elbows','rivet'):(490,912,RES*3.2,0)}
def ends(p,part):                                                     # what of x and y a chart holds, metres
    if part=='body':q=np.array(p.K['body'][0]);r=p.K['body'][1];a=q[:,0].max()+r;return -a,a,q[:,1].min()-r,q[:,1].max()+r
    if part=='cap':q=np.array(p.K['cap'][0]);r=p.K['cap'][1];a=q[:,0].max()+r;return -a,a,q[:,1].min()-r,q[:,1].max()+r
    if part=='strap':w=p.K['straps'][0][1];x=.047*p.k;return p.K['tab']-1.45*x,p.K['tab']-1.45*x+.228*(.12+.88*p.k),-w,w
    return -.0049,.0049,-.0049,.0049
def uv_of(p,part,X):                                                  # in dots. a band is longer than its chart, which is laid on again from the start: only its plain part
    x0,y0,r,turned=CH[p.K['name'],part];a,b,c,d=ends(p,part);x,y=X.T
    if part=='strap':l=b-a;t=p.K['tab']+.033*p.k;x=np.where(x>t,t+abs(np.mod(x-t,2*(b-t))-(b-t))*-1+(b-t),x);x=np.where(x<a,2*a-x,x)
    u,v=(x-a)*r,(y-c)*r;return np.stack([x0+v,y0+u],1) if turned else np.stack([x0+u,y0+v],1)
def grid(p,part,k=2):                                                 # the places of the dots of a chart, k times as fine, with three dots round it
    x0,y0,r,turned=CH[p.K['name'],part];a,b,c,d=ends(p,part);m=3;w,h=int(np.ceil((b-a)*r)),int(np.ceil((d-c)*r));x=a+((np.arange((w+2*m)*k)+.5)/k-m)/r;y=c+((np.arange((h+2*m)*k)+.5)/k-m)/r;Y,X=np.meshgrid(y,x,indexing='ij');return X,Y,(x0-m,y0-m,w+2*m,h+2*m),r*k,turned
def raster(X,T,V,G,size):                                             # numbers of points spread over triangles. X: points in dots of the picture that is filled, G: its size (h, w)
    o=np.zeros((*G,V.shape[1]));hit=np.zeros(G,bool)
    for a,b,c in X[T]:
        x0,y0=np.maximum(np.floor(np.min([a,b,c],0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(np.max([a,b,c],0)).astype(int)+2,[G[1],G[0]]);yield x0,y0,x1,y1,a,b,c
def spread(X,T,V,G):
    o=np.zeros((*G,V.shape[1]));hit=np.zeros(G,bool)
    for t,(x0,y0,x1,y1,a,b,c) in zip(T,raster(X,T,V,G,None)):
        if x1<=x0 or y1<=y0:continue
        yy,xx=np.mgrid[y0:y1,x0:x1]+.5;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        u=((xx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(yy-a[1]))/d;v=((b[0]-a[0])*(yy-a[1])-(xx-a[0])*(b[1]-a[1]))/d;e=.02;m=(u>=-e)&(v>=-e)&(u+v<=1+e);k=V[t[0]]*(1-u-v)[...,None]+V[t[1]]*u[...,None]+V[t[2]]*v[...,None];o[y0:y1,x0:x1][m]=k[m];hit[y0:y1,x0:x1]|=m
    return o,hit
def slopes(X,h,T):                                                    # which way the net faces at each point, seen flat, as the card works it out: the slope along x and y
    P=np.column_stack([X,h]);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);c*=np.sign(c[:,2:]+1e-15);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,T[:,k],c)
    N=unit(N);return -N[:,:2]/np.maximum(N[:,2:],.25)
def soft(A,r):                                                        # three running means, near enough to a bell
    if r<=.3:return A
    n=max(1,int(round(r)))
    for ax in(0,1):
        A=np.moveaxis(A,ax,0)
        for _ in range(3):B=np.concatenate([np.repeat(A[:1],n+1,0),A,np.repeat(A[-1:],n,0)]).cumsum(0);A=(B[2*n+1:]-B[:-2*n-1])/(2*n+1)
        A=np.moveaxis(A,0,ax)
    return A
def dents(H,px):                                                      # how open a place lies between what stands round it. px: dots a metre
    o=np.ones_like(H)
    for r,k in((.0012,.40),(.0035,.42),(.009,.30)):o*=1-k*sst(0,1,(soft(H,r*px)-H)/(r*.55))
    return o
lin=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,0)**(1/2.4)-.055)
def scratches(X,Y,n,seed,reach_,long,turn):                          # hairlines: n of them, most of them one way, 0 to 1 for each dot
    r=np.random.default_rng(seed);h,w=X.shape;im=Image.new('F',(w,h),0);d=ImageDraw.Draw(im);sx=w/(X[0,-1]-X[0,0]);
    for _ in range(n):
        a,b=r.normal(0,reach_[0]),r.normal(reach_[2],reach_[1]);an=turn+r.normal(0,.38);l=long*r.lognormal(0,.7);dx,dy=np.sin(an)*l,np.cos(an)*l;u,v=(a-X[0,0])*sx,(b-Y[0,0])*sx;bend=r.normal(0,.08)*l*sx;pts=[(u+dx*sx*f+bend*np.sin(f*3),v+dy*sx*f) for f in np.linspace(-.5,.5,7)];d.line(pts,fill=float(r.uniform(.25,1)),width=int(r.choice([1,1,1,2])))
    return np.asarray(im,float)
def paint(p,part,X,Y,px):                                            # -> h, colour as light, roughness, how open, and what it is made of: 0 cloth, 1 shell, .5 metal
    K=p.K;g=fbm(X*900,Y*900,3);b=fbm(X*60,Y*60,11)
    if part=='cap':
        h=p.cap(X,Y);d=-p.cap_(X,Y);k=p.k;wear=np.exp(-((X/(.034*k))**2+((Y-.004)/(.040*k))**2));pl=-p.plate(X,Y);edge=np.exp(-(d/.0016)**2)+.9*np.exp(-((pl-.0022)/.0010)**2)
        sc=np.clip(scratches(X,Y,int(230*k),5+len(K['name']),(.021*k,.026*k,.004),.011,0)+.8*scratches(X,Y,int(110*k),9,(.030*k,.036*k,0),.007,1.1),0,1);sc=soft(sc,.45);rub=sst(.44,.80,fbm(X*150,Y*70,21)*.75+.40*wear)*wear;pits=sst(.71,.80,fbm(X*620,Y*620,31))*wear
        lo=np.clip(edge*(.35+.65*sst(.36,.66,fbm(X*210,Y*210,41))),0,1);w=np.clip(.60*sc*(.25+.8*wear)+.36*rub+.80*lo+.35*pits,0,1);h=h-.00010*sc-.00016*pits*1.0-.00006*rub*g+.000022*(fbm(X*2600,Y*2600,51,2)-.5)
        c=mix(np.array([.0420,.0430,.0460]),np.array([.150,.147,.140]),w[...,None])*(.88+.24*b)[...,None];r=.27+.10*(b-.5)+.36*np.clip(rub+.6*sc*wear+.5*lo,0,1);dust=sst(.0035,0,abs(pl))*sst(.35,.75,b);c=mix(c,np.array([.120,.104,.082]),(.34*dust)[...,None]);r=mix(r,.85,.5*dust);return h,c,r,dents(h,px),np.ones_like(h)
    if part=='rivet':
        q=np.hypot(X,Y)/.0044;h=.002*(1-np.clip(q,0,1.2)**2);h=h-.0005*sst(.42,.36,np.maximum(abs(X)/.0044*1.732*.5+abs(Y)/.0044*.5,abs(Y)/.0044)*1.05);c=mix(np.array([.17,.165,.155]),np.array([.060,.050,.040]),(sst(.5,.8,b)*.6+.5*sst(.86,1.02,q))[...,None]);return h,c,.36+.25*b,dents(h,px)*(1-.5*sst(.90,1.05,q)),np.full_like(h,.5)
    if part=='strap':
        w=K['straps'][0][1];tb,td,tx=p.tab(X,Y,w);y=abs(Y);rib=.5+.5*np.cos(Y*2*np.pi/.0019);h=p.strap(X,Y,w)+.00022*rib*(1-tb)+.00006*(g-.5);pale=(1-sst(.0005,.0010,abs(y-(w-.0052*(.5+.5*p.k)))))*(1-tb)
        st=(1-sst(.00025,.00055,abs(td-.0026)))*(np.mod((X+Y)/.0036,1)<.62)*(tb>.9);h=h-.0003*st;c=mix(np.array([.0220,.0225,.0240]),np.array([.300,.290,.270]),(pale*(.55+.45*g))[...,None]);c=c*(1-.22*(1-rib)*(1-tb))[...,None];c=mix(c,np.array([.050,.050,.051])*(.72+.56*g)[...,None],tb[...,None]);c=mix(c,np.array([.24,.235,.22]),(.8*st)[...,None]);fr=sst(.0014,0,w-y)*sst(.45,.7,fbm(X*400,Y*90,61));c=mix(c,np.array([.13,.125,.12]),(.5*fr)[...,None]);return h,c*(.86+.28*b)[...,None],np.full_like(h,.88),dents(h,px),np.zeros_like(h)
    h=p.body(X,Y);e=-p.body_(X,Y);cd=p.cap_(X,Y);tape=1-sst(.0050,.0058,e);c=np.broadcast_to(np.array([.0200,.0204,.0215]),(*X.shape,3))*(.80+.40*b)[...,None]*(.90+.20*g)[...,None];top=(1-sst(.0120*(.4+.6*p.k),.0138*(.4+.6*p.k),cd));c=mix(c,c*.62,top[...,None]);c=mix(c,np.array([.046,.046,.047])*(.80+.40*g)[...,None],tape[...,None])
    for d,a in p.seams(X,Y):st=(1-sst(.00028,.00062,abs(d)))*(np.mod(a/.0034,1)<.64);c=mix(c,np.array([.170,.166,.156]),(.80*st)[...,None]);h=h+.00022*st
    under=np.where(cd<.0002,K['foam']+.010,h);du=sst(.45,.78,b)*sst(.0,.0020,soft(h,.003*px)-h);c=mix(c,np.array([.115,.100,.080]),(.40*du)[...,None]);worn=sst(.55,.8,fbm(X*190,Y*190,71))*sst(.004,.0075,h)*(1-tape);c=mix(c,np.array([.062,.061,.060]),(.45*worn)[...,None]);h=h+.00007*(g-.5);return h,c,np.where(tape>.5,.78,.92),dents(under,px),np.zeros_like(h)
def sheet(pads):
    C=np.zeros((SIZE,SIZE,4));N=np.zeros((SIZE,SIZE,4));full=np.zeros((SIZE,SIZE),bool)
    for p in pads:
        for part in('body','cap','strap','rivet'):
            X,Y,(x0,y0,w,h),px,turned=grid(p,part);H,c,r,o,mat=paint(p,part,X,Y,px);gy,gx=np.gradient(H,1/px)
            # what the net shows already is taken off
            lo=np.zeros((*H.shape,2))
            for n,V,hh,_,T,q in p.net:
                if q!=part or n=='strap1':continue
                V=V.copy()
                if part=='rivet':V=V-V[-1]
                if part=='strap':V[:,1]-=p.K['straps'][0][0]
                k=(V-[X[0,0],Y[0,0]])*px+.5
                if part=='strap':ok=((V[T][:,:,0]>X[0,0]-.01)&(V[T][:,:,0]<X[0,-1]+.01)).any(1);T_=T[ok]
                else:T_=T
                q_,hit=spread(k,T_,slopes(V,hh,T),H.shape);lo[hit]=q_[hit]
                if part=='rivet':break
            dx,dy=np.clip(gx-lo[...,0],-2.5,2.5),np.clip(gy-lo[...,1],-2.5,2.5);n=unit(np.stack([-dx,dy,np.ones_like(dx)],-1));A=np.concatenate([c,mat[...,None],n,r[...,None],o[...,None]],-1);A=A.reshape(h,2,w,2,-1).mean((1,3))
            if turned:A=A.transpose(1,0,2);A[...,[4,5]]=A[...,[5,4]]*[-1,-1];w,h=h,w   # laid on its side: along the picture lies y now, down it x
            assert x0>=0 and y0>=0 and x0+w<=SIZE and y0+h<=SIZE,(p.K['name'],part,x0,y0,w,h);assert not full[y0:y0+h,x0:x0+w].any(),('two charts in one place',p.K['name'],part)
            full[y0:y0+h,x0:x0+w]=True;C[y0:y0+h,x0:x0+w]=A[...,:4];N[y0:y0+h,x0:x0+w]=np.concatenate([unit(A[...,4:7])[...,:2],A[...,7:]],-1)
    # what no chart covers has the colour of what lies next to it, or it creeps in over the edges when he is seen from afar
    for A in(C,N):
        f=full.copy()
        for k in range(10):
            S=np.zeros_like(A);n=np.zeros((SIZE,SIZE))
            for d in((0,1),(0,-1),(1,0),(-1,0)):S+=np.roll(A*f[...,None],d,(0,1));n+=np.roll(f,d,(0,1))
            m=~f&(n>0);A[m]=S[m]/n[m][:,None];f|=m
        A[~f]=A[full].mean(0)
    print('of the sheet is used %.0f %%'%(100*full.mean()));c8=lambda a:(a*255+.5).clip(0,255).astype(np.uint8);C=np.concatenate([lin(C[...,:3]),C[...,3:]],-1);R=np.concatenate([(N[...,:2]*127+128)/255,N[...,2:]],-1)
    Image.fromarray(c8(C),'RGBA').save(OUT+'pads_c.webp',quality=88,method=6,exact=True,alpha_quality=90);Image.fromarray(c8(R),'RGBA').save(OUT+'pads_n.webp',quality=86,method=6,exact=True,alpha_quality=70)
    if SHOW:Image.fromarray(c8(np.clip(C[...,:3]*1.8,0,1))).save(SHOW+'/pads_c.png');Image.fromarray(c8(np.dstack([R[...,:2],np.sqrt(np.clip(1-(N[...,:2]**2).sum(-1),0,1))]))).save(SHOW+'/pads_n.png');Image.fromarray(c8(R[...,3])).save(SHOW+'/pads_o.png')
# ---------- the files
def pack(f,lists):
    b=b'';h={}
    for k,a in lists.items():
        b+=b'\0'*(-len(b)%4);t={np.dtype(v).str:n for n,v in TY.items()}[a.dtype.str];h[k]=dict(off=len(b),len=a.nbytes,type=t);b+=a.tobytes()
    open(f,'wb').write(b);return h,len(b)
def write(p,L):
    K=p.K;X=np.concatenate([q[1] for q in p.net]);h=np.concatenate([q[2] for q in p.net]);hold=np.concatenate([q[3] for q in p.net]);kind=np.concatenate([[q[5]]*len(q[1]) for q in p.net]);T=[];uv=[];k=0
    for n,V,_,_,t,q in p.net:
        T.append(t+k);k+=len(V);W=V.copy()
        if q=='rivet':W=W-W[-1]
        if q=='strap':W[:,1]-=K['straps'][int(n[-1])][0]*1.
        uv.append(uv_of(p,q,W))
    T=np.concatenate(T);uv=np.concatenate(uv);t,s=X[:,0]/K['R0'],X[:,1];P={}
    for b in BUILDS:
        U,E=L.b[b]['U'],L.b[b]['E'];low=at(U,t,s);
        # a band bridges the hollows of the limb, and it is as wide above as below
        band=kind=='strap';flat=blur(U,2.6,2.0);flat+=np.maximum(0,blur(np.maximum(U-flat,0),1.5,1.5));low=np.where(band,np.maximum(at(flat,t,s),low+.0004),low);r=mix(low,at(E,t,s),hold)+h+.0006;P[b]=L.put(t,s,r)
    # facing out
    c=P['strong'][T];out=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);mid=L.put(np.zeros(len(T)),s[T].mean(1),np.zeros(len(T)));bad=((c.mean(1)-mid)*out).sum(1);
    for q in set(kind):                                              # a whole kind at a time: small walls may face anywhere
        m=kind[T[:,0]]==q
        if bad[m].sum()<0:T[m]=T[m][:,::-1]
    W=at(L.W,t,s);mid=np.zeros_like(W);mid[:,0]=mid[:,1]=.5;W=mix(W,mid,hold[:,None]);W/=W.sum(1,keepdims=True);W8=np.round(W*255).astype(int);W8[np.arange(len(W8)),W8.argmax(1)]+=255-W8.sum(1);n=len(X);bi=np.zeros((n,4),np.uint8);bw=np.zeros((n,4),np.uint8);o=np.argsort(-W8,1,'stable');ids=np.array([BONES.index(b) for b in K['bones']]);bi[:,:len(ids)]=ids[o];bw[:,:len(ids)]=np.take_along_axis(W8,o,1);bi[bw==0]=0
    open_=np.where(kind=='cap',.92,np.where(kind=='strap',.74,.80));open_=np.where(h<.001,.30,open_)
    # for the cloth under it: how far a place lies outside of the padding and the bands, on him as strong as he is
    tt,ss=np.meshgrid(TH,SS,indexing='ij');x=(np.mod(tt+np.pi,2*np.pi)-np.pi)*K['R0'];d=p.body_(x,ss)
    for y0,w in K['straps']:d=np.minimum(d,abs(ss-y0)-w)
    lists=dict(P=P['strong'].astype(np.float32),T=T.astype(np.uint16),bi=bi,bw=bw,pid=np.full(n,15,np.uint8),uv=np.clip(np.round(uv/SIZE*65535),0,65534).astype(np.uint16),same=np.arange(n,dtype=np.uint16),tube=np.concatenate([L.C,L.F,L.H,L.T],1).astype(np.float32));H,size=pack(OUT+K['name']+'.bin',lists)
    H['meta']=dict(name=K['name'],kind='gear',parts=[dict(name='pads',pid=15,off=0,n=n,pic=True)],ncl=0,pictures=dict(colour='pads_c.webp',relief='pads_n.webp'),size=SIZE,band=round((K['straps'][0][0]+S0)/(2*S0)*(NS_-1),2),round=NT,along=NS_,reach=S0);at_=np.cumsum([0]+[len(q[1]) for q in p.net]);H['meta']['groups']=[[q[0],int(at_[i]),len(q[1])] for i,q in enumerate(p.net)];H['builds']={};total=[size]
    ends_=(K['straps'][0][0]-K['straps'][0][1],K['straps'][1][0]+K['straps'][1][1])
    for b in BUILDS:
        U=L.b[b]['U'];between=(ss>ends_[0])&(ss<ends_[1]);fl=np.maximum(0,d-.013);gather=1+.42*np.sin(tt*7+1.7*np.sin(tt*2+1)+ss*9)*sst(.008,.022,fl)*(1-sst(.05,.08,fl));fl=np.where(between,.017*(1-np.exp(-fl/.017)),fl*.80*gather)
        room=U+.0010+fl-.0030*sst(.002,.008,-d)-K['deep']*sst(-.012,.006,-p.cap_(x,ss));hold_=1-sst(.028,.115,d);q=dict(open=np.round(open_*255).astype(np.uint8),room=np.clip(np.round(room*2000),0,255).astype(np.uint8),hold=np.clip(np.round(hold_*255),0,255).astype(np.uint8))
        if b!='strong':w=P[b]-P['strong'];step=float(abs(w).max()/32767);q=dict(way=np.round(w/step).astype(np.int16),**q)
        H['builds'][b],size=pack(OUT+f"{K['name']}_{b}.bin",q);total.append(size)
        if b!='strong':H['builds'][b]['step']=step
    json.dump(H,open(OUT+K['name']+'.json','w'),separators=(',',':'));print(K['name'],n,'points a side,',len(T),'triangles, bytes',total)
if __name__=='__main__':
    pads=[]
    for K in(KNEE,ELBOW):
        p=Pad(K);p.net=nets(p);L=Limb(K)
        for b in BUILDS:L.measure(b)
        write(p,L);pads.append(p)
    sheet(pads);print('sheet',os.path.getsize(OUT+'pads_c.webp'),os.path.getsize(OUT+'pads_n.webp'))
