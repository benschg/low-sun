# what is paved beside the lane to Rüti: side streets, yards, turnouts, as the grid of a metre from which the builder takes the ground below, the asphalt that is drawn and the room to ride. the same steps and the same form as ../../schiers/real/schiers/sides.py (which says what the numbers mean), from own/surf.json and the houses; then put together with the grid of the road to Schiers: ../k2/sides-rueti.bin holds both
# python3 sides.py [show=8100,8890 to=folder/]   prints every place it finds. run it after join.py
import struct,zlib
from way import *
A=dict(x.split('=',1) for x in sys.argv[1:]);GE,GN,GW,GH=2772100,1200400,3500,3300;K=4;FAR=45;TILE=16;S0=FORK;L=len(WAY);NEAR_=[2773000,1200250,2773700,1201500]
X0,Y0,X1,Y1=NEAR_;w,h=(X1-X0)*K+1,(Y1-Y0)*K+1;disc=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*round(r*K)+1,)*2);fill=lambda M,q,v=1:cv2.fillPoly(M,[np.int32(np.round((np.asarray(q)-[X0,Y0])*K*16))],v,cv2.LINE_8,4)   # one picture for the whole corridor. row 0 lies in the south
def strip(P,h_):
    d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None]+1e-9;r=np.c_[d[:,1],-d[:,0]]*h_[:,None];a,b=P-r,P+r;M=np.zeros((h,w),np.uint8)
    for i in range(len(P)-1):fill(M,[a[i],b[i],b[i+1],a[i+1]])
    return M
road=strip(WAY[FORK-300:],hw(np.arange(FORK-300,L)));arm=strip(ARM,hwk(FORK+np.arange(len(ARM))))&(1-road);way=road|arm;net=np.zeros((h,w),np.uint8);house=net.copy()
for q in json.load(open(HERE+'own/surf.json')):
    if q['kind']==9:
        v=np.array(q['v'])
        for t in np.array(q['t']).reshape(-1,3):fill(net,v[t])
