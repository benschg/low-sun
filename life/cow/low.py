# Blender: from the fine skin to the mesh of the game: reduces one half and mirrors it, adds the other parts, cuts the skin into sheets and lays them out, weights by heat from the bones.
# blender -b --factory-startup -Y -P low.py -- hi.npz bones.npz out.npz [triangles of the skin]
import bpy,bmesh,sys,numpy as np,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];z=np.load(a[0]);pt=np.load(a[0][:-4]+'_parts.npz');bn=np.load(a[1]);want=int(a[3]) if len(a)>3 else 10700
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();sc=bpy.context.scene
P=z['P'];F=z['F'];VF=float(a[4]) if len(a)>4 else .01
def obj(n,P,F):
    m=bpy.data.meshes.new(n);m.from_pydata(P.tolist(),[],F.tolist());m.update();o=bpy.data.objects.new(n,m);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);return o
o=obj('skin',P,F);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(1,0,0),clear_inner=True,dist=.0004)
for v in bm.verts:
    if abs(v.co.x)<.0005:v.co.x=0
bm.to_mesh(o.data);bm.free();P=np.array([v.co for v in o.data.vertices]);HO=np.array([0,1.035,1.525]);A=math.radians(50);HU=np.array([0,math.cos(A),-math.sin(A)]);HV=np.array([0,math.sin(A),math.cos(A)]);u=(P-HO)@HU;v=(P-HO)@HV
hd=np.clip((u+.02)/.08,0,1)*(P[:,1]>.95)*(v>-.25);muz=np.clip((u-.36)/.06,0,1);eye=np.exp(-(((P-(HO+HU*.178-HV*.05+[.0885,0,0]))**2).sum(1)/.045**2));foot=np.clip((.16-P[:,2])/.04,0,1)*(P[:,2]<.17)
w=1-np.clip(.55*hd+.25*muz*hd+.45*eye,0,.93);w[(P[:,1]<-.85)&(P[:,2]<1.1)]=1;g=o.vertex_groups.new(name='w')
q=np.round(w*20)/20
for k in np.unique(q):g.add(np.where(q==k)[0].tolist(),float(k),'REPLACE')
def tris():return len(o.data.polygons)
for step in range(2):
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,(60000 if step==0 else want/2)/tris());m.vertex_group='w';m.vertex_group_factor=VF;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
P=np.array([v.co for v in o.data.vertices]);F=np.array([p.vertices[:] for p in o.data.polygons]);mid=np.abs(P[:,0])<.0025
bm=bmesh.new();bm.from_mesh(o.data);bnd={v.index for e in bm.edges if e.is_boundary for v in e.verts};bm.free();mid=np.zeros(len(P),bool);mid[list(bnd)]=True;print('half',len(F),'edge off the middle by',np.abs(P[mid,0]).max());P[mid,0]=0
n=len(P);mp=np.arange(n)+n;mp[mid]=np.where(mid)[0];PP=np.concatenate([P,P*[-1,1,1]]);FF=np.concatenate([F,mp[F][:,::-1]]);used=np.unique(FF);ren=np.full(len(PP),-1);ren[used]=np.arange(len(used));PP=PP[used];FF=ren[FF]
# sheets of the skin
C=PP[FF].mean(1);N=np.cross(PP[FF[:,1]]-PP[FF[:,0]],PP[FF[:,2]]-PP[FF[:,0]]);N/=np.linalg.norm(N,axis=1)[:,None]+1e-12;x,y,h=np.abs(C[:,0]),C[:,1],C[:,2];side=(C[:,0]>0).astype(int);nx=N[:,0]*np.sign(C[:,0])
CT=np.array([0,.775,1.47]);CB=np.array([0,.895,1.075]);cut=(C-(CT+CB)/2)@np.cross([1,0,0],(CT-CB)/np.linalg.norm(CT-CB));cut*=1 if np.cross([1,0,0],(CT-CB))[1]>0 else -1
lab=np.zeros(len(FF),int)
fore=(h<.70)&(y>.33)&(y<.62)&(x>.10);hc=np.interp(h,[.06,.10,.14,.27,.455,.53,.59,.675,.765],[-.778,-.797,-.812,-.824,-.822,-.79,-.728,-.645,-.555]);hind=(h<.70)&(np.abs(y-hc)<.16)&(x>.115)&(y<-.50)&(h<.70+.25*(-.62-y))
ud=(y<-.22)&(y>-.86)&(h<.80)&(x<.17)&~hind&((nx<.75)|(h<.66)|(y>-.36))&(h<.60+.5*np.clip(-y-.5,0,.4)+.14*np.clip((y+.5)/.1,0,1)*0+.12)
tail=(h<1.20)&(y<-.915)&(x<.045)
neckhead=cut>0
lab[:]=10+side;lab[ud]=20+side[ud];lab[fore]=30+side[fore];lab[hind]=40+side[hind]
hoofz=.083;ff=(h<hoofz)&(fore|hind);sole=ff&(N[:,2]<-.75);xc=np.where(fore,.172,.187);claw=(x>xc).astype(int);lab[ff]=(50+side*4+claw+np.where(hind,2,0))[ff];lab[sole]=(60+side*4+claw+np.where(hind,2,0))[sole]
lab[tail]=70;lab[neckhead]=80
me=bpy.data.meshes.new('low');me.from_pydata(PP.tolist(),[],FF.tolist());me.update();bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table()
# small islands of a sheet join the neighbour they touch most
for _ in range(4):
    seen=np.zeros(len(FF),bool)
    for f0 in bm.faces:
        if seen[f0.index]:continue
        st=[f0];seen[f0.index]=True;c=[]
        while st:
            f=st.pop();c.append(f.index)
            for e in f.edges:
                for g2 in e.link_faces:
                    if not seen[g2.index] and lab[g2.index]==lab[f.index]:seen[g2.index]=True;st.append(g2)
        if len(c)<14 or (lab[c[0]]//10 in(1,2,3,4) and len(c)<60):
            nb={}
            for i in c:
                for e in bm.faces[i].edges:
                    for g2 in e.link_faces:
                        if lab[g2.index]!=lab[i]:nb[lab[g2.index]]=nb.get(lab[g2.index],0)+e.calc_length()
            if nb:lab[c]=max(nb,key=nb.get)
nose=HO+HU*.44-HV*.075
for e in bm.edges:
    if len(e.link_faces)!=2:e.seam=True;continue
    f,g2=e.link_faces;l1,l2=lab[f.index],lab[g2.index];p=np.array((e.verts[0].co+e.verts[1].co)/2);m=max(abs(e.verts[0].co.x),abs(e.verts[1].co.x))<1e-5;u=(p-HO)@HU;v=(p-HO)@HV
    if l1!=l2:e.seam=True
    elif l1==80 and m:e.seam=bool((v<-.09 and u<.462) or (u<-.005))
    elif l1==70 and m:e.seam=(f.normal+g2.normal).y>0
    elif l1//10 in(3,4):
        c1,c2=C[f.index],C[g2.index];yc=lambda c:(.465 if l1//10==3 else np.interp(c[2],[.06,.10,.14,.27,.455,.53,.59,.675,.765],[-.778,-.797,-.812,-.824,-.822,-.79,-.728,-.645,-.555]));xc=.176 if l1//10==3 else .19
        e.seam=bool((c1[1]>yc(c1))!=(c2[1]>yc(c2)) and abs(p[0])<xc)
    elif l1//10==5:
        c1,c2=C[f.index],C[g2.index];hy=.50 if c1[1]>0 else -.778;e.seam=bool((c1[1]>hy-.005)!=(c2[1]>hy-.005) and (abs(p[0])<((.172 if c1[1]>0 else .187)+(.0285 if l1%2 else -.0285)))==(l1%2==1))
for f in bm.faces: # single triangles cut off on all sides go with a neighbour of their sheet
    if all(e.seam for e in f.edges):
        for e in f.edges:
            if any(lab[g2.index]==lab[f.index] and g2 is not f for g2 in e.link_faces):e.seam=False;break
bm.to_mesh(me);bm.free();low=bpy.data.objects.new('low',me);sc.collection.objects.link(low);print('skin',len(PP),len(FF),'sheets',{int(k):int((lab==k).sum()) for k in np.unique(lab)})
# weights of the skin
names=[str(s) for s in bn['names']];ar=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',ar);sc.collection.objects.link(ao)
for x_ in sc.objects:x_.select_set(False)
bpy.context.view_layer.objects.active=ao;ao.select_set(True);bpy.ops.object.mode_set(mode='EDIT');use=[]
for n_,h_,t_,d in zip(names,bn['head'],bn['tail'],bn['skin']):
    if d:e=ar.edit_bones.new(n_);e.head=h_;e.tail=t_;use.append(n_)
bpy.ops.object.mode_set(mode='OBJECT')
low.select_set(True);bpy.context.view_layer.objects.active=ao;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
WG=np.zeros((len(PP),len(names)));gi={g.index:names.index(g.name) for g in low.vertex_groups}
for v in me.vertices:
    for g in v.groups:WG[v.index,gi[g.group]]=g.weight
print('points without weight',int((WG.sum(1)<.01).sum()))
low.parent=None;[low.modifiers.remove(m) for m in list(low.modifiers)]
# laying out: every sheet at its true size times how much it matters, then packed
lay=me.uv_layers.new(name='uv')
for x_ in sc.objects:x_.select_set(False)
def edit(o,f):
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');sc.tool_settings.use_uv_select_sync=True;f();bpy.ops.object.mode_set(mode='OBJECT')
def getuv(m):b=np.zeros(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',b);return b.reshape(-1,3,2)
edit(low,lambda:bpy.ops.uv.unwrap(method='MINIMUM_STRETCH',margin=.002,iterations=80))
uv=getuv(me);bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();isl=np.full(len(FF),-1);k=0
for f0 in bm.faces:
    if isl[f0.index]>=0:continue
    st=[f0];isl[f0.index]=k
    while st:
        for e in st.pop().edges:
            if not e.seam:
                for g2 in e.link_faces:
                    if isl[g2.index]<0:isl[g2.index]=k;st.append(g2)
    k+=1
bm.free();ar3=lambda T:np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2;ar2=lambda T:((T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,1,1]-T[:,0,1])*(T[:,2,0]-T[:,0,0]))/2
IM={80:1.62,20:.9,21:.9,70:.8,10:1,11:1}
for i in range(k):
    m=isl==i;l=lab[m][0];s3,s2=ar3(PP[FF[m]]).sum(),ar2(uv[m]);q=IM.get(int(l),1.15 if l//10 in(3,4) else 1.1 if l//10==5 else .45);uv[m]*=np.sqrt(s3/abs(s2.sum()))*q;r=np.linalg.norm(uv[m][:,1]-uv[m][:,0],axis=1)*np.linalg.norm(uv[m][:,2]-uv[m][:,0],axis=1)
    uv[m]=uv[m]-uv[m].min((0,1))+[4*i+4,0]
    s2=ar2(uv[m])/q**2;st=np.abs(s2)/np.maximum(ar3(PP[FF[m]]),1e-12);print('sheet',int(l),'faces',int(m.sum()),'turned over',int((s2<=0).sum()),'stretch 5/50/95%%: %.2f %.2f %.2f'%tuple(np.percentile(st,[5,50,95])))
PM=dict(ear_f=1.35,ear_b=1.2,eye=2.6,lash=.5,earhair=.8,tassel=.45,collar=1.25,buckle=1.,bell_out=1.25,bell_in=.45,bell_ring=.6,clapper=.45,horn=1.15)
AP,AF,AU,AL,AN=[PP],[FF],[uv],[lab],['skin'];n=len(PP);j=100;pn={}
for key in pt.files:
    if key[0]!='P':continue
    nme=key[2:];p,f,t=pt[key],pt['F_'+nme],pt['T_'+nme]*PM[nme.replace('_m','')];AP.append(p);AF.append(f+n);AU.append(t-t.min((0,1))+[4*j,8]);AL.append(np.full(len(f),j));pn[nme]=(n,len(p),j);n+=len(p);j+=1
AP,AF,AU,AL=map(np.concatenate,(AP,AF,AU,AL));am=bpy.data.meshes.new('all')
# corners that share place, but not uv, stay apart for the packer
key=np.round(AU.reshape(-1,2)*1e5).astype(np.int64);cor=np.stack([AF.ravel(),key[:,0],key[:,1],np.repeat(np.r_[isl,AL[len(isl):]+1000],3)],1);un,first,inv=np.unique(cor,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();EP=AP[AF.ravel()[first]]
off=np.repeat(np.r_[isl,AL[len(isl):]+1000],3)[first]
am.from_pydata(EP.tolist(),[],inv.reshape(-1,3).tolist());am.uv_layers.new(name='uv');am.uv_layers[0].data.foreach_set('uv',AU.ravel());ao2=bpy.data.objects.new('all',am);sc.collection.objects.link(ao2);low.select_set(False)
edit(ao2,lambda:(bpy.ops.uv.select_all(action='SELECT'),bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.004,shape_method='CONCAVE',merge_overlap=True)))
U=getuv(am);assert len(U)==len(AF),(len(U),len(AF));print('uv',U.min((0,1)),U.max((0,1)),'picture used %.0f%%'%(100*np.abs(ar2(U)).sum()))
np.savez(a[2],P=EP,F=inv.reshape(-1,3),uv=U.reshape(-1,2)[first],U=U,lab=AL,weld=AF.ravel()[first],W=WG,names=np.array(names),AP=AP,nskin=len(PP),parts=np.array([[k_,*map(str,v_)] for k_,v_ in pn.items()]))
