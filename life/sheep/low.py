# From the fine shapes to the mesh of the game: fewer triangles, one unwrapped picture for all, relief and what the painter needs baked from fine to coarse. Runs in Blender: -P low.py -- <work folder> [picture size]
import warnings;warnings.simplefilter('ignore')
import bpy,bmesh,sys,heapq,time,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);import shape as S,ears
from wool import smooth,unit
A=sys.argv[sys.argv.index('--')+1:];W=A[0];PX=int(A[1]) if len(A)>1 else 2048;t0=time.time();say=lambda *a:print('LOW',*a,'%.0f s'%(time.time()-t0))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;Z=np.load(W+'/shape.npz');Y=np.load(W+'/wool.npz')
def obj(n,p,f):
    m=bpy.data.meshes.new(n);p=np.asarray(p,float)
    if isinstance(f,np.ndarray):
        k=f.shape[1];m.vertices.add(len(p));m.vertices.foreach_set('co',p.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(len(f))*k);m.update(calc_edges=True)
    else:m.from_pydata(p.tolist(),[],f)
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));o=bpy.data.objects.new(n,m);sc.collection.objects.link(o);return o
def only(*o):
    for x in bpy.context.selected_objects:x.select_set(False)
    for x in o:x.select_set(True)
    bpy.context.view_layer.objects.active=o[-1]
def verts(m):p=np.zeros(len(m.vertices)*3);m.vertices.foreach_get('co',p);return p.reshape(-1,3)
def normals(m):p=np.zeros(len(m.vertices)*3);m.vertices.foreach_get('normal',p);return p.reshape(-1,3)
def reduce(o,want,keep=None,uv=False):
    """fewer triangles; keep: 0..1 for each point, where to hold on to detail"""
    m=o.modifiers.new('t','TRIANGULATE');only(o);bpy.ops.object.modifier_apply(modifier='t')
    if keep is not None:g=o.vertex_groups.new(name='k');[g.add([int(i)],float(1-keep[i]),'REPLACE') for i in range(len(keep))]
    for _ in range(3):
        n=len(o.data.polygons)
        if n<=want*1.01:break
        d=o.modifiers.new('d','DECIMATE');d.ratio=want/n;d.use_collapse_triangulate=True
        if keep is not None:d.vertex_group='k';d.vertex_group_factor=1.
        bpy.ops.object.modifier_apply(modifier='d')
    return o
def trim(p,q,ok):
    k=ok[q].all(1);q=q[k];u=np.unique(q);m=np.full(len(p),-1);m[u]=np.arange(len(u));return p[u],m[q]
def seam_classes(o,score,rounds=6):
    """score: faces x classes. neighbours vote, then every edge between two classes becomes a seam"""
    bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();E=np.array([[f.index for f in e.link_faces] for e in bm.edges if len(e.link_faces)==2])
    for _ in range(rounds):s=np.zeros_like(score);np.add.at(s,E[:,0],score[E[:,1]]);np.add.at(s,E[:,1],score[E[:,0]]);score=.4*score+.2*s
    c=score.argmax(1)
    for _ in range(4):
        n=np.zeros_like(score);np.add.at(n,(E[:,0],c[E[:,1]]),1);np.add.at(n,(E[:,1],c[E[:,0]]),1);b=n.argmax(1);c=np.where(n[np.arange(len(c)),b]>=2,b,c)
    for e in bm.edges:
        if len(e.link_faces)==2 and c[e.link_faces[0].index]!=c[e.link_faces[1].index]:e.seam=True
    bm.to_mesh(o.data);bm.free();return c
def seam_path(o,a,b,cost):
    """cheapest way over the edges from point a to point b becomes a seam"""
    m=o.data;p=verts(m);nb={}
    for e in m.edges:i,j=e.vertices;c=np.linalg.norm(p[i]-p[j])*cost((p[i]+p[j])/2);nb.setdefault(i,[]).append((j,c,e.index));nb.setdefault(j,[]).append((i,c,e.index))
    D={a:0};F={};h=[(0,a)]
    while h:
        d,i=heapq.heappop(h)
        if i==b:break
        if d>D[i]:continue
        for j,c,e in nb[i]:
            if d+c<D.get(j,1e9):D[j]=d+c;F[j]=(i,e);heapq.heappush(h,(d+c,j))
    while b!=a:b,e=F[b];m.edges[e].use_seam=True
