# quick clay pictures (Blender): blender -b --factory-startup -Y -P look.py -- mesh.npz out views...   views: side front back q34 r34 head headf heads top feet
import bpy,sys,math,numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];z=np.load(a[0]);P=z['P'];F=z['F']
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();sc=bpy.context.scene
def add(P,F,c,r=.6):
    m=bpy.data.meshes.new('m');m.from_pydata(P.tolist(),[],F.tolist());m.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('m',m);sc.collection.objects.link(o);M=bpy.data.materials.new('c');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=(*c,1);b.inputs['Roughness'].default_value=r;m.materials.append(M)
add(P,F,(.36,.31,.27))
for k in z.files:
    if k.startswith('P_'):add(z[k],z['F_'+k[2:]],tuple(z['c_'+k[2:]]),.25)
bpy.ops.mesh.primitive_plane_add(size=30)
sc.render.engine='BLENDER_EEVEE';sc.eevee.taa_render_samples=24;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.56,.8,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.color=(1,.86,.7);so=bpy.data.objects.new('s',l);sc.collection.objects.link(so)
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.clip_start=.05
V=dict(neck=((2.0,1.9,1.25),(.0,.95,1.15),70,85),bell=((.7,2.2,1.05),(0,.9,1.0),90,60),side=((7,.2,1.3),(0,.2,.8),92,60),front=((.3,7,1.3),(0,.2,.8),125,40),back=((-.6,-7,1.3),(0,-.2,.8),125,-140),q34=((4.6,5.0,1.3),(0,.2,.8),92,80),r34=((4.6,-4.6,1.3),(0,.1,.8),92,60),head=((1.5,2.3,1.45),(.03,1.17,1.36),70,95),headf=((.05,3.0,1.2),(0,1.1,1.37),70,60),heads=((1.8,1.2,1.35),(0,1.17,1.34),70,130),eye=((.85,1.5,1.45),(.09,1.17,1.40),110,95),top=((.01,.2,8),(0,.2,.8),70,60),rear=((1.6,-2.2,1.3),(.05,-.8,1.15),70,60),nos=((.5,1.75,1.3),(.03,1.33,1.18),100,60),feet=((2.2,1.6,.6),(.1,.47,.3),60,90),hfeet=((2.3,-1.6,.6),(.1,-.75,.45),50,40),muz=((.5,1.9,1.12),(.02,1.32,1.16),70,60))
for v in a[2:]:
    p,t,f,sa=V[v];co.location=p;co.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler();c.lens=f;s=math.radians(sa);so.rotation_euler=Vector((math.sin(s),math.cos(s),.45)).to_track_quat('Z','Y').to_euler()
    sc.render.resolution_x,sc.render.resolution_y=(900,640);sc.render.filepath='%s_%s.png'%(a[1],v);bpy.ops.render.render(write_still=True)
