# Folds from a cloth simulation (Blender): the shirt is worn at rest, then the body goes into a posture of the game under it, and the shirt settles. Cotton jersey of about 170 g/m2; it runs into body, trousers and itself.
# blender ... -P drape.py -- <build> <posture: ward stand tuck toe heel loose> [mass=.15 bend=.06 ...] [legs=1: the shorts instead of the shirt, only against the body]    WORK/fit_<build>, body_<build>, pose_*  -> WORK/drape_<build>_<posture>.npz (X: where the points of rest_shirt end, D: the same as a way from the place at rest)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json,bpy,time
A=f.args();b,pose=A[:2];O=dict(mass=.15,tension=40,shear=8,bend=.12,air=1.,quality=12,move=36,settle=54,friction=8,pressure=0,hold=0,hem=.35,sleeve=.15,gravity=1.,self=1,legs=0);O.update({k:float(v) for k,v in(a.split('=') for a in A[2:])})
F=f.load('fit_'+b);S,Q=F['shirt'],F['pants'];R=f.load('rest_shirt');RP=f.load('rest_pants');B=f.load('body_'+b);n=f.BONES;W=B['Wg'];LEGS=bool(O['legs']);S,R=(Q,RP) if LEGS else (S,R);T=R['T']
su=lambda W,*q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1)
wp,wb=f.four(F.get('Wp',RP['Wg'])),f.four(W);ws=wp if LEGS else f.four(F['Ws'])
# ---------- the bones on their way from rest into the posture, each joint staying where it belongs
side=lambda k:{**{f'clavicle_{k}':'spine_03',f'upperarm_{k}':f'clavicle_{k}',f'upperarm_twist_{k}':f'upperarm_{k}',f'lowerarm_{k}':f'upperarm_{k}',f'lowerarm_twist1_{k}':f'lowerarm_{k}',f'lowerarm_twist2_{k}':f'lowerarm_{k}',f'hand_{k}':f'lowerarm_{k}',f'thigh_{k}':'pelvis',f'calf_{k}':f'thigh_{k}',f'foot_{k}':f'calf_{k}'}}
UP={'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01',**side('l'),**side('r')}
J={k:np.array(v,float) for k,v in f.JOINT.items()}
for s,x in(('l',1),('r',-1)):
    for k,v in dict(clavicle=(.0229,-.0231,1.4163),upperarm_twist=(.2797,-.0169,1.2934),lowerarm_twist1=(.4154,-.0619,1.1438),lowerarm_twist2=(.4436,-.102,1.1169)).items():J[f'{k}_{s}']=np.array(v)*[x,1,1]
rot=lambda q,v:v+2*np.cross(q[1:],np.cross(q[1:],v)+q[0]*v)
def mul(a,b):return f.qmul(a[:,None],b[:,None])[:,0]
def way(Q0,Q1,s):                                                   # Q0 to Q1, s 0..1
    Q0,Q1=np.asarray(Q0,float),np.asarray(Q1,float);o=np.zeros((len(n),7));o[:,0]=1;done={}
    rel=lambda Q,k:mul(Q[n.index(UP[k])][:4]*[1,-1,-1,-1],Q[n.index(k)][:4]) if k in UP else Q[n.index(k)][:4]
    def go(k):
        if k in done:return done[k]
        a,c=rel(Q0,k),rel(Q1,k);c=c*(1 if a@c>=0 else -1);q=a*(1-s)+c*s;q/=np.linalg.norm(q);i=n.index(k);at=lambda Q,k:rot(Q[n.index(k)][:4],J[k])+Q[n.index(k)][4:]
        if k in UP:u=go(UP[k]);q=mul(u[:4],q);j=rot(u[:4],J[k])+u[4:]+ (1-s)*(at(Q0,k)-(rot(Q0[n.index(UP[k])][:4],J[k])+Q0[n.index(UP[k])][4:]))+s*(at(Q1,k)-(rot(Q1[n.index(UP[k])][:4],J[k])+Q1[n.index(UP[k])][4:]))
        else:j=(1-s)*at(Q0,k)+s*at(Q1,k)
        o[i,:4]=q;o[i,4:]=j-rot(q,J[k]);done[k]=o[i];return o[i]
    for k in[*UP,'pelvis']:go(k)
    return o
