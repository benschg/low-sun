# sprays of leaves for the broad-leaved trees: sycamore maple (lobed) and one with simple leaves. drawn four times too large, colour, cover, the way each half of a leaf faces, and how much light gets to it
import numpy as np,cairocffi as C,math
from PIL import Image
PI=math.pi
def lobed(n=5):   # outline of a sycamore leaf, base at the origin, tip along +y, about 1 long
    pts=[];L=[(-128,.50),(-62,.80),(0,1.),(62,.80),(128,.50)];o=(0,.40)
    P=[(0.,.03)]
    # right side from the base round to the left. each lobe: notch, shoulder teeth, tip
    lobes=[(128,.44,.20),(60,.66,.22),(0,.62,.21),(-60,.66,.22),(-128,.44,.20)];notch=[(150,.16),(95,.235),(30,.27),(-30,.27),(-95,.235),(-150,.16)]
    for i,(a,r,w) in enumerate(lobes):
        na,nr=notch[i];P.append((o[0]+math.sin(math.radians(na))*nr,o[1]+math.cos(math.radians(na))*nr))
        d=(math.sin(math.radians(a)),math.cos(math.radians(a)));t=(d[1],-d[0])
        for k,s in((.50,w),(.60,w*.72),(.74,w*.62),(.80,w*.36),(1.,0),(.80,-w*.36),(.74,-w*.62),(.60,-w*.72),(.50,-w)):P.append((o[0]+d[0]*r*k+t[0]*s*r*1.15,o[1]+d[1]*r*k+t[1]*s*r*1.15))
    na,nr=notch[-1];P.append((o[0]+math.sin(math.radians(na))*nr,o[1]+math.cos(math.radians(na))*nr));return P
def simple():
    P=[(0,0)];n=12
    for s in(1,-1):
        R=range(1,n) if s>0 else range(n-1,0,-1)
        if s<0:P.append((0,1.06))
        for i in R:
            t=i/n;w=.31*math.sin(PI*t**.82)**.85*(1+.05*(i&1));P.append((s*w,t))
    return P
