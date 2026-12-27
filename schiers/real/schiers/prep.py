# the land round the road to Schiers: heights, woods, trees, side roads, water and railway. the same steps as ../prep.py, for the same formats, but in pieces so that it needs little memory. run houses.py first
# writes near.f32, cover.u8, roads.u8 (rasters, not kept in git), trees.json, surf.json
from way import *
from scipy.ndimage import maximum_filter,gaussian_filter,distance_transform_edt
from scipy.spatial import Delaunay
rng=np.random.default_rng(3);TW=cKDTree(WAY);TK=cKDTree(KWAY[:FORK+341]);TS=cKDTree(KWAY[:FORK]);TA=cKDTree(np.r_[WAY,ARM])
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------- heights, 2.5 m a cell on the lattice of the road to Küblis. from the lower left corner NE,NN
NE,NN,NW,NH=2771100,1199500,2400,2100
def heights():
    E,N=np.meshgrid(NE+np.arange(NW)*2.5,NN+np.arange(NH)*2.5);X,Y=pix(14,E,N);T=t14();hole=np.isnan(T);F=T.copy();F[hole]=0
    m=lambda A,i=cv2.INTER_CUBIC:cv2.remap(A.astype(np.float32),np.float32(X-X14*512-.5),np.float32(Y-Y14*512-.5),i,borderMode=cv2.BORDER_REPLICATE)
    h=m(F);k=m(gaussian_filter(1-cv2.dilate(hole.astype(np.uint8),np.ones((41,41))).astype(np.float32),9),cv2.INTER_LINEAR)
    # beyond the tiles: the coarse net of the whole valley
    f12=np.fromfile(UP+'far12.f32',np.float32).reshape(2369,2369);far=cv2.remap(f12,np.float32((E-2762250)/12.5),np.float32((N-1184700)/12.5),cv2.INTER_CUBIC);h=h*k+far*(1-k)
    # along the new road the fine tiles, softly let in
    d,_=TW.query(np.c_[E.ravel(),N.ravel()],distance_upper_bound=230);w=np.zeros(E.size,np.float32);near=np.flatnonzero(d<200);q=np.zeros(E.size,np.float32)
    v=np.mean([h16(E.ravel()[near]+a,N.ravel()[near]+b) for a in(-.6,.6) for b in(-.6,.6)],0);ok=~np.isnan(v);q[near[ok]]=v[ok];have=np.zeros(E.size,np.float32);have[near[ok]]=1
    w=np.minimum(np.clip(distance_transform_edt(have.reshape(E.shape))/16,0,1),1)*1.;q=q.reshape(E.shape);print('fine against coarse',np.percentile((q-h)[w>.9],[1,5,50,95,99]).round(2));h=h*(1-w)+q*w
    # round the stretch both roads share, and round the fork, exactly the heights of the first road
    o=np.fromfile(UP+'near.f32',np.float32).reshape(2240,1820);i0=round((2774300-NE)/2.5);j0=round((NN-1197300)/2.5);O=np.full(h.shape,np.nan,np.float32);r=min(2240-j0,NH);O[:r,i0:min(NW,i0+1820)]=o[j0:j0+r,:NW-i0]
    d=TK.query(np.c_[E.ravel(),N.ravel()])[0].reshape(E.shape);k=(1-sst(300,420,d))*sst(2774760,2774900,E)*~np.isnan(O);O=np.nan_to_num(O);print('first road against this',np.percentile((O-h)[k>.5],[1,50,99]).round(2));h=h*(1-k)+O*k
    h.astype(np.float32).tofile(HERE+'near.f32');return h
Hn=heights();print('heights',Hn.min().round(),Hn.max().round())
# ---------- masks of the land register, half a metre a pixel
c=cad();MW,MR,MRd,MWd=[np.zeros((H,W),np.uint8) for _ in range(4)];S=2000;M=12
def mask(m,k=5):return cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
for y in range(0,H,S):
    for x in range(0,W,S):
        y0,x0,y1,x1=max(0,y-M),max(0,x-M),min(H,y+S+M),min(W,x+S+M);a=np.array(c[y0:y1,x0:x1]).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2]
        if a.min()>250:continue
        sp=a.max(2)-a.min(2);mean=a.mean(2);rd=mask((sp<14)&(mean>205)&(mean<236),6);rd=cv2.morphologyEx(rd,cv2.MORPH_OPEN,np.ones((4,4),np.uint8));s=(slice(y-y0,min(y+S,H)-y0),slice(x-x0,min(x+S,W)-x0));t=(slice(y,min(y+S,H)),slice(x,min(x+S,W)))
        MWd[t]=mask((g>200)&(g-r>45)&(g-b>45))[s];MW[t]=mask((b>215)&(b-r>60))[s];MR[t]=mask((r>215)&(r-b>25)&(r-b<60)&(g-b>15)&(r-g<22))[s];MRd[t]=rd[s]
