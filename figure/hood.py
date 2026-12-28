# The hood of the hoodie, down. It is laid on the shirt as it is at rest: along the cloth from the seam at the neck outwards, round, and back towards the neck, where its edge lies. So it is deep behind and a low, soft roll beside and in front of the neck, under the helmet. Then it hangs for a second as cloth (Blender), for the folds.
# blender ... -P hood.py -- <build> cut          WORK/rest_shirt, fit_<build> -> WORK/hoodcut_<build>.npz: P T uv row ends se (where on the neck of the strong one each sewn point sits, metres)
# blender ... -P hood.py -- <build> hang [mass=.3 ...]      -> WORK/hoodhang_<build>.npz: P
# blender ... -P hood.py -- <build> press                   strong first. with folds_<build> (settle.py) and WORK/bones_<build>.npz (rides.py: what his bones do in whole rides) -> WORK/hood_<build>.npz: P W and for each shape the way of each point: lying flatter in the crouches, and wherever the helmet comes to in any of those pictures pressed down in front of it
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,bpy,time,json
A=f.args();b,what=A[:2];O=dict(h=.0100,mass=.30,tension=30,shear=10,bend=1.2,air=1.,quality=8,slack=.03,frames=70,seed=3);O.update({k:float(v) for k,v in(a.split('=') for a in A[2:])});STD=os.environ['STD']+'/';sst=f.sst
R=f.load('rest_shirt');S=f.load('fit_'+b)['shirt'];T=R['T'];rims=[str(x) for x in R['rims']];Sr=f.load('fit_strong')['shirt']
# ---------- the neck, from the middle in front over his left side to the back, and over his right
e,_,c=f.edges(T);nk=rims.index('neck_hood');e=e[(c==1)&(R['rim'][e]==nk).all(1)];nb={}
for i,j in e:nb.setdefault(int(i),[]).append(int(j));nb.setdefault(int(j),[]).append(int(i))
ring=[min(nb,key=lambda i:Sr[i,1]+3*abs(Sr[i,0]))];ring.append(max(nb[ring[0]],key=lambda i:Sr[i,0]))
while len(ring)<len(nb):ring.append(next(j for j in nb[ring[-1]] if j!=ring[-2]))
ring=np.array(ring);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Sr[np.r_[ring,ring[:1]]],axis=0),axis=1))];NL=l[-1];sb=l[int(np.argmax(Sr[ring][:,1]-3*np.abs(Sr[ring][:,0])))]
def on(P,s):                                                        # a place s metres along the neck of the strong one, on any shirt
    q=np.mod(np.asarray(s,float),NL);k=np.clip(np.searchsorted(l,q,side='right')-1,0,len(ring)-1);t=((q-l[k])/(l[k+1]-l[k]))[...,None];r=np.r_[ring,ring[:1]];return P[r[k]]*(1-t)+P[r[k+1]]*t