LOB,SIM=lobed(),simple()
VE={0:[(0,.40,0,.98)]+[(0,.40,math.sin(math.radians(a))*r,.40+math.cos(math.radians(a))*r) for a,r in((60,.60),(-60,.60),(128,.38),(-128,.38))],1:[(0,0,0,1.)]+[(0,.12+.15*i,s*.24*math.sin(PI*(.2+.13*i)),.27+.15*i) for i in range(5) for s in(1,-1)]}
def spray(size,scale,kind,seed,n,leaf,SS=4):
    # size: pixels. scale: metres across. leaf: length in metres. a twig from the bottom middle, forking, leaves in pairs
    R=np.random.default_rng(seed);W=size*SS;k=W/scale
    S={q:C.ImageSurface(C.FORMAT_ARGB32,W,W) for q in 'cna'};X={q:C.Context(s) for q,s in S.items()}
    leaves=[];twigs=[]
    def twig(p,a,l,w,depth):
        q=[p];m=7
        for i in range(m):a+=R.normal()*.09;p=(p[0]+math.cos(a)*l/m,p[1]+math.sin(a)*l/m);q.append(p)
        twigs.append((q,w))
        for i in range(1,m+1):
            f=i/m
            for s in(1,-1):
                if depth>0 and .15<f<.9 and R.random()<.62:twig(q[i],a+s*(.55+.45*R.random()),l*(.42+.25*R.random())*(1.15-f*.5),w*.6,depth-1)
                elif R.random()<.86:
                    b=a+s*(.35+.75*R.random()) if i<m else a+s*.3*R.random();st=leaf*(.18+.40*R.random());leaves.append((q[i][0]+math.cos(b)*st,q[i][1]+math.sin(b)*st,b+R.normal()*.25,leaf*(.70+.45*R.random()),q[i],R.random(3),R.normal(size=2)))
    for da,ll in((0,.82),(.62,.74),(-.62,.74),(1.25,.52),(-1.25,.52)):twig((scale*.5,scale*.06),PI/2+da+R.normal()*.06,scale*ll,.0070,2)
    # they fill a patch with a loose edge, none is cut
    ph=R.random(3)*6.28;inside=lambda l:(lambda x,y:math.hypot(x,y)<.465-l[3]/scale*.52+.030*math.sin(3*math.atan2(y,x)+ph[0])+.018*math.sin(7*math.atan2(y,x)+ph[1]))((l[0]+math.cos(l[2])*l[3]*.5)/scale-.5,(l[1]+math.sin(l[2])*l[3]*.5)/scale-.5)
    leaves=[l for l in leaves if inside(l)]
    # evenly: of all of them those are kept that stand farthest from the ones already chosen
    P=np.array([[l[0]+math.cos(l[2])*l[3]*.5,l[1]+math.sin(l[2])*l[3]*.5] for l in leaves]);ch=[0];D=np.full(len(P),9.)
    while len(ch)<min(n,len(P)):
        D=np.minimum(D,np.hypot(*(P-P[ch[-1]]).T)*(.75+.5*R.random(len(P))));D[ch]=0;ch.append(int(D.argmax()))
    leaves=[leaves[i] for i in ch]
    twigs=[(q,w) for q,w in twigs if all(math.hypot(p[0]/scale-.5,p[1]/scale-.5)<.43 for p in q)]
    def pth(x,P):
        x.move_to(*P[0]);[x.line_to(*p) for p in P[1:]];x.close_path()
    for x in X.values():x.translate(0,W);x.scale(k,-k);x.set_line_cap(C.LINE_CAP_ROUND)
    BK=(103/255,84/255,66/255)
    for q,w in twigs:
        for j,x in X.items():
            x.set_line_width(w);x.move_to(*q[0]);[x.line_to(*p) for p in q[1:]];x.set_source_rgb(*{'c':BK,'n':(.5,.5,0),'a':(.7,.7,.7)}[j]);x.stroke()
    order=R.permutation(len(leaves));N=len(order);out=LOB if kind==0 else SIM
    for r_,i in enumerate(order):
        lx,ly,b,l,stem,rnd,til=leaves[i];d=r_/max(1,N-1)   # 0 at the back, 1 in front
        x=X['c'];x.set_line_width(.0022);x.set_source_rgb(BK[0]*1.05,BK[1]*1.1,BK[2]);x.move_to(*stem);x.line_to(lx,ly);x.stroke()
        # colour: the sheet's green, each leaf a little its own, darker toward the back
        g=.86+.30*rnd[0];c=(74/255*g*(1+.16*(rnd[1]-.5)),81/255*g,46/255*g*(1-.35*(rnd[2]-.5)));fold=.30+.25*rnd[1];ax=(math.cos(b),math.sin(b));sd=(ax[1],-ax[0]);sq=.72+.28*rnd[2]   # seen a little from the side
        for j,x in X.items():
            x.save();x.translate(lx,ly);x.rotate(b-PI/2);x.scale(l*sq,l)
            pth(x,out)
            if j=='c':
                x.set_source_rgb(*c);x.fill_preserve();x.clip()
                x.set_source_rgba(c[0]*1.55,c[1]*1.42,c[2]*1.7,.75);x.set_line_width(.020)
                for v in VE[kind]:x.move_to(v[0],v[1]);x.line_to(v[2],v[3])
                x.stroke();x.set_source_rgba(0,0,0,.16);pth(x,out);x.set_line_width(.035);x.stroke()
            elif j=='n':
                x.clip()
                for s in(1,-1):
                    nx=clip=(til[0]*.26+s*sd[0]*fold);ny=(til[1]*.26+s*sd[1]*fold+.12)
                    x.set_source_rgb(.5+.5*max(-.9,min(.9,nx)),.5+.5*max(-.9,min(.9,ny)),0);x.rectangle(0 if s>0 else -2,-1,2,4);x.fill()
            else:
                a=.46+.54*d;gr=C.LinearGradient(0,0,0,1.05);gr.add_color_stop_rgb(0,a*.72,a*.72,a*.72);gr.add_color_stop_rgb(1,min(1,a*1.12),min(1,a*1.12),min(1,a*1.12));x.set_source(gr);x.fill()
            x.restore()
    def arr(s):
        s.flush();a=np.frombuffer(s.get_data(),np.uint8).reshape(W,W,4)[...,[2,1,0,3]].astype(np.float32);return a
    c,nn,ao=arr(S['c']),arr(S['n']),arr(S['a']);cov=c[...,3]
    dn=lambda a:a.reshape(size,SS,size,SS,-1).mean((1,3))
    A=dn(cov[...,None])[...,0]/255;w=np.maximum(A,1e-4)[...,None]
    col=dn(c[...,:3])/w;nor=dn(nn[...,:2])/np.maximum(dn(nn[...,3:])/255,1e-4);a_=dn(ao[...,:1])/np.maximum(dn(ao[...,3:])/255,1e-4)
    return np.clip(np.dstack([col,nor,a_]),0,255),A,N,dn(nn[...,3:])[...,0]/255
def bleed(v,A,it=60):
    # colours run out over the edge, so that small copies of the picture do not turn dark there
    v=v.copy();m=A>.35;v[~m]=0;w=m.astype(np.float32)
    for _ in range(it):
        s=np.zeros_like(v);q=np.zeros_like(w)
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):s+=np.roll(v*w[...,None],(dy,dx),(0,1));q+=np.roll(w,(dy,dx),(0,1))
        n=(~m)&(q>0);v[n]=s[n]/q[n][:,None];w[n]=1;m|=n
    v[~m]=v[A>.35].mean(0);return v
if __name__=='__main__':
    o=[]
    for (sz,sc,kd,sd,n,lf) in((376,1.10,0,3,105,.150),(174,.60,1,8,80,.090)):
        v,A,N,A2=spray(sz,sc,kd,sd,n,lf);print(N,'leaves, cover',A.mean());v=np.dstack([bleed(v[...,:3],A),bleed(v[...,3:],A2)]);np.savez(f'/home/claude/leaf/spray{kd}.npz',v=v,A=A)
        s=np.clip(v[...,:3]*A[...,None]+np.array([90,130,190])*(1-A[...,None]),0,255).astype(np.uint8);t=np.clip(v[...,[3,4,5]],0,255).astype(np.uint8);o+=[Image.fromarray(s).resize((640,640),Image.LANCZOS),Image.fromarray(t).resize((640,640),Image.LANCZOS)]
    w=Image.new('RGB',(1280,1280));[w.paste(i,(j%2*640,j//2*640)) for j,i in enumerate(o)];w.save('/tmp/spray.png')
