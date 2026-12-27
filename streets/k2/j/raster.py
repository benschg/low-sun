# one picture of what is paved beside the course, from which the ground, the drawn asphalt and the room to ride all come. python3 raster.py on=45-59 [show=45,51]
# reads contacts.json, the land register map (cad.png), what paved.py finds in the photograph, houses.json and out/course.json (dump.mjs). writes k2/sides.bin: for a grid of 1 m in the Swiss grid
# (128 more where the paving ends only because it is FAR metres away and the old nets go on)
# how far each point lies from the edge of everything paved, the road itself included (+ inside), how far from the edge of what lies beside the road, both in 1/16 m, and which junction it belongs to. node dump.mjs, python3 paved.py s=30 and this, in that order
import json,sys,math,zlib,struct,numpy as np,cv2
from scipy import ndimage as nd
B='/home/claude/';R=B+'k/real/';O=B+'streets/out/';A=dict(x.split('=',1) for x in sys.argv[1:])
def span(t):
    o=set()
    for q in t.split(','):
        a,_,b=q.partition('-');o|=set(range(int(a),int(b or a)+1))
    return o
C=json.load(open(O+'course.json'));P=np.array(C['p']);J=[c for c in json.load(open(B+'streets/k2/j/contacts.json'))['list'] if c['n'] in span(A.get('on','1-107'))]
cad=cv2.imread(R+'cad.png').astype(np.int16);sp=cad.max(2)-cad.min(2);m=cad.mean(2);GREY=((sp<14)&(m>205)&(m<236)).astype(np.uint8);PHOTO=np.load(O+'paved.npy').astype(np.uint8)
# the border of a street is the middle of the black line round it. lines and letters have blurred rims of the same grey as the streets, so only grey that is wider than those counts (CORE), and whatever is neither that nor white
# or coloured (OUT) belongs to the nearer of the two. SIDE: how much nearer to the street, in half metres
CORE=cv2.dilate(cv2.erode(GREY,np.ones((2,2),np.uint8),anchor=(0,0)),np.ones((2,2),np.uint8),anchor=(1,1));OUT=((sp<14)&(m>243)|(sp>29)&(m>180)).astype(np.uint8)
SIDE=np.clip(cv2.distanceTransform(1-OUT,cv2.DIST_L2,5)-cv2.distanceTransform(1-CORE,cv2.DIST_L2,5),-4,4).astype(np.float32)
K=4              # cells a metre while the shapes are worked out
CLOSE,HOLE=float(A.get('close',.8)),float(A.get('hole',6))
FAR=46           # so far along the paving a side street goes on, metres from the edge of the road. beyond it the old nets take over
disc=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*round(r*K)+1,)*2)
Q_=[q for q in C['lane'] if q[6]>0]   # the lane that cuts off the hairpin: where its asphalt is drawn
LANE={83,86}  # its two ends. they are paved already, but the room to ride has to know of them
def en(u,s):s=min(max(s,0),len(P)-1.01);i=int(s);f=s-i;p=P[i]*(1-f)+P[i+1]*f;return p[1]+math.cos(p[3])*u,p[2]-math.sin(p[3])*u
HS=[]
for b in json.load(open(R+'houses.json')):
    if b['d']>1500 or b['area']<60 and (not b['roof'] or b['roof'][1]>b['roof'][0]*1.04):continue   # as town.mjs leaves them out
    for x,y,w,l in b['p']:HS.append((x,y,w+.55,l+.55,b['t']))
TILE=16;tiles={};info=[]
# junctions that lie close together are worked out in one window
J.sort(key=lambda c:c['s'][0]);groups=[]
for c in J:
    if groups and c['s'][0]-max(q['s'][1] for q in groups[-1])<25:groups[-1].append(c)
    else:groups.append([c])
