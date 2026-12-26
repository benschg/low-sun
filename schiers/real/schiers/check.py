# trees, houses and surfaces drawn over the aerial picture, to see whether they stand where they should: check.py out.jpg s half-width-in-metres pixels-per-metre [bare]
import sys
from way import *
out,s,r,k=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]);e,n=WAY[int(s)];A=np.asarray(air());x0,y0=int(e-E0-r),int(TOP-n-r);a=cv2.resize(np.array(A[max(0,y0):int(y0+2*r),max(0,x0):int(x0+2*r)]),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);x0,y0=max(0,x0),max(0,y0)
P=lambda q:np.int32([[(p[0]-E0-x0)*k,(TOP-p[1]-y0)*k] for p in q]);b=a.copy()
for q in json.load(open(HERE+'surf.json')):
    v=P(q['v']);t=np.array(q['t']).reshape(-1,3);cv2.polylines(b,[v[i].reshape(-1,1,2) for i in t if (abs(v[i])<4000).all()],True,{9:(255,150,60),8:(60,160,255),10:(255,60,255)}[q['kind']],1)
for t in json.load(open(HERE+'trees.json')):
    if abs(t[0]-e)<r and abs(t[1]-n)<r:cv2.circle(b,P([t])[0].tolist(),max(2,int(k*1.2)),(255,255,0) if t[3] else (255,40,40) if len(t)<5 else (255,0,160),-1)
for h in json.load(open(HERE+'houses.json')):
    if h['d']<2000:cv2.polylines(b,[P(h['poly']).reshape(-1,1,2)],True,(255,255,255),2)
w=WAY[::2];cv2.polylines(b,[P(w).reshape(-1,1,2)],False,(0,255,255),1)
cv2.imwrite(out,np.hstack([a,b])[...,::-1])
