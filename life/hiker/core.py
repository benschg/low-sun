# What the other scripts share: turns, bones, figures, pictures of them. Space: metres, x to the right of the hiker, y ahead, z up.
import os,subprocess,numpy as np
W=os.environ.get('WORK','/tmp/life-hiker');HERE=os.path.dirname(os.path.abspath(__file__));BL=os.environ.get('BLENDER',os.path.expanduser('~/git/low-sun/.tools/blender/Blender.app/Contents/MacOS/Blender'))
def nz(v):v=np.asarray(v,float);return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def rot(axis,deg):
    """matrix that turns by deg round axis"""
    x,y,z=nz(axis);a=np.radians(deg);c,s=np.cos(a),np.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def m2q(R):
    R=np.asarray(R,float);t=np.stack([R[...,0,0]+R[...,1,1]+R[...,2,2],R[...,0,0]-R[...,1,1]-R[...,2,2],R[...,1,1]-R[...,0,0]-R[...,2,2],R[...,2,2]-R[...,0,0]-R[...,1,1]],-1);k=t.argmax(-1);s=np.sqrt(np.maximum(np.take_along_axis(t,k[...,None],-1)[...,0]+1,1e-12))*2
    a=(R[...,2,1]-R[...,1,2]),(R[...,0,2]-R[...,2,0]),(R[...,1,0]-R[...,0,1]);b=(R[...,0,1]+R[...,1,0]),(R[...,0,2]+R[...,2,0]),(R[...,1,2]+R[...,2,1])
    Q=np.stack([np.stack([s*s/4,a[0],a[1],a[2]],-1),np.stack([a[0],s*s/4,b[0],b[1]],-1),np.stack([a[1],b[0],s*s/4,b[2]],-1),np.stack([a[2],b[1],b[2],s*s/4],-1)],-2)/s[...,None,None]
    q=np.take_along_axis(Q,k[...,None,None].repeat(4,-1),-2)[...,0,:];return q/np.linalg.norm(q,axis=-1,keepdims=True)
def q2m(q):
    q=np.asarray(q,float);q=q/np.linalg.norm(q,axis=-1,keepdims=True);w,x,y,z=np.moveaxis(q,-1,0)
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def slerp(a,b,t):
    a=np.asarray(a,float);b=np.asarray(b,float);t=np.asarray(t,float)[...,None];d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);d=np.clip(np.abs(d),0,1);h=np.arccos(d);s=np.sin(h);k=s<1e-5
    r=np.where(k,a*(1-t)+b*t,(np.sin((1-t)*h)*a+np.sin(t*h)*b)/np.where(k,1,s));return r/np.linalg.norm(r,axis=-1,keepdims=True)
def between(a,b):
    """matrix of the shortest turn from direction a to b"""
    a,b=nz(a),nz(b);v=np.cross(a,b);s=np.linalg.norm(v);c=a@b
    if s<1e-9:return np.eye(3) if c>0 else rot(np.cross(a,[1,0,0]) if abs(a[0])<.9 else np.cross(a,[0,1,0]),180)
    return rot(v/s,np.degrees(np.arctan2(s,c)))
class Rig:
    """the 80 bones of a Rocketbox figure; a pose is: R turns of the bones in space (80 x 3 x 3), place of the pelvis"""
    def __init__(s,f):
        d=np.load(f);s.names=[str(x).replace('Bip01 ','') for x in d['bones']];s.i={n:k for k,n in enumerate(s.names)};s.par=[int(x) for x in d['parent']];M=d['rest'].astype(float);s.J=M[:,:3,3];s.R0=M[:,:3,:3]/np.cbrt(np.linalg.det(M[:,:3,:3]))[:,None,None]
        s.off=np.array([s.R0[p].T@(s.J[k]-s.J[p]) if p>=0 else np.zeros(3) for k,p in enumerate(s.par)])
        s.kids=[[k for k in range(len(s.par)) if s.par[k]==p] for p in range(len(s.par))]
    def fk(s,R,root):
        t=np.zeros((len(R),3))
        for k,p in enumerate(s.par):t[k]=root if p<0 else t[p]+R[p]@s.off[k]
        return t
    def below(s,n):
        o=[];q=[s.i[n]]
        while q:k=q.pop();o.append(k);q+=s.kids[k]
        return o
def motion(n):
    """turns of the bones in space (frames x 80 x 3 x 3) and places, of a motion of the library"""
    d=np.load(f'{W}/mo/{n}.npz');b=[str(x).replace('Bip01 ','') for x in d['bones']];M=d['M'].astype(float);s=np.cbrt(np.linalg.det(M[:,:,:3,:3]));return b,M[:,:,:3,:3]/s[:,:,None,None],M[:,:,:3,3]
def look(figs,out,cam,size,sun=(.8,.35,.42),spp=24):
    """figs: list of (P,T,UV,N,colour picture or '',relief or '')"""
    d=dict(cam=np.array([*cam[0],*cam[1],cam[2]],float),size=np.array(size),sun=np.array(sun,float),spp=spp)
    for i,f in enumerate(figs):d.update({f'P{i}':f[0],f'T{i}':f[1],f'UV{i}':f[2],f'N{i}':f[3],f'tex{i}':f[4],f'nor{i}':f[5]})
    np.savez(out+'.npz',**d);return out
def shoot(outs):
    a=[]
    for o in outs:a+=[o+'.npz',o+'.png']
    r=subprocess.run([BL,'-b','--factory-startup','-Y','-P',HERE+'/look.py','--',*a],stdin=subprocess.DEVNULL,capture_output=True,text=True)
    for o in outs:
        os.remove(o+'.npz')
        if not os.path.exists(o+'.png'):print(r.stdout[-3000:],r.stderr[-3000:])
