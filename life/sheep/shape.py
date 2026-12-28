# The body of the sheep: distance fields put together from real measures (0.78 m at the withers), turned into fine meshes. Runs in Blender (openvdb): Blender -b --factory-startup -P shape.py -- <work folder>
# Metres, x to its right, y the way it looks, z up. The head is modelled lying level (nose along +y, origin at the poll) and then set on the neck.
import numpy as np,openvdb as vdb
V=lambda *a:np.array(a,np.float32)
SCALE=1.07;PITCH=np.radians(37);POLL=V(0,.422,.866);Hy=V(0,np.cos(PITCH),-np.sin(PITCH));Hz=V(0,np.sin(PITCH),np.cos(PITCH));HEAD=np.stack([V(1,0,0),Hy,Hz])   # rows: head axes in the world
SHORT=.87   # the face ahead of the eyes, shorter than it is modelled
def short(p):p=np.array(p,np.float32);y=p[...,1];p[...,1]=np.where(y>.09,.09+(y-.09)*SHORT,y);return p
def long(p):y=p[...,1];p[...,1]=np.where(y>.09,.09+(y-.09)/SHORT,y);return p
head=lambda p:short(p)*SCALE@HEAD+POLL
tohead=lambda p:long((np.asarray(p,np.float32)-POLL)@HEAD.T/SCALE)
# joints, right side (+x); left is the mirror
J=dict(scap=V(.055,.150,.725),shoulder=V(.092,.275,.545),elbow=V(.088,.180,.455),knee=V(.080,.203,.262),ffet=V(.080,.200,.098),ftoe=V(.080,.222,.045),
 hip=V(.080,-.315,.615),stifle=V(.100,-.225,.440),hock=V(.080,-.388,.285),hfet=V(.080,-.372,.098),htoe=V(.080,-.348,.045))
EYE=V(.0480,.0880,.0200);RE=.0120;ea=np.radians(17);eb=np.radians(6);ED=V(np.cos(ea)*np.cos(eb),np.sin(ea)*np.cos(eb),np.sin(eb))   # eyeball, and where the right eye looks (head frame)
eu=np.cross(V(0,0,1),ED);eu/=np.linalg.norm(eu);t=np.radians(-9);EU=eu*np.cos(t)-np.cross(ED,eu)*np.sin(t);EU=EU/np.linalg.norm(EU);EV=np.cross(ED,EU)   # along the slit (forward end a little higher than the line of the nose, so it lies nearly level in the carried head), and across it
EU=-EU if EU[1]<0 else EU;EV=EV if EV[2]>0 else -EV

STRAP=V(0,.368,.792);SN=V(0,.84,.54);SN/=np.linalg.norm(SN);SD=np.cross(V(1,0,0),SN)   # collar: middle, across its plane, and downwards in it
def collar(n,off=0.):
    """n points of the collar round the neck, lying off the smooth wool by so much, and outwards"""
    a=np.linspace(0,2*np.pi,n,endpoint=False).astype(np.float32);d=np.sin(a)[:,None]*V(1,0,0)+np.cos(a)[:,None]*(SD if SD[2]<0 else -SD);lo=np.full(n,.03,np.float32);hi=np.full(n,.30,np.float32)
    for _ in range(18):m=(lo+hi)/2;f=fleece(STRAP+d*m[:,None])<off;lo=np.where(f,m,lo);hi=np.where(f,hi,m)
    return STRAP+d*lo[:,None],d
def dot(a,b):return a[...,0]*b[0]+a[...,1]*b[1]+a[...,2]*b[2]
def ln(a):return np.sqrt((a*a).sum(-1))
def cone(P,a,b,ra,rb,sx=1.):
    """a rounded cone from a to b; sx: how much flatter in x"""
    a=np.asarray(a,np.float32);b=np.asarray(b,np.float32);d=b-a;q=P-a;t=np.clip(dot(q,d)/float(d@d),0,1);e=q-t[...,None]*d
    if sx!=1:e=e*np.array([1/sx,1,1],np.float32)
    return ln(e)-(ra+(rb-ra)*t)
