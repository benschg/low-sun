# the houses: outlines from the land register, kind, storeys and year from the building register, the colour of the roof from the air, each as up to four upright boxes. the same fields as at Schiers (schiers/real/schiers/houses.py), so that k2/town.mjs can read them, and what the surface model adds to them. writes houses.json
# p: the boxes [E, N, w, l], t: how far their side w is turned from the east, counterclockwise with north up, as k2/town.mjs takes it (its own comment says clockwise; the houses of Schiers and what it does with them say otherwise). d, s: metres to the road and the metre of it. g: [kind, storeys, year or 0] or null. roof: its colour. area. alm: a hut of plain wood up on the alp. poly: the outline
# kinds: H house, X house with dwellings and something else, T partly dwelling (B and H under one roof), I inn or hotel, S school, C church, B barn or stable, W works or hall, G garage or shed, L station of a lift, P a round summer house with eight sides
# within 285 m of the road the surface model was asked too. r: the roof of every box or null, k: gable, pent or flat, along: which side the ridge (or the lower edge) runs along, pitch: metres a metre, eave, ridge, fall: the compass bearing a pent roof falls to. low, high: metres above the sea of its lower edge, its top, the lowest and the highest ground round the house. real: 1 it stands up out of the ground or the picture shows its roof, 0 neither (gone, or under trees). moved: how far the register's outline was off
# new: 1 the register does not have it, but the surface model or the aerial picture has
from way import *
from matplotlib.path import Path as MP
R1=reg();P1=pic();A2=air();G=heights('ground');T=heights('top');GW=json.load(open(HERE+'raw/gwr.json'));FAR=1500;SEE=285
KIND={1110:'H',1121:'H',1122:'H',1130:'X',1211:'I',1212:'I',1220:'W',1230:'W',1241:'L',1242:'G',1251:'W',1252:'G',1261:'W',1262:'X',1263:'S',1264:'X',1265:'W',1271:'B',1272:'C',1273:'C',1274:'G',1275:'X',1276:'B',1277:'B',1278:'B'}
YEAR={8011:1900,8012:1932,8013:1953,8014:1966,8015:1976,8016:1983,8017:1988,8018:1993,8019:1998,8020:2003,8021:2008,8022:2013,8023:2018}
def meaning(g):   # out of the codes of the building register
    e,n,cat,cl,yr,per,ar,st,_=g;k=KIND.get(cl)
    if cat==1040:k='I' if k=='I' else 'T'
    elif cat==1030 and k=='H':k='X'
    elif k is None:k='H' if cat in(1020,1030) else 'G'
    if k=='G' and (ar or 0)>90:k='B'
    if k=='B' and cl==1278 and (ar or 99)<30:k='G'
    return k,int(st or 0),int(yr or YEAR.get(per,0))
# ---------- a house as up to four upright boxes
def bar(M):  # the largest rectangle of ones
    h=np.zeros(M.shape[1]+1,int);b=(0,0,0,0,0)
    for y in range(M.shape[0]):
        h[:-1]=np.where(M[y],h[:-1]+1,0);s=[]
        for x in range(len(h)):
            k=x
            while s and s[-1][1]>=h[x]:
                k,q=s.pop();a=q*(x-k)
                if a>b[0]:b=(a,k,y-q+1,x,y+1)
            s.append((k,h[x]))
    return b