def unwrap(o,density,method='MINIMUM_STRETCH',even=0):
    only(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.unwrap(method=method,margin=.001,**({'iterations':30} if method=='MINIMUM_STRETCH' else {}));bpy.ops.uv.select_all(action='SELECT');[bpy.ops.uv.minimize_stretch(fill_holes=False,blend=.0,iterations=400) for _ in range(even)];bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    m=o.data;p=verts(m);q=np.zeros(len(m.loops),int);m.loops.foreach_get('vertex_index',q);q=q.reshape(-1,3);uv=np.zeros(len(m.loops)*2);m.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2)
    a=np.linalg.norm(np.cross(p[q[:,1]]-p[q[:,0]],p[q[:,2]]-p[q[:,0]]),axis=1).sum();d1=uv[:,1]-uv[:,0];d2=uv[:,2]-uv[:,0];b=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum();uv*=np.sqrt(a/b)*density;m.uv_layers.active.data.foreach_set('uv',uv.ravel())
def fnorm(o):n=np.zeros(len(o.data.polygons)*3);o.data.polygons.foreach_get('normal',n);c=np.zeros(len(n));o.data.polygons.foreach_get('center',c);return n.reshape(-1,3),c.reshape(-1,3)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
LOW={};HI={};EXTRA={};NRM={}
def soften(n,o,own=0.):
    """light on the wool as on the soft body below it, the locks are in the relief; and the plainer steps are lit like the first"""
    q,k=NRM[n];p=verts(o.data);m=normals(o.data);b=np.array([k[np.argmin(((q-x)**2).sum(1))] for x in p]);b=np.where((b*m).sum(1)[:,None]<-.2,m,b);o.data.normals_split_custom_set_from_vertices(unit(own*m+b).tolist())
def hi(n,p,q,rest=None,a=None):
    """fine piece with what the painter wants: place at rest, and depth, tip, a number for each lock"""
    o=obj(n+'_hi',p,q);rest=p if rest is None else rest;c=o.data.color_attributes.new('rest','FLOAT_COLOR','POINT');c.data.foreach_set('color',np.concatenate([(rest+.6)/1.8,np.ones((len(p),1))],1).astype(np.float32).ravel())
    a=np.zeros((len(p),3)) if a is None else a;c=o.data.color_attributes.new('wool','FLOAT_COLOR','POINT');c.data.foreach_set('color',np.concatenate([a,np.ones((len(p),1))],1).astype(np.float32).ravel());HI[n]=o;return o
# wool of body and tail
rng=np.random.default_rng(3).random(9000)
for n,want,k in(('fleece',1230,55),('tail',84,30)):
    P=Y[n+'_p'].astype(float);Q=Y[n+'_q'];hi(n,P,Q,Y[n+'_rest'],np.stack([Y[n+'_depth'],Y[n+'_tip'],rng[Y[n+'_lock']%9000]],1));B=Z[n+'_q'];p=smooth(P,Q,k)[:len(Z[n+'_p'])];o=obj(n,p,B)
    NRM[n]=(p,normals(obj(n+'_soft',smooth(p,B,40),B).data));bpy.data.objects[n+'_soft'].hide_render=True;keep=None
    if n=='fleece':keep=np.clip(.30*ss(.42,.32,p[:,2])+.35*ss(-.03,.02,S.tohead(p)[:,1])*(p[:,2]>.7),0,.5)
    if n=='fleece':   # what is deep inside the head nobody sees
        l=S.tohead(p).astype(np.float32);p,B=trim(p,B,(p[:,2]<.70)|(l[:,1]<-.02)|(S.headform(l)>-.007));o=obj(n,p,B);keep=np.clip(.30*ss(.42,.32,p[:,2])+.60*ss(-.05,.0,S.tohead(p)[:,1])*(p[:,2]>.7),0,.65)
    reduce(o,want,keep);LOW[n]=o;f,c=fnorm(o)
    if n=='fleece':
        sx=np.sign(c[:,0]);under=ss(.12,.75,-f[:,2])*1.5*(c[:,2]<.50)+1.6*np.clip(-f[:,0]*sx,0,1)*(np.abs(c[:,0])>.02)*(c[:,2]<.45)+1.3*np.clip(-f[:,2]-.25,0,1)*(np.abs(c[:,0])<.05)*(c[:,2]<.75);seam_classes(o,np.stack([np.full(len(c),.62),under],1),4)   # back and sides in one piece, belly and the insides of the legs in another
        v=verts(o.data);near=lambda *a:int(np.argmin(np.linalg.norm(v-np.array(a),axis=1)));seam_path(o,near(0,-.47,.66),near(0,-.36,.38),lambda c:1+90*abs(c[0]));unwrap(o,1.)   # and a cut behind, under the tail
    else:seam_classes(o,np.stack([f[:,0]+10*c[:,0],-f[:,0]-10*c[:,0]],1));unwrap(o,1.)
    say(n,len(o.data.polygons))
