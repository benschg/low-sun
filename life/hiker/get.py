# Reads figures and motions of Microsoft Rocketbox and writes them as plain lists (npz): metres, z up, looking along +y. Nothing is changed here but the direction.
# blender -b --factory-startup -Y -P get.py -- figure <file.fbx> <out.npz>
# blender -b --factory-startup -Y -P get.py -- motion <out folder> <file.fbx> ...
import bpy,sys,os,numpy as np
a=sys.argv[sys.argv.index('--')+1:];TURN=np.diag([-1.,-1.,1.,1.])
def load(f):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.wm.fbx_import(filepath=f);bpy.context.view_layer.update()
    return next(o for o in bpy.data.objects if o.type=='ARMATURE')
if a[0]=='figure':
    r=load(a[1]);o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices));me=o.data;M=TURN@np.array(o.matrix_world)
    n=len(me.vertices);P=np.empty(n*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    me.calc_loop_triangles();T=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',T);T=T.reshape(-1,3)
    L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    N=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',N);R=M[:3,:3]/np.cbrt(np.linalg.det(M[:3,:3]));N=N.reshape(-1,3)@R.T
    mat=np.array([me.polygons[t.polygon_index].material_index for t in me.loop_triangles]);names=[g.name for g in o.vertex_groups];W=np.zeros((n,len(names)),np.float32)
    for v in me.vertices:
        for g in v.groups:W[v.index,g.group]=g.weight
    B=r.data.bones;np.savez_compressed(a[2],P=P,T=L[T],TUV=uv[T],TN=N[T],mat=mat,mats=[m.name for m in me.materials],W=W,groups=names,bones=[b.name for b in B],parent=[-1 if b.parent is None else B.find(b.parent.name) for b in B],rest=np.array([TURN@np.array(r.matrix_world@b.matrix_local) for b in B]))
    print(a[2],n,len(T),P.min(0),P.max(0))
else:
    os.makedirs(a[1],exist_ok=True)
    for f in a[2:]:
        r=load(f);s=bpy.context.scene;ac=r.animation_data.action;f0,f1=[int(round(x)) for x in ac.frame_range];B=r.pose.bones;out=[]
        for k in range(f0,f1+1):
            s.frame_set(k);out.append([TURN@np.array(r.matrix_world@b.matrix) for b in B])
        n=os.path.basename(f)[:-4].replace('.max','');np.savez_compressed(a[1]+'/'+n+'.npz',M=np.array(out),bones=[b.name for b in B],fps=s.render.fps/s.render.fps_base);print(n,len(out),s.render.fps,len(B))