S_=.25
def boxes(m,at0,most=4):   # m: the house as ones on a grid of half a metre, at0: E and N of the upper left corner of that. answers how well the boxes cover it, the turn of the walls clockwise from the east on the picture, the boxes, and the outline
    f=cv2.GaussianBlur(cv2.copyMakeBorder(m,4,4,4,4,cv2.BORDER_CONSTANT).astype(np.float32),(0,0),.55);big=cv2.resize(f,None,fx=4,fy=4,interpolation=cv2.INTER_LINEAR)
    C_=max(cv2.findContours((big>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0].astype(np.float32);C_=(C_+.5)/8-2          # metres east and south of the corner
    P=cv2.approxPolyDP(np.float32(C_),.45,True)[:,0];_,_,a0=cv2.minAreaRect(np.float32(C_));e=np.roll(P,-1,0)-P;L=np.hypot(*e.T);an=np.degrees(np.arctan2(e[:,1],e[:,0]))%90;w=[(L*np.maximum(0,1-(abs((an-a+45)%90-45)/4)**2)).sum() for a in range(90)];best=None;area=m.sum()/4
    for a in {round(a0%90,1),float(np.argmax(w))}:                               # turned like the smallest rectangle round it, or like most of its walls
        t=math.radians(a);ux=np.array([math.cos(t),math.sin(t)]);uy=np.array([-ux[1],ux[0]]);q=np.c_[C_@ux,C_@uy];lo=q.min(0)-.5;hi=q.max(0)+.5;nx,ny=[int((hi[i]-lo[i])/S_)+1 for i in(0,1)];u,v=np.meshgrid(lo[0]+(np.arange(nx)+.5)*S_,lo[1]+(np.arange(ny)+.5)*S_)
        full=cv2.remap(big,np.float32((u*ux[0]+v*uy[0]+2)*8-.5),np.float32((u*ux[1]+v*uy[1]+2)*8-.5),cv2.INTER_LINEAR,borderValue=0)>.5;left=full.copy();o=[];U=np.zeros(full.shape,bool)
        for k in range(most):
            A,x0,y0,x1,y1=bar(cv2.morphologyEx(left.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)) if k==0 else left)
            if A*S_*S_<(8 if k else 5):break
            for _ in range(12):                                                  # each side is moved to where half of it lies on the house
                moved=0
                for s in range(4):
                    row=lambda d:full[y0:y1,x0-1+d:x0+d] if s==0 else full[y0:y1,x1-d:x1+1-d] if s==1 else full[y0-1+d:y0+d,x0:x1] if s==2 else full[y1-d:y1+1-d,x0:x1]
                    out,inn=row(0),row(1);g=1 if out.size and out.mean()>.5 else -1 if inn.size and inn.mean()<.5 else 0
                    if g:
                        moved=1
                        if s==0:x0-=g
                        elif s==1:x1+=g
                        elif s==2:y0-=g
                        else:y1+=g
                if not moved or x1-x0<4 or y1-y0<4:break
            x0,y0=max(0,x0),max(0,y0);new=left[y0:y1,x0:x1].sum()*S_*S_
            if k and(min(x1-x0,y1-y0)*S_<2 or new<max(6,area*.05)):break
            o.append((lo[0]+(x0+x1)*S_/2,lo[1]+(y0+y1)*S_/2,(x1-x0)*S_,(y1-y0)*S_));left[y0:y1,x0:x1]=False;U[y0:y1,x0:x1]=True
        if not o:continue
        fit=(U&full).sum()/(U|full).sum()-.012*len(o)
        if best is None or fit>best[0]:best=(fit,t,[(at0[0]+a_*ux[0]+b_*uy[0],at0[1]-a_*ux[1]-b_*uy[1],w_,h_) for a_,b_,w_,h_ in o])
    return best and(*best,np.c_[at0[0]+P[:,0],at0[1]-P[:,1]])
# ---------- outlines
B=[];S=2500;M=160
for ty in range(0,BH*2,S):
    for tx in range(0,BW*2,S):
        x0,y0,x1,y1=max(0,tx-M),max(0,ty-M),min(BW*2,tx+S+M),min(BH*2,ty+S+M)
        if TW.query((X0+(tx+S/2)/2,Y1-(ty+S/2)/2))[0]>FAR+900:continue
        m=(np.asarray(R1[y0:y1,x0:x1])==1).astype(np.uint8)
        if not m.any():continue
        n,lab,st,ce=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),connectivity=4)
        for i in range(1,n):
            cx,cy=ce[i][0]+x0,ce[i][1]+y0
            if st[i,4]<24 or not(tx<=cx<tx+S and ty<=cy<ty+S):continue
            a,b,w,h=st[i,:4];r=boxes((lab[b:b+h,a:a+w]==i).astype(np.uint8),(X0+(a+x0)/2,Y1-(b+y0)/2))
            if r is None:continue
            fit,t,o,P=r;d,s=TW.query(P.mean(0))
            if len(P)>2 and d<FAR:B.append(dict(P=P,t=t,p=o,fit=fit,area=st[i,4]/4,d=float(d),s=int(s)))