def ell(P,c,r,R=None):
    q=P-np.asarray(c,np.float32)
    if R is not None:q=q@np.asarray(R,np.float32).T
    r=np.asarray(r,np.float32);a=ln(q/r);b=ln(q/(r*r));return a*(a-1)/np.maximum(b,1e-6)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def curve(x,xs,ys):
    """smooth curve through points (monotone cubic)"""
    xs=np.asarray(xs,float);ys=np.asarray(ys,float);h=np.diff(xs);s=np.diff(ys)/h;m=np.zeros(len(xs));m[1:-1]=np.where(s[:-1]*s[1:]>0,2*s[:-1]*s[1:]/(s[:-1]+s[1:]+1e-12*np.sign(s[:-1]+s[1:]+1e-30)),0);m[0]=s[0];m[-1]=s[-1]
    i=np.clip(np.searchsorted(xs,x)-1,0,len(h)-1);t=np.clip((x-xs[i])/h[i],0,1);return ((2*t**3-3*t*t+1)*ys[i]+(t**3-2*t*t+t)*h[i]*m[i]+(3*t*t-2*t**3)*ys[i+1]+(t**3-t*t)*h[i]*m[i+1]).astype(np.float32)
def grid(lo,hi,h):
    lo=np.asarray(lo,float);n=np.ceil((np.asarray(hi)-lo)/h).astype(int)+1;ax=[(lo[i]+h*np.arange(n[i])).astype(np.float32) for i in range(3)]
    return np.stack(np.meshgrid(*ax,indexing='ij'),-1),lo,h
def volume(p,f):
    """six times the space inside, above 0 when the faces look outward"""
    p=np.asarray(p,float);p=p-p.mean(0);return sum(float((p[f[:,0]]*np.cross(p[f[:,i]],p[f[:,i+1]])).sum()) for i in range(1,f.shape[1]-1))
outward=lambda p,f:(p,f if volume(p,f)>0 else f[:,::-1])
def mesh(D,lo,h):
    g=vdb.FloatGrid(h*8);D=np.clip(D,-h*6,h*6).astype(np.float32);D[[0,-1]]=h*6;D[:,[0,-1]]=h*6;D[:,:,[0,-1]]=h*6;g.copyFromArray(D);p,q=g.convertToQuads(isovalue=0.);q=q[:,::-1].astype(int);c=np.arange(len(p))   # the outer skin only, no bubbles inside
    while 1:
        a=c.copy();m=c[q].min(1)
        for i in range(4):np.minimum.at(a,q[:,i],m)
        a=a[a]
        if (a==c).all():break
        c=a
    k=c==np.bincount(c).argmax();n=np.cumsum(k)-1;return outward(p[k].astype(float)*h+lo,n[q[k[q[:,0]]]])

def loft(P,y,top,bot,hw,e=2.3,low=None,lowf=None):
    """sections across y: top and bottom line, half width; low: share of the width left at the bottom"""
    zc=(top+bot)/2;hh=np.maximum((top-bot)/2,1e-4);z=(P[...,2]-zc)/hh;w=hw
    if low is not None:s=np.clip(.5+.5*z,0,1);w=hw*(low+(1-low)*(s*s*(3-2*s)))
    w=np.maximum(w,1e-4);f=(np.abs(P[...,0]/w)**e+np.abs(z)**e)**(1/e);return np.maximum((f-1)*np.minimum(w,hh),np.maximum(y[0]-P[...,1],P[...,1]-y[1]))

def onhead(h):
    """how far a point (frame of the head) lies outside of the woolly part of the head"""
    return ell(h,(0,.020,-.008),(.084,.090,.096))*SCALE
