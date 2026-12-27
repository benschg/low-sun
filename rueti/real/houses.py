# the houses round the last kilometre: outlines from the land register, kind, storeys and year from the building register, the colour of the roof from the air, each as upright boxes. the same steps and the same form as ../../schiers/real/schiers/houses.py. only those that stand nearer to the lane than to the road to Schiers: writes own/houses.json, join.py puts them together with the others
from way import *
from matplotlib.path import Path as MP
os.makedirs(HERE+'own',exist_ok=True);c=cad();A=air();B=[];SX=SY=2400;M=160
# the register: [E,N,kind,storeys,year]. H house, X house with something else in it, T partly lived in, S school, C church, B barn, W works, G garage or shed. category and class are those of its catalogue
def kind(k,c,a):
    if k in(1020,1030):return'H'if k==1020 else'X'
    if k==1040:return'T'
    if c in(1242,1274,1241,None)or a<30:return'G'if a<60 else'B'if a<320 else'W'
    return{1271:'B',1276:'B',1278:'B',1263:'S',1272:'C'}.get(c,'B'if c==1252 and a<320 else'W')
RAW=[r for r in json.load(open(HERE+'raw/gwr_raw.json')) if r[8]==1004]                         # 1004: it stands
SINCE={8011:1910,8012:1932,8013:1953,8014:1965,8015:1975,8016:1983,8017:1988,8018:1993,8019:1998,8020:2003,8021:2008,8022:2013,8023:2018}   # where only the period is known, its middle
RAW.append([2773221.5,1201198,1060,1271,None,None,None,141,1004])      # the register lacks the barn with the red roof beside the lane at s 7994
GA=np.array([r[:2] for r in RAW]);GT=cKDTree(GA)
for ty in range(0,H,SY):
    for tx in range(0,W,SX):
        x0,y0,x1,y1=max(0,tx-M),max(0,ty-M),min(W,tx+SX+M),min(H,ty+SY+M);a=c[y0:y1,x0:x1].astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2];pink=((r>225)&(g<222)&(g>150)&(b<222)&(b>150)&(r-g>28)).astype(np.uint8)
        k=np.ones((3,3),np.uint8);m=cv2.morphologyEx(pink,cv2.MORPH_CLOSE,np.ones((4,4),np.uint8));o=cv2.morphologyEx(m,cv2.MORPH_OPEN,k);n_,l_,s_,_=cv2.connectedComponentsWithStats(m,connectivity=4)
        for i in range(1,n_):                    # a shed of 3 x 4 m keeps only few pixels between its black lines, and would be lost with the noise
            if 12<=s_[i,4]<60 and min(s_[i,2:4])>=3 and not o[l_==i].any():o[l_==i]=1
        nn,lab,st,ce=cv2.connectedComponentsWithStats(o,connectivity=4)
        for i in range(1,nn):
            if st[i,4]<12:continue
            cx,cy=ce[i][0]+x0,ce[i][1]+y0
            if not(tx<=cx<tx+SX and ty<=cy<ty+SY)or not mine(*en(cx,cy)):continue
            ya,xa=max(0,st[i,1]-3),max(0,st[i,0]-3);q=cv2.dilate((lab[ya:st[i,1]+st[i,3]+3,xa:st[i,0]+st[i,2]+3]==i).astype(np.uint8),k);cs,_=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);C=max(cs,key=cv2.contourArea);a=cv2.contourArea(C)/4
            if a<5:continue
            P=[en(*p) for p in cv2.approxPolyDP(C,1.6,True)[:,0]+[xa+x0,ya+y0]];q=np.mean(P,0);d,j=TR.query(q);d2,j2=TS.query(q)
            if d<1500:B.append(dict(area=a,d=float(d),s=int(j)+FORK+1,dk=float(d2),sk=int(j2),poly=P))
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
O=[];cover=[];used=set()
for b in B:
    P=np.array(b['poly']);mp=MP(P);q=[i for i in GT.query_ball_point(P.mean(0),60) if mp.contains_point(GA[i],radius=1.5) or mp.contains_point(GA[i],radius=-1.5)];used|=set(q);q=[RAW[i] for i in q]
    g=sorted(([kind(r[2],r[3],b['area']),r[6]or 0,r[4]or SINCE.get(r[5],0)] for r in q),key=lambda g:"GWBSTHXC".index(g[0]),reverse=True);g=g[0] if g else None
    x0=int(P[:,0].min()-E0);x1=int(P[:,0].max()-E0)+1;y0=int(TOP-P[:,1].max());y1=int(TOP-P[:,1].min())+1;yy,xx=np.mgrid[y0:y1,x0:x1];ins=mp.contains_points(np.c_[xx.ravel()+E0+.5,TOP-yy.ravel()-.5]).reshape(xx.shape);s=A[max(0,y0):y1,x0:x1];roof=None
    if s.shape[:2]==ins.shape:v=s[ins].astype(int);v=v[v.sum(1)>120];roof=[int(t) for t in np.median(v,axis=0)] if len(v)>3 else None
    C=np.float32(P-P[0]);(cx,cy),(w,h),an=cv2.minAreaRect(C);t=math.radians(an);ux=np.array([math.cos(t),math.sin(t)]);uy=np.array([-ux[1],ux[0]]);S_=.25;nx,ny=int(w/S_)+1,int(h/S_)+1
    xx,yy=np.meshgrid((np.arange(nx)+.5)*S_-w/2,(np.arange(ny)+.5)*S_-h/2);pts=np.array([cx,cy])+xx.ravel()[:,None]*ux+yy.ravel()[:,None]*uy;K=MP(C).contains_points(pts).reshape(xx.shape);tot=K.sum();parts=[]
    for k in range(4):
        a,x0,y0,x1,y1=bar(K)
        if a*S_*S_<(8 if k else 3) or k and(min(x1-x0,y1-y0)*S_<2.2 or a<tot*.05):break
        m=[(x0+x1)*S_/2-w/2,(y0+y1)*S_/2-h/2];e=np.array([cx,cy])+m[0]*ux+m[1]*uy+P[0];parts.append([round(float(e[0]),2),round(float(e[1]),2),round((x1-x0)*S_,2),round((y1-y0)*S_,2)]);K[y0:y1,x0:x1]=False
    if parts:O.append(dict(p=parts,t=round(t,5),d=round(b['d'],1),s=b['s'],dk=round(b['dk'],1),g=g,roof=roof,area=b['area'],alm=0,poly=[[round(v,1) for v in p] for p in b['poly']],road='rueti'));cover.append(sum(p[2]*p[3] for p in parts)/b['area'])
O.sort(key=lambda o:(o['s'],o['d']));open(HERE+'own/houses.json','w').write('['+',\n'.join(json.dumps(o,separators=(',',':')) for o in O)+']\n')
print('houses',len(O),'in the register',sum(o['g'] is not None for o in O),'covered',np.percentile(cover,[5,50,95]).round(2))
left=[r for i,r in enumerate(RAW) if i not in used and TR.query(r[:2])[0]<150 and mine(*r[:2])];print('of the register within 150 m without an outline',[(round(r[0]-2770000,1),round(r[1]-1200000,1),r[2],r[3],r[7]) for r in left])
for o in O:
    if o['d']<45:p=np.array(o['p'][0][:2]);i=o['s'];v=WAY[min(i+1,len(WAY)-1)]-WAY[i-1];print(i,'%+.1f'%(((p-WAY[i])@[v[1],-v[0]])/np.hypot(*v)),o['g'],'%.0f m2'%o['area'],[q[2:] for q in o['p']],o['roof'])