print('houses',len(B),'within 285 m',sum(b['d']<SEE for b in B),'within 70 m',sum(b['d']<70 for b in B))
# ---------- where they really stand. the register is up to five metres off in places: each outline is moved over the surface model until it covers what stands up there, and neighbours decide together
def window(c,r):
    x,y=int((c[0]-E0)*2),int((TOP-c[1])*2);return(x-r,y-r) if x>=r and y>=r and x+r<W and y+r<H else None
Q=16
for b in B:
    c=b['P'].mean(0);r=int(max(np.ptp(b['P'],axis=0))+22);o=window(c,r);b['score']=None
    if b['d']>SEE or o is None:continue
    x,y=o;u=np.nan_to_num(np.array(T[y:y+2*r,x:x+2*r])-np.array(G[y:y+2*r,x:x+2*r])).clip(0,3);k=np.zeros(u.shape,np.uint8);cv2.fillPoly(k,[np.int32(np.c_[(b['P'][:,0]-E0)*2-x-.5,(TOP-b['P'][:,1])*2-y-.5].round())],1)
    ring=cv2.dilate(k,np.ones((9,9),np.uint8))-cv2.dilate(k,np.ones((3,3),np.uint8));w=k.astype(np.float32)/k.sum()-ring.astype(np.float32)/ring.sum();b['score']=np.array([[(u*np.roll(w,(j,i),(0,1))).sum() for i in range(-Q,Q+1)] for j in range(-Q,Q+1)])
seen=[b for b in B if b['score'] is not None];TS=cKDTree([b['P'].mean(0) for b in seen])
for b in B:
    dd,jj=TS.query(b['P'].mean(0),k=9,distance_upper_bound=220);sc=np.zeros((2*Q+1,)*2)
    for d,j in zip(dd,jj):
        if np.isfinite(d):sc+=seen[j]['score']*math.exp(-(d/70)**2)*(1.5 if seen[j] is b else 1)*min(1,seen[j]['area']/60)
    if not sc.any():b['move']=np.zeros(2);continue
    j,i=np.unravel_index(sc.argmax(),sc.shape)
    if b['score'] is not None and b['score'][j,i]<.7 and b['score'].max()>1.2:j,i=np.unravel_index(b['score'].argmax(),sc.shape);b['lone']=1          # this one alone is somewhere else
    b['move']=np.array([(i-Q)/2,-(j-Q)/2]);b['P']=b['P']+b['move'];b['p']=[(x+b['move'][0],y+b['move'][1],w,l) for x,y,w,l in b['p']]
