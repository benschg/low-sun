# every tree and every bush: python3 trees.py. a minute. run houses.py first. writes trees.json and bushes.json
# trees.json: [E, N, height, 1 leafy or 0 needles] and, within 130 m of the road, [.., 0, how far its branches reach]: the first four as at Schiers, so that k2/build.mjs can read them. fifth number 1: filled in, where from afar one sees only a closed canopy
# bushes.json: what is lower than 3 m, within 130 m of the road: [E, N, height, how far it reaches, kind]. kind 0 green alder, willow and other leafy scrub, 1 young spruce, 2 low growth under a metre (alpine rose, juniper, bilberry)
# within 285 m of the road every top is read from the surface model less the ground at half a metre. beyond, from the height of the vegetation of the forest inventory, wider and wider apart
from way import *
from scipy.ndimage import maximum_filter,gaussian_filter
rng=np.random.default_rng(3);T=heights('top');G=heights('ground');A=air();HS=json.load(open(HERE+'houses.json'));NE=needle();VH=veg();RG=reg()
BM=np.zeros((H,W),np.uint8)
for b in HS:cv2.fillPoly(BM,[np.int32(np.round((np.c_[(np.array(b['poly'])[:,0]-E0)*2,(TOP-np.array(b['poly'])[:,1])*2])*8))],1,cv2.LINE_8,3)
RIM=cv2.dilate(BM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));BM=cv2.dilate(BM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
def lookup(M,e,n,step):i=((np.asarray(e)-X0)/step).astype(int);j=((Y1-np.asarray(n))/step).astype(int);return M[j.clip(0,M.shape[0]-1),i.clip(0,M.shape[1]-1)]
NF=np.where(np.isfinite(NE),NE,0).astype(np.float32);NK=np.isfinite(NE).astype(np.float32);NS=gaussian_filter(NF,1.5)/(gaussian_filter(NK,1.5)+1e-6);NW_=gaussian_filter(NK,1.5)
ALT=np.fromfile(HERE+'near.f32',np.float32).reshape(round(BH/2.5),round(BW/2.5));alt=lambda e,n:ALT[((np.asarray(n)-Y0)/2.5).astype(int).clip(0,round(BH/2.5)-1),((np.asarray(e)-X0)/2.5).astype(int).clip(0,round(BW/2.5)-1)]
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
S=[]   # one row a top: E, N, height, reach, how much lower it is 1 m, 2 m and 3 m from its top, colour of the lit crown
N=1000;M=24
for ty in range(0,H,N):
    for tx in range(0,W,N):
        y0,x0,y1,x1=max(0,ty-M),max(0,tx-M),min(H,ty+N+M),min(W,tx+N+M);u=np.array(T[y0:y1,x0:x1])-np.array(G[y0:y1,x0:x1])
        if not np.isfinite(u).any():continue
        no=np.isnan(u);u[no]=0;u=np.clip(u,0,45);u[BM[y0:y1,x0:x1]>0]=0;s=np.where(u>5,gaussian_filter(u,1.5),gaussian_filter(u,.9));big=(maximum_filter(s,size=5)==s)&(s>.55)&~no
        big[:max(0,ty-y0)]=False;big[:,:max(0,tx-x0)]=False;big[ty-y0+N:]=False;big[:,tx-x0+N:]=False;j,i=np.nonzero(big)
        if not len(j):continue
        a=np.array(A[y0:y1,x0:x1]).astype(np.float32);p=np.pad(u,8);pa=np.pad(a,((8,8),(8,8),(0,0)));yy,xx=np.mgrid[-8:9,-8:9];rr=np.hypot(yy,xx)/2;h=maximum_filter(u,size=3)[j,i];out=[]
        for k in range(len(j)):
            w=p[j[k]:j[k]+17,i[k]:i[k]+17];f=w/max(h[k],.1);ring=[float(np.mean(f[(rr>=r-.3)&(rr<=r+.3)])) for r in(1.,2.,3.)]
            reach=next((r for r in np.arange(.5,4.1,.5) if f[(rr>=r-.25)&(rr<=r+.25)].mean()<.45),4.2);c=pa[j[k]:j[k]+17,i[k]:i[k]+17][rr<1.6];c=c[c.sum(1)>=np.median(c.sum(1))].mean(0);thick=(w[rr<1.05]>.4*h[k]).mean();out.append((E0+(x0+i[k]+.5)/2,TOP-(y0+j[k]+.5)/2,h[k],reach,*ring,*c,thick))
        S+=out
S=np.array(S);print('tops in the surface model',len(S));S=S[S[:,10]>.55]          # a mast, a wire or a post is thinner than any crown
d,m=TW.query(S[:,:2]);keep=(d<285);S,d,m=S[keep],d[keep],m[keep]
# not on the road and not on the decks of bridges, where cars and rails stand up
off=d>hw(m)+.5
for a,b in BRIDGES:off&=~((m>a-3)&(m<b+3)&(d<6))
# and close to a house only what is green: the rest is the edge of its roof
x,y=px(S[:,0],S[:,1]);off&=(RIM[y.astype(int).clip(0,H-1),x.astype(int).clip(0,W-1)]==0)|(S[:,8]>S[:,7]*1.03)&(S[:,8]>S[:,9]*1.06)
S,d,m=S[off],d[off],m[off];z=alt(S[:,0],S[:,1])
# ---------- needles or leaves. learned from where the forest inventory is sure of itself, by the shape of the crown, its colour and how high it stands, then given to each tree
share=lookup(NS,S[:,0],S[:,1],5);sure=lookup(NW_,S[:,0],S[:,1],5)>.8;c=S[:,7:10];l=c.sum(1)/3+1;X=np.c_[S[:,4]-.8,S[:,5]-.55,S[:,6]-.35,np.log(l/70),c[:,1]/l-1.1,c[:,0]/l-.98,c[:,2]/l-.92,(S[:,2]-15)/10,(z-1250)/300,((z-1250)/300)**2,np.ones(len(S))];big=S[:,2]>6
tr=np.flatnonzero(big&sure&((share>.93)|(share<.12)));y=(share[tr]<.5).astype(float);w=np.where(y>0,.5/max(y.mean(),1e-3),.5/max(1-y.mean(),1e-3));B=np.zeros(X.shape[1])
for _ in range(25 if y.sum()>60 else 0):   # logistic regression by Newton steps
    p=1/(1+np.exp(-X[tr]@B));g=X[tr].T@(w*(y-p))-.5*B;Q=(X[tr]*(w*p*(1-p))[:,None]).T@X[tr]+.5*np.eye(len(B));B=B+np.linalg.solve(Q,g)
logit=X@B;p=1/(1+np.exp(-logit));print('leaves or needles: right for',((p[tr]>.5)==y).mean().round(3) if y.sum()>60 else 'too few leafy ones to learn from','the inventory has its say alone','of',len(tr),'sure ones; weights',B.round(1))
# the inventory has its say where it knows the wood (seen from the air it takes too many trees for leafy ones: a quarter off), and above 1500 m a tall tree is a spruce. the more doubtful a tree, the more chance decides, so that a mixed wood stays mixed
pri=np.where(lookup(NW_,S[:,0],S[:,1],5)>.3,np.clip(.75*(1-share),.03,.8),.95-.90*sst(1000,1420,z));q=logit*.55+np.log(pri/(1-pri))*.8;q-=np.where((z>1500)&(S[:,2]>5.5),5,0);leaf=rng.random(len(S))<1/(1+np.exp(-q*1.6))
# between 1200 and 1650 m the maples and ashes that stand by themselves on the meadows are unlike the trees the inventory is sure of: they are lighter and greener than the spruces and hardly ever over 22 m high (the numbers were set by thirteen round and five pointed crowns read off by eye)
mid=(z>1200)&(z<1650)&(S[:,2]>3)&~sure&(share<.6);q=(c[:,1]/l-1.15)/.025+(18-S[:,2])/6+(.5-share)/.25+(l>75)*.5-1.;leaf=np.where(mid,q+rng.normal(0,.35,len(S))>0,leaf)
# on the alp the scrub is green alder, up to 5 m high and rounded, and what stands out of it to a point is a spruce
alp=z>1560;leaf=np.where(alp&~mid,(S[:,2]<5)|(S[:,5]>.66)&(S[:,2]<8),leaf);low=S[:,2]<np.where(alp,3.,3.);cone=(S[:,4]<.70)&(S[:,2]>1.6);leaf=np.where(alp&cone&(S[:,5]<.38)&(S[:,2]>2.6),False,leaf);kind=np.where(S[:,2]<.95,2,np.where(cone&(z>1150),1,0));tree=np.where(alp,(S[:,2]>=6)|~leaf,~low)
TREES=[];g={}
def free(e,n,r):
    i,j=int(e//5),int(n//5);k=int(r//5)+1;return all((a-e)**2+(b-n)**2>=r*r for x in range(-k,k+1) for y in range(-k,k+1) for a,b in g.get((i+x,j+y),()))
def put(e,n):g.setdefault((int(e//5),int(n//5)),[]).append((e,n))
R1_=lambda v:round(float(v),1);NEAR_=130
for i in np.argsort(-S[:,2]*(1+.0*d)):
    if not tree[i]:continue
    e,n,h,re=S[i,:4];r=max(1.6,.45*re+.07*h) if d[i]<60 else 3.2 if d[i]<110 else 4.6 if d[i]<200 else 6.4
    if not free(e,n,r):continue
    put(e,n);TREES.append([R1_(e),R1_(n),R1_(h),int(leaf[i])]+([0,R1_(re)] if d[i]<NEAR_ else []))
n1=len(TREES);print('trees within 285 m',n1,'leafy',np.mean([t[3] for t in TREES]).round(2),'within 45 m',int((d[tree]<45).sum()))
# ---------- farther off: the tops of the inventory's picture, and a closed canopy filled up
kern=gaussian_filter(VH,.7);pk=(maximum_filter(kern,size=5)==kern)&(kern>3.4);j,i=np.nonzero(pk);e=X0+i*2+1.;n=Y1-j*2-1.;j2,i2=np.nonzero((VH>7)&~pk);sel=rng.random(len(j2))<.35;e2=X0+i2[sel]*2+1.;n2=Y1-j2[sel]*2-1.
E_=np.r_[e,e2];N_=np.r_[n,n2];hh=np.r_[kern[j,i]*1.12,VH[j2[sel],i2[sel]]];fill=np.r_[np.zeros(len(e)),np.ones(len(e2))];D=TW.query(np.c_[E_,N_])[0];house=lookup(cv2.dilate((np.asarray(RG[::2,::2])==1).astype(np.uint8),np.ones((5,5),np.uint8)),E_,N_,1)>0;ok=(D>283)&~house;o=np.flatnonzero(ok);o=o[np.lexsort((rng.random(len(o)),fill[o]))]
sh=lookup(NS,E_,N_,5);kn=lookup(NW_,E_,N_,5)>.3;zz=alt(E_,N_);pl=np.where(kn,.75*(1-sh),.95-.90*sst(1000,1420,zz));noise=cv2.resize(np.random.default_rng(5).random((BH//30+2,BW//30+2)).astype(np.float32),(BW,BH),interpolation=cv2.INTER_CUBIC)
for i in o:
    r=8. if D[i]<450 else 9.5 if D[i]<800 else 12. if D[i]<1500 else 15.5
    if not free(E_[i],N_[i],r):continue
    a=E_[i]+rng.uniform(-.9,.9);b=N_[i]+rng.uniform(-.9,.9);put(a,b);h=float(np.clip(hh[i],3.2,38)*rng.uniform(.9,1.08));v=float(lookup(noise,a,b,1));lf=int(rng.random()<pl[i]+(v-.5)*min(1,4*pl[i]*(1-pl[i]))) if zz[i]<1500 or h<4.5 else 0;TREES.append([R1_(a),R1_(b),R1_(h),lf]+([1] if fill[i] else []))
print('trees beyond',len(TREES)-n1,'filled in',sum(len(t)==5 for t in TREES));json.dump(TREES,open(HERE+'trees.json','w'),separators=(',',':'))
# ---------- bushes
BU=[];g.clear()
for i in np.argsort(-S[:,2]):
    if tree[i] or d[i]>NEAR_:continue
    e,n,h,re=S[i,:4];r=.75+.35*re if d[i]<40 else 1.6+.3*re
    if not free(e,n,r):continue
    if h<.95 and z[i]<1450:continue                                  # tall grass and garden beds, not worth a bush
    put(e,n);BU.append([R1_(e),R1_(n),R1_(h),R1_(max(.4,min(re,2.6))),int(kind[i])])
json.dump(BU,open(HERE+'bushes.json','w'),separators=(',',':'));import collections;print('bushes',len(BU),collections.Counter(b[4] for b in BU),'files',[os.path.getsize(HERE+f)//1000 for f in('trees.json','bushes.json')],'kB')