read=lambda k:np.array(json.load(open(f'{f.WORK}pose_{k}_{b}.json')),float)
rest=np.zeros((len(n),7));rest[:,0]=1;hand=su(W,'hand','index','middle','ring','pinky','thumb')
steps=[rest]+([] if pose=='loose' else [read('ward' if pose=='ward' else 'stand')]+([read(pose)] if pose not in('ward','stand') else []))
K=14;path=[rest]+[way(a,c,f.sst(0,1,(i+1)/K)) for a,c in zip(steps,steps[1:]) for i in range(K)];end=steps[-1]
err=max(np.abs(f.skin(B['P'],*wb,path[-1])-f.skin(B['P'],*wb,end))[hand<.05].max(),0) if len(steps)>1 else 0;print(b,pose,'end of the way off by mm',round(float(err)*1e3,1))
# ---------- into Blender
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context.scene;C.render.fps=25;C.gravity=(0,0,-9.81*O['gravity']);move=int(O['move'])*max(len(steps)-1,1);last=1+move+int(O['settle']);C.frame_start=1;C.frame_end=last
def ob(name,P,T,w,G=None):                                      # G: the way from the place at rest it has taken when it gets there (settle.py base)
    used=np.unique(T);G=np.zeros_like(P) if G is None else G;G=G[used];to=np.zeros(len(P),int);to[used]=np.arange(len(used));w=(w[0][used],w[1][used]);P=P[used];m=bpy.data.meshes.new(name);m.from_pydata(P.tolist(),[],to[T].tolist());o=bpy.data.objects.new(name,m);C.collection.objects.link(o)
    if len(path)>1:
        o.shape_key_add(name='b');fr=np.linspace(1,1+move,len(path))
        for i,q in enumerate(path[1:],1):
            k=o.shape_key_add(name=str(i));k.data.foreach_set('co',f.skin(P+G*f.sst(0,1,max(0,i-(len(path)-1-K))/K),*w,q).ravel())
            for j,v in((i-1,0),(i,1),(i+1,0)):
                if j<len(path):k.value=v;k.keyframe_insert('value',frame=fr[j])
        act=o.data.shape_keys.animation_data.action;cs=act.layers[0].strips[0].channelbag(act.slots[0]).fcurves if hasattr(act,'layers') and len(act.layers) else act.fcurves
        for c in cs:
            for p in c.keyframe_points:p.interpolation='LINEAR'
    return o
def clash(P,T,part,X,TX,room=.022):                                 # triangles of a part of the body that lie in or close to another part at the end of the way: nobody sees them, and cloth caught between the two would be torn
    c=P[T].mean(1);sf=f.Surface(X,TX);d,_,_=sf.front(c);return part[T].all(1)&(d<room)&(d>-.12)
ok=(B['P'][:,2]>.22)&(B['P'][:,2]<.95)&(hand<.05)&(su(W,'arm')<.05) if LEGS else (su(W,'head')<.3)&(hand<.05)&(su(W,'calf','foot','ball')<.01)&(B['P'][:,2]>.78);BT=B['T'][ok[B['T']].all(1)];keep=(Q[RP['T']][:,:,2]>.35).all(1)
if LEGS and pose not in('ward','stand','loose'):                    # where calf and thigh lie on each other there is no room for cloth
    E_=f.skin(B['P'],*wb,end);ca=su(W,'calf','foot','ball')>.6;th=su(W,'calf','foot','ball')<.4;bk=B['P'][:,1]>-.02;ex=clash(E_,BT,ca&bk,E_,BT[th[BT].all(1)],.03);print('left out:',ex.sum(),'of the calves');BT=BT[~ex]
    if S[:,2].min()>f.JOINT['calf_l'][2]:BT=BT[~ca[BT].all(1)]        # a hem above the knee goes round the thigh alone: pushed out of the calf it would lie across the shin
if not LEGS and pose not in('ward','stand','loose'):
    E_=f.skin(B['P'],*wb,end);QE=f.skin(Q,*wp,end);arm=su(W,'arm')>.5;tr=su(W,'arm','clav')<.3;tt=BT[tr[BT].all(1)];ex=clash(E_,BT,tr&(B['P'][:,1]<.0),QE,RP['T'][keep]);sf=f.Surface(E_,tt);c=E_[BT].mean(1);d,_,_=sf.front(c);ex2=arm[BT].all(1)&(d<.022)&(np.abs(B['P'][BT].mean(1)[:,0])>.17);print('left out of the way:',ex.sum(),'of the belly,',ex2.sum(),'of the arms');BT=BT[~(ex|ex2)]
body=ob('body',B['P'],BT,wb);legs=None if LEGS else ob('legs',Q,RP['T'][keep],wp);p_='-' if LEGS else f'{f.WORK}base_{b}.npz';BD=np.load(p_)[pose].astype(float) if os.path.exists(p_) and pose!='loose' else S*0;sh=ob('shirt',S,T,ws,BD)
for o in(body,)if LEGS else(body,legs):
    c=o.modifiers.new('c','COLLISION').id_data.collision;c.thickness_outer=.0035;c.thickness_inner=.02;c.cloth_friction=O['friction'];c.damping=.3
