# sheet 6 of the trees with the new sprays in it, and pictures of the whole trees as they look from three sides, taken from their finest version
import numpy as np,json,math
from PIL import Image
B='/tmp/bak6/assets-kueblis/';OUT='/home/claude/site/assets-kueblis/';D='/home/claude/leaf/'
C=np.asarray(Image.open(B+'ta_6.webp').convert('RGBA')).astype(np.float32).copy();N=np.asarray(Image.open(B+'tn_6.jpg').convert('RGB')).astype(np.float32).copy();J=json.load(open(D+'cells.json'))
def paste(c,col,nor,A):
    x0,y0,x1,y1=c;C[y0:y1,x0:x1,:3]=col;C[y0:y1,x0:x1,3]=A*255;N[y0:y1,x0:x1]=nor
C[1682:,436:1930,3]=0;C[1682:,436:1930,:3]=(65,80,46);N[1682:,436:1930]=(128,128,115);C[1804:,0:1930,3]=0;C[1804:,0:1930,:3]=(65,80,46);N[1804:,0:1930]=(128,128,115)
for q,k in zip(J['spray'],(0,1)):
    z=np.load(D+f'spray{k}.npz');v,A=z['v'],z['A'];g=4;C[q[1]-g:q[3]+g,q[0]-g:q[2]+g,:3]=v[...,:3].mean((0,1));paste(q,v[...,:3],v[...,3:],A)
# smaller copies to take the colours from
def half(a):return (a[0::2,0::2]+a[1::2,0::2]+a[0::2,1::2]+a[1::2,1::2])/4
MC=[C.copy()];MN=[N.copy()];MC[0][...,:3]*=C[...,3:]/255
for _ in range(5):MC.append(half(MC[-1]));MN.append(half(MN[-1]))
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
BARK={8:(92,74,60),12:(112,98,82)}
def view(name,ang,wide,high,w,h,SS=4):
    V=np.fromfile(D+name+'.v',np.float32).reshape(-1,10);I=np.fromfile(D+name+'.i',np.uint32).reshape(-1,3);c=np.array([math.cos(ang),math.sin(ang),0.]);up=np.array([0,0,1.]);n=np.cross(c,up)   # n: towards whoever looks
    W,H=w*SS,h*SS;X=(V[:,:3]@c/wide+1)/2*W;Y=(1-V[:,2]/high)*H;Z=V[:,:3]@n;zb=np.full((H,W),-1e9);col=np.zeros((H,W,3));nor=np.zeros((H,W,3));ao=np.zeros((H,W));cov=np.zeros((H,W),bool)
    for t in I:
        x,y,z=X[t],Y[t],Z[t];x0,x1=max(0,int(np.floor(x.min()))),min(W,int(np.ceil(x.max()))+1);y0,y1=max(0,int(np.floor(y.min()))),min(H,int(np.ceil(y.max()))+1)
        if x1<=x0 or y1<=y0:continue
        d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-6:continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);b1=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;b2=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;b0=1-b1-b2;m=(b0>=0)&(b1>=0)&(b2>=0)
        if not m.any():continue
        b=np.stack([b0[m],b1[m],b2[m]],1);yy,xx=np.nonzero(m);yy+=y0;xx+=x0;zz=b@z;k=zz>zb[yy,xx]
        if not k.any():continue
        b,yy,xx,zz=b[k],yy[k],xx[k],zz[k];T=V[t];nv=nrm(b@T[:,3:6]);a=b@T[:,6:10];kind=T[0,8]
        if kind>19.4:
            c_=np.broadcast_to(np.array(BARK.get(int(kind-19.5),(100,85,70)),float),(len(b),3));S=nv*np.sign((nv@n)[:,None]+1e-9);o=np.clip(a[:,3]*1.5,.3,1.)*.7
        else:
            e1,e2=T[1,:3]-T[0,:3],T[2,:3]-T[0,:3];u1,u2=T[1,6:8]-T[0,6:8],T[2,6:8]-T[0,6:8];dt=u1[0]*u2[1]-u1[1]*u2[0]
            if abs(dt)<1e-12:continue
            U=(e1*u2[1]-e2*u1[1])/dt;Vv=(e2*u1[0]-e1*u2[0])/dt;px=max(np.hypot(*u1),np.hypot(*u2))*2048/max(np.hypot(x[1]-x[0],y[1]-y[0]),1e-3);L=int(np.clip(round(math.log2(max(px,1))),0,5));G=nrm(np.cross(e1,e2))
            if abs(G@n)<.16:continue
            s=2048>>L;iy=np.clip((a[:,1]*s).astype(int),0,s-1);ix=np.clip((a[:,0]*s).astype(int),0,s-1);tx=MC[L][iy,ix];A=tx[:,3]/255;k=A*np.interp(abs(G@n),(.14,.42),(0,1))>.36
            if not k.any():continue
            yy,xx,zz,tx,A,iy,ix,nv,a=yy[k],xx[k],zz[k],tx[k],A[k],iy[k],ix[k],nv[k],a[k];c_=tx[:,:3]/A[:,None];q=MN[L][iy,ix]/255;xy=q[:,:2]*2-1;U=U/np.linalg.norm(U);Wv=-Vv/np.linalg.norm(Vv);NN=nrm(U*xy[:,:1]+Wv*xy[:,1:2]+nrm(np.cross(U,Wv))*np.sqrt(np.maximum(1-(xy**2).sum(1),.04))[:,None]);NN*=np.where(NN@n<0,-1,1)[:,None]
            S=nrm(NN*.62+nv*.55);o=q[:,2]*(a[:,3] if name in'AB' else 1.)
        zb[yy,xx]=zz;col[yy,xx]=c_;nor[yy,xx]=np.stack([S@c,S@up,S@n],1);ao[yy,xx]=o;cov[yy,xx]=True
    # what lies behind the front of the crown is darker
    f=zb.copy();f[~cov]=-1e9;pad=int(W*.03)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    g=f[::SS,::SS];r=4;q=np.pad(g,r,constant_values=-1e9);mx=sw(q,(2*r+1,2*r+1)).reshape(*g.shape,-1);mx=np.sort(mx,-1)[...,-12];front=np.repeat(np.repeat(mx,SS,0),SS,1)[:H,:W]
    ao*=np.where(cov,np.clip(np.exp(-np.maximum(front-zb-.25,0)/(wide*.32)),.30,1),1)
    A=cov.reshape(h,SS,w,SS).mean((1,3));dn=lambda a:np.where(cov[...,None],a,0).reshape(h,SS,w,SS,-1).sum((1,3))/np.maximum(cov.reshape(h,SS,w,SS).sum((1,3)),1)[...,None]
    return dn(col),dn(nor),dn(ao[...,None])[...,0],A
