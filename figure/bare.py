# The skin that a piece may leave bare (rider/FORM.md): arms and neck as skin.py has them, with their places in body_c; and new: shoulders with chest and back, and both legs from the hip into the shoe, laid flat for a picture of their own, with the relief of the finest level of the sculpted body.
# blender ... -P bare.py      in the WORK of T-shirt and jeans: body_<build>, scan, skin -> WORK/bare.npz (T, uv, id: point of the body, part: 0 arms 1 neck 2 trunk 3 legs, W, P_<build>, relief 1024 x 1024 x 3)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,bpy,bmesh
S=1024;B={b:f.load('body_'+b) for b in('strong','slim','heavy')};P=B['strong']['P'];T=B['strong']['T'];W=B['strong']['Wg'];n=f.BONES;K=f.load('skin');su=lambda *q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1)
key=lambda t:np.sort(t,1)@np.array([1,1<<20,1<<40],dtype=np.int64);have=key(K['id'][K['T']].astype(np.int64));c=P[T].mean(1);free=~np.isin(key(T.astype(np.int64)),have)
hand=su('hand','index','middle','ring','pinky','thumb','lowerarm');trunk=free&(c[:,2]>1.09)&(hand[T].max(1)<.02)&(su('head')[T].max(1)<.5)&(c[:,2]<1.53);legs=free&(su('thigh','calf','foot')[T].min(1)>.35)&(c[:,2]<.80)&(c[:,2]>.045)&(np.abs(c[:,0])<.34)
def lump(sel):                                                      # what hangs together: the largest
    t=T[sel];g=np.arange(len(P))
    while True:
        m=g[t].min(1);h=g.copy()
        for k in range(3):np.minimum.at(h,t[:,k],m)
        if (h==g).all():break
        g=h
    l=g[t[:,0]];u,k=np.unique(l,return_counts=True);i=np.where(sel)[0];return [i[l==x] for x in u[np.argsort(-k)]]
tr=lump(trunk)[0];lg=[i for i in lump(legs) if len(i)>400];print('trunk',len(tr),'legs',[len(i) for i in lg])
def flat(tris,cutter):                                              # laid flat, cut where cutter says: a function of the two ends of an edge
    u,ix=np.unique(T[tris],return_inverse=True);t=ix.reshape(-1,3);bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');me.from_pydata(P[u].tolist(),[],t.tolist());o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);me.uv_layers.new()
    e=np.array([x.vertices[:] for x in me.edges]);s=cutter(P[u][e[:,0]],P[u][e[:,1]]);me.edges.foreach_set('use_seam',s);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=0.);bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);return u[L],uv.reshape(-1,2).astype(float)
def islands(v,uv):                                                  # corners -> points of the picture, and which of them hang together
    q,ix=np.unique(np.c_[v,uv.round(5)],axis=0,return_inverse=True);ix=ix.ravel();t=ix.reshape(-1,3);g=np.arange(len(q))
    while True:
        m=g[t].min(1);h=g.copy()
        for k in range(3):np.minimum.at(h,t[:,k],m)
        if (h==g).all():break
        g=h
    return q[:,0].astype(int),q[:,1:],t,g
sd=lambda q:P[q]
def turn(p,uv,t):                                                   # upright, and the right way round, one unit a metre
    A=np.stack([p[:,0]-p[:,0].mean(),uv[:,0]-uv[:,0].mean()]);a3=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1).sum();d=uv[t];a2=np.abs((d[:,1,0]-d[:,0,0])*(d[:,2,1]-d[:,0,1])-(d[:,1,1]-d[:,0,1])*(d[:,2,0]-d[:,0,0])).sum();uv=(uv-uv.mean(0))*np.sqrt(a3/a2)
    z=p[:,2]-p[:,2].mean();g=np.linalg.lstsq(uv,z,rcond=None)[0];g/=np.linalg.norm(g);R=np.array([[g[1],-g[0]],[g[0],g[1]]]);return uv@R.T      # v up