def fleece(P):
    """the woolly body with neck, upper legs and the wool that grows forward on the head, wool counted in"""
    Y=P[...,1];y=[-.485,-.475,-.450,-.40,-.32,-.20,-.05,.10,.20,.27,.322,.352,.364]
    top=curve(Y,y,[.650,.688,.728,.760,.778,.778,.772,.776,.785,.775,.720,.655,.62]);bot=curve(Y,y,[.58,.535,.470,.400,.358,.330,.316,.318,.336,.372,.425,.500,.57]);hw=curve(Y,y,[.012,.075,.134,.178,.202,.216,.226,.216,.194,.162,.116,.064,.012])
    d=loft(P,(y[0],y[-1]),top,bot,hw,2.2)
    Q=P.copy();Q[...,0]=np.abs(Q[...,0])
    d=smin(d,cone(Q,(.086,-.338,.590),(.102,-.275,.455),.126,.108),.06);d=smin(d,cone(Q,(.096,-.290,.455),(.083,-.372,.318),.098,.054),.05)   # haunch and thigh
    d=smin(d,cone(Q,(.078,.150,.650),(.094,.220,.530),.104,.096),.06);d=smin(d,cone(Q,(.090,.200,.480),(.081,.200,.312),.088,.050),.05)   # shoulder and upper arm
    d=smin(d,cone(P,(0,.200,.640),(0,.320,.750),.158,.128,.95),.08);d=smin(d,cone(P,(0,.320,.750),(0,.398,.832),.128,.090,.92),.06)   # neck
    d=smin(d,cone(P,(0,.250,.555),(0,.362,.720),.132,.094,.96),.06)   # throat and breast
    h=tohead(P);near=(np.abs(h[...,0])<.12)&(h[...,1]>-.08)&(h[...,1]<.12)&(np.abs(h[...,2])<.14);g=h[near];hy,hz=g[...,1],g[...,2]   # on the head: thick behind, thinning out to nothing on forehead and cheeks
    w=.007*np.sin(hy*0+g[...,0]*210+1.3)*np.sin(hz*170+.4)+.004*np.sin(g[...,0]*430+hz*390);line=np.where(hz>.022,.084-1.2*np.maximum(np.abs(g[...,0])-.022,0),.046+.35*np.maximum(-.02-hz,0))+w;line=np.where((hz<=.034)&(hz>.010),.034+w+(hz-.010)*1.2,line)
    e=np.full(P.shape[:-1],.2,np.float32);t=np.clip((line-hy)/.055,-.4,1.25);e[near]=np.maximum(headform(g)*SCALE-(.017*np.sign(t)*np.abs(t)**.75),onhead(g));return smin(d,e,.022)
