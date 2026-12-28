# Blender: weights by heat from the bones, for the mesh as found. blender -b --factory-startup -Y -P heat.py -- mesh.npz bones.npz out.npz
import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:];z=np.load(a[0]);bn=np.load(a[1]);P,F=z['P'],z['F'];names=[str(s) for s in bn['names']]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();sc=bpy.context.scene
me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],F.tolist());o=bpy.data.objects.new('m',me);sc.collection.objects.link(o);ar=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',ar);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;ao.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
for n,h,t,d in zip(names,bn['head'],bn['tail'],bn['skin']):
    if d:e=ar.edit_bones.new(n);e.head=h;e.tail=t
bpy.ops.object.mode_set(mode='OBJECT');o.select_set(True);bpy.context.view_layer.objects.active=ao;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
W=np.zeros((len(P),len(names)));gi={g.index:names.index(g.name) for g in o.vertex_groups}
for v in me.vertices:
    for g in v.groups:W[v.index,gi[g.group]]=g.weight
print('points without weight',int((W.sum(1)<.01).sum()));np.savez(a[2],W=W)
