# Reads what comes from outside and writes it as plain lists (npz), in metres, z up, looking along -y. Nothing is changed here.
# blender -b --factory-startup -Y -P get.py -- rocketbox <folder of one figure> <out.npz>
# blender -b --factory-startup -Y -P get.py -- body <human_base_meshes_bundle.blend> <out.npz>
import bpy,sys,os,glob,numpy as np
a=sys.argv[sys.argv.index('--')+1:];kind,src,out=a[:3]
def net(me,M):
    n=len(me.vertices);P=np.empty(n*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);R=np.array(M)[:3,:3];t=np.array(M)[:3,3];P=P@R.T+t
    L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);S=np.array([p.loop_start for p in me.polygons]);C=np.array([p.loop_total for p in me.polygons])
    uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);return dict(P=P,L=L,S=S,C=C,uv=uv.reshape(-1,2))
if kind=='rocketbox':
    bpy.ops.wm.read_factory_settings(use_empty=True);f=glob.glob(src+'/*.fbx')[0];bpy.ops.wm.fbx_import(filepath=f)
    o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices));r=next(o for o in bpy.data.objects if o.type=='ARMATURE');bpy.context.view_layer.update();me=o.data;D=net(me,o.matrix_world)
    names=[g.name for g in o.vertex_groups];W=np.zeros((len(me.vertices),len(names)),np.float32)
    for v in me.vertices:
        for g in v.groups:W[v.index,g.group]=g.weight
    D.update(W=W,groups=np.array(names),bones=np.array([b.name for b in r.data.bones]),J=np.array([list(r.matrix_world@b.head_local) for b in r.data.bones]),mat=np.array([p.material_index for p in me.polygons]),mats=np.array([m.name for m in me.materials]))
else:
    bpy.ops.wm.open_mainfile(filepath=src,use_scripts=False);o=bpy.data.objects['GEO-body_male_realistic'];D={}
    bpy.context.view_layer.layer_collection.exclude=False
    if o.name not in bpy.context.scene.collection.all_objects:bpy.context.scene.collection.objects.link(o)
    o.hide_viewport=False;o.hide_set(False);m=o.modifiers['Multires'];M=o.matrix_world.copy();M.translation.x=0
    for l in range(4):
        m.levels=l;bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());q=net(e.to_mesh(),M)
        for k in q:D[k+str(l)]=q[k]
        print('level',l,len(q['P']),q['P'].min(0),q['P'].max(0));e.to_mesh_clear()
np.savez_compressed(out,**D);print(out,{k:v.shape for k,v in D.items()})