def step(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def woollen(p,tail=False):
    """how long the strands are that the game draws on the wool, in mm"""
    p=np.asarray(p,np.float32);x,y,z=p.T
    if tail:return 22-7*step(.55,.36,z)
    h=tohead(p);leg=step(.47,.35,z)*np.maximum(step(.10,.16,y)*step(.33,.27,y),step(-.15,-.24,y));L=24-10*leg-6*step(.335,.285,z)*(leg>0);on=1-step(.0,.03,onhead(h));L=L+(18-L)*on*step(-.045,.030,h[:,1]);L=L-10*on*step(.045,.088,h[:,1])
    return L-13*np.exp(-(((p-STRAP)@SN)/.013)**2)*(y>.1)*(h[:,1]<.035)*(L>12)
def tail(P):
    d=cone(P,(0,-.418,.690),(0,-.480,.625),.028,.038);d=smin(d,cone(P,(0,-.480,.625),(0,-.505,.500),.038,.036),.02);return smin(d,cone(P,(0,-.508,.500),(0,-.502,.345),.037,.017),.02)

def headform(p):
    """the bare head, level"""
    P=p.copy();P[...,0]=np.abs(P[...,0]);x,y,z=P[...,0],P[...,1],P[...,2]
    ys=[-.045,-.03,0,.04,.08,.12,.16,.20,.225,.240,.250,.2545]
    top=curve(y,ys,[.012,.030,.046,.0555,.0530,.0405,.0275,.0165,.0085,.0005,-.0090,-.0180]);bot=curve(y,ys,[-.012,-.040,-.064,-.0785,-.0760,-.0630,-.0525,-.0465,-.0445,-.0410,-.0350,-.0250])
    hw=curve(y,ys,[.022,.040,.0500,.0545,.0530,.0415,.0325,.0285,.0275,.0250,.0180,.0060]);low=curve(y,ys,[.8,.76,.70,.67,.67,.71,.78,.88,.94,.96,1,1])
    d=loft(P,(ys[0],ys[-1]),top,bot,hw,2.25,low)
    d=smin(d,ell(P,(.030,.048,-.026),(.0185,.041,.040)),.016)                               # chewing muscle
    d=smin(d,cone(P,(.0440,.108,-.002),(.0300,.158,-.008),.0080,.0058),.022)                 # ridge under the eye
    d=smin(d,cone(P,(.0480,.040,.004),(.0500,.075,.003),.0085,.0085),.014)                  # cheek arch
    d=smin(d,ell(P,EYE+V(-.0040,-.001,.0022),(.0172,.0230,.0180)),.022)                      # socket
    d=smin(d,cone(P,(.0390,.066,.0390),(.0405,.099,.0355),.0085,.0070),.018)                  # brow
    d=smax(d,-ell(P,(.0500,.119,.0150),(.0070,.014,.0060)),.014)                             # tear hollow ahead of the eye
    d=smax(d,-ell(P,(.0425,.150,.0190),(.0050,.034,.0080)),.016)                             # flat flank of the nose bone
    d=smin(d,ell(P,(.0150,.2290,-.0165),(.0150,.0215,.0150)),.012)                            # wings of the nose and upper lip
    d=smin(d,ell(P,(.0165,.2120,-.0290),(.0145,.0240,.0095)),.010)                            # lip
    d=smin(d,ell(P,(0,.2220,-.0420),(.0190,.0210,.0095)),.010)                                # chin
    # lids: a skin over the ball, cut open like an almond
    q=P-EYE;r=ln(q);u=dot(q,EU);v=dot(q,EV);w=dot(q,ED);lid=r-(RE+.0021);lid=np.where(w>-.004,lid,.02);d=smin(d,lid,.006)
    k=np.clip(1-(u/.0117)**2,0,1);gap=np.maximum(v-.0056*k**.8-.0003,-v-.0047*k**.8+.0002);gap=np.where(np.abs(u)<.0120,gap,.01);d=smax(d,-np.maximum(gap,np.maximum(-w,(RE-.0012)-r)),.0014)
    d=smax(d,-np.maximum(np.abs(r-(RE+.0042))-.0014,np.abs(v-.0096*np.clip(1-(u/.0150)**2,0,1)**.6)-.0011),.003)   # fold over the upper lid
    # nostrils: two slanted slits, wide apart above, running together towards the groove in the lip
    d=smin(d,cone(P,(.0180,.2380,.0010),(.0235,.2320,-.0110),.0050,.0040),.007)
    a,b,c=V(.0205,.2460,-.0035),V(.0165,.2510,-.0095),V(.0085,.2560,-.0150);d=smax(d,-smin(cone(P,a,b,.0034,.0046),cone(P,b,c,.0042,.0016),.002),.0022)
    # mouth, and the groove in the upper lip
    m=[V(0,.2545,-.0300),V(.0120,.2470,-.0315),V(.0230,.2270,-.0345),V(.0270,.2050,-.0350),V(.0290,.1880,-.0325)];g=np.minimum.reduce([cone(P,m[i],m[i+1],.0016,.0016) for i in range(4)]);d=smax(d,-g,.0035)
    d=smax(d,-cone(P,(0,.2530,-.0130),(0,.2560,-.0290),.0010,.0014),.0030)
    return d

def leg(P,front):
    """bare leg from inside the wool to the hoof, right side"""
    if front:
        k,f=J['knee'],J['ffet'];d=cone(P,(.084,.190,.42),k+V(.0,-.002,.035),.028,.0230,.90);d=smin(d,cone(P,k+V(0,.003,.022),k+V(0,.003,-.018),.0238,.0215),.012);d=smin(d,ell(P,k+V(0,-.020,.010),(.008,.010,.014)),.010)
        d=smin(d,cone(P,k+V(0,.002,-.02),f+V(0,.003,.02),.0158,.0146,.98),.012);d=smin(d,cone(P,k+V(0,-.012,-.02),f+V(0,-.012,.02),.0095,.0095,.85),.006)
    else:
        k,f=J['hock'],J['hfet'];d=cone(P,(.092,-.290,.420),k+V(0,.004,.030),.038,.0215,.84);d=smin(d,cone(P,(.088,-.345,.390),k+V(0,-.030,.030),.012,.0095,.75),.010)   # shank and the great sinew
        d=smin(d,cone(P,k+V(0,.002,.022),k+V(0,.002,-.018),.0222,.0198,1.05),.012);d=smin(d,cone(P,k+V(0,-.029,.026),k+V(0,-.020,-.020),.0098,.0095,.85),.010)
        d=smin(d,cone(P,k+V(0,.002,-.02),f+V(0,.003,.02),.0162,.0148,.98),.012);d=smin(d,cone(P,k+V(0,-.014,-.02),f+V(0,-.012,.02),.0100,.0092,.85),.006)
    d=smin(d,cone(P,f+V(0,.000,.008),f+V(0,-.002,-.006),.0200,.0200,1.02),.012)               # fetlock
    t=f+V(0,.024,-.052);X=P.copy();X[...,0]=np.abs(P[...,0]-f[0])+f[0]
    d=smin(d,cone(P,f+V(0,.000,-.004),t+V(0,-.006,.012),.0184,.0180,1.05),.010);d=smin(d,cone(X,f+V(.008,.004,-.02),t+V(.0105,-.003,.004),.0110,.0125),.008)
    dew=cone(X,f+V(.0100,-.0160,-.004),f+V(.0108,-.0205,-.014),.0062,.0046);d=smin(d,dew,.005)
    return smin(d,claws(P,f),.004)
def claws(P,f):
    x=np.abs(P[...,0]-f[0]);y=P[...,1]-(f[1]+.024);z=P[...,2]
    # two claws: pointed in plan, front wall at 52 degrees, sole flat, a cleft between them
    cx=.0134-.06*np.clip(y-.012,0,.05);hw=.0118*np.clip(1-np.clip((y+.004)/.044,0,1)**2.0,0,1)**.5+.0006;plan=np.abs(x-cx)-hw-np.clip(.030-z,0,.03)*.06;sl=np.radians(53)
    toe=(y-.0365)*np.sin(sl)+z*np.cos(sl);heel=-(y+.026)-.10*(z-.02);top=(z-(.044+.42*(y-.0085)))*.92;d=smax(smax(plan,toe,.007),smax(heel,top,.007),.008);return smax(d,-z,.0025)

def build(h_body=.005,h_head=.0014,h_leg=.0016):
    M={};P,lo,h=grid((-.25,-.53,.28),(.25,.52,1.03),h_body);M['fleece']=mesh(fleece(P),lo,h)
    P,lo,h=grid((-.065,-.58,.30),(.065,-.40,.77),.004);M['tail']=mesh(tail(P),lo,h)
    P,lo,h=grid((-.078,-.055,-.085),(.078,.262,.068),h_head);M['head']=mesh(headform(P),lo,h)
    for n,f in(('front',1),('hind',0)):
        k=J['knee' if f else 'hock'];P,lo,h=grid((.030,k[1]-.085,-.006),(.135,k[1]+(.085 if f else .120),.45),h_leg);M[n]=mesh(leg(P,f),lo,h)
    return M
if __name__=='__main__':
    import sys,time;a=sys.argv[sys.argv.index('--')+1:];t=time.time();M=build();print('SHAPE',{k:(len(p),len(q)) for k,(p,q) in M.items()},'%.1f s'%(time.time()-t));np.savez(a[0]+'/shape.npz',**{f'{k}_{c}':x for k,(p,q) in M.items() for c,x in(('p',p),('q',q))})
