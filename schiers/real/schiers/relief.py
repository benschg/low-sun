# the near aerial picture of the slope between the fork and Schiers, layer 29 of the land pictures: 4.2 km from the lower left corner E 2771100, N 1200500, with the midday sun taken out, and beside it which way the ground faces and how much of the evening sun reaches it. like the layers 19 and 28 of ../relief.py
import ctypes
from load import *
from scipy.ndimage import gaussian_filter as GF
from PIL import Image
LAY,X0,Y1,Z,n=29,2771100,1204700,4200,1024;OUT=HERE+'../../site/assets-kueblis/';lib=ctypes.CDLL(UP+'ray.so');s=Z/n
FAR=np.fromfile(UP+'far12.f32',np.float32).reshape(2369,2369);C=12.5;e0,n0=2762250,1184700
def vis(h,cell,ox,oy,step,n):
    o=np.empty((n,n),np.float32);h=np.ascontiguousarray(h,np.float32);P=ctypes.POINTER(ctypes.c_float);a=math.radians(272.);lib.vis(h.ctypes.data_as(P),h.shape[1],h.shape[0],ctypes.c_float(cell),ctypes.c_double(ox),ctypes.c_double(oy),ctypes.c_double(step),n,n,ctypes.c_float(math.sin(a)),ctypes.c_float(math.cos(a)),ctypes.c_float(.11840396830650095/math.hypot(.5114150437472745,.8511375642739817)),o.ctypes.data_as(P));return o
# the wider pictures as the game has them (layers 20 to 23 with 4.9 m a point, 24 to 27 with 14.7 m beyond them): where the near one has a hole, and to match its colours. in the light of the pictures, not of the eye
def level(first,o,z,E,N):
    r=np.zeros(E.shape+(3,),np.float32);qx=E-2777050;qy=N-1199500
    for k in range(4):
        im=np.asarray(Image.open(OUT+f'pd_{first+k}.jpg').convert('RGB')).astype(np.float32)/255;ix,iy=k%2,k//2;m=((qx>0)==(ix==1))&((qy>0)==(iy==1));u=(qx-(ix*o-o*1.02))/z*im.shape[1]-.5;v=im.shape[0]-(qy-(iy*o-o*1.02))/z*im.shape[0]-.5;r[m]=cv2.remap(im,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[m]
    return np.clip(r,0,1)**2.2
def wide(E,N):k=np.clip((4780-np.maximum(abs(E-2777050),abs(N-1199500)))/200,0,1)[...,None];return level(20,4800,4992,E,N)*k+level(24,14400,14976,E,N)*(1-k)
E,N=np.meshgrid(X0+(np.arange(n)+.5)*s,Y1-(np.arange(n)+.5)*s);W_=wide(E,N)
a=np.asarray(air())[TOP-Y1:TOP-Y1+Z,X0-E0:X0-E0+Z].astype(np.float32)/255;hole=cv2.dilate((a.sum(2)<.02).astype(np.uint8),np.ones((9,9)))>0;sw=GF((~hole).astype(np.float32),6)*(~hole);L=a**2.2
near=np.fromfile(HERE+'near.f32',np.float32).reshape(2100,2400);h=cv2.remap(near,np.float32((E-2771100)/2.5),np.float32((N-1199500)/2.5),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# down to the size of the layer, and the sun of the photograph out of it: as ../relief.py does for the wide ones
sw=cv2.resize(sw,(n,n),interpolation=cv2.INTER_AREA);L=cv2.resize(L,(n,n),interpolation=cv2.INTER_AREA)
gy,gx=np.gradient(h,s);nx,ny=-gx,gy;l=np.sqrt(nx*nx+ny*ny+1);nx,ny,nz=nx/l,ny/l,1/l;hs=GF(h,1.2);gy,gx=np.gradient(hs,s);mx,my=-gx,gy;q=np.sqrt(mx*mx+my*my+1);mx,my,mz=mx/q,my/q,1/q
lum=L@np.float32([.2126,.7152,.0722]);ok=(sw>.99)&(L[...,1]>L[...,2]*1.35)&(lum>.035);M=np.c_[np.ones(ok.sum()),mx[ok],my[ok],mz[ok]];c,*_=np.linalg.lstsq(M,lum[ok],rcond=None);print('sun of the photograph: azimuth %.0f'%(math.degrees(math.atan2(c[1],c[2]))%360),c.round(3))
k=np.clip((c[0]+mx*c[1]+my*c[2]+mz*c[3])/(c[0]+c[3]),.55,1.4)**.7;L=L/k[...,None]
r=np.median(W_[sw>.99],0)/np.median(L[sw>.99],0);print('to the colours of the wide picture',r.round(2));L=L*r*sw[...,None]+W_*(1-sw[...,None]);L=np.clip(L,0,1);L=np.clip(L+(L-GF(L,(2,2,0)))*.35,0,1);m=L@np.float32([.2126,.7152,.0722]);L=np.clip(m[...,None]+(L-m[...,None])*1.1,0,1)
V=vis(FAR,C,X0+s/2-e0,Y1-s/2-n0-(n-1)*s,s,n)[::-1]
Image.fromarray((L**(1/2.2)*255+.5).astype(np.uint8)).save(OUT+f'pd_{LAY}.jpg',quality=86,subsampling=0,optimize=True);Image.fromarray((np.stack([nx*.5+.5,ny*.5+.5,V],-1)*255+.5).clip(0,255).astype(np.uint8)).save(OUT+f'pn_{LAY}.jpg',quality=88,subsampling=0,optimize=True)
print([os.path.getsize(OUT+f'p{t}_{LAY}.jpg')//1024 for t in'dn'],'kB')
