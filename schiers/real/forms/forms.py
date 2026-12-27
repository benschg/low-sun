# The true shapes of the houses along a road, for the builder of the worlds (k2/fronts.mjs): every building as swissBUILDINGS3D 2.0 has it (walls and roofs with their overhang), what the federal register of buildings says of it, and the colour of every slope of its roof from SWISSIMAGE. All three are open data of swisstopo and of the Federal Statistical Office ("Source: Federal Office of Topography swisstopo"; "Source: FSO, GWR")
#   python3 forms.py <houses.json of the survey> <forms.json> [within=700] [cache=folder]
# works for any road in Switzerland: the tiles it needs follow from the places in houses.json. what it fetches stays in the cache (raw-forms/ beside this file, not in git). needs numpy and Pillow
import json,sys,os,math,io,re,time,zipfile,glob,urllib.request,urllib.parse,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
HERE=os.path.dirname(os.path.abspath(__file__))+'/';POS=[a for a in sys.argv[1:] if '=' not in a];ARG=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);WITHIN=float(ARG.get('within',700));RAW=ARG.get('cache',HERE+'raw-forms').rstrip('/')+'/';os.makedirs(RAW,exist_ok=True)
HS=json.load(open(POS[0]));HS=[h for h in HS if h['d']<WITHIN];HC=np.array([np.mean(h['poly'],0) for h in HS]);lo=HC.min(0)-60;hi=HC.max(0)+60
def get(u,tries=4):
    for k in range(tries):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'survey-fetch/1.0'}),timeout=120).read()
        except Exception as e:
            if k==tries-1:raise
            time.sleep(3*(k+1))
def keep(name,f):
    p=RAW+name
    if not os.path.exists(p):
        b=f();open(p+'.part','wb').write(b);os.rename(p+'.part',p)
    return p
def wgs(e,n):                      # swisstopo's approximate formula, good to a metre
    y=(e-2600000)/1e6;x=(n-1200000)/1e6;return((2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3)*100/36,(16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3)*100/36)
# ---------- 1. the tiles of swissBUILDINGS3D 2.0, the newest of each, as DXF: polyface meshes in LV95 / LN02
a,b=wgs(*lo),wgs(*hi);T={}
for f in json.loads(get('https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissbuildings3d_2/items?bbox=%.5f,%.5f,%.5f,%.5f&limit=100'%(a+b)))['features']:
    m=re.match(r'swissbuildings3d_2_(\d+-\d+)_(\d+-\d+)$',f['id']);u=[v['href'] for k,v in f['assets'].items() if k.endswith('.dxf.zip')]
    if m and u and(m[2] not in T or m[1]>T[m[2]][0]):T[m[2]]=(m[1],u[0])
B=[]
for t,(when,u) in sorted(T.items()):
    z=zipfile.ZipFile(io.BytesIO(open(keep(f'b3d_{t}_{when}.zip',lambda:get(u)),'rb').read()));n=[q for q in z.namelist() if q.lower().endswith('.dxf')][0];L=z.read(n).decode('latin1').split('\n');poly=vx=None
    for k in range(0,len(L)-1,2):
        c=int(L[k]);v=L[k+1].strip()
        if c==0:
            if vx is not None and poly is not None:
                g=int(vx.get(70,0))
                if g&128 and not g&64:poly['f'].append([abs(int(vx[q]))-1 for q in(71,72,73,74) if int(vx.get(q,0))])
                else:poly['v'].append([float(vx.get(q,0)) for q in(10,20,30)])
            vx={} if v=='VERTEX' else None
            if v=='POLYLINE':poly=dict(v=[],f=[],l='')
            elif v=='SEQEND' and poly:B.append(poly);poly=None
            elif v not in('VERTEX','SEQEND'):poly=None
        elif vx is not None:vx[c]=v
        elif poly is not None and c==8:poly['l']=v
