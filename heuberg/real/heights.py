# the heights round the road for the builder of the world, and the mountains on the horizon: python3 heights.py. half a minute. the rasters are not in git
# near.f32: 2080 x 4000 cells of 2.5 m from the lower left corner E 2772500, N 1191200, rows northward (NEAR in k2/place.mjs). within some 300 m of the road from the ground model at half a metre, beyond from the tiles at 3.3 m
# far12.f32: 2369 x 2369 cells of 12.5 m round the origin of this world, from E 2760200, N 1181450
# range_v.f32, range_i.u32: the ranges beyond, out to 48 km, as far as they can be seen from the road: E, N less the origin, height with the curve of the earth taken off, which way they face, how much of the evening sun reaches them. as k/real/range.py makes them for Küblis
import ctypes,subprocess,sys
from way import *
from scipy.ndimage import distance_transform_edt,gaussian_filter,binary_dilation
OE_,ON_=FRAME['OE'],FRAME['ON'];UP=HERE+'../../k/real/';NW,NH,NC=2080,4000,2.5;FE,FN,FS,FC=OE_-14800,ON_-14800,2369,12.5
SUN=math.radians((math.degrees(math.atan2(.5114150437472745,.8511375642739817))-FRAME['TURN'])%360);TANEL=.11840396830650095/math.hypot(.5114150437472745,.8511375642739817)   # where the sun of these worlds stands on the compass, and how steep its light falls
def lonlat(e,n):
    y=(e-2.6e6)/1e6;x=(n-1.2e6)/1e6;l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3;return l*100/36,np.radians(p*100/36)
def tiles(z,E,N):   # heights of the tiles of one zoom at places, not a number where there is no tile
    F=glob.glob(HERE+f'land/z{z}_*.webp');K=[tuple(map(int,os.path.basename(f)[:-5].split('_')[1:])) for f in F];x0,y0=min(k[0] for k in K),min(k[1] for k in K);w,h=max(k[0] for k in K)-x0+1,max(k[1] for k in K)-y0+1;A=np.full((h*512,w*512),np.nan,np.float32)
    for f,(x,y) in zip(F,K):a=cv2.imread(f)[...,::-1].astype(np.float32);A[(y-y0)*512:(y-y0+1)*512,(x-x0)*512:(x-x0+1)*512]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return warp(A,z,x0,y0,E,N)
def warp(A,z,x0,y0,E,N):
    lo,la=lonlat(E,N);k=2.**z;X=((lo+180)/360*k-x0)*512-.5;Y=((1-np.arcsinh(np.tan(la))/math.pi)/2*k-y0)*512-.5;return cv2.remap(A,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=np.nan)
def ray():
    f='/tmp/low-sun-ray.so' if not os.path.exists(UP+'ray.so') else UP+'ray.so'
    if not os.path.exists(f):subprocess.run(['cc','-O3','-shared','-fPIC','-o',f,UP+'ray.c','-lm'],check=True)
    return ctypes.CDLL(f)
def vis(h,cell,ox,oy,step,n):   # how much of the evening sun reaches the points of a square net, from its lower left corner ox, oy (metres in the raster h)
    h=np.ascontiguousarray(h,np.float32);P=ctypes.POINTER(ctypes.c_float);o=np.empty((n,n),np.float32);ray().vis(h.ctypes.data_as(P),h.shape[1],h.shape[0],ctypes.c_float(cell),ctypes.c_double(ox),ctypes.c_double(oy),ctypes.c_double(step),n,n,ctypes.c_float(math.sin(SUN)),ctypes.c_float(math.cos(SUN)),ctypes.c_float(TANEL),o.ctypes.data_as(P));return o
