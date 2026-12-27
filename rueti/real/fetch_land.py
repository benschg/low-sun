# what the survey of the Schiers road and fetch.py lack for the land round the last kilometre to Rüti, as far as one sees from there: over the river to Jenaz and Pragg-Jenaz. every file is fetched once and stays in raw/ : python3 fetch_land.py
# cad_<column>_<row>.png: land register, on the grid of ../../schiers/real/schiers/raw. veg_<E>_<N>.png: height of the vegetation (forest inventory), 2 m a pixel, name: lower left corner of 2400 x 1980 m
# air_<A to H>.jpg: aerial picture of the lane from the fork to behind the hamlet, a tenth of a metre a pixel (CLOSE: lower left and upper right corner), to read walls and fences from. one of those who checked the course had fetched them already
# gwr_raw.json: the federal register of buildings, without names and addresses: [E, N, category, class, year, period, storeys, ground area, state], the codes as in its catalogue. houses.py makes kinds of them
import os,json,time,urllib.request,urllib.parse
HERE=os.path.dirname(os.path.abspath(__file__))+'/';RAW=HERE+'raw/'
CAD=[(-4,2),(-4,3),(-4,4),(-4,5),(-3,5),(-2,5)];VEG=[(2771200,1198500)]
CLOSE=dict(A=(2773140,1201300,2773260,1201440),B=(2773160,1201160,2773280,1201300),C=(2773160,1201020,2773280,1201160),D=(2773150,1200900,2773290,1201020),E=(2773250,1200780,2773390,1200900),F=(2773280,1200640,2773400,1200780),G=(2773310,1200500,2773430,1200640),H=(2773370,1200380,2773490,1200500))
# the last one lies over houses the register was already asked for (../../schiers/real/schiers/gwr.txt): by them one sees how the kinds were told from the codes
BOX=[(2772300,1201270,2772900,1201765),(2772300,1200775,2772900,1201270),(2772300,1200280,2772900,1200775),(2772300,1199785,2772900,1200280),(2772900,1200775,2773500,1201175),(2773500,1200775,2774100,1201175),(2772900,1200280,2773500,1200775),(2773500,1200280,2774100,1200775),(2772900,1199785,2773500,1200280),(2773500,1199785,2774100,1200280),(2773560,1201175,2773800,1201300)]
def ask(u):time.sleep(.6);return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60).read()
def wms(f,layer,b,w,h,kind='png'):
    if os.path.exists(RAW+f):return
    d=ask('https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=%s&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=%d&HEIGHT=%d&FORMAT=image/%s'%(layer,*b,w,h,kind));assert d[:4]==b'\x89PNG' or d[:2]==b'\xff\xd8',d[:300];open(RAW+f,'wb').write(d);print(f,len(d))
MOST=200
def register(b):   # the answer ends after MOST buildings: then the box is asked for in halves
    q=dict(geometry='%d,%d,%d,%d'%b,geometryType='esriGeometryEnvelope',layers='all:ch.bfs.gebaeude_wohnungs_register',mapExtent='0,0,1,1',imageDisplay='1,1,1',tolerance=0,sr=2056,returnGeometry='false',limit=MOST)
    r=json.loads(ask('https://api3.geo.admin.ch/rest/services/ech/MapServer/identify?'+urllib.parse.urlencode(q)))['results'];print(b,len(r))
    if len(r)<MOST:return r
    e,n=(b[0]+b[2])//2,(b[1]+b[3])//2;return register((b[0],b[1],b[2],n))+register((b[0],n,b[2],b[3])) if b[3]-b[1]>b[2]-b[0] else register((b[0],b[1],e,b[3]))+register((e,b[1],b[2],b[3]))
if __name__=='__main__':
    for c,r in CAD:e,n=2774700+600*c,1202755-495*r;wms(f'cad_{c}_{r}.png','ch.kantone.cadastralwebmap-farbe',(e,n-495,e+600,n),1200,990)
    for e,n in VEG:wms(f'veg_{e}_{n}.png','ch.bafu.landesforstinventar-vegetationshoehenmodell',(e,n,e+2400,n+1980),1200,990)
    for k,b in CLOSE.items():wms(f'air_{k}.jpg','ch.swisstopo.swissimage',b,(b[2]-b[0])*10,(b[3]-b[1])*10,'jpeg')
    if not os.path.exists(RAW+'gwr_raw.json'):
        o={}
        for b in BOX:
            for f in register(b):
                p=f.get('properties') or f['attributes'];e,n=p['gkode'] or p['dkode'],p['gkodn'] or p['dkodn']
                if e:o[p['egid']]=[round(e,1),round(n,1),p['gkat'],p['gklas'],p['gbauj'],p['gbaup'],p['gastw'],p['garea'],p['gstat']]
        open(RAW+'gwr_raw.json','w').write('['+',\n'.join(json.dumps(v,separators=(',',':')) for v in sorted(o.values()))+']\n');print('buildings',len(o))