mv=np.array([b['move'] for b in seen]);sm=np.array([b['s'] for b in seen]);print('register off by, median',np.median(mv,0),'between metre 3650 and 4450',np.median(mv[(sm>3650)&(sm<4450)],0),'worst',mv[np.hypot(*mv.T).argmax()])
# ---------- what stands there and the register does not have: smooth and high in the surface model, and not green. not the decks of bridges, nor a meadow where nothing is any more
OVER=[(2774665,1193377),(2774950,1194109),(2775228,1197557),(2775910,1198357),(2776030,1197164),(2774852,1194770)];BM=np.zeros((H,W),np.uint8);NEW=[]
for b in B:cv2.fillPoly(BM,[np.int32(np.c_[(b['P'][:,0]-E0)*2,(TOP-b['P'][:,1])*2].round())],1)
BM=cv2.dilate(BM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));N=1000;M=40
for ty in range(0,H,N):
    for tx in range(0,W,N):
        if TW.query((E0+tx/2+250,TOP-ty/2-250))[0]>650:continue
        y0,x0,y1,x1=max(0,ty-M),max(0,tx-M),min(H,ty+N+M),min(W,tx+N+M);z=np.array(T[y0:y1,x0:x1]);u=z-np.array(G[y0:y1,x0:x1]);bad=np.isnan(u)
        if bad.all():continue
        z=np.where(bad,0,z);u=np.where(bad,0,u);z=(z-cv2.blur(z,(41,41))).astype(float);f=lambda q:cv2.blur(q,(5,5));Y,X=np.mgrid[:z.shape[0],:z.shape[1]].astype(float);m=f(z);rough=np.sqrt(np.maximum(0,f(z*z)-m*m-((f(z*X)-m*f(X))**2+(f(z*Y)-m*f(Y))**2)/2))
        ok=cv2.morphologyEx(((u>1.9)&(rough<.13)&(BM[y0:y1,x0:x1]==0)&~bad).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));n,lab,st,ce=cv2.connectedComponentsWithStats(ok,connectivity=4)
        for i in range(1,n):
            cx,cy=ce[i][0]+x0,ce[i][1]+y0;q=np.array([E0+(cx+.5)/2,TOP-(cy+.5)/2])
            if st[i,4]<22 or not(tx<=cx<tx+N and ty<=cy<ty+N) or min(np.hypot(*(q-o)) for o in OVER)<9:continue
            d,s=TW.query(q);a,b,w,h=st[i,:4];a-=5;b-=5;w+=10;h+=10
            if d>SEE or a<0 or b<0 or a+w>z.shape[1] or b+h>z.shape[0]:continue
            core=(lab[b:b+h,a:a+w]==i).astype(np.uint8);c=np.median(np.array(A2[y0+b:y0+b+h,x0+a:x0+a+w])[core>0],0);wide=(cv2.dilate(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0)&(u[b:b+h,a:a+w]>1.6);wide=cv2.morphologyEx(wide.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));r=boxes(wide,(E0+(a+x0)/2,TOP-(b+y0)/2))
            if r is None or r[0]<.72 or c[1]>c[0]*1.05 and c[1]>c[2]*1.06:continue
            NEW.append(dict(P=r[3],t=r[1],p=r[2],fit=r[0],area=wide.sum()/4,d=float(d),s=int(s),move=np.zeros(2),score=None,new=1))
print('not in the register',[(b['s'],round(b['d']),round(b['area']),b['P'].mean(0).round().tolist()) for b in NEW])
gone=[b for b in B if 'lone' in b and any(np.hypot(*(b['P'].mean(0)-c['P'].mean(0)))<12 for c in NEW)];B=[b for b in B if not any(b is g for g in gone)];print('the register has it at the wrong place',[(b['s'],b['P'].mean(0).round().tolist()) for b in gone])
# small ones that only the aerial picture shows: E, N of the middle, its two sides, how far the first is turned, metre and kind
for e,n,w,l,a,k in((2774457.5,1193299.7,3.6,3.7,-19,'G'),(2775282.4,1194854.4,3.7,3.3,-17,'G'),(2775354.8,1198563.5,9,3.6,-38.7,'G'),(2775491.3,1198577.5,6.1,2.4,-34.6,'G')):
    a=math.radians(a);c,s=math.cos(a),math.sin(a);NEW.append(dict(P=np.array([(e+c*u*w-s*v*l,n-s*u*w-c*v*l) for u,v in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]),t=a,p=[(e,n,w,l)],fit=1.,area=w*l,d=float(TW.query((e,n))[0]),s=int(TW.query((e,n))[1]),move=np.zeros(2),score=None,new=1,kind=k))
# the round summer house with eight sides beside the start is younger than the surface model
a=np.arange(8)*math.pi/4+math.pi/8;q=np.array([2774368.9,1193134.7]);NEW.append(dict(P=q+6.2*np.c_[np.cos(a),np.sin(a)],t=0.,p=[(*q,11.4,11.4)],fit=.9,area=109.,d=float(TW.query(q)[0]),s=int(TW.query(q)[1]),move=np.zeros(2),score=None,new=1,kind='P'))
# ---------- register, colour and roof
# Berghaus Arflina, where the road begins, read off by hand: the house with its ridge across, the terrace on the north-east side, the glass roof on that, the annexe in the west
BERG=[(2774342.7,1193155.3,32.6,13.6),(2774348.4,1193170.0,17.7,16.0),(2774349.0,1193166.3,9.5,6.0),(2774326.4,1193169.4,5.0,4.5)]
for b in B:
    if b['s']<60 and b['area']>700:b['p']=BERG
