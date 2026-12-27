# how much of the sun reaches the slopes one sees from afar, for the roads round Küblis: python far.py [light]. for every light of site/lights.js that has `far`: grey pictures far_19 to far_29 in the folder of that light beside the big pictures of the land (pn_*), whose third colour they stand in for (main.js). the heights are 12.5 m apart, so half the size of the big pictures is enough
import numpy as np,ctypes,math,sys,os,json,subprocess
from PIL import Image
S='/home/claude/schiers/';R=S+'real/';lib=ctypes.CDLL(R+'ray.so');FAR=np.ascontiguousarray(np.fromfile(R+'far12.f32',np.float32).reshape(2369,2369));CE,CN=2777050,1199500;e0,n0=CE-14800,CN-14800;P=ctypes.POINTER(ctypes.c_float)
def vis(ox,oy,step,n,az,el):
    o=np.empty((n,n),np.float32);a,t=math.radians(az),math.tan(math.radians(el));lib.vis(FAR.ctypes.data_as(P),2369,2369,ctypes.c_float(12.5),ctypes.c_double(ox),ctypes.c_double(oy),ctypes.c_double(step),n,n,ctypes.c_float(math.sin(a)),ctypes.c_float(math.cos(a)),ctypes.c_float(t),o.ctypes.data_as(P));return o
# the pictures: left and upper edge, length of a side (relief.py)
T={19:(2774700,1201270,3600),28:(2774700,1203070,3600),29:(CE-5950,CN+5200,4200)}
for half,first in((4800,20),(14400,24)):
    for iy in(0,1):
        for ix in(0,1):T[first+ix+2*iy]=(CE-half+ix*half-half*.02,CN+iy*half+half*.02,half*1.04)
L=json.loads(subprocess.run(['node','--input-type=module','-e',f"import('{S}site/lights.js').then(m=>console.log(JSON.stringify(m.LIGHTS.kueblis)))"],capture_output=True,text=True,check=True).stdout)
for l,o in L.items():
    if not isinstance(o,dict) or 'far' not in o or len(sys.argv)>1 and l!=sys.argv[1]:continue
    d=S+f'site/assets-kueblis/{l}/';os.makedirs(d,exist_ok=True);z=0;n=512
    for i,(x0,y1,Z) in sorted(T.items()):
        s=Z/n;V=vis(x0+s/2-e0,y1-s/2-n0-(n-1)*s,s,n,*o['sun'])[::-1];f=f'{d}far_{i}.jpg';Image.fromarray((V*255+.5).astype(np.uint8)).save(f,quality=88,optimize=True);z+=os.path.getsize(f)
    print(l,o['sun'],'pictures',len(T),'%.2f MB'%(z/1e6))