# the trunk: open along the shoulders and down from the armpits: a front and a back
P0=P;half=lambda a,b:(np.abs(a[:,1]-YS(a))<.012)&(np.abs(b[:,1]-YS(b))<.012)
def path(tris,want):                                                # the shortest way over the edges between two sets of points, keeping to where `want` is small
    import heapq
    t=T[tris];e=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);nb={}
    for i,j in e:nb.setdefault(int(i),[]).append(int(j));nb.setdefault(int(j),[]).append(int(i))
    ed,_,cn=f.edges(t);r=np.unique(ed[cn==1])
    def go(a,b,cost):
        D={int(i):0. for i in a};Q=[(0.,int(i)) for i in a];pr={};heapq.heapify(Q);b=set(int(i) for i in b)
        while Q:
            d,i=heapq.heappop(Q)
            if d>D.get(i,1e9):continue
            if i in b:
                o=[]
                while i in pr:o.append((min(i,pr[i]),max(i,pr[i])));i=pr[i]
                return o
            for j in nb[i]:
                q=d+np.linalg.norm(P[i]-P[j])*(1+cost(P[j]))
                if q<D.get(j,1e9):D[j]=q;pr[j]=i;heapq.heappush(Q,(q,j))
        raise SystemExit('no way')
    return go,r
go,r=path(tr,None);Pr=P[r];neck=r[(np.abs(Pr[:,0])<.14)&(Pr[:,2]>1.36)];low=r[Pr[:,2]<1.12];cuts=[]
for x in(1,-1):
    arm=r[(Pr[:,0]*x>.15)&(Pr[:,2]>1.14)];top=arm[P[arm][:,2]>np.percentile(P[arm][:,2],75)];bot=arm[P[arm][:,2]<np.percentile(P[arm][:,2],12)];cuts+=go(neck,top,lambda p:60*abs(p[1]-.012));cuts+=go(bot,low,lambda p:60*abs(p[1]-.010))
def by(cuts):
    s=set(cuts)
    def cutter_ids(u,e):return np.array([(min(u[i],u[j]),max(u[i],u[j])) in s for i,j in e])
    return cutter_ids
def flat2(tris,cuts):
    u=np.unique(T[tris]);s=set(cuts)
    at={tuple(P[i]):int(i) for i in u}
    return flat(tris,lambda a,b:np.array([(min(at[tuple(p)],at[tuple(q)]),max(at[tuple(p)],at[tuple(q)])) in s for p,q in zip(a,b)]))
pieces=[]
v,uv=flat2(tr,cuts);ids,q,t,g=islands(v,uv)
for x in np.unique(g):
    m=g==x;to=np.cumsum(m)-1;tt=to[t[m[t].all(1)]];pieces.append((2,ids[m],turn(P[ids[m]],q[m],tt),tt))
for l in lg:                                                        # a leg: open along the inside, a little behind
    go,r=path(l,None);x=np.sign(P[T[l]][:,:,0].mean());a=r[P[r][:,2]>.60];b=r[P[r][:,2]<.10];a=a[(P[a][:,0]*x<np.percentile(P[a][:,0]*x,25))];b=b[(P[b][:,0]*x<np.percentile(P[b][:,0]*x,40))];cx=lambda z:np.interp(z,[.07,.5,.9],[.198,.150,.109]);cu=go(a,b,lambda p:40*max(0,(p[0]*x-cx(p[2]))+.03)+25*abs(p[1]-.012));v,uv=flat2(l,cu);ids,q,t,g=islands(v,uv);print('leg in pieces',len(np.unique(g)));pieces.append((3,ids,turn(P[ids],q,t),t))
# which way round: the picture must not be laid on mirrored
def ordered(p,uv,t):
    d=uv[t];s=np.sign(np.median((d[:,1,0]-d[:,0,0])*(d[:,2,1]-d[:,0,1])-(d[:,1,1]-d[:,0,1])*(d[:,2,0]-d[:,0,0])));return uv*[s,1]
