# What is seen of the body: both arms from inside the sleeve to inside the glove, and the neck. Unrolled into the atlas (atlas.py leaves room for them), the finest level of the sculpted body baked into a relief.
# blender ... -P skin.py    WORK/body_<build>.npz, scan.npz -> WORK/skin.npz (part arm/neck: T, uv, W, P_<build>), WORK/skin_n.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,bpy
sst=f.sst;B={b:f.load('body_'+b) for b in('strong','slim','heavy')};P=B['strong']['P'];T=B['strong']['T'];W=B['strong']['Wg'];J=f.JOINT;n=f.BONES
# places in the picture, in dots of 2048: x0 y0 x1 y1, y from above
BOX={'l':(1490,1186,2030,2030),'r':(18,1186,558,2030),'neck':(742,1738,1306,2030)}
out=dict(P=[],Pn=[],T=[],uv=[],W=[],id=[],part=[]);cnt=0
def add(ids,uvs,tris,part):
    global cnt
    out['id'].append(ids);out['uv'].append(uvs);out['T'].append(tris+cnt);out['part'].append(np.full(len(ids),part));cnt+=len(ids)
for s,x in(('l',1),('r',-1)):
    S_,E_,H_=(J[k+'_'+s] for k in('upperarm','lowerarm','hand'));ua=f.unit(E_-S_);fa=f.unit(H_-E_);la=np.linalg.norm(E_-S_);lf=np.linalg.norm(H_-E_)
    a=((P-S_)@ua)/la;c=((P-E_)@fa)/lf;own=W[:,[i for i,q in enumerate(n) if('arm' in q)and q.endswith('_'+s)]].sum(1)
    # how far down the arm: 0 shoulder, 1 elbow, 2 wrist, without a jump at the elbow
    k=sst(-.35,.35,np.where(own>.3,(a-1)*la/.12*.5+c*lf/.12*.5,-1));t=np.where(own>0,(1-k)*np.minimum(a,1.3)+k*(1+np.maximum(c,-.3)),-1)
    ok=(own>.45)&(t>.16)&(c<.93)&(P[:,0]*x>.15);t3=T[ok[T].all(1)]
    # only what hangs together
    # around: angle about the middle of the arm, cut open on the side that faces the trunk
    mid=np.zeros((60,3));tt=np.linspace(.12,1.98,60)
    for i,v in enumerate(tt):
        w=np.exp(-((t-v)/.035)**2)*(own>.45);mid[i]=(P*w[:,None]).sum(0)/max(w.sum(),1e-9)
    for _ in range(6):mid[1:-1]=(mid[:-2]+2*mid[1:-1]+mid[2:])/4
    C=np.stack([np.interp(t,tt,mid[:,q]) for q in range(3)],1);ax=f.unit(np.stack([np.interp(t,tt,np.gradient(mid[:,q],tt)) for q in range(3)],1));ref=np.array([0,-1.,0]);e1=f.unit(ref-ax*(ax@ref)[:,None]);e2=np.cross(ax,e1)*x;r=P-C;ang=np.arctan2((r*e2).sum(1),(r*e1).sum(1))   # 0: in front
    shift=np.pi*.62;an=(ang+shift)%(2*np.pi)                         # the cut lies inside and behind, towards the ribs
    u=an/(2*np.pi);U=np.stack([u,(t-.16)/(1.95-.16)],1);tu=U[t3];wide=np.ptp(tu[:,:,0],1)>.5;tu[wide,:,0]=np.where(tu[wide,:,0]<.5,tu[wide,:,0]+1,tu[wide,:,0])
    key={};ids=[];uv=[];F=np.zeros_like(t3)
    for i,(q,w) in enumerate(zip(t3,tu)):
        for j in range(3):
            o=(int(q[j]),bool(w[j,0]>=1));z=key.get(o)
            if z is None:z=key[o]=len(ids);ids.append(q[j]);uv.append(w[j])
            F[i,j]=z
    uv=np.array(uv);x0,y0,x1,y1=BOX[s];uv[:,0]=(uv[:,0]-uv[:,0].min())/np.ptp(uv[:,0]);uv=np.stack([x0+(uv[:,0] if x>0 else 1-uv[:,0])*(x1-x0),y0+np.clip(uv[:,1],0,1)*(y1-y0)],1);add(np.array(ids),uv,F,0);print('arm',s,len(ids),'points',len(F),'triangles')
