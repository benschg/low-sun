# The mountains of the start screen, second part: from what model.mjs has written to k2/model/ it makes the reliefs, the photographs and site/mountains.js
# node k2/model.mjs, then .venv/bin/python k2/model.py. what has once been fetched stays in k2/model/ and is not asked for again
# Sources of the Prättigau: heights from tiles.mapterhorn.com, which hands out swissALTI3D of swisstopo, 3.3 m a pixel; photograph SWISSIMAGE of swisstopo by wms.geo.admin.ch. Both may be used freely if the source is named: "Maps: © swisstopo". The mountain above the sea is drawn here from nothing but its own heights
import base64,io,json,math,os,struct,urllib.parse,urllib.request,zlib
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';OUT=ROOT+'k2/model/';SITE=ROOT+'site/'
M={m['name']:m for m in json.load(open(OUT+'mountains.json'))}
def fetched(name,url):
    f=OUT+name
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f),exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'python'}),timeout=120) as r:b=r.read()
        Image.open(io.BytesIO(b)).load();open(f,'wb').write(b)
    return Image.open(f).convert('RGB')
def grid(m):
    x0,y0,x1,y1=m['box'];w=round((x1-x0)/m['cell'])+1;h=round((y1-y0)/m['cell'])+1;return x0,y0,x1,y1,w,h
