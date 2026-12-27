# what is paved beside the new road, as one picture from which the ground below it, the asphalt that is drawn and the room to ride all come (../../k2/sides.mjs; the same as streets/k2/j/raster.py does for the first road, but from surf.json alone). writes ../../k2/sides-schiers.bin
# for a grid of 1 m in the Swiss grid from E0,N0: how far each point lies from the edge of everything paved, the road itself included (+ inside), how far from the edge of what lies beside the road, both in 1/16 m, and a number that grows along the road. python3 sides.py [show=5230,8120]
import math,struct,zlib
from way import *
A=dict(x.split('=',1) for x in sys.argv[1:]);GE,GN,GW,GH=2772100,1200400,3500,3300;K=4;FAR=45;TILE=16;S0=2152;L=len(WAY)
disc=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*round(r*K)+1,)*2)
def line(P,h):
    d=np.gradient(P,axis=0);d/=np.hypot(d[:,0],d[:,1])[:,None]+1e-9;r=np.c_[d[:,1],-d[:,0]];return P-r*h[:,None],P+r*h[:,None]
RL,RR=line(WAY,hw(np.arange(L)));AL,AR=line(ARM,hwk(FORK+np.arange(len(ARM))))
NET=np.concatenate([np.array(q['v'])[np.array(q['t']).reshape(-1,3)] for q in json.load(open(HERE+'surf.json')) if q['kind']==9]);NB=np.c_[NET.min(1),NET.max(1)]
HS=[(x,y,w+.55,l+.55,b['t']) for b in json.load(open(HERE+'houses.json')) if not(b['area']<60 and (not b['roof'] or b['roof'][1]>b['roof'][0]*1.04)) for x,y,w,l in b['p']]
own=cKDTree(WAY[S0:]);old=cKDTree(np.r_[WAY[:S0],KWAY[FORK+56:FORK+700]]);tiles={}
# first, stretch by stretch, what is paved: 1 beside the road, 2 the road. all of it goes into one picture, and each stretch sees 30 m more than it gives, so that two neighbours never judge the same yard differently
ALL=np.zeros((GH*K,GW*K),np.uint8);cells=lambda x0,y0,h,w:(slice(max(0,(y0-GN)*K),max(0,(y0-GN)*K+h)),slice(max(0,(x0-GE)*K),max(0,(x0-GE)*K+w)))
def window(s,more):
    near=WAY[s:min(L,s+101)];x0,y0=[math.floor(near[:,k].min())-more for k in(0,1)];x1,y1=[math.ceil(near[:,k].max())+more for k in(0,1)];return x0,y0,x1,y1,(x1-x0)*K+1,(y1-y0)*K+1
