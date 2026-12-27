# from where on the road one sees a car coming up, between Buchen and the fork, where two cars get past each other: python3 sight.py   writes sight.json, which ../k2/meet.mjs reads
# the eye is the camera behind the rider, 3 m back and 1.12 m above the road; the car drives in the middle of its half. in the way stand the ground, woods, hedges and houses of swisstopo's surface model as they really are. what hangs over the asphalt does not count
from load import *
A,B,FAR,D=6640,7790,170,5
C=rueti();P=path(C);HW=np.array(C['HW'])/100;hw=lambda s:np.interp(np.asarray(s)/20,range(len(HW)),HW);E,N=toEN(P['x'],P['y']);H_=P['h']-T;up=np.load(HERE+'raw/surf_north.npz')['z'].astype(np.float32)/100+700
def pos(s,u):i=np.round(np.asarray(s)*2).astype(int);return E[i]+u*np.cos(H_[i]),N[i]-u*np.sin(H_[i]),P['z'][i]
def surf(e,n):
    o=np.full(e.shape,np.nan);m=n<TOP-.5;o[m]=high('surf',e[m],n[m]) if m.any() else 0;k=~m
    if not k.any():return o
    X=np.float32((e[k]-E0)*2-.5).reshape(-1,1);Y=np.float32((1201600-n[k])*2-.5).reshape(-1,1);o[k]=cv2.remap(up,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).ravel();return o
# the asphalt from A to behind the last car, as a mask of half a metre a cell: over it only the road itself counts
W2,H2=(E1-E0)*2,(1201600-BOT)*2;M=np.zeros((H2,W2),np.uint8)
for s in np.arange(A-10,B+FAR+20,.5):
    e,n,_=pos(s,0);cv2.circle(M,(int((e-E0)*2),int((1201600-n)*2)),int(round(hw(s)*2)),1,-1)
rows=[]
for s in range(A,B,D):
    e0,n0,z0=pos(s-3,.3*hw(s));z0=z0+1.12;row=''
    for d in range(D,FAR+1,D):
        q=s+d
        if q>=P['x'].size/2-2:row+='0';continue
        e1,n1,z1=pos(q,-hw(q)/2);l=math.hypot(e1-e0,n1-n0);t=np.arange(2.5,max(2.6,l-2.2),.4)/l;x,y=e0+(e1-e0)*t,n0+(n1-n0)*t;g=surf(x,y);on=M[((1201600-y)*2).astype(int).clip(0,H2-1),((x-E0)*2).astype(int).clip(0,W2-1)]>0;g=np.where(on,-1e3,g)
        row+=str(int(any((g<z0+(z1+h-z0)*t).all() for h in(.7,1.3))))
    rows.append(row)
json.dump(dict(start=A,step=D,rows=rows),open(HERE+'sight.json','w'),indent=0)
free=lambda r:(r+'0').index('0')*D
print('free sight, metres, by metre of the road:',' '.join(f'{A+i*D}:{free(r)}' for i,r in enumerate(rows) if i%4==0))
