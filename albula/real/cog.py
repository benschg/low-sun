# reads windows of swisstopo's height models out of the official kilometre squares (cloud-optimised GeoTIFF, half a metre a cell) by range requests, neighbouring tiles in one request. what has been read stays in cog/
# fetch(kind,cells): reads all tiles that touch the cells (lower left corners of squares of 128 m). z(kind,E,N): heights above the sea, not a number where nothing was read
import struct,zlib,io,urllib.request,json,os,re,concurrent.futures as cf,numpy as np
from PIL import Image
from spot import *
DIR=HERE+'cog/';API='https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.%s/items?bbox=%.5f,%.5f,%.5f,%.5f&limit=100'
def ask(u,head={}):
    for k in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python',**head}),timeout=60).read()
        except Exception as x:
            if k==2:raise
def lonlat(e,n):
    y=(e-2.6e6)/1e6;x=(n-1.2e6)/1e6;l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,p*100/36
def squares(kind):   # which file holds which kilometre square, the newest of them
    os.makedirs(DIR,exist_ok=True);f=DIR+f'list_{kind}.json'
    if not os.path.exists(f):
        x0,y0,x1,y1=FRAME['BOX'];a=lonlat(x0+10.,y0+10.);b=lonlat(x1-10.,y1-10.);u=API%(kind,a[0],a[1],b[0],b[1]);o=[]
        while u:
            d=json.loads(ask(u));o+=[x['href'] for q in d['features'] for x in q['assets'].values() if x['href'].endswith('_0.5_2056_5728.tif')];u=next((l['href'] for l in d.get('links',[]) if l['rel']=='next'),None)
        json.dump(sorted(o),open(f,'w'))
    o={}
    for h in json.load(open(f)):m=re.search(r'_(\d{4})_(\d{4})-(\d{4})_0\.5_',h);o[int(m[2]),int(m[3])]=h   # sorted by year: the last one stays
    return o