# head
p=Z['head_p'];p,q=trim(p,Z['head_q'],(p[:,1]>-.030)&(np.linalg.norm(np.abs(p)*[1,0,0]+p*[0,1,1]-S.EYE,axis=1)>S.RE*.95));hp=S.head(p);hi('head',hp,q);o=obj('head',hp,q);ex=np.abs(p[:,0]);P2=np.stack([ex,p[:,1],p[:,2]],1);ed=np.linalg.norm(P2-S.EYE,axis=1);keep=np.clip(.45*ss(.030,.012,ed)+.35*ss(.045,.025,np.linalg.norm(P2-np.array([.014,.249,-.010]),axis=1))+.20*ss(.05,.02,np.linalg.norm(P2-np.array([.02,.225,-.034]),axis=1)),0,.95)
reduce(o,1500,keep);LOW['head']=o;l=S.tohead(verts(o.data));seam_path(o,int(np.argmin(l[:,1]*2+l[:,2]+3*np.abs(l[:,0]))),int(np.argmin(np.linalg.norm(l-np.array([0,.2525,-.0300]),axis=1))),lambda c:1+120*abs(c[0])+(20 if S.tohead(c)[2]>-.02 else 0));unwrap(o,2.0,'ANGLE_BASED',2)   # unfolded while it is fine, then made plainer
o.vertex_groups.clear();reduce(o,690);say('head',len(o.data.polygons))
# legs
for n,cut in(('front',.47),('hind',.47)):
    p,q=trim(Z[n+'_p'],Z[n+'_q'],Z[n+'_p'][:,2]<cut)
    for s,t in((1,'R'),(-1,'L')):
        pp=p*[s,1,1];qq=q if s>0 else q[:,::-1];hi(n+t,pp,qq);o=obj(n+t,pp,qq);reduce(o,150,np.clip(.45*ss(.060,.045,pp[:,2])+.25*ss(.33,.24,pp[:,2]),0,.8));LOW[n+t]=o;f,c=fnorm(o);x=(c[:,0]-s*S.J['ffet' if n=='front' else 'hfet'][0])*ss(.045,.075,c[:,2])
        seam_classes(o,np.stack([f[:,0]*s+12*x*s,-f[:,0]*s-12*x*s,np.where(c[:,2]<.006,2.5*(-f[:,2]-.5),-3),np.where(c[:,2]<.062,1.15*f[:,1]-.12*0,-3),np.where(c[:,2]<.062,-1.15*f[:,1],-3)],1),1);unwrap(o,1.12 if n=='front' else 1.05,'ANGLE_BASED')
say('legs',len(LOW['frontR'].data.polygons),len(LOW['hindR'].data.polygons))
# ears: the same leaf, fine and coarse
for s,t in((1,'R'),(-1,'L')):
    for a,b,c in((40,33,1),(5,4,0)):
        p,F,g=ears.grid(a,b);p=S.head(p*[s,1,1]);F=[f if s>0 else f[::-1] for f in F]
        if c:hi('ear'+t,p,np.array(F),None,np.stack([g[:,0],g[:,1]*.5+.5,g[:,2]*.5+.5],1))
        else:
            o=obj('ear'+t,p,F);k=a*b;back=np.array([0. if all(i<k for i in f.vertices) else 1. for f in o.data.polygons])
            seam_classes(o,np.stack([1-back,back],1),0);reduce(o,1e9);LOW['ear'+t]=o;unwrap(o,1.35)
