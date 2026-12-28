# The three meshes of a hiker, near, from about 10 m, from about 40 m: blender -b --factory-startup -Y -P lod.py -- <in.npz> <out.npz>
# Edges are folded together region by region, each with its own number of triangles (PLAN), so that face, hands, hat and outline keep theirs. What lies on the skin loses its underside. The direction of the surface is taken from the fine mesh. From the second step on the hands are mittens and the poles three-sided sticks; the third has neither fingers nor poles.
import bpy,bmesh,sys,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];d=np.load(a[0]);P,N,UV,B,w,T,tag=(d[k] for k in('P','N','UV','B','w','T','tag'));PIC=d['pic'].astype(float);names=[str(x) for x in d['bones']];nb=len(names);nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
TOTAL=(6000,1500,400)
PLAN=[dict(face=720,skull=480,hands=800,bag=250,band=170,bottle=56,net=60,pocket=44,strap=430,web=360,belt=80,brim=230,crown=180,lid=130,pole=76,scarf=170,stretch=16,chest=90,glasses=56,bill=90),
 dict(skull=400,bag=74,band=40,bottle=14,net=14,pocket=0,strap=84,web=44,belt=20,crown=44,lid=36,scarf=40,stretch=0,chest=24,glasses=0,bill=16),
 dict(skull=74,bag=30,band=14,bottle=0,net=0,pocket=0,strap=22,web=0,belt=0,crown=16,lid=14,scarf=10,stretch=0,glasses=0,bill=4)]
dom=B[np.arange(len(P)),w.argmax(1)];hand=np.array([any(q in n for q in('Hand','Thumb','Index','Finger')) for n in names])[dom];side=np.array([n[0] for n in names])[dom]
hz=P[tag=='head'];eye=P[np.isin(dom,[i for i,n in enumerate(names) if n in('Lid','Brow','Jaw')])&(tag=='head')];lo,hi=eye.min(0)-.012,eye.max(0)+.012
reg=np.where(np.isin(tag,['body','head']),'body',tag).astype('<U8');reg[tag=='head']='skull';reg[(tag=='head')&((P>lo)&(P<hi)).all(1)&(N[:,1]>-.2)]='face';reg[hand&np.isin(tag,['body','head'])]='hands'
def hidden(T):
    """the underside of what lies on the body"""
    c=P[T].mean(1);n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ax=np.array([0,P[tag=='body'][:,1].mean(),0]);o=nz((c-ax)*[1,1,0]);s=np.isin(tag[T[:,0]],['strap','belt']);return s&((nz(n)*o).sum(1)<-.45)&(c[:,2]<P[tag=='strap'][:,2].max()-.07)&((c[:,2]>P[tag=='strap'][:,2].min()+.08)|(tag[T[:,0]]=='belt'))   # both ends of the shoulder straps stay whole
def weld(T):
    """points that lie on one place become one, so that nothing opens along the seams of the picture"""
    gear=~np.isin(tag,['body','head','chest','glasses']);_,gi=np.unique(tag,return_inverse=True);key=np.concatenate([np.round(P*2e4).astype(np.int64),(gi*gear)[:,None]],1);_,f,i=np.unique(key,axis=0,return_index=True,return_inverse=True);i=i.ravel();Q=i[T];ok=(Q[:,0]!=Q[:,1])&(Q[:,1]!=Q[:,2])&(Q[:,0]!=Q[:,2]);return f,T[ok],Q[ok]
def groups(o,M):
    for k in range(M.shape[1]):o.vertex_groups.new(name=str(k))
    for v,k in zip(*np.nonzero(M)):o.vertex_groups[int(k)].add([int(v)],float(M[v,k]),'REPLACE')
