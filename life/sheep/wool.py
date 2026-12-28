# The fleece as real geometry: some thousand locks laid over the smooth body like shingles, each with its own length, lie and strands. Runs in Blender: -P wool.py -- <work folder>
import warnings;warnings.simplefilter('ignore')
import bpy,sys,numpy as np,time
sys.path.insert(0,__file__.rsplit('/',1)[0]);import shape as S
W=sys.argv[sys.argv.index('--')+1];R=np.random.default_rng(7);t0=time.time()
def noise(p,f,seed=0):
    """smooth noise in space, -1 to 1"""
    p=p*f+seed*17.3+100;i=np.floor(p).astype(np.int64);u=p-i;u=u*u*(3-2*u);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=((i[:,0]+a)*73856093^(i[:,1]+b)*19349663^(i[:,2]+c)*83492791)&0x7fffffff;h=(h*1103515245+12345)&0x7fffffff;h=(h^(h>>13))*1274126177&0x7fffffff
                o=o+(h/0x7fffffff*2-1)*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return o
def fine(p,q,lv,smooth=3):
    m=bpy.data.meshes.new('m');m.from_pydata(p.tolist(),[],q.tolist());o=bpy.data.objects.new('o',m);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    a=o.modifiers.new('s','SMOOTH');a.factor=.5;a.iterations=smooth;b=o.modifiers.new('u','SUBSURF');b.levels=lv;b.subdivision_type='CATMULL_CLARK'
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();n=len(e.vertices);P=np.zeros(n*3);e.vertices.foreach_get('co',P);N=np.zeros(n*3);e.vertices.foreach_get('normal',N);Q=np.zeros(len(e.loops),int);e.loops.foreach_get('vertex_index',Q);bpy.data.objects.remove(o);return P.reshape(-1,3),N.reshape(-1,3),Q.reshape(-1,4)
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lie(p,n):
    """which way the wool falls"""
    h=S.tohead(p);cap=ss(-.045,.0,h[:,1])*ss(-.03,.01,h[:,2]);d=np.stack([np.sign(p[:,0])*(.25+1.0*ss(.5,1,n[:,2])),np.full(len(p),-.35),np.full(len(p),-1.)],1)
    neck=ss(.25,.36,p[:,1]);d[:,1]+=neck*.1;f=np.stack([np.sign(p[:,0])*.5,np.ones(len(p)),np.full(len(p),-.35)],1);d=d*(1-cap[:,None])+f*cap[:,None]*1.2
    d+=.9*np.stack([noise(p,9,s) for s in(1,2,3)],1);d-=(d*n).sum(1)[:,None]*n;return unit(d)
def places(p,n):
    """how high the wool stands by place: low on the head and at the cuffs, deeper below, on breast and breeches"""
    x,y,z=p.T;h=S.tohead(p);cap=ss(-.045,.045,h[:,1])*(1-ss(.0,.03,S.onhead(h.astype(np.float32))));cuff=ss(.36,.30,z);return (1+.35*ss(.70,.42,z)+.20*ss(.2,.8,-n[:,2]))*(1-.62*cap)*(1-.25*cuff),1-.42*cap-.15*cuff
def seeds(P,r,most):
    """points spread evenly, no two nearer than r (a number for each point)"""
    k=R.permutation(len(P))[:most];acc=[];cell={}
    for i in k:
        c=P[i];q=r[i];a,b,d=(int(v/.05+100) for v in c);ok=True
        for e in((x,y,z) for x in(-1,0,1) for y in(-1,0,1) for z in(-1,0,1)):
            for g in cell.get((a+e[0],b+e[1],d+e[2]),()):
                if (g[0]-c[0])**2+(g[1]-c[1])**2+(g[2]-c[2])**2<q*q:ok=False;break
            if not ok:break
        if ok:cell.setdefault((a,b,d),[]).append(c);acc.append(i)
    return acc