print('tiles',{t:w for t,(w,_) in T.items()},'bodies',len(B))
# ---------- 2. the register, a square of 400 m at a time
G={}
for e in range(int(lo[0]//400*400),int(hi[0])+1,400):
    for n in range(int(lo[1]//400*400),int(hi[1])+1,400):
        if not((abs(HC[:,0]-e-200)<260)&(abs(HC[:,1]-n-200)<260)).any():continue
        def ask(e=e,n=n):
            o=[]
            while True:
                r=json.loads(get(f'https://api3.geo.admin.ch/rest/services/ech/MapServer/identify?geometry={e},{n},{e+400},{n+400}&geometryType=esriGeometryEnvelope&layers=all:ch.bfs.gebaeude_wohnungs_register&mapExtent=0,0,1,1&imageDisplay=1,1,1&tolerance=0&sr=2056&returnGeometry=true&limit=200&offset={len(o)}'))['results'];o+=r
                if len(r)<200:break
            return json.dumps([[r['id'],r['geometry']['x'],r['geometry']['y'],*[r['attributes'].get(k) for k in('gstat','gkat','gklas','gbauj','gbaup','garea','gastw','ganzwhg','gbez')]] for r in o]).encode()
        for r in json.load(open(keep(f'gwr_{e}_{n}.json',ask))):
            if r[3]==1004:G[r[0]]=r[1:]
G=list(G.values());GX=np.array([g[:2] for g in G]);print('register',len(G))
SINCE={8011:1900,8012:1932,8013:1953,8014:1965,8015:1975,8016:1983,8017:1988,8018:1993,8019:1998,8020:2003,8021:2008,8022:2013,8023:2019}   # only the period is known: its middle. 8011 is everything before 1919
# H lived in, X lived in and something else, T partly lived in, S school or hall, C church, B barn or stable, W works or office, G garage or shed, U under the ground, P a transformer or a tank
def kind(g):
    _,_,_,cat,cl,yr,per,area,st,fl,name=g;name=name or'';a=area or 0
    if'unterird' in name:return'U'
    if'Trafo' in name or'Transform' in name or'Pumpen' in name:return'P'
    if re.search(r'[Ss]chulhaus|Mehrzweckhalle',name) or cl==1263:return'S'
    if cat==1020:return'H'
    if cat==1030:return'X'
    if cat==1040:return'T'
    if cl==1272:return'C'
    if cl in(1271,1276,1278) or re.search(r'[Ss]tall|[Ss]cheune|[ÖO]konomie',name):return'B'
    if cl==1242 or'arage' in name:return'G'
    if cl==1274:return'G' if a<70 else'B'
    if cl==1252:return'G' if a<45 else'B'
    if cl==1251:return'W'
    return'G' if a<60 else'W'
# ---------- 3. the aerial picture, a fifth of a metre a point, in squares of 400 m, only where houses are looked for
AIR={}
def air(e,n,near):
    k=(int(e//400*400),int(n//400*400))
    if k not in AIR:
        r=.2 if near else .5;AIR[k]=None
        w=int(400/r);f=lambda:get('https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ch.swisstopo.swissimage&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=%d&HEIGHT=%d&FORMAT=image/jpeg'%(k[0],k[1],k[0]+400,k[1]+400,w,w))
        AIR[k]=np.array(Image.open(keep(f'air_{k[0]}_{k[1]}_{w}.jpg',f)).convert('RGB'))
    return k,AIR[k]
nearkey=set((int(x//400*400),int(y//400*400)) for (x,y),h in zip(HC,HS) if h['d']<260)
def colour(P,near):                # the middle colour of a slope: P its triangles seen from above, drawn in by 60 cm since the picture leans a little
    Q=[];c=P.reshape(-1,3)[:,:2].mean(0);near=(int(c[0]//400*400),int(c[1]//400*400)) in nearkey
    for t in P:
        t=t[:,:2];a,b=t[1]-t[0],t[2]-t[0];ar=abs(a[0]*b[1]-a[1]*b[0])/2;n=max(3,min(400,int(ar*8)));r=np.random.default_rng(1).random((n,2));k=r.sum(1)>1;r[k]=1-r[k];Q.append(t[0]+r[:,:1]*a+r[:,1:]*b)
    Q=np.concatenate(Q);Q=c+(Q-c)*max(.4,1-1.2/max(1.3,np.sqrt(((Q-c)**2).sum(1).mean())*2));o=[]
    for e,n in Q:
        k,A=air(e,n,near);r=400/A.shape[0];o.append(A[min(A.shape[0]-1,int((k[1]+400-n)/r)),min(A.shape[1]-1,int((e-k[0])/r))])
    o=np.array(o,float);l=o.sum(1);dark=float(((l<l.max()*.34)|(l<170)).mean());return[int(v) for v in np.median(o,0)],round(dark,2)
# ---------- 4. every body: its floor, walls and roof
def tris(b):
    v=np.array(b['v'])
    for f in b['f']:
        for k in range(1,len(f)-1):yield v[[f[0],f[k],f[k+1]]]
K=[]
for b in B:
    if len(b['v'])<4:continue
    v=np.array(b['v']);c=v[:,:2].mean(0)
    if(c<lo).any()or(c>hi).any():continue
    d=np.hypot(*(HC-c).T);i=int(d.argmin())
    if d[i]>45:continue
    t=np.array(list(tris(b)));n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);a=np.linalg.norm(n,axis=1);k=a>1e-3;t,n=t[k],n[k]/a[k][:,None];z0=v[:,2].min();low=t[...,2].max(1)<z0+.05
    K.append(dict(l=b['l'],c=c,z0=z0,t=t,n=n,top=t[(n[:,2]>.05)&~low],und=t[(n[:,2]<-.05)&~low],side=t[abs(n[:,2])<=.05],sn=n[abs(n[:,2])<=.05],floor=t[low],h=i,box=(v[:,:2].min(0),v[:,:2].max(0))))
KC=np.array([k['c'] for k in K]);print('bodies near the road',len(K))
def inside(T,p,m=0):               # whether p lies in one of the triangles seen from above. answers its height there
    best=None
    for t in T:
        a,b,c=t[:,:2];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-6:continue
        u=((p[0]-a[0])*(c[1]-a[1])-(p[1]-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/d
        if u>=-m and v>=-m and u+v<=1+m:
            z=t[0,2]+u*(t[1,2]-t[0,2])+v*(t[2,2]-t[0,2]);best=z if best is None else max(best,z)
    return best
used=set()
for k in K:
    o=[]
    for i in np.nonzero(np.hypot(*(GX-k['c']).T)<45)[0]:
        p=GX[i]
        if(p<k['box'][0]-.8).any()or(p>k['box'][1]+.8).any():continue
        if inside(k['floor'] if len(k['floor']) else k['top'],p,.03) is not None:o.append(i);used.add(i)
    o.sort(key=lambda i:('UPGWBSTHXC'.index(kind(G[i])),G[i][7] or 0),reverse=True);k['g']=G[o[0]] if o else None;k['area']=float(sum(abs((t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[1,1]-t[0,1])*(t[2,0]-t[0,0]))/2 for t in k['floor']))
print('with an entry in the register',sum(k['g'] is not None for k in K),'of',len(K))
q=lambda v:round(float(v)*100)
O=[]
for k in K:
    if k['l'].startswith('Gebaeude unsichtbar')or k['l'] in('NULL',):continue
    c=k['c'];near=HS[k['h']]['d']<260;others=[o for o in K if o is not k and(o['box'][0]<k['box'][1]+1).all()and(o['box'][1]>k['box'][0]-1).all()and len(o['floor'])]
    # the walls: triangles of one upright plane together, cut into pieces between the places where something changes, each with its lower and upper edge at both ends
    W=[];P=[]
    for t,n in zip(k['side'],k['sn']):
        n=n[:2]/np.hypot(*n[:2]);d=float(n@t[0,:2])
        for p in P:
            if p['n']@n>.9995 and abs(p['d']-d)<.06:p['t'].append(t);break
        else:P.append(dict(n=n,d=d,t=[t]))
    for p in P:
        n=p['n'];r=np.array([-n[1],n[0]]);S=[np.c_[t[:,:2]@r,t[:,2]] for t in p['t']];cut=sorted(set(round(float(s[i,0]),2) for s in S for i in range(3)));cut=[v for i,v in enumerate(cut) if i==0 or v-cut[i-1]>.04]
        def span(x):              # what the triangles leave upright at x
            o=[]
            for s in S:
                h=[]
                for i in range(3):
                    (x0,y0),(x1,y1)=s[i],s[(i+1)%3]
                    if(x0-x)*(x1-x)<=0 and abs(x1-x0)>1e-6:h.append(y0+(y1-y0)*(x-x0)/(x1-x0))
                if len(h)>1:o.append((min(h),max(h)))
            if not o:return None
            o.sort();m=[list(o[0])]
            for a,b in o[1:]:
                if a<=m[-1][1]+.06:m[-1][1]=max(m[-1][1],b)
                else:m.append([a,b])
            return m
        strips=[]
        for x0,x1 in zip(cut,cut[1:]):
            A,Bm=span(x0+(x1-x0)*.02),span(x1-(x1-x0)*.02)
            if not A or not Bm:continue
            for a,b in zip(A,Bm):
                # against another building: only what stands above it is seen
                m=(x0+x1)/2;out=[]
                for f in(.12,.5,.88):
                    x=x0+(x1-x0)*f;q_=n*(p['d']+.4)+r*x;hs=[inside(o['top'],q_,.01) for o in others];hs=[h for h in hs if h is not None];out.append(max(hs) if hs else -1e9)
                w=min(out)
                if w>max(a[1],b[1])-.25:continue
                l0,l1=(max(a[0],w),max(b[0],w));strips.append([x0,x1,l0,l1,a[1],b[1]])
        # pieces that go on straight are one
        J=[]
        for s in strips:
            if J:
                a=J[-1];g=(a[5]-a[4])/(a[1]-a[0]);h=(s[5]-s[4])/(s[1]-s[0])
                if abs(a[1]-s[0])<.02 and abs(a[5]-s[4])<.05 and abs(g-h)<.02 and abs(a[3]-s[2])<.05 and abs(a[2]-a[3])<.05 and abs(s[2]-s[3])<.05:a[1],a[3],a[5]=s[1],s[3],s[5];continue
            J.append(s)
        if not J:continue
        L=J[-1][1]-J[0][0]
        if L<.3:continue
        W.append([q(n[0]*p['d']-c[0] if 0 else (n*p['d']+r*J[0][0])[0]-c[0]),q((n*p['d']+r*J[0][0])[1]-c[1]),round(float(math.atan2(n[0],n[1])),4),[[q(s[0]-J[0][0]),q(s[1]-J[0][0]),*[q(v-k['z0']) for v in s[2:]]] for s in J]])
    # the roof: slopes with their colour, what one sees of it from below, and its rim. triangles that look the same way and meet are one slope
    R=[];P=[];pts=[];at=lambda v:(lambda k:pts.index(k) if k in pts else pts.append(k) or len(pts)-1)((q(v[0]-c[0]),q(v[1]-c[1]),q(v[2]-k['z0'])))
    for t in k['top']:
        n=np.cross(t[1]-t[0],t[2]-t[0]);l=np.linalg.norm(n);n/=l;m=t.mean(0)
        for p in P:
            if p['n']@n>.985 and abs(p['n']@m-p['d'])<.45:
                p['t'].append(t);p['n']=p['n']*p['a']+n*l;p['n']/=np.linalg.norm(p['n']);p['a']+=l;p['d']=float(np.mean([p['n']@u.mean(0) for u in p['t']]));break
        else:P.append(dict(n=n,d=float(n@m),t=[t],a=l))
    for p in P:
        T_=np.array(p['t']);cl,dark=colour(T_,near);R.append([cl,dark,[at(v) for t in T_ for v in t]])
    E={};key=lambda v:(round(v[0]*20),round(v[1]*20),round(v[2]*10))
    for t in k['top']:
        for i in range(3):a,b=t[i],t[(i+1)%3];e=(key(a),key(b));E[e]=(a,b)
    free=[(a,b) for (x,y),(a,b) in E.items() if (y,x) not in E and x!=y];rim=[]
    for a,b in free:                # an edge whose middle lies on another one that runs the other way is no end of the roof
        m=(a+b)/2;L=np.linalg.norm(b-a);ok=L>.12
        for u,v in free:
            if u is a:continue
            w=v-u;l=w@w
            if l<1e-6:continue
            f=(m-u)@w/l
            if 0<f<1 and np.linalg.norm(u+f*w-m)<.12 and w@(b-a)<0:ok=False;break
        if ok:rim.append([q(x) for v in(a,b) for x in(v[0]-c[0],v[1]-c[1],v[2]-k['z0'])])
    U=[at(v) for t in k['und'] for v in t]
    # its ground plan as upright boxes: cut across its longest wall wherever a corner is. middle, half the length along that wall and across it, and which way the wall looks
    F=[];w=max(zip(k['side'],k['sn']),key=lambda s:np.hypot(*(s[0][:,:2].max(0)-s[0][:,:2].min(0))),default=None)
    if w is not None and len(k['floor']):
        n=w[1][:2]/np.hypot(*w[1][:2]);r=np.array([-n[1],n[0]]);S=[np.c_[t[:,:2]@r,t[:,:2]@n] for t in k['floor']];cut=[]
        for x in sorted(float(v) for s in S for v in s[:,0]):
            if not cut or x-cut[-1]>.35:cut.append(x)
        for x0,x1 in zip(cut,cut[1:]):
            y=[]
            for s in S:
                for i in range(3):
                    (a,b),(e,f)=s[i],s[(i+1)%3];x=(x0+x1)/2
                    if(a-x)*(e-x)<=0 and abs(e-a)>1e-6:y.append(b+(f-b)*(x-a)/(e-a))
            if not y:continue
            y=[min(y),max(y)]
            if F and abs(F[-1][1]-x0)<.01 and abs(F[-1][2]-y[0])<.4 and abs(F[-1][3]-y[1])<.4:F[-1][1]=x1
            else:F.append([x0,x1,*y])
        F=[[*(q(v) for v in r*(a+b)/2+n*(d+e)/2-c),q((b-a)/2),q((e-d)/2)] for a,b,d,e in F];turn=round(float(math.atan2(n[0],n[1])),4)
    g=k['g'];h=HS[k['h']];poly=np.array(h['poly'])
    O.append(dict(c=[round(float(v),2) for v in c],z=round(float(k['z0']),2),l={'Offenes Gebaeude':'open','Flugdach':'open','Sakrales Gebaeude':'church','Sakraler Turm':'tower','Lagertank':'tank','Treibhaus':'glass','Im Bau':'new'}.get(k['l'],''),d=round(float(h['d']),1),s=int(h['s']),area=round(k['area'],1),g=[kind(g),g[8] or 0,g[5] or SINCE.get(g[6],0),g[9] or 0,g[3],g[4] or 0] if g else None,**(dict(name=g[10]) if g and g[10] else {}),P=[v for p in pts for v in p],W=W,R=R,U=U,E=rim,F=F,a=turn if F else 0))
O.sort(key=lambda o:(o['s'],o['d'],o['c']));open(POS[1],'w').write('['+',\n'.join(json.dumps(o,separators=(',',':'),ensure_ascii=False) for o in O)+']\n')
print('written',len(O),'%.0f kB'%(os.path.getsize(POS[1])/1e3),'walls',sum(len(o['W']) for o in O),'slopes',sum(len(o['R']) for o in O),'within 150 m',sum(o['d']<150 for o in O))
left=[(round(float(c[0])),round(float(c[1])),h['s'],round(h['d']),h['g'],round(h['area'])) for c,h in zip(HC,HS) if h['d']<120 and not any(abs(k['c'][0]-c[0])<30 and abs(k['c'][1]-c[1])<30 and inside(k['floor'],c,.05) is not None for k in K)];print('houses of the survey within 120 m whose middle no body covers',len(left),left[:60])
