# the pictures of the land round the last kilometre to Rüti, put together from raw/ here and from the survey of the road to Schiers. everything in the Swiss grid
# SCHIERS=<folder> takes another copy of that survey than the one in this tree, with its slash at the end. its houses.py and prep.py must have been run there: three of its files are not in git
import numpy as np,cv2,math,os,sys,json
from load import HERE,ROOT,path,toEN,toXY,schiers,rueti,high
OLD=os.environ.get('SCHIERS',ROOT+'schiers/real/schiers/')
E0,TOP,WM,HM=2771100,1201765,3600,3265          # the frame of these mosaics: left and top edge, width and height in metres
W,H=WM*2,HM*2                                   # land register: half a metre a pixel
px=lambda e,n:((e-E0)*2,(TOP-n)*2)
en=lambda x,y:(E0+x/2,TOP-y/2)
def raw(n,a,b,ext='png'):                       # one picture, from here or from there. None: neither has it
    for d in(HERE,OLD):
        f=f'{d}raw/{n}_{a}_{b}.{ext}'
        if os.path.exists(f):return cv2.imread(f)
def put(A,t,x,y):h,w=t.shape[:2];a,b,p,q=max(0,x),min(A.shape[1],x+w),max(0,y),min(A.shape[0],y+h);A[p:q,a:b]=t[p-y:q-y,a-x:b-x]
_m={}
def cad():                                      # land register, white where there is no sheet. sheets of 600 x 495 m, counted from E 2774700, N 1202755
    if'cad'not in _m:
        A=_m['cad']=np.full((H,W,3),255,np.uint8)
        for c in range(-6,0):
            for r in range(2,6):
                t=raw('cad',c,r)
                if t is not None:put(A,t[...,::-1],(2774700+600*c-E0)*2,(TOP-(1202755-495*r))*2)
    return _m['cad']
def air():                                      # aerial picture, a metre a pixel, black where there is none
    if'air'not in _m:
        A=_m['air']=np.zeros((HM,WM,3),np.uint8)
        for e in(2771100,2772300,2773500):
            for n in(1199785,1200775):
                t=raw('air',e,n)
                if t is not None:put(A,t[...,::-1],e-E0,TOP-n-990)
    return _m['air']
def veg():                                      # how high it grows by the colours of the forest inventory, a metre a cell, and where that is known
    V=np.zeros((HM,WM),np.float32);K=np.zeros((HM,WM),np.uint8)
    for e,n in((2771200,1198500),(2773600,1198500),(2772300,1200480)):
        v=cv2.cvtColor(raw('veg',e,n)if raw('veg',e,n)is not None else raw('veg',e,n,'jpg'),cv2.COLOR_BGR2HSV).astype(int);h,s,b=v[...,0],v[...,1],v[...,2];v=np.where(s<70,0,np.where(h<34,.8,np.where(h<46,5.5,np.where(h<75,14.,np.where(b>120,25.,33.))))).astype(np.float32);v=cv2.resize(v,(2400,1980),interpolation=cv2.INTER_NEAREST);put(V,v,e-E0,TOP-n-1980);put(K,np.ones(v.shape,np.uint8),e-E0,TOP-n-1980)
    return V,K>0