pieces=[(k,i,ordered(P[i],q,t),t) for k,i,q,t in pieces];box=[(k,np.ptp(q,axis=0).round(3).tolist()) for k,_,q,_ in pieces];print('pieces, metres',box)
# packed: the trunk's two on top, the legs below
M=9;tk=[x for x in pieces if x[0]==2];lk=[x for x in pieces if x[0]==3];tk.sort(key=lambda x:P[x[1]][:,1].mean());lk.sort(key=lambda x:P[x[1]][:,0].mean());wd=lambda L:sum(np.ptp(x[2][:,0]) for x in L);hi=lambda L:max(np.ptp(x[2][:,1]) for x in L)
st=(S-3*M)/wd(tk);sl=(S-3*M)/wd(lk);tot=hi(tk)*st+hi(lk)*sl+3*M;k=min(1,(S-3*M)/(hi(tk)*st+hi(lk)*sl));st*=k;sl*=k;print('mm a dot: trunk',round(1e3/st,2),'legs',round(1e3/sl,2));lay=[];y=M
for L,s in((tk,st),(lk,sl)):
    x=M
    for k_,i,q,t in L:lay.append((k_,i,np.stack([x+(q[:,0]-q[:,0].min())*s,y+(q[:,1].max()-q[:,1])*s],1)/S,t));x+=np.ptp(q[:,0])*s+M
    y+=hi(L)*s+M
ids=[K['id']];uvs=[K['uv']];tris=[K['T']];part=[np.where(K['part']==1,1,0)];o=len(K['id'])
for k_,i,q,t in lay:ids.append(i);uvs.append(q);tris.append(t+o);part.append(np.full(len(i),k_));o+=len(i)
ids=np.concatenate(ids);uv=np.concatenate(uvs);tt=np.concatenate(tris);part=np.concatenate(part);D=dict(T=tt,uv=uv,part=part,W=W[ids],id=ids,**{'P_'+b:B[b]['P'][ids] for b in B})
# ---------- the relief
Z=f.load('scan');bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context.scene
def ob(name,X,Fa,q=None):
    m=bpy.data.meshes.new(name);m.from_pydata(X.tolist(),[],Fa.tolist());m.shade_smooth();e=bpy.data.objects.new(name,m);C.collection.objects.link(e)
    if q is not None:m.uv_layers.new().data.foreach_set('uv',np.stack([q[Fa.ravel(),0],1-q[Fa.ravel(),1]],1).ravel())
    return e
new=part>1;to=np.cumsum(new)-1;t2=to[tt[new[tt].all(1)]];i2=ids[new];hi_=ob('hi',Z['P3'].astype(float),Z['L3'].reshape(-1,4));P1=Z['P1'].astype(float);lo=ob('lo',P1[i2],t2,uv[new]);lo.data.normals_split_custom_set_from_vertices(f.normals(P1,T)[i2].tolist())
im=bpy.data.images.new('n',S,S,float_buffer=True);im.colorspace_settings.name='Non-Color';m=bpy.data.materials.new('m');m.use_nodes=True;x=m.node_tree.nodes.new('ShaderNodeTexImage');x.image=im;m.node_tree.nodes.active=x;lo.data.materials.append(m)
C.render.engine='CYCLES';C.cycles.samples=8;C.cycles.device='CPU';bpy.context.view_layer.objects.active=lo;hi_.select_set(True);lo.select_set(True)
bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=.004,max_ray_distance=.012,margin=8,normal_space='TANGENT');A=np.empty(S*S*4,np.float32);im.pixels.foreach_get(A);D['relief']=(A.reshape(S,S,4)[::-1,:,:3]*65535).clip(0,65535).astype(np.uint16);f.save('bare',**D);print('all',len(ids),'points',np.bincount(part).tolist(),len(tt),'triangles')
