# Pictures of finished or half-finished hikers: blender -b --factory-startup -Y -P look.py -- <scene.npz> <out.png> ...
# scene.npz: a list of figures: P<i> points, T<i> triangles, UV<i>, N<i> normals of points, tex<i> path of the colour picture ('' grey), nor<i> relief; cam: place, target, height in metres of what is seen (above 0: without perspective, below 0: focal length in mm); size: pixels; sun: direction towards the sun
import bpy,sys,numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]
for src,out in zip(a[::2],a[1::2]):
    d=np.load(src);bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;i=0
    while f'P{i}' in d:
        P,T,UV,N=(d[k+str(i)] for k in('P','T','UV','N'));me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],T.tolist())
        u=me.uv_layers.new();L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);uv=UV[L].astype(np.float32);uv[:,1]=1-uv[:,1];u.data.foreach_set('uv',uv.ravel());me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.normals_split_custom_set_from_vertices((N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)).tolist())
        o=bpy.data.objects.new('o',me);s.collection.objects.link(o);m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.78;b.inputs['Specular IOR Level'].default_value=.3
        tex=str(d[f'tex{i}']);nor=str(d[f'nor{i}'])
        if tex:q=t.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(tex,check_existing=True);t.links.new(q.outputs[0],b.inputs[0])
        else:b.inputs[0].default_value=(.4,.4,.4,1)
        if nor:q=t.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(nor,check_existing=True);q.image.colorspace_settings.name='Non-Color';n=t.nodes.new('ShaderNodeNormalMap');t.links.new(q.outputs[0],n.inputs[1]);t.links.new(n.outputs[0],b.inputs['Normal'])
        me.materials.append(m);i+=1
    g=bpy.data.meshes.new('g');g.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('g',g);s.collection.objects.link(o);m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.16,.155,.15,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.95;g.materials.append(m)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.56,.8,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    l=bpy.data.lights.new('sun','SUN');l.energy=4.2;l.color=(1,.82,.6);l.angle=.01;o=bpy.data.objects.new('sun',l);s.collection.objects.link(o);o.rotation_euler=Vector(d['sun'].tolist()).to_track_quat('Z','Y').to_euler()
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co;k=d['cam'].tolist();co.location=k[:3];co.rotation_euler=(Vector(k[3:6])-Vector(k[:3])).to_track_quat('-Z','Y').to_euler();h=k[6]
    W,H=[int(x) for x in d['size']]
    if h>0:c.type='ORTHO';c.ortho_scale=h*max(1,W/H)
    else:c.lens=-h;c.sensor_width=36
    c.clip_start=.02;s.render.resolution_x=W;s.render.resolution_y=H;s.render.engine='CYCLES';s.cycles.samples=int(d['spp']) if 'spp' in d else 24;s.cycles.use_denoising=True;s.cycles.max_bounces=3
    try:
        pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
        for x in pr.devices:x.use=x.type=='METAL'
        s.cycles.device='GPU'
    except Exception as e:print(e)
    s.view_settings.view_transform='AgX';s.view_settings.exposure=.2;s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
