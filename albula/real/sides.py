# what is paved beside the road, as one picture from which the ground below it, the asphalt that is drawn and the room to ride all come (k2/sides.mjs): python3 sides.py [show=5200,8300 to=<folder>/]. run prep.py and houses.py first. the way of schiers/real/schiers/sides.py, for a road without a fork and without a stretch taken over from another
# writes sides.bin: for a grid of 1 m in the Swiss grid from GE, GN (SIDES in frame.json and in schiers/k2/place.mjs) how far each point lies from the edge of everything paved, the road itself included (+ inside), how far from the edge of what lies beside the road, both in 1/16 m, and a number that grows along the road, 128 more where it is gravel
import sys,math,struct,zlib
from way import *
A=dict(x.split('=',1) for x in sys.argv[1:]);GE,GN,GW,GH=FRAME['SIDES'];K=4;FAR=45;TILE=16;L=len(WAY)
disc=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*round(r*K)+1,)*2)
h_=hw(np.arange(L));RL,RR=WAY-RIGHT*h_[:,None],WAY+RIGHT*h_[:,None]
NET=[];SOFT=[]
for q in json.load(open(HERE+'surf.json')):
    if q['kind']!=9:continue
    t=np.array(q['t']).reshape(-1,3);NET.append(np.array(q['v'])[t]);SOFT.append(np.array(q['g'])[t].mean(1)>.5 if 'g' in q else np.zeros(len(t),bool))
NET=np.concatenate(NET);SOFT=np.concatenate(SOFT);NB=np.c_[NET.min(1),NET.max(1)]
HS=[(x,y,w+.55,l+.55,b['t']) for b in json.load(open(HERE+'houses.json')) for x,y,w,l in b['p']]
own=cKDTree(WAY);tiles={}
# VILLAGE in frame.json: from which to which metre the street runs between houses. there it is paved up to their walls, YARD metres from the middle at most, which the register does not say, unless the aerial picture shows green
TOWNS=[tuple(b) for b in FRAME.get('VILLAGE',[])];YARD=6.8;inside_=lambda x,y:(lambda s:any(a<=s<=b for a,b in TOWNS))(int(own.query([x,y])[1])) if TOWNS else False
if TOWNS:
    from wide import pic
    PIC=pic();_g=lambda x0,y0,w,h:(lambda a:cv2.medianBlur(((2*a[...,1]-a[...,0]-a[...,2]>16)&(a.sum(2)>60)).astype(np.uint8),5))(np.asarray(PIC[int(Y1-y0-h):int(Y1-y0),int(x0-X0):int(x0-X0)+w]).astype(int))[::-1]
# first, stretch by stretch, what is paved: 1 beside the road, 2 the road, 4 gravel. all of it goes into one picture, and each stretch sees 30 m more than it gives, so that two neighbours never judge the same yard differently
ALL=np.zeros((GH*K,GW*K),np.uint8);cells=lambda x0,y0,h,w:(slice(max(0,(y0-GN)*K),max(0,(y0-GN)*K+h)),slice(max(0,(x0-GE)*K),max(0,(x0-GE)*K+w)))
def window(s,more):
    near=WAY[s:min(L,s+101)];x0,y0=[math.floor(near[:,k].min())-more for k in(0,1)];x1,y1=[math.ceil(near[:,k].max())+more for k in(0,1)];return x0,y0,x1,y1,(x1-x0)*K+1,(y1-y0)*K+1
