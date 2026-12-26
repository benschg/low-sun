# the ranges beyond the pictures, out to 48 km: only what can be seen from somewhere on the road
from load import *;import ctypes,json
from scipy.ndimage import binary_dilation
g=lambda k:cv2.cvtColor(cv2.imread(glob.glob(D+'*-'+k+'-*')[0]),cv2.COLOR_BGR2RGB)
A=np.zeros((1024,1024))
for (x,y),k in {(0,0):'vwm1sk',(1,0):'xsicfu',(0,1):'wb8ho6',(1,1):'1sqgxa'}.items():
    im=g(k)[234:746,244:756].astype(np.float64);A[y*512:y*512+512,x*512:x*512+512]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
CE,CN=2777050,1199500;C=125.;W0,W1,S0,S1=-46000,52000,-40000,42000;nx=int((W1-W0)/C)+1;ny=int((S1-S0)/C)+1
E,N_=np.meshgrid(CE+W0+np.arange(nx)*C,CN+S0+np.arange(ny)*C);y=(E-2.6e6)/1e6;x=(N_-1.2e6)/1e6
l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
lon=l*100/36;lat=np.radians(p*100/36);k=2**9;X=((lon+180)/360*k-269)*512-.5;Y=((1-np.arcsinh(np.tan(lat))/math.pi)/2*k-179)*512-.5
print('px',X.min(),X.max(),Y.min(),Y.max());H=cv2.remap(A.astype(np.float32),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
r2=(E-CE)**2+(N_-CN)**2;Hc=H-r2/(2*6371000)*.87
F=np.fromfile('far12.f32',np.float32).reshape(2369,2369)
L=np.load('line.npz');Q,z=L['Q'],L['z'];see=np.zeros(H.shape,bool);az=np.radians(np.arange(0,360,.06));r=np.r_[np.arange(60,2000,25),np.arange(2000,13000,60),np.arange(13000,58000,90.)]
for i in range(75,9540,320):
    e=Q[i,0]+np.sin(az)[:,None]*r;n=Q[i,1]+np.cos(az)[:,None]*r;a=((e-2762250)/12.5);b=((n-1184700)/12.5);ins=(a>=0)&(b>=0)&(a<2368)&(b<2368);h=np.full(e.shape,-9999.,np.float32)
    h[ins]=F[b[ins].astype(int),a[ins].astype(int)]-(r[None]**2/(2*6371000)*.87*np.ones_like(e))[ins]*0
    q=(e-CE-W0)/C;w=(n-CN-S0)/C;o=~((abs(e-2777050)<13600)&(n-1199500<12350)&(n-1199500>-13300))&(q>=0)&(w>=0)&(q<nx-1)&(w<ny-1);qi=q.round().astype(int).clip(0,nx-1);wi=w.round().astype(int).clip(0,ny-1);h=np.where(o,Hc[wi,qi],h)
    t=(h-z[i]-2.2)/r;m=np.maximum.accumulate(t,1);v=(t>=m-.0012)&o&(h>-5000);see[wi[v],qi[v]]=True
see=binary_dilation(see,np.ones((3,3)),iterations=2);print('seen',see.mean(),see.sum())
lib=ctypes.CDLL('./ray.so');P=ctypes.POINTER(ctypes.c_float);V=np.empty((max(nx,ny),)*2,np.float32);n_=V.shape[0];azs=math.radians(272.);H2=np.ascontiguousarray(Hc,np.float32)
lib.vis(H2.ctypes.data_as(P),nx,ny,ctypes.c_float(C),ctypes.c_double(0),ctypes.c_double(0),ctypes.c_double(C),n_,n_,ctypes.c_float(math.sin(azs)),ctypes.c_float(math.cos(azs)),ctypes.c_float(.11840396830650095/.99297),V.ctypes.data_as(P))
gy,gx=np.gradient(Hc,C);ln=np.sqrt(gx*gx+gy*gy+1)
inb=(abs(E-CE)<13100)&(N_-CN<11900)&(N_-CN>-12800);cell=(see[:-1,:-1]|see[1:,:-1]|see[:-1,1:]|see[1:,1:])&~inb[:-1,:-1];jj,ii=np.nonzero(cell);a=jj*nx+ii;T=np.concatenate([np.c_[a,a+1,a+nx+1],np.c_[a,a+nx+1,a+nx]]);u,inv=np.unique(T,return_inverse=True)
low=np.where(((abs(E-CE)<13800)&(N_-CN<12600)&(N_-CN>-13500)),45,0)
O=np.c_[E.ravel()[u]-CE,N_.ravel()[u]-CN,(Hc-low).ravel()[u],(-gx/ln).ravel()[u],(-gy/ln).ravel()[u],(1/ln).ravel()[u],V[:ny,:nx].ravel()[u]].astype(np.float32)
O.tofile('range_v.f32');inv.astype(np.uint32).tofile('range_i.u32');print('points',len(u),'triangles',len(T),'highest',H.ravel()[u].max())
