# Puts one hiker together in the posture of the source: figure, changes of its pictures, gear, one atlas. python build.py a b c d  ->  $WORK/hiker_<x>.npz and hiker_<x>_c.png, _n.png
import sys,os,glob,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageFilter
from core import *
import mesh,gear
from mesh import *
from gear import hexc,sm,cloth,mix,bandm,fbm
SRC=W+'/../src';SIZE=1024
def img(s,k):return Image.open([f for f in glob.glob(f'{SRC}/{s}/*_{k}.tga') if 'glasses' not in f or 'glasses' in k][0]).convert('RGB')
def lum(a):return a@np.array([.3,.59,.11])
def dye(a,m,col,keep=1.,flat=0.,flatpx=60):
    """gives the cloth under mask m another colour and keeps its light and dark; flat: takes that much of the wide differences (washed places) away"""
    L=lum(a);l=np.median(L[m>.5]);r=L/l
    if flat:
        s=max(1,flatpx//8);h,w=L.shape;q=np.asarray(Image.fromarray((np.where(m>.5,L,l)*255).astype(np.uint8)).resize((w//s,h//s),1).filter(ImageFilter.GaussianBlur(8)).resize((w,h),2)).astype(float)/255;r=r*(l/np.maximum(q,.05))**flat
    r=1+(r-1)*keep;return mix(a,np.clip(np.asarray(col)*r[...,None],0,1),m)
def fill(a,box,frm):
    """lays plain cloth from box frm over box (both x0 y0 x1 y1 in pixels of 2048), soft at the edge, brightness fitted"""
    x0,y0,x1,y1=box;u0,v0=frm;w,h=x1-x0,y1-y0;p=a[v0:v0+h,u0:u0+w].copy();q=a[y0:y1,x0:x1];e=np.minimum(np.minimum(np.arange(w),np.arange(w)[::-1])[None],np.minimum(np.arange(h),np.arange(h)[::-1])[:,None]);m=np.clip(e/14,0,1);ring=(e<10);p=p*(np.median(q[ring],0)/np.maximum(np.median(p[ring],0),.01));a[y0:y1,x0:x1]=mix(q,np.clip(p,0,1),m)
class Fig:
    def __init__(s,n):
        d=np.load(f'{W}/{n}.npz');s.n=n;s.rig=Rig(f'{W}/{n}.npz');s.mats=[str(x).split('_')[-1] for x in d['mats']];s.names=[str(x).replace('Bip01 ','') for x in d['groups']];s.P,s.T,s.uv,s.N,s.mat,s.W=d['P'].astype(float),d['T'],d['TUV'].astype(float)*[1,-1]+[0,1],d['TN'].astype(float),d['mat'],d['W'].astype(float)/d['W'].sum(1,keepdims=True)
    def take(s,m,image):
        k=s.T[m].ravel();return dict(P=s.P[k],N=s.N[m].reshape(-1,3),uv=s.uv[m].reshape(-1,2),W=s.W[k],image=image,T=np.arange(len(k)).reshape(-1,3))
def weld(p):
    k=np.concatenate([np.round(p['P']*2e4),np.round(p['uv']*8192),np.round(nz(p['N'])*20)],1).astype(int);_,f,i=np.unique(k,axis=0,return_index=True,return_inverse=True);i=i.ravel();return dict(P=p['P'][f],N=p['N'][f],uv=p['uv'][f],W=p['W'][f],image=p['image'],T=i[p['T']])
# ---- the four ----
SKIN=lambda a:(a[...,0]>a[...,2]*1.22)&(a[...,0]>.45)
def pics_a(F):
    b=np.asarray(img('SF02','body_color')).astype(float)/255;L=lum(b);sat=b.max(-1)-b.min(-1);x,y=np.meshgrid(np.arange(2048),np.arange(2048))
    top=((sat<.075)&(x>560)&(x<1500)&(y<1680)).astype(float);top=np.asarray(Image.fromarray((top*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2)))/255.
    top=np.asarray(Image.fromarray((top*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.MinFilter(15)))/255.;b=dye(b,top,hexc('2b5a62'),.95)
    leg=((y>1040)&((x<700)|(x>1370))).astype(float);b=dye(b,leg,hexc('4a4a44'),1.0)
    m=mesh.grow(np.asarray(Image.fromarray((raster(F.uv[F.mat==0].reshape(-1,2),np.arange((F.mat==0).sum()*3).reshape(-1,3),F.P[F.T[F.mat==0].ravel()],1024,1024)[0][...,2]<.115).astype(np.uint8)*255).resize((2048,2048),0))>0,0);P_,M_=raster(F.uv[F.mat==0].reshape(-1,2),np.arange((F.mat==0).sum()*3).reshape(-1,3),F.P[F.T[F.mat==0].ravel()],1024,1024);up=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((2048,2048),0));Zs=up(P_[...,2]);Ms=up(M_*1.)>.5
    shoe=mesh.grow(Ms&(Zs<.13)&(sat<.12)&(y<700),8)&(y<700)&(((x>180)&(x<720))|((x>1340)&(x<1840)));L=lum(np.asarray(img('SF02','body_color'))/255.);up_=np.where((Zs>.0)&(Zs<.022)&Ms,0,1);c=np.where((L>.42)[...,None],hexc('5a4838')*(.45+.75*L)[...,None],hexc('26231f')*(.6+1.4*L)[...,None]);b=np.where(shoe[...,None],np.where((up_==0)[...,None],hexc('24221f')*np.ones_like(b),c),b);return dict(body=b,body_n=img('SF02','body_normal'),head=np.asarray(img('SF02','head_color'))/255.,head_n=img('SF02','head_normal'))
def pics_b(F,H):
    b=np.asarray(img('FA01','body_color')).astype(float)/255;x,y=np.meshgrid(np.arange(2048),np.arange(2048));n=np.asarray(img('FA01','body_normal')).astype(float)/255
    sh=((b[...,0]>b[...,1]*1.35)&(np.abs(b[...,1]-b[...,2])<.12)&(b[...,2]>b[...,1]*.92));sh=sh|((x>650)&(x<1410)&(y<960)&~((x>950)&(x<1090)&(y>930)));sh=sh&~((y>400)&(y<1100)&(((x>45)&(x<450))|((x>1600)&(x<2003)))&(b[...,1]>b[...,2]*1.05));sh=np.asarray(Image.fromarray((sh*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.5)))/255.
    b=dye(b,sh,hexc('a9b6bd'),1.15)
    leg=((y>1140)&((x<650)|(x>1385))).astype(float);b=dye(b,leg,hexc('6a6455'),.62,.9,44)
    for bx in((150,1300,275,1385),(1770,1300,1890,1385)):fr=(bx[0],1500);fill(b,bx,fr);n[bx[1]:bx[3],bx[0]:bx[2]]=mix(n[bx[1]:bx[3],bx[0]:bx[2]],n[1500:1500+bx[3]-bx[1],bx[0]:bx[2]],.8)
    shoe=((y<560)&(((x>380)&(x<680))|((x>1370)&(x<1680)))).astype(float);b=dye(b,shoe,hexc('5b4634'),1.);h=np.asarray(img('BF02','head_color'))/255.;return dict(body=b,body_n=Image.fromarray((n*255).astype(np.uint8)),head=h,head_n=img('BF02','head_normal'),chest=np.asarray(img('FA01','head_color'))/255.,chest_n=img('FA01','head_normal'))
def pics_c(F):return dict(body=np.asarray(img('MA05','body_color'))/255.,body_n=img('MA05','body_normal'),head=np.asarray(img('MA05','head_color'))/255.,head_n=img('MA05','head_normal'))
def pics_d(F):
    b=np.asarray(img('MA01','body_color')).astype(float)/255;k=F.mat==0;P_,m_=raster(F.uv[k].reshape(-1,2),np.arange(k.sum()*3).reshape(-1,3),F.P[F.T[k].ravel()],1024,1024);up=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((2048,2048),0));Z=up(P_[...,2]);M=up(m_*1.)>.5;x,y=np.meshgrid(np.arange(2048),np.arange(2048));sat=b.max(-1)-b.min(-1);n=np.asarray(img('MA01','body_normal')).astype(float)/255
    # grey wool socks up over the ankle
    sk=M&(Z<.215+.004*np.sin(x/9.))&(Z>.02)&SKIN(b);sk=mesh.grow(sk,6)&~((~SKIN(b))&M);s=sk.astype(float);rib=.5+.5*np.sin(x*2*np.pi/9);wool=cloth(hexc('8a8478'),x*.6,y*.6,4,.08)*(.86+.2*rib)[...,None];st=bandm((Z-.197)*1000,3.5,1.)+bandm((Z-.185)*1000,1.5,1.);wool=mix(wool,hexc('8c2f2b')*np.ones_like(b)*(.86+.2*rib)[...,None],np.clip(st,0,1));b=mix(b,wool,s)
    shoe=(mesh.grow(M&(Z<.2)&(sat<.10),8)&~mesh.grow(M&(Z>.22),2)&(sat<.12)&~sk).astype(float);L=lum(b);b=np.where((shoe>0)[...,None],np.where((L>.55)[...,None],hexc('55524c')*(L/.75)[...,None],hexc('6b5c45')*(L/.3)[...,None]*1.),b);return dict(body=np.clip(b,0,1),body_n=img('MA01','body_normal'),head=np.asarray(img('MA01','head_color'))/255.,head_n=img('MA01','head_normal'))