# eyes: a cap of the ball
for s,t in((1,'R'),(-1,'L')):
    p=[S.ED*S.RE];n=8;R_=[(.70,n),(1.42,n)];uv=[(0,0)]
    for a,_ in R_:
        for i in range(n):b=2*np.pi*i/n;p.append(S.RE*(np.cos(a)*S.ED+np.sin(a)*(np.cos(b)*S.EU+np.sin(b)*S.EV)));uv.append((a*np.cos(b),a*np.sin(b)))
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[f for r in range(1) for i in range(n) for a,b,c,d in[(1+r*n+i,1+(r+1)*n+i,1+(r+1)*n+(i+1)%n,1+r*n+(i+1)%n)] for f in((a,b,c),(a,c,d))]
    p=np.array(p);flip=np.dot(np.cross(p[F[0][1]]-p[0],p[F[0][2]]-p[0]),S.ED)<0;F=[f[::-1] if flip!=(s<0) else f for f in F];o=obj('eye'+t,S.head((p+S.EYE)*[s,1,1]),F);u=o.data.uv_layers.new(name='UVMap');uv=np.array(uv)*S.RE*S.SCALE*2.6;q=np.zeros(len(o.data.loops),int);o.data.loops.foreach_get('vertex_index',q);u.data.foreach_set('uv',uv[q].ravel());LOW['eye'+t]=o
# collar, bell, tag
n=14;c,d=S.collar(n,.0085);w=.0100;F=[];p=[]
for k,(a,b) in enumerate(((-w,.0),(-w,.0035),(w,.0035),(w,.0))):p.append(c+S.SN*a+d*b)
p=np.concatenate(p);F=[f for k in range(3) for i in range(n) for a,b,e,g in[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i)] for f in((a,b,e),(a,e,g))];o=obj('strap',p,F);f_,c_=fnorm(o);g=((c_-S.STRAP)*f_).sum(1);k=g[n*2:n*4].mean()
if k<0:bpy.data.objects.remove(o);o=obj('strap',p,[f[::-1] for f in F])
for e in o.data.edges:
    i,j=e.vertices
    if {i%n,j%n}=={0} or (i%n==j%n==n//2):e.use_seam=True
unwrap(o,1.1,'ANGLE_BASED');LOW['strap']=o
low=c[0]+d[0]*.004;BELL=np.array(low,float);EXTRA['bell']=BELL   # where it hangs
pr=[(.0,.002),(.0085,-.004),(.0185,-.0100),(.0245,-.0230),(.0300,-.0465),(.0235,-.0400),(.0,-.0340)];n=8;p=[];F=[]
for r,z in pr:
    for i in range(n):a=2*np.pi*i/n;p.append(BELL+[r*np.cos(a),r*np.sin(a)*.86+.006,z-.012])
F=[f for k in range(len(pr)-1) for i in range(n) for a,b,e,g in[(k*n+i,(k+1)*n+i,(k+1)*n+(i+1)%n,k*n+(i+1)%n)] for f in(((a,b,e),(a,e,g)) if 0<k<len(pr)-2 else (((a,b,e),) if k==0 else ((a,b,g),)))]
m=len(p)                                                    # clapper
for r,z in((.0,-.036),(.0062,-.046),(.0,-.054)):
    for i in range(4):a=2*np.pi*i/4;p.append(BELL+[r*np.cos(a),r*np.sin(a)+.006,z-.012])
F+=[(m+i,m+4+i,m+4+(i+1)%4) for i in range(4)]+[(m+4+i,m+8+i,m+4+(i+1)%4) for i in range(4)]
m=len(p);w=.007                                             # the loop it hangs by
for x in(-w,w):
    for y,z in((.000,.010),(.011,.004),(.011,-.014),(.001,-.014)):p.append(BELL+[x,y,z])
F+=[f for i in range(4) for a,b,e,g in[(m+i,m+(i+1)%4,m+4+(i+1)%4,m+4+i)] for f in((a,e,b),(a,g,e))]
o=obj('bell',p,F);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));f,c_=fnorm(o);r=c_-BELL;seam_classes(o,np.stack([np.where(f[:,2]<-.5,-1,f[:,1]),np.where(f[:,2]<-.5,-1,-f[:,1]),np.where(f[:,2]<-.5,1.,-1)],1),0);unwrap(o,1.25,'ANGLE_BASED');LOW['bell']=o
def leafpoint(u,v):p,dr=ears.leaf(np.array([u]),np.array([v]));q,_,g=ears.grid(60,41);i=np.argmin((g[:,0]-u)**2+(g[:,1]-v)**2+(g[:,2]<0)*9);j=np.argmin((g[:,0]-u-.05)**2+(g[:,1]-v)**2+(g[:,2]<0)*9);k=np.argmin((g[:,0]-u)**2+(g[:,1]-v-.2)**2+(g[:,2]<0)*9);return q[i],unit(q[j]-q[i]),unit(q[k]-q[i])
a,eu,ev=leafpoint(.40,.10);ev=unit(ev-ev@eu*eu);en=np.cross(eu,ev);en=en if en[1]>0 else -en;p=[];F=[]   # the yellow tag, in front of the left ear, its button behind
for off,s0,s1 in((.0050,.0175,.0195),):
    m=len(p);p+=[a+en*(off+t)+eu*s0*x+ev*(s1*y+(.006 if off>0 else 0)) for t in(0,.0016) for x,y in((-1,-.75),(-.75,-1),(.75,-1),(1,-.75),(1,1),(-1,1))];F+=[tuple(m+i for i in range(6)),tuple(m+6+i for i in range(6))]+[(m+i,m+(i+1)%6,m+6+(i+1)%6,m+6+i) for i in range(6)]