from spray import bleed
shots=[]
for name,key in(('A','A'),('B','B'),('F0','F0'),('F1','F1'),('F2','F2')):
    q=J['cells'][key]
    for k,c in enumerate(q['c']):
        w,h=c[2]-c[0],c[3]-c[1];fir=key[0]=='F'
        if fir:w,h=h,w
        col,n,ao,A=view(name,k*math.pi/3+(.3 if fir else 0),q['wide'],q['high'],w,h);v=bleed(np.dstack([col,n,ao]),A,40);col,n,ao=v[...,:3],v[...,3:6],v[...,6]
        if fir:   # the spruces lie on their side: up is to the right, and to the right is down
            r=lambda a:np.swapaxes(a[::-1],0,1);col,n,ao,A=r(col),r(n),r(ao),r(A);nx,ny=n[...,1],-n[...,0]
        else:nx,ny=n[...,0],n[...,1]
        nor=np.dstack([127.5+127.5*nx,127.5+127.5*ny,np.clip(ao*255,0,255)]);x0,y0,x1,y1=c;g=2;C[y0-g:y1+g,x0-g:x1+g,:3]=col[A>.3].mean(0);N[y0-g:y1+g,x0-g:x1+g]=nor[A>.3].mean(0);paste(c,col,nor,A);shots.append((key,k,col,nor,A));print(key,k,'cover %.2f'%A.mean(),'ao %.2f'%ao[A>.5].mean(),'colour',col[A>.5].mean(0).round())
im=Image.fromarray(np.clip(C,0,255).astype(np.uint8),'RGBA');im.save(OUT+'ta_6.webp',quality=86,method=6,exact=True);Image.fromarray(np.clip(N,0,255).astype(np.uint8)).save(OUT+'tn_6.jpg',quality=88,subsampling=0)
bg=Image.new('RGBA',im.size,(90,130,190,255));bg.alpha_composite(im);bg.convert('RGB').crop((430,1100,1940,2048)).save('/tmp/sheet.png');Image.fromarray(np.clip(N,0,255).astype(np.uint8)).crop((430,1100,1940,2048)).save('/tmp/sheetn.png')