for b in json.load(open(HERE+'world/houses.json')):
    for x,y,a,l in b['p']:
        if X0<x<X1 and Y0<y<Y1:c,q=math.cos(b['t']),math.sin(b['t']);a+=.55;l+=.55;fill(house,[(x+c*i*a/2-q*j*l/2,y+q*i*a/2+c*j*l/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
lane=lambda M,l,wide,v:cv2.polylines(M,[np.int32(np.round((np.array(l)+[2770000-X0,1200000-Y0])*K*16)).reshape(-1,1,2)],False,v,round(wide*K),cv2.LINE_8,4)
for w_,_,l in LANES:lane(net,l,w_+3.4,0)          # a lane read off by eye is as wide as it says, not as the net has it
want=cv2.dilate(net,disc(.12))&(1-house)&(1-cv2.dilate(way,disc(.2)));want&=cv2.dilate(cv2.morphologyEx(want,cv2.MORPH_OPEN,disc(1)),disc(1.2))
hand=np.zeros((h,w),np.uint8)
for w_,_,l in LANES:lane(hand,l,w_,1)
for _,l in YARDS:fill(hand,np.array(l)+[2770000,1200000])
want=(want|hand)&(1-way)&(1-house)
U=want|(cv2.morphologyEx(want|way,cv2.MORPH_CLOSE,disc(1.7))&cv2.dilate(want,disc(2.6))&(1-house));U=cv2.morphologyEx(U|way,cv2.MORPH_OPEN,disc(.8))|way      # joined to the road, and a disc rolled along the inner corners makes a mouth of each
n,lab,st,_=cv2.connectedComponentsWithStats(1-U,connectivity=4)
for i in range(1,n):
    if st[i,4]<14*K*K:
        m=lab==i
        if not house[m].any() and want[cv2.dilate(m.astype(np.uint8),disc(.6))>0].any():U[m]=1
gx,gy=np.meshgrid(X0+np.arange(0,w,K)/K,Y0+np.arange(0,h,K)/K);d=TR.query(np.c_[gx.ravel(),gy.ravel()])[0].reshape(gx.shape);big=lambda M:cv2.resize(M.astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST);OURS=lead(gx,gy)>0;side=U&big((d<FAR)&OURS)&(1-way)      # only what is close to this road and not to the other one
for a,b in BRIDGES:fill(side,beam(a-1,b+1,13),0)
for l in bare():fill(side,l,0)
side&=1-way
deep=cv2.distanceTransform(side,cv2.DIST_L2,5)/K;n,lab,st,ce=cv2.connectedComponentsWithStats(side,connectivity=4)
for i in range(1,n):
    m=lab==i;rim=cv2.dilate(m.astype(np.uint8),disc(.6))>0;a=st[i,4]/K/K
    if a<(16 if way[rim].any() else 90) or a<45 and deep[m].max()<1.45 and not (hand[m].mean()>.3 and a>5):side[m]=0      # pieces that hang on nothing, and slivers along the road where it is a little wider than the course. what was read off by eye stays
    else:e_,n_=X0+ce[i][0]/K,Y0+ce[i][1]/K;t,s=TR.query((e_,n_));s=min(s+FORK+1,L-2);v=WAY[s+1]-WAY[s-1];g=((e_-WAY[s][0])*v[1]-(n_-WAY[s][1])*v[0])/np.hypot(*v);print('s %d u %+.1f at %.1f %.1f: %.0f m2, %.1f m deep, read off by eye %.0f%%'%(s,g,e_-2770000,n_-1200000,a,deep[m].max()*2,100*hand[m].mean()))
for z in A.get('show','').split(','):
    if z:
        sys.path.insert(0,HERE);x,y=WAY[int(z)];r=28;B=np.zeros((r*2*10,r*2*10,3),np.uint8)
        for q,b in dict(A=(3140,1300,3260,1440),B=(3160,1160,3280,1300),C=(3160,1020,3280,1160),D=(3150,900,3290,1020),E=(3250,780,3390,900),F=(3280,640,3400,780),G=(3310,500,3430,640),H=(3370,380,3490,500)).items():
            i=cv2.imread(HERE+f'raw/air_{q}.jpg');M=np.float32([[1,0,(b[0]+2770000-x+r)*10],[0,1,(y+r-b[3]-1200000)*10]]);o=cv2.warpAffine(i,M,(r*20,r*20));B=np.where(o.sum(2,keepdims=True)>0,o,B)
        C=B.copy()
        for m,c in((side,(255,60,255)),(way,(0,220,255)),(house,(0,120,255))):
            M=np.float32([[10/K,0,(X0-x+r)*10],[0,-10/K,(y+r-Y0)*10]]);k=cv2.warpAffine(m,M,(r*20,r*20),flags=cv2.INTER_NEAREST);cs,_=cv2.findContours(k,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(C,cs,-1,c,2)
        cv2.imwrite(A.get('to','/tmp/')+f'sides_{z}.jpg',np.hstack([B,C]),[1,88])
# ---------- the distances
dt=lambda M:(cv2.distanceTransform(M,cv2.DIST_L2,5)-cv2.distanceTransform(1-M,cv2.DIST_L2,5))/K
sd=cv2.GaussianBlur(dt(side|way),(0,0),.45*K);so=dt(side);use=cv2.dilate(side,disc(9))[::K,::K]>0;v,v2=[np.clip(np.round(q[::K,::K]*16),-127,127).astype(np.int8) for q in(sd,so)];s=TR.query(np.c_[gx.ravel(),gy.ravel()])[1].reshape(gx.shape)+FORK+1
hard=np.concatenate([along(l) for w_,g,l in LANES if not g]);soft=np.zeros((h,w),np.uint8)
for g,l in YARDS:
    if g:fill(soft,np.array(l)+[2770000,1200000])
gravel=(GRAVEL.query(np.c_[gx.ravel(),gy.ravel()])[0]<3).reshape(gx.shape)|(cv2.dilate(soft,disc(2))[::K,::K]>0);no=(1+(s-2152)//100%126+128*gravel).astype(np.uint8)
# ---------- together with the grid of the other road: a cell is ours if the lane is nearer to it, and that of the other survey otherwise. tile by tile as there
D=zlib.decompress(open(OLD+'../../k2/sides-schiers.bin','rb').read());NT=struct.unpack('<H',D[6:8])[0];S=TILE*TILE;o=8+NT*4;tiles={}
for t in range(NT):k=struct.unpack('<hh',D[8+t*4:12+t*4]);tiles[k]=[np.frombuffer(D,ty,S,o+(q*NT+t)*S).reshape(TILE,TILE).copy() for q,ty in((0,np.int8),(2,np.uint8),(1,np.int8))]
was=sum(int((t[1]>0).sum()) for t in tiles.values());blank=lambda:[np.full((TILE,TILE),-127,np.int8),np.zeros((TILE,TILE),np.uint8),np.full((TILE,TILE),-127,np.int8)];gone=got=0
for k,t in tiles.items():
    i,j=np.meshgrid(GE+k[0]*TILE+np.arange(TILE),GN+k[1]*TILE+np.arange(TILE));m=(lead(i,j)>0)&(t[1]>0)
    if m.any():gone+=int(m.sum());t[0][m]=-127;t[2][m]=-127;t[1][m]=0
for j,i in zip(*np.nonzero(use&OURS)):
    e,n_=X0+i-GE,Y0+j-GN
    if e<0 or n_<0 or e>=GW or n_>=GH:continue
    t=tiles.setdefault((e//TILE,n_//TILE),blank());b,a=n_%TILE,e%TILE;t[0][b,a]=v[j,i];t[2][b,a]=v2[j,i];t[1][b,a]=no[j,i];got+=1
keys=sorted(k for k,t in tiles.items() if (t[1]>0).any());raw_=struct.pack('<4sHH',b'SIDE',TILE,len(keys))+b''.join(struct.pack('<hh',*k) for k in keys)+b''.join(tiles[k][q].tobytes() for q in(0,2,1) for k in keys);z=zlib.compress(raw_,9);open(HERE+'../k2/sides-rueti.bin','wb').write(z);print('tiles',NT,'now',len(keys),'cells of the other road',was,'given up',gone,'ours',got,'bytes',len(z),'paved beside the lane %d m2'%(side.sum()/K/K))
