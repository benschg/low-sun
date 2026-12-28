# Pictures of the figure in Blender (Cycles), with its own pictures on it and the bones of the game: to judge by before the game shows him.
# blender ... -P look.py -- <out.jpg> <WORK/own folder with the pictures> "build:pose:view[:shirt colour hex[:trousers]]" ...   view: az_el_x_y_z_height. env: R, RX size of one picture
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,bpy,math,json
from mathutils import Vector
A=f.args();out,pics,jobs=A[0],A[1],A[2:]
if os.path.exists(pics+'/skin_at.npy'):                              # an outfit put together by outfit.py: everything out of its folder, only the postures from WORK
    H=json.load(open(pics+'/rider.json'));b_=open(pics+'/rider.bin','rb').read();ty=dict(f32=np.float32,u32=np.uint32,u16=np.uint16,u8=np.uint8);wd=dict(P=3,T=3,bi=4,bw=4,uv=2);D={k:np.frombuffer(b_,ty[v['type']],v['len']//np.dtype(ty[v['type']]).itemsize,v['off']).reshape(*((-1,wd[k]) if k in wd else (-1,))) for k,v in H.items() if k!='meta'};parts=H['meta']['parts'];D['ncl']=H['meta']['ncl'];D['P_strong']=D['P'];FO={}
    for b in('strong','slim','heavy'):
        if b!='strong':D['P_'+b]=D['P']+np.fromfile(f'{pics}/{b}.bin',np.int16).reshape(-1,3)*json.load(open(f'{pics}/{b}.json'))['step']
        x=np.fromfile(f'{pics}/{b}_folds.bin',np.int16,D['ncl']*20).reshape(-1,5,4)[...,:3]*5e-5;FO[b]=dict(zip(('tuck','stand','toe','heel','loose'),x.transpose(1,0,2)));FO[b]['ward']=FO[b]['stand']
else:D=f.load('figure');parts=json.load(open(f.WORK+'parts.json'));FO=None
pid=D['pid'];T=D['T'].astype(int);uv=D['uv']/65535.;NCL=int(D['ncl']);bi,bw=D['bi'].astype(int),D['bw'].astype(int);R=int(os.environ.get('R','900'));RX=int(os.environ.get('RX',R))
lin=lambda c:np.where(np.array(c)<.04045,np.array(c)/12.92,((np.array(c)+.055)/1.055)**2.4);hexc=lambda h:lin([int(h[i:i+2],16)/255 for i in(0,2,4)])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
P0=D['P_strong'].astype(float);same=D['same'].astype(int)
# colours of what has no picture, by place, near to what the game draws
def flat(P0,pid):
    c=np.zeros((len(P0),3));r=np.full(len(P0),.7);x,y,z=P0.T;ax=np.abs(x)
    c[pid==3]=(.028,.030,.034);m=pid==4;c[m]=(.56,.53,.46);r[m]=.3;u=np.arctan2(ax,-(y+.045))*.115;v=z-1.634+.18*np.sqrt(u*u+.0004);vis=np.hypot(np.maximum(u-.118,0),np.maximum(np.abs(v)-.030,0))-.018+np.where(y>.05,.1,0)
    def cap(p,a,b):a,b=np.array(a),np.array(b);e=b-a;q=p-a;k=np.clip(q@e/(e@e),0,1);return np.linalg.norm(q-k[:,None]*e,axis=1)
    p=np.stack([ax,y,z],1);sl=np.minimum(np.minimum(cap(p,(.030,-.198,1.560),(.060,-.182,1.563)),cap(P0,(-.013,-.203,1.560),(.013,-.203,1.560)))-.0068,np.minimum(cap(p,(.038,-.115,1.758),(.044,-.055,1.775)),cap(p,(.030,.118,1.70),(.034,.128,1.650)))-.0072)
    k=m&(z-1.576-.14*(y+.02)-.02*np.sin(y*17)<0);c[k]=(.026,.075,.082);k=m&(sl<0);c[k]=(.003,.003,.003);r[k]=.9;k=m&(np.abs(vis-.003)<.0034);c[k]=(.013,.013,.013);r[k]=.74;k=m&(z<1.5375+.10*np.maximum(y+.02,0));c[k]=(.013,.013,.013);r[k]=.74;k=m&(vis<-.0004);c[k]=(.02,.013,.008);r[k]=.08
    c[pid==11]=(.2,.2,.2);c[pid==10]=(.55,.45,.12);c[pid==6]=(.03,.03,.032);r[pid==6]=.9;c[pid==7]=(.35,.35,.36);r[pid==7]=.35;c[pid==8]=(.75,.35,.06);r[pid==8]=.4;return c,r
FC,FR=flat(P0,pid);SOCK=any(p['pid']==11 and p.get('pic') for p in parts)
def img(n,cs):i=bpy.data.images.load(f'{pics}/{n}.webp');i.colorspace_settings.name=cs;i.alpha_mode='CHANNEL_PACKED';return i
ic,il=img('body_c','sRGB'),img('body_n','Non-Color')
def material(kind,tint):
    m=bpy.data.materials.new(kind);m.use_nodes=True;N=m.node_tree;L=N.links;b=N.nodes['Principled BSDF'];new=N.nodes.new
    if kind=='flat':
        a=new('ShaderNodeVertexColor');a.layer_name='c';L.new(a.outputs[0],b.inputs[0]);q=new('ShaderNodeAttribute');q.attribute_name='r';L.new(q.outputs['Fac'],b.inputs['Roughness']);return m
    t=new('ShaderNodeTexImage');t.image=ic;n=new('ShaderNodeTexImage');n.image=il
    if tint is None:L.new(t.outputs[0],b.inputs[0])
    else:
        k=float(1/lin(128/255));mu=new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;mu.clamp_result=False;L.new(t.outputs[0],mu.inputs[6]);mu.inputs[7].default_value=(*(np.array(tint)*k),1);mx=new('ShaderNodeMix');mx.data_type='RGBA';L.new(t.outputs[1],mx.inputs[0]);L.new(t.outputs[0],mx.inputs[6]);L.new(mu.outputs[2],mx.inputs[7]);L.new(mx.outputs[2],b.inputs[0])
        if kind in('shirt','pants'):b.inputs['Sheen Weight'].default_value=.12;b.inputs['Specular IOR Level'].default_value=.25
    s=new('ShaderNodeSeparateColor');L.new(n.outputs[0],s.inputs[0]);co=new('ShaderNodeCombineColor');L.new(s.outputs[0],co.inputs[0]);L.new(s.outputs[1],co.inputs[1]);co.inputs[2].default_value=1.
    # z from x and y
    if kind!='shoes':
        z=new('ShaderNodeMath');z.operation='MULTIPLY_ADD';zs=[]
        for i in(0,1):q=new('ShaderNodeMath');q.operation='MULTIPLY_ADD';L.new(s.outputs[i],q.inputs[0]);q.inputs[1].default_value=2;q.inputs[2].default_value=-1;w=new('ShaderNodeMath');w.operation='MULTIPLY';L.new(q.outputs[0],w.inputs[0]);L.new(q.outputs[0],w.inputs[1]);zs.append(w)
        ad=new('ShaderNodeMath');L.new(zs[0].outputs[0],ad.inputs[0]);L.new(zs[1].outputs[0],ad.inputs[1]);su=new('ShaderNodeMath');su.operation='SUBTRACT';su.inputs[0].default_value=1;L.new(ad.outputs[0],su.inputs[1]);sq=new('ShaderNodeMath');sq.operation='SQRT';L.new(su.outputs[0],sq.inputs[0]);z.inputs[1].default_value=.5;z.inputs[2].default_value=.5;L.new(sq.outputs[0],z.inputs[0]);L.new(z.outputs[0],co.inputs[2]);nm=new('ShaderNodeNormalMap');L.new(co.outputs[0],nm.inputs[1]);L.new(nm.outputs[0],b.inputs['Normal'])
    L.new(s.outputs[2],b.inputs['Roughness'])
    if kind=='skin':b.inputs['Subsurface Weight'].default_value=.08;b.inputs['Subsurface Radius'].default_value=(.01,.004,.002)
    return m
def body(build,pose,shirtc,pantc,skinc):
    P=D['P_'+build].astype(float);p2=f'{f.WORK}/folds_{build}.npz'
    if pose!='rest':
        q=pose.split('+')[0];Q=json.load(open(f'{f.WORK}/pose_{q}_{build}.json'))
        if (FO or os.path.exists(p2)) and 'plain' not in pose:
            z=FO[build] if FO else np.load(p2);k=pose.split('+')[1] if '+' in pose else q
            if k in z:P=P.copy();P[:NCL]+=z[k]
        P=f.skin(P,bi,bw,Q)
    N=f.normals(P,T)                                                # one normal for points doubled along a seam
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);V=np.zeros_like(P)
    for k in range(3):np.add.at(V,same[T[:,k]],c)
    V=f.unit(V)[same];mats={'shirt':material('shirt',shirtc),'pants':material('pants',pantc),'skin':material('skin',skinc),'shoes':material('shoes',None),'socks':material('socks',None),'flat':material('flat',None)};obs=[]
    for kind,ids in(('shirt',(0,)),('pants',(1,)),('skin',(5,)),('shoes',(2,14)),('socks',(11,) if SOCK else ()),('flat',(3,4,10,6,7,8) if SOCK else (3,4,10,11,6,7,8))):
        t=T[np.isin(pid[T[:,0]],ids)]
        if not len(t):continue
        u,ix=np.unique(t,return_inverse=True);t=ix.reshape(-1,3);Pu=P[u];fc,fr=FC[u],FR[u]
        me=bpy.data.meshes.new(kind);me.from_pydata(Pu.tolist(),[],t.tolist());me.shade_smooth()
        if kind!='flat':me.uv_layers.new().data.foreach_set('uv',np.stack([uv[u][t.ravel(),0],1-uv[u][t.ravel(),1]],1).ravel())
        if kind!='flat' and kind!='shoes':me.normals_split_custom_set_from_vertices(V[u].tolist())
        else:
            if kind=='flat':
                fc,fr=fc[t.ravel()],fr[t.ravel()];h=pid[u][t[:,0]]==4;gc,gr=flat(P0[u][t[h]].mean(1),pid[u][t[h][:,0]]);h=np.repeat(h,3);fc[h]=np.repeat(gc,3,0);fr[h]=np.repeat(gr,3)
                a=me.color_attributes.new('c','FLOAT_COLOR','CORNER');a.data.foreach_set('color',np.c_[fc,np.ones(len(fc))].ravel());a=me.attributes.new('r','FLOAT','CORNER');a.data.foreach_set('value',fr)
        me.materials.append(mats[kind]);o=bpy.data.objects.new(kind,me);S.collection.objects.link(o);obs.append(o)
    go.location.z=.118+P[pid==8][:,2].min()
    return obs
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.52,.60,.78,1);W.node_tree.nodes['Background'].inputs[1].default_value=float(os.environ.get('SKY','.75'));l=bpy.data.lights.new('s','SUN');l.energy=float(os.environ.get('SUN','3.4'));l.color=(1,.88,.74);l.angle=.02;so=bpy.data.objects.new('s',l);S.collection.objects.link(so)
me=bpy.data.meshes.new('g');me.from_pydata([(-9,-9,-.118),(9,-9,-.118),(9,9,-.118),(-9,9,-.118)],[],[(0,1,2,3)]);g=bpy.data.materials.new('g');g.use_nodes=True;g.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.16,.165,.175,1);me.materials.append(g);go=bpy.data.objects.new('g',me);S.collection.objects.link(go)
S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('N','32'));S.cycles.use_denoising=True;S.cycles.device='GPU';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=True
S.view_settings.view_transform='Standard';cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.lens=85;cam.sensor_fit='VERTICAL';cam.sensor_height=24;S.render.resolution_x=RX;S.render.resolution_y=R;ims=[];last=None;obs=[]
for i,j in enumerate(jobs):
    q=j.split(':');key=(q[0],q[1],q[3] if len(q)>3 and q[3] else 'd9d2c3',q[4] if len(q)>4 and q[4] else '4a5240')
    if key!=last:
        for o in obs:bpy.data.objects.remove(o)
        obs=body(q[0],q[1],hexc(key[2]),hexc(key[3]),hexc('b98a6c'));last=key
    az,el,x,y,z,h=map(float,q[2].split('_'));a,E=math.radians(az),math.radians(el);c=Vector((x,y,z));di=h/2/math.tan(math.atan(12/85));co.location=c+Vector((math.sin(a)*math.cos(E),-math.cos(a)*math.cos(E),math.sin(E)))*di;co.rotation_euler=(c-co.location).to_track_quat('-Z','Y').to_euler();so.rotation_euler=(math.radians(52),0,a+math.radians(float(os.environ.get('SIDE','-42'))))
    p=f'{f.WORK}l_{os.getpid()}.png';S.render.filepath=p;bpy.ops.render.render(write_still=True);im=bpy.data.images.load(p);X=np.empty(len(im.pixels),np.float32);im.pixels.foreach_get(X);ims.append(X.reshape(R,RX,4));bpy.data.images.remove(im);os.remove(p)
co_=int(os.environ.get('COLS',len(ims)));rows=[np.concatenate(ims[i:i+co_],1) for i in range(0,len(ims),co_)];A=np.concatenate(rows[::-1],0);im=bpy.data.images.new('o',A.shape[1],A.shape[0]);im.pixels.foreach_set(A.ravel());im.filepath_raw=out;im.file_format='JPEG' if out.endswith('jpg') else 'PNG';S.render.image_settings.quality=92;im.save();print('written',out,A.shape)