EXTRA['tag']=np.stack([a,eu,ev,en]);p=S.head(np.array(p)*[-1,1,1]);o=obj('tag',p,F);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bmesh.ops.triangulate(bm,faces=bm.faces);[setattr(e,'smooth',False) for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle()>.6];[setattr(e,'seam',not e.smooth) for e in bm.edges];bm.to_mesh(o.data);bm.free();unwrap(o,1.3,'ANGLE_BASED');LOW['tag']=o
for t in'LR':LOW['ear'+t].data.name='ear'+t
say({k:len(o.data.polygons) for k,o in LOW.items()},sum(len(o.data.polygons) for o in LOW.values()))
# every piece has to look outward
def outside(o):
    o.data.calc_loop_triangles();return S.volume(verts(o.data),np.array([l.vertices for l in o.data.loop_triangles]))
for n in list(LOW):
    for o in(LOW[n],HI.get(n)):
        if o and outside(o)<0:o.data.flip_normals();print('LOW turned outward:',o.name)
# all into one picture
for n in LOW:
    if n in NRM:soften(n,LOW[n],.35)
    else:NRM[n]=(verts(LOW[n].data),normals(LOW[n].data))
O=list(LOW.values())
only(*O);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,rotate_method='ANY',scale=True,margin_method='FRACTION',margin=.0050,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
if len(A)>2:np.savez(W+'/uvonly.npz',**{k:np.concatenate([np.array([d.uv for d in LOW[k].data.uv_layers.active.data]).reshape(-1,3,2),np.array([[LOW[k].data.vertices[LOW[k].data.loops[l].vertex_index].co for l in f.loop_indices] for f in LOW[k].data.polygons])],2) for k in LOW if k!='tag'});sys.exit()
# the picture of the painter: relief, place, wool, darkness in folds
im={k:bpy.data.images.new(k,PX,PX,float_buffer=True,is_data=True) for k in('normal','rest','wool','fold','hit')}
for i in im.values():i.colorspace_settings.name='Non-Color'
lm=bpy.data.materials.new('low');lm.use_nodes=True;tx=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tx
def emit(n,make):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],u.inputs[0]);make(t,e);return m
def attr(k):
    def f(t,e):a=t.nodes.new('ShaderNodeVertexColor');a.layer_name=k;t.links.new(a.outputs[0],e.inputs[0])
    return f
