# the land round the last kilometre to Rüti: woods, trees, side streets, yards, water and railway, the brook, the lines in the mouth. the same steps and the same forms as ../../schiers/real/schiers/prep.py, but only for what lies nearer to the lane than to the road to Schiers. run houses.py first, join.py after it
# writes own/: trees.json, surf.json, brooks.json, paint.json, walls.json, cover.png and roads.png (a metre a cell, from E 2771100, N 1201765)
from way import *
from scipy.ndimage import maximum_filter,gaussian_filter
from scipy.spatial import Delaunay
OWN=HERE+'own/';rng=np.random.default_rng(3);LOW=WAY[FORK:];TA=cKDTree(LOW);sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
MINE=lead_map(E0,TOP,WM,HM)>0;MINE2=cv2.resize(MINE.astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST)
dump=lambda n,o,line=False:open(OWN+n,'w').write('['+(',\n' if line else ',').join(json.dumps(v,separators=(',',':')) for v in o)+']\n')
# ---------- masks of the land register, half a metre a pixel: woods, water, railway, roads
c=cad().astype(np.int16);r,g,b=c[...,0],c[...,1],c[...,2]
def mask(m,k=5):return cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
sp=c.max(2)-c.min(2);mean=c.mean(2,dtype=np.float32);MRd=cv2.morphologyEx(mask((sp<14)&(mean>205)&(mean<236),6),cv2.MORPH_OPEN,np.ones((4,4),np.uint8))
MWd=mask((g>200)&(g-r>45)&(g-b>45));MW=mask((b>215)&(b-r>60));MR=mask((r>215)&(r-b>25)&(r-b<60)&(g-b>15)&(r-g<22));SHEET=c[::2,::2].min(2)<250;del c,r,g,b,sp,mean
half1=lambda m:cv2.resize(m,(WM,HM),interpolation=cv2.INTER_NEAREST)
VH,cov=veg()
# round the lane it is measured: surface less ground at half a metre, of each metre the higher half. there every tree stands where it is and is as high as it is, hedges and single trees in the meadows with it
NX,NT=2773050-E0,TOP-1201450;yy,xx=np.mgrid[0:1200,0:700];q=[(high('surf',E0+NX+xx+u,TOP-NT-yy-v)-high('alti',E0+NX+xx+u,TOP-NT-yy-v)) for u in(.25,.75) for v in(.25,.75)];q=np.sort(q,0)[2:].mean(0);TALL=np.zeros((HM,WM),np.float32);TALL[NT:NT+1200,NX:NX+700]=np.where((q>1.8)&(q<48),q,0);HI=np.zeros((HM,WM),bool);HI[NT:NT+1200,NX:NX+700]=True;TALL[cv2.morphologyEx((TALL>0).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))==0]=0      # wires go, what is left is bushes, trees and houses
VH[HI]=TALL[HI];TOPS=maximum_filter(TALL,size=3);del q,xx,yy
W1=half1(MWd);RD=half1(MRd);A=air();seenA=A.sum(2)>0;al=cv2.GaussianBlur(A.astype(np.float32),(0,0),2.2);lum=al.sum(2)/3
HS=[h for h in json.load(open(OLD+'houses.json')) if not mine(*h['p'][0][:2])]+json.load(open(OWN+'houses.json'));BM=np.zeros((HM,WM),np.uint8)
for o in HS:cv2.fillPoly(BM,[np.int32([[round(p[0]-E0),round(TOP-p[1])] for p in o['poly']])],1)
P8=lambda l,k=1:np.int32([[(2770000+e-E0)*8*k,(TOP-1200000-n)*8*k] for e,n in l]).reshape(-1,1,2)
# ---------- side streets, yards and tracks that the land register does not colour, from the aerial picture, up to 95 m from the lane: grey or pale ground without green in it, no roof, no river, and joined to the road
def paved():
    a=A.astype(np.int16);mx=a.max(2);mn=a.min(2);l=a.sum(2)/3;g=(l>100)&(a[...,1]-(a[...,0]+a[...,2])/2<np.clip(9+(l-118)*.17,8,20))&(a[...,2]-a[...,0]<10)&(a[...,0]-a[...,2]<np.clip(24+(l-150)*.5,24,40))&(half1(MW)==0)&(cv2.dilate(BM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))==0)
    q=np.zeros((HM,WM),np.uint8);y,x=np.nonzero(g);d=TA.query(np.c_[E0+x+.5,TOP-y-.5],distance_upper_bound=95)[0];k=np.isfinite(d);q[y[k],x[k]]=1;q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));q[BM>0]=0
    m=np.zeros((HM,WM),np.uint8);cv2.polylines(m,[np.int32(np.c_[LOW[::2,0]-E0,TOP-LOW[::2,1]]).reshape(-1,1,2)],False,1,5);n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(q|m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),connectivity=8);ok=np.zeros(n,bool);ok[np.unique(lab[m>0])]=True;ok[0]=False;return(ok[lab]&(q>0)).astype(np.uint8)
