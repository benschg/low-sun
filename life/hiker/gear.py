# The gear of the hikers, modelled on the body it is worn on: packs of two shapes, straps, belt, bottle, hat, cap, headband, neck scarf, poles. Every part is a Piece (mesh.py): a grid of points with a function that paints its cloth.
import numpy as np
from core import nz,rot
from mesh import Piece,rays,nearest,smooth_normals
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def noise(x,y,seed=0):
    """soft noise -1..1, one wave about 1 long"""
    def h(i,j):n=(i*374761393+j*668265263+seed*1442695041)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffff)/32767.5-1
    x=np.asarray(x,float);y=np.asarray(y,float);i=np.floor(x).astype(np.int64);j=np.floor(y).astype(np.int64);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v
def fbm(x,y,seed=0,n=3):return sum(noise(x*2**k,y*2**k,seed+k*17)/2**k for k in range(n))/1.75
def hexc(h):return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def mix(a,b,m):m=np.asarray(m,float)[...,None];return a*(1-m)+b*m
def cloth(c,x,y,seed=0,rough=.05):
    """plain cloth of colour c with a little life in it; x, y in mm"""
    return np.asarray(c)*(1+rough*fbm(x/60,y/60,seed)+rough*.8*noise(x/2.2,y/2.2,seed+5))[...,None]
def crease(x,y,seed,size=45,deep=1.):
    """creases of a filled bag: long soft ridges, height in metres"""
    a=noise(x/size+1.7*noise(x/90,y/90,seed+3),y/(size*2.2),seed);b=noise(x/(size*1.9),y/(size*.8)+1.5*noise(x/80,y/80,seed+4),seed+9)
    return deep*.0016*((1-np.abs(a))**3+.8*(1-np.abs(b))**3+.5*fbm(x/30,y/30,seed+7))
def line(d,w):return np.clip(1-np.abs(d)/w,0,1)
def bandm(d,w,s=1.):return np.clip((w-np.abs(d))/s+.5,0,1)
def seam(d,along,w=1.4):
    """a sewn seam at distance d mm: a groove with a row of stitches beside it; height in metres, shade 0..1"""
    st=bandm(np.abs(d)-4,.8,.8)*(np.abs((along/4)%1-.5)<.33);return -.0012*np.exp(-(d/w)**2)+.0005*np.exp(-((np.abs(d)-4)/2.5)**2),np.exp(-(d/(w*.9))**2)*.5,st
class Body:
    """what the gear lies on: torso (without arms), head, neck of one figure"""
    def __init__(s,P,T,W,names,rig,part):
        s.P,s.T,s.W,s.names,s.rig=P,T,W,names,rig;g=lambda *n:sum(W[:,names.index(x)] for x in n if x in names)
        arm=sum(W[:,k] for k,n in enumerate(names) if any(q in n for q in('UpperArm','Forearm','Hand','Finger')));head=g('Head')+sum(W[:,k] for k,n in enumerate(names) if n in rig.i and n not in('Head',) and rig.i[n] in rig.below('Head'))
        a,h=arm[T].mean(1),head[T].mean(1);s.torso=T[(a<.4)&(part==0)];s.flank=T[(a<.65)&(part==0)&(np.abs(P[T][...,0]).max(1)<abs(rig.J[rig.i['L UpperArm']][0])+.005)&(P[T][...,2].max(1)<rig.J[rig.i['Neck']][2]-.13)];s.trunk=T[(a<.12)&(part==0)];s.head=T[h>.35];s.neck=T[(part!=0)&(h<.9)];s.J=lambda n:rig.J[rig.i[n]]
    def tri(s,T):return s.P[T[:,0]],s.P[T[:,1]],s.P[T[:,2]]
    def weights(s,Q,T,drop=()):
        _,t,b=nearest(Q,*s.tri(T));w=(s.W[T[t]]*b[:,:,None]).sum(1)
        for d in drop:
            for k,n in enumerate(s.names):
                if d in n:w[:,k]=0
        return w/w.sum(1,keepdims=True)
    def back(s,z,wide=.1):
        """how far back the body reaches at height z (the smallest y within wide of the middle)"""
        z=np.atleast_1d(z);x=np.linspace(-wide,wide,9);yc=s.J('Spine2')[1]
        O=np.array([[a,yc+.02,q] for q in z for a in x]);d,_=rays(O,np.tile([0,-1.,0],(len(O),1)),*s.tri(s.trunk));return yc+.02-d.reshape(len(z),-1).max(1)
def taut(r,n,step,k=1.):
    """a band pulled tight over radii r (one row per place along it): fills hollows"""
    r=r.copy();c=np.cos(step)
    for _ in range(n):q=2*r[:-2]*r[2:]*c/(r[:-2]+r[2:]);r[1:-1]=np.maximum(r[1:-1],r[1:-1]*(1-k)+q*k)
    return r
def blur(a,n,axis=0,wrap=False):
    for _ in range(n):
        if wrap:a=(np.roll(a,1,axis)+2*a+np.roll(a,-1,axis))/4
        else:b=np.moveaxis(a,axis,0).copy();b[1:-1]=(b[:-2]+2*b[1:-1]+b[2:])/4;a=np.moveaxis(b,0,axis)
    return a
def ribbon(S,N,th,edge=.35,under=.0006):
    """a closed band over places S (along x across x 3) with outward directions N; th thickness along (m); edge: thickness at its sides as a share"""
    k,m=S.shape[:2];j=np.linspace(-1,1,m);pr=edge+(1-edge)*(1-np.abs(j)**4);th=np.broadcast_to(th,(k,));top=S+N*(th[:,None]*pr)[...,None];low=S+N*under;X=np.concatenate([top,low[:,-1:],low[:,:1],top[:,:1]],1);return X
def frame_normals(S):
    """outward directions of a sheet S (along x across), columns to the right as seen from outside, rows up"""
    a=np.gradient(S,axis=1);b=np.gradient(S,axis=0);return nz(np.cross(a,b))
def loft(z,a,yin,dep,n,cols,mid=None):
    """closed cross-sections one over the other; the seam lies at the back panel; columns run counter-clockwise from above"""
    f=np.pi/2+np.linspace(0,2*np.pi,cols+1);c,s=np.cos(f),np.sin(f);X=np.zeros((len(z),cols+1,3))
    for i in range(len(z)):
        e=2/n[i];u=np.sign(c)*np.abs(c)**e;v=np.sign(s)*np.abs(s)**e;X[i,:,0]=a[i]*u;X[i,:,1]=yin[i]-dep[i]/2+v*dep[i]/2;X[i,:,2]=z[i]
    return X