def ao(t,e):a=t.nodes.new('ShaderNodeAmbientOcclusion');a.samples=12;a.inputs['Distance'].default_value=.028;t.links.new(a.outputs['AO'],e.inputs[0])
MT=dict(rest=emit('r',attr('rest')),wool=emit('w',attr('wool')),fold=emit('f',ao))
from mathutils.bvhtree import BVHTree;from mathutils import Vector
sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False;sc.render.bake.margin=0;sc.render.bake.use_clear=False;sc.render.bake.use_selected_to_active=True
EXT=dict(fleece=(.040,.08),tail=(.025,.05),head=(.009,.018),frontL=(.008,.016),frontR=(.008,.016),hindL=(.008,.016),hindR=(.008,.016))
for o in list(HI.values())+O:o.hide_render=True
for n,o in LOW.items():
    o.data.materials.clear();o.data.materials.append(lm)
    if n not in HI:continue
    h=HI[n];h.hide_render=False;o.hide_render=False;ex=EXT.get(n,(.007,.014))
    for k in('normal','rest','wool','fold'):
        tx.image=im[k];h.data.materials.clear();h.data.materials.append(MT.get(k) or MT['rest']);only(h,o);sc.cycles.samples=16 if k=='fold' else 1
        bpy.ops.object.bake(type='NORMAL' if k=='normal' else 'EMIT',cage_extrusion=ex[0],max_ray_distance=ex[1],use_selected_to_active=True,use_clear=False,margin=0,normal_space='TANGENT')
    h.hide_render=True;o.hide_render=True;say('baked',n)
def pix(i):a=np.zeros(PX*PX*4,np.float32);i.pixels.foreach_get(a);return a.reshape(PX,PX,4)[::-1]
maps={k:pix(i)[:,:,:3].astype(np.float16) if k!='rest' else pix(i)[:,:,:3] for k,i in im.items() if k!='hit'}
def get(o):
    m=o.data;m.calc_loop_triangles();t=np.array([l.loops for l in m.loop_triangles]);q=np.zeros(len(m.loops),int);m.loops.foreach_get('vertex_index',q);uv=np.zeros(len(m.loops)*2);m.uv_layers.active.data.foreach_get('uv',uv);n=np.array([c.vector for c in m.corner_normals]);return verts(m)[q],n,uv.reshape(-1,2),t
def weld(p,n,uv,t):
    k=np.round(np.concatenate([p*1e5,n*200,uv*2e4],1)).astype(np.int64);_,i,j=np.unique(k,axis=0,return_index=True,return_inverse=True);return p[i],n[i],uv[i],j.reshape(-1)[t]
out=dict(maps);names=list(LOW)
for k,o in enumerate(names):out.update({f'full_{o}_{a}':x for a,x in zip('pnut',weld(*get(LOW[o])))})
# the plainer steps, made from the full one with its place in the picture; the third without bell, collar and tag
FEW=dict(mid=dict(fleece=500,tail=60,head=192,frontR=40,frontL=40,hindR=40,hindL=40,earR=8,earL=8,eyeR=8,eyeL=8,strap=28,bell=26,tag=4),far=dict(fleece=145,tail=10,head=54,frontR=18,frontL=18,hindR=18,hindL=18,earR=4,earL=4))
def tris(o):o.data.calc_loop_triangles();return np.array([l.vertices for l in o.data.loop_triangles])
def samples(p,t,n=3):return np.concatenate([p[t[:,0]]*a+p[t[:,1]]*b+p[t[:,2]]*(1-a-b) for a in np.linspace(0,1,n+1) for b in np.linspace(0,1,n+1) if a+b<=1.001])
def off(p,o):
    """where each point p lies on o: triangle, shares of its corners, and the way to it"""
    v=verts(o.data);t=tris(o);T=BVHTree.FromPolygons(v.tolist(),t.tolist());r=[T.find_nearest(Vector(x)) for x in p];h=np.array([x[0] for x in r]);k=t[[x[2] for x in r]];a,b,c=v[k[:,0]],v[k[:,1]],v[k[:,2]]
    n=np.cross(b-a,c-a);d=(n*n).sum(1)+1e-20;wb=(np.cross(h-a,c-a)*n).sum(1)/d;wc=(np.cross(b-a,h-a)*n).sum(1)/d;return k,np.clip(np.stack([1-wb-wc,wb,wc],1),0,1),p-h
