# the land round the road as the builder of the world wants it: woods, side streets, yards, water, railway: python3 prep.py. a minute. run houses.py, heights.py, trees.py first. the forms are those of schiers/real/schiers/prep.py
# not in git: cover.u8, how much wood stands at a place, 0 to 254. roads.u8, 1 where it is paved. both over LAND of frame.json, a metre a cell from its top left corner (MAP in schiers/k2/place.mjs). land.u8: what grows or lies there (LAND below), cells of two metres from the same corner
# in git: surf.json, nets that lie on the ground: kind 9 streets, yards and tracks (e: how far each point lies inside, g: 1 where it is gravel), 8 water (bed 1: the bed of a stream with its gravel, 2: a field of blocks, without water. lake 1: standing water), 10 the railway. brooks.json: the thread of water in the streams: p downhill in steps of 2 m, w how wide, s the metre of the road nearest to it. crossings.json: where a stream passes below the road or below another street
from way import *
from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_fill_holes
from scipy.spatial import Delaunay
LAND={1:'fertile meadow, mown',2:'poor meadow, mown once',3:'pasture and alp grass',4:'heath of dwarf shrubs',5:'fen',6:'scree, gravel, bare earth',7:'rock',8:'scrub of green alder',9:'wood',10:'water',11:'paved',12:'house'}
RG=reg();PI_=pic();NEARH=np.fromfile(HERE+'near.f32',np.float32).reshape(round(BH/2.5),round(BW/2.5));sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hz=lambda e,n:cv2.remap(NEARH,np.float32(np.reshape((np.asarray(e,float)-X0)/2.5,(-1,1))),np.float32(np.reshape((np.asarray(n,float)-Y0)/2.5,(-1,1))),cv2.INTER_LINEAR)[:,0]
# ---------- how high it grows, a metre a cell over the whole box: the inventory, and within 285 m of the road the surface model
VH=cv2.resize(veg(),(BW,BH),interpolation=cv2.INTER_LINEAR)
T=heights('top');G=heights('ground');u=np.zeros((HM,WM),np.float32);ok=np.zeros((HM,WM),bool)
for y in range(0,HM,500):a=np.array(T[y*2:y*2+1000])-np.array(G[y*2:y*2+1000]);o=np.isfinite(a);a[~o]=0;a=a.clip(0,45);k=a.shape[0]//2;u[y:y+k]=a.reshape(k,2,WM,2).mean((1,3));ok[y:y+k]=o.reshape(k,2,WM,2).all((1,3))
s=(slice(int(Y1-TOP),int(Y1-TOP)+HM),slice(int(E0-X0),int(E0-X0)+WM));VH[s]=np.where(ok,u,VH[s]);del u,ok,a,o
BM=np.zeros((BH,BW),np.uint8);HS=json.load(open(HERE+'houses.json'))
for o in HS:cv2.fillPoly(BM,[np.int32(np.round(np.c_[(np.array(o['poly'])[:,0]-X0)*8,(Y1-np.array(o['poly'])[:,1])*8]))],1,cv2.LINE_8,3)
VH[cv2.dilate(BM,np.ones((5,5),np.uint8))>0]=0
for a,b in BRIDGES:cv2.fillPoly(VH,[np.int32(np.round((beam(a-3,b+3,4)-[X0,Y1])*[1,-1]))],0)
# ---------- what is paved, half a metre a cell, over the square of the ground model (E0, TOP, W, H in load.py)
ux,uy=int((E0-X0)*2),int((Y1-TOP)*2)
moved=[(np.mean(np.array(o['poly']),0),o['moved']) for o in HS if o.get('moved') and o['area']>40]+[(np.mean(np.array(o['poly']),0),[0,0]) for o in HS if 'r' in o and not o.get('moved') and o['area']>40];MT=cKDTree([m[0] for m in moved]);MV=np.array([m[1] for m in moved],float)
WAYS_=[(k,h,l) for k,h,nm,i,l in ways() if np.median(TW.query(even(l,2.) if len(l)>1 else l)[0])>=3]      # without the road itself, which the model has up to 3 m beside its true place
def paved_at(cx,cy,W,H):   # over one tile: its left and upper edge in cells of the square, and how many cells it has
    E0,TOP=E0_+cx/2,TOP_-cy/2;win=(slice(cy,cy+H),slice(cx,cx+W));R0=np.array(RG[uy+cy:uy+cy+H,ux+cx:ux+cx+W]);mine=np.flatnonzero((abs(WAY-[E0+W/4,TOP-H/4])<[W/4+90,H/4+90]).all(1))
    # the register, put where the houses beside it say it belongs
    gy,gx=np.mgrid[0:H+40:40,0:W+40:40];dd,jj=MT.query(np.c_[E0+gx.ravel()/2,TOP-gy.ravel()/2],k=6);w=np.exp(-(dd/110)**2)+1e-9;f=(MV[jj]*w[...,None]).sum(1)/w.sum(1)[:,None];f*=np.minimum(1,w.sum(1)*2)[:,None];f=f.reshape(gy.shape+(2,)).astype(np.float32);fx,fy=[cv2.resize(f[...,k],(W+40,H+40),interpolation=cv2.INTER_LINEAR)[:H,:W] for k in(0,1)];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    r=cv2.remap(((R0==2)).astype(np.uint8),xx-2*fx,yy+2*fy,cv2.INTER_NEAREST);del yy,xx;r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,np.ones((4,4),np.uint8))
    # the streets of the topographic model, as wide as such streets are. where the register has them they are as wide as there
    q=np.zeros((H,W),np.uint8);gr=q.copy();P=lambda l:np.int32(np.round(np.c_[(l[:,0]-E0)*16,(TOP-l[:,1])*16])).reshape(-1,1,2);WIDE={9:5.,10:3.9,11:3.,15:2.2,20:2.4}
    for k,h,l in WAYS_:
        if (l.max(0)<[E0-20,TOP-H/2-20]).any() or (l.min(0)>[E0+W/2+20,TOP+20]).any():continue
        if k in WIDE:cv2.polylines(q,[P(l)],False,1,max(1,round(WIDE[k]*2)),cv2.LINE_8,3)
        if k in WIDE and h!=100:cv2.polylines(gr,[P(l)],False,1,7,cv2.LINE_8,3)
    near=cv2.distanceTransform(1-q,cv2.DIST_L2,3)/2;r&=(near<7).astype(np.uint8)           # a grey blot of the register far from any street is lettering
    # yards, forecourts and whatever else is grey and level in the picture, within 70 m of the road
    A=air();c=np.zeros((H,W),np.uint8);white=c.copy();way=np.zeros((H,W),np.uint8);[cv2.polylines(way,[P(WAY[g])],False,1,140*2,cv2.LINE_8,3) for g in np.split(mine,np.flatnonzero(np.diff(mine)>1)+1) if len(g)>1];TG=heights('top')
    for y in range(0,H,1000):
        a=np.array(A[cy+y:cy+min(H,y+1000),cx:cx+W]).astype(np.int16);l=a.sum(2)/3;z=np.array(TG[cy+y:cy+min(H,y+1000),cx:cx+W])-np.array(G[cy+y:cy+min(H,y+1000),cx:cx+W]);flat=~(np.nan_to_num(z)>.6);c[y:y+1000]=(l>92)&(a[...,1]-(a[...,0]+a[...,2])/2<np.clip(4+(l-105)*.06,4,8))&(a[...,0]-a[...,2]<np.clip(20+(l-150)*.3,16,34))&(a[...,2]-a[...,0]<14)&flat;white[y:y+1000]=l>176
    slope=np.hypot(*np.gradient(gaussian_filter(np.nan_to_num(np.array(G[win][::4,::4]),nan=0),1.),2.));c&=(cv2.resize(slope.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)<.42).astype(np.uint8);b=cv2.resize(BM[int(Y1-TOP):int(Y1-TOP)+H//2,int(E0-X0):int(E0-X0)+W//2],(W,H),interpolation=cv2.INTER_NEAREST);c&=way&(1-cv2.dilate(b,np.ones((3,3),np.uint8)))
    c=cv2.morphologyEx(cv2.morphologyEx(c,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    # SCREE in frame.json: from which to which metre fields of blocks lie beside the road, as grey and as level as a yard. what is paved or gravel is smooth there: the picture changes little from one half metre to the next
    SC=np.zeros((H,W),np.uint8)
    for a_,b_ in FRAME.get('SCREE',[]):
        g_=mine[(mine>=a_)&(mine<=b_)]
        if not len(g_):continue
        zone=np.zeros((H,W),np.uint8);cv2.polylines(zone,[P(WAY[g_])],False,1,140*2,cv2.LINE_8,3);l_=np.array(A[cy:cy+H,cx:cx+W]).astype(np.float32).mean(2);h_=l_-cv2.GaussianBlur(l_,(0,0),2);m_=np.sqrt(cv2.GaussianBlur(h_*h_,(0,0),2.5))/np.maximum(40,cv2.GaussianBlur(l_,(0,0),4));calm=cv2.morphologyEx((m_<.11).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));c&=calm|(1-zone)
        # the blocks themselves, within 60 m of the road: rough, and grey as a whole. in the shade of the mountain blue and not quite black
        zone=np.zeros((H,W),np.uint8);cv2.polylines(zone,[P(WAY[g_])],False,1,120*2,cv2.LINE_8,3);p_=np.array(A[cy:cy+H,cx:cx+W]).astype(np.float32);p_=cv2.GaussianBlur(p_,(0,0),4);l_=p_.mean(2);gr_=p_[...,1]-(p_[...,0]+p_[...,2])/2;t_=((l_>70)&(m_>.10)&(gr_<6)&(p_[...,0]-p_[...,2]<30)&(p_[...,0]-p_[...,1]<7)|(l_>19)&(l_<=48)&(p_[...,2]>p_[...,0]+2)).astype(np.uint8)
        SC|=cv2.morphologyEx(cv2.morphologyEx(t_&zone,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));del l_,h_,m_,p_,t_
    # the bed of a stream is grey as well
    wet=np.zeros((H,W),np.uint8)
    for k,_,l in tm('water'):
        if k in(4,6):cv2.polylines(wet,[P(l)],False,1,14,cv2.LINE_8,3)
    c&=(1-(wet&(cv2.distanceTransform(1-(q|r),cv2.DIST_L2,3)>4).astype(np.uint8)));road=np.zeros((H,W),np.uint8);w=hw(np.arange(len(WAY)))
    for i in mine[mine<len(WAY)-1]:cv2.line(road,tuple(int(v) for v in P(WAY[i:i+1])[0,0]),tuple(int(v) for v in P(WAY[i+1:i+2])[0,0]),1,max(1,int(round(w[i]*4))),cv2.LINE_8,3)
    for m_,u_,rr in NOT:
        for M in(c,r):cv2.circle(M,tuple(int(v) for v in(spot((m_,u_))[0]-[E0,TOP])*[2,-2]),int(rr*2),0,-1)
    yard=np.zeros((H,W),np.uint8)
    for w_,gv,l in LANES:cv2.polylines(q,[P(joined(l))],False,1,max(1,round(w_*2)),cv2.LINE_8,3);cv2.polylines(gr,[P(joined(l))],False,gv,max(1,round(w_*2+3)),cv2.LINE_8,3);cv2.polylines(yard,[P(joined(l))],False,1+gv,max(1,round(w_*2+1)),cv2.LINE_8,3)
    for gv,l in YARDS:cv2.fillPoly(yard,[P(joined(l,True))],1+gv,cv2.LINE_8,3)
    # joined to the road or to a street, and larger than a parked car
    n_,lab,st,_=cv2.connectedComponentsWithStats(c|cv2.dilate(q|r|road,np.ones((3,3),np.uint8)),connectivity=4);ok=np.zeros(n_,bool);ok[np.unique(lab[(q|r|road)>0])]=True;ok[0]=False;c&=ok[lab].astype(np.uint8);del lab
    al=(q|r|c|(yard>0))&(1-b);al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))&(1-b)
    n_,lab,st,_=cv2.connectedComponentsWithStats(al&(1-road),connectivity=4);ok=st[:,4]>60;ok[0]=False;al=ok[lab].astype(np.uint8)
    # what a yard is made of: gravel up on the alp and beside tracks, asphalt in the village
    hard=np.zeros((H,W),np.uint8)
    for k,h,l in WAYS_:
        if h==100 and k in WIDE:cv2.polylines(hard,[P(l)],False,1,round(WIDE[k]*2+3),cv2.LINE_8,3)
    up=cv2.resize(NEARH[::-1][round((Y1-TOP)/2.5):round((Y1-TOP+H/2)/2.5),round((E0-X0)/2.5):round((E0-X0+W/2)/2.5)],(W,H),interpolation=cv2.INTER_LINEAR)>930;white=cv2.morphologyEx(cv2.morphologyEx(white,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));g=(gr|(up&(c>0)))&(1-hard)&(1-(r&(~up).astype(np.uint8)))&(1-white);g[yard==1]=0;g[yard==2]=1;return al,g.astype(np.uint8)*al,road,SC&(1-b)      # what is white in the picture is concrete, like the road up there
E0_,TOP_=E0,TOP
def paved():   # the whole square, tile by tile where the road is near, each with a margin of its own. a box as large as that of the northern road does not fit into memory otherwise
    PV,GR,RO,SC=[np.zeros((H,W),np.uint8) for _ in range(4)];S=4000;M=320
    for y in range(0,H,S):
        for x in range(0,W,S):
            c=[E0+(x+S/2)/2,TOP-(y+S/2)/2]
            if not (abs(WAY-c)<S/4+420).all(1).any():continue
            x0,y0,x1,y1=max(0,x-M),max(0,y-M),min(W,x+S+M),min(H,y+S+M);r=paved_at(x0,y0,x1-x0,y1-y0);X,Y=min(W,x+S),min(H,y+S)
            for A_,q in zip((PV,GR,RO,SC),r):A_[y:Y,x:X]=q[y-y0:Y-y0,x-x0:X-x0]
    return PV,GR,RO,SC
def smooth(P,s):
    if len(P)<12:return P
    from scipy.ndimage import gaussian_filter1d as f;P=P.astype(float);return np.c_[f(P[:,0],s,mode='wrap'),f(P[:,1],s,mode='wrap')]
SURF=[]
def tri(m,kind,reach,step,eps,o0=(E0,TOP),whole=None,inner=0,gravel=None,least=120,**more):   # what lies together is taken out of the large picture and made into nets by itself
    B=32;h,w=m.shape;hh,ww=-(-h//B),-(-w//B);c=np.zeros((hh,ww),np.uint8)
    for j in range(hh):q=m[j*B:(j+1)*B].max(0);c[j]=np.maximum.reduceat(q,np.arange(0,w,B))
    gy,gx=np.nonzero(c);d=TW.query(np.c_[o0[0]+(gx+.5)*B/2,o0[1]-(gy+.5)*B/2])[0];c[gy[d>reach+40],gx[d>reach+40]]=0
    n,lab,st,_=cv2.connectedComponentsWithStats(c,connectivity=8)
    for i in range(1,n):
        a,b,p,q=st[i,:4];x0,y0,x1,y1=max(0,(a-2)*B),max(0,(b-2)*B),min(w,(a+p+2)*B),min(h,(b+q+2)*B);own=cv2.resize((lab[y0//B:-(-y1//B),x0//B:-(-x1//B)]==i).astype(np.uint8),None,fx=B,fy=B,interpolation=cv2.INTER_NEAREST)[:y1-y0,:x1-x0];cut=lambda A:None if A is None else A[y0:y1,x0:x1]
        tri1(m[y0:y1,x0:x1]*own,kind,reach,step,eps,(o0[0]+x0/2,o0[1]-y0/2),cut(whole),inner,cut(gravel),least,**more)
def tri1(m,kind,reach,step,eps,o0,whole,inner,gravel,least,**more):   # a mask as a net of triangles, as at Schiers
    en_=lambda x,y:(o0[0]+x/2,o0[1]-y/2);hh,ww=m.shape;n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);dt=cv2.distanceTransform(m if whole is None else whole,cv2.DIST_L2,5)
    for i in range(1,n):
        if st[i,4]<least:continue
        x0,y0,w,h=st[i,:4];yy,xx=np.mgrid[y0:y0+h:6,x0:x0+w:6]
        if TW.query(np.array(en_(xx.ravel(),yy.ravel())).T)[0].min()>reach:continue
        q=(lab[y0:y0+h,x0:x0+w]==i).astype(np.uint8);gy,gx=np.mgrid[0:h:8,0:w:8];far=(TW.query(np.array(en_(gx.ravel()+x0,gy.ravel()+y0)).T)[0]>reach+12).reshape(gy.shape).astype(np.uint8);q[cv2.resize(far,(gy.shape[1]*8,gy.shape[0]*8),interpolation=cv2.INTER_NEAREST)[:h,:w]>0]=0
        q=cv2.copyMakeBorder(q,1,1,1,1,cv2.BORDER_CONSTANT,value=0);cs,_=cv2.findContours(q,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);V=[]
        for C_ in cs:
            C_=C_.reshape(-1,1,2);P=cv2.approxPolyDP((smooth(C_[:,0],3)*8).round().astype(np.int32)[:,None] if kind==9 else C_,eps*(8 if kind==9 else 1),True).reshape(-1,2).astype(float)/(8 if kind==9 else 1)
            if len(P)<3:continue
            for a,b in zip(P,np.roll(P,-1,0)):k=max(1,int(round(np.hypot(*(b-a))/(step*2.6 if kind==9 else step*2))));V+=[(a+(b-a)*t/k) for t in range(k)]
        s2=step*2;gy,gx=np.mgrid[s2/2:h:s2,s2/2:w:s2];gx=gx+(np.arange(gx.shape[0])%2)[:,None]*s2/2;g=np.c_[gx.ravel(),gy.ravel()];g=g[(g[:,0]<w-1)&(g[:,1]<h-1)];ok=(q[1:-1,1:-1][g[:,1].astype(int),g[:,0].astype(int)]>0)&(dt[y0:y0+h,x0:x0+w][g[:,1].astype(int),g[:,0].astype(int)]>s2*.38);V=np.array(V+(g[ok]+1).tolist())
        if len(V)<4:continue
        V=np.unique(np.round(V,1),axis=0)
        if len(V)<4:continue
        t=Delaunay(V).simplices;c_=V[t].mean(1);mid=[(V[t[:,a]]+V[t[:,(a+1)%3]])/2 for a in range(3)];Q_=cv2.dilate(q,np.ones((3,3),np.uint8));I=lambda p:Q_[p[:,1].round().astype(int).clip(0,h+1),p[:,0].round().astype(int).clip(0,w+1)]>0
        t=t[I(c_)&I(mid[0])&I(mid[1])&I(mid[2])];vv=np.array(en_(V[:,0]-1+x0,V[:,1]-1+y0)).T
        if not len(t):continue
        o=TW.query(vv[t].mean(1))[0];t=t[(o<reach)&(o>=inner)]
        if not len(t):continue
        u_,inv=np.unique(t,return_inverse=True);X_=[int(round(v)) for v in(x0+V[u_,0]-1)];Y_=[int(round(v)) for v in(y0+V[u_,1]-1)];d=dict(kind=kind,e=[round(float(dt[min(hh-1,max(0,b)),min(ww-1,max(0,a))])/2,2) for a,b in zip(X_,Y_)],v=np.round(vv[u_],2).tolist(),t=inv.reshape(-1).tolist())
        if gravel is not None:
            g=[int(gravel[min(hh-1,max(0,b)),min(ww-1,max(0,a))]) for a,b in zip(X_,Y_)]
            if any(g):d['g']=g
        SURF.append(dict(d,**more))
# ---------- the streams
def streams(way):
    """the brooks of the topographic model within 280 m of the road, how wide each one is by the grey and white of its bed in the picture, and where they pass below the road or a street"""
    A=PI_;B=[];X=[];L=[l for k,_,l in tm('water') if k==4];NMS=[(n,l) for k,n,l in tm('water') if k==4];big=dict(eye('brooks',{}));Wy=[(k,h,l) for k,h,_,_,l in ways() if k in(9,10,11,15)];wt=cKDTree(np.concatenate([even(l,1.) for _,_,l in Wy]));wi=np.concatenate([[j]*len(even(l,1.)) for j,(_,_,l) in enumerate(Wy)])
    def road(q):x=((q[...,0]-E0)*2).astype(int);y=((TOP-q[...,1])*2).astype(int);k=(x>=0)&(x<W)&(y>=0)&(y<H);return np.where(k,way[y.clip(0,H-1),x.clip(0,W-1)]>0,False)      # the grey of the road is no bed
    main={i for i,(k,h,l) in enumerate(Wy) if TW.query(even(l,2.))[0].mean()<4}
    for name,l in NMS:
        p=even(l,2.) if len(l)>1 else l
        if len(p)<3:continue
        d,s=TW.query(p);z=hz(p[:,0],p[:,1])
        if d.min()>280:continue
        if z[0]<z[-1]:p=p[::-1];d=d[::-1];s=s[::-1];z=z[::-1]
        # the bed: grey or white, no green, seen across the line from the deepest place on
        r=np.gradient(p,axis=0);r/=np.hypot(*r.T)[:,None]+1e-9;r=np.c_[r[:,1],-r[:,0]];U=np.arange(-9,9.1,.5);Q=p[:,None]+r[:,None]*U[None,:,None];col=np.zeros(Q.shape[:2]+(3,));x=((Q[...,0]-X0)).astype(int).clip(0,BW-1);y=((Y1-Q[...,1])).astype(int).clip(0,BH-1);col=np.asarray(A[y.min():y.max()+1])[y-y.min(),x].astype(float);lum=col.mean(2);grey=(lum>95)&(col[...,1]-(col[...,0]+col[...,2])/2<6)&~road(Q);grey=gaussian_filter(grey.astype(float),(2.,.8));mid=len(U)//2;wid=np.zeros(len(p))
        for i in range(len(p)):
            j=mid-5+int(np.argmax(grey[i,mid-5:mid+6]))
            if grey[i,j]<.4:continue
            a=b=j
            while a>0 and grey[i,a-1]>.35:a-=1
            while b<len(U)-1 and grey[i,b+1]>.35:b+=1
            wid[i]=(b-a+1)*.5
        wid=np.array([np.median(wid[max(0,i-6):i+7]) for i in range(len(wid))]);w=big.get(name) or (.5+.9*min(1,float(np.mean(wid))/3));e=hw(s)+.9;br=np.zeros(len(p),bool)
        for a,b in BRIDGES:br|=(s>a-2)&(s<b+2)
        under=(d<e)&~br;dw,jw=wt.query(p);side=(dw<np.array([{9:2.9,10:2.3,11:1.9,15:1.4}[Wy[wi[j]][0]] for j in jw]))&~np.isin(wi[jw],list(main))&(d>6);cut=under|side
        for i in np.flatnonzero(np.diff(np.r_[False,cut].astype(int))==1):
            k=i
            while k<len(p)-1 and cut[k+1]:k+=1
            m=(i+k)//2;zr=ZW[s[m]] if under[i] else float(hz(*p[m:m+1].T)[0]);dn=float(min(z[max(0,i-3):k+4].min(),z[min(len(p)-1,k+3)]));X.append(dict(kind='road' if under[i] else 'street',E=round(float(p[m,0]),1),N=round(float(p[m,1]),1),s=int(s[m]),d=round(float(d[m]),1),down=round(float(zr-dn),1),bed=round(float(wid[max(0,i-6):k+7].max()),1),name=name))
        for q in np.split(np.arange(len(p)),np.flatnonzero(np.diff(cut.astype(int)))+1):
            if cut[q[0]] or len(q)<4 or d[q].min()>260:continue
            q=q[(np.arange(len(q))>=0)];k=int(np.argmin(d[q]));B.append(dict(s=[int(s[q[k]])]*2,w=round(float(w),1),p=np.round(p[q],2).tolist(),bed=[round(float(v),1) for v in wid[q]],**({'name':name} if name else {})))
    return B,X
if __name__=='__main__':
    PV,GR,ROAD,SCREE=paved();print('paved beside the road and round it: %d m2, of it gravel %d'%(PV.sum()/4,(PV&GR).sum()/4))
    B,X=streams(cv2.dilate(PV|ROAD,np.ones((5,5),np.uint8)));json.dump(B,open(HERE+'brooks.json','w'),separators=(',',':'));json.dump(X,open(HERE+'crossings.json','w'),separators=(',',':'));print('brooks',len(B),'metres',sum(len(b['p'])*2 for b in B),'crossings',[(x['kind'],x['s'],x['d'],x['down'],x['bed'],x['name']) for x in X])
    # beds: where the picture shows more than 2 m of gravel round a stream
    bed=np.zeros((H,W),np.uint8)
    for b in B:
        p=np.array(b['p']);v=np.array(b['bed'])
        for i in range(len(p)-1):
            if v[i]>=1.5 or b['w']>=2:cv2.line(bed,tuple(int(round(t*8)) for t in px(*p[i])),tuple(int(round(t*8)) for t in px(*p[i+1])),1,max(1,int(round(max(v[i],b['w']+1)*2))),cv2.LINE_8,3)
    bed&=1-cv2.dilate(PV|ROAD,np.ones((3,3),np.uint8));full=PV|ROAD
    road=cv2.morphologyEx(PV&(1-ROAD),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    for a,b in BRIDGES:cv2.fillPoly(road,[np.int32([[(e-E0)*16,(TOP-n)*16] for e,n in beam(a-1,b+1,3.5)])],0,cv2.LINE_8,3)
    tri(road,9,230,1.7,.7,whole=full,gravel=GR);tri(bed,8,260,2.6,.9,least=60,bed=1)
    if SCREE.any():SCREE&=1-cv2.dilate(PV|ROAD|bed,np.ones((5,5),np.uint8));SCREE=cv2.morphologyEx(SCREE,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));print('fields of blocks beside the road: %d m2'%(SCREE.sum()/4));tri(SCREE,8,60,3.2,1.2,least=160,bed=2)
    del PV,GR,ROAD,SCREE,full
    def of(k):   # the cells of one kind in the register, row by row: the whole of it at once takes too much room
        o=np.zeros(RG.shape,np.uint8)
        for y in range(0,len(o),2000):o[y:y+2000]=np.asarray(RG[y:y+2000])==k
        return o
    big=of(4);big=cv2.morphologyEx(cv2.morphologyEx(big,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    lake=np.zeros_like(big)
    for k,_,l in tm('water'):
        if k==101:cv2.fillPoly(lake,[np.int32(np.round(np.c_[(l[:,0]-X0)*2,(Y1-l[:,1])*2]))],1)
    big[uy:uy+H,ux:ux+W]&=1-bed;big&=1-lake;tri(lake,8,1500,9,2.2,(X0,Y1),least=200,lake=1);tri(big,8,1500,9,2.2,(X0,Y1),least=200);del big,bed;rail=of(5);rail=cv2.morphologyEx(cv2.morphologyEx(rail,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));tri(rail,10,700,6,2,(X0,Y1));del rail
    json.dump(SURF,open(HERE+'surf.json','w'),separators=(',',':'));print('nets',[(k,len([1 for q in SURF if q['kind']==k]),sum(len(q['v']) for q in SURF if q['kind']==k),sum(len(q['t'])//3 for q in SURF if q['kind']==k)) for k in(8,9,10)],os.path.getsize(HERE+'surf.json')//1000,'kB')
    # ---------- woods and streets as rasters of a metre
    small=lambda k:np.array(RG[::2,::2])==k      # every second cell
    CO=np.zeros((BH,BW),np.uint8);S_=1500;wood=0
    for y in range(0,BH,S_):   # in strips with a margin
        a=max(0,y-20);b=min(BH,y+S_+20);V=VH[a:b];C=np.maximum((V>4.5).astype(np.float32),.55*((V>1.1)&(V<=4.5)));C=np.clip(gaussian_filter(C,2.5)*1.25,0,1);C[np.asarray(RG[a*2:b*2:2,::2])==4]*=.3;C=C[y-a:][:S_];wood+=int((C>.6).sum());CO[y:y+S_]=C*254
    CO.tofile(HERE+'cover.u8');del CO;RD=(small(2)&(VH<3)).astype(np.uint8);RD[int(Y1-TOP):int(Y1-TOP)+HM,int(E0-X0):int(E0-X0)+WM]=cv2.resize(road,(WM,HM),interpolation=cv2.INTER_AREA)>0;RD.tofile(HERE+'roads.u8');print('wood over the box',round(wood/BH/BW,3))
    # ---------- what covers the ground, two metres a cell
    del road
    A=np.concatenate([cv2.resize(np.asarray(PI_[y:y+1000]).astype(np.float32),(BW//2,min(1000,BH-y)//2),interpolation=cv2.INTER_AREA) for y in range(0,BH,1000)]);l=A.mean(2)+1;v=cv2.resize(VH,(BW//2,BH//2),interpolation=cv2.INTER_AREA);K=np.full(l.shape,3,np.uint8);Z=cv2.resize(NEARH,(BW//2,BH//2),interpolation=cv2.INTER_LINEAR)[::-1];gy,gx=np.gradient(gaussian_filter(Z,1.2),2.);sl=np.hypot(gx,gy);P2=lambda q:np.int32(np.round(np.c_[(q[:,0]-X0)/2,(Y1-q[:,1])/2]))
    def parts(g):return [np.array(g,float)] if not isinstance(g[0][0],list) else [q for p in g for q in parts(p)]
    for code,_,g in json.load(open(HERE+'raw/use.json')):
        if code in(616,617,618):continue
        for q in parts(g):cv2.fillPoly(K,[P2(q)],1 if code in(613,601,521,516,725) else 2)
    dark=gaussian_filter(l,1.);K[(K==3)&(Z>1480)&(dark<82)&(A[...,0]/l>.80)&(v<1.2)]=4
    for _,g in json.load(open(HERE+'raw/moor.json'))['fen']:
        f=np.zeros(K.shape,np.uint8)
        for q in parts(g):cv2.fillPoly(f,[P2(q)],1)
        K[(f>0)&(K!=4)]=5
    bare=(A[...,1]-(A[...,0]+A[...,2])/2<4.5)&(l>98);bare=cv2.morphologyEx(bare.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0;K[bare]=6;K[bare&(sl>.85)]=7;K[(v>1.1)&(v<=4.5)&(Z>1450)]=8;K[(v>4.5)|((v>2)&(Z<=1450))]=9;K[np.asarray(RG[::4,::4])==4]=10
    for q in tm('water'):
        if q[0]==101:cv2.fillPoly(K,[P2(q[2])],10)
    K[cv2.resize(RD,K.shape[::-1],interpolation=cv2.INTER_AREA)>0]=11;K[cv2.resize(BM,K.shape[::-1],interpolation=cv2.INTER_AREA)>0]=12;K.tofile(HERE+'land.u8');print('land',{LAND[k]:round(float((K==k).mean()*100),1) for k in LAND})
# where the middle of this world lies in the Swiss grid, in the form k2/land.mjs reads. the turn stands in frame.json
json.dump(dict(e=FRAME['OE'],n=FRAME['ON'],shift=0,N0=0,end=len(WAY)),open(HERE+'course.json','w'))
