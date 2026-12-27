# how wide each side street is, on the map and as built, and how much room it gives the rider. python3 widths.py [on=2,16] [was=an older sides.bin] [v=1: every cross-section] [json=file]. reads contacts.json, cad.png, out/course.json and k2/sides.bin
# width: the median of cross-sections along the middle of the street, 9 to 30 m from the edge of the road, from 4 m on where it is shorter. map: from the middle of one black border line to the middle of the other. built: from edge to edge of the paving
# room: metres along the road's edge that he can ride at 3, 6 and 9 m from it, as over() and bound() of site/sides.js let him. junctions that lie side by side share it out as the grid does
import json,sys,math,zlib,struct,numpy as np,cv2
B='/home/claude/';A=dict(x.split('=',1) for x in sys.argv[1:]);P=np.array(json.load(open(B+'streets/out/course.json'))['p']);C=json.load(open(B+'streets/k2/j/contacts.json'))['list'];K=4;E0,N0=2774700,1197300
cad=cv2.imread(B+'k/real/cad.png').astype(np.float32);INK=np.where(cad.max(2)-cad.min(2)<60,cad.mean(2),255).astype(np.float32)
on=None if 'on' not in A else {i for q in A['on'].split(',') for a,_,b in [q.partition('-')] for i in range(int(a),int(b or a)+1)}
def grid(f):
    D=zlib.decompress(open(f,'rb').read());T,n=struct.unpack('<HH',D[4:8]);k=np.frombuffer(D,'<i2',n*2,8).reshape(n,2);q=np.frombuffer(D,np.int8,3*n*T*T,8+n*4).reshape(3,n,T,T);R,Y,L=np.full((5600,3700),-127,np.int8),np.full((5600,3700),-127,np.int8),np.zeros((5600,3700),np.uint8)
    for t,(a,b) in enumerate(k):s=np.s_[b*T:b*T+T,a*T:a*T+T];R[s],Y[s],L[s]=q[0,t],q[1,t],q[2,t].view(np.uint8)&127
    return R/np.float32(16),Y/np.float32(16),L
NOW=grid(B+'k2/sides.bin');RUNS=[NOW]+([grid(A['was'])] if 'was' in A else [])
at=lambda I,e,n,k=1,x0=E0,y0=N0,up=1,bad=-8:cv2.remap(I,np.float32(np.atleast_2d(e)-x0)*k,np.float32(np.atleast_2d(n)-y0)*k*up,cv2.INTER_LINEAR,borderValue=bad).reshape(np.shape(e))
def en(u,s):s=np.clip(s,0,len(P)-1.01);i=s.astype(int);f=(s-i)[:,None];p=P[i]*(1-f)+P[i+1]*f;return p[:,1]+np.cos(p[:,3])*u,p[:,2]-np.sin(p[:,3])*u,p[:,4]
def room(c,G,d):
    o=1 if c['side']=='R' else -1;s=np.arange(max(c['s'][0]-14,1),c['s'][1]+14,.25);w=en(0*s,s)[2];e,n,_=en(o*(w+d),s);inside=at(G[0],e,n)>0;j,i=np.round(n-N0).astype(int),np.round(e-E0).astype(int);lab=NOW[2][j,i]
    if len(RUNS)>1:lab=np.where(lab==0,RUNS[1][2][j,i],lab)
    lim=np.full(len(s),12.5);go=np.ones(len(s),bool)      # bound(): on the inner side of a bend he may not go so near its centre
    for a in range(0,30,2):
        q=np.minimum(s+a,len(P)-3);v=en(0*q,q)[2];x,y,_=en(o*(v+1),q);go&=(a<=2)|(at(G[0],x,y)>0);k=np.array([(P[int(t)+1][3]-P[int(t)][3])*o for t in q]);lim=np.where(go&(k>1e-3),np.minimum(lim,np.maximum(.55/np.maximum(k,1e-3),v+.6)+.4*a),lim)
    ok=inside&(lab==c['n'])&(w+d<=lim+.01);return float((np.hypot(np.gradient(e),np.gradient(n))*ok).sum())
def lines(t,v):
    b,L,i=v<120,[],0
    while i<len(t):
        if b[i]:
            j=i
            while j+1<len(t) and b[j+1]:j+=1
            w=200-v[i:j+1];L.append(float((t[i:j+1]*w).sum()/w.sum()));i=j
        i+=1
    return L