for G in groups:
    s0,s1=min(c['s'][0] for c in G),max(c['s'][1] for c in G);near=P[max(0,int(s0)-12):int(s1)+13];x0=math.floor(near[:,1].min())-FAR-6;x1=math.ceil(near[:,1].max())+FAR+6;y0=math.floor(near[:,2].min())-FAR-6;y1=math.ceil(near[:,2].max())+FAR+6
    w,h=(x1-x0)*K+1,(y1-y0)*K+1;px=lambda e,n:((e-x0)*K,(n-y0)*K);X,Y=np.meshgrid(x0+np.arange(w)/K,y0+np.arange(h)/K)   # row 0 lies in the south
    fill=lambda M,q,v=1:cv2.fillPoly(M,[np.int32(np.round(np.array([px(*p) for p in q])*16))],v,cv2.LINE_8,4)
    look=lambda I,k,f:cv2.remap(I,((X-2774700)*k-(0 if k==2 else .5)).astype(np.float32),((1202755-Y)*k-(0 if k==2 else .5)).astype(np.float32),f)
    # the road, every stretch of it that passes through this window
    road=np.zeros((h,w),np.uint8);at=np.zeros((h,w),np.float32)
    ins=np.flatnonzero((P[:-1,1]>x0-9)&(P[:-1,1]<x1+9)&(P[:-1,2]>y0-9)&(P[:-1,2]<y1+9))
    for i in ins:
        a,b=P[i],P[i+1];q=[en(-a[4],i),en(a[4],i),en(b[4],i+1),en(-b[4],i+1)];fill(road,q)
    # and the lane, whose asphalt is drawn already as well
    lane=np.zeros((h,w),np.uint8);eo=lambda q,u:(q[1]+math.cos(q[3])*u,q[2]-math.sin(q[3])*u)
    for a,b in zip(Q_,Q_[1:]):
        if x0-9<a[1]<x1+9 and y0-9<a[2]<y1+9:fill(lane,[eo(a,-a[6]),eo(a,a[7]),eo(b,b[7]),eo(b,-b[6])])
    given=road|lane
    house=np.zeros((h,w),np.uint8)
    for x,y,a,l,t in HS:
        if x0-20<x<x1+20 and y0-20<y<y1+20:
            c,s=math.cos(t),math.sin(t);fill(house,[(x+c*i*a/2-s*j*l/2,y+s*i*a/2+c*j*l/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    # -.4: a tenth of a metre more on each side, which the opening takes off again
    grey=(look(SIDE,2,cv2.INTER_LINEAR)>-.4).astype(np.uint8)&(1-cv2.dilate(given,disc(.3)))
    # where the real road is only a little wider than the course, that is no side street. one that goes on more than 2 m from the road may be narrow
    far=cv2.morphologyEx(grey&(1-cv2.dilate(given,disc(2))),cv2.MORPH_OPEN,disc(.6));street=cv2.morphologyEx(grey,cv2.MORPH_OPEN,disc(1))|grey&cv2.dilate(far,disc(2.4))
    photo=(look(PHOTO*255,1,cv2.INTER_LINEAR)>127).astype(np.uint8)
    want=np.zeros((h,w),np.uint8);label=np.zeros((h,w),np.uint8);seeds=np.zeros((h,w),np.uint8)
    for c in G:
        if c['n'] in LANE:label[(cv2.dilate(lane,disc(1.5))>0)&(label==0)]=c['n'];continue
        o=1 if c['side']=='R' else -1;M=np.zeros((h,w),np.uint8);edge_=lambda a,b,u0,u1:[en(u0,s) for s in np.arange(a,b+.1,1)]+[en(u1,s) for s in np.arange(b,a-.1,-1)]
        if 'poly' in c:q=c['poly'];a,b=q[-1][1],q[0][1];fill(M,[en(u,s) for u,s in q]+[en(o,s) for s in np.linspace(a,b,max(2,int(abs(b-a))+1))])   # closed along the road, which may bend there
        for q in c.get('area',[]):fill(M,[(2770000+e,1190000+n) for e,n in q])
        for a,b,u0,u1 in c.get('photo',[]):
            q=np.zeros((h,w),np.uint8);fill(q,edge_(a,b,u0,u1));q&=photo;q=cv2.morphologyEx(cv2.morphologyEx(q,cv2.MORPH_CLOSE,disc(1.8)),cv2.MORPH_OPEN,disc(1.6));M|=q
        if c['cad']:
            # whatever is grey and hangs together with the edge of the road between s0 and s1
            q=np.zeros((h,w),np.uint8);hw=P[int(sum(c['s'])/2)][4];fill(q,edge_(c['s'][0]-1,c['s'][1]+1,o*hw,o*(hw+3.5)));_,L=cv2.connectedComponents(street,connectivity=4);ids=[i for i in np.unique(L[(q>0)&(street>0)]) if i];S=np.isin(L,ids).astype(np.uint8);M|=S
            M|=cv2.morphologyEx(S|road,cv2.MORPH_CLOSE,disc(1.2))&q&(1-road)
        for q in c.get('line',[]):
            for a,b in zip(q,q[1:]):
                for f in np.linspace(0,1,math.ceil(math.dist(a[:2],b[:2])*2)+1):e,n,l=[i+(j-i)*f for i,j in zip(a,b)];e,n=px(2770000+e,1190000+n);cv2.circle(M,(round(e*16),round(n*16)),round(l*8*K),1,-1,cv2.LINE_8,4)
        for q in c.get('not',[]):fill(M,[(2770000+e,1190000+n) for e,n in q] if isinstance(q[0],list) else edge_(*q),0)
        label[(M>0)&(label==0)]=c['n'];want|=M
    want&=1-house
    # tips and strips of grass too narrow for the grid are paved over, and strips of paving too narrow for it left out. then only what hangs together with the road counts, as far as FAR along the paving
    U=want|road;U=cv2.morphologyEx(U,cv2.MORPH_CLOSE,disc(CLOSE))&(1-house);U=cv2.morphologyEx(U,cv2.MORPH_OPEN,disc(.6))|road
    hole,L=cv2.connectedComponents(1-U,connectivity=4)[0:2];n=np.bincount(L.ravel(),minlength=hole)
    for i in range(1,hole):
        if n[i]<HOLE*K*K and not (house[L==i]).any():U[L==i]=1
        elif n[i]<60*K*K:y,x=np.nonzero(L==i);print('grass left inside:',[c['n'] for c in G],round(n[i]/K/K),'m2 at E %.1f N %.1f'%(x0+x.mean()/K-2770000,y0+y.mean()/K-1190000))
    near_s=np.zeros((h,w),np.uint8);[fill(near_s,[en(-a,i),en(a,i),en(a,i+1),en(-a,i+1)]) for a in(FAR+4,) for i in range(max(0,int(s0)-10),min(len(P)-2,int(s1)+10))]
    small=U[::2,::2];src=road[::2,::2]&near_s[::2,::2];D=np.full(small.shape,1e6,np.float32);D[src>0]=0;st=2/K
    for _ in range(int(FAR/st*1.5)):
        N=D.copy()
        for dy,dx,q in((0,1,1),(0,-1,1),(1,0,1),(-1,0,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)):N=np.minimum(N,np.roll(D,(dy,dx),(0,1))+q*st)
        N[small==0]=1e6
        if np.array_equal(N,D):break
        D=N
    G_=cv2.resize(D,(w,h),interpolation=cv2.INTER_NEAREST);U0=U;side=((G_<FAR)&(U>0)).astype(np.uint8)&(1-lane);U=side|given
    # which junction: the nearest one that has a name
    lab=nd.distance_transform_edt(label==0,return_distances=False,return_indices=True);label=label[tuple(lab)]
    sd=(cv2.distanceTransform(U,cv2.DIST_L2,5)-cv2.distanceTransform(1-U,cv2.DIST_L2,5))/K;sd=cv2.GaussianBlur(sd,(0,0),.45*K);one=side&(1-given);so=(cv2.distanceTransform(one,cv2.DIST_L2,5)-cv2.distanceTransform(1-one,cv2.DIST_L2,5))/K
    own=cv2.dilate(side&(1-given),disc(9))
    if LANE&{c['n'] for c in G}:own|=cv2.dilate(lane&cv2.dilate(road,disc(12)),disc(4))
    v,v2=[np.clip(np.round(q[::K,::K]*16),-127,127).astype(np.int8) for q in(sd,so)];l=label[::K,::K]*(own[::K,::K]>0);more=cv2.dilate(((G_>=FAR)&(G_<FAR+3)&(U0>0)).astype(np.uint8),disc(4))[::K,::K]*128;area=int(one.sum()/K/K);info.append((s0,s1,[c['n'] for c in G],area))
    for j in range(v.shape[0]):
        for i in np.flatnonzero(l[j]):
            e,n=x0+i-2774700,y0+j-1197300;t=tiles.setdefault((e//TILE,n//TILE),[np.full((TILE,TILE),-127,np.int8),np.zeros((TILE,TILE),np.uint8),np.full((TILE,TILE),-127,np.int8)]);b,a_=n%TILE,e%TILE
            t[0][b,a_]=max(v[j,i],t[0][b,a_])
            if v2[j,i]>=t[2][b,a_]:t[2][b,a_]=v2[j,i];t[1][b,a_]=l[j,i]|more[j,i]
    if 'show' in A and span(A['show'])&{c['n'] for c in G}:
        I=cv2.cvtColor(look(cv2.imread(R+'cad.png',0),2,cv2.INTER_LINEAR),cv2.COLOR_GRAY2BGR);air=cv2.imread(R+'air.png');Q=cv2.remap(air,((X-2774700)-.5).astype(np.float32),((1202755-Y)-.5).astype(np.float32),cv2.INTER_CUBIC)
        for Z in(I,Q):
            q=one>0;Z[q]=(Z[q]*.6+np.array([200,60,255])*.4).astype(np.uint8);cs,_=cv2.findContours((sd>0).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(Z,cs,-1,(0,0,255),1);cs,_=cv2.findContours(house,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(Z,cs,-1,(255,120,0),1)
            for c in G:e,n=en((8 if c['side']=='R' else -8),sum(c['s'])/2);q=px(e,n);cv2.putText(Z,str(c['n']),(int(q[0]),int(q[1])),0,.7,(0,160,0),2,cv2.LINE_AA,True)
        cv2.imwrite(O+f"raster_{G[0]['n']}.jpg",np.hstack([I[::-1],Q[::-1]]),[1,88])
keys=sorted(tiles);raw=struct.pack('<4sHH',b'SIDE',TILE,len(keys))+b''.join(struct.pack('<hh',*k) for k in keys)+b''.join(tiles[k][0].tobytes() for k in keys)+b''.join(tiles[k][2].tobytes() for k in keys)+b''.join(tiles[k][1].tobytes() for k in keys)
open(B+'k2/sides.bin','wb').write(zlib.compress(raw,9));print('tiles',len(keys),'bytes',len(zlib.compress(raw,9)))
for q in info:print('s %d-%d'%q[:2],q[2],'paved beside the road',q[3],'m2')