def settle(o,p,rounds=12):
    """moves the corners of the plain mesh so that it lies on the fine one, half outside and half inside"""
    for _ in range(rounds):
        k,w,d=off(p,o);v=verts(o.data);g=np.zeros_like(v);s=np.zeros(len(v));[np.add.at(g,k[:,i],w[:,i,None]*d) for i in range(3)];[np.add.at(s,k[:,i],w[:,i]**2) for i in range(3)];o.data.vertices.foreach_set('co',(v+.7*g/(s+1.)[:,None]).ravel());o.data.update()
def ground(o):
    """the first step as the plainer ones see it: corners, their place in the picture, and which triangles hang together there"""
    p,_,u,t=get(o);p,u=p[t],u[t];k=np.round(np.concatenate([p,u],2).reshape(-1,5)*2e4).astype(np.int64);_,i=np.unique(k,axis=0,return_inverse=True);i=i.reshape(-1,3);at={}
    for f,c in enumerate(i):[at.setdefault(int(x),set()).add(f) for x in c]
    return p,u,[set().union(*(at[int(x)] for x in c)) for c in i],BVHTree.FromPolygons(p.reshape(-1,3).tolist(),np.arange(3*len(p)).reshape(-1,3).tolist())
def place(o,ref,over=5/1024):
    """every triangle of a plainer step takes its place from the patch around its middle that hangs together in the picture, so that none reaches over a cut"""
    p,u,nb,T=ref;m=o.data;v=verts(m);mid=p.mean(1)
    for f in m.polygons:
        q=v[list(f.vertices)];c=q.mean(0);R=np.linalg.norm(q-c,axis=1).max()*1.25+.03;s=int(T.find_nearest(Vector(c))[2]);S_={s};new=[s]
        while new:
            x=new.pop()
            for y in nb[x]:
                if y not in S_ and np.linalg.norm(mid[y]-c)<R:S_.add(y);new.append(y)
        idx=np.array(sorted(S_));P,U=p[idx],u[idx];B_=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),np.arange(3*len(P)).reshape(-1,3).tolist())
        n=np.cross(q[1]-q[0],q[2]-q[0]);n=n/(np.linalg.norm(n)+1e-12);e1=q[1]-q[0];e1=e1/(np.linalg.norm(e1)+1e-12);E=np.stack([e1,np.cross(n,e1)],1);X=np.c_[(P.reshape(-1,3)-c)@E,np.ones(3*len(P))];w=1/(np.linalg.norm(P.reshape(-1,3)-c,axis=1)+.01)
        fit=np.linalg.lstsq(X*w[:,None],U.reshape(-1,2)*w[:,None],rcond=1e-3)[0]
        for l,x in zip(f.loop_indices,q):
            h,_,k,d=B_.find_nearest(Vector(x));h=np.array(h);a,b,e=P[k];N_=np.cross(b-a,e-a);D=N_@N_+1e-20;wb=np.cross(h-a,e-a)@N_/D;wc=np.cross(b-a,h-a)@N_/D;y=np.clip([1-wb-wc,wb,wc],0,1);uv=y/y.sum()@U[k]
            if d>.006:g=np.r_[(x-h)@E,0]@fit;uv=uv+g*min(1,over/(np.linalg.norm(g)+1e-9))   # past the edge of the patch: a little way on
            m.uv_layers.active.data[l].uv=uv.tolist()