TONE=dict(a=.90,b=.90,c=.89,d=.88)   # the source is lit brightly; under the sun of the game skin and light cloth would burn out
def figure(w):
    if w=='b':
        F,H=Fig('FA01'),Fig('BF02');zc=F.P[F.T][...,2].mean(1);wh=H.W[:,H.names.index('Neck')][H.T].mean(1);hz=H.P[H.T][...,2].mean(1);hm=H.mat==H.mats.index('head');loose=np.isin
        cut=1.462;parts=[F.take(F.mat==0,'body'),F.take((F.mat==1)&(zc<cut+.012)&(F.P[F.T][...,1].min(1)>-.125),'chest'),H.take(hm&((hz>cut)|(H.W[:,H.names.index('Head')][H.T].mean(1)>.6)),'head')]
        assert F.names==H.names or sorted(F.names)==sorted(H.names)
        if F.names!=H.names:parts[2]['W']=parts[2]['W'][:,[H.names.index(q) for q in F.names]]
        g=H.mats.index('glasses');parts.append(H.take(H.mat==g,'glasses'));parts[3]['W']=parts[3]['W'][:,[H.names.index(q) for q in F.names]]
        return F,parts,pics_b(F,H)
    F=Fig(dict(a='SF02',c='MA05',d='MA01')[w]);return F,[F.take(F.mat==0,'body'),F.take(F.mat==1,'head')],dict(a=pics_a,c=pics_c,d=pics_d)[w](F)