class Cog:
    def __init__(s,u):
        s.u=u;s.name=u.split('/')[-1][:-4];f=DIR+s.name+'.head'
        if not os.path.exists(f):open(f,'wb').write(ask(u,{'Range':'bytes=0-65535'}))
        h=open(f,'rb').read();en='<' if h[:2]==b'II' else '>';s.en=en;assert struct.unpack(en+'H',h[2:4])[0]==42
        o=struct.unpack(en+'I',h[4:8])[0];n=struct.unpack(en+'H',h[o:o+2])[0];T={};sz={1:1,2:1,3:2,4:4,5:8,12:8,16:8,11:4};fm={1:'B',2:'c',3:'H',4:'I',12:'d',16:'Q',11:'f'}
        for i in range(n):
            t,ty,c,v=struct.unpack(en+'HHII',h[o+2+12*i:o+14+12*i]);L=sz.get(ty,1)*c
            if ty not in fm:continue
            b=h[o+10+12*i:o+14+12*i][:L] if L<=4 else h[v:v+L];assert len(b)==L;T[t]=struct.unpack(en+str(c)+fm[ty],b)
        s.w,s.h=T[256][0],T[257][0];s.tw,s.th=T[322][0],T[323][0];s.nx=(s.w+s.tw-1)//s.tw;s.ny=(s.h+s.th-1)//s.th;s.off,s.cnt=T[324],T[325];s.comp=T[259][0];s.pred=T.get(317,(1,))[0];s.px=T[33550][0];s.E0,s.N0=T[33922][3],T[33922][4];s.t={}
    def need(s,cells,c=128):   # the numbers of the tiles under these squares
        o=set();a=s.tw*s.px;b=s.th*s.px
        for e,n in cells:
            for i in range(max(0,int((e-s.E0)//a)),min(s.nx-1,int((e+c-.01-s.E0)//a))+1):
                for j in range(max(0,int((s.N0-n-c+.01)//b)),min(s.ny-1,int((s.N0-n-.01)//b))+1):
                    if e+c>s.E0 and n<s.N0 and e<s.E0+s.w*s.px and n+c>s.N0-s.h*s.px:o.add(j*s.nx+i)
        return sorted(o)
    def file(s,k):return DIR+f'{s.name}_{k}.tile'
    def runs(s,ks):   # neighbours in the file are read in one go
        ks=sorted((k for k in ks if not os.path.exists(s.file(k))),key=lambda k:s.off[k]);o=[]
        for k in ks:
            if o and s.off[k]-(s.off[o[-1][-1]]+s.cnt[o[-1][-1]])<65536:o[-1].append(k)
            else:o.append([k])
        return [(s,r) for r in o]
    def read(s,r):
        a=s.off[r[0]];b=s.off[r[-1]]+s.cnt[r[-1]];d=ask(s.u,{'Range':f'bytes={a}-{b-1}'});assert len(d)==b-a
        for k in r:open(s.file(k),'wb').write(d[s.off[k]-a:s.off[k]-a+s.cnt[k]])
        return b-a
    def tile(s,k):
        if k not in s.t:
            f=s.file(k)
            if not os.path.exists(f):s.t[k]=None
            else:
                b=open(f,'rb').read()
                if s.comp in(8,32946):b=zlib.decompress(b)
                elif s.comp not in(1,5) or s.comp==5 and s.pred!=1:raise Exception('comp %d %d'%(s.comp,s.pred))
                if s.comp==5:z=lzw(b,s.tw,s.th,s.en)
                elif s.pred==3:a=np.cumsum(np.frombuffer(b,np.uint8).reshape(s.th,s.tw*4),axis=1,dtype=np.uint8).reshape(s.th,4,s.tw);z=np.ascontiguousarray(a.transpose(0,2,1)).view('>f4')[...,0].astype(np.float32)
                elif s.pred==2:z=np.cumsum(np.frombuffer(b,s.en+'u4').reshape(s.th,s.tw),axis=1,dtype=np.uint32).view('f4').astype(np.float32)
                else:z=np.frombuffer(b,s.en+'f4').reshape(s.th,s.tw).astype(np.float32)
                s.t[k]=np.where((z<-100)|(z>5000),np.nan,z)
        return s.t[k]
def lzw(b,w,h,en):   # a tile is unpacked by the picture library: a small TIFF is written round it
    tags=[(256,4,w),(257,4,h),(258,3,32),(259,3,5),(262,3,1),(273,4,8),(277,3,1),(278,4,h),(279,4,len(b)),(339,3,3)];p=b+b'\0'*(len(b)%2);val=lambda ty,v:struct.pack(en+'I',v) if ty==4 else struct.pack(en+'HH',v,0)
    return np.array(Image.open(io.BytesIO((b'II*\0' if en=='<' else b'MM\0*')+struct.pack(en+'I',8+len(p))+p+struct.pack(en+'H',len(tags))+b''.join(struct.pack(en+'HHI',t,ty,1)+val(ty,v) for t,ty,v in tags)+b'\0'*4)),np.float32)
_c={}
def cog(kind,q):
    if (kind,q) not in _c:u=squares(kind).get(q);_c[kind,q]=Cog(u) if u else None
    return _c[kind,q]
def fetch(kind,cells):
    L=squares(kind);qs=sorted({((e+a)//1000,(n+b)//1000) for e,n in cells for a in(0,127) for b in(0,127)});print(kind,len(L),'squares there,',len(qs),'asked for, none for',[q for q in qs if q not in L])
    with cf.ThreadPoolExecutor(6) as ex:
        C=[c for c in ex.map(lambda q:cog(kind,q),qs) if c];J=[j for c in C for j in c.runs(c.need(cells))];n=sum(len(r) for _,r in J);got=sum(ex.map(lambda j:j[0].read(j[1]),J))
    print('  ',n,'tiles in',len(J),'requests,',round(got/1e6,1),'MB; tile',C[0].tw,'cells, compression',C[0].comp,C[0].pred)
def raster(kind,e0,n1,w,h):   # w x h cells of half a metre, first row in the north
    o=np.full((h,w),np.nan,np.float32)
    for q in{(k,l) for k in range(int(e0//1000),int((e0+w*.5-.01)//1000)+1) for l in range(int((n1-h*.5)//1000),int((n1-.01)//1000)+1)}:
        c=cog(kind,q)
        if not c:continue
        x0=round((c.E0-e0)*2);y0=round((n1-c.N0)*2)
        for j in range(c.ny):
            for i in range(c.nx):
                X=x0+i*c.tw;Y=y0+j*c.th
                if X>=w or Y>=h or X+c.tw<=0 or Y+c.th<=0:continue
                t=c.tile(j*c.nx+i)
                if t is None:continue
                hh=min(c.th,c.h-j*c.th);ww=min(c.tw,c.w-i*c.tw);a,b=max(0,-X),max(0,-Y);d,f=min(ww,w-X),min(hh,h-Y);o[Y+b:Y+f,X+a:X+d]=t[b:f,a:d]
                c.t.pop(j*c.nx+i)
    return o
