# where the railway runs beside and over the road: ROAD=filisur python3 rail.py [show]. writes rail.json. the map (raw/tlm.json) knows only its line; what lies on the ground, on a bridge and in a tunnel the laser heights tell: a track climbs at most 40 m a kilometre, and where the land does that it lies on the land, where only the surface of the laser scan does it stands on a bridge
# rail.json: [kind, [[E, N, height] every 2 m], nearest metre of the road, how far from it]. kind 0 on the ground, 1 bridge, 2 the mouth of a tunnel (two places, from inside to outside). metres above the sea
import json,sys
from way import *
from load import *
from scipy.ndimage import median_filter,uniform_filter1d
L_=500                                                                    # how far from the road it is still built, metres
g,t=heights('ground'),heights('top');IN=lambda q:(q[:,0]>E0+2)&(q[:,0]<E0+WM-2)&(q[:,1]<TOP-2)&(q[:,1]>TOP-HM+2)
def sort(q):   # what each point of a line, 2 m apart, lies on (0 ground, 1 bridge, 2 tunnel), and the height of the track there
    n=len(q);G,T=at(g,*q.T),at(t,*q.T);T=np.where(np.isnan(T),G,T)
    # the cheapest way along the line: on the ground, on the surface or below both, with little change of slope. a grid of heights every 25 cm between the lowest and the highest that comes into question
    lo=np.nanmin(np.minimum(G,T))-3;hi=np.nanmax(T)+3;Z=np.arange(lo,hi,.25);C=np.minimum(np.minimum(np.abs(Z[None]-G[:,None]),1.2+np.abs(Z[None]-T[:,None])),4)      # 4: neither, a tunnel
    C=np.where(Z[None]>T[:,None]+1.5,9,C);D=C[0].copy();B=np.zeros(C.shape,np.int8)
    for i in range(1,n):
        c=np.stack([D,np.r_[np.inf,D[:-1]]+.35,np.r_[D[1:],np.inf]+.35]);k=c.argmin(0);B[i]=k;D=c.min(0)+C[i]
    k=int(D.argmin());o=np.zeros(n,int)
    for i in range(n-1,-1,-1):o[i]=k;k+=(0,-1,1)[B[i,k]]
    z=Z[o];dg,dt=np.abs(z-G),np.abs(z-T);s=np.where(dg<1.3,0,np.where((dt<1.3)&(z>G),1,2));return s,z,G,T
A=[np.asarray(l,float) for _,_,l in tm('rail') if len(l)>1]
# the pieces of the map joined to long lines where only two of them meet
def join(A):
    A=[a for a in A]
    while True:
        ends={}
        for i,a in enumerate(A):
            for e in(0,-1):ends.setdefault(tuple(a[e].round(0)),[]).append((i,e))
        m=next((v for v in ends.values() if len(v)==2 and v[0][0]!=v[1][0]),None)
        if not m:return A
        (i,a),(j,b)=m;P=A[i] if a==-1 else A[i][::-1];Q=A[j] if b==0 else A[j][::-1];A=[x for k,x in enumerate(A) if k not in(i,j)]+[np.r_[P,Q[1:]]]
A=join(A);O=[]
for l in A:
    q=even(l,2.);q=q[IN(q)]
    if len(q)<8:continue
    d,i=TW.query(q)
    if d.min()>L_:continue
    s,z,G,T=sort(q);z=np.interp(np.arange(len(q)),np.flatnonzero(s<2),z[s<2]) if (s<2).any() else z;z=uniform_filter1d(z,9,mode='nearest');s=median_filter(s,5,mode='nearest')
    e=np.r_[0,np.flatnonzero(np.diff(s))+1,len(s)]
    for a,b in zip(e,e[1:]):   # the mouths of tunnels longer than 24 m
        if s[a]!=2 or b-a<12:continue
        for i_,j_ in((a,a-3),(b-1,b+2)):
            if 0<=j_<len(s) and s[j_]<2 and d[i_]<200:O.append([2,[[*q[i_].round(2).tolist(),round(float(z[i_]),2)],[*q[j_].round(2).tolist(),round(float(z[j_]),2)]],int(i[i_]),round(float(d[i_]),1)]);print('mouth of a tunnel at',i[i_],'%.0f m from the road'%d[i_])
    for a,b in zip(e,e[1:]):
        if s[a]==2 or b-a<3 or d[a:b].min()>L_:continue
        k=a+int(d[a:b].argmin());O.append([int(s[a]),np.c_[q[a:b],z[a:b]].round(2).tolist(),int(i[k]),round(float(d[a:b].min()),1)])
        if s[a]==1:print('bridge',(b-a)*2,'m long, at most %.1f m high, at %d, %.0f m from the road'%((z-G)[a:b].max(),i[k],d[a:b].min()))
json.dump(O,open(HERE+'rail.json','w'),separators=(',',':'));print(len(O),'pieces, on the ground %.0f m, bridges %.0f m'%tuple(sum(2*len(o[1]) for o in O if o[0]==k) for k in(0,1)),os.path.getsize(HERE+'rail.json')//1000,'kB')
