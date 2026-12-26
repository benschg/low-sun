from load import *;import json
from matplotlib.path import Path as MP
B=json.load(open('b0.json'));G=json.load(open('gwr.json'))
A=cv2.imread('air.png')[...,::-1]
used=set();hit=0
for b in B:
    P=np.array(b['poly']);mp=MP(P);q=[g for g in G if mp.contains_point((g[0],g[1]),radius=1.5) or mp.contains_point((g[0],g[1]),radius=-1.5)]
    q.sort(key=lambda g:"GWBSTHXC".index(g[2]),reverse=True)
    b['g']=q[0][2:] if q else None;hit+=bool(q)
    # what the roof looks like from the air: the middle colour of what lies inside
    x0=int(P[:,0].min()-2774700);x1=int(P[:,0].max()-2774700)+1;y0=int(1202755-P[:,1].max());y1=int(1202755-P[:,1].min())+1
    yy,xx=np.mgrid[y0:y1,x0:x1];ins=mp.contains_points(np.c_[xx.ravel()+2774700.5,1202755-yy.ravel()-.5]).reshape(xx.shape);s=A[y0:y1,x0:x1]
    if s.shape[:2]!=ins.shape:b['roof']=None;continue
    v=s[ins];b['roof']=[int(t) for t in np.median(v[v.sum(1)>120],axis=0)] if (v.sum(1)>120).sum()>3 else None
json.dump(B,open('b1.json','w'))
n=[b for b in B if b['d']<62 and b['s']<7900];print(len(n),'with register',sum(b['g'] is not None for b in n))
import collections
def hue(r):
    if not r:return'?'
    R,g,b=r
    if R>g*1.22:return'red' if R>150 else 'brown'
    if min(r)>185:return'white'
    return 'dark' if sum(r)<330 else 'grey'
print(collections.Counter(hue(b['roof']) for b in n));print([ (b['s'],round(b['d']),b['g'],b['roof']) for b in n if b['s']<620][:14])