def dress(w,B):
    if w=='a':
        g,i=gear.pack(B,1,hexc('d9992b'),hexc('2c2f33'),hexc('d8d3c4'),.93,seed=2,low=.03);return g+gear.headband(B,hexc('9c3b3a'),3),None
    if w=='b':
        g,i=gear.pack(B,2,hexc('27667a'),hexc('2b2e33'),hexc('c65a35'),.95,seed=5,low=.02);h,u=gear.hat(B,'sun',hexc('cbbd9c'),hexc('4d4436'),4,.050,-.005);return g+h+gear.scarf(B,hexc('b5473c'),2)+[gear.pole('Pole R',hexc('2d6f86'),1.07)],u
    if w=='c':
        g,i=gear.pack(B,2,hexc('9a2f2a'),hexc('2a2c30'),hexc('8f979c'),1.03,seed=8);h,u=gear.hat(B,'sun',hexc('6d6a4d'),hexc('3a3328'),7,.054,-.005);return g+h+[gear.pole('Pole L',hexc('b3392f'),1.14),gear.pole('Pole R',hexc('b3392f'),1.14)],u
    g,i=gear.pack(B,1,hexc('2f5fa0'),hexc('25282d'),hexc('d06a2c'),1.02,seed=11);h,u=gear.hat(B,'cap',hexc('3f5a45'),hexc('34493a'),9,.050,-.012);return g+h,u
