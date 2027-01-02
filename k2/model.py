# The mountains of the start screen, second part: from what model.mjs has written to k2/model/ it makes the reliefs, the photographs and site/mountains.js
# node k2/model.mjs, then .venv/bin/python k2/model.py [mountain ...]. with names only those mountains are made anew, and what site/mountains.js says of the others stays word for word. what has once been fetched stays in k2/model/ and is not asked for again
# Sources: heights from tiles.mapterhorn.com, which hands out swissALTI3D of swisstopo, 3.3 m a pixel; photograph SWISSIMAGE of swisstopo by wms.geo.admin.ch. Both may be used freely if the source is named: "Maps: © swisstopo"
import base64,io,json,math,os,re,struct,sys,urllib.parse,urllib.request,zlib
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';OUT=ROOT+'k2/model/';SITE=ROOT+'site/'
SHORT=sys.argv[1:]==['short']   # only the short rides, those in winter and what is said of a mountain then: what model.mjs short has measured takes the place of what stood there
M={m['name']:m for m in json.load(open(OUT+('short.json' if SHORT else 'mountains.json')))}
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

# ---------- the relief from tiles in Mercator's projection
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
def air(m,px=1.):   # the photograph, in four pieces of about 3000 pixels, that of a large mountain in more, or the server takes too long
    x0,y0,x1,y1,_,_=grid(m);W,H=int((x1-x0)/px),int((y1-y0)/px);n=2 if px==1 else math.ceil(W/2000);k=2 if px==1 else math.ceil(H/2000);w,h=W//n,H//k;o=Image.new('RGB',(W,H))
    for c in range(n):
        for r in range(k):
            a,b=[x0+(x1-x0)*v/n for v in(c,c+1)];e,d=[y1-(y1-y0)*v/k for v in(r,r+1)]
            q=dict(SERVICE='WMS',VERSION='1.3.0',REQUEST='GetMap',LAYERS='ch.swisstopo.swissimage',STYLES='',CRS='EPSG:2056',BBOX=f'{2775000+a:.0f},{1201000+d:.0f},{2775000+b:.0f},{1201000+e:.0f}',WIDTH=w,HEIGHT=h,FORMAT='image/jpeg')
            o.paste(fetched(f'air/{q["BBOX"].replace(",","_")}.jpg','https://wms.geo.admin.ch/?'+urllib.parse.urlencode(q)),(c*w,r*h))
    return o

# ---------- the relief and the roads are made to fit. on a grid of 6 to 8 metres a lane along a steep slope is lost: beside the road the land is brought to its height, and wherever it still stood over the road it is lowered. what no lowering helps (two legs of a needle curve in one cell) lifts the line
def fit(m,Z):
    x0,y0,x1,y1,w,h=grid(m);C=m['cell'];R=[np.array(o['fine']) for o in m['roads']];A=Z.copy();at=lambda B,P:look(B,(P[:,0]-x0)/C,(P[:,1]-y0)/C)
    for o,P in zip(m['roads'],R):
        s=slice(o['ends'][0],o['ends'][1]+1);d=at(A,P[s])-P[s][:,2];o['before']=d
    FAR=max(30,2.8*C);near=np.full(Z.shape,1e9);want=np.zeros(Z.shape)   # how far each place lies from the nearest road, and how high that is there
    for P in R:
        n=int(FAR/C)+2;ok=(P[:,0]>x0-20)&(P[:,0]<x1+20)&(P[:,1]>y0-20)&(P[:,1]<y1+20);P=P[ok];ci=np.rint((P[:,0]-x0)/C).astype(int);cj=np.rint((P[:,1]-y0)/C).astype(int)
        for b in range(-n,n+1):
            for a in range(-n,n+1):
                i=ci+a;j=cj+b;v=(i>=0)&(j>=0)&(i<w)&(j<h);q=np.hypot(x0+i*C-P[:,0],y0+j*C-P[:,1]);k=np.flatnonzero(v&(q<FAR));k=k[np.argsort(-q[k])];l=q[k]<near[j[k],i[k]];k=k[l]
                near[j[k],i[k]]=q[k];want[j[k],i[k]]=P[k,2]
    t=np.clip((near-C*.6)/(C*2.2),0,1);t=t*t*(3-2*t);A=np.where(near<FAR,A*t+(want-.4)*(1-t),A)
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

def less(N):   # heights in steps, written so that they pack to a third: HEAD says how
    P=np.pad(N.astype(np.int32),((1,0),(1,0)));D=P[1:,1:]-P[1:,:-1]-P[:-1,1:]+P[:-1,:-1];Z=(D<<1)^(D>>31);assert Z.max()<65536;return np.concatenate([(Z&255).ravel(),(Z>>8).ravel()]).astype(np.uint8).tobytes()

