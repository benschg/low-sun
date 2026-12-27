# The print on the back of the T-shirt, drawn here: a low sun over a road that winds down out of it, and the name in letters of our own. writes site/assets/own/print.png
import os,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=4;N=1024*S;HERE=os.path.dirname(os.path.abspath(__file__));INK=(30,62,66);A=Image.new('L',(N,N),0);d=ImageDraw.Draw(A);rgb=np.zeros((N,N,3),np.uint8)
y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;cx,cy,R=.5,.335,.265;D=np.hypot(x-cx,y-cy)<R
# bands: each a little narrower than the one above it, the lower half only
t=(y-cy)/R;cut=np.zeros_like(D);b=[(.06,.030),(.24,.045),(.43,.060),(.63,.075)]
for a,w in b:cut|=(t>a)&(t<a+w)
# the road: from the middle of the horizon in two bends down to the lower edge, wider as it comes nearer
u=np.clip((y-(cy+.02))/(R*1.25),0,1);mid=cx+.085*np.sin(u*5.2+.2)*(.25+u)-.01;w=.004+.075*u**1.9;road=(np.abs(x-mid)<w)&(y>cy+.02)&(y<cy+R*1.2);line=(np.abs(x-mid)<w*.10)&(np.sin(u**.55*46)>-.1)&road
sun=D&~cut;c0=np.array([240,172,52]);c1=np.array([196,52,36]);g=np.clip((t+1)/2,0,1)[...,None]**1.1;rgb[:]=(c0*(1-g)+c1*g).astype(np.uint8)
halo=(np.abs(x-mid)<w+.010)&(y>cy+.02)&(y<cy+R*1.2);al=np.where(sun&~halo,255,0);col=rgb.copy();inR=road&(np.hypot(x-cx,y-cy)<R*1.17);al[inR&~line]=255;col[inR&~line]=INK
# letters: one thick line each. they keep to the flat of the back, .23 m wide on the shirt, so that they can be read when it folds
L=.088;H=.150;G=.026;LW=.124;SP=.040;X0=.5-(5*L+LW+5*G+SP)/2;Y0=.690;W=.031
def arc(cx,cy,rx,ry,a,b,n=40):return[(cx+rx*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n)))for i in range(n+1)]
h=W/2;l,r,o,q=h,L-h,h,H-h;rr=(r-l)/2
P={'L':[[(l,o),(l,q),(r,q)]],'O':[arc(L/2,o+rr,rr,rr,180,360)+arc(L/2,q-rr,rr,rr,0,180)+[(l,o+rr)]],'W':[[(h,o),(h+.022,q),(LW/2,o+.030),(LW-h-.022,q),(LW-h,o)]],'S':[arc(L/2,o+(q-o)/4,rr,(q-o)/4,-25,-270)+arc(L/2,q-(q-o)/4,rr,(q-o)/4,-90,155)],'U':[[(l,o)]+arc(L/2,q-rr,rr,rr,180,0)+[(r,o)]],'N':[[(l,q),(l,o),(r,q),(r,o)]]}
for w,v in((W,255),):
    X=X0
    for ch in'LOW SUN':
        if ch==' ':X+=SP;continue
        for p in P[ch]:
            q_=[((X+a)*N,(Y0+b)*N)for a,b in p];d.line(q_,fill=v,width=int(w*N),joint='curve')
            for a,b in q_:
                d.ellipse([a-w*N/2,b-w*N/2,a+w*N/2,b+w*N/2],fill=v)
        X+=(LW if ch=='W' else L)+G
T=np.array(A);al=np.maximum(al,T);col[T>0]=INK
o=Image.fromarray(np.dstack([col,al.astype(np.uint8)]),'RGBA')
# colours are carried on past the edges, so that making it smaller mixes nothing dark into them
p=np.array(o).astype(np.float32);k=p[...,3:]/255;f=lambda z:z.reshape(1024,S,1024,S,-1).mean((1,3));a=f(k);c=f(p[...,:3]*k)/np.maximum(a,1e-4);bg=np.array([120,90,60]);c=np.where(a>1e-3,c,bg);Image.fromarray(np.dstack([c,a*255]).round().astype(np.uint8),'RGBA').save(HERE+'/../site/assets/own/print.png',optimize=True)
