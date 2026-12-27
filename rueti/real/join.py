# puts the survey of the last kilometre (own/) together with that of the road to Schiers: one set of data that holds both roads, in the frames and forms the builder of the Schiers world reads (its DIR). what lies nearer to the road to Schiers is that survey's, untouched; what lies nearer to the lane is ours; nothing is there twice
# writes world/ (not in git): course.json, near.f32, cover.u8, roads.u8, houses.json, trees.json, surf.json, brooks.json, paint.json, walls.json. run it again whenever one of the two surveys has changed (after houses.py and prep.py). then sides.py
from way import *
import shutil
OWN,TO=HERE+'own/',HERE+'world/';os.makedirs(TO,exist_ok=True);old=lambda n:json.load(open(OLD+n));own=lambda n:json.load(open(OWN+n));put=lambda n,o:json.dump(o,open(TO+n,'w'),separators=(',',':'));sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));said=[]
shutil.copy(OLD+'course.json',TO)              # the builder only takes the origin of the grid from it
# ---------- houses, trees, nets, brooks, lines
A,B=old('houses.json'),own('houses.json');C=[h for h in A if not mine(*np.mean(h['poly'],0))];put('houses.json',C+B);said.append(('houses',len(A),len(C),len(B)))
A,B=old('trees.json'),own('trees.json');q=np.array([t[:2] for t in A]);k=lead(q[:,0],q[:,1])<=0;C=[t for t,v in zip(A,k) if v];put('trees.json',C+B);said.append(('trees',len(A),len(C),len(B)))
def cut(q):                                    # a net of the other survey without the triangles that lie wholly on our side. one that crosses the line stays, so that no gap opens
    v=np.array(q['v']);g=lead(v[:,0],v[:,1])>0
    if not g.any():return q
    t=np.array(q['t']).reshape(-1,3);t=t[~g[t].all(1)]
    if not len(t):return None
    u,i=np.unique(t,return_inverse=True);return dict(q,v=[q['v'][j] for j in u],t=i.reshape(-1).tolist(),e=[q['e'][j] for j in u],**(dict(g=[q['g'][j] for j in u]) if 'g' in q else {}))