def roof(p,t,P):   # the roof over a box, from the surface model
    w,l=p[2],p[3];ux=np.array([math.cos(t),-math.sin(t)]);uy=np.array([-math.sin(t),-math.cos(t)]);u,v=np.meshgrid(np.arange(-w/2+.6,w/2-.59,.5),np.arange(-l/2+.6,l/2-.59,.5))
    if u.size<12:return None
    e=p[0]+u*ux[0]+v*uy[0];n=p[1]+u*ux[1]+v*uy[1];z=at(T,e.ravel(),n.ravel());g=at(G,P[:,0],P[:,1]);u,v=u.ravel(),v.ravel()
    if np.isnan(z).any() or np.isnan(g).any():return None
    best=None;fall=None
    def fit(kind,along,X):
        nonlocal best;k=np.ones(len(z),bool)
        for _ in range(3):
            c,*_r=np.linalg.lstsq(X[k],z[k],rcond=None);e=abs(X@c-z);k=e<=max(.12,np.percentile(e,82))
        s=float(np.sqrt((e[k]**2).mean()))*(1 if kind=='gable' else .97)
        if best is None or s<best[0]:best=(s,kind,along,c)
    one=np.ones(len(z))
    for along,q,half in(('l',u,w/2),('w',v,l/2)):
        for c0 in np.linspace(-.3,.3,13)*half*2:
            if half>1.4:fit('gable',along,np.c_[one,-abs(q-c0)])
    fit('pent','',np.c_[one,u,v]);s,k,along,c=best;ridge=float(np.percentile(z,97));eave=float(np.percentile(z,6))
    if k=='gable' and c[1]<.09:k='flat';pitch=0.
    elif k=='gable':pitch=float(c[1])
    else:
        pitch=float(np.hypot(c[1],c[2]));h_=-(c[1]*ux+c[2]*uy);fall=int(np.degrees(np.arctan2(*h_))%360);along='l' if abs(c[1])>abs(c[2]) else 'w'
        if pitch<.07:k='flat'
    if k=='flat':eave=ridge=float(np.median(z))
    f=lambda x:round(float(x),2);return dict(k=k,along=along or 'l',pitch=f(pitch),eave=f(eave),ridge=f(ridge),low=f(g.min()),high=f(g.max()),off=f(s),**({'fall':fall} if k=='pent' else {}))
GA=np.array([g[:2] for g in GW]);GT=cKDTree(GA);O=[];cover=[];used=set()
for b in B+NEW:
    P=b['P'];back=MP(P-b['move']);q=[i for i in GT.query_ball_point(P.mean(0)-b['move'],70) if back.contains_point(GA[i],radius=1.2) or back.contains_point(GA[i],radius=-1.2)];used|=set(q);q=sorted((meaning(GW[i]) for i in q),key=lambda g:'GWBLSTHXIC'.index(g[0]),reverse=True);g=list(q[0]) if q else None
    if g and not g[2]:g[2]=max((x[2] for x in q),default=0)
    if b.get('new') and not g:g=[b.get('kind') or ('G' if b['area']<30 else 'W' if b['area']>300 else 'B'),1,0]
    near=b['d']<SEE and (b['score'] is not None or 'new' in b);K,o0,k0,sz=(A2,(E0,TOP),2,(W,H)) if near else (P1,(X0,Y1),1,(BW,BH));x0,x1=int((P[:,0].min()-o0[0])*k0),int((P[:,0].max()-o0[0])*k0)+2;y0,y1=int((o0[1]-P[:,1].max())*k0),int((o0[1]-P[:,1].min())*k0)+2;col=None
    if x0>=0 and y0>=0 and x1<sz[0] and y1<sz[1]:
        yy,xx=np.mgrid[y0:y1,x0:x1];ins=MP(P).contains_points(np.c_[(xx.ravel()+.5)/k0+o0[0],o0[1]-(yy.ravel()+.5)/k0],radius=0).reshape(xx.shape);v=np.array(K[y0:y1,x0:x1])[ins].astype(int);v=v[v.sum(1)>105];col=[int(t) for t in np.median(v,axis=0)] if len(v)>3 else None
    t=b['t'];parts=[[round(float(v),2) for v in q] for q in b['p']];cover.append(b['fit'])
    o=dict(p=parts,t=round(-t,4),d=round(b['d'],1),s=b['s'],dk=1e4,g=g,roof=col,area=round(b['area'],1),alm=0,poly=np.round(P,1).tolist())
    if near:
        r=[roof(p,t,P) for p in parts];o['real']=1 if 'new' in b else int(b['score'][round(Q-b['move'][1]*2),round(Q+b['move'][0]*2)]>.75)
        if not o['real'] and col and not(col[1]>col[0]*1.03 and col[1]>col[2] or sum(col)<135) and np.hypot(*(P.mean(0)-[2774320,1193118]))>5:o['real']=1;r=[]       # younger than the surface model: the picture shows its roof
        if any(r):o['r']=r
        if b['move'].any():o['moved']=b['move'].tolist()
        if 'new' in b:o['new']=1
    o['alm']=int(not(g and g[0] in 'ISCWL') and b['area']<260 and TW.query(P.mean(0))[1]<8400 and ZW[b['s']]>1180);O.append(o)