near=lambda:np.fromfile(HERE+'near.f32',np.float32).reshape(NH,NW);far=lambda:np.fromfile(HERE+'far12.f32',np.float32).reshape(FS,FS)
def do_far():
    E,N=np.meshgrid(FE+np.arange(FS)*FC,FN+np.arange(FS)*FC);h=tiles(12,E,N);bad=np.isnan(h);print('far: without a tile',bad.mean())
    if bad.any():   # the coarser tiles of the road to Küblis
        lo=warp(np.load(UP+'t11.npy').astype(np.float32),11,1078,720,E,N);print('still nothing',(bad&np.isnan(lo)).mean());w=gaussian_filter(cv2.erode((~bad).astype(np.uint8),np.ones((25,25)),borderValue=1).astype(np.float32),8);h=np.where(bad,lo,np.where(np.isnan(lo),h,np.nan_to_num(h)*w+np.nan_to_num(lo)*(1-w)))
        if np.isnan(h).any():i=distance_transform_edt(np.isnan(h),return_distances=False,return_indices=True);h=h[tuple(i)]
    h.astype(np.float32).tofile(HERE+'far12.f32');print('far',h.min().round(),h.max().round());o=np.fromfile(UP+'far12.f32',np.float32).reshape(FS,FS);a=round((2762250-FE)/FC);e=(2762250-FE)/FC-a;print('against that of Küblis',np.percentile(cv2.remap(h.astype(np.float32),*np.meshgrid(np.arange(200,1800,7,np.float32)+a+e,np.arange(0,1700,7,np.float32)+(1184700-FN)/FC),cv2.INTER_LINEAR)-o[0:1700:7,200:1800:7],[1,50,99]).round(1))
def do_near():
    E,N=np.meshgrid(X0+np.arange(NW)*NC,Y0+np.arange(NH)*NC);h=tiles(14,E,N);bad=np.isnan(h);print('near: without a tile',bad.mean(),'' if not bad.any() else (E[bad].min(),E[bad].max(),N[bad].min(),N[bad].max()))
    if bad.any():F=far();g=cv2.remap(F,np.float32((E-FE)/FC),np.float32((N-FN)/FC),cv2.INTER_CUBIC);w=gaussian_filter(1-cv2.dilate(bad.astype(np.uint8),np.ones((41,41)),borderValue=0).astype(np.float32),9);w[bad]=0;h=np.where(bad,g,np.nan_to_num(h)*w+g*(1-w))
    # the mean of the ground model over each cell, where it was read. rows of that run southward
    G=heights('ground');q=np.full((NH,NW),np.nan,np.float32);i0=round((E0-X0)/NC);n=round(WM/NC)
    for j in range(1,round(HM/NC)):
        y=round((TOP-(Y0+(round((TOP-HM-Y0)/NC)+j)*NC))*2);a=np.array(G[max(0,y-2):y+3,:]);m=a.mean(0);c=np.convolve(np.nan_to_num(m),np.ones(5)/5,'same');b=np.convolve(np.isfinite(m).astype(float),np.ones(5)/5,'same');c[b<.99]=np.nan;q[round((TOP-HM-Y0)/NC)+j,i0:i0+n]=c[(np.arange(n)*NC*2).astype(int)]
    ok=np.isfinite(q);w=np.clip((distance_transform_edt(ok)-1)/16,0,1);w=w*w*(3-2*w);print('fine against coarse',np.percentile((q-h)[w>.9],[1,5,50,95,99]).round(2),'share of fine cells',ok.mean().round(3));h=np.where(ok,np.nan_to_num(q)*w+h*(1-w),h);h.astype(np.float32).tofile(HERE+'near.f32');print('near',h.min().round(),h.max().round())
    g=cv2.remap(h.astype(np.float32),np.float32((WAY[:,:1]-X0)/NC),np.float32((WAY[:,1:]-Y0)/NC),cv2.INTER_LINEAR)[:,0]-ZW;print('ground less the course, on its middle',np.percentile(g,[1,5,50,95,99]).round(2),'worst',[(int(s),round(float(g[s]),1)) for s in np.argsort(-abs(g))[:200:20]])