PV=paved()
for w,_,l in LANES:cv2.polylines(PV,[P8(l)],False,1,max(1,round(w)),cv2.LINE_8,3)
for _,l in YARDS:cv2.fillPoly(PV,[P8(l)],1,cv2.LINE_8,3)
for l in bare():
    for m,k in((PV,1),(MRd,2)):cv2.fillPoly(m,[P8(l-[2770000,1200000],k)],0,cv2.LINE_8,3)
RD=half1(MRd);PV[~MINE]=0;print('paved ground from the air and by eye: %d m2, of which in the land register too %d'%(PV.sum(),(PV&RD).sum()))
bad=cv2.dilate(BM|RD|PV|half1(MW),np.ones((3,3),np.uint8));cv2.polylines(bad,[np.int32(np.c_[(LOW[::2,0]-E0)*8,(TOP-LOW[::2,1])*8]).reshape(-1,1,2)],False,1,5,cv2.LINE_8,3)
# ---------- trees. leafy or spruce: down here nearly all is leafy (seen in the pictures), and what is darker than its surroundings is rather a spruce. Hn: height above the sea, only for that
Hn=np.fromfile(OLD+'near.f32',np.float32).reshape(2100,2400);can0=((VH>4)|(W1>0)).astype(np.float32);cl=cv2.GaussianBlur(A.sum(2).astype(np.float32)/3*can0,(0,0),2.2)/(cv2.GaussianBlur(can0,(0,0),2.2)+1e-3);cw=cv2.GaussianBlur(cl*can0,(0,0),25)/(cv2.GaussianBlur(can0,(0,0),25)+1e-3);no=cv2.resize(np.random.default_rng(5).random((HM//24+3,WM//24+3)).astype(np.float32),(WM,HM),interpolation=cv2.INTER_CUBIC)
def leafy(x,y):p=.06+.80*(1-sst(1080,1330,Hn[min(2099,max(0,int((TOP-y-1199500)/2.5))),min(2399,int(x/2.5))]));return float(np.clip(p+(no[y,x]-.5)*min(1,4*p*(1-p))*.8+.18*np.tanh((cl[y,x]-cw[y,x])/12),.02,.97))
grid={}
def free(e,n,r):i,j,k=int(e//5),int(n//5),int(r//5)+1;return all((p[0]-e)**2+(p[1]-n)**2>=r*r for a in range(-k,k+1) for b in range(-k,k+1) for p in grid.get((i+a,j+b),()))
def keep(e,n):grid.setdefault((int(e//5),int(n//5)),[]).append((e,n))
OT=json.load(open(OLD+'trees.json'));q=np.array([t[:2] for t in OT]);k=lead(q[:,0],q[:,1]);there=[t for t,v in zip(OT,k) if v<=0]       # those of the other survey stay up to the line between the two roads
for t in there:keep(t[0],t[1])
T=[];sm=gaussian_filter(VH,1.6);pk=(maximum_filter(sm,size=5)==sm)&(sm>np.where(HI,1.7,3.2))&(bad==0)&MINE;pk[int(TOP-1199500):]=False;ys,xs=np.nonzero(pk);seen=set()
for i in rng.permutation(len(ys)):
    x,y=int(xs[i]),int(ys[i])
    if(x//4,y//4)in seen:continue
    seen.add((x//4,y//4));e=E0+x+rng.uniform(-.5,.5);n=TOP-y+rng.uniform(-.5,.5);h=max(2.5,TOPS[y,x])*rng.uniform(.98,1.02) if HI[y,x] else max(4.5,sm[y,x]*1.12)*rng.uniform(.88,1.12)
    if not mine(e,n)or not free(e,n,1.5):continue
    T.append([round(e,1),round(n,1),round(float(h),1),int(rng.random()<leafy(x,y))]);keep(e,n)
tops=len(T)
# a closed canopy is filled up, close together along the lane, wider apart farther off
can=np.where(HI,VH>4,(VH>7)|((W1>0)&seenA&(lum<80)))&(bad==0);can=cv2.morphologyEx(can.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0;ys,xs=np.nonzero(can&MINE);D=TA.query(np.c_[E0+xs+.5,TOP-ys-.5],distance_upper_bound=520)[0]
for i in rng.permutation(np.flatnonzero(np.isfinite(D))):
    d=D[i];r=4.3 if d<32 else 5.6 if d<75 else 7.4 if d<200 else 9.5;a=E0+xs[i]+.5+rng.uniform(-.4,.4);b=TOP-ys[i]-.5+rng.uniform(-.4,.4)
    if not free(a,b,r)or not mine(a,b):continue
    keep(a,b);v=VH[ys[i],xs[i]];h=float(np.clip(v,4,30)*rng.uniform(.78,1.02)) if HI[ys[i],xs[i]] else float(np.clip(v if v>7 else 15,9,24)*rng.uniform(.72,1.12));h=min(h,rng.uniform(4.5,9)) if d<13 and rng.random()<.5 else h;T.append([round(float(a),1),round(float(b),1),round(h,1),int(rng.random()<leafy(xs[i],ys[i])),1])
print('trees',len(T),'tops',tops,'filled',len(T)-tops,'leafy %.2f'%np.mean([t[3] for t in T]),'instead of',len(OT)-len(there),'of the other survey');T.sort(key=lambda t:(-(t[1]//50),t[0]));open(OWN+'trees.json','w').write('['+',\n'.join(','.join(json.dumps(t,separators=(',',':')) for t in T[i:i+40]) for i in range(0,len(T),40))+']\n')
# ---------- how much wood stands at a place, 0 to 254; 255: nobody has looked, or it isn't ours
C=np.where((cov|SHEET&seenA)&MINE,(np.clip(gaussian_filter(np.maximum(VH>4,np.maximum(can,(W1>0)&~cov)).astype(np.float32),2.5)*1.25,0,1)*254).astype(np.uint8),255).astype(np.uint8);cv2.imwrite(OWN+'cover.png',C)
# ---------- side roads, yards, water and the railway as nets that lie on the ground
def smooth(P,s):
    if len(P)<12:return P
    from scipy.ndimage import gaussian_filter1d as f;P=P.astype(float);return np.c_[f(P[:,0],s,mode='wrap'),f(P[:,1],s,mode='wrap')]
SURF=[]
def tri(m,kind,reach,step,eps,whole=None,inner=0,**more):
    dt=cv2.distanceTransform(m if whole is None else whole,cv2.DIST_L2,5);m=m&MINE2;n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)      # ours ends at the line between the two roads, sharply. there the nets of the other survey go on, by up to a triangle beyond it
    for i in range(1,n):
        if st[i,4]<120:continue
        x0,y0,w,h=st[i,:4];yy,xx=np.mgrid[y0:y0+h:6,x0:x0+w:6];e=np.array(en(xx.ravel(),yy.ravel())).T
        if TA.query(e)[0].min()>reach:continue
        q=(lab[y0:y0+h,x0:x0+w]==i).astype(np.uint8);gy,gx=np.mgrid[0:h:8,0:w:8];far=(TA.query(np.array(en(gx.ravel()+x0,gy.ravel()+y0)).T)[0]>reach+12).reshape(gy.shape).astype(np.uint8);q[cv2.resize(far,(gy.shape[1]*8,gy.shape[0]*8),interpolation=cv2.INTER_NEAREST)[:h,:w]>0]=0
        q=cv2.copyMakeBorder(q,1,1,1,1,cv2.BORDER_CONSTANT,value=0);cs,_=cv2.findContours(q,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);V=[]
        for C_ in cs:
            P=cv2.approxPolyDP((smooth(C_[:,0],3)*8).round().astype(np.int32)[:,None] if kind==9 else C_,eps*(8 if kind==9 else 1),True)[:,0].astype(float)/(8 if kind==9 else 1)
            if len(P)<3:continue
            for a,b in zip(P,np.roll(P,-1,0)):k=max(1,int(round(np.hypot(*(b-a))/(step*2.6 if kind==9 else step*2))));V+=[(a+(b-a)*t/k) for t in range(k)]
        s2=step*2;gy,gx=np.mgrid[s2/2:h:s2,s2/2:w:s2];gx=gx+(np.arange(gx.shape[0])%2)[:,None]*s2/2;g=np.c_[gx.ravel(),gy.ravel()];g=g[(g[:,0]<w-1)&(g[:,1]<h-1)];ok=(q[1:-1,1:-1][g[:,1].astype(int),g[:,0].astype(int)]>0)&(dt[y0:y0+h,x0:x0+w][g[:,1].astype(int),g[:,0].astype(int)]>s2*.38);V=np.array(V+(g[ok]+1).tolist())
        if len(V)<4:continue
        V=np.unique(np.round(V,1),axis=0)
        if len(V)<4:continue
        t=Delaunay(V).simplices;c_=V[t].mean(1);mid=[(V[t[:,a]]+V[t[:,(a+1)%3]])/2 for a in range(3)];Q_=cv2.dilate(q,np.ones((3,3),np.uint8));I=lambda p:Q_[p[:,1].round().astype(int),p[:,0].round().astype(int)]>0
        t=t[I(c_)&I(mid[0])&I(mid[1])&I(mid[2])];vv=np.array(en(V[:,0]-1+x0,V[:,1]-1+y0)).T
        if not len(t):continue
        o=TA.query(vv[t].mean(1))[0];t=t[(o<reach)&(o>=inner)]
        if not len(t):continue
        u,inv=np.unique(t,return_inverse=True);near=GRAVEL.query(vv[u])[0]<3 if kind==9 else np.zeros(1,bool)
        SURF.append(dict(kind=kind,e=[round(float(dt[min(H-1,max(0,int(round(y0+V[i,1]-1)))),min(W-1,max(0,int(round(x0+V[i,0]-1))))])/2,2) for i in u],v=np.round(vv[u],2).tolist(),t=inv.reshape(-1).tolist(),**(dict(g=near.astype(int).tolist()) if near.any() else {}),**more))
MRd|=(cv2.GaussianBlur(cv2.resize(PV*255,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),1.6)>112).astype(np.uint8);MRd[cv2.resize(BM,(W,H),interpolation=cv2.INTER_NEAREST)>0]=0;full=MRd.copy();road=MRd
Q8=lambda e,n:tuple(int(round(v*8)) for v in px(e,n))
for M,more,v in((full,.3,1),(road,.15,0)):
    for way,wide in((WAY[FORK-200:],hw(np.arange(FORK-200,len(WAY)))),(ARM,hwk(FORK+np.arange(len(ARM))))):
        for i in range(0,len(way)-2,2):cv2.line(M,Q8(*way[i]),Q8(*way[i+2]),v,int(round((wide[i]+more)*4)),cv2.LINE_8,3)
road=cv2.morphologyEx(road,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));road=((cv2.dilate(road,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))>0)&(full>0)).astype(np.uint8)
for a,b in BRIDGES:cv2.fillPoly(road,[np.int32([Q8(*q) for q in beam(a-1,b+1,13)])],0,cv2.LINE_8,3)      # nothing is paved beside a bridge but its deck
cv2.imwrite(OWN+'roads.png',half1(road)*MINE.astype(np.uint8)*255)
tri(road,9,230,1.7,.7,full);tri(MW,8,150,2.6,.9,bed=1);tri(MW,8,900,9,2.2,inner=146);tri(MR,10,420,6,2)                 # near the lane the bed of a stream is gravel (bed=1), with the thread of water that brooks.json tells
print('surfaces',[(k,len([1 for s in SURF if s['kind']==k]),sum(len(s['v']) for s in SURF if s['kind']==k),sum(len(s['t'])//3 for s in SURF if s['kind']==k)) for k in(8,9,10)]);dump('surf.json',SURF,True)
# ---------- the brook below the bridge, from the ground model: from the lowest point under the deck step by step to where it lies lowest ahead, 130 m up and down. it comes from the left of the road and leaves to its right. how wide the water is, is a guess
def brook(a,b,w):
    s=np.arange(a,b+.1,.5);P=np.c_[np.interp(s,np.arange(len(WAY)),WAY[:,0]),np.interp(s,np.arange(len(WAY)),WAY[:,1])];i=int(np.argmin(ground(P[:,0],P[:,1])));d=P[min(i+3,len(P)-1)]-P[max(i-3,0)];left=math.atan2(d[0],-d[1]);o=[];turn=np.linspace(-1,1,21)
    for h in(left,left+math.pi):
        p=P[i];q=[]
        for k in range(65):
            c=p+2*np.c_[np.cos(h+turn),np.sin(h+turn)];z=np.mean([ground(c[:,0]+x,c[:,1]+y) for x,y in((0,0),(.6,0),(-.6,0),(0,.6),(0,-.6))],0)+.55*turn**2;j=int(np.argmin(z));p=c[j];q.append(p);h+=turn[j]*.5
        o.append(q)
    L=np.array(o[0][::-1]+[P[i]]+o[1])
    for k in range(3):L[1:-1]=(L[:-2]+2*L[1:-1]+L[2:])/4
    return dict(s=[a,b],w=w,p=np.round(L,2).tolist(),road='rueti')       # downhill
B=[brook(a,b,w) for (a,b),w in zip(BRIDGES,(1.4,))];dump('brooks.json',B)
for q in B:p=np.array(q['p']);z=ground(p[:,0],p[:,1]);print('brook',q['s'],'from',p[0],'to',p[-1],'bed',z[::13].round(1).tolist())
dump('walls.json',[dict(kind=k,h=h,p=[[2770000+e,1200000+n] for e,n in l]) for k,h,l in WALLS]+[dict(kind=k,p=[[2770000+e,1200000+n]]) for k,e,n in POLES],True)
