# DRAFT, never run. the houses: outlines from the land register, storeys and year from the building register, the colour of the roof from the air, each as upright boxes (houses.json). the same steps as ../../bld.py, ../../merge.py and ../../parts.py, tile by tile so that it needs little memory
from way import *
from matplotlib.path import Path as MP
c=cad();A=air();T=cKDTree(WAY);TK=cKDTree(KWAY[:FORK+500]);G=json.load(open(HERE+'gwr.json'));B=[]
SX,SY=5000,5000;M=160
for ty in range(0,H,SY):
    for tx in range(0,W,SX):
        x0,y0,x1,y1=max(0,tx-M),max(0,ty-M),min(W,tx+SX+M),min(H,ty+SY+M);e,n=en((x0+x1)/2,(y0+y1)/2)
        if T.query((e,n))[0]>3200:continue
        a=np.array(c[y0:y1,x0:x1]);r,g,b=a[...,0].astype(np.int16),a[...,1].astype(np.int16),a[...,2].astype(np.int16);pink=((r>225)&(g<222)&(g>150)&(b<222)&(b>150)&(r-g>28)).astype(np.uint8);del a,r,g,b
        k=np.ones((3,3),np.uint8);m=cv2.morphologyEx(pink,cv2.MORPH_CLOSE,np.ones((4,4),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k);nn,lab,st,ce=cv2.connectedComponentsWithStats(m,connectivity=4)
        for i in range(1,nn):
            if st[i,4]<24:continue
            cx,cy=ce[i][0]+x0,ce[i][1]+y0
            if not(tx<=cx<tx+SX and ty<=cy<ty+SY):continue
            ya=st[i,1]-3 if st[i,1]>3 else 0;xa=max(0,st[i,0]-3);q=(lab[ya:st[i,1]+st[i,3]+3,xa:st[i,0]+st[i,2]+3]==i).astype(np.uint8);q=cv2.dilate(q,k)
            cs,_=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);C=max(cs,key=cv2.contourArea);a=cv2.contourArea(C)/4
            if a<8:continue
            P=cv2.approxPolyDP(C,1.6,True)[:,0]+[xa+x0,ya+y0];P=[en(*p) for p in P];q=np.mean(P,0);d,j=T.query(q);d2,j2=TK.query(q)
            if d>1500:continue
            B.append(dict(area=a,d=float(d),s=int(j),dk=float(d2),sk=int(j2),poly=P))
        del lab,m,pink
print('houses',len(B),'near',sum(b['d']<70 for b in B))
GA=np.array([(g[0],g[1]) for g in G],float);GT=cKDTree(GA);hit=0;O=[];cover=[]
def bar(M):  # largest rectangle of ones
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
for b in B:
    P=np.array(b['poly']);mp=MP(P);q=[G[i] for i in GT.query_ball_point(P.mean(0),60) if mp.contains_point(GA[i],radius=1.5) or mp.contains_point(GA[i],radius=-1.5)];q.sort(key=lambda g:"GWBSTHXC".index(g[2]),reverse=True);g=q[0][2:] if q else None;hit+=bool(q)
    x0=int(P[:,0].min()-E0);x1=int(P[:,0].max()-E0)+1;y0=int(TOP-P[:,1].max());y1=int(TOP-P[:,1].min())+1;yy,xx=np.mgrid[y0:y1,x0:x1];ins=mp.contains_points(np.c_[xx.ravel()+E0+.5,TOP-yy.ravel()-.5]).reshape(xx.shape);s=A[y0:y1,x0:x1];roof=None
    if s.shape[:2]==ins.shape:
        v=np.array(s)[ins].astype(int);v=v[v.sum(1)>120];roof=[int(t) for t in np.median(v,axis=0)] if len(v)>3 else None
    C=np.float32(P-P[0]);(cx,cy),(w,h),an=cv2.minAreaRect(C);t=math.radians(an);ux=np.array([math.cos(t),math.sin(t)]);uy=np.array([-ux[1],ux[0]]);S_=.25;nx,ny=int(w/S_)+1,int(h/S_)+1
    xx,yy=np.meshgrid((np.arange(nx)+.5)*S_-w/2,(np.arange(ny)+.5)*S_-h/2);pts=np.array([cx,cy])+xx.ravel()[:,None]*ux+yy.ravel()[:,None]*uy;K=MP(C).contains_points(pts).reshape(xx.shape);tot=K.sum();parts=[]
    for k in range(4):
        a,x0,y0,x1,y1=bar(K)
        if a*S_*S_<(8 if k else 5) or k and(min(x1-x0,y1-y0)*S_<2.2):break
        if k and a<tot*.05:break
        m=[(x0+x1)*S_/2-w/2,(y0+y1)*S_/2-h/2];e=np.array([cx,cy])+m[0]*ux+m[1]*uy+P[0];parts.append([round(float(e[0]),2),round(float(e[1]),2),round((x1-x0)*S_,2),round((y1-y0)*S_,2)]);K[y0:y1,x0:x1]=False
    if not parts:continue
    # up on the alp stand huts of plain wood: above Buchen, and as the road to Küblis has it round the fork (town.mjs decides by b.s<2150 there; here the flag alm says so)
    alp=b['sk']<2150 if b['dk']<420 else b['s']<6250
    O.append(dict(p=parts,t=t,d=b['d'],s=b['s'],dk=b['dk'],g=g,roof=roof,area=b['area'],alm=int(alp),poly=[[round(v,1) for v in p] for p in b['poly']]));cover.append(sum(p[2]*p[3] for p in parts)/b['area'])
json.dump(O,open(HERE+'houses.json','w'));near=[o for o in O if o['d']<70];print(len(O),'with register',hit,'near with register',sum(o['g'] is not None for o in near),len(near),'covered',np.percentile(cover,[5,50,95]).round(2),'alp',sum(o['alm'] for o in O))
# are those of the shared stretch the same as in the world of Küblis?
K=json.load(open(UP+'houses.json'));kp={(round(o['p'][0][0],1),round(o['p'][0][1],1)):o for o in K};S1=[o for o in O if o['dk']<250 and o['s']<2150];print('shared stretch',len(S1),'the same',sum((round(o['p'][0][0],1),round(o['p'][0][1],1)) in kp for o in S1),'of Küblis',sum(1 for o in K if o['d']<250 and o['s']<2150))