def beyond():   # the land out to 48 km in cells of 125 m: E, N, heights less the curve of the earth, heights, size of a cell, how far west and south of the origin it begins, how many cells
    A=np.zeros((1024,1024),np.float32);D=HERE+'../../schiers/real/raw-kueblis/'
    for (x,y),k in {(0,0):'vwm1sk',(1,0):'xsicfu',(0,1):'wb8ho6',(1,1):'1sqgxa'}.items():
        im=cv2.imread(glob.glob(D+'*-'+k+'-*')[0])[234:746,244:756,::-1].astype(np.float32);A[y*512:y*512+512,x*512:x*512+512]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
    C=125.;W0,W1,S0,S1=-44250,52000,-35375,42000;nx=int((W1-W0)/C)+1;ny=int((S1-S0)/C)+1;E,N=np.meshgrid(OE_+W0+np.arange(nx)*C,ON_+S0+np.arange(ny)*C);lo,la=lonlat(E,N);k=2.**9;X=((lo+180)/360*k-269)*512-.5;Y=((1-np.arcsinh(np.tan(la))/math.pi)/2*k-179)*512-.5;print('range: the tiles hold',X.min().round(),X.max().round(),Y.min().round(),Y.max().round(),'of 0 to 1023')
    H=cv2.remap(A,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return E,N,H-((E-OE_)**2+(N-ON_)**2)/(2*6371000)*.87,H,C,W0,S0,nx,ny
def do_range():   # as k/real/range.py
    E,N,Hc,H,C,W0,S0,nx,ny=beyond();F=far();see=np.zeros(H.shape,bool);az=np.radians(np.arange(0,360,.06));r=np.r_[np.arange(60,2000,25),np.arange(2000,13000,60),np.arange(13000,58000,90.)];IN=13300
    for i in range(0,len(WAY),320):
        e=WAY[i,0]+np.sin(az)[:,None]*r;n=WAY[i,1]+np.cos(az)[:,None]*r;a=(e-FE)/FC;b=(n-FN)/FC;ins=(a>=0)&(b>=0)&(a<FS-1)&(b<FS-1);h=np.full(e.shape,-9999.,np.float32);h[ins]=F[b[ins].astype(int),a[ins].astype(int)];q=(e-OE_-W0)/C;w=(n-ON_-S0)/C;o=~((abs(e-OE_)<IN)&(abs(n-ON_)<IN))&(q>=0)&(w>=0)&(q<nx-1)&(w<ny-1);qi=q.round().astype(int).clip(0,nx-1);wi=w.round().astype(int).clip(0,ny-1);h=np.where(o,Hc[wi,qi],h);t=(h-ZW[i]-2.2)/r;m=np.maximum.accumulate(t,1);v=(t>=m-.0012)&o&(h>-5000);see[wi[v],qi[v]]=True
    see=binary_dilation(see,np.ones((3,3)),iterations=2);n_=max(nx,ny);V=vis(Hc,C,0,0,C,n_);gy,gx=np.gradient(Hc,C);ln=np.sqrt(gx*gx+gy*gy+1);inb=(abs(E-OE_)<IN-500)&(abs(N-ON_)<IN-500);cell=(see[:-1,:-1]|see[1:,:-1]|see[:-1,1:]|see[1:,1:])&~inb[:-1,:-1];jj,ii=np.nonzero(cell);a=jj*nx+ii;T=np.concatenate([np.c_[a,a+1,a+nx+1],np.c_[a,a+nx+1,a+nx]]);u,inv=np.unique(T,return_inverse=True);low=np.where((abs(E-OE_)<IN+200)&(abs(N-ON_)<IN+200),45,0)
    O=np.c_[E.ravel()[u]-OE_,N.ravel()[u]-ON_,(Hc-low).ravel()[u],(-gx/ln).ravel()[u],(-gy/ln).ravel()[u],(1/ln).ravel()[u],V[:ny,:nx].ravel()[u]].astype(np.float32);O.tofile(HERE+'range_v.f32');inv.astype(np.uint32).tofile(HERE+'range_i.u32');print('range: points',len(u),'triangles',len(T),'highest',H.ravel()[u].max().round())
def reach():   # how much of the sun that is set (SUN, TANEL) gets to each point of range_v.f32
    O=np.fromfile(HERE+'range_v.f32',np.float32).reshape(-1,7);_,_,Hc,_,C,W0,S0,nx,ny=beyond();V=vis(Hc,C,0,0,C,max(nx,ny));return V[((O[:,1]-S0)/C).round().astype(int),((O[:,0]-W0)/C).round().astype(int)]
if __name__=='__main__':
    for k in sys.argv[1:] or['far','near','range']:globals()['do_'+k]()
