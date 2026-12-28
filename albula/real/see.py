# the picture pulled straight along the trace, before there is a course: python3 see.py out.png metre ... each piece 60 m long, 9 m to both sides, 14 dots a metre, once for each flight at a tenth of a metre (road.py)
# pink: the painted middle (road.py), yellow: the trace, red: the map's line (swissTLM3D), blue: the edges the flights agreed on, green: those of the flight in the picture
import sys
from road import *
from scipy.spatial import cKDTree
R0=even(np.array(json.load(open(HERE+'route.json'))['line']),.25);t=cKDTree(R0);L=np.load(HERE+'trace.npz');Q=L['Q'];n=right(Q);G=L['flights'];PM=L['paint'];o=[];K=14;V=np.arange(-9,9,1/K)
for a in map(int,sys.argv[2:]):
    s=np.arange(a,min(a+60,len(Q)-2),1/K);i=s.astype(int);f=(s-i)[:,None];P=Q[i]*(1-f)+Q[i+1]*f;N=n[i]*(1-f)+n[i+1]*f;k=[]
    for y,q in((2022,1),(2025,2)):
        B=np.ascontiguousarray(sample(y,P,N,V)[...,::-1].clip(0,255).astype(np.uint8))
        for r in range(0,len(s),2):
            d,j=t.query(P[r]);v=float((R0[j]-P[r])@N[r]);e=i[r]
            for z,c in((PM[e],(255,0,255)),(v,(0,0,255)),(0,(0,230,255)),(L['L'][e],(255,90,0)),(L['R'][e],(255,90,0)),(G[q,0][e],(60,255,60)),(G[q,1][e],(60,255,60))):
                x=int((float(z)+9)*K) if np.isfinite(z) else -1
                if 0<=x<B.shape[1] and r%10<4:B[r,x:x+2]=c
        k.append(B)
    b=np.hstack(k);T=f"{a}: w {L['w'][a+30]:.1f}";cv2.putText(b,T,(6,22),0,.7,(255,255,255),4);cv2.putText(b,T,(6,22),0,.7,(0,0,0),1);o.append(b)
h=max(b.shape[0] for b in o);cv2.imwrite(sys.argv[1],np.hstack([cv2.copyMakeBorder(b,0,h-b.shape[0],0,8,cv2.BORDER_CONSTANT) for b in o]))