if what=='cut':
    h=O['h'];sf=f.Surface(S,T);NS=61;th=np.linspace(0,1,NS)          # th: 0 in front, 1 behind, the same on both sides
    # how long the cloth is from seam to edge, how far from the seam the edge lies, how thick the roll is, at its edge and in its middle. all along the neck from front to back
    L_=lambda x:np.interp(x,[0,.10,.25,.45,.60,.70,.80,.90,1],[.014,.040,.075,.105,.135,.200,.330,.432,.450]);Er=lambda x:np.interp(x,[0,.2,.45,.6,.8,1],[-.002,.002,.012,.022,.045,.058]);Hr=lambda x:np.interp(x,[0,.10,.25,.45,.6,.8,1],[.012,.033,.036,.028,.029,.034,.036]);Hm=lambda x:np.interp(x,[0,.2,.45,.6,.8,1],[.012,.020,.027,.034,.043,.046])
    def smooth1(g):x=np.linspace(0,1,401);y=g(np.abs(x));k=np.exp(-.5*(np.arange(-40,41)/16.)**2);k/=k.sum();y=np.convolve(np.pad(y,40,'reflect',reflect_type='odd'),k,'valid');return lambda q:np.interp(q,x,y)
    L_,Er,Hr,Hm=map(smooth1,(L_,Er,Hr,Hm));G={}
    for sd in(1,-1):                                                # the ways over the shirt, outwards from the seam
        s0=np.array([(.004+t*(sb-.006)) if sd>0 else -(.004+t*(NL-sb-.006)) for t in th]);p=on(S,s0);tan=on(S,s0+.012)-on(S,s0-.012);tan=f.unit(tan);tan=f.unit(np.stack([np.convolve(np.pad(tan[:,k],4,'edge'),np.ones(9)/9,'valid') for k in range(3)],1));_,_,_,N,_=sf.near(p)
        o=np.cross(tan,N);o*=np.sign((o*(p-[0,-.02,0])).sum(1))[:,None];dn=np.array([0,.6,-.8])-N*(N@np.array([0,.6,-.8]))[:,None];dn=f.unit(dn);la=np.cross(dn,N);la*=np.sign(la[:,:1]*sd);fan=np.radians(np.interp(th,[.45,.6,.7,.8,.9,1],[85,70,48,30,16,0]))[:,None];w=sst(.35,.6,th)[:,None];d=f.unit(o*(1-w)+(dn*np.cos(fan)+la*np.sin(fan))*w);q=p.copy();W=[p.copy()];Ns=[N.copy()]
        for _ in range(60):
            d=f.unit(d-N*(d*N).sum(1,keepdims=True));q,_,_,N,_=sf.near(q+d*.005);W.append(q.copy());Ns.append(N.copy())
        W=np.stack(W,1);Ns=np.stack(Ns,1)
        for _ in range(12):W[1:-1]=.5*W[1:-1]+.25*(W[:-2]+W[2:]);Ns[1:-1]=.5*Ns[1:-1]+.25*(Ns[:-2]+Ns[2:]);Ns[:,1:-1]=.5*Ns[:,1:-1]+.25*(Ns[:,:-2]+Ns[:,2:])
        G[sd]=(W,f.unit(Ns),s0)
    NT=121;X={}
    for sd in(1,-1):                                                # the cross-section at each place: from the edge (0) to the seam (1), at even steps of its own length
        W,Ns,s0=G[sd];o=np.zeros((NS,NT,3))
        for i,x in enumerate(th):
            L,er,hr,hm=L_(x),Er(x),Hr(x),Hm(x);lo,hi=0,.30
            for _ in range(22):                                     # how far out it goes, so that its length is L
                a=(lo+hi)/2;t=np.linspace(0,1,60);r=min(hm*.5,max(a,.006)*.55);k=np.array([(er,hr),(er+(a-er)*.30,hr*.35+hm*.75),(er+(a-er)*.62,hm*1.02),(a-r*.35,hm*.86),(a+.002,hm*.42),(a-r*.45,.0035),(a*.62,.0032),(a*.30,.0032),(a*.08,.0030),(0,.0022)])
                z=np.linspace(0,1,10);k2=np.stack([er*(1-z)+a*np.sin(np.pi*z**.8),hr*(1-z)+.0022*z],1);w=float(sst(.16,.46,x));k=k*w+k2*(1-w)   # in front it only stands up from the seam
                for _q in range(4):k=np.concatenate([k[:1],np.stack([.75*k[:-1]+.25*k[1:],.25*k[:-1]+.75*k[1:]],1).reshape(-1,2),k[-1:]])
                s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(k,axis=0),axis=1))]
                if s[-1]<L:lo=a
                else:hi=a
            q=np.stack([np.interp(np.linspace(0,s[-1],NT),s,k[:,j]) for j in(0,1)],1);u=np.clip(q[:,0]/.005,-1.5,59.);j=np.clip(np.floor(u).astype(int),0,58);fr=(u-j)[:,None];o[i]=W[i][j]*(1-fr)+W[i][j+1]*fr+f.unit(Ns[i][j]*(1-np.clip(fr,0,1))+Ns[i][j+1]*np.clip(fr,0,1))*q[:,1:]
        for _ in range(6):o[1:-1]=.5*o[1:-1]+.25*(o[:-2]+o[2:])
        X[sd]=o
    back=(X[1][-1]+X[-1][-1])/2
    for sd in(1,-1):w=sst(.80,1.,th)[:,None,None];X[sd]=X[sd]*(1-w*.5)+.5*w*(X[-sd]*[-1,1,1]);X[sd][-1]=back   # both halves meet behind
    Lx=L_(th);NR=int(round(L_(1.)/h));sc=np.linspace(0,1,NR+1)*L_(1.);ths=np.interp(sc,Lx,th);rows=[];U=[]
    def at(sd,x,d):                                                 # the place at x along the neck, d from the edge
        t=np.clip(d/np.interp(x,th,Lx),0,1)*(NT-1);i=np.clip(np.floor(x*(NS-1)).astype(int),0,NS-2);u=(x*(NS-1)-i)[:,None];j=np.clip(np.floor(t).astype(int),0,NT-2);v=(t-j)[:,None];g=X[sd];return (g[i,j]*(1-v)+g[i,j+1]*v)*(1-u)+(g[i+1,j]*(1-v)+g[i+1,j+1]*v)*u
    for j in range(NR+1):
        x0=ths[j] if j else 0.;x=np.linspace(x0,1,200);d=np.full(200,sc[j]);P=np.concatenate([at(1,x,d),at(-1,x[::-1],d)[1:]]) if j<NR else np.stack([at(1,np.array([.985]),d*0+sc[j])[0],back[-1],at(-1,np.array([.985]),d*0+sc[j])[0]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n_=max(2,int(round(s[-1]/h)));n_+=n_%2
        if b!='strong':n_=int(f.load('hoodcut_strong')['count'][j])-1
        q=np.linspace(0,s[-1],n_+1);rows.append(np.stack([np.interp(q,s,P[:,i]) for i in range(3)],1));U.append(np.stack([q-s[-1]/2,np.full(n_+1,sc[j])],1))
    count=np.array([len(r) for r in rows]);off=np.r_[0,np.cumsum(count)];P=np.concatenate(rows);uv=np.concatenate(U);row=np.repeat(np.arange(NR+1),count);TH=[]
    for j in range(NR):                                             # from row to row, whichever step is the shorter
        a,c_=off[j],off[j+1];na,nc=count[j],count[j+1];x0,x1=uv[a:a+na,0],uv[c_:c_+nc,0];i=k=0
        while i<na-1 or k<nc-1:
            if k==nc-1 or(i<na-1 and abs(x0[i+1]-x1[k])<=abs(x0[i]-x1[k+1])):TH.append((a+i,a+i+1,c_+k));i+=1
            else:TH.append((a+i,c_+k+1,c_+k));k+=1
    TH=np.array(TH);ends=np.concatenate([off[:-1],off[1:]-1]);se=np.concatenate([.004+np.r_[0,ths[1:]]*(sb-.006),-(.004+np.r_[0,ths[1:]]*(NL-sb-.006))]);P[ends]=on(S,se)+(P[ends]-on(S,se))*.4
    N=f.normals(P,TH);m=(row>NR*.1)&(row<NR*.35)&(np.abs(uv[:,0])<.08);up=N[m][:,1].sum()
    if up<0:TH=TH[:,[0,2,1]]
    q=f.edges(TH)[0];l_=np.linalg.norm(P[q[:,0]]-P[q[:,1]],axis=1);print(b,'hood',len(P),'points',len(TH),'triangles, edge',round(float(uv[row==0][:,0].max()*2),3),'m, middle',round(float(L_(1.)),3),'m, lowest',P[:,2].min().round(3),'widest',np.abs(P[row>3][:,0]).max().round(3),'threads mm',(np.percentile(l_,[0,5,50,95,100])*1e3).round(1))
    f.save('hoodcut_'+b,P=P,T=TH,uv=uv,row=row,ends=ends,se=se,count=count);sys.exit()

if what=='press':
    from cloth import shirt
    D=f.load('hoodcut_'+b);TH=D['T'];ends=D['ends'];P=f.load('hoodhang_'+b)['P'];fo=f.load('folds_'+b);first=np.zeros(len(S),int);first[shirt.v[::-1]]=np.arange(len(shirt.v))[::-1];r=f.Around(len(P),TH,False);SH=('tuck','stand','toe','heel','loose');n=f.BONES
    k=(S[T][:,:,2]>1.05).all(1)&(np.abs(S[T][:,:,0])<.32).all(1);ST=T[k];sf=f.Surface(S,ST);Q0,Fa,Ba,N0,_=sf.near(P);hi=((P-Q0)*N0).sum(1);hi=np.maximum(hi,0);Ws=f.load('fit_strong')['Ws'];d=on(S,D['se'])
    def ring_(X):return on(X,D['se'])
    if b=='strong':
        W=r.smooth(sf.take(Ws,Fa,Ba),14);w1=ring_(Ws);e=np.sqrt(((P[:,None]-P[ends][None])**2).sum(2));j=e.argmin(1);w=sst(.030,.0,e.min(1))[:,None];W=W*(1-w)+w1[j]*w;W[ends]=w1;W/=W.sum(1,keepdims=True);f.save('hoodW',W=W)
    W=f.load('hoodW')['W'];wh=f.four(W);ws=f.four(Ws);room=.0036+.0080*sst(.005,.016,hi);room[ends]=.001
    J={k:json.load(open(f'{f.WORK}pose_{"ward" if k=="stand" else k}_{b}.json')) if k!='loose' else [[1,0,0,0,0,0,0]]*len(n) for k in SH};way={};Sk={}
    for k in SH:                                                    # it goes along with the cloth it lies on. bent forward it lies flat
        s=fo['ward' if k=='stand' else k][first];g=sf.take(s,Fa,Ba);g=r.smooth(g,30);e1=ring_(s);e=np.sqrt(((P[:,None]-P[ends][None])**2).sum(2));j=e.argmin(1);w=sst(.05,.0,e.min(1))[:,None];g=g*(1-w)+e1[j]*w;g=r.smooth(g,6);g[ends]=ring_(S+s)-P[ends]
        if k in('tuck','toe','heel'):g=g-r.smooth(N0*(np.maximum(hi-.010,0)*.32)[:,None],4)*(1-w)
        way[k]=g;Sk[k]=f.Surface(f.skin(S+s,*ws,J[k]),ST)
    def lift(k,it=5):                                               # clear of the shirt, the upper layer clear of the lower
        X=f.skin(P+way[k],*wh,J[k])
        for i in range(it):
            q,N,_=Sk[k].front(X);need=np.clip(room-q,0,.03);need[ends]=0;v=N*need[:,None];X=X+(r.smooth(v,3)*.7+v*.5 if i<it-1 else v)
        g=f.unskin(X,*wh,J[k])-P;g[ends]=way[k][ends];way[k]=g
    # the helmet as a body without a hole (helmet.mjs), from the places of his head at rest
    smin=lambda a,b_,k:(lambda h:b_*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b_-a)/k,0,1))
    def helm(p):
        x,y,z=p.T;q=np.sqrt((x/.121)**2+((y+.050)/.141)**2+((z-1.652)/.119)**2);d=(q-1)*.121;c=np.abs(np.stack([x/.097,(y+.092)/.112,(z-1.572)/.064]));d=smin(d,((c[0]**2.5+c[1]**2.3+c[2]**2.4)**(1/2.4)-1)*.066,.045);e=np.sqrt((x/.082)**2+((y-.022)/.092)**2+((z-1.662)/.074)**2);d=smin(d,(e-1)*.070,.05);return np.maximum(d,1.528+.10*np.maximum(y+.02,0)-z)
    def grad(p):g=np.stack([helm(p+np.eye(3)[i]*.002)-helm(p-np.eye(3)[i]*.002) for i in range(3)],1);return f.unit(g)
    K=json.load(open(f.ROOT+'site/assets/own/keys.json'))['keys'][b];BY=[('pelvis','thigh_l',1),('pelvis','thigh_r',1),('pelvis','spine_03',1),('spine_03','upperarm_l',.35),('spine_03','upperarm_r',.35)];hd=n.index('head')
    def share(Q):                                                   # wear.js
        o=[];p=[]
        for a,c,_ in BY:(w,x,y,z),(W_,X_,Y_,Z_)=Q[n.index(a)][:4],Q[n.index(c)][:4];p.append((w*W_+x*X_+y*Y_+z*Z_,w*X_-x*W_-y*Z_+z*Y_,w*Y_+x*Z_-y*W_-z*X_,w*Z_-x*Y_+y*X_-z*W_))
        for k in K:q=np.array(k).reshape(5,4);d=sum(BY[j][2]*max(0,1-float(np.dot(p[j],q[j]))**2) for j in range(5));o.append(1/(d*d+1e-5))
        return np.array(o)/sum(o)
    Z=np.load(f.WORK+f'bones_{b}.npz');fr=[(k_,q.astype(float)) for k_ in Z.files if not k_.endswith('fall') for q in Z[k_][::3]];g_=[share(q) for _,q in fr]
    def deep(fix=None):                                             # how far each point is inside the helmet, the worst of all pictures. fix: takes the ways out of it
        worst=np.zeros(len(P));by={}
        for (k_,Q),g in zip(fr,g_):
            X=f.skin(P+sum(g[i]*way[k] for i,k in enumerate(SH[:4])),*wh,Q);h=Q[hd:hd+1];one=(np.zeros((len(X),4),int),np.tile([255,0,0,0],(len(X),1)));p=f.unskin(X,*one,h);d=.0060-helm(p);m=d>0;k0=k_.split('|')[2];by[k0]=max(by.get(k0,0),float(d[free].max()) if len(free) else 0)
            worst=np.maximum(worst,d)
            if fix is not None and m.any():
                v=grad(p)*np.clip(d,0,.03)[:,None];A_,_=f.blend(np.zeros((1,4),int),np.array([[255,0,0,0]]),h);qh=A_[:,0];rot=lambda q,v:v+2*np.cross(q[...,1:],np.cross(q[...,1:],v)+q[...,:1]*v);v=rot(np.tile(qh,(len(v),1)),v);A_,_=f.blend(*wh,Q);qi=(A_*np.array([1,-1,-1,-1])[:,None]).T;v=rot(qi,v);s2=(g**2).sum()
                for i,k in enumerate(SH[:4]):
                    c=v*(g[i]/s2);big=np.linalg.norm(c,axis=1)>np.linalg.norm(fix[k],axis=1);fix[k][big&m]=c[big&m]
        return worst,by
    free=np.setdiff1d(np.arange(len(P)),ends)
    for k in SH:lift(k)
    w0,by=deep();print(b,'before: points in the helmet, or nearer than 4 mm to it',int((w0[free]>0).sum()),'deepest mm',round(float(w0[free].max()*1e3),1),{k:round(v*1e3) for k,v in by.items()})
    for it in range(12):
        fix={k:np.zeros_like(P) for k in SH[:4]};w0,by=deep(fix)
        for k in SH[:4]:
            v=fix[k];v[ends]=0;way[k]=way[k]+r.smooth(v,4)*.75+v*.45
            if it<9:g=way[k];gs=r.smooth(g,2);gs[ends]=g[ends];way[k]=g+(gs-g)*.5
            lift(k,3)
    w0,by=deep();print('   after:',int((w0[free]>0).sum()),'deepest mm',round(float(w0[free].max()*1e3),1),'of them in the helmet itself',int((w0[free]>.0040).sum()),{k:round(v*1e3) for k,v in by.items()})
    for k in SH:print('  ',k,'off the shirt, mm',(np.percentile(Sk[k].front(f.skin(P+way[k],*wh,J[k]))[0],[0,5,50,95,100])*1e3).round(1))
    f.save('hood_'+b,P=P,T=TH,uv=D['uv'],row=D['row'],ends=ends,se=D['se'],W=W,near=ring[np.abs(on(S,D['se'])[:,None]-S[ring][None]).sum(2).argmin(1)],**{'D_'+k:way[k].astype(np.float32) for k in SH},**{'X_'+k:f.skin(P+way[k],*wh,J[k]) for k in SH},**{'S_'+k:Sk[k].P for k in SH},ST=ST);sys.exit()