if LEGS:g=np.maximum(f.sst(.56,.655,S[:,2]),O['hold'])                 # above, the shorts are the jeans and stay where they are
else:
    neck=np.isin(np.arange(len(S)),np.where(np.isin(R['rim'],[i for i,x in enumerate(R['rims']) if str(x).startswith('neck')]))[0]).astype(float);r=f.Around(len(S),T,False);g=neck.copy()
    for _ in range(3):g=np.maximum(g,.72*r.mean(g)*1.6*(g<.99)+g*(g>=.99))
    g=np.maximum(np.clip(g,0,1)*.8,O['hold']);rm=lambda *q:np.where(np.isin(R['rim'],[i for i,x in enumerate(R['rims']) if str(x).startswith(q)]))[0];far=lambda I:np.sqrt(((S[:,None]-S[I][None])**2).sum(2).min(1)) if len(I) else np.full(len(S),9.)
    if pose not in('ward','stand'):g=np.maximum(g,O['hem']*f.sst(.12,.0,far(rm('hem'))));g=np.maximum(g,O['sleeve']*f.sst(.07,.0,far(rm('sleeve'))))   # in a crouch it would ride up and bare his back: the hem is held where it belongs, softly
    g=np.maximum(g,.55*f.sst(.030,.0,far(rm('arm'))))                 # the armholes of a tank top lie on the skin: they go with it
    cu=rm('sleeve');g=np.maximum(g,(.85*f.sst(.11,.01,far(cu))+.10*f.sst(.30,.12,far(cu))) if len(cu) and np.abs(S[cu,0]).mean()>.40 else 0)          # a long sleeve: its cuff sits at the glove, else it is pushed up over the elbow and bunches there
    if 'neck_hood' in [str(x) for x in R['rims']]:g=np.maximum(g,.62*f.sst(.085,.055,far(rm('hem'))))   # the ribbed band of a hoodie sits on the hips
vg=sh.vertex_groups.new(name='pin')
for i in np.where(g>.02)[0]:vg.add([int(i)],float(g[i]),'REPLACE')
m=sh.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=int(O['quality']);s.mass=O['mass'];s.air_damping=O['air'];s.bending_model='ANGULAR';s.tension_stiffness=s.compression_stiffness=O['tension'];s.shear_stiffness=O['shear'];s.bending_stiffness=O['bend'];s.tension_damping=s.compression_damping=5;s.shear_damping=5;s.bending_damping=.3;s.vertex_group_mass='pin';s.pin_stiffness=1.;s.use_dynamic_mesh=False
if O['pressure']:s.use_pressure=True;s.uniform_pressure_force=O['pressure']
c=m.collision_settings;c.distance_min=.003;c.collision_quality=4;c.friction=O['friction'];c.use_self_collision=bool(O['self']);c.self_distance_min=.003;c.self_friction=5
m.point_cache.frame_start=1;m.point_cache.frame_end=last;t0=time.time();acc=[]
for k,v in((last-26,O['air']),(last-10,12.)):s.air_damping=v;s.keyframe_insert('air_damping',frame=k)   # towards the end the air holds it still
for k in range(1,last+1):
    C.frame_set(k)
    if k>last-8:
        e=sh.evaluated_get(bpy.context.evaluated_depsgraph_get());X=np.empty(len(S)*3,np.float32);e.data.vertices.foreach_get('co',X);acc.append(X.reshape(-1,3).astype(float))
X=np.mean(acc,0);still=np.linalg.norm(acc[-1]-acc[0],axis=1).max();e,_,_=f.edges(T);X=X.copy();l0=np.linalg.norm(S[e[:,0]]-S[e[:,1]],axis=1);l1=np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1);q=l1/l0
D=f.unskin(X,*ws,end)-S;print(f'{time.time()-t0:.0f} s, {last} pictures. still moving by mm {still*1e3:.1f}. threads longer or shorter by %: median {np.median(np.abs(q-1))*100:.1f}, 99 of 100 below {np.percentile(np.abs(q-1),99)*100:.0f}. way from the rest shape, cm: mean {np.linalg.norm(D,axis=1).mean()*100:.1f}, most {np.linalg.norm(D,axis=1).max()*100:.1f}')
f.save(f'drape_{"legs_" if LEGS else ""}{b}_{pose}',X=X,D=D,BX=f.skin(B['P'],*wb,end),PX=f.skin(Q,*wp,end),T=T,BT=B['T'],PT=RP['T'])