WEB=hexc('1d1e20')
def webbing(col=WEB,seed=0,buckle=None,width=20):
    def f(x,y,Q,s,t):
        c=cloth(col,x,y,seed,.06)*(1-.12*(np.abs((y/2.6)%1-.5)<.2))[...,None];h=.0004*np.sin(y*2*np.pi/2.6)*.4+0*x
        if buckle is not None:
            for b in buckle:m=bandm(y-b,17,1.5);c=mix(c,np.array([.045,.045,.05])*(1+.6*line(np.abs(y-b)-9,2))[...,None],m);h=h+m*.002-.0014*m*(bandm(np.abs(y-b)-8,2.2,1.5))
        return c,h
    return f
def pack(b,kind,col,col2,accent,size=1.,seed=0,bottle=True,low=0.):
    """kind 1: round day pack with a zip over the top and a front pocket; kind 2: taller pack with a lid, two straps down the front, stretch pocket. Gives pieces; weights 'Pack' where it hangs on the back, of the body where straps lie on it"""
    out=[];zs=b.J('Neck')[2];H=(.455 if kind==1 else .475)*size;top=zs-.035-low;z0=top-H;wide=(.138 if kind==1 else .142)*size;deep=(.165 if kind==1 else .165)*size
    zz=np.linspace(z0-.02,top+.02,60);yb=blur(b.back(zz,.09),14);yb=np.minimum(yb,blur(yb,60)+.004)-.011;Y=lambda z:np.interp(z,zz,yb);ym=yb.mean();cols=30
    # the bag
    if kind==1:
        t=np.concatenate([[0,.004,.03,.075,.14],np.linspace(.22,.66,7),[.74,.81,.875,.93,.97,.992,1.]])
        cap=np.where(t<.14,np.sqrt(np.clip(1-(np.clip(.14-t,0,1)/.142)**2.6,0,1)),1)*np.where(t>.6,np.clip(1-(np.clip(t-.6,0,1)/.401)**2.5,0,1)**.5,1)
        a=wide*cap*(1-.10*sm(.3,1,t));d=deep*np.where(t<.14,.55+.45*cap,1)*(1-.16*sm(.25,.9,t))*np.where(t>.6,.28+.72*np.clip(1-(np.clip(t-.6,0,1)/.402)**2.7,0,1)**.5,1)*(cap>.02)+.002;n=np.full(len(t),3.4)
    else:
        t=np.concatenate([[0,.004,.03,.075,.14],np.linspace(.22,.86,9),[.93,.985,1.]])
        cap=np.where(t<.14,np.sqrt(np.clip(1-(np.clip(.14-t,0,1)/.142)**2.6,0,1)),1)*np.where(t>.93,np.clip(1-((t-.93)/.071)**2,0,1)**.5,1)
        a=wide*cap*(1-.05*sm(.4,1,t));d=deep*np.where(t<.14,.6+.4*cap,1)*(1-.07*sm(.5,1,t))*(cap>.02)+.002;n=np.full(len(t),3.8)
    z=z0+t*H;yin=Y(z)-(1-np.clip(d/deep,0,1))*np.where(t<.2,.02,.004);X=loft(z,a,yin,d,n,cols)
    # the outer side does not follow the back so closely, and the cloth bulges
    f=np.clip((yin[:,None]-X[...,1])/deep,0,1);X[...,1]+=f*(Y(z)-ym)[:,None]*-.55;bulge=.0045*fbm(X[...,0]*13+X[...,1]*9,X[...,2]*11,seed+31)*f;ctr=np.stack([0*z,yin-d*.5,z],1)[:,None];X+=nz(X-ctr)*(bulge*np.clip(cap*2-1,0,1)[:,None])[...,None];X[:,-1]=X[:,0]
    front=lambda x,zq:np.array([np.interp(q,z,[np.interp(xx,X[i,cols//4:3*cols//4+1,0][::1 if X[i,cols//4,0]<X[i,3*cols//4,0] else -1],X[i,cols//4:3*cols//4+1,1][::1 if X[i,cols//4,0]<X[i,3*cols//4,0] else -1]) for i in range(len(z))]) for xx,q in zip(np.ravel(x),np.ravel(zq))]).reshape(np.shape(x))
    dark=np.asarray(col2);C=np.asarray(col)
    def paint(x,y,Q,s,tt):
        X_,Z=Q[...,0]*1000,(Q[...,2]-z0)*1000;Hm=H*1000;inn=np.minimum(s,1-s)*2;h=crease(x,y,seed,48,.62);c=cloth(C,x,y,seed);A=np.abs(X_);side=np.interp(Z,(z-z0)*1000,a*1000)
        # back panel: dark net over foam, not much of it is ever seen
        pan=inn<.27;edge=(inn-.27)*Hm*1.0
        low=Z<(62 if kind==1 else 70);k=mix(c,cloth(dark,x,y,seed+2),np.where(low,1.,0.));sh=np.zeros_like(x)
        for dd,al in((Z-(62 if kind==1 else 70),x),):q,g,st=seam(dd,al);h=h+q;sh+=g;k=k*(1-.25*st)[...,None]
        if kind==1:
            # side panels and the zip that runs over the top
            u=inn;p=np.where(Z<.55*Hm,A-(side-0),0);wz=(u-.60)*620*np.where(Z>62,1,99);zipz=np.where(Z>.38*Hm,wz,99.);m=bandm(zipz,7.5,1.2);tooth=bandm(zipz,2.,.8)
            k=mix(k,cloth(dark,x,y,seed+3),(u<.60)&(u>.27)&~low);k=mix(k,np.asarray(accent)*np.ones_like(k),bandm(np.abs(zipz)-10,1.6,1.)*(Z>.38*Hm)*.0);k=mix(k,np.array([.035,.035,.038])*np.ones_like(k),m);k=mix(k,np.array([.2,.2,.21])*np.ones_like(k),tooth*(np.abs((y+x)/3%1-.5)<.27)*.8);h=h-.0012*m+.0011*tooth+.0014*np.exp(-((np.abs(zipz)-11)/3.5)**2)
            q,g,st=seam(np.where(Z<.38*Hm,wz,99.),y);h=h+q;sh+=g
            for zz_ in(.50,):  # compression strap at the side
                m=bandm(Z-zz_*Hm,8,1.2)*(u<.68)*(u>.27);k=mix(k,cloth(WEB,x,y,3),m);h=h+.0016*m
        else:
            u=inn
            for x0 in(.52,):q,g,st=seam((u-x0)*620,y);h=h+q;sh+=g;k=k*(1-.2*st)[...,None]
            k=mix(k,cloth(dark,x,y,seed+3),(u<.52)&(u>.27)&~low)
            for zz_ in(.44,.74):m=bandm(Z-zz_*Hm,8,1.2)*(u<.74)*(u>.27);k=mix(k,cloth(WEB,x,y,3),m);h=h+.0016*m;m=bandm(Z-zz_*Hm,10,1.2)*bandm((u-.56)*620,14,1.5);k=mix(k,np.array([.05,.05,.055])*np.ones_like(k),m);h=h+.002*m
        k=mix(k,cloth(np.array([.055,.056,.06]),x,y,8)*(.8+.35*(((x/5).astype(int)+(y/5).astype(int))%2))[...,None],pan);h=np.where(pan,.0006*(((x/5).astype(int)+(y/5).astype(int))%2),h)
        q,g,st=seam(edge,y,2.);h=h+q+.002*np.exp(-((edge-3)/2.5)**2);sh+=g
        return k*(1-np.clip(sh,0,.6))[...,None],h
    out.append(Piece('bag',X,paint,'Pack',.95,thin=[(0,4,.25),(cols-4,cols,.25)]))
    # side pockets of stretch net, one with a bottle in it
    ph=.17*size
    for sd in(1,-1):
        has=bottle and sd==(1 if seed%2 else -1);i=np.linspace(0,1,9);zp=np.concatenate([np.linspace(.012,1,7)*ph,[ph]]);S=np.zeros((8,9,3))
        for r,q in enumerate(zp):
            zc=z0+.012+q;zb_=max(zc,z0+.04) if has else zc;ai=np.interp(zb_,z,a);di=np.interp(zb_,z,d);yi=np.interp(zc,z,yin);g=np.sin(np.pi*i)**.7;g2=np.sin(np.pi*i)**.45;off=(.0415*g2*(.93+.07*q/ph)*(.35 if r==0 else .86 if r==1 else 1) if has else .013*g*(.55+.45*q/ph))-(0 if r<7 else .004*g)
            e=2/3.4;ph_=np.radians(np.linspace(52,-58,9));xx=ai*np.cos(ph_)**e*1.0;yy=yi-di/2+np.sign(np.sin(ph_))*np.abs(np.sin(ph_))**e*di/2;yy=yy+np.clip((yi-yy)/deep,0,1)*(Y(zc)-ym)*-.55
            S[r]=np.stack([sd*(xx+off-.0015*(g<.05)),yy,np.full(9,zc-(0 if r<7 else .001))],1)
            S[r,:,2]-=.02*(1-g)*0+.012*np.linspace(1,0,9)*(q/ph)
        if sd>0:S=S[:,::-1]
        S=S if sd<0 else S
        def pnet(x,y,Q,s,t,sd=sd):
            m=((x/3.2+y/3.2)%1<.5)^((x/3.2-y/3.2)%1<.5);c=cloth([.06,.062,.068],x,y,4)*(.85+.3*m)[...,None];e=bandm((1-t)*ph*1000-7,8,1.5);c=mix(c,cloth([.11,.11,.12],x,y,5),e);return c,.0005*m+.0014*e+.8*crease(x,y*1.5,seed+12+sd,40)
        n_=np.cross(S[2,5]-S[2,4],S[3,4]-S[2,4]);S=S if n_[0]*sd>0 else S[:,::-1];out.append(Piece('net',S,pnet,'Pack',.9))
        if has:
            zc=z0+.056;yi=np.interp(zc+.05,z,yin)-np.interp(zc+.05,z,d)*.5+(-.55*(Y(zc+.05)-ym))*.5;xc=sd*(np.interp(zc+.05,z,a)-.001);pr=[(0,.0),(.030,.002),(.0325,.01),(.0325,.165),(.030,.178),(.021,.19),(.021,.193),(.0235,.194),(.0235,.219),(.021,.223),(0,.224)];g=np.linspace(0,2*np.pi,13);B=np.array([[[xc+q*np.cos(k),yi+q*np.sin(k),zc+h_] for k in g] for q,h_ in pr])
            def pb(x,y,Q,s,t,zc=zc):
                q=Q[...,2]-zc;c=np.where((q>.1935)[...,None],np.array([.05,.05,.055]),np.asarray(accent))*np.ones(x.shape+(3,));return c*(1-.3*bandm((q-.1935)*1000,1.5))[...,None],.0006*((s*24%1)<.5)*(q>.197)
            out.append(Piece('bottle',B,pb,'Pack',.6))
    # what is on the front
    fz=lambda x,zq:front(x,zq)
    if kind==1:
        u=np.linspace(-1,1,11);v=np.linspace(0,1,10);w_=wide*.80;zl,zh=z0+.035*size,z0+.235*size;gx=-u[None]*w_*(1-.08*v[:,None]**3);gz=zl+(zh-zl)*v[:,None]+0*gx;gz=gz-(.012*np.abs(u[None])**3)*v[:,None]**4
        pr=((1-np.abs(u[None])**5)*np.clip(1-np.abs(2*v[:,None]-1)**6,0,1))**.6;S=np.stack([gx,fz(gx,gz)+.003-pr*(.030+.004*noise(gx*25,gz*25,seed+3)),gz],-1)
        def pp(x,y,Q,s,t):
            c=cloth(C*.97,x,y,seed+20);h=.6*crease(x,y,seed+21,38);d=(1-t)*200-34;m=bandm(d,7,1.2)*(np.abs(s-.5)<.43);to=bandm(d,1.9,.8)*(np.abs(s-.5)<.43);c=mix(c,np.array([.035,.035,.038])*np.ones_like(c),m);c=mix(c,np.array([.2,.2,.21])*np.ones_like(c),to*(np.abs(x/3%1-.5)<.27)*.8);h=h-.0012*m+.001*to+.0016*np.exp(-((d+10)/4)**2)
            e=np.minimum(np.minimum(s,1-s)*w_*2000,np.minimum(t,1-t)*200);h=h+.002*np.exp(-((e-5)/2.5)**2);c=c*(1-.35*np.exp(-(e/2.2)**2))[...,None]
            pl=bandm((s-.115)*w_*2000,2.6,1.)*bandm(d+15,11,1.);c=mix(c,np.asarray(accent)*np.ones_like(c),pl);h=h+.0016*pl;return c,h
        out.append(Piece('pocket',S,pp,'Pack',1.05))
    else:
        u=np.linspace(-1,1,11);v=np.linspace(0,1,9);w_=wide*.72;zl,zh=z0+.05*size,z0+.285*size;gx=-u[None]*w_+0*v[:,None];gz=zl+(zh-zl)*v[:,None]+0*gx;gz=gz-.02*v[:,None]**3*(1-u[None]**2)
        pr=(1-np.abs(u[None])**4)**.7*np.clip(v[:,None]*4,0,1)**.6*(1-.35*v[:,None]);S=np.stack([gx,fz(gx,gz)+.002-pr*(.022+.004*noise(gx*22,gz*22,seed+3))-.004*v[:,None],gz],-1);S[-1,:,1]+=.004
        def pp(x,y,Q,s,t):
            m=((x/3.4+y/3.4)%1<.5)^((x/3.4-y/3.4)%1<.5);c=cloth([.065,.067,.072],x,y,seed+20)*(.85+.3*m)[...,None];h=.0005*m+1.3*crease(x,y,seed+21,42);e=bandm((1-t)*235-7,8,1.5);c=mix(c,cloth(C*.8,x,y,5),e);h=h+.0014*e;d=np.minimum(s,1-s)*w_*2000;return c*(1-.35*np.exp(-(d/3)**2))[...,None],h+.0012*np.exp(-((d-5)/2.5)**2)
        out.append(Piece('stretch',S,pp,'Pack',.95))
        # the lid: a flat cushion over the top, longer at the front
        tl=np.array([0,.03,.12,.3,.55,.78,.92,.985,1.]);cap=np.array([.93,.985,1.,1.,.96,.80,.52,.2,.0]);lz=np.array([.0,-.004,.006,.026,.048,.064,.072,.0755,.076]);aa=(wide+.010)*cap;dd=(deep*.95+.022)*cap;yi=Y(top)+.004-(1-cap)*.05
        L=loft(top-.012+lz,aa,yi,dd,np.full(9,3.6),26);out_=np.clip((Y(top)-L[...,1])/deep,0,1);L[...,2]-=.052*out_**1.6*np.array([1,1,1,.95,.8,.6,.45,.4,.4])[:,None];L[...,2]+=.004*fbm(L[...,0]*14,L[...,1]*14,seed+5)*np.clip(tl*3,0,1)[:,None];L[...,1]-=.55*(Y(top)-ym)*out_
        def pl(x,y,Q,s,t):
            c=cloth(C,x,y,seed+40);h=.75*crease(Q[...,0]*1000,Q[...,1]*1000,seed+41,42);A=Q[...,0]*1000;fr=Q[...,1]<Y(top)-.03
            hh=(Q[...,2]-(top-.012)+.052*np.clip((Y(top)-Q[...,1])/deep,0,1)**1.6)*1000;d=hh-14;m=bandm(d,3.2,1.)*fr*(np.abs(A)<100);c=mix(c,np.array([.035,.035,.038])*np.ones_like(c),m);h=h-.001*m+.0014*np.exp(-((d-7)/3)**2)*fr;e=np.clip(t*150,0,99);c=mix(c,cloth(dark,x,y,6),bandm(e-3,5,1.));h=h+.0012*bandm(e-3,5,1.);return c,h
        out.append(Piece('lid',L,pl,'Pack',.9,thin=[(0,5,.4),(21,26,.4)]))
        LT=out[-1].tris();LP=L.reshape(-1,3);La,Lb,Lc=LP[LT[:,0]],LP[LT[:,1]],LP[LT[:,2]];o_=np.array([0,Y(top)-deep*.45,top-.02])
        for sd in(1,-1):   # two straps over the lid and down the front, with their buckles
            xs_=sd*wide*.45;an=np.radians(np.linspace(62,199,13));Da=np.stack([0*an,np.cos(an),np.sin(an)],1);r,_=rays(np.tile(o_+[xs_,0,0],(13,1)),Da,La,Lb,Lc);ok=r>0;A_=(o_+[xs_,0,0]+Da*(r+.001)[:,None])[ok];zq=np.linspace(A_[-1,2]-.022,z0+.30*size,6);xq=np.full(6,xs_);yq=fz(xq,zq)-np.array([.010,.004,.003,.003,.003,.003])
            Cn=np.concatenate([A_,np.stack([xq,yq,zq],1)])[::-1];tan=nz(np.gradient(Cn,axis=0));no=np.cross(np.array([1.,0,0]),tan);no=no*np.sign((no*(Cn-o_)*[0,1,1]).sum(1,keepdims=True));S=np.stack([Cn+[.0095,0,0],Cn,Cn-[.0095,0,0]],1);out.append(Piece('web',ribbon(S,np.repeat(no[:,None],3,1),.0022),webbing(buckle=[95]),'Pack',.7,thin=[(2,5,.2)]))
    # loop to carry it by
    g=np.linspace(0,1,8);hy=Y(top)-.012-(.012 if kind==1 else -.012);Cn=np.stack([(g-.5)*.085,np.full(8,hy),top-(.022 if kind==1 else .002)+.034*np.sin(np.pi*g)**.8],1);S=np.stack([Cn+[0,-.007,0],Cn+[0,.007,0]],1);S=S[::-1] if frame_normals(S)[4,0,2]<0 else S;out.append(Piece('web',ribbon(S,nz(S-np.array([0,hy,top-.04])),.004),webbing(),'Pack',.6))
    straps(b,out,kind,top,z0,H,Y,wide,deep,a,z,yin,d,C,dark,seed,size)
    return out,dict(top=top,bottom=z0,Y=Y,wide=wide)
def straps(b,out,kind,top,z0,H,Y,wide,deep,a,z,yin,d,C,dark,seed,size):
    J=b.J;zs=J('Neck')[2];sh=J('L UpperArm')if J('L UpperArm')[0]>0 else J('R UpperArm');zc=zs-.2;yc=J('Neck')[1]+.055;K=30;fem=sh[0]<.19;end=-36 if fem else -52;th=np.radians(np.linspace(146,end,K));step=abs(th[1]-th[0]);half=.027;m=7;sx=sh[0];ends={}
    xs=np.interp(np.degrees(th)[::-1],[*((-36,-27,-12) if fem else (-62,-45,-20)),10,45,75,95,120,146],np.array([*((.90,.82,.745) if fem else (1.06,.93,.765)),.68,.625,.58,.545,.46,.36])*sx)[::-1];xs=blur(xs,3);wd=half*(1-.44*sm(np.radians(end+34),np.radians(end+4),th)-.1*sm(np.radians(100),np.radians(146),th))
    for sd in(1,-1):
        j=np.linspace(-1,1,m);sl=blur(np.arctan2(np.gradient(xs),.18*np.abs(np.gradient(th))),4)*sm(np.radians(115),np.radians(80),th);O=np.array([[sd*(xs[k]+wd[k]*q*np.cos(sl[k])),yc,zc] for k in range(K) for q in j]);ta=np.array([[th[k]+wd[k]*q*np.sin(sl[k])/.18 for q in j] for k in range(K)]).ravel();D=np.stack([0*ta,np.cos(ta),np.sin(ta)],1);r,_=rays(O,D,*b.tri(b.torso));r=r.reshape(K,m)
        for q in range(m):
            bad=r[:,q]<=0;r[bad,q]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),r[~bad,q])
        q_=np.pad(r,1,'edge');q_=np.max([q_[1+i:1+i+K,1+j_:1+j_+m] for i in(-1,0,1) for j_ in(-1,0,1)],0);r=np.maximum(r,q_-.0035);r=taut(r,60,step);r=np.maximum(r,blur(blur(r,2),1,1));S=O.reshape(K,m,3)+D.reshape(K,m,3)*(r+.0025)[...,None]
        S=S+(blur(S,3)-S)*np.where(np.arange(K)[:,None,None]<K//4,0,1);S=S+nz(S-O.reshape(K,m,3))*.0015
        # its lower end is square to its way and rounded, no loose corner
        mid=S[:,m//2:m//2+1];tg=nz(blur(np.gradient(mid,axis=0),2));of=S-mid;le=np.linalg.norm(of,axis=2,keepdims=True);sq=of-tg*(of*tg).sum(2,keepdims=True);ba=sm(K*.62,K*.8,np.arange(K))[:,None,None];of=of*(1-ba)+nz(sq)*np.minimum(le,wd[:,None,None]*np.abs(j)[None,:,None]*1.02)*ba;of[-1]*=.62;of[-2]*=.88;S=mid+of
        # its upper end goes to the pack
        e=sm(np.radians(112),np.radians(146),th);goal=np.array([sd*.065,Y(top-.05)-.004,top-.05]);G=goal+np.stack([sd*j*wd[0],0*j,0*j],1);S=S*(1-e)[:,None,None]+(G[None]+(S-S[:1])*.0)*e[:,None,None]
        S=S[::-1] # rows go up at the front
        if sd>0:S=S[:,::-1]
        N=frame_normals(S);N=np.where((N[K//3,3,1]<0),-N,N);N=nz(blur(blur(N,2),2,1));X=ribbon(S,N,.0075*(1-.35*sm(.12,0,np.linspace(0,1,K))),.45)
        def ps(x,y,Q,s,t):
            u=np.clip(s/(6/9),0,1);e_=np.minimum(u,1-u)*54;c=cloth(dark*1.0,x,y,seed+50);h=.5*crease(x,y,seed+51,30);net=(np.abs(u-.5)<.5);bi=bandm(e_-1.5,5,1.2);c=mix(c,cloth([.05,.05,.055],x,y,51),bi);h=h+.001*bi;c=mix(c,np.ones_like(c)*C,bandm(e_-8.5,.9,1.)*.75);w=bandm((u-.5)*54,8,1.2)*(t>.12);c=mix(c,cloth(WEB*1.2,x,y,3),w);h=h+.0014*w;c=c*(1-.3*w*(np.abs(((y/32)%1)-.5)<.04))[...,None];return c*(1-.5*(s>.69))[...,None],h
        w=b.weights(X.reshape(-1,3),b.torso,('UpperArm','Forearm')).reshape(X.shape[:2]+(-1,));t=np.linspace(0,1,K);out.append(Piece('strap',X,ps,(w,sm(.80,.97,t)),1.,thin=[(6,9,.12)]));ends[sd]=(S[1,m//2],S[int(K*.46),m//2],S,N)
        # webbing from its lower end under the arm to the foot of the pack
        E=S[0,m//2];pz=z0+.055*size;f0=np.arctan2(E[1]-yc,abs(E[0]));f1=np.radians(-112);M=20;f=np.linspace(f0,f1,M);zz=np.interp(np.linspace(0,1,M),[0,1],[E[2]+.006,pz+.02]);O=np.array([[0,yc-.02,q] for q in zz]);D=np.stack([sd*np.cos(f),np.sin(f),0*f],1);r=[]
        for off in(-.009,.009):q,_=rays(O+[0,0,off],D,*b.tri(b.flank));q[q<=0]=np.median(q[q>0]);r.append(taut(q,80,abs(f[1]-f[0])))
        r=np.maximum(*r)+.003;Cn=O+D*r[:,None];pe=np.array([sd*(np.interp(pz,z,a)*.93),np.interp(pz,z,yin)-.012,pz]);e=sm(.62,1,np.linspace(0,1,M));Cn=Cn*(1-e)[:,None]+pe*e[:,None]
        # never through the body on that last stretch
        rr=np.linalg.norm(Cn[:,:2]-[0,yc-.02],axis=1);ff=np.arctan2(Cn[:,1]-yc+.02,Cn[:,0]);q,_=rays(np.stack([0*rr,0*rr+yc-.02,Cn[:,2]],1),np.stack([np.cos(ff),np.sin(ff),0*ff],1),*b.tri(b.flank));g=np.maximum(rr,q+.003)/rr;Cn[:,0]*=g;Cn[:,1]=yc-.02+(Cn[:,1]-yc+.02)*g
        ns=3;Cn=np.concatenate([(S[:ns+1,m//2]+N[:ns+1,m//2]*.0068)[::-1],Cn[2:]]);Cn[ns+1:ns+4]=(Cn[ns:ns+3]+2*Cn[ns+1:ns+4]+Cn[ns+2:ns+5])/4;M=len(Cn);tan=nz(np.gradient(Cn,axis=0));no=nz(np.stack([Cn[:,0],Cn[:,1]-yc+.02,0*Cn[:,0]],1));no[:ns+1]=N[:ns+1,m//2][::-1];no=blur(no,2);no=nz(no-tan*(no*tan).sum(1,keepdims=True));si=np.cross(no,tan);ww=np.full(M,.0095);ww[1:4]=.0135;tk=np.full(M,.0022);tk[1:4]=[.0065,.007,.006];S2=np.stack([Cn-si*ww[:,None],Cn,Cn+si*ww[:,None]],1);X=ribbon(S2,np.repeat(no[:,None],3,1),tk)
        w=b.weights(X.reshape(-1,3),b.torso,('UpperArm','Forearm','Clavicle')).reshape(X.shape[:2]+(-1,));wE=out[-1].W[0][0,m//2];tt=np.linspace(0,1,M);k=sm(.38,.08,tt)[:,None,None];w=w*(1-k)+wE*k;out.append(Piece('web',X,webbing(buckle=[30]),(w,sm(.55,1,tt)),.7))
        # short strap from the top of the shoulder to the pack
        s1=S[int(K*.60),m//2]+N[int(K*.60),m//2]*.0035;e1=np.array([sd*.075,Y(top-.02)-.03,top-(.03 if kind==1 else .012)]);g=np.linspace(0,1,5)[:,None];Cn=s1*(1-g)+e1*g;Cn[:,2]+=.004*np.sin(np.pi*g[:,0]);tan=nz(e1-s1);si=nz(np.cross(tan,[0,0,1]));up=np.cross(si,tan);S3=np.stack([Cn-si*.0075,Cn+si*.0075],1);X=ribbon(S3,np.broadcast_to(up,S3.shape),.002,under=-.0005)
        w=np.broadcast_to(b.weights(s1[None],b.torso,('UpperArm','Forearm'))[0],X.shape[:2]+(len(b.names),));out.append(Piece('web',X,webbing(),(w,np.linspace(0,1,5)),.6))
    # breast strap
    k0=int(K*.27);A,B_=ends[-1][2][k0,m//2]+ends[-1][3][k0,m//2]*.0025,ends[1][2][k0,m//2]+ends[1][3][k0,m//2]*.0025;M=15;x=np.linspace(A[0],B_[0],M);zq=np.full(M,A[2]);r=[]
    for off in(-.008,.008):f=np.arctan2(.12,x);q,_=rays(np.stack([x*0,0*x+yc-.05,zq+off],1),nz(np.stack([x,0*x+(A[1]-yc+.05),0*x],1)),*b.tri(b.torso));r.append(q)
    r=np.maximum(*r);dr=nz(np.stack([x,0*x+(A[1]-yc+.05),0*x],1));Pn=np.stack([0*x,0*x+yc-.05,zq],1)+dr*(r+.004)[:,None];r2=np.linalg.norm(Pn[:,:2]-[0,yc-.05],axis=1);r2[0]=np.linalg.norm(A[:2]-[0,yc-.05]);r2[-1]=np.linalg.norm(B_[:2]-[0,yc-.05]);ang=np.arctan2(dr[:,1],dr[:,0])
    for _ in range(200):
        d1=np.abs(np.diff(ang));q=r2[:-2]*r2[2:]*np.sin(d1[:-1]+d1[1:])/(r2[:-2]*np.sin(d1[:-1])+r2[2:]*np.sin(d1[1:]));r2[1:-1]=np.maximum(r2[1:-1],q)
    Cn=np.stack([r2*np.cos(ang),yc-.05+r2*np.sin(ang),zq],1)[::-1];S=np.stack([Cn-[0,0,.0085],Cn,Cn+[0,0,.0085]],1);no=nz(np.stack([Cn[:,0]*.6,0*x+.12,0*x],1));X=ribbon(S,np.repeat(no[:,None],3,1),.0022+.004*np.exp(-(np.linspace(-1,1,M)/.13)**2));w=b.weights(X.reshape(-1,3),b.torso,('UpperArm','Forearm')).reshape(X.shape[:2]+(-1,));L=np.linalg.norm(np.diff(Cn,axis=0),axis=1).sum()*1000
    # columns must run to the right as seen from outside: the band runs along the rows here
    X=X if np.cross(X[7,1]-X[7,0],X[8,0]-X[7,0])[1]>0 else X[:,::-1];out.append(Piece('web',X,webbing(buckle=[L/2]),(w,np.zeros(M)),.8))
    if kind==2:   # belt round the hips
        zb=z0+.075*size;M=34;f=np.radians(np.linspace(-62,242,M));zq=zb-.035*np.sin(np.clip((f+np.radians(62))/np.radians(304),0,1)*np.pi)**1.5;r=[]
        for off in(-.02,-.008,.008,.02):q,_=rays(np.stack([0*f,0*f+yc-.03,zq+off],1),np.stack([np.cos(f),np.sin(f),0*f],1),*b.tri(b.torso));q[q<=0]=np.median(q[q>0]);r.append(q)
        r=taut(np.max(r,0),60,f[1]-f[0])+.003;r=np.maximum(r,blur(r,3));Cn=np.stack([r*np.cos(f),yc-.03+r*np.sin(f),zq],1);u=np.abs(np.linspace(-1,1,M));e=sm(.86,1.,u)
        for i in range(M):
            if e[i]>0:g=np.array([np.sign(Cn[i,0])*wide*.8,Y(zb)-.012,zb]);Cn[i]=Cn[i]*(1-e[i])+g*e[i]
        ww=np.where(u>.42,.026,.0105)*1.;ww=.0105+(.0155)*sm(.38,.46,u);S=np.stack([Cn-np.array([0,0,1])*ww[:,None],Cn,Cn+np.array([0,0,1])*ww[:,None]],1);no=nz(np.stack([Cn[:,0],Cn[:,1]-yc+.03,0*r],1));X=ribbon(S,np.repeat(no[:,None],3,1),.0025+.007*sm(.4,.48,u)+.004*np.exp(-(u/.05)**2));w=b.weights(X.reshape(-1,3),b.torso,('UpperArm','Forearm','Clavicle')).reshape(X.shape[:2]+(-1,));L=np.linalg.norm(np.diff(Cn,axis=0),axis=1).sum()*1000
        def pbelt(x,y,Q,s,t):
            c,h=webbing(buckle=[L/2])(x,y,Q,s,t);p=np.abs(t-.5)*2>.44;q=cloth(dark,x,y,seed+70);e_=np.minimum(np.clip(s/.42,0,1),1-np.clip(s/.42,0,1))*52;q=mix(q,cloth([.05,.05,.055],x,y,3),bandm(e_-1,4.5,1.2));return np.where(p[...,None],q,c),np.where(p,.6*crease(x,y,seed+71,30)+.001*bandm(e_-1,4.5,1.2),h)
        X=X if np.cross(X[M//2,1]-X[M//2,0],X[M//2+1,0]-X[M//2,0])[1]>0 else X[:,::-1];out.append(Piece('belt',X,pbelt,(w,sm(.8,1.,u)),.8))
def around(b,T,z,c,n,far=True):
    """radius of nets T round the upright axis c at heights z(angle): n directions"""
    f=np.linspace(0,2*np.pi,n+1);zq=np.broadcast_to(z(f),f.shape);r,_=rays(np.stack([0*f+c[0],0*f+c[1],zq],1),np.stack([np.cos(f),np.sin(f),0*f],1),*b.tri(T),far=far);bad=r<=0;r[bad]=np.interp(f[bad],f[~bad],r[~bad]);return f,r
def hat(b,kind,col,col2,seed=0,front=.052,rear=.0,grow=.006):
    """kind 'sun': soft hat with a brim all round; 'cap'. Gives pieces and a function that says how far a point of the head lies under it (m, above 0: hidden)"""
    eye=b.J('REye') if 'REye' in b.rig.i else b.J('Head');A=b.P[np.unique(b.head)];ztop=A[:,2].max();c=np.array([0,(A[A[:,2]>eye[2]+.03][:,1].max()+A[A[:,2]>eye[2]+.03][:,1].min())/2]);band=lambda f:eye[2]+(front+rear)/2+(front-rear)/2*np.sin(f);n=32
    f,r=around(b,b.head,band,c,n);
    for dz in(.012,.026):r=np.maximum(r,around(b,b.head,lambda f:band(f)+dz,c,n)[1]*1.0)
    r[-1]=r[0]=max(r[0],r[-1]);r=np.append(blur(np.maximum(r,blur(r,3,wrap=False))[:-1],2,wrap=True),0);r[-1]=r[0];r+=grow if kind=='sun' else grow-.010;zb=band(f);col=np.asarray(col);col2=np.asarray(col2);out=[];pt=lambda q,zz:np.stack([c[0]+q*np.cos(f),c[1]+q*np.sin(f),zz+0*f],1)
    H=ztop-zb+(.003 if kind=='sun' else -.012)
    if kind=='sun':
        pr=[(1.0,0.),(1.003,.14),(.997,.32),(.975,.53),(.94,.71),(.875,.85),(.765,.945),(.56,.99),(.28,.985),(0,.97)];X=np.stack([pt(r*q,zb+H*h) for q,h in pr]);w=np.array([h for _,h in pr])[:,None];X+=(nz(X-np.array([c[0],c[1],eye[2]+.05]))*(.006*fbm(np.cos(f)*2.2+3,np.sin(f)*2.2+w*2.5,seed)*np.clip(w*3,0,1))[...,None]);X[:,-1]=X[:,0];X[-1]=X[-1].mean(0)
        def pc(x,y,Q,s,t):
            k=cloth(col,x,y,seed,.05);h=.7*crease(x,y,seed+1,40);z_=y;m=bandm(z_-13,11.5,1.2);k=mix(k,cloth(col2,x,y,seed+2),m);h=h+.0012*m;sh=0*x
            for d in((z_-90),):q,g,st=seam(d,x);h=h+q;sh=sh+g
            for a_ in(.25,.75):q,g,st=seam((s-a_)*580,y);q=np.where(z_>26,q,0);h=h+q;sh=sh+np.where(z_>26,g,0)
            for a_ in(.02,.48):m=np.exp(-(((s-a_)*580)**2+(z_-48)**2)/9);k=k*(1-.7*m)[...,None]
            return k*(1-.5*np.clip(sh,0,1))[...,None],h
        out.append(Piece('crown',X,pc,'Head',1.))
        q=np.linspace(0,1,7);wb=.060+.004*np.cos(f);wave=.007*np.sin(2*f+1.+seed)+.004*np.sin(5*f+seed*2);U=np.stack([pt(r-.001+wb*k,zb+.002-.020*k**1.3+wave*k**1.5-.012*k*np.sin(f)*0) for k in q]);U[:,-1]=U[:,0]
        def pbr(x,y,Q,s,t,lo=False):
            d=t*66 if lo else (1-t)*66;k=cloth(col*(.97 if lo else 1),x,y,seed+3,.05);h=.0003*np.sin(d*2*np.pi/8)+.35*crease(x,y,seed+4,40);k=k*(1-.13*np.exp(-((d%8-4)/.8)**2))[...,None];m=bandm(d-64,2.5,1.);return mix(k,cloth(col*.85,x,y,1),m),h+.001*m
        out.append(Piece('brim',U[::-1]+[0,0,.0011],lambda *a:pbr(*a[:4],1-a[4],lo=True) if 0 else pbr(*a),'Head',.9));V=U.copy();V[:,:,2]-=.0011;V[-1]=U[-1]+[0,0,.0011];out.append(Piece('brim',V,lambda *a:pbr(*a,lo=True),'Head',.6))
    else:
        pr=[(1.,0.),(1.003,.14),(1.,.3),(.965,.5),(.88,.69),(.73,.84),(.52,.94),(.27,.99),(0,1.)];X=np.stack([pt(r*q,zb+H*h) for q,h in pr]);X[-1]=X[-1].mean(0);fr=np.clip(np.sin(f),0,1)**2;X[1:5,:,2]+=.004*fr*np.array([.3,.8,1,.5])[:,None];X[:,-1]=X[:,0]
        def pc(x,y,Q,s,t):
            k=cloth(col,x,y,seed,.05);h=.25*crease(x,y,seed+1,50);sh=0*x;six=((s*6+.0)%1);d=(np.minimum(six,1-six))*97*np.clip(1.25-t*1.15,0.02,1);q,g,st=seam(d,y);h=h+q;sh=sh+g;k=k*(1-.2*st)[...,None];q,g,st=seam(y-14,x);h=h+q;sh=sh+g*.6
            for i in range(6):m=np.exp(-(((s-(i+.5)/6)*580*.7)**2+(y-105)**2)/7);k=k*(1-.75*m)[...,None];h=h+.0008*np.exp(-((np.sqrt(((s-(i+.5)/6)*580*.7)**2+(y-105)**2)-4)/1.5)**2)
            m=np.clip((t-.965)/.01,0,1);h=h+.002*m;return mix(k*(1-.5*np.clip(sh,0,1))[...,None],cloth(col2,x,y,3),m),h
        out.append(Piece('crown',X,pc,'Head',1.))
        g=np.linspace(-1,1,15);fa=np.pi/2+g*np.radians(50);rr=np.interp(fa,f,r);zz=np.interp(fa,f,zb);base=np.stack([c[0]+(rr-.002)*np.cos(fa),c[1]+(rr-.002)*np.sin(fa),zz+.004],1);L=.072*np.clip(1-np.abs(g)**2.6,0,1)**.62;q=np.linspace(0,1,6);sag=.021*(np.abs(base[:,0])/.07)**2
        U=np.stack([base+np.stack([base[:,0]*.10*k*(1-np.abs(g)**4),L*k,-.016*k*(L/.072)-sag*k**.5*(L/.072)**.5+0*g],1) for k in q]);V=U-[0,0,.003]
        def pv(x,y,Q,s,t,lo=False):
            d=(1-t if not lo else t);k=cloth(col2 if not lo else col2*.8,x,y,seed+8,.04);h=0*x
            for i in range(1,7):e=np.exp(-((d*72-i*10.5)/.9)**2)*(np.abs((x/4)%1-.5)<.36);k=k*(1-.18*e)[...,None];h=h-.0004*e
            return k,h+.0012*bandm(d*72-70,3)
        out.append(Piece('bill',U[::-1],pv,'Head',1.));Vv=V.copy();Vv[-1]=U[-1];out.append(Piece('bill',Vv,lambda *a:pv(*a,lo=True),'Head',.6))
    def under(Q):
        an=np.arctan2(Q[:,1]-c[1],Q[:,0]-c[0])%(2*np.pi);return Q[:,2]-np.interp(an,f,zb),np.interp(an,f,r),np.hypot(Q[:,0]-c[0],Q[:,1]-c[1]),c,H.mean()
    return out,under
def headband(b,col,seed=0,front=.052,rear=-.012,high=.052):
    eye=b.J('REye');A=b.P[np.unique(b.head)];Q=A[A[:,2]>eye[2]+.02];c=np.array([0,(Q[:,1].max()+Q[:,1].min())/2]);n=36;rows=[]
    lv=np.linspace(0,1,7)
    for k in lv:
        f,r=around(b,b.head,lambda f:eye[2]+(front+rear)/2+(front-rear)/2*np.sin(f)+high*k*(1-.12*np.cos(2*f)),c,n);r[-1]=r[0];r=np.append(blur(np.maximum(r,blur(r,2))[:-1],1,wrap=True),0);r[-1]=r[0];rows.append(r)
    R=np.array(rows)+np.array([.0008,.0034,.0045,.005,.0045,.0034,.0008])[:,None];R=np.maximum(R,blur(R,1));f=np.linspace(0,2*np.pi,n+1);Z=np.stack([eye[2]+(front+rear)/2+(front-rear)/2*np.sin(f)+high*k*(1-.12*np.cos(2*f)) for k in lv]);X=np.stack([c[0]+R*np.cos(f),c[1]+R*np.sin(f),Z],-1);col=np.asarray(col)
    def p(x,y,Q,s,t):
        k=cloth(col,x,y,seed,.06);h=.0011*(1-np.abs(noise(x/70,y/9+.8*noise(x/50,y/30,3),seed)))**2*1.4;g=np.round(x/17)*17,np.round((y+8.5*(np.round(x/17)%2))/17)*17-8.5*(np.round(x/17)%2);d=np.hypot(x-g[0],y-g[1]);m=bandm(d-3.6,.9,.9)+bandm(d,1.2,1.);k=mix(k,np.array([.88,.86,.8])*np.ones_like(k),np.clip(m,0,1)*.75);return k*(1-.35*(h<.0003))[...,None],h
    return [Piece('band',X,p,'Head',1.)]
def scarf(b,col,seed=0,low=-.045,high=.03):
    """a tube of thin cloth round the neck, in loose folds"""
    N=b.J('Neck');c=np.array([0,N[1]+.012]);n=30;f=np.linspace(0,2*np.pi,n+1);lv=np.linspace(0,1,11);z=lambda f,k:N[2]+low+(high-low)*k-.034*np.sin(f)*(1-.35*k)+.006*np.sin(3*f+k*5+seed);T=np.concatenate([b.neck,b.torso]);R=[]
    for k in lv:_,r=around(b,b.neck,lambda f:np.minimum(np.maximum(z(f,k),N[2]-.01-.03*np.sin(f)),N[2]+.05),c,n,far=True);r[-1]=r[0];R.append(np.minimum(r,.085))
    R=np.array(R);R=blur(R,3);R=np.append(blur(np.minimum(R[:,:-1],.078),3,1,True),R[:,:1],1);R[:,-1]=R[:,0];k=lv[:,None];fold=.0055*np.abs(np.sin(np.pi*(2.6*k+.35*np.sin(f+1)+.25*np.sin(2*f+seed))));X=np.stack([c[0]+(R+.005+fold+.012*(1-k)**1.5)*np.cos(f),c[1]+(R+.005+fold+.012*(1-k)**1.5)*np.sin(f),np.stack([z(f,q) for q in lv])],-1);X[0]=X[1]*.0+np.stack([c[0]+(R[0]+.004)*np.cos(f),c[1]+(R[0]+.004)*np.sin(f),z(f,.03)],-1);X[-1]=np.stack([c[0]+(R[-1]-.004)*np.cos(f),c[1]+(R[-1]-.004)*np.sin(f),z(f,.93)],-1);X[:,-1]=X[:,0];col=np.asarray(col)
    def p(x,y,Q,s,t):
        k=cloth(col,x,y,seed,.07);u=y+14*np.sin(s*2*np.pi+1)+7*noise(x/60,y/60,seed);h=.0016*np.abs(np.sin(u/9))+.4*crease(x,y,seed+3,28);w=np.sin(u/7+2*noise(x/40,y/40,2));k=mix(k,np.clip(np.asarray(col)*1.7+.12,0,1)*np.ones_like(k),bandm(w-.8,.12,.2)*.55);return k*(1-.3*np.exp(-(np.sin(u/9)/.25)**2))[...,None],h
    w=b.weights(X.reshape(-1,3),b.neck).reshape(X.shape[:2]+(-1,));w=blur(blur(w,3),4,1);return [Piece('scarf',X,p,(w,np.zeros(len(X))),1.)]
def pole(which,col,length):
    """a trekking pole along -z from the middle of its grip at 0; length: from there to the tip, the L of clips.py"""
    length+=.072
    pr=[(0,.072),(.011,.0715),(.0165,.066),(.0168,.055),(.0135,.046),(.0145,.02),(.0135,-.01),(.0145,-.035),(.0135,-.07),(.0125,-.16),(.0085,-.165),(.0082,-.46),(.0118,-.462),(.0118,-.495),(.0072,-.497),(.0070,-.80),(.0062,-.802),(.006,-length+.16),(.0065,-length+.128),(.026,-length+.122),(.027,-length+.117),(.006,-length+.112),(.0052,-length+.09),(.0022,-length+.075),(.0015,-length+.072)][::-1];f=np.linspace(0,2*np.pi,8);X=np.array([[[q*np.cos(k),q*np.sin(k),z] for k in f] for q,z in pr]);col=np.asarray(col)
    def p(x,y,Q,s,t):
        z=Q[...,2];c=np.ones(x.shape+(3,));k=np.array([.045,.045,.05])*c;k=np.where((z>-.16)[...,None],np.array([.10,.095,.09])*c,k);k=np.where(((z<-.165)&(z>-.46))[...,None],np.array([.30,.31,.33])*c,k);k=np.where(((z<-.24)&(z>-.40))[...,None],col*c,k);k=np.where(((z<-.497)&(z>-.80))[...,None],col*c,k);k=np.where(((z<-.60)&(z>-.72))[...,None],np.array([.75,.75,.74])*c,k);k=np.where(((z<-.802)&(z>-length+.13))[...,None],np.array([.36,.37,.39])*c,k);return k,.0008*np.sin(z*900)*(z>-.16)
    return Piece('pole',X,p,which,.5,same='pole')
