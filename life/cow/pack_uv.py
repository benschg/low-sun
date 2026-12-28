# Blender: packs the sheets, and measures how much sky every point of the skin sees. blender -b --factory-startup -Y -P pack_uv.py -- sheets.npz out.npz
import bpy,sys,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a=sys.argv[sys.argv.index('--')+1:];z=dict(np.load(a[0]));P=z['AP'][z['weld']];F=z['F'];sc=bpy.context.scene
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();m=bpy.data.meshes.new('a');m.from_pydata(P.tolist(),[],F.tolist());assert len(m.polygons)==len(F);m.uv_layers.new(name='uv');m.uv_layers[0].data.foreach_set('uv',z['U'][F].ravel());o=bpy.data.objects.new('a',m);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');sc.tool_settings.use_uv_select_sync=True;bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.004,shape_method='CONCAVE',merge_overlap=True);bpy.ops.object.mode_set(mode='OBJECT')
b=np.zeros(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',b);b=b.reshape(-1,3,2);
# sheets that met in a single point may have been moved apart: such a point becomes two
q=np.concatenate([F.reshape(-1,1),np.round(b.reshape(-1,2)*1e5)],1).astype(np.int64);un,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);old=F.ravel()[first];U=b.reshape(-1,2)[first];F=inv.reshape(-1,3);print('points',len(P),'to',len(un));z['F']=F;z['weld']=z['weld'][old];z['old']=z['old'][old];t=b;print('uv',U.min(0),U.max(0),'used %.0f%%'%(50*np.abs((t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0])).sum()));U=(U-U.min(0))/(U.max(0)-U.min(0))*.992+.004;z['uv']=U
ns=int(z['nskin']);AP=z['AP'];G=z['weld'][F];G=G[(G<ns).all(1)];T=BVHTree.FromPolygons(AP.tolist(),G.tolist());N=np.zeros((ns,3));q=AP[G];fn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
for c in range(3):np.add.at(N,G[:,c],fn)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-12;g=np.random.default_rng(1);d=g.normal(size=(64,3));d/=np.linalg.norm(d,axis=1)[:,None];ao=np.ones(ns)
for i in range(ns):
    r=d+N[i];r/=np.linalg.norm(r,axis=1)[:,None]+1e-9;s=0;p=Vector(AP[i]+N[i]*.002)
    for k in range(64):
        h=T.ray_cast(p,Vector(r[k]),.30)
        if h[0] is not None:s+=1-(h[3]/.30)
    ao[i]=1-s/64
z['ao']=ao;np.savez(a[1],**z);print('sky seen',np.percentile(ao,[5,25,50]).round(2))
