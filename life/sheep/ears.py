# The ears: a leaf rolled to a trumpet at its root. grid(nu,nv) gives points, faces and the place on the leaf (u along, v across, side) in the frame of the head, right ear
import numpy as np
L=.128
def leaf(u,v):
    """u 0..1 root to tip, v -1..1 across. the hollow side looks ahead and down"""
    w=.0305*np.interp(u,[0,.10,.25,.45,.65,.82,.93,1],[.52,.62,.88,1.0,.93,.66,.38,.06]);roll=np.interp(u,[0,.15,.4,.7,1],[2.35,1.95,1.25,.80,.45]);a=v*roll;r=w/np.maximum(np.sin(np.minimum(roll,1.5)),.3)/1.05
    y=r*np.sin(a);z=r*(1-np.cos(a));x=L*u
    droop=-.022*u**1.7;return np.stack([x,y,z-.004],-1),droop
def grid(nu,nv,thick=.0022):
    u=np.linspace(0,1,nu)**.92;v=np.linspace(-1,1,nv);U,Vv=np.meshgrid(u,v,indexing='ij');p,dr=leaf(U,Vv);e=1e-3;du=leaf(np.clip(U+e,0,1),Vv)[0]-leaf(np.clip(U-e,0,1),Vv)[0];dv=leaf(U,Vv+e)[0]-leaf(U,Vv-e)[0];n=np.cross(du,dv);n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12)
    t=thick*(1-.8*np.abs(Vv)**4)*(1-.6*U**4);A=p+n*t[...,None]*.5;B=p-n*t[...,None]*.5
    P=np.concatenate([A.reshape(-1,3),B.reshape(-1,3)]);D=np.concatenate([dr.ravel()]*2);uv=np.concatenate([np.stack([U,Vv,np.ones_like(U)],-1).reshape(-1,3),np.stack([U,Vv,-np.ones_like(U)],-1).reshape(-1,3)]);k=nu*nv;F=[]
    for i in range(nu-1):
        for j in range(nv-1):a,b,c,d=i*nv+j,(i+1)*nv+j,(i+1)*nv+j+1,i*nv+j+1;F+=[(a,b,c,d),(k+a,k+d,k+c,k+b)]
        for j in(0,nv-1):a,b=i*nv+j,(i+1)*nv+j;F.append((a,k+a,k+b,b) if j==0 else (a,b,k+b,k+a))
    for j in range(nv-1):a,b=(nu-1)*nv+j,(nu-1)*nv+j+1;F.append((a,k+a,k+b,b))
    # set on the head: along +x, out, a little back and down; the hollow turned ahead and down
    ax=np.array([.93,-.24,-.13]);ax/=np.linalg.norm(ax);zz=np.array([.10,.80,-.42]);zz-=zz@ax*ax;zz/=np.linalg.norm(zz);yy=np.cross(zz,ax);R=np.stack([ax,yy,zz]);root=np.array([.0430,.012,.0215])
    return P@R+root+np.stack([0*D,.35*D,D],1)*1.0,F,uv
