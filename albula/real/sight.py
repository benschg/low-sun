# how far one sees along the road: from every fifth metre, whether a car so many metres ahead is in view: python3 sight.py. writes sight.json, which ../k2/meet.mjs reads
# the eye is the camera, 2.7 m behind the rider and 1.1 m above the road; the car is seen if a point 1.2 m above its place is, on its own side of the road. what stands higher than the line of sight beside the asphalt hides it: ground, houses, walls, hedges and trees, all as if they were solid (swissSURFACE3D). above the asphalt itself only the ground counts, since crowns hang over it high up
from load import *
from kpath import course,path,half,HERE,T
STEP,FAR=5,320;c=course();p=path(c);GR=heights('ground');TP=heights('top');n=len(p['e']);S=np.arange(n)*.5;hw=half(c,S);h=p['h']-T;E,N,Z=p['e'],p['n'],p['z']
# cells of the road: half its width and a metre
road=np.zeros((H,W),bool)
for u in np.arange(-6,6.01,.35):
    m=abs(u)<hw+1.;x,y=px(E[m]+u*np.cos(h[m]),N[m]-u*np.sin(h[m]));road[y.astype(int),x.astype(int)]=True
road=cv2.dilate(road.astype(np.uint8),np.ones((2,2),np.uint8))>0
def seen(s,side):   # side: -1 a car on its own half, +1 one that cuts a right-hand bend
    i=int(s*2);a=max(0,i-5);e0,n0=E[a]+.3*math.cos(h[a]),N[a]-.3*math.sin(h[a]);z0=Z[a]+1.1;o=[]
    for d in range(STEP,FAR+1,STEP):
        j=i+2*d
        if j>=n:break
        u=side*hw[j]*.5;e1,n1=E[j]+u*math.cos(h[j]),N[j]-u*math.sin(h[j]);z1=Z[j]+1.2;L=math.hypot(e1-e0,n1-n0);t=np.arange(1.5,max(2.,L-2.2),.5)/max(L,1e-6);x,y=px(e0+(e1-e0)*t,n0+(n1-n0)*t);x=x.astype(int);y=y.astype(int);g=np.asarray(GR[y,x]);o.append('0' if (np.where(road[y,x],g,np.maximum(g,TP[y,x]))>z0+(z1-z0)*t).any() else '1')
    return ''.join(o)
if __name__=='__main__':
    GR=np.asarray(GR);TP=np.asarray(TP);ss=list(range(0,int(FRAME['END'])-10,STEP));own=[seen(s,-1) for s in ss];cut=[seen(s,1) for s in ss];json.dump(dict(start=0,step=STEP,own=own,cut=cut),open(HERE+'sight.json','w'),separators=(',',':'))
    f=[(len(r)-len(r.lstrip('1')))*STEP for r in own];print('metres one sees ahead without a gap, by part (10, 50, 90 %):');[print(a,b,np.percentile(f[a//STEP:b//STEP],[10,50,90]).astype(int)) for a,b in ((a,min(a+1500,int(FRAME['FINISH']))) for a in range(75,int(FRAME['FINISH'])-300,1500))]