half1=lambda m:cv2.resize(m,(WM,HM),interpolation=cv2.INTER_NEAREST)
# ---------- how high it grows, a metre a cell
VH=np.zeros((HM,WM),np.float32);cov=np.zeros((HM,WM),bool)
for e,n in VHN:
    v=cv2.cvtColor(raw('veg',(e,n),'jpg' if os.path.exists(f'{HERE}raw/veg_{e}_{n}.jpg') else 'png'),cv2.COLOR_BGR2HSV).astype(int);hue,sat,val=v[...,0],v[...,1],v[...,2];v=np.where(sat<70,0,np.where(hue<34,.8,np.where(hue<46,5.5,np.where(hue<75,14.,np.where(val>120,25.,33.))))).astype(np.float32);v=cv2.resize(v,(2400,1980),interpolation=cv2.INTER_NEAREST)
    x,y=e-E0,TOP-n-1980;a=slice(max(0,y),min(HM,y+1980)),slice(max(0,x),min(WM,x+2400));VH[a]=v[a[0].start-y:a[0].stop-y,a[1].start-x:a[1].stop-x];cov[a]=True
W1=half1(MWd);RD=half1(MRd);A=np.asarray(air());seenA=A.sum(2)>0;al=cv2.GaussianBlur(A.astype(np.float32),(0,0),2.2);lum=al.sum(2)/3
HS=json.load(open(HERE+'houses.json'));BM=np.zeros((HM,WM),np.uint8)
for o in HS:cv2.fillPoly(BM,[np.int32([[round(p[0]-E0),round(TOP-p[1])] for p in o['poly']])],1)
# side streets, yards and tracks that the land register does not colour, taken from the aerial picture: grey or pale ground without green in it, no roof, no river, and joined to the road. up to 95 m from it; farther off the picture itself lies on the land
def paved():
    a=A.astype(np.int16);mx=a.max(2);mn=a.min(2);l=a.sum(2)/3;g=(l>100)&(a[...,1]-(a[...,0]+a[...,2])/2<np.clip(9+(l-118)*.17,8,20))&(a[...,2]-a[...,0]<10)&(a[...,0]-a[...,2]<np.clip(24+(l-150)*.5,24,40));g&=(half1(MW)==0)
    roof=cv2.dilate(BM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));g&=roof==0;yy,xx=np.mgrid[0:HM,0:WM];q=np.zeros((HM,WM),np.uint8);i=np.flatnonzero(g);d=TW.query(np.c_[E0+xx.ravel()[i]+.5,TOP-yy.ravel()[i]-.5],distance_upper_bound=95)[0];q.ravel()[i[np.isfinite(d)]]=1
    q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));q[BM>0]=0
    m=np.zeros((HM,WM),np.uint8);p=np.int32(np.c_[WAY[::2,0]-E0,TOP-WAY[::2,1]]).reshape(-1,1,2);cv2.polylines(m,[p],False,1,5);# a lane may vanish under a tree for a few metres
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(q|m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),connectivity=8);ok=np.zeros(n,bool);ok[np.unique(lab[m>0])]=True;ok[0]=False;return(ok[lab]&(q>0)).astype(np.uint8)
PV=paved()
# and the lanes and tracks it loses (LANES in way.py)
for w,_,l in LANES:cv2.polylines(PV,[np.int32([[(2770000+e-E0)*8,(TOP-1200000-n)*8] for e,n in l]).reshape(-1,1,2)],False,1,max(1,round(w)),cv2.LINE_8,3)
for e,n,r in NOT:cv2.circle(PV,(int(2770000+e-E0),int(TOP-1200000-n)),r,0,-1)
print('paved ground from the air: %d square metres, of which in the land register too %d'%(PV.sum(),(PV&RD).sum()))
bad=cv2.dilate(BM|RD|PV|half1(MW),np.ones((3,3),np.uint8))
# leafy or spruce. colour alone does not tell them apart in these pictures, so by eye: from about 1200 m down the woods are beech and other leafy trees, above it spruce. SHARE: where that is not so, [E from, to, N from, to, share of leafy trees], in metres beyond 2770000 and 1200000. alike stand together, and what is darker than its surroundings is rather a spruce
SHARE=[(4180,4265,1345,1430,.08),(4380,6000,1500,3000,.10),(4120,4380,1640,2600,.25),(3700,4120,1700,2300,.62),(3250,3900,2080,2560,.50),(3100,3700,2560,3500,.55),(2540,2632,2950,3280,.35),(1100,2560,2500,3260,.45)]
can0=((VH>4)|(W1>0)).astype(np.float32);cl=cv2.GaussianBlur(A.sum(2).astype(np.float32)/3*can0,(0,0),2.2)/(cv2.GaussianBlur(can0,(0,0),2.2)+1e-3);cw=cv2.GaussianBlur(cl*can0,(0,0),25)/(cv2.GaussianBlur(can0,(0,0),25)+1e-3);_n=np.random.default_rng(5).random((HM//24+3,WM//24+3)).astype(np.float32);_n=cv2.resize(_n,(WM,HM),interpolation=cv2.INTER_CUBIC)
def leafy(x,y):
    e,n=E0+x-2770000,TOP-y-1200000;p=.06+.80*(1-sst(1080,1330,Hn[min(NH-1,max(0,int((TOP-y-NN)/2.5))),min(NW-1,int(x/2.5))]))
    for a,b,c_,d,v in SHARE:
        if a<=e<b and c_<=n<d:p=v;break
    return float(np.clip(p+(_n[y,x]-.5)*min(1,4*p*(1-p))*.8+.18*np.tanh((cl[y,x]-cw[y,x])/12),.02,.97))
# ---------- trees. east of E 2774700 and near the first road those of the first road, as they are
K=json.load(open(UP+'trees.json'));T=[t for t in K if 2774700<=t[0]<E0+WM and t[1]>TOP-HM];old=len(T);grid={}
def free(e,n,r):
    i,j=int(e//5),int(n//5);k=int(r//5)+1
    return all((p[0]-e)**2+(p[1]-n)**2>=r*r for a in range(-k,k+1) for b in range(-k,k+1) for p in grid.get((i+a,j+b),()))
def keep(e,n):grid.setdefault((int(e//5),int(n//5)),[]).append((e,n))
for t in T:keep(t[0],t[1])
sm=gaussian_filter(VH,1.6);pk=(maximum_filter(sm,size=5)==sm)&(sm>3.2)&(bad==0);pk[:,2774700-E0:]=False;ys,xs=np.nonzero(pk);seen=set()
for i in rng.permutation(len(ys)):
    x,y=int(xs[i]),int(ys[i])
    if(x//4,y//4)in seen:continue
    seen.add((x//4,y//4));e=E0+x+rng.uniform(-.5,.5);n=TOP-y+rng.uniform(-.5,.5);h=max(4.5,sm[y,x]*1.12)*rng.uniform(.88,1.12);T.append([round(e,1),round(n,1),round(float(h),1),int(rng.random()<leafy(x,y))]);keep(e,n)
tops=len(T)-old
# a closed canopy is filled up, close together along the road, wider apart farther off. nothing new within sight of the shared stretch
can=((VH>7)|((W1>0)&seenA&(lum<80)))&(bad==0);can=cv2.morphologyEx(can.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0;ys,xs=np.nonzero(can);e=E0+xs+.5;n=TOP-ys-.5;D,J=TW.query(np.c_[e,n],distance_upper_bound=520);ds=TS.query(np.c_[e,n],distance_upper_bound=140)[0];ok=np.flatnonzero(np.isfinite(D)&((J>FORK+20)&~np.isfinite(ds)|(J>FORK+60)&(D<16)));n0=len(T)
for i in rng.permutation(ok):
    d=D[i];r=4.3 if d<32 else 5.6 if d<75 else 7.4 if d<200 else 9.5;a=e[i]+rng.uniform(-.4,.4);b=n[i]+rng.uniform(-.4,.4)
    if not free(a,b,r):continue
    keep(a,b);v=VH[ys[i],xs[i]];h=float(np.clip(v if v>7 else 15,9,24)*rng.uniform(.72,1.12))
    if d<13 and rng.random()<.5:h=rng.uniform(4.5,9)
    T.append([round(float(a),1),round(float(b),1),round(h,1),int(rng.random()<leafy(xs[i],ys[i])),1])
print('trees',len(T),'of the first road',old,'new tops',tops,'filled',len(T)-n0,'leafy among the new %.2f'%np.mean([t[3] for t in T[old:]]));json.dump(T,open(HERE+'trees.json','w'),separators=(',',':'))
# ---------- how much wood stands at a place, 0 to 254; 255: nobody has looked. where the first road has it, its own
known=cov|(half1((np.asarray(c[::2,::2]).min(2)<250).astype(np.uint8))>0)&seenA;C=np.clip(gaussian_filter(np.maximum(VH>4,np.maximum(can,(W1>0)&~cov)).astype(np.float32),2.5)*1.25,0,1);C=np.where(known,(C*254).astype(np.uint8),255).astype(np.uint8)
K8=np.fromfile(UP+'cover.u8',np.uint8).reshape(5085,3600);x=2774700-E0;y=TOP-1202755;yy,xx=np.mgrid[0:HM,0:WM];gE=E0+xx;gN=TOP-yy;kn=np.where((gN>1200482)&(gE<2777096),(gE>2774702)&(gN<1202456),(gE>2774702)&(gN>1199790)&(gE<2775900));KC=np.full((HM,WM),255,np.uint8);h=min(5085,HM-y);w=min(3600,WM-x);KC[y:y+h,x:x+w]=np.minimum(K8[:h,:w],254);C=np.where(kn,KC,C);C.astype(np.uint8).tofile(HERE+'cover.u8');del yy,xx,gE,gN,kn,KC
# ---------- side roads, yards, water and the railway as nets that lie on the ground
def smooth(P,s):
    if len(P)<12:return P
    from scipy.ndimage import gaussian_filter1d as f;P=P.astype(float);return np.c_[f(P[:,0],s,mode='wrap'),f(P[:,1],s,mode='wrap')]
SURF=[]
def tri(m,kind,reach,step,eps,whole=None,inner=0,**more):
    n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);dt=cv2.distanceTransform(m if whole is None else whole,cv2.DIST_L2,5)
    for i in range(1,n):
        if st[i,4]<120:continue
        x0,y0,w,h=st[i,:4];yy,xx=np.mgrid[y0:y0+h:6,x0:x0+w:6];e=np.array(en(xx.ravel(),yy.ravel())).T
        if TA.query(e)[0].min()>reach:continue
        q=(lab[y0:y0+h,x0:x0+w]==i).astype(np.uint8)
        # only what lies within reach, so that the valley's whole net of roads need not be made into triangles
        gy,gx=np.mgrid[0:h:8,0:w:8];far=(TA.query(np.array(en(gx.ravel()+x0,gy.ravel()+y0)).T)[0]>reach+12).reshape(gy.shape).astype(np.uint8);q[cv2.resize(far,(gy.shape[1]*8,gy.shape[0]*8),interpolation=cv2.INTER_NEAREST)[:h,:w]>0]=0
        q=cv2.copyMakeBorder(q,1,1,1,1,cv2.BORDER_CONSTANT,value=0);cs,_=cv2.findContours(q,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);V=[]
        for C_ in cs:
            P=cv2.approxPolyDP((smooth(C_[:,0],3)*8).round().astype(np.int32)[:,None] if kind==9 else C_,eps*(8 if kind==9 else 1),True)[:,0].astype(float)/(8 if kind==9 else 1)
            if len(P)<3:continue
            for a,b in zip(P,np.roll(P,-1,0)):
                k=max(1,int(round(np.hypot(*(b-a))/(step*2.6 if kind==9 else step*2))));V+=[(a+(b-a)*t/k) for t in range(k)]
        s2=step*2;gy,gx=np.mgrid[s2/2:h:s2,s2/2:w:s2];gx=gx+(np.arange(gx.shape[0])%2)[:,None]*s2/2;g=np.c_[gx.ravel(),gy.ravel()];g=g[(g[:,0]<w-1)&(g[:,1]<h-1)];ok=(q[1:-1,1:-1][g[:,1].astype(int),g[:,0].astype(int)]>0)&(dt[y0:y0+h,x0:x0+w][g[:,1].astype(int),g[:,0].astype(int)]>s2*.38);V=np.array(V+(g[ok]+1).tolist())
        if len(V)<3:continue
        V=np.unique(np.round(V,1),axis=0)
        if len(V)<4:continue
        t=Delaunay(V).simplices;c_=V[t].mean(1);mid=[(V[t[:,a]]+V[t[:,(a+1)%3]])/2 for a in range(3)];Q_=cv2.dilate(q,np.ones((3,3),np.uint8));I=lambda p:Q_[p[:,1].round().astype(int),p[:,0].round().astype(int)]>0
        t=t[I(c_)&I(mid[0])&I(mid[1])&I(mid[2])];vv=np.array(en(V[:,0]-1+x0,V[:,1]-1+y0)).T
        if not len(t):continue
        o=TA.query(vv[t].mean(1))[0];t=t[(o<reach)&(o>=inner)]
        if not len(t):continue
        u,inv=np.unique(t,return_inverse=True);SURF.append(dict(kind=kind,e=[round(float(dt[min(H-1,max(0,int(round(y0+V[i,1]-1)))),min(W-1,max(0,int(round(x0+V[i,0]-1))))])/2,2) for i in u],v=np.round(vv[u],2).tolist(),t=inv.reshape(-1).tolist(),**(dict(g=[int(v<3) for v in GRAVEL.query(vv[u])[0]]) if kind==9 and GRAVEL.query(vv[u])[0].min()<3 else {}),**more))
g=[(WAY[i,0],WAY[i,1],float(hw(i))) for i in range(0,len(WAY),2)];u=cv2.GaussianBlur(cv2.resize(PV*255,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),1.6);MRd|=(u>112).astype(np.uint8);MRd[cv2.resize(BM,(W,H),interpolation=cv2.INTER_NEAREST)>0]=0;del u;full=MRd.copy();road=MRd
P8=lambda e,n:tuple(int(round(v*8)) for v in px(e,n))
for(a,b,w),(a2,b2,_)in zip(g,g[1:]):cv2.line(full,P8(a,b),P8(a2,b2),1,int(round((w+.3)*4)),cv2.LINE_8,3)
for(a,b,w),(a2,b2,_)in zip(g,g[1:]):cv2.line(road,P8(a,b),P8(a2,b2),0,int(round((w+.15)*4)),cv2.LINE_8,3)
road=cv2.morphologyEx(road,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));road=((cv2.dilate(road,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))>0)&(full>0)).astype(np.uint8)
# nothing is paved beside a bridge but its deck
for a,b in BRIDGES:cv2.fillPoly(road,[np.int32([P8(*q) for q in beam(a-1,b+1,13)])],0,cv2.LINE_8,3)
R1=half1(road)
R1.tofile(HERE+'roads.u8')
tri(road,9,230,1.7,.7,full);# the land register colours the whole bed of a stream as water. near the road it is a bed of gravel (bed=1), with the thread of water that brooks.json tells
tri(MW,8,150,2.6,.9,bed=1);tri(MW,8,900,9,2.2,inner=146);tri(MR,10,420,6,2)
print('surfaces',[(k,len([1 for s in SURF if s['kind']==k]),sum(len(s['v']) for s in SURF if s['kind']==k),sum(len(s['t'])//3 for s in SURF if s['kind']==k)) for k in(8,9,10)]);SURF=[s for s in SURF if s['kind']!=9 or abs(s['v'][0][0]-2772393)>16 or abs(s['v'][0][1]-1203412)>16]   # a wall in the meadow at s 10332, no path, as the picture at a tenth of a metre shows
json.dump(SURF,open(HERE+'surf.json','w'),separators=(',',':'))
# ---------- the brooks below the bridges, from the ground model: from the lowest point under the deck step by step to where it lies lowest ahead, 130 m up and down. a turn has its price, or in a broad bed the way up would soon lead down again. how wide the water is, is a guess
def brook(a,b,w):
    s=np.arange(a,b+.1,.5);P=np.c_[np.interp(s,np.arange(len(WAY)),WAY[:,0]),np.interp(s,np.arange(len(WAY)),WAY[:,1])];i=int(np.argmin(h16(P[:,0],P[:,1])));d=P[min(i+3,len(P)-1)]-P[max(i-3,0)];right=math.atan2(-d[0],d[1]);o=[];turn=np.linspace(-1,1,21)
    for h in(right,right+math.pi):          # to the right of the road, which is up the valley here, and to its left
        p=P[i];q=[]
        for k in range(65):
            c=p+2*np.c_[np.cos(h+turn),np.sin(h+turn)];z=np.mean([h16(c[:,0]+x,c[:,1]+y) for x,y in((0,0),(.6,0),(-.6,0),(0,.6),(0,-.6))],0)+.55*turn**2
            if np.isnan(z).any():break
            j=int(np.argmin(z));p=c[j];q.append(p);h+=turn[j]*.5
        o.append(q)
    L=np.array(o[0][::-1]+[P[i]]+o[1])
    for k in range(3):L[1:-1]=(L[:-2]+2*L[1:-1]+L[2:])/4
    return dict(s=[a,b],w=w,p=np.round(L,2).tolist())       # downhill
B=[brook(a,b,w) for (a,b),w in zip(BRIDGES,(1.7,1.6,.9,.9))];json.dump(B,open(HERE+'brooks.json','w'),separators=(',',':'));print('brooks',[(b['s'][0],len(b['p'])) for b in B])
