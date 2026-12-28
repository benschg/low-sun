# where the squares of the aerial picture lie that the ground beside the road wears: ROAD=filisur python3 pics.py. for a road too long to place them by hand. writes PICS into frame.json: layer, left and upper edge, side
# large ones (3600 m, 3.5 m a point) so that every metre of the road lies 450 m or more inside one, small ones (2500 m, 2.4 m a point) 250 m or more. the numbers of the layers: 19, 28, 30, 31, then from 32 on
import json
from way import *
def cover(size,rim):
    o=[];a=0;n=len(WAY)
    while a<n:
        lo,hi=np.minimum.accumulate(WAY[a:]),np.maximum.accumulate(WAY[a:]);k=int(((hi-lo).max(1)<=size-2*rim).sum());b=a+k-1;c=(lo[k-1]+hi[k-1])/2;o.append((c,a,b));a=b+1
    return o
L=[19,28,30,31,*range(32,64)];P=[]
for size,rim in((3600,450),(2500,250)):
    for c,a,b in cover(size,rim):e,n=(round((c[0]-size/2-X0)/50)*50+X0,round((c[1]+size/2-Y1)/50)*50+Y1);e=min(max(e,X0),X0+BW-size);n=max(min(n,Y1),Y0+size);P.append([L[len(P)],int(e),int(n),size]);print(P[-1],'metres',a,'to',b)
f=HERE+'frame.json';F=json.load(open(f));F['PICS']=P;json.dump(F,open(f,'w'),indent=1,ensure_ascii=False)
