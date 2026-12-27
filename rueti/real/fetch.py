# what the survey pictures of the Schiers road lack for the piece from the fork below Buchen to behind Rüti. every file is fetched once and stays in raw/ : python3 fetch.py
# cad_<column>_<row>.png: land register, half a metre a pixel, on the grid of ../../schiers/real/schiers/raw. air_<E>_<N>.png: aerial picture on that grid, 1 m a pixel. near.jpg: the same picture of the corridor alone, half a metre a pixel
# alti.npz, surf.npz: heights of the ground (swissALTI3D) and of what stands on it, bridges, trees and roofs (swissSURFACE3D), every half metre, cut out of the official kilometre squares. z: centimetres above 700 m, first row in the north, E, N: upper left corner
import os,urllib.request,numpy as np
from cog import z,HERE
RAW=HERE+'raw/';BOX=(2773050,1200250,2773750,1201450)
def wms(f,layer,box,w,h,kind):
    if os.path.exists(RAW+f):return
    u='https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=%s&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=%d&HEIGHT=%d&FORMAT=image/%s'%(layer,*box,w,h,kind)
    d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60).read();assert d[:4] in(b'\x89PNG',b'\xff\xd8\xff\xe0',b'\xff\xd8\xff\xe1',b'\xff\xd8\xff\xdb'),d[:300];open(RAW+f,'wb').write(d);print(f,len(d))
for c,r in((-3,4),(-2,4)):e,n=2774700+600*c,1202755-495*r;wms(f'cad_{c}_{r}.png','ch.kantone.cadastralwebmap-farbe',(e,n-495,e+600,n),1200,990,'png')
wms('air_2772300_1199785.png','ch.swisstopo.swissimage',(2772300,1199785,2773500,1200775),1200,990,'png')
wms('near.jpg','ch.swisstopo.swissimage',BOX,1400,2400,'jpeg')
for f,e,n,w,h in(('mouth',2773140,1201330,80,80),('bridge',2773320,1200830,60,50),('finish',2773325,1200560,70,120)):wms(f'close_{f}.jpg','ch.swisstopo.swissimage',(e,n,e+w,n+h),w*10,h*10,'jpeg')   # places that have to be seen closely, a tenth of a metre a pixel. e, n: lower left corner
E,N=np.meshgrid(np.arange(BOX[0]+.25,BOX[2],.5),np.arange(BOX[3]-.25,BOX[1],-.5))
for f,kind,ok in(('alti','swissalti3d',np.ones(E.shape,bool)),('surf','swisssurface3d-raster',np.ones(E.shape,bool))):
    if os.path.exists(RAW+f+'.npz'):continue
    h=z(kind,E,N);assert not np.isnan(h).any();np.savez_compressed(RAW+f+'.npz',z=np.round((h-700)*100).astype(np.uint16),E=BOX[0],N=BOX[3]);print(f,h.min(),h.max(),os.path.getsize(RAW+f+'.npz'))
# the same beyond the northern edge, where the road above the fork swings out of the corridor: only what stands in the way of the eye (sight.py)
if not os.path.exists(RAW+'surf_north.npz'):
    E,N=np.meshgrid(np.arange(2773050.25,2773450,.5),np.arange(1201599.75,1201450,-.5));h=z('swisssurface3d-raster',E,N);assert not np.isnan(h).any();np.savez_compressed(RAW+'surf_north.npz',z=np.round((h-700)*100).astype(np.uint16),E=2773050,N=1201600);print('surf_north',h.min(),h.max())
