# the route of a road, joined from the ways of swissTLM3D, from top to bottom: ROAD=filisur python3 route.py. asks geo.admin.ch, a few seconds
# writes route.json: ways (number, name, kind, surface, length, at which metre it begins) and the joined line. metre 0 is where the course begins, FROM metres below the pass (frame.json)
# frame.json says: NAMES the names of the streets it follows, TOP and BOTTOM its two ends, VIA places it has to pass, FROM and TO which part of the line is kept, LINKS small boxes in which ways without a name are asked for too
import urllib.request,urllib.parse,collections,heapq,math,numpy as np
from spot import *
API='https://api3.geo.admin.ch/rest/services/ech/MapServer/';LAYER='ch.swisstopo.swisstlm3d-strassen'
def ask(u):
    for k in range(3):
        try:return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=30).read())['results']
        except Exception as x:
            if k==2:raise
got={}
for n in FRAME['NAMES']:
    for f in ask(API+f'find?layer={LAYER}&searchText={urllib.parse.quote(n)}&searchField=strassenname&contains=true&returnGeometry=true&geometryFormat=geojson&sr=2056'):got[f['id']]=f
for b in FRAME.get('LINKS',[]):
    for f in ask(API+'identify?geometry=%d,%d,%d,%d&geometryType=esriGeometryEnvelope&layers=all:%s&mapExtent=0,0,1,1&imageDisplay=1,1,1&tolerance=0&sr=2056&returnGeometry=true&geometryFormat=geojson&limit=200'%(*b,LAYER)):got[f['id']]=f
x0,y0,x1,y1=FRAME['BOX'];G=collections.defaultdict(list);key=lambda p:(round(p[0],1),round(p[1],1))
for f in got.values():
    b=f['bbox']
    if b[0]<x0 or b[1]<y0 or b[2]>x1 or b[3]>y1 or f['properties']['objektart'] not in(8,9,10,11,20,21):continue
    for l in f['geometry']['coordinates'] if f['geometry']['type']=='MultiLineString' else [f['geometry']['coordinates']]:
        l=[p[:2] for p in l];m=sum(math.dist(p,q) for p,q in zip(l,l[1:]));G[key(l[0])].append((key(l[-1]),m,l,f));G[key(l[-1])].append((key(l[0]),m,l[::-1],f))
def way(a,b):
    a,b=(min(G,key=lambda p:math.dist(p,e)) for e in(a,b));D={a:0};P={};q=[(0,a)]
    while q:
        d,u=heapq.heappop(q)
        if u==b:break
        if d>D[u]:continue
        for v,m,l,f in G[u]:
            if d+m<D.get(v,1e18):D[v]=d+m;P[v]=(u,m,l,f);heapq.heappush(q,(d+m,v))
    o=[]
    while b!=a:u,m,l,f=P[b];o.append((m,l,f));b=u
    return o[::-1]
W=[];ends=[FRAME['TOP'],*FRAME.get('VIA',[]),FRAME['BOTTOM']]
for a,b in zip(ends,ends[1:]):W+=way(a,b)
L=[];at=0;ways=[]
for m,l,f in W:
    p=f['properties'];ways.append(dict(id=f['id'],name=p['strassenname'],art=p['objektart'],hard=p['belagsart']==100,m=round(m,1),at=round(at-FRAME['FROM'],1)));at+=m;L+=l[1:] if L else l
L=np.array(L);d=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];a,b=FRAME['FROM'],min(FRAME['TO'],d[-1]);cut=lambda s:[np.interp(s,d,L[:,0]),np.interp(s,d,L[:,1])];m=(d>a)&(d<b);L=np.r_[[cut(a)],L[m],[cut(b)]];ways=[w for w in ways if w['at']+w['m']>0 and w['at']<b-a]
json.dump(dict(about='swissTLM3D (swisstopo), ways in order from the pass down. art 9: 6 m road, 10: 4 m road, 11: 3 m road. hard: surface coded as hard. at: metre where the way begins',ways=ways,line=L.round(1).tolist()),open(HERE+'route.json','w'),separators=(',',':'),ensure_ascii=False)
s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];print(NAME,len(ways),'ways,',round(s[-1]),'m of',round(d[-1]),'E %d-%d N %d-%d'%(L[:,0].min(),L[:,0].max(),L[:,1].min(),L[:,1].max()),'longest step between two points %.1f'%np.diff(s).max());last=None
for w in ways:
    k=(w['name'],w['art'],w['hard'])
    if k!=last:print('  ',w['at'],*k);last=k