z=P[:,2];own=W[:,[f.bone('spine_03'),f.bone('neck_01'),f.bone('head'),f.bone('clavicle_l'),f.bone('clavicle_r')]].sum(1);y=P[:,1]+.02;ok=(own>.8)&(z>1.415)&(z<1.60)&(np.hypot(P[:,0],P[:,1]+.02)<.118);
# the face stays out: in front only what lies below the edge of the jaw, behind and beside as far as the helmet hides it
ok=(own>.8)&(z>1.415)&(z<1.60)&(np.hypot(P[:,0],P[:,1]+.02)<.125);ok&=z<1.575+.30*np.clip(P[:,1]+.06,-.12,.1);t3=T[ok[T].all(1)];ang=(np.arctan2(P[:,0],-(P[:,1]+.02))+np.pi)/(2*np.pi);U=np.stack([ang,(1.60-z)/(.19)],1);tu=U[t3];wide=np.ptp(tu[:,:,0],1)>.5;tu[wide,:,0]=np.where(tu[wide,:,0]<.5,tu[wide,:,0]+1,tu[wide,:,0]);key={};ids=[];uv=[];F=np.zeros_like(t3)
for i,(q,w) in enumerate(zip(t3,tu)):
    for j in range(3):
        o=(int(q[j]),bool(w[j,0]>=1));v=key.get(o)
        if v is None:v=key[o]=len(ids);ids.append(q[j]);uv.append(w[j])
        F[i,j]=v
uv=np.array(uv);uv[:,0]=(uv[:,0]-uv[:,0].min())/np.ptp(uv[:,0]);uv[:,1]=(uv[:,1]-uv[:,1].min())/np.ptp(uv[:,1]);x0,y0,x1,y1=BOX['neck'];uv=np.stack([x0+uv[:,0]*(x1-x0),y0+uv[:,1]*(y1-y0)],1);add(np.array(ids),uv,F,1);print('neck',len(ids),'points')
ids=np.concatenate(out['id']);T2=np.concatenate(out['T']);uv=np.concatenate(out['uv'])/2048;part=np.concatenate(out['part']);D=dict(T=T2,uv=uv,part=part,W=W[ids],id=ids)
for b in B:D['P_'+b]=B[b]['P'][ids]
# ---------- the relief: from the finest level (in the pose it was made in) on to these triangles
S=f.load('scan');bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context.scene
def ob(name,P,F,uv=None):
    m=bpy.data.meshes.new(name);m.from_pydata(P.tolist(),[],F.tolist());m.shade_smooth();o=bpy.data.objects.new(name,m);C.collection.objects.link(o)
    if uv is not None:m.uv_layers.new().data.foreach_set('uv',np.stack([uv[F.ravel(),0],1-uv[F.ravel(),1]],1).ravel())
    return o
hi=ob('hi',S['P3'].astype(float),S['L3'].reshape(-1,4));P1=S['P1'].astype(float);lo=ob('lo',P1[ids],T2,uv)
# the edge of the cut must be as smooth as the whole: its normals are those of the whole body
N1=f.normals(P1,T)[ids];lo.data.normals_split_custom_set_from_vertices(N1.tolist())
im=bpy.data.images.new('n',2048,2048,float_buffer=True);im.colorspace_settings.name='Non-Color';m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t;lo.data.materials.append(m)
C.render.engine='CYCLES';C.cycles.samples=4;C.cycles.device='CPU';bpy.context.view_layer.objects.active=lo;hi.select_set(True);lo.select_set(True);C.render.bake.margin=12
bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=.004,max_ray_distance=.012,margin=12,normal_space='TANGENT');A=np.empty(2048*2048*4,np.float32);im.pixels.foreach_get(A);D['relief']=(A.reshape(2048,2048,4)[::-1,:,:3]*65535).clip(0,65535).astype(np.uint16);f.save('skin',**D);print('all',len(ids),'points',len(T2),'triangles')
