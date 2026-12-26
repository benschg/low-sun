# the pictures of the land between the fork and Schiers, put together with those of the road to Küblis (../cad.png, ../air.png, ../t14.npy). everything in the Swiss grid
import numpy as np,cv2,math,os
from ids import *
HERE=os.path.dirname(os.path.abspath(__file__))+'/';UP=HERE+'../'
E0,TOP=2771100,1204735;WM,HM=6000,4950          # left edge and top edge of the mosaics, their width and height in metres
W,H=WM*2,HM*2                                   # land register: half a metre a pixel
px=lambda e,n:((e-E0)*2,(TOP-n)*2)
en=lambda x,y:(E0+x/2,TOP-y/2)
raw=lambda n,k,ext='png':cv2.imread(f'{HERE}raw/{n}_{k[0]}_{k[1]}.{ext}')
def cad():
    f=HERE+'cad.npy'
    if os.path.exists(f):return np.load(f,mmap_mode='r')
    A=np.lib.format.open_memmap(f,mode='w+',dtype=np.uint8,shape=(H,W,3));A[:]=255
    o=cv2.imread(UP+'cad.png')[...,::-1]          # begins at E 2774700, N 1202755
    x=(2774700-E0)*2;y=(TOP-1202755)*2;h=min(o.shape[0],H-y);w=min(o.shape[1],W-x);A[y:y+h,x:x+w]=o[:h,:w]
    for(c,r)in CADN:
        x=(2774700+600*c-E0)*2;y=(TOP-(1202755-495*r))*2;A[y:y+990,x:x+1200]=raw('cad',(c,r))[...,::-1]
    A.flush();return np.load(f,mmap_mode='r')
def air():
    f=HERE+'air.npy'
    if os.path.exists(f):return np.load(f,mmap_mode='r')
    A=np.zeros((HM,WM,3),np.uint8);o=cv2.imread(UP+'air.png')[...,::-1];x=2774700-E0;y=TOP-1202755;h=min(o.shape[0],HM-y);w=min(o.shape[1],WM-x);A[y:y+h,x:x+w]=o[:h,:w]
    for(e,n)in AIRN:A[TOP-n-990:TOP-n,e-E0:e-E0+1200]=raw('air',(e,n))[...,::-1]
    np.save(f,A);return A
def terr(im):im=cv2.cvtColor(im,cv2.COLOR_BGR2RGB).astype(np.float64);return im[...,0]*256+im[...,1]+im[...,2]/256-32768
def tile(z,k):a=raw(f'z{z}',k);h,w=a.shape[:2];return terr(a[(h-512)//2:(h+512)//2,(w-512)//2:(w+512)//2])
X14,Y14=8632,5764
def t14():   # five by five tiles: what is new, and the twelve the first road was made from
    f=HERE+'t14.npy'
    if os.path.exists(f):return np.load(f)
    T=np.full((5*512,6*512),np.nan)
    o=np.load(UP+'t14.npy');T[512:512+2048,3*512:6*512]=o
    for(x,y)in N14N:T[(y-Y14)*512:(y-Y14+1)*512,(x-X14)*512:(x-X14+1)*512]=tile(14,(x,y))
    np.save(f,T);return T
def lonlat(e,n):
    y=(np.asarray(e,float)-2.6e6)/1e6;x=(np.asarray(n,float)-1.2e6)/1e6
    l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,np.radians(p*100/36)
def pix(z,e,n):lon,lat=lonlat(e,n);k=2**z;return(lon+180)/360*k*512,(1-np.arcsinh(np.tan(lat))/math.pi)/2*k*512
_T={}
def h16(e,n):   # the height from the fine tiles, bilinear; where there is none, not a number
    X,Y=pix(16,e,n);X=np.atleast_1d(X)-.5;Y=np.atleast_1d(Y)-.5;o=np.full(X.shape,np.nan)
    if not _T:
        for k in N16:_T[k]=tile(16,k)
    def g(i,j):
        r=np.full(i.shape,np.nan)
        for k,t in _T.items():
            m=(i//512==k[0])&(j//512==k[1]);r[m]=t[j[m]%512,i[m]%512]
        return r
    i=np.floor(X).astype(int);j=np.floor(Y).astype(int);u=X-i;v=Y-j
    return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def h14(e,n):
    X,Y=pix(14,e,n);T=t14();return cv2.remap(T.astype(np.float32),np.float32(np.atleast_1d(X)-X14*512-.5).reshape(-1,1),np.float32(np.atleast_1d(Y)-Y14*512-.5).reshape(-1,1),cv2.INTER_LINEAR).ravel()