def fold(l,want,plan,keep):
    f,Tw,Q=weld(T[keep]);R=np.unique(reg);rn={r:k for k,r in enumerate(R)};M=np.zeros((len(f),nb+len(R)+1));np.put_along_axis(M,B[f],w[f],1);M[np.arange(len(f)),nb+np.array([rn[r] for r in reg[f]])]=1
    me=bpy.data.meshes.new('m');me.from_pydata(P[f].tolist(),[],Q.tolist());me.uv_layers.new().data.foreach_set('uv',UV[Tw].astype(np.float32).ravel());o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);groups(o,M)
    def count():
        me=o.data;n=len(me.vertices);W=np.zeros((n,nb+len(R)+1))
        for v in me.vertices:
            for g in v.groups:W[v.index,g.group]=g.weight
        me.calc_loop_triangles();C=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',C);C=C.reshape(-1,3);own=W[:,nb:nb+len(R)].argmax(1);return W,C,own
    def seam():
        me=o.data;L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);V=np.empty(len(L)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',V);V=V.reshape(-1,2);a=np.full((len(me.vertices),2),9.);b=-a;np.minimum.at(a,L,V);np.maximum.at(b,L,V);
        c=PIC[np.clip((V[:,1]*len(PIC)).astype(int),0,len(PIC)-1),np.clip((V[:,0]*len(PIC)).astype(int),0,len(PIC)-1)]/255.;lo=np.full((len(a),3),9.);hi=-lo;np.minimum.at(lo,L,c);np.maximum.at(hi,L,c);return (b-a).max(1)>2e-4,(hi-lo).max(1)>.16   # on a seam; and where skin meets cloth
    order=[r for r in R if r!='body' and plan.get(r)]+['body','body']
    for r in order:
        W,C,own=count();on=own==rn[r];n=int(on[C].all(1).sum());t=plan[r]*(2 if r=='pole' and len({s for s in side[tag=='pole']})==2 else 1) if r!='body' else want-(len(C)-n)
        if n<=t:continue
        g=o.vertex_groups[nb+len(R)];g.remove(list(range(len(o.data.vertices))));sm,edge=seam();sm&=r in('body','hands','skull','face','chest');on=on&~(edge&(l==0)&(r=='body'));g.add([int(q) for q in np.flatnonzero(on&~sm)],1.,'REPLACE');g.add([int(q) for q in np.flatnonzero(on&sm)],.5,'REPLACE')
        m=o.modifiers.new('d','DECIMATE');m.ratio=(len(C)-(n-t))/len(C);m.use_collapse_triangulate=True;m.vertex_group=g.name;m.vertex_group_factor=2.5e-4 if l<2 else 1e-6
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());new=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get());o.modifiers.clear();o.data=new;bpy.context.view_layer.update()
    W,C,own=count();me=o.data;n=len(me.vertices);X=np.empty(n*3,np.float32);me.vertices.foreach_get('co',X);X=X.reshape(-1,3);V=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',V);V=V.reshape(-1,2);L=np.empty(len(C)*3,np.int32);me.loop_triangles.foreach_get('loops',L);nn=np.empty(n*3,np.float32);me.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3).copy()
    for q in R:   # the direction of the fine surface
        t=T[reg[T[:,0]]==q];v=np.flatnonzero(own==rn[q])
        if not len(t) or not len(v):continue
        tree=BVHTree.FromPolygons(P.tolist(),t.tolist())
        for k in v:
            p,_,i,_=tree.find_nearest(Vector(X[k].tolist()))
            if i is None:continue
            A=P[t[i]];e1,e2=A[1]-A[0],A[2]-A[0];s=np.linalg.lstsq(np.stack([e1,e2],1),np.array(p)-A[0],rcond=None)[0];b=np.clip([1-s.sum(),*s],0,1);fine=nz((N[t[i]]*b[:,None]).sum(0))
            if fine@nn[k]>.35:nn[k]=fine
    X=X+nn*np.where(np.isin(R[own],['belt','web'] if l==0 else ['band','crown','strap','web','belt','lid','scarf']),(.0025,.004,.008)[l],0)[:,None]   # the coarser body must not come through
    k=np.concatenate([C.reshape(-1,1),np.round(V[L]*4096).astype(int)],1);_,g,i=np.unique(k,axis=0,return_index=True,return_inverse=True);v=C.reshape(-1)[g];W=W[:,:nb];j=np.argsort(-W[v],1,kind='stable')[:,:4];x=np.take_along_axis(W[v],j,1);x/=np.maximum(x.sum(1,keepdims=True),1e-9);bpy.data.objects.remove(o)
    Nn=nn[v].copy();U=V[L][g];Tt=i.ravel().reshape(-1,3);Y=X[v];fn=np.zeros_like(Nn);fc=np.cross(Y[Tt[:,1]]-Y[Tt[:,0]],Y[Tt[:,2]]-Y[Tt[:,0]])
    for q in range(3):np.add.at(fn,Tt[:,q],fc)
    fn=nz(fn)
    # at a neckline or cuff the nearest surface may be the wrong one, the inside of the cloth: where the place in the picture leads to a spot close by, that one counts
    t=T[np.isin(tag[T],['body','head','chest']).all(1)];tree=BVHTree.FromPolygons(np.concatenate([UV,0*UV[:,:1]],1).tolist(),t.tolist())
    for k in np.flatnonzero(np.isin(R[own[v]],['body','face','skull','hands','chest'])):
        _,_,hit,_=tree.find_nearest(Vector((*U[k].tolist(),0)))
        if hit is None:continue
        A=UV[t[hit]];s=np.linalg.lstsq(np.stack([A[1]-A[0],A[2]-A[0]],1),U[k]-A[0],rcond=None)[0];b=np.clip([1-s.sum(),*s],0,1);b/=b.sum()
        if np.linalg.norm(b@P[t[hit]]-X[v[k]])<.03 and nz(b@N[t[hit]])@fn[k]>.5:Nn[k]=nz(b@N[t[hit]])
    bad=(Nn*fn).sum(1)<.3;Nn[bad]=fn[bad]   # never against the triangles it belongs to
    print({q:int((own[C]==rn[q]).all(1).sum()) for q in R});return [X[v],Nn,U,j,x,i.ravel().reshape(-1,3)]
