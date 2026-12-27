# the road from Buchen down to Schiers seen from close by: the aerial picture at a tenth of a metre, to see which edges have a white line (python3 close.py)
# raw/near_<E>_<N>.jpg: 150 m squares, name = lower left corner / 150. each is fetched once and stays
import os,time,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__))+'/';K=150
Q=open(HERE+'close.txt').read().split()
for q in Q:
    f=f'{HERE}raw/near_{q}.jpg'
    if os.path.exists(f):continue
    e,n=(int(v)*K for v in q.split('_'))
    u=f'https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ch.swisstopo.swissimage&STYLES=&CRS=EPSG:2056&BBOX={e},{n},{e+K},{n+K}&WIDTH={K*10}&HEIGHT={K*10}&FORMAT=image/jpeg'
    d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60).read();assert d[:3]==b'\xff\xd8\xff',d[:300]
    open(f,'wb').write(d);print(q,len(d),flush=True);time.sleep(.5)
