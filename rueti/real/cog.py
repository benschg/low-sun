# reads small windows of swisstopo's 0.5 m height models out of the kilometre squares by range requests (cloud-optimised GeoTIFF, first level only). what has been read stays in cog/, which is not kept in git
import struct,zlib,urllib.request,json,os,math,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
B='https://data.geo.admin.ch/'
def get(u,a,n):
    f=HERE+'cog/%s_%d_%d'%(u.split('/')[-1],a,n)
    if os.path.exists(f):return open(f,'rb').read()
    w=HERE+'cog/'+u.split('/')[-1]                # the whole square, if somebody has it already
    if os.path.exists(w):
        with open(w,'rb') as q:q.seek(a);return q.read(n)
    d=urllib.request.urlopen(urllib.request.Request(u,headers={'Range':'bytes=%d-%d'%(a,a+n-1),'User-Agent':'python'}),timeout=30).read();open(f,'wb').write(d);return d
class Cog:
    def __init__(s,u):
        s.u=u;h=get(u,0,65536);en='<' if h[:2]==b'II' else '>';s.en=en;assert struct.unpack(en+'H',h[2:4])[0]==42
        o=struct.unpack(en+'I',h[4:8])[0];n=struct.unpack(en+'H',h[o:o+2])[0];T={}
        sz={1:1,2:1,3:2,4:4,5:8,12:8,16:8,11:4};fm={1:'B',2:'c',3:'H',4:'I',12:'d',16:'Q',11:'f'}
        for i in range(n):
            t,ty,c,v=struct.unpack(en+'HHII',h[o+2+12*i:o+14+12*i]);L=sz.get(ty,1)*c
            if ty not in fm:continue
            if L<=4:b=h[o+10+12*i:o+14+12*i][:L]
            else:b=h[v:v+L] if v+L<=len(h) else get(u,v,L)
            T[t]=struct.unpack(en+str(c)+fm[ty],b)
        s.T=T;s.w,s.h=T[256][0],T[257][0];s.tw,s.th=T[322][0],T[323][0];s.off,s.cnt=T[324],T[325];s.comp=T[259][0];s.pred=T.get(317,(1,))[0];s.bits=T[258][0]
        s.px=T[33550][0];s.E0,s.N0=T[33922][3],T[33922][4];s.t={}
    def tile(s,i,j):
        k=j*((s.w+s.tw-1)//s.tw)+i
        if k not in s.t:
            b=get(s.u,s.off[k],s.cnt[k])
            if s.comp in(8,32946):b=zlib.decompress(b)
            elif s.comp==5:b=lzw(b)
            elif s.comp!=1:raise Exception('comp %d'%s.comp)
            if s.pred==3:
                a=np.frombuffer(b,np.uint8).reshape(s.th,s.tw*4);a=np.cumsum(a,axis=1,dtype=np.uint8).reshape(s.th,4,s.tw);a=np.ascontiguousarray(a.transpose(0,2,1));z=a.view('>f4')[...,0].astype(float)
            elif s.pred==2:
                a=np.frombuffer(b,s.en+'u4').reshape(s.th,s.tw);z=np.cumsum(a,axis=1,dtype=np.uint32).view('f4').astype(float)
            else:z=np.frombuffer(b,s.en+'f4').reshape(s.th,s.tw).astype(float)
            s.t[k]=z
        return s.t[k]
    def at(s,E,N):
        x=np.floor((np.asarray(E)-s.E0)/s.px).astype(int);y=np.floor((s.N0-np.asarray(N))/s.px).astype(int);o=np.full(x.shape,np.nan)
        for i in np.unique(np.c_[x//s.tw,y//s.th].reshape(-1,2),axis=0):
            if i[0]<0 or i[1]<0 or i[0]*s.tw>=s.w or i[1]*s.th>=s.h:continue
            m=(x//s.tw==i[0])&(y//s.th==i[1]);o[m]=s.tile(*i)[y[m]-i[1]*s.th,x[m]-i[0]*s.tw]
        return o
def lzw(b):
    out=bytearray();tab=[bytes([i]) for i in range(256)]+[b'',b''];w=9;buf=0;nb=0;prev=None
    for c in b:
        buf=(buf<<8)|c;nb+=8
        while nb>=w:
            k=(buf>>(nb-w))&((1<<w)-1);nb-=w;buf&=(1<<nb)-1
            if k==256:tab=tab[:258];w=9;prev=None;continue
            if k==257:return bytes(out)
            if prev is None:e=tab[k]
            else:
                e=tab[k] if k<len(tab) else prev+prev[:1];tab.append(prev+e[:1])
                if len(tab)>=(1<<w)-1 and w<12:w+=1
            out+=e;prev=e
    return bytes(out)
def lonlat(e,n):
    y=(e-2.6e6)/1e6;x=(n-1.2e6)/1e6;l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,p*100/36
_i={}
def model(kind,ke,kn):   # kind swissalti3d or swisssurface3d-raster, km tile; newest year
    if (kind,ke,kn) in _i:return _i[kind,ke,kn]
    f=HERE+'cog/stac_%s_%d_%d.json'%(kind,ke,kn)
    if not os.path.exists(f):
        a=lonlat(ke*1000+450.,kn*1000+450.);b=lonlat(ke*1000+550.,kn*1000+550.)
        d=urllib.request.urlopen(B+'api/stac/v0.9/collections/ch.swisstopo.%s/items?bbox=%.5f,%.5f,%.5f,%.5f&limit=20'%(kind,a[0],a[1],b[0],b[1]),timeout=25).read();open(f,'wb').write(d)
    u=sorted(a['href'] for q in json.load(open(f))['features'] for a in q['assets'].values() if a['href'].endswith('_0.5_2056_5728.tif') and '%d-%d'%(ke,kn) in a['href'])
    _i[kind,ke,kn]=Cog(u[-1]);return _i[kind,ke,kn]
def z(kind,E,N):
    E=np.asarray(E,float);N=np.asarray(N,float);o=np.full(E.shape,np.nan);a=(E//1000).astype(int);b=(N//1000).astype(int)
    for ke,kn in {(int(p),int(q)) for p,q in zip(a.ravel(),b.ravel())}:
        m=(a==ke)&(b==kn);o[m]=model(kind,ke,kn).at(E[m],N[m])
    return o
