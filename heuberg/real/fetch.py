# fetches the survey data of the road from the Fideriser Heuberge down to the valley: python3 fetch.py [fine] [heights]. every file is asked for once and stays, at most four requests at a time
# raw/cad_<E>_<N>.png: land register (ch.kantone.cadastralwebmap-farbe), half a metre a pixel. raw/air_<E>_<N>.jpg: aerial picture (ch.swisstopo.swissimage), half a metre a pixel. both 500 x 500 m, E and N: lower left corner. all cells that come within 300 m of the road
# fine/air_<E>_<N>.jpg: the aerial picture once more, a fifth of a metre a pixel, 200 x 200 m, all cells within 25 m of the road: for its edges, its surface and what stands beside it. with the word fine. not kept in git, 20 MB
# cog/: windows of the height models with a cell of half a metre, swissALTI3D (the ground) and swissSURFACE3D raster (with everything that stands on it: bridges, trees, roofs), cut out of the official kilometre squares by range requests (cog.py). with the word heights. not kept in git, 212 MB
import os,sys,json,urllib.request,concurrent.futures as cf,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/';RAW=HERE+'raw/'
P=np.array(json.load(open(HERE+'route.json'))['line']);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];S=np.arange(0,s[-1],5.);Q=np.c_[np.interp(S,s,P[:,0]),np.interp(S,s,P[:,1])]
def cells(c,reach):   # the squares of c metres that come within reach metres of the road
    o=[]
    for e in range(int((Q[:,0].min()-reach)//c),int((Q[:,0].max()+reach)//c)+1):
        for n in range(int((Q[:,1].min()-reach)//c),int((Q[:,1].max()+reach)//c)+1):
            dx=np.maximum(0,np.maximum(e*c-Q[:,0],Q[:,0]-(e+1)*c));dy=np.maximum(0,np.maximum(n*c-Q[:,1],Q[:,1]-(n+1)*c))
            if np.hypot(dx,dy).min()<reach:o.append((e*c,n*c))
    return o
def wms(job):
    f,layer,box,w,h,kind=job;f=RAW+f
    if os.path.exists(f):return 0
    u='https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=%s&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=%d&HEIGHT=%d&FORMAT=image/%s'%(layer,*box,w,h,kind)
    for k in range(3):
        try:d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60).read();break
        except Exception as x:
            if k==2:raise
    assert d[:3] in(b'\x89PN',b'\xff\xd8\xff'),d[:300];open(f,'wb').write(d);return len(d)
if __name__=='__main__':
    C=cells(500,300);jobs=[(f'cad_{e}_{n}.png','ch.kantone.cadastralwebmap-farbe',(e,n,e+500,n+500),1000,1000,'png') for e,n in C]+[(f'air_{e}_{n}.jpg','ch.swisstopo.swissimage',(e,n,e+500,n+500),1000,1000,'jpeg') for e,n in C]
    with cf.ThreadPoolExecutor(4) as ex:got=list(ex.map(wms,jobs))
    if 'fine' in sys.argv:
        os.makedirs(RAW+'../fine',exist_ok=True);F=cells(200,25)
        with cf.ThreadPoolExecutor(4) as ex:g=list(ex.map(wms,[(f'../fine/air_{e}_{n}.jpg','ch.swisstopo.swissimage',(e,n,e+200,n+200),1000,1000,'jpeg') for e,n in F]))
        print(len(F),'fine cells,',round(sum(g)/1e6,1),'MB')
    print(len(C),'cells,',sum(g>0 for g in got),'pictures fetched,',round(sum(got)/1e6,1),'MB')
    if 'heights' in sys.argv:
        from cog import fetch
        for kind in('swissalti3d','swisssurface3d-raster'):fetch(kind,cells(128,300))