def blob(m,want):
    """a closed skin round some points of a hand, with a small even patch of its picture"""
    bm=bmesh.new()
    for p in P[m]:bm.verts.new(p.tolist())
    bmesh.ops.convex_hull(bm,input=bm.verts[:]);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');me=bpy.data.meshes.new('h');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o)
    q=o.modifiers.new('d','DECIMATE');q.ratio=min(1,want/len(me.polygons));q.use_collapse_triangulate=True;me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me.calc_loop_triangles();X=np.array([v.co for v in me.vertices]);n=np.array([v.normal for v in me.vertices]);C=np.array([t.vertices for t in me.loop_triangles])
    src=np.flatnonzero(m);near=src[np.linalg.norm(P[src][None]-X[:,None],axis=2).argmin(1)];c=P[src].mean(0);spot=src[(np.linalg.norm(P[src]-c,axis=1)-.05*(N[src]*nz(c*[1,0,0])).sum(1)).argmin()];ex=np.linalg.svd(X-X.mean(0),full_matrices=False)[2][:2];uv=UV[spot]+(X-X.mean(0))@ex.T*(4/1024/.1);return [X,n,uv,B[near],w[near],C]
def stick(m):
    """a pole with three sides"""
    s=np.flatnonzero(m);c=P[s].mean(0);ax=np.linalg.svd(P[s]-c,full_matrices=False)[2][0];ax=ax*np.sign(-ax[2] if abs(ax[2])>.2 else 1);h=(P[s]-c)@ax;e=nz(np.cross(ax,[1,0,.1]));g=np.cross(ax,e);cols=np.unique(np.round(UV[s,0]*1024).astype(int));A,Z=s[h.argmin()],s[h.argmax()];core=c-ax*0;mid=P[s][np.abs(h)<np.ptp(h)*.3]
    if len(mid)>5:core=mid.mean(0)
    u=[cols[0]/1024,cols[-1]/1024];X,n,uv=[],[],[]
    for y,r,t in((h.min(),.0125,UV[A,1]),(h.max()-.002,.0065,UV[Z,1])):
        for k in range(4):f=2*np.pi*(k%3)/3;q=e*np.cos(f)+g*np.sin(f);X.append(core+ax*(y-(core-c)@ax)+q*r);n.append(q);uv.append([u[0]+(u[1]-u[0])*k/3,t])
    C=[]
    for k in range(3):C+=[[k,k+1,k+5],[k,k+5,k+4]]
    X=np.array(X);C=np.array(C);o=np.cross(X[C[0,1]]-X[C[0,0]],X[C[0,2]]-X[C[0,0]])@(np.array(n)[0]+np.array(n)[1]);C=C if o>0 else C[:,::-1];return [X,np.array(n),np.array(uv),np.repeat(B[s[:1]],8,0),np.repeat(w[s[:1]],8,0),C]