for s in range(0,L-1,100):
    x0,y0,x1,y1,w,h=window(s,FAR+30)
    fill=lambda M,q:cv2.fillPoly(M,[np.int32(np.round((np.asarray(q)-[x0,y0])*K*16))],1,cv2.LINE_8,4)   # row 0 lies in the south
    way=np.zeros((h,w),np.uint8);net=way.copy();soft=way.copy();house=way.copy()
    for i in np.flatnonzero((RL[:-1,0]>x0-9)&(RL[:-1,0]<x1+9)&(RL[:-1,1]>y0-9)&(RL[:-1,1]<y1+9)):fill(way,[RL[i],RR[i],RR[i+1],RL[i+1]])
    on=(NB[:,2]>x0)&(NB[:,0]<x1)&(NB[:,3]>y0)&(NB[:,1]<y1)
    for q,g in zip(NET[on],SOFT[on]):
        fill(net,q)
        if g:fill(soft,q)
    for x,y,a,l,t in HS:
        if x0-20<x<x1+20 and y0-20<y<y1+20:c,q=math.cos(t),math.sin(t);a,l=(a-.95,l-.95) if inside_(x,y) and own.query([x,y])[0]<40 else (a,l);fill(house,[(x+c*i*a/2-q*j*l/2,y+q*i*a/2+c*j*l/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    # where the real road is only a little wider than the course, that is no side street
    want=cv2.dilate(net,disc(.12))&(1-house)&(1-cv2.dilate(way,disc(.2)));want&=cv2.dilate(cv2.morphologyEx(want,cv2.MORPH_OPEN,disc(.8)),disc(1.))
    # lanes read off by eye, as wide as they are
    eye=np.zeros((h,w),np.uint8)
    for w_,_,l in LANES:
        for M in(want,eye):cv2.polylines(M,[np.int32(np.round((joined(l)-[x0,y0])*K*16)).reshape(-1,1,2)],False,1,round(w_*K),cv2.LINE_8,4)
    for a_,b_ in TOWNS:
        if s<b_ and s+101>a_:Zo=np.zeros((h,w),np.uint8);fill(Zo,beam(max(a_,s-6),min(b_,s+107),YARD));want|=Zo&(1-cv2.resize(_g(x0,y0,math.ceil(w/K),math.ceil(h/K)),(math.ceil(w/K)*K,math.ceil(h/K)*K),interpolation=cv2.INTER_NEAREST)[:h,:w])
    want&=1-way&(1-house)
    # joined to the road, and a disc rolled along the inner corners makes a mouth of each
    U=want|(cv2.morphologyEx(want|way,cv2.MORPH_CLOSE,disc(1.7))&cv2.dilate(want,disc(2.6))&(1-house));U=cv2.morphologyEx(U|way,cv2.MORPH_OPEN,disc(.8))|way
    n,lab,st,_=cv2.connectedComponentsWithStats(1-U,connectivity=4)
    for i in range(1,n):
        if st[i,4]<14*K*K and not (house[lab==i]).any() and (want[cv2.dilate((lab==i).astype(np.uint8),disc(.6))>0]).any():U[lab==i]=1
    X,Y=np.meshgrid(x0+np.arange(0,w,K)/K,y0+np.arange(0,h,K)/K);q=np.c_[X.ravel(),Y.ravel()];big=lambda M:cv2.resize(M.reshape(X.shape).astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST);side=U&big(own.query(q)[0]<FAR)&(1-way);cut=np.zeros((h,w),np.uint8)
    for a,b in BRIDGES:fill(cut,beam(a-1,b+1,13))
    side&=1-cut;deep=cv2.distanceTransform(side,cv2.DIST_L2,5)/K
    n,lab,st,_=cv2.connectedComponentsWithStats(side,connectivity=4)
    for i in range(1,n):
        # what was read off by eye stays, however small
        if eye[lab==i].any():continue
        # pieces that hang on nothing, and slivers along the road, where it is a little wider than the course
        if st[i,4]<(16 if (way[cv2.dilate((lab==i).astype(np.uint8),disc(.6))>0]).any() else 90)*K*K or st[i,4]<45*K*K and deep[lab==i].max()<1.2:side[lab==i]=0
    a,b=cells(x0,y0,h,w);side&=big(cKDTree(WAY[max(0,s-6):s+107]).query(q)[0]<FAR);p=ALL[a,b];p|=(side|way<<1|(cv2.dilate(soft,disc(.6))&side)<<2)[max(0,(GN-y0)*K):,max(0,(GE-x0)*K):][:p.shape[0],:p.shape[1]]
    if any(s<=int(z)<s+100 for z in A.get('show','').split(',') if z):
        from check import base
        c=[(x0+x1)/2,(y0+y1)/2];r=max(x1-x0,y1-y0)/2+1;I=base(*c,r,6)[...,::-1];gx,gy=np.meshgrid(x0+np.arange(w)/K,y0+np.arange(h)/K);Q=cv2.remap(I,((gx-c[0]+r)*6-.5).astype(np.float32),((c[1]+r-gy)*6-.5).astype(np.float32),cv2.INTER_LINEAR);q=ALL[a,b]&5
        q=q[:h,:w]
        for v,col in((1,[200,60,255]),(5,[40,170,255])):m=np.zeros((h,w),bool);m[:q.shape[0],:q.shape[1]]=q==v;Q[m]=(Q[m]*.65+np.array(col)*.35).astype(np.uint8)
        for M,col in((way,(0,220,255)),(house,(255,120,0))):cs,_=cv2.findContours(M,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);Q=np.ascontiguousarray(Q);cv2.drawContours(Q,cs,-1,col,1)
        cv2.imwrite(A.get('to','./')+f'sides_{s:05d}.jpg',Q[::-1],[1,88])
# then the distances, from the whole picture. the outer 8 m of each piece are left to its neighbour, there it does not see far enough
dt=lambda M:(cv2.distanceTransform(M,cv2.DIST_L2,5)-cv2.distanceTransform(1-M,cv2.DIST_L2,5))/K
for s in range(0,L-1,100):
    x0,y0,x1,y1,w,h=window(s,FAR+18);x0,y0=max(x0,GE),max(y0,GN);p=ALL[cells(x0,y0,(y1-y0)*K,(x1-x0)*K)];side=p&1
    if not side.any():continue
    sd=cv2.GaussianBlur(dt(p&1|(p>>1&1)),(0,0),.45*K);so=dt(side);l=cv2.dilate(side,disc(9))[::K,::K].copy();l[:8]=l[-8:]=0;l[:,:8]=l[:,-8:]=0;v,v2=[np.clip(np.round(q[::K,::K]*16),-127,127).astype(np.int8) for q in(sd,so)]
    # gravel where the nearest paving is of gravel
    hard=cv2.distanceTransform(1-(side&(1-(p>>2&1))),cv2.DIST_L2,5);loose=cv2.distanceTransform(1-(p>>2&1),cv2.DIST_L2,5);no=1+s//100%126+128*(loose<hard)[::K,::K]
    for j in range(v.shape[0]):
        for i in np.flatnonzero(l[j]):
            e,n=x0+i-GE,y0+j-GN;t=tiles.setdefault((e//TILE,n//TILE),[np.full((TILE,TILE),-127,np.int8),np.zeros((TILE,TILE),np.uint8),np.full((TILE,TILE),-127,np.int8)]);b,a=n%TILE,e%TILE;t[0][b,a]=v[j,i];t[2][b,a]=v2[j,i];t[1][b,a]=no[j,i]
keys=sorted(tiles);raw=struct.pack('<4sHH',b'SIDE',TILE,len(keys))+b''.join(struct.pack('<hh',*k) for k in keys)+b''.join(tiles[k][0].tobytes() for k in keys)+b''.join(tiles[k][2].tobytes() for k in keys)+b''.join(tiles[k][1].tobytes() for k in keys);z=zlib.compress(raw,9);open(HERE+'sides.bin','wb').write(z)
print('tiles',len(keys),'bytes',len(z),'paved beside the road',int((ALL&1).sum()/K/K),'m2, of it gravel',int((ALL>>2&1).sum()/K/K),'reach',WAY.min(0).round(),WAY.max(0).round(),'grid ends',GE+GW,GN+GH)