HEAD="""// The mountains of the start screen and the roads down each of them. Written by k2/model.py: do not change it by hand, but MOUNTAINS in k2/model.mjs, and run both again. A further road is one more entry there
// A mountain: name, title, say. real: it exists, its maps are swisstopo's. picture: what stands behind the page. All places are metres in the frame of the mountain, x east, y north, z above the sea
// model: the cut block. box: from where to where it goes [x0,y0,x1,y1]. photo: covers just that, north up. heights: a picture whose pixels are bytes, three to a pixel, row by row (pixels() in main.js undoes such files without a canvas): w*h numbers from south to north and in each row from west to east. the first lies on the corner x0,y0, the last on x1,y1. height = low + number*step. written is only by how much each differs from what its neighbours make one expect (that to the west and that to the south less that between them), doubled, and one less where it is below 0: first the low bytes of all, then the high ones. water: how high the sea stands, null where there is none
// winter: what is said of it and shown of it when there is snow, for a mountain that has roads in winter as well
// A road: name (its run file, and what roads.js calls it), title, say. level: 1 easy, 2 needs practice, 3 hard. All its numbers are measured on the course from START to FINISH: km, down: metres it falls. hairpins: bends of more than 100 degrees in one go. longest: the longest straight in metres, a stretch that nowhere leaves the line between its ends by more than 1 m. nico: seconds he takes on the first ride. steep: [where, percent, over how many metres]. tight: [where, radius in metres]; where: metres from the start
// line: a point every step metres from start to finish, for points(): the first in decimetres, then the way to each next one, a signed byte each for x, y and z
// of: a short ride (parts.js), a piece of that road. it stands behind the roads and has no line of its own. at: from where to where it goes, metres from the start of its road
// snow: a road in winter. it stands behind those of summer, its short rides behind it, and is shown when there is snow (start.js). on: the summer road whose line it takes, and at counts from the start of that one
"""
TRIED="// roads that are only tried out (trial in roads.js), told as those in winter are: on, at. they stand on no mountain, and the page shows them only to whoever asks for them by their address (start.js)\n"
TAIL="""// the line of a road as [[x,y,z],...], in metres, a point every step of it
const line=r=>{const[x,y,z,b]=r.line.split(' '),d=Int8Array.from(atob(b),c=>c.charCodeAt(0)),p=[+x,+y,+z],o=[p.map(v=>v/10)];for(let i=0;i<d.length;i+=3)o.push(p.map((_,k)=>(p[k]+=d[i+k])/10));return o};
export const points=r=>{const o=r.on||r.of;if(!o)return line(r);const w=MOUNTAINS.flatMap(m=>m.roads).find(q=>q.name===o),P=line(w),[a,b]=r.at,n=Math.round((b-a)/r.step);return Array.from({length:n+1},(_,i)=>{const f=Math.min((a+(b-a)*i/n)/w.step,P.length-1.001),j=Math.floor(f),t=f-j;return P[j].map((v,k)=>v+(P[j+1][k]-v)*t)})};
"""
def packed(L):
    q=np.round(np.asarray(L)*10).astype(int);d=np.diff(q,axis=0);assert np.abs(d).max()<128;return ' '.join(map(str,q[0]))+' '+base64.b64encode(d.astype(np.int8).tobytes()).decode()
def js(v):
    if isinstance(v,dict):return '{'+','.join(f'{k}:{js(x)}' for k,x in v.items())+'}'
    if isinstance(v,(list,tuple)):return '['+','.join(map(js,v))+']'
    return json.dumps(v,ensure_ascii=False)
if __name__=='__main__':
    STEP=.25;PX=2;out=[];total=0;ONLY=sys.argv[1:];had={}
    if ONLY:
        for q in re.split(r',\n (?=\{name:)',re.search(r'MOUNTAINS=\[\n (.*?)\];\n//',open(SITE+'mountains.js').read(),re.S)[1]):had[re.match(r'\{name:"(\w+)"',q)[1]]=q
    cold=lambda m:',winter:'+js(m['winter']) if m.get('winter') else ''
    short=lambda n:''.join(',\n  '+js(o) for o in M[n].get('short',[]))
    for n,m in M.items():
        if SHORT:q=re.sub(r',\n  \{name:"\w+",o[fn]:.*(?=\]\})','',had[n],flags=re.S);q=re.sub(r',winter:\{.*?\}','',q);q=re.sub(r'(?=,model:\{)',lambda _:cold(m),q,count=1);out.append(q[:-2]+short(n)+']}');continue
        if ONLY and n not in ONLY:out.append(had[n]);continue
        print(m['title']);x0,y0,x1,y1,w,h=grid(m);Z=alps(m);A=fit(m,Z)
        low=math.floor(A.min());b=png(less(np.round((A-low)/STEP).reshape(h,w)));f=f'model_{n}_relief.png';open(SITE+'assets/'+f,'wb').write(b)
        px=m.get('photo',PX);I=air(m,px/2).resize((round((x1-x0)/px),round((y1-y0)/px)),Image.LANCZOS);p=f'model_{n}_photo.webp';I.save(SITE+'assets/'+p,quality=74,method=6)
        print(f'  heights {w} x {h}, {len(b)/1e3:.0f} kB; photograph {I.size[0]} x {I.size[1]}, {os.path.getsize(SITE+"assets/"+p)/1e3:.0f} kB; land from {A.min():.0f} to {A.max():.0f} m');total+=len(b)+os.path.getsize(SITE+'assets/'+p)
        R=[{**{k:v for k,v in o.items() if k not in('points','fine','ends','line')},'line':packed(o['line'])} for o in m['roads']]
        o={k:m[k] for k in('name','title','say','real','picture','winter') if m.get(k) is not None};o['model']=dict(w=w,h=h,box=m['box'],low=low,step=STEP,water=None,photo=p,heights=f);out.append(js(o)[:-1]+',roads:[\n  '+',\n  '.join(map(js,R))+short(n)+']}')
    tried=json.load(open(OUT+'tried.json'))
    open(SITE+'mountains.js','w').write(HEAD+'export const MOUNTAINS=[\n '+',\n '.join(out)+'];\n'+TRIED+'export const TRIED=['+','.join('\n  '+js(o) for o in tried)+'];\n'+TAIL);print(f'together {total/1e6:.2f} MB, mountains.js {os.path.getsize(SITE+"mountains.js")/1e3:.0f} kB')