A,B=old('surf.json'),own('surf.json');C=[c for c in map(cut,A) if c];n=lambda l:sum(len(q['t'])//3 for q in l);put('surf.json',C+B);said.append(('triangles',n(A),n(C),n(B)))
A,B=old('brooks.json'),own('brooks.json');put('brooks.json',A+B);said.append(('brooks',len(A),len(A),len(B)));shutil.copy(OWN+'walls.json',TO)
# the white lines in the mouth, as they are in the 10 cm picture. they belong to the road to Schiers, whose run file has them (PAINT). so only a world built along the lane needs them, road='rueti' says so: solid along both edges, and dashed where the lane goes off. from 1.2 m before the fork, where the lines of both roads end
def edge(a,b,side,step=1.):s=np.arange(a,b+.01,step);i=np.minimum(s.astype(int),len(KWAY)-2);d=np.gradient(KWAY,axis=0);d/=np.hypot(*d.T)[:,None];P=np.c_[np.interp(s,np.arange(len(KWAY)),KWAY[:,0]),np.interp(s,np.arange(len(KWAY)),KWAY[:,1])];return np.round(P+np.c_[d[i,1],-d[i,0]]*(side*(hwk(s)-.22))[:,None],2).tolist()
LINES=[dict(w=.16,p=edge(7792,7794,-1)),dict(w=.16,dash=[.5,.5],p=edge(7794,7803,-1)),dict(w=.16,p=edge(7803,7850.5,-1)),dict(w=.16,p=edge(7792,7850.5,1))]
A=old('paint.json');put('paint.json',A+[dict(l,road='rueti') for l in LINES]);said.append(('lines',len(A),len(A),len(LINES)))
# ---------- woods and roads, a metre a cell from E 2771100, N 1204735
MW,MH,MT=6000,4950,1204735;x,y=E0-2771100,MT-TOP;h=min(HM,MH-y);M=lead_map(E0,TOP,WM,HM)[:h]>0
for n,f in(('cover.u8',lambda a:a),('roads.u8',lambda a:a//255)):
    R=np.fromfile(OLD+n,np.uint8).reshape(MH,MW);o=f(cv2.imread(OWN+n[:-3]+'.png',0))[:h];w=R[y:y+h,x:x+WM];k=M&(o!=255);was=w.copy();w[k]=o[k];R.tofile(TO+n);said.append((n,'cells changed',int((was!=w).sum()),'of ours',int(M.sum())))
# ---------- heights, 2.5 m a cell. round the lane the ground at half a metre, let in softly: over 40 m from the line between the two roads, from the rim of that ground, and out to 200 m from the lane
NE,NN,NW,NH=2771100,1199500,2400,2100;Z=np.fromfile(OLD+'near.f32',np.float32).reshape(NH,NW);a,b,c,d=2773050,2773750,1200250,1201450;i=slice(round((a-NE)/2.5),round((b-NE)/2.5)+1);j=slice(round((c-NN)/2.5),round((d-NN)/2.5)+1);E,N=np.meshgrid(NE+np.arange(NW)[i]*2.5,NN+np.arange(NH)[j]*2.5)
q=np.mean([ground(E+u,N+v) for u in(-.6,.6) for v in(-.6,.6)],0);l=lead(E,N);t=TR.query(np.c_[E.ravel(),N.ravel()])[0].reshape(E.shape);w=sst(0,40,l)*sst(0,40,np.minimum.reduce([E-a-3,b-3-E,N-c-3,d-3-N]))*(1-sst(150,200,t));o=Z[j,i].copy();Z[j,i]=(o*(1-w)+q*w).astype(np.float32);Z.tofile(TO+'near.f32')
e=(q-o)[w>.9];said.append(('heights','cells',int((w>0).sum()),'fine against what was there',np.percentile(e,[1,5,50,95,99]).round(2).tolist()))
for s in said:print(*s)
# ---------- does it hold: up to the fork nothing has changed, and nothing stands twice
def near(P,r):return TH.query(np.asarray(P,float))[0]<r
A,B=old('houses.json'),json.load(open(TO+'houses.json'));f=lambda l:sorted(json.dumps(h,sort_keys=True) for h in l if near(np.mean(h['poly'],0)[None],25)[0]);print('houses within 25 m of the shared road, before and now',len(f(A)),len(f(B)),'the same',f(A)==f(B))
q=np.array([h['p'][0][:2] for h in B]);k=[(i,j) for i,j in cKDTree(q).query_pairs(3.)];print('houses closer than 3 m to each other',len(k),'one of each survey',sum((B[i].get('road')=='rueti')!=(B[j].get('road')=='rueti') for i,j in k))
q=np.array([t[:2] for t in json.load(open(TO+'trees.json'))]);n=int(said[1][2]);k=cKDTree(q[:n]).query(q[n:])[0];print('nearest tree of ours to one of the other survey %.2f m'%k.min())
E,N=np.meshgrid(NE+np.arange(NW)*2.5,NN+np.arange(NH)*2.5);D=np.abs(np.fromfile(OLD+'near.f32',np.float32).reshape(NH,NW)-Z);k=D>0;print('heights changed at',int(k.sum()),'cells, nearest to the shared road %.1f m, where the two differ by %.2f m; within 25 m of it by at most %.3f m'%(lambda r:(r.min(),D[k][r.argmin()],D[k][r<25].max() if (r<25).any() else 0))(TH.query(np.c_[E[k],N[k]])[0]))
print('height of the course over the ground below the fork',np.percentile(ZW[FORK+10:]+(690 if ZW.max()<1100 else 0)-ground(*WAY[FORK+10:].T),[1,50,99]).round(2).tolist())
