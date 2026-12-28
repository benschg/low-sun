# pictures of the finished creature file: blender -b --factory-startup -Y -P show.py -- cow.json folder-of-pictures out.png columns width height clip:frame:view ...
import bpy,sys,math,json,os,numpy as np
from mathutils import Vector
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));import pack
a=sys.argv[sys.argv.index('--')+1:];h,v,ix,cl=pack.read(a[0]);pics,out,W,H=a[1],a[2],int(a[4]),int(a[5])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();sc=bpy.context.scene
M=bpy.data.materials.new('cow');M.use_nodes=True;nt=M.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.35
ci=nt.nodes.new('ShaderNodeTexImage');ci.image=bpy.data.images.load(pics+'/cow_%s.webp'%os.environ.get('COAT','c'));nt.links.new(ci.outputs[0],b.inputs[0]);ni=nt.nodes.new('ShaderNodeTexImage');ni.image=bpy.data.images.load(pics+'/cow_n.webp');ni.image.colorspace_settings.name='Non-Color';nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(ni.outputs[0],nm.inputs[1]);nt.links.new(nm.outputs[0],b.inputs['Normal'])
def rot(q,p):u=q[:,1:4];t=2*np.cross(u,p);return p+q[:,:1]*t+np.cross(u,t)
def cow(clip,f,lod=0,at=(0,0)):
    P=v['p'].astype(float);N=v['n'][:,:3]/127.
    if clip!='rest':
        fr=cl[h['clips'][clip]['first']+f%h['clips'][clip]['n']];P=pack.posed(v,fr);N=sum(rot(fr[v['b'][:,k]],v['n'][:,:3]/127.)*(v['w'][:,k:k+1]/255.) for k in range(4))
    s,n=h['lods'][lod];F=ix[s//3:(s+n)//3];m=bpy.data.meshes.new('m');m.from_pydata((P+[*at,0]).tolist(),[],F.tolist());uv=m.uv_layers.new(name='uv');q=v['uv'][F.ravel()]/65535.;q=np.stack([q[:,0],1-q[:,1]],1);uv.data.foreach_set('uv',q.ravel());m.polygons.foreach_set('use_smooth',[True]*len(F));m.normals_split_custom_set_from_vertices([tuple(x/(np.linalg.norm(x)+1e-9)) for x in N]);m.materials.append(M);o=bpy.data.objects.new('cow',m);sc.collection.objects.link(o);return o
bpy.ops.mesh.primitive_plane_add(size=60);g=bpy.context.object;G=bpy.data.materials.new('g');G.use_nodes=True;n=G.node_tree;gb=n.nodes['Principled BSDF'];no=n.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=60;no.inputs['Detail'].default_value=8;r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.075,.072,.068,1);r.color_ramp.elements[1].color=(.17,.165,.155,1);tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],no.inputs[0]);n.links.new(no.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],gb.inputs[0]);gb.inputs['Roughness'].default_value=.95;g.data.materials.append(G)
sc.render.engine='BLENDER_EEVEE';sc.eevee.taa_render_samples=24;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.42,.55,.82,1);bg.inputs[1].default_value=.75
l=bpy.data.lights.new('s','SUN');l.energy=4.6;l.angle=.01;l.color=(1,.80,.58);so=bpy.data.objects.new('s',l);sc.collection.objects.link(so);c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.clip_start=.03
# place of the camera, what it looks at, focal length, where the sun stands
V=dict(gbell=((1.9,1.6,.55),(0,.75,.45),62,75),gbelll=((-1.9,1.6,.55),(0,.75,.45),62,-75),coll=((1.6,-.1,1.7),(0,.72,1.1),62,60),collt=((.3,.2,2.6),(0,.75,1.2),62,60),belly=((2.6,.9,.35),(.1,-.1,.72),60,70),shoulder=((2.6,.5,1.2),(.1,.3,1.0),70,50),side=((6.5,.15,1.3),(0,.15,.80),88,50),sideL=((-6.5,.15,1.3),(0,.15,.80),88,-50),front=((.6,6.5,1.3),(0,.2,.82),105,50),back=((-.9,-6.5,1.3),(0,-.2,.80),105,-140),q34=((4.2,4.7,1.3),(0,.15,.80),92,85),r34=((4.2,-4.5,1.3),(0,.05,.80),92,55),l34=((-4.2,4.7,1.3),(0,.15,.8),92,-20),
 head=((1.35,2.25,1.25),(.02,1.02,1.05),70,90),headf=((.10,3.0,1.15),(0,1.0,1.07),85,55),heads=((2.0,1.1,1.20),(0,1.0,1.05),70,60),face=((.75,1.75,1.15),(.03,1.10,1.02),70,75),eye=((.80,1.35,1.2),(.12,1.03,1.08),120,75),muz=((.55,1.85,.95),(.0,1.20,.80),90,60),bell=((.9,2.0,.85),(0,.80,.80),70,75),near=((1.9,1.1,1.55),(0,.45,1.0),35,60),rump=((1.9,-2.5,1.3),(.05,-.85,.95),60,60),legs=((2.4,1.4,.5),(.1,.32,.35),65,80),hlegs=((2.3,-2.1,.6),(.12,-.95,.42),60,50),ghead=((1.5,1.9,.7),(0,.9,.35),60,80),top=((.01,.1,8),(0,.1,.8),90,60))
fs=[]
for k,s in enumerate(a[6:]):
    clip,f,view,*x=s.split(':');lod=int(x[0]) if x else 0
    for o in [o for o in sc.objects if o.name.startswith('cow')]:bpy.data.objects.remove(o)
    cow(clip,int(f),lod);p,t,fl,sa=V[view];co.location=p;co.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler();c.lens=fl;q=math.radians(sa);so.rotation_euler=Vector((math.sin(q),math.cos(q),.36)).to_track_quat('Z','Y').to_euler()
    sc.render.resolution_x,sc.render.resolution_y=W,H;fn='%s_%02d.png'%(out[:-4],k);sc.render.filepath=fn;bpy.ops.render.render(write_still=True);fs.append(fn)
C=int(a[3]);R=-(-len(fs)//C);S=np.zeros((R*H,C*W,4),np.float32);S[:,:,3]=1
for k,fn in enumerate(fs):
    i=bpy.data.images.load(fn);i.colorspace_settings.name='Non-Color';b=np.zeros(W*H*4,np.float32);i.pixels.foreach_get(b);y=(R-1-k//C)*H;S[y:y+H,k%C*W:k%C*W+W]=b.reshape(H,W,4);os.remove(fn)
i=bpy.data.images.new('s',C*W,R*H);i.colorspace_settings.name='Non-Color';i.pixels.foreach_set(S.ravel());i.filepath_raw=out;i.file_format='PNG';i.save()