# ---------- no wall nearer to the road than ROOM: the side of a box that faces the road is taken back by what is missing (cut: metres). mostly the box reached beyond the outline in the register, at five places in the village the wall itself stands within 0.3 m of the asphalt
for h in O:
    if h['d']>40:continue
    for b in h['p']:
        c,s_=math.cos(h['t']),math.sin(h['t']);was=b[2]*b[3]
        for _ in range(40):
            x,y,w,l=b;g,_s,_o,away,q=gap([(x+c*u-s_*v,y+s_*u+c*v) for u,v in((-w/2,-l/2),(w/2,-l/2),(w/2,l/2),(-w/2,l/2))],0,True)
            if g>=ROOM-.002 or min(w,l)<2:break
            u,v=-away@np.array([c,s_]),-away@np.array([-s_,c]);d=min(.5,(ROOM-g)*.6+.004)
            if abs(u)>=abs(v):k=d*np.sign(u);b[2]=w-d;b[0]=x-c*k/2;b[1]=y-s_*k/2
            else:k=d*np.sign(v);b[3]=l-d;b[0]=x+s_*k/2;b[1]=y-c*k/2
        if b[2]*b[3]<was-.01:h['cut']=round(h.get('cut',0)+was-b[2]*b[3],1);print('cut back',h['s'],h['g'][0] if h.get('g') else '-','by',h['cut'],'m2 of',round(was));b[:]=[round(float(v),2) for v in b]
json.dump(O,open(HERE+'houses.json','w'),separators=(',',':'))
n70=[o for o in O if o['d']<70];q=[o['r'][0] for o in O if 'r' in o and o['r'][0]];print(len(O),'houses; in the building register',sum(o['g'] is not None for o in O),'of them within 70 m',sum(o['g'] is not None for o in n70),'of',len(n70),'; common to the outline and its boxes',np.percentile(cover,[5,50,95]).round(2),'; alp huts',sum(o['alm'] for o in O),'; not standing up',sum(o.get('real')==0 for o in O))
import collections;print('kinds',collections.Counter(o['g'][0] if o['g'] else '-' for o in O),'roofs',collections.Counter(r['k'] for r in q),'pitch of the gables',np.percentile([r['pitch'] for r in q if r['k']=='gable'],[10,50,90]),'fit',np.percentile([r['off'] for r in q],[50,90]),'ridge over the lowest ground',np.percentile([r['ridge']-r['low'] for r in q],[5,50,95]).round(1))
print('register entries near the road without an outline',[(GW[i][:4]) for i in range(len(GW)) if i not in used and TW.query(GA[i])[0]<120 and GW[i][8]==1004][:40])