# ---------- cloth
D=f.load('hoodcut_'+b);P,TH=D['P'],D['T'];B=f.load('body_'+b);W=B['Wg'];n=f.BONES;su=lambda *q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1);H=[np.fromfile(STD+'helmet.'+x,y).reshape(-1,3) for x,y in(('f32',np.float32),('u32',np.uint32))]
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context.scene;C.render.fps=25;last=int(O['frames']);C.frame_start=1;C.frame_end=last
def ob(name,P,T):u,ix=np.unique(T,return_inverse=True);m=bpy.data.meshes.new(name);m.from_pydata(P[u].tolist(),[],ix.reshape(-1,3).tolist());o=bpy.data.objects.new(name,m);C.collection.objects.link(o);return o
ok=(B['P'][:,2]>1.25)&(B['P'][:,2]<1.56)&(su('arm','hand')<.2);k=(S[T][:,:,2]>1.15).all(1)&(np.abs(S[T][:,:,0])<.30).all(1)
for o,th,fr in((ob('body',B['P'],B['T'][ok[B['T']].all(1)]),.003,5),(ob('shirt',S,T[k]),.0026,14),(ob('helmet',H[0].astype(float),H[1].astype(int)),.010,2)):o.modifiers.new('c','COLLISION');c=o.collision;c.thickness_outer=th;c.thickness_inner=.02;c.cloth_friction=fr;c.damping=.4
hd=bpy.data.meshes.new('hood');hd.from_pydata(P.tolist(),[],TH.tolist());hd=bpy.data.objects.new('hood',hd);C.collection.objects.link(hd);vg=hd.vertex_groups.new(name='pin');[vg.add([int(i)],1.,'REPLACE') for i in D['ends']]
m=hd.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=int(O['quality']);s.mass=O['mass'];s.air_damping=O['air'];s.bending_model='ANGULAR';s.tension_stiffness=s.compression_stiffness=O['tension'];s.shear_stiffness=O['shear'];s.bending_stiffness=O['bend'];s.tension_damping=s.compression_damping=8;s.shear_damping=8;s.bending_damping=.6;s.vertex_group_mass='pin';s.pin_stiffness=1.;s.shrink_min=-O['slack']
c=m.collision_settings;c.distance_min=.002;c.collision_quality=4;c.friction=10;c.use_self_collision=True;c.self_distance_min=.003;c.self_friction=6;m.point_cache.frame_start=1;m.point_cache.frame_end=last;t0=time.time();acc=[]
for k,v in((last-22,O['air']),(last-10,14.)):s.air_damping=v;s.keyframe_insert('air_damping',frame=k)
for k in range(1,last+1):
    C.frame_set(k)
    if k>last-6:e_=hd.evaluated_get(bpy.context.evaluated_depsgraph_get());q=np.empty(len(P)*3,np.float32);e_.data.vertices.foreach_get('co',q);acc.append(q.reshape(-1,3).astype(float))
X=np.mean(acc,0);X=f.Around(len(X),TH).smooth(X,3,.5,hold=D['ends']);print(b,f'{time.time()-t0:.0f} s, still moving by mm',round(float(np.linalg.norm(acc[-1]-acc[0],axis=1).max()*1e3),1),'way, mm: mean',round(float(np.linalg.norm(X-P,axis=1).mean()*1e3),1),'most',round(float(np.linalg.norm(X-P,axis=1).max()*1e3),1),'lowest',X[:,2].min().round(3));f.save('hoodhang_'+b,P=X,T=TH)
