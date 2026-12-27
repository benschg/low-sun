# fetches what lies round the road, beyond the 300 m of fetch.py, and what is seen from it: python3 fetch_land.py [maps] [near]. every file is asked for once and stays, at most four requests at a time
# in git (raw/, small, as they were on 27 December 2026):
#   gwr.json: the building register (ch.bfs.gebaeude_wohnungs_register): [E, N, category, class, year, period, ground area, storeys, status], in the codes of the register, no addresses
#   ways.json: streets, tracks and paths of swissTLM3D within 1500 m of the road: [kind, surface, name, number, line]. kinds: 9 a street of 6 m, 10 of 4 m, 11 of 3 m, 15 a track of 2 m, 16 a path of 1 m; surface 100 hard, 200 not
#   tlm.json: streams and lakes, ski lifts and railway of swissTLM3D. use.json: what every field is used for (ch.blw.landwirtschaftliche-nutzungsflaechen), a code and its outline. moor.json: fens and dry meadows of the federal inventories
# not in git (land/, 95 MB):
#   cad_<E>_<N>_<w>_<h>.png: land register, half a metre a pixel, air_...jpg: aerial picture, a metre a pixel: the squares of 500 m within 1500 m of the road that fetch.py does not have, joined to few large pictures. E, N: lower left corner, w, h: metres
#   veg.png: height of the vegetation (national forest inventory), 2 m a pixel. mix.png: share of needle trees. wood.png: woods of swissTLM3D. tlm.png: its map. all from E0-300, N 1191200, 5200 x 10000 m, at the metres a pixel written beside them below
#   air_mid.jpg, air_wide.jpg: aerial picture of 9.6 km and 28.8 km round the origin of the world, 1960 pixels each. z14_, z12_<x>_<y>.webp: heights (tiles.mapterhorn.com)
#   with the word maps: lk10_<n>.png, the official map 1:10 000, a metre a pixel, to look at. with the word near: near/air_<E>_<N>.jpg, the aerial picture at a tenth of a metre, 100 x 100 m, for the places of NEAR
import os,sys,json,math,shutil,urllib.request,concurrent.futures as cf,numpy as np
from fetch import cells,HERE
RAW=HERE+'raw/';LAND=HERE+'land/';BOX=(2772500,1191200,2777700,1201200)          # everything that is asked for as one picture: E, N of the lower left corner, E, N of the upper right one
def ask(u):
    for k in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=90).read()
        except Exception as x:
            if k==2:raise
def wms(job):
    f,layer,box,w,h,kind=job
    if os.path.exists(f):return 0
    d=ask('https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=%s&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=%d&HEIGHT=%d&FORMAT=image/%s'%(layer,*box,w,h,kind));assert d[:3] in(b'\x89PN',b'\xff\xd8\xff'),(f,d[:300]);open(f,'wb').write(d);return len(d)
def blocks(miss,most=5):   # joins squares to rectangles, the largest first
    miss=set(miss);o=[]
    while miss:
        b=None
        for e,n in miss:
            wmax=most
            for h in range(1,most+1):
                w=0
                while w<wmax and (e+w*500,n+(h-1)*500) in miss:w+=1
                wmax=w
                if not w:break
                if b is None or w*h>b[0]:b=(w*h,e,n,w,h)
        _,e,n,w,h=b;o.append((e,n,w*500,h*500));miss-={(e+i*500,n+j*500) for i in range(w) for j in range(h)}
    return o
def features(layer,box,keep):   # all shapes of a layer in a box, two hundred at a time, each once
    o={};q=[(box[0]+i*(box[2]-box[0])/2,box[1]+j*(box[3]-box[1])/4,box[0]+(i+1)*(box[2]-box[0])/2,box[1]+(j+1)*(box[3]-box[1])/4) for i in(0,1) for j in range(4)]
    def one(b):
        r=[]
        for k in range(40):
            d=json.loads(ask('https://api3.geo.admin.ch/rest/services/ech/MapServer/identify?geometry=%d,%d,%d,%d&geometryType=esriGeometryEnvelope&layers=all:%s&mapExtent=0,0,1,1&imageDisplay=1,1,1&tolerance=0&sr=2056&returnGeometry=true&geometryFormat=geojson&limit=200&offset=%d'%(*b,layer,k*200)))['results'];r+=d
            if len(d)<200:return r
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(one,q):
            for f in r:o[str(f.get('featureId',f.get('id')))]=keep(f)
    return [v for v in o.values() if v]