def edges(t,r):
    i=len(t)//2
    if r[i]<=0:
        k=np.flatnonzero(r>0)
        if not len(k) or abs(t[k]).min()>1.2:return None
        i=k[abs(t[k]).argmin()]
    a=b=i
    while a>0 and r[a-1]>0:a-=1
    while b<len(t)-1 and r[b+1]>0:b+=1
    return t[a],t[b]
def cuts(c):
    j,i=np.nonzero(NOW[2]==c['n'])
    if not len(j):return []
    x0,x1,y0,y1=i.min()-1,i.max()+2,j.min()-1,j.max()+2;X,Y=np.meshgrid(np.arange(x0,x1,1/K),np.arange(y0,y1,1/K));sh=X.shape;R=at(NOW[0],X+E0,Y+N0);O=at(NOW[1],X+E0,Y+N0);lab=NOW[2][np.round(Y).astype(int),np.round(X).astype(int)]==c['n']
    near=P[(abs(P[:,1]-E0-(x0+x1)/2)<(x1-x0)/2+60)&(abs(P[:,2]-N0-(y0+y1)/2)<(y1-y0)/2+60)];F=np.full(sh,99.,np.float32)
    for p in near:F=np.minimum(F,np.hypot(X+E0-p[1],Y+N0-p[2])-p[4])
    M=(O>0)&lab;lo=9 if (M&(F>13)).any() else 4;Z=M&(F>lo)&(F<30)&(R>.4);D=lambda n:cv2.dilate(R,np.ones((n,n)));ys,xs=np.nonzero(Z&(R>=D(7)-1e-4));ry,rx=np.nonzero(Z&(R>=D(3)-.13));RX,RY=X[0][rx],Y[:,0][ry];S,out=[],[]
    for a in np.argsort(F[ys,xs]):
        e,n=X[0][xs[a]],Y[:,0][ys[a]]
        if all(math.hypot(e-p,n-q)>1 for p,q in S):S.append((e,n))
    for e,n in S:
        k=np.hypot(RX-e,RY-n)<3.2
        if k.sum()<6:continue
        u,s,_=np.linalg.svd(np.stack([RX[k]-RX[k].mean(),RY[k]-RY[k].mean()]),full_matrices=False)
        if s[1]>.75*s[0]:continue
        t=np.arange(-9,9.01,.05);ee,nn=e+E0-u[1,0]*t,n+N0+u[0,0]*t;L=lines(t,at(INK,ee,nn,2,2774700,1202755,-1,255));a,b=[x for x in L if x<-.35],[x for x in L if x>.35]
        out.append((float(F[int((n-y0)*K),int((e-x0)*K)]),float(e+E0-2770000),float(n+N0-1190000),min(b)-max(a) if a and b else None,[None if q is None else float(q[1]-q[0]) for q in (edges(t,at(G[0],ee,nn)) for G in RUNS)]))
    return out
med=lambda v:float(np.median(v)) if v else None;T={};say=lambda v,f='%.1f':'-' if v is None else f%v
for c in C:
    if on and c['n'] not in on or c['n'] in (11,83,86):continue
    q=cuts(c);w=[med([r[3] for r in q if r[3]])]+[med([r[4][i] for r in q if r[4][i]]) for i in range(len(RUNS))];g=[[room(c,G,d) for d in(3,6,9)] for G in RUNS];T[c['n']]=dict(w=w,g=g,m=sum(bool(r[3]) for r in q))
    print(c['n'],c['side'],'s %d-%d'%tuple(c['s']),c['kind'],'| map',say(w[0]),'built',say(w[1]),*(['before',say(w[2])] if len(RUNS)>1 else []),'| room at 3, 6, 9 m',*('%.0f'%x for x in g[0]),*(['before']+['%.0f'%x for x in g[1]] if len(RUNS)>1 else []),'|',c['name'])
    if 'v' in A:
        for r in q:print('    %4.1f m  E %.1f N %.1f  map %s built %s'%(r[0],r[1],r[2],say(r[3],'%.2f'),' '.join(say(x,'%.2f') for x in r[4])))
if 'json' in A:json.dump(T,open(A['json'],'w'))