def build(w):
    F,parts,pics=figure(w);pics={k:(v if k.endswith('_n') else np.asarray(v)*TONE[w]) for k,v in pics.items()};names=list(F.names)+['Pack','Pole L','Pole R'];ex=lambda W_:np.concatenate([W_,np.zeros((len(W_),3))],1)
    # what the gear lies on
    P=np.concatenate([p['P'] for p in parts if p['image']!='glasses']);WW=np.concatenate([p['W'] for p in parts if p['image']!='glasses']);T=[];k=0;pt=[]
    for p in parts:
        if p['image']=='glasses':continue
        T.append(p['T']+k);k+=len(p['P']);pt.append(np.full(len(p['T']),0 if p['image']=='body' else 1))
    if w=='a':
        q=parts[1]['P'];ch=charts(parts[1]['uv'],parts[1]['T']);k=np.repeat(np.isin(ch,[c for c in range(ch.max()+1) if q[parts[1]['T'][ch==c]][...,1].min()<-.19]),3)&(q[:,2]<1.545);q[k,2]=1.545-(1.545-q[k,2])*.56;P=np.concatenate([p['P'] for p in parts])
    B=gear.Body(P,np.concatenate(T),WW,F.names,F.rig,np.concatenate(pt));pieces,under=dress(w,B)
    # hair and skull go under the hat
    if under:
        hd=[F.names.index(n) for n in F.names if n in F.rig.i and F.rig.i[n] in F.rig.below('Head')]
        for p in parts:
            if p['image'] in('body','chest'):continue
            up,r,q,c,H=under(p['P']);on=(p['W'][:,hd].sum(1)>.5);lim=np.where(up>0,(r-.0035)*np.sqrt(np.clip(1-np.clip((up-.02)/H,0,1)**2.2,0,1)),r-.0035+np.clip(-up,0,1)*.9);s=np.where(on&(up>-.05),np.minimum(1,lim/np.maximum(q,1e-6)),1);p['P'][:,0]=c[0]+(p['P'][:,0]-c[0])*s;p['P'][:,1]=c[1]+(p['P'][:,1]-c[1])*s;p['P'][:,2]=np.where(on&(up>0),np.minimum(p['P'][:,2],p['P'][:,2]-up+np.minimum(up,(H-.006)*np.sqrt(np.clip(1-(np.hypot(p['P'][:,0]-c[0],p['P'][:,1]-c[1])/r)**2.4,0,1)))),p['P'][:,2]);hid=(up>.016)&on;t=p['T'][~hid[p['T']].all(1)];p['T']=t
    for p in parts:
        i,inv=np.unique(p['T'],return_inverse=True)
        for k in('P','N','uv','W'):p[k]=p[k][i]
        p['T']=inv.reshape(-1,3)
    parts=[weld(p) for p in parts]
    if w=='b':
        g=parts.pop(3);a=np.asarray(Image.open(glob.glob(SRC+'/BF02/*glasses_opacity_color.tga')[0]))[...,3]/255.;c=g['uv'][g['T']].mean(1);al=a[np.clip((c[:,1]%1*a.shape[0]).astype(int),0,a.shape[0]-1),np.clip((c[:,0]%1*a.shape[1]).astype(int),0,a.shape[1]-1)];np.save(W+'/gl.npy',al);pics['glasses']=np.asarray(Image.open(glob.glob(SRC+'/BF02/*glasses_opacity_color.tga')[0]).convert('RGB'))/255.;pics['glasses_n']=Image.new('RGB',pics['glasses'].shape[1::-1],(128,128,255));g['T']=g['T'][al>.6]
        if len(g['T']):parts.append(g)
    # charts: those of the figure and one for each piece
    DEN=dict(body=1.,head=1.8,chest=.8,glasses=.5);C=[]
    for i,p in enumerate(parts):
        ch=charts(p['uv'],p['T'])
        for c in range(ch.max()+1):
            t=p['T'][ch==c];A=np.linalg.norm(np.cross(p['P'][t[:,1]]-p['P'][t[:,0]],p['P'][t[:,2]]-p['P'][t[:,0]]),axis=1).sum();e1,e2=p['uv'][t[:,1]]-p['uv'][t[:,0]],p['uv'][t[:,2]]-p['uv'][t[:,0]];U=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()
            if U<1e-7:U=1e-7
            z=p['P'][t][...,2].mean();d=DEN[p['image']]
            if p['image']=='head' and A<.012:d=.8 if z>1.5 else 1.
            if p['image']=='body' and np.ptp(p['P'][t][...,2])<.02:d=.35   # soles
            lo=p['uv'][t].reshape(-1,2).min(0);hi=p['uv'][t].reshape(-1,2).max(0);C.append(dict(kind='fig',part=i,t=ch==c,s=np.sqrt(A/U)*d,lo=lo,hi=hi,area=A/2*d*d))
    twin={}
    for i,q in enumerate(pieces):
        ww,hh=q.size()
        if q.same and q.same in twin:twin[q.same]['more'].append(i);continue
        C.append(dict(kind='gear',piece=i,w=ww*q.dens,h=hh*q.dens,area=ww*hh*q.dens**2,more=[]))
        if q.same:twin[q.same]=C[-1]
    cell=4;G=SIZE//cell
    def shapes(k):   # k: pixels a metre
        M=[]
        for c in C:
            if c['kind']=='gear':
                c['px']=(max(6,int(np.ceil(c['w']*k))),max(6,int(np.ceil(c['h']*k))));M.append(np.ones(((c['px'][1]+4+cell-1)//cell,(c['px'][0]+4+cell-1)//cell),bool))
            else:
                p=parts[c['part']];n=c['s']*k;c['n']=n;o=np.floor(c['lo']*n).astype(int)-3;hi=np.ceil(c['hi']*n).astype(int)+3;wh=(hi-o+cell-1)//cell;_,m=raster((p['uv']*n-o)/(wh*cell),p['T'][c['t']],np.zeros((len(p['uv']),1)),wh[0]*2,wh[1]*2);m=grow(m,2);c['o']=o;M.append(m[::2,::2]|m[1::2,::2]|m[::2,1::2]|m[1::2,1::2])
        return M
    lo,hi=250.,900.;best=None
    for _ in range(8):
        k=(lo+hi)/2;M=shapes(k);r=pack(M,G)
        if r is None:hi=k
        else:lo=k;best=k
    M=shapes(best);r=pack(M,G);print(w,'pixels a metre %.0f'%best,'charts',len(C),'full %.0f%%'%(100*sum(m.sum() for m in M)/G/G))
    ar={}
    for c in C:
        q=parts[c['part']]['image'] if c['kind']=='fig' else pieces[c['piece']].name;ar[q]=ar.get(q,0)+c['area']
    print({k:round(v,3) for k,v in ar.items()})
    # bake
    col=np.full((SIZE,SIZE,3),.25);nor=np.zeros((SIZE,SIZE,3));nor[...,2]=1;done=np.zeros((SIZE,SIZE),bool);oP,oN,oUV,oW,oT,tag=[],[],[],[],[],[];nv=0;cache={}
    def small(key,n):
        if (key,n) not in cache:
            a=pics[key];im=a if isinstance(a,Image.Image) else Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8));cache[key,n]=np.asarray(im.resize((max(1,round(n)),max(1,round(n))),Image.LANCZOS if n<im.size[0] else Image.BICUBIC)).astype(float)/255
        return cache[key,n]
    for c,(ro,co),mk in zip(C,r,M):
        ro*=cell;co*=cell
        if c['kind']=='fig':
            p=parts[c['part']];n=c['n'];o=c['o'];T=p['T'][c['t']];im=p['image'];S=small(im,n);R=small(im+'_n',n);h,wd=mk.shape;h*=cell;wd*=cell;_,m=raster((p['uv']*n-o)/[wd,h],T,np.zeros((len(p['uv']),1)),wd,h);m=grow(m,3);yy,xx=np.nonzero(m);g=lambda a:a[np.clip(((yy+o[1]+.5)*a.shape[0]/n).astype(int),0,a.shape[0]-1),np.clip(((xx+o[0]+.5)*a.shape[1]/n).astype(int),0,a.shape[1]-1)]
            ok=(yy+ro<SIZE)&(xx+co<SIZE);col[(yy+ro)[ok],(xx+co)[ok]]=g(S)[ok];q=g(R)*2-1;nor[(yy+ro)[ok],(xx+co)[ok]]=nz(q)[ok];done[(yy+ro)[ok],(xx+co)[ok]]=1;i,inv=np.unique(T,return_inverse=True);oP.append(p['P'][i]);oN.append(p['N'][i]);oUV.append((p['uv'][i]*n-o+[co,ro])/SIZE);oW.append(ex(p['W'][i]));oT.append(inv.reshape(-1,3)+nv);nv+=len(i);tag+=[im]*len(i)
        else:
            q=pieces[c['piece']];wd,h=c['px'];a,nn=q.bake(wd,h);e=np.pad(a,((2,2),(2,2),(0,0)),'edge');f=np.pad(nn,((2,2),(2,2),(0,0)),'edge');col[ro:ro+h+4,co:co+wd+4]=e[:SIZE-ro,:SIZE-co];nor[ro:ro+h+4,co:co+wd+4]=f[:SIZE-ro,:SIZE-co];done[ro:ro+h+4,co:co+wd+4]=1
            for q in [q]+[pieces[k] for k in c['more']]:
                X=q.X;rr,cc=X.shape[:2];P=X.reshape(-1,3);T=q.tris();s,t=np.meshgrid(q.u,np.linspace(1,0,rr));uv=np.stack([co+2+s*wd,ro+2+t*h],-1).reshape(-1,2)/SIZE;Wp=np.zeros((len(P),len(names)))
                if isinstance(q.W,str):Wp[:,names.index(q.W)]=1
                else:ww,pk=q.W;Wp[:,:len(F.names)]=ww.reshape(len(P),-1)*(1-np.repeat(pk,cc))[:,None];Wp[:,names.index('Pack')]=np.repeat(pk,cc)
                i,inv=np.unique(T,return_inverse=True);oP.append(P[i]);oN.append(smooth_normals(P,T)[i]);oUV.append(uv[i]);oW.append(Wp[i]);oT.append(inv.reshape(-1,3)+nv);nv+=len(i);tag+=[q.name]*len(i)
    # what lies between the pieces takes the nearest colour: a seam that moves a little in the coarser meshes, or a far picture, never shows an empty place
    for _ in range(40):
        s=np.zeros((SIZE,SIZE,7));full=np.concatenate([col,nor,np.ones((SIZE,SIZE,1))],2)*done[...,None]
        for ax in(0,1):
            for d in(1,-1):q=np.roll(full,d,ax);q[(0 if d>0 else -1,) if ax==0 else (slice(None),0 if d>0 else -1)]=0;s+=q
        new=~done&(s[...,6]>0);col[new]=s[new][:,:3]/s[new][:,6:];nor[new]=nz(s[new][:,3:6]);done|=new
    P,N,UV,Wt,T=(np.concatenate(x) for x in(oP,oN,oUV,oW,oT));Image.fromarray((np.clip(col,0,1)*255).round().astype(np.uint8)).save(f'{W}/hiker_{w}_c.png');Image.fromarray(((nor*.5+.5)*255).round().astype(np.uint8)).save(f'{W}/hiker_{w}_n.png')
    np.savez(f'{W}/hiker_{w}.npz',P=P,N=N,UV=UV,W=Wt,T=T,names=names,tag=tag);tg=np.array(tag)[T[:,0]];print(w,'points',len(P),'triangles',len(T),{k:int((tg==k).sum()) for k in dict.fromkeys(tag)})
if __name__=='__main__':
    for w in sys.argv[1:]:build(w)