R1=lambda c:[R1(q) for q in c] if isinstance(c[0],(list,tuple)) else [round(v,1) for v in c[:2]]
def data():
    def save(n,f):
        if not os.path.exists(RAW+n):v=f();json.dump(v,open(RAW+n,'w'),separators=(',',':'));print(n,len(v) if isinstance(v,list) else {k:len(q) for k,q in v.items()})
    P='ch.swisstopo.swisstlm3d-';g=lambda f:R1(f['geometry']['coordinates']);p=lambda f,*k:[f['properties'].get(q) for q in k]
    save('gwr.json',lambda:features('ch.bfs.gebaeude_wohnungs_register',BOX,lambda f:[round(v,1) for v in f['geometry']['coordinates'][:2]]+p(f,'gkat','gklas','gbauj','gbaup','garea','gastw','gstat')))
    save('tlm.json',lambda:{'water':features(P+'gewaessernetz',BOX,lambda f:p(f,'objektart','name')+[g(f)]),'lifts':features(P+'uebrigerverkehr',BOX,lambda f:p(f,'objektart','name')+[g(f)]),'rail':features(P+'eisenbahnnetz',BOX,lambda f:p(f,'objektart','verkehrsmittel')+[g(f)])})
    def ways():
        from way import TW;o=[]
        for k,q,n,i,L in features(P+'strassen',BOX,lambda f:p(f,'objektart','belagsart','strassenname')+[f['id'],f['geometry']['coordinates'] if f['geometry']['type']=='MultiLineString' else [f['geometry']['coordinates']]]):o+=[[k,q,n,i,R1(l)] for l in L if TW.query(np.array(l)[:,:2])[0].min()<1500]
        return o
    save('ways.json',ways)
    save('moor.json',lambda:{'fen':features('ch.bafu.bundesinventare-flachmoore',BOX,lambda f:p(f,'name')+[g(f)]),'dry':features('ch.bafu.bundesinventare-trockenwiesen_trockenweiden',BOX,lambda f:p(f,'name')+[g(f)])})
    save('wires.json',lambda:features('ch.bfe.elektrische-anlagen_ueber_36',BOX,lambda f:[f['geometry']['type'],{k:v for k,v in f['properties'].items() if k in('bezeichnung','spannung','stromnetztyp','anlagetyp','typ','label','nennspannung','voltage')} or sorted(f['properties'])[:12],g(f)]))
    save('use.json',lambda:features('ch.blw.landwirtschaftliche-nutzungsflaechen',BOX,lambda f:p(f,'lnf_code','nutzung_de')+[g(f)]))
# places whose picture is wanted as fine as there is one, a tenth of a metre: metres of the course
NEAR=[]
if __name__=='__main__':
    os.makedirs(LAND,exist_ok=True);data();have=set(cells(500,300));B=blocks([c for c in cells(500,1500) if c not in have]);x0,y0,x1,y1=BOX;one=lambda f,l,m,k='png':(LAND+f,l,BOX,round((x1-x0)/m),round((y1-y0)/m),k);OE,ON=2775000,1196250
    J=[(LAND+f'cad_{e}_{n}_{w}_{h}.png','ch.kantone.cadastralwebmap-farbe',(e,n,e+w,n+h),w*2,h*2,'png') for e,n,w,h in B]+[(LAND+f'air_{e}_{n}_{w}_{h}.jpg','ch.swisstopo.swissimage',(e,n,e+w,n+h),w,h,'jpeg') for e,n,w,h in B]
    F='ch.bafu.landesforstinventar-';J+=[one('veg.png',F+'vegetationshoehenmodell',2),one('mix.png',F+'waldmischungsgrad',5),one('wood.png','ch.swisstopo.swisstlm3d-wald',2.5),one('tlm.png','ch.swisstopo.swisstlm3d-karte-farbe',2.5)]
    J+=[(LAND+f'air_{k}.jpg','ch.swisstopo.swissimage',(OE-r,ON-r,OE+r,ON+r),1960,1960,'jpeg') for k,r in(('mid',4800),('wide',14400))]
    if 'maps' in sys.argv:J+=[(LAND+f'lk10_{n}.png','ch.swisstopo.landeskarte-farbe-10',(x0,n,x1,n+2500),x1-x0,2500,'png') for n in range(y0,y1,2500)]
    print(len(B),'blocks of',sum(w*h for _,_,w,h in B)//250000,'squares,',sum(not os.path.exists(j[0]) for j in J),'pictures to fetch')
    with cf.ThreadPoolExecutor(3) as ex:g=list(ex.map(wms,J));print(sum(v>0 for v in g),'pictures,',round(sum(g)/1e6,1),'MB')
    def tile(k):
        z,x,y=k;f=LAND+f'z{z}_{x}_{y}.webp'
        if os.path.exists(f):return 0
        d=ask(f'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp');open(f,'wb').write(d);return len(d)
    Z=[(14,x,y) for x in range(8632,8640) for y in range(5764,5776)]+[(14,8640,y) for y in range(5764,5770)]+[(12,x,y) for x in range(2156,2162) for y in range(1440,1445)]
    with cf.ThreadPoolExecutor(3) as ex:g=list(ex.map(tile,Z));print(sum(v>0 for v in g),'tiles of heights,',round(sum(g)/1e6,1),'MB')