for s in range(S0,L-1,100):
    x0,y0,x1,y1,w,h=window(s,FAR+30)
    fill=lambda M,q:cv2.fillPoly(M,[np.int32(np.round((np.asarray(q)-[x0,y0])*K*16))],1,cv2.LINE_8,4)   # row 0 lies in the south
    def strip(a,b):
        M=np.zeros((h,w),np.uint8)
        for i in np.flatnonzero((a[:-1,0]>x0-9)&(a[:-1,0]<x1+9)&(a[:-1,1]>y0-9)&(a[:-1,1]<y1+9)):fill(M,[a[i],b[i],b[i+1],a[i+1]])
        return M
    road=strip(RL,RR);arm=strip(AL,AR)&(1-road);way=road|arm;net=np.zeros((h,w),np.uint8);house=net.copy()
    for q in NET[(NB[:,2]>x0)&(NB[:,0]<x1)&(NB[:,3]>y0)&(NB[:,1]<y1)]:fill(net,q)
    for x,y,a,l,t in HS:
        if x0-20<x<x1+20 and y0-20<y<y1+20:c,q=math.cos(t),math.sin(t);fill(house,[(x+c*i*a/2-q*j*l/2,y+q*i*a/2+c*j*l/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    # a lane read off by eye is as wide as it says, not as the net has it
    lane=lambda M,l,wide,v:cv2.polylines(M,[np.int32(np.round((np.array(l)+[2770000-x0,1200000-y0])*K*16)).reshape(-1,1,2)],False,v,round(wide*K),cv2.LINE_8,4)
    for w_,_,l in LANES:lane(net,l,w_+3.4,0)
    # where the real road is only a little wider than the course, that is no side street
    want=cv2.dilate(net,disc(.12))&(1-house)&(1-cv2.dilate(way,disc(.2)));want&=cv2.dilate(cv2.morphologyEx(want,cv2.MORPH_OPEN,disc(1)),disc(1.2))
    # lanes read off by eye, as wide as they are
    eye=np.zeros((h,w),np.uint8)
    for w_,_,l in LANES:lane(want,l,w_,1);lane(eye,l,w_,1)
    want&=1-way&(1-house)
    # joined to the road, and a disc rolled along the inner corners makes a mouth of each
    U=want|(cv2.morphologyEx(want|way,cv2.MORPH_CLOSE,disc(1.7))&cv2.dilate(want,disc(2.6))&(1-house));U=cv2.morphologyEx(U|way,cv2.MORPH_OPEN,disc(.8))|way
    n,lab,st,_=cv2.connectedComponentsWithStats(1-U,connectivity=4)
    for i in range(1,n):
        if st[i,4]<14*K*K and not (house[lab==i]).any() and (want[cv2.dilate((lab==i).astype(np.uint8),disc(.6))>0]).any():U[lab==i]=1
    # and only what is close to this road, not to the stretch that comes from the first one
    X,Y=np.meshgrid(x0+np.arange(0,w,K)/K,y0+np.arange(0,h,K)/K);q=np.c_[X.ravel(),Y.ravel()];d=own.query(q)[0];big=lambda M:cv2.resize(M.reshape(X.shape).astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST);side=U&big((d<FAR)&(d<old.query(q)[0]))&(1-way);cut=np.zeros((h,w),np.uint8)
    for a,b in BRIDGES:fill(cut,beam(a-1,b+1,13))
    side&=1-cut;deep=cv2.distanceTransform(side,cv2.DIST_L2,5)/K
    n,lab,st,_=cv2.connectedComponentsWithStats(side,connectivity=4)
    for i in range(1,n):
        # what was read off by eye stays, however small
        if eye[lab==i].any():continue
        # pieces that hang on nothing: a patch in a meadow or the end of a track the picture shows only here and there
        if st[i,4]<(16 if (way[cv2.dilate((lab==i).astype(np.uint8),disc(.6))>0]).any() else 90)*K*K or st[i,4]<45*K*K and deep[lab==i].max()<1.45:side[lab==i]=0   # nor slivers along the road, where it is a little wider than the course
    a,b=cells(x0,y0,h,w);side&=big(cKDTree(WAY[max(S0,s-6):s+107]).query(q)[0]<FAR);p=ALL[a,b];p|=(side|way<<1)[max(0,(GN-y0)*K):,max(0,(GE-x0)*K):][:p.shape[0],:p.shape[1]]
    if any(s<=int(z)<s+100 for z in A.get('show','').split(',') if z):
        I=np.asarray(air());gx,gy=np.meshgrid(x0+np.arange(w)/K,y0+np.arange(h)/K);Q=cv2.remap(I[max(0,int(TOP-y1)):int(TOP-y0)+1,int(x0-E0):int(x1-E0)+1].copy(),(gx-E0-int(x0-E0)-.5).astype(np.float32),(TOP-gy-max(0,int(TOP-y1))-.5).astype(np.float32),cv2.INTER_CUBIC)
        q=side>0;Q[q]=(Q[q]*.65+np.array([200,60,255])*.35).astype(np.uint8);cs,_=cv2.findContours(way,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(Q,cs,-1,(0,220,255),1);cs,_=cv2.findContours(house,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(Q,cs,-1,(255,120,0),1);cv2.imwrite(A.get('to','/tmp/')+f'sides_{s}.jpg',Q[::-1],[1,88])
# then the distances, from the whole picture. the outer 8 m of each piece are left to its neighbour, there it does not see far enough
dt=lambda M:(cv2.distanceTransform(M,cv2.DIST_L2,5)-cv2.distanceTransform(1-M,cv2.DIST_L2,5))/K
for s in range(S0,L-1,100):
    x0,y0,x1,y1,w,h=window(s,FAR+18);x0,y0=max(x0,GE),max(y0,GN);p=ALL[cells(x0,y0,(y1-y0)*K,(x1-x0)*K)];side=p&1
    if not side.any():continue
    sd=cv2.GaussianBlur(dt(p&1|p>>1),(0,0),.45*K);so=dt(side);l=cv2.dilate(side,disc(9))[::K,::K].copy();l[:8]=l[-8:]=0;l[:,:8]=l[:,-8:]=0;v,v2=[np.clip(np.round(q[::K,::K]*16),-127,127).astype(np.int8) for q in(sd,so)]
    X,Y=np.meshgrid(x0+np.arange(v.shape[1]),y0+np.arange(v.shape[0]));no=1+(s-S0)//100%126+128*(GRAVEL.query(np.c_[X.ravel(),Y.ravel()])[0]<3).reshape(X.shape)
    for j in range(v.shape[0]):
        for i in np.flatnonzero(l[j]):
            e,n=x0+i-GE,y0+j-GN;t=tiles.setdefault((e//TILE,n//TILE),[np.full((TILE,TILE),-127,np.int8),np.zeros((TILE,TILE),np.uint8),np.full((TILE,TILE),-127,np.int8)]);b,a=n%TILE,e%TILE;t[0][b,a]=v[j,i];t[2][b,a]=v2[j,i];t[1][b,a]=no[j,i]
area=int((ALL&1).sum()/K/K)
keys=sorted(tiles);raw=struct.pack('<4sHH',b'SIDE',TILE,len(keys))+b''.join(struct.pack('<hh',*k) for k in keys)+b''.join(tiles[k][0].tobytes() for k in keys)+b''.join(tiles[k][2].tobytes() for k in keys)+b''.join(tiles[k][1].tobytes() for k in keys);z=zlib.compress(raw,9);open(HERE+'../../k2/sides-schiers.bin','wb').write(z);print('tiles',len(keys),'bytes',len(z),'paved beside the road',area,'m2, east end',WAY[S0:,0].max())