def stick(o):
    """a leg for far away: a tube of three sides through four heights, with one point of the picture for each height"""
    p,n,u,t=get(o);a=p[t].reshape(-1,3);w=np.asarray(u)[t].reshape(-1,2);a=np.concatenate([a,samples(p,t,4)]);P,N,U=[],[],[]
    pts=p[t].reshape(-1,3);top=pts[:,2].max()-.03
    for z in(.0,.055,.16,top):
        b=a[np.abs(a[:,2]-z)<.022];c=(b.min(0)+b.max(0))/2;h=(b.max(0)-b.min(0))/2+.001;f=pts[:,1]-c[1];i=int(np.argmin(np.abs(pts[:,2]-max(z,.02))+2*np.linalg.norm(pts[:,:2]-c[:2]-[0,h[1]*.7],axis=1)))
        for x,y in((0,1.1),(-1.1,-.75),(1.1,-.75)):P.append([c[0]+x*h[0],c[1]+y*h[1],z]);N.append([x,y,0]);U.append(w[i])
    T=[f for r in range(3) for i in range(3) for A,B,C,D in[(3*r+i,3*r+(i+1)%3,3*r+3+(i+1)%3,3*r+3+i)] for f in((A,B,C),(A,C,D))]
    return np.array(P),unit(np.array(N)),np.array(U),np.array(T)
def flap(o):
    """an ear for far away: a kite, drawn from both sides"""
    p,n,u,t=get(o);p,n,u=p[t].reshape(-1,3),n[t].reshape(-1,3),u[t].reshape(-1,2);m=S.head([[0,-.005,.045]])[0];g=int(np.argmax(np.linalg.norm(p-m,axis=1)));e=int(np.argmin(np.linalg.norm(p-m,axis=1)));ax=unit((p[g]-p[e])[None])[0];mid=np.abs((p-p[e])@ax/np.linalg.norm(p[g]-p[e])-.45)<.22;c=p[mid].mean(0);w=np.linalg.svd(p[mid]-c)[2];w=unit((w[0]-ax*(w[0]@ax))[None])[0];s=(p-c)@w;a,b=[int(np.where(mid)[0][k(s[mid])]) for k in(np.argmin,np.argmax)]
    Q=p[[e,a,g,b]];f=unit(np.cross(Q[2]-Q[0],Q[3]-Q[1])[None])[0];P=np.concatenate([Q,Q]);N=np.concatenate([np.tile(f,(4,1)),np.tile(-f,(4,1))]);U=np.concatenate([np.tile(u[mid&(n@h>.5)].mean(0) if (mid&(n@h>.5)).any() else u[mid][0],(4,1)) for h in(f,-f)])
    return P,N,U,np.array([[0,1,2],[0,2,3],[4,6,5],[4,7,6]])
REF={k:ground(LOW[k]) for k in names if k in('fleece','tail','head') or k[:-1] in('front','hind')}
for pre,few in FEW.items():
    for k in names:
        if k not in few:continue
        if pre=='far' and k[:4] in('fron','hind','earR','earL'):out.update({f'{pre}_{k}_{a}':x for a,x in zip('pnut',(flap if 'ear' in k else stick)(LOW[k]))});continue
        o=LOW[k];a=samples(verts(o.data),tris(o),3 if k=='fleece' else 2);reduce(o,few[k])
        if k in('fleece','tail'):
            settle(o,a)
            if pre=='mid':   # the strands grow from here: a little outside the first step, so that it never shows through where the neck bends
                v=verts(o.data);q,g=NRM[k];g=np.array([g[np.argmin(((q-x)**2).sum(1))] for x in v]);o.data.vertices.foreach_set('co',(v+g*(.004*ss(.67,.62,v[:,2])[:,None] if k=='tail' else .005*np.clip((S.woollen(v)-9)/8,0,1)[:,None])).ravel());o.data.update()
            d=np.linalg.norm(off(a,o)[2],axis=1);print('LOW %s %s off the step before by %.1f mm on average, 95%% below %.1f, at most %.1f'%(pre,k,1000*d.mean(),1000*np.quantile(d,.95),1000*d.max()))
        if k in REF:place(o,REF[k])
        if k!='tag':soften(k,o)
        out.update({f'{pre}_{k}_{a}':x for a,x in zip('pnut',weld(*get(o)))})
out['bell']=EXTRA['bell'];out['tag']=EXTRA['tag'];np.savez(W+'/low.npz',names=names,**out);say('done',{pre:{k:len(out[f'{pre}_{k}_t']) for k in f} for pre,f in FEW.items()},{pre:sum(len(out[f'{pre}_{k}_t']) for k in f) for pre,f in FEW.items()})
