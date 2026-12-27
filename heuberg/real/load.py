# the pictures of raw/ put together. everything in the Swiss grid (LV95, metres)
import numpy as np,cv2,math,os,glob,json
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
E0,TOP,WM,HM=2774000,1200000,2500,7500           # left edge and top edge of the mosaics, their width and height in metres
R=2;W,H=WM*R,HM*R                                # land register and aerial picture: half a metre a pixel
px=lambda e,n:((np.asarray(e)-E0)*R,(TOP-np.asarray(n))*R)
en=lambda x,y:(E0+x/R,TOP-y/R)
def mosaic(kind):   # RGB. what was not fetched is white in the land register and black in the photograph
    f=HERE+kind+'.npy';L=glob.glob(HERE+f'raw/{kind}_*_*.*')
    if os.path.exists(f) and os.path.getmtime(f)>=max(map(os.path.getmtime,L)):return np.load(f,mmap_mode='r')
    A=np.lib.format.open_memmap(f,mode='w+',dtype=np.uint8,shape=(H,W,3));A[:]=255 if kind=='cad' else 0
    for g in L:
        e,n=map(int,os.path.basename(g).split('.')[0].split('_')[1:3]);x=(e-E0)*R;y=(TOP-n-500)*R;A[y:y+500*R,x:x+500*R]=cv2.imread(g)[...,::-1]
    A.flush();return np.load(f,mmap_mode='r')
cad=lambda:mosaic('cad')
air=lambda:mosaic('air')
def heights(kind):   # ground: swissALTI3D, top: swissSURFACE3D raster, bridges, trees and roofs with it. metres above the sea every half metre, not a number where nothing was read
    f=HERE+kind+'.npy'
    if not os.path.exists(f):
        import cog;A=np.lib.format.open_memmap(f,mode='w+',dtype=np.float32,shape=(H,W));n=1000
        for y in range(0,H,n):A[y:y+n]=cog.raster(dict(ground='swissalti3d',top='swisssurface3d-raster')[kind],E0,TOP-y/2,W,min(n,H-y))
        A.flush()
    return np.load(f,mmap_mode='r')
def at(A,e,n):   # between the cells, whose middles lie a quarter of a metre from the edges
    x,y=px(e,n);x=np.atleast_1d(x)-.5;y=np.atleast_1d(y)-.5;i=np.floor(x).astype(int).clip(0,W-2);j=np.floor(y).astype(int).clip(0,H-2);u=x-i;v=y-j
    return(A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
_f={}
def fine(e,n):   # the aerial picture at a fifth of a metre, RGB, at any places near the road; black where there is none
    e=np.asarray(e,float);n=np.asarray(n,float);o=np.zeros(e.shape+(3,),np.float32);ke=(e//200).astype(int);kn=(n//200).astype(int)
    for a,b in {(int(p),int(q)) for p,q in zip(ke.ravel(),kn.ravel())}:
        if (a,b) not in _f:
            if len(_f)>30:_f.pop(next(iter(_f)))
            f=HERE+f'fine/air_{a*200}_{b*200}.jpg';_f[a,b]=cv2.imread(f)[...,::-1] if os.path.exists(f) else None
        if _f[a,b] is None:continue
        m=(ke==a)&(kn==b);x=((e[m]-a*200)*5-.5).clip(0,998.999);y=((b*200+200-n[m])*5-.5).clip(0,998.999);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];A=_f[a,b];o[m]=(A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
    return o
def even(P,h=1.):   # a line at even steps of h metres
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];S=np.arange(0,d[-1]+1e-9,h);return np.c_[np.interp(S,d,P[:,0]),np.interp(S,d,P[:,1])]
def right(P,sig=2.):   # the direction to the right of the line, at each of its points
    from scipy.ndimage import gaussian_filter1d as G
    t=np.gradient(G(P,sig,axis=0),axis=0);t/=np.hypot(*t.T)[:,None];return np.c_[t[:,1],-t[:,0]]