def look(A,f,g):   # the value between four places of a grid
    i=np.clip(np.floor(f).astype(int),0,A.shape[1]-2);j=np.clip(np.floor(g).astype(int),0,A.shape[0]-2);u=f-i;v=g-j
    if A.ndim>2:u=u[...,None];v=v[...,None]
    return (A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
def soft(A,s):   # blurs by s cells
    r=max(1,math.ceil(s*3));k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();A=A.astype(np.float32)
    for ax in(0,1):
        P=np.pad(A,[(r,r) if a==ax else (0,0) for a in range(A.ndim)],mode='edge');A=sum(k[i]*(P[i:P.shape[0]-2*r+i] if ax==0 else P[:,i:P.shape[1]-2*r+i]) for i in range(2*r+1))
    return A

# ---------- the relief of the Prättigau from tiles in Mercator's projection
def wgs(e,n):   # Swiss grid to degrees and radians, formula of swisstopo, good to a metre
    y=(e-2.6e6)/1e6;x=(n-1.2e6)/1e6;l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,np.radians(p*100/36)
def alps(m):
    x0,y0,x1,y1,w,h=grid(m);E,N=np.meshgrid(2775000+np.linspace(x0,x1,w),1201000+np.linspace(y0,y1,h));lo,la=wgs(E,N);k=2**14*512;X=(lo+180)/360*k-.5;Y=(1-np.arcsinh(np.tan(la))/math.pi)/2*k-.5
    a,b,c,d=(int(v)//512 for v in(X.min()-8,X.max()+8,Y.min()-8,Y.max()+8));T=np.zeros(((d-c+1)*512,(b-a+1)*512),np.float32)
    for i in range(a,b+1):
        for j in range(c,d+1):
            p=np.asarray(fetched(f'tiles/{i}_{j}.webp',f'https://tiles.mapterhorn.com/14/{i}/{j}.webp')).astype(np.float32);T[(j-c)*512:(j-c)*512+512,(i-a)*512:(i-a)*512+512]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
    return look(soft(T,.8),X-a*512,Y-c*512).astype(np.float64)
def air(m,px=1.):   # the photograph, in four pieces of about 3000 pixels
    x0,y0,x1,y1,_,_=grid(m);xm,ym=(x0+x1)/2,(y0+y1)/2;W,H=int((x1-x0)/px),int((y1-y0)/px);o=Image.new('RGB',(W,H))
    for c,(a,b) in enumerate(((x0,xm),(xm,x1))):
        for r,(d,e) in enumerate(((ym,y1),(y0,ym))):
            q=dict(SERVICE='WMS',VERSION='1.3.0',REQUEST='GetMap',LAYERS='ch.swisstopo.swissimage',STYLES='',CRS='EPSG:2056',BBOX=f'{2775000+a:.0f},{1201000+d:.0f},{2775000+b:.0f},{1201000+e:.0f}',WIDTH=W//2,HEIGHT=H//2,FORMAT='image/jpeg')
            o.paste(fetched(f'air/{q["BBOX"].replace(",","_")}.jpg','https://wms.geo.admin.ch/?'+urllib.parse.urlencode(q)),(c*(W//2),r*(H//2)))
    return o

# ---------- the relief and the roads are made to fit. on a grid of 6 to 8 metres a lane along a steep slope is lost: beside the road the land is brought to its height, and wherever it still stood over the road it is lowered. what no lowering helps (two legs of a needle curve in one cell) lifts the line
def fit(m,Z):
    x0,y0,x1,y1,w,h=grid(m);C=m['cell'];R=[np.array(o['fine']) for o in m['roads']];A=Z.copy();at=lambda B,P:look(B,(P[:,0]-x0)/C,(P[:,1]-y0)/C)
    for o,P in zip(m['roads'],R):
        s=slice(o['ends'][0],o['ends'][1]+1);d=at(A,P[s])-P[s][:,2];o['before']=d
    near=np.full(Z.shape,1e9);want=np.zeros(Z.shape)   # how far each place lies from the nearest road, and how high that is there
    for P in R:
        n=int(30/C)+2;ok=(P[:,0]>x0-20)&(P[:,0]<x1+20)&(P[:,1]>y0-20)&(P[:,1]<y1+20);P=P[ok];ci=np.rint((P[:,0]-x0)/C).astype(int);cj=np.rint((P[:,1]-y0)/C).astype(int)
        for b in range(-n,n+1):
            for a in range(-n,n+1):
                i=ci+a;j=cj+b;v=(i>=0)&(j>=0)&(i<w)&(j<h);q=np.hypot(x0+i*C-P[:,0],y0+j*C-P[:,1]);k=np.flatnonzero(v&(q<30));k=k[np.argsort(-q[k])];l=q[k]<near[j[k],i[k]];k=k[l]
                near[j[k],i[k]]=q[k];want[j[k],i[k]]=P[k,2]
    t=np.clip((near-C*.6)/(C*2.2),0,1);t=t*t*(3-2*t);A=np.where(near<30,A*t+(want-.4)*(1-t),A)
    for _ in range(60):
        worst=0
        for P in R:
            f=(P[:,0]-x0)/C;g=(P[:,1]-y0)/C;d=look(A,f,g)-(P[:,2]-.3);k=np.flatnonzero(d>.02)
            if not len(k):continue
            worst=max(worst,d[k].max());i=np.floor(f[k]).astype(int);j=np.floor(g[k]).astype(int)
            for a,b in((0,0),(1,0),(0,1),(1,1)):np.minimum.at(A,(np.clip(j+b,0,h-1),np.clip(i+a,0,w-1)),A[np.clip(j+b,0,h-1),np.clip(i+a,0,w-1)]-d[k]*.5)
        if worst<=.02:break
    for o,P in zip(m['roads'],R):
        s=slice(o['ends'][0],o['ends'][1]+1);after=at(A,P[s])-P[s][:,2];L=np.array(o['points']);up=np.maximum(0,at(A,L)+.2-L[:,2]);L[:,2]+=up;o['line']=L;b=o.pop('before')
        say=lambda v:'median %+.1f, 1 %% %+.1f, 99 %% %+.1f, most %+.1f and %+.1f m'%(*np.percentile(v,[50,1,99]),v.min(),v.max());print(f"  {o['name']}: relief less road before {say(b)}; after {say(after)}; line lifted by up to {up.max():.2f} m")
    print(f'  land moved for the roads: {np.abs(A-Z)[np.abs(A-Z)>.05].mean():.1f} m on average where it was, {np.abs(A-Z).max():.1f} m at most');return A

# ---------- the files
def png(b,w=1536):   # bytes as a real picture, three to a pixel, as the game packs its own (pixels() in main.js)
    h=math.ceil(len(b)/(w*3));b=b.ljust(h*w*3,b'\0');raw=b''.join(b'\0'+b[i*w*3:(i+1)*w*3] for i in range(h));c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    return b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+c(b'IDAT',zlib.compress(raw,9))+c(b'IEND',b'')

# ---------- the photograph of the mountain above the sea: seen from straight above at one metre a pixel, light from the west as in the model. old firs on the heights, dry earth and rock in the canyon, yellow grass and dark shrubs above the sea. every tree stands for itself, and no noise repeats within the picture
def paint(m,A):
    x0,y0,x1,y1,w,h=grid(m);W,H=int(x1-x0),int(y1-y0);C=m['cell'];D=np.random.default_rng(7);col=lambda *c:np.array(c,np.float32)
    gx=((np.arange(W)+.5)/C).astype(np.float32);gy=((y1-(np.arange(H)+.5)-y0)/C).astype(np.float32)
    big=lambda G:np.asarray(Image.fromarray(np.pad(G.astype(np.float32)[::-1],2,mode='edge')).resize((W,H),Image.BICUBIC,box=(2.5,2.5,2.5+W/C,2.5+H/C)))
    ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));mix=lambda a,b,t:a+(b-a)*(t if np.ndim(t)<2 else t[...,None])
    def noise(s,o=4):   # about -1 to 1, s metres from one blot to the next
        r=np.zeros((H,W),np.float32);a=.55
        for _ in range(o):
            n=(int(W/s)+6,int(H/s)+6);u,v=D.random(2)*2+1;r+=a*np.asarray(Image.fromarray(D.uniform(-1,1,(n[1],n[0])).astype(np.float32)).resize((W,H),Image.BICUBIC,box=(u,v,u+W/s,v+H/s)));a*=.55;s/=2.1
            if s<1.6:break
        return r*1.5
    Z=big(A);ey,ex=np.gradient(soft(A,.7),C);ex,ey=big(ex),big(ey);steep=np.hypot(ex,ey);wet=ss(8.2,12.5,np.log(big(np.fromfile(OUT+'sea_water.f32',np.float32).reshape(h,w)).clip(36))+noise(40,2)*.5)
    # how far every pixel lies from each road
    from_=[np.full((H,W),999.,np.float32) for _ in m['roads']]
    for d,o in zip(from_,m['roads']):
        P=np.array(o['fine']);i=P[:,0]-x0-.5;j=y1-P[:,1]-.5
        for b in range(-16,17):
            for a in range(-16,17):
                u=np.rint(i).astype(int)+a;v=np.rint(j).astype(int)+b;k=(u>=0)&(v>=0)&(u<W)&(v<H);np.minimum.at(d,(v[k],u[k]),np.hypot(u[k]-i[k],v[k]-j[k]).astype(np.float32))
    first,last=(np.array(m['roads'][k]['fine'])[:,:2] for k in(0,-1));far=np.full((H,W),999.,np.float32)   # the road goes on beyond its ends, in even bends
    for a,b,Q in((first[12],first[0],m['beyond'][0]),(last[-12],last[-1],m['beyond'][1])):
        K=np.array([a,b,*Q,2*np.array(Q[-1])-Q[-2]]);t=np.linspace(0,1,400)[:,None]
        for p,q,r,s in zip(K,K[1:],K[2:],K[3:]):
            if np.array_equal(q,b):p=q-(q-p)/np.hypot(*(q-p))*np.hypot(*(r-q))
            X=.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t**2+(3*q-p-3*r+s)*t**3);i=X[:,0]-x0-.5;j=y1-X[:,1]-.5
            for v in range(-12,13):
                for u in range(-12,13):
                    c=np.rint(i).astype(int)+u;d=np.rint(j).astype(int)+v;k=(c>=0)&(d>=0)&(c<W)&(d<H);np.minimum.at(far,(d[k],c[k]),np.hypot(c[k]-i[k],d[k]-j[k]).astype(np.float32))
    road=np.minimum.reduce(from_+[far]);can=np.array(m['roads'][1]['fine'])[::40];yy,xx=np.mgrid[0:H:8,0:W:8];q=np.full(xx.shape,1e4)
    for p in can:q=np.minimum(q,np.hypot(xx+4+x0-p[0],y1-yy-4-p[1]))
    red=1-ss(130,420,np.asarray(Image.fromarray(q.astype(np.float32)).resize((W,H),Image.BICUBIC))+noise(160)*90)
    n1,n2,n3,n4=noise(260),noise(70),noise(18),noise(5,2)
    # which slopes hold water: ravines, and what does not look into the evening sun
    damp=wet*.9+ss(-.5,.7,ex*.8+ey*.35+n2*.3)*.55;high=ss(350,520,Z+n1*70+n2*30+damp*70-red*60);dry=1-high
    # the ground
    g=mix(col(146,126,80),col(120,108,68),ss(-.6,.7,n2+n3*.4));g=mix(g,col(168,148,104),ss(.2,1.1,n1*.6+n3*.6)*.6);g=mix(g,col(104,104,60),(damp*.75).clip(0,1));earth=mix(col(150,108,76),col(126,88,62),ss(-.5,.6,n2));g=mix(g,earth,(red*.62+ss(.5,.95,steep+n3*.15)*.30).clip(0,.85))
    g=mix(g,mix(col(84,70,48),col(98,84,54),ss(-.5,.5,n3)),high*.9)
    beds=np.sin(Z/5.3+n2*3.2+n3*.8+n1*3)*.5+.5;rock=mix(col(150,118,86),col(170,141,107),beds*ss(-.6,.6,n2+n3*.5));rock=mix(rock,col(112,86,62),ss(.1,.9,n3+n4*.7)*.65);rock=mix(rock,col(128,120,108),high*.7);r=ss(.72,1.12,steep+n3*.22+n2*.10+red*.10-high*.10);g=mix(g,rock,r*.9);g*=(1+n4*.055+n3*.05)[...,None]
    # the shore: sand where it is flat, foam, then water that grows dark with the depth
    sand=ss(5.5,2,Z+n3*1.2)*ss(.5,.2,steep)*ss(.002,.03,big(soft((A<=0)*1.,4)));g=mix(g,mix(col(206,186,146),col(186,164,124),ss(-.3,.6,n3)),sand)
    # trees and shrubs, one to a cell at most: jittered places, each with its size and its own green. the side toward the sun is lighter, and each has a shadow
    def grow(g,cell,chance,size,dark,light,cone):
        a,b=int(W/cell)+3,int(H/cell)+3;px,py,R,T,on=(D.random((b,a),np.float32) for _ in range(5));cx=(np.arange(a)-1+.1+.8*px)*cell;cy=((np.arange(b)-1)[:,None]+.1+.8*py)*cell;R=size[0]+(size[1]-size[0])*R*R**.3
        alive=on<chance[np.clip(cy,0,H-1).astype(int),np.clip(cx,0,W-1).astype(int)];X=(np.arange(W)+.5)[None].repeat(H,0).astype(np.float32);Y=(np.arange(H)+.5)[:,None].repeat(W,1).astype(np.float32);ci=(X/cell).astype(int)+1;cj=(Y/cell).astype(int)+1
        X+=n4*.7;top=np.full((H,W),-1.,np.float32);lit=np.zeros((H,W),np.float32);tone=np.zeros((H,W),np.float32);sh=np.zeros((H,W),bool)
        for v in(-1,0,1):
            for u in(-3,-2,-1,0,1):   # shadows reach farther east than crowns
                k=(np.clip(cj+v,0,b-1),np.clip(ci+u,0,a-1));dx=X-cx[k];dy=Y-cy[k];r=R[k];q=np.hypot(dx,dy)/r;q[~alive[k]]=9;z=(1-q)*r;l=z>top;l&=q<1;top[l]=z[l];lit[l]=((-dx*.95-dy*.2)/r)[l];tone[l]=T[k][l];sx=dx-r*(1.5 if cone else .9);sh|=(np.hypot(sx*(.55 if cone else .8),dy)<r*.8)&(q<9)
        on=top>0;g=np.where((sh&~on)[...,None],g*.60,g);c=mix(dark,light,tone);c=c*(1+.62*lit+(.10 if cone else .22)*np.clip(top/size[1],0,1)+n4*.10)[...,None];return np.where(on[...,None],c,g)
    free=ss(6,11,road)*ss(2,6,Z)*(1-sand);thick=ss(-.9,.1,n2+n1*.6+damp*.8)
    g=grow(g,6.5,(dry*(.10+.62*damp**1.5+.16*ss(.1,.8,n2))*free*(1-r*.7)).clip(0,.8),(1.1,3.2),col(62,68,38),col(104,102,58),False)
    g=grow(g,11,(dry*(.03+.55*damp**2)*free*(1-r*.8)).clip(0,.6),(2.6,5.2),col(54,64,34),col(86,90,48),False)
    g=grow(g,7.5,(high*(.30+.68*thick)*(1-r*.62)*free).clip(0,.97),(2.8,5.4),col(38,52,33),col(72,84,48),True)
    # the road, its gravel edges and the double line in its middle
    g=mix(g,mix(col(156,128,96),col(110,94,72),high),ss(8.2,5.2,road+n4*.8)*.85);g=mix(g,col(112,109,104)*(1+n3[...,None]*.05),ss(4.4,3.4,road));g=mix(g,col(186,152,72),ss(.95,.35,road)*.55)
    deep=-Z;sea=mix(col(92,142,132),col(40,88,104),ss(0,14,deep+n3*1.5));sea=mix(sea,col(24,60,84),ss(8,46,deep+n1*4));sea*=(1+noise(9,3)*.035+n1*.03)[...,None];foam=ss(3.2,.2,deep+n3*1.5+n4*.8)*ss(-.5,.5,n3+n2*.5);sea=mix(sea,col(226,228,220),foam*.75);g=mix(g,sea,ss(-.15,.25,deep))
    return Image.fromarray(np.clip(g,0,255).astype(np.uint8))

HEAD="""// The mountains of the start screen and the roads down each of them. Written by k2/model.py: do not change it by hand, but MOUNTAINS in k2/model.mjs, and run both again. A further road is one more entry there
// A mountain: name, title, say. real: it exists, its maps are swisstopo's. picture: what stands behind the page. All places are metres in the frame of the mountain, x east, y north, z above the sea
// model: the cut block. box: from where to where it goes [x0,y0,x1,y1]. photo: covers just that, north up. heights: a picture whose pixels are bytes, three to a pixel, row by row (pixels() in main.js undoes such files without a canvas): w*h numbers of two bytes, the low byte first, from south to north and in each row from west to east. the first lies on the corner x0,y0, the last on x1,y1. height = low + number*step. water: how high the sea stands, null where there is none
// A road: name (its run file, and what roads.js calls it), title, say. level: 1 easy, 2 needs practice, 3 hard. All its numbers are measured on the course from START to FINISH: km, down: metres it falls. hairpins: bends of more than 100 degrees in one go. straight: how many percent of the way lie on straights, which are 60 m and longer with no bend tighter than 150 m, longest: the longest of them in metres. nico: seconds he takes on the first ride. steep: [where, percent, over how many metres]. tight: [where, radius in metres]; where: metres from the start
// line: a point every step metres from start to finish, for points(): the first in decimetres, then the way to each next one, a signed byte each for x, y and z
"""
TAIL="""// the line of a road as [[x,y,z],...], in metres
export const points=r=>{const[x,y,z,b]=r.line.split(' '),d=Int8Array.from(atob(b),c=>c.charCodeAt(0)),p=[+x,+y,+z],o=[p.map(v=>v/10)];for(let i=0;i<d.length;i+=3)o.push(p.map((_,k)=>(p[k]+=d[i+k])/10));return o};
"""
def packed(L):
    q=np.round(np.asarray(L)*10).astype(int);d=np.diff(q,axis=0);assert np.abs(d).max()<128;return ' '.join(map(str,q[0]))+' '+base64.b64encode(d.astype(np.int8).tobytes()).decode()
def js(v):
    if isinstance(v,dict):return '{'+','.join(f'{k}:{js(x)}' for k,x in v.items())+'}'
    if isinstance(v,(list,tuple)):return '['+','.join(map(js,v))+']'
    return json.dumps(v,ensure_ascii=False)
if __name__=='__main__':
    STEP=.25;PX={'praettigau':2,'sea':1};out=[];total=0
    for n,m in M.items():
        print(m['title']);x0,y0,x1,y1,w,h=grid(m);Z=alps(m) if m['real'] else np.fromfile(OUT+f'{n}_heights.f32',np.float32).reshape(h,w).astype(np.float64);A=fit(m,Z)
        low=math.floor(A.min());b=png(np.round((A-low)/STEP).astype('<u2').tobytes());f=f'model_{n}_heights.png';open(SITE+'assets/'+f,'wb').write(b)
        I=air(m) if m['real'] else paint(m,A);I=I.resize((round((x1-x0)/PX[n]),round((y1-y0)/PX[n])),Image.LANCZOS);p=f'model_{n}_photo.webp';I.save(SITE+'assets/'+p,quality=74,method=6)
        print(f'  heights {w} x {h}, {len(b)/1e3:.0f} kB; photograph {I.size[0]} x {I.size[1]}, {os.path.getsize(SITE+"assets/"+p)/1e3:.0f} kB; land from {A.min():.0f} to {A.max():.0f} m');total+=len(b)+os.path.getsize(SITE+'assets/'+p)
        R=[{**{k:v for k,v in o.items() if k not in('points','fine','ends','line')},'line':packed(o['line'])} for o in m['roads']]
        o={k:m[k] for k in('name','title','say','real','picture')};o['model']=dict(w=w,h=h,box=m['box'],low=low,step=STEP,water=None if m['real'] else 0,photo=p,heights=f);out.append(js(o)[:-1]+',roads:[\n  '+',\n  '.join(map(js,R))+']}')
    open(SITE+'mountains.js','w').write(HEAD+'export const MOUNTAINS=[\n '+',\n '.join(out)+'];\n'+TAIL);print(f'together {total/1e6:.2f} MB, mountains.js {os.path.getsize(SITE+"mountains.js")/1e3:.0f} kB')