def domes(P,N,wide,long,high,soft,space,most=60000,strand=0.):
    """round soft locks side by side: each a dome, longer the way the wool falls, melting into its neighbours; gives height, a number of the lock on top, and the push towards its tip"""
    f,sz=places(P,N);G=lie(P,N);n=len(P);acc=seeds(P,wide*2*space*sz,most);BX=max(.012,wide*1.5);b=np.floor(P/BX).astype(int);b-=b.min(0)-2;dim=b.max(0)+3;kk=b[:,0]*dim[1]*dim[2]+b[:,1]*dim[2]+b[:,2];o=np.argsort(kk);ks=kk[o];m_=2 if long*1.4>BX else 1;off=np.array([(x*dim[1]+y)*dim[2] for x in range(-m_,m_+1) for y in range(-m_,m_+1)])
    E=np.ones(n);best=np.zeros(n);I=np.zeros(n,int);K=np.zeros((n,3))
    for j,i in enumerate(acc):
        a=np.searchsorted(ks,kk[i]+off-m_);e=np.searchsorted(ks,kk[i]+off+m_,'right');v=np.concatenate([o[x:y] for x,y in zip(a,e)]);nn=N[i];g=G[i]+.45*R.normal(size=3);g-=g@nn*nn;g/=np.linalg.norm(g);s=np.cross(nn,g);q=P[v]-P[i];s_=sz[i]
        w=wide*s_*R.uniform(.80,1.30);l=long*s_*R.uniform(.80,1.30);h=high*f[i]*R.uniform(.60,1.25);u=q@g;x=q@s+R.normal()*6*u*u/s_;y=u/l+.10;r2=(x/w*(1+.35*y))**2+y*y;m=(r2<1)&(np.abs(q@nn)<.03)&(N[v]@nn>.1)
        if not m.any():continue
        v,r2,x,u,y=v[m],r2[m],x[m],u[m],y[m];z=h*(1-r2)**1.15*(1+.30*y)
        if strand:ph=R.uniform(0,6.3);z=z*(1+strand*np.cos(x/w*5.2+ph+1.3*np.sin(u/l*3+ph)))
        E[v]+=np.exp(z/soft)-1;t=z>best[v];v=v[t];best[v]=z[t];I[v]=j;K[v]=g*(z[t]*(.35+.4*y[t]))[:,None]
    print('WOOL locks',len(acc),'%.0f s'%(time.time()-t0));return np.log(E)*soft,I,K
def dress(P,N,tail):
    """the body under the strands: slimmer by their length, with soft lumps for the outline and low round locks for whoever draws no strands"""
    A,_,KA=domes(P,N,.034,.046,.0085,.0030,.62,20000);B,I,KB=domes(P,N,.0120,.0160,.0050,.0014,.60,60000,.10)
    h=S.tohead(P);cap=ss(-.03,.02,h[:,1])*(1-ss(.0,.03,S.onhead(h)));L=S.woollen(P,tail);big=(noise(P,10,5)*.0060+noise(P,20,6)*.0030)*(1-.8*cap)
    Q=P+N*(A+B-.0065-.0145*L/24+big)[:,None]+KA+KB*.5-np.array([0,0,1.])*(ss(.35,.29,P[:,2])*(.010*noise(P,40,8)+.003))[:,None];return Q,dict(depth=np.clip(B/.0050,0,1),tip=np.clip(A/.010,0,1),lock=I,rest=P)
def smooth(p,q,k):
    for _ in range(k):
        s=np.zeros_like(p);c=np.zeros(len(p))
        for a in range(4):
            for b in((a+1)%4,(a+3)%4):s+=np.stack([np.bincount(q[:,a],p[q[:,b],i],len(p)) for i in range(3)],1);c+=np.bincount(q[:,a],minlength=len(p))
        p=.5*p+.5*s/c[:,None]
    return p
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True);Z=np.load(W+'/shape.npz');out={}
    for k,lv,sp in(('fleece',2,.74),('tail',2,.70)):
        P,N,Q=fine(Z[k+'_p'],Z[k+'_q'],lv);P,A=dress(P,N,k=='tail');assert S.volume(P,Q)>0;P=smooth(P,Q,2);out.update({k+'_p':P.astype(np.float32),k+'_q':Q.astype(np.int32),**{k+'_'+a:b for a,b in A.items()}});print(k,len(P),'%.0f s'%(time.time()-t0))
    np.savez(W+'/wool.npz',**out)