def brim(n):
    """the brim of a hat: a ring of n pieces, above and below, out of the points of the fine one"""
    ids=[];C=[];nn=[];c=P[tag=='brim'].mean(0)
    for up in(1,-1):   # each has its own place in the picture
        s=np.flatnonzero((tag=='brim')&(N[:,2]*up>0));q=np.round(UV[s]*8192).astype(int);us,vs=np.unique(q[:,0]),np.unique(q[:,1]);at={(a,b):i for i,(a,b) in zip(s,q)};rad=[np.mean([np.hypot(*(P[at[u,v]]-c)[:2]) for u in us if (u,v) in at]) for v in vs];k=len(ids);cols=np.round(np.linspace(0,len(us)-1,n+1)).astype(int)
        for r in(int(np.argmin(rad)),int(np.argmax(rad))):ids+=[at[us[a],vs[r]] for a in cols]
        t=np.array([[k+j,k+j+1,k+n+2+j] for j in range(n)]+[[k+j,k+n+2+j,k+n+1+j] for j in range(n)]);X=P[ids];f=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]])[:,2].sum();C.append(t if f*up>0 else t[:,::-1])
    ids=np.array(ids);return [P[ids],N[ids],UV[ids],B[ids],w[ids],np.concatenate(C)]
out={}
for l,(want,plan) in enumerate(zip(TOTAL,PLAN)):
    if l:reg[reg=='face']='skull'   # one region: a border between two regions cannot be folded
    if l==2:reg[np.isin(reg,['chest'])]='body'
    gone=[r for r in np.unique(reg) if plan.get(r,1 if r=='body' else 0)==0];extra=[]
    if l:
        for s in'LR':
            m=(reg=='hands')&(side==s);th=np.array(['Thumb' in n for n in names])[dom]
            if l==1:extra+=[blob(m&~th,26)]+([blob(m&th,10)] if (m&th).sum()>8 else [])
            else:extra.append(blob(m,10))
            if l==1 and ((tag=='pole')&(side==s)).any():extra.append(stick((tag=='pole')&(side==s)))
        if (tag=='brim').any():extra.append(brim(11 if l==1 else 8))
        gone+=['hands','pole','brim']
    keep=~np.isin(reg[T],gone).all(1)&~hidden(T);parts=[fold(l,want-sum(len(e[5]) for e in extra),plan,keep)]+extra;k=0;Tt=[]
    for q in parts:Tt.append(q[5]+k);k+=len(q[0])
    for i,n in enumerate(('P','N','UV','B','w')):out[f'{n}{l}']=np.concatenate([np.asarray(q[i],float if n!='B' else int) for q in parts])
    out[f'T{l}']=np.concatenate(Tt);print('step',l,len(out[f'T{l}']),'triangles',len(out[f'P{l}']),'points')
np.savez(a[1],**out)
