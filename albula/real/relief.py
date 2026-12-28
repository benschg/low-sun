# the aerial pictures of the slope and of the mountains round it, as the ground of the game wears them beyond the road: python3 relief.py [layers]. a minute. run heights.py first. the way of schiers/real/relief.py
# writes ../../site/assets-<road>/pd_<layer>.jpg, the colours with the midday sun of the photograph taken out, and pn_<layer>.jpg, which way the ground faces (east, north) and how much of the evening sun of these worlds reaches it. 1024 points a side
# the squares of PICS in frame.json, layer, left and upper edge, side: the land beside the road, the finer the nearer. 20 to 23: 9.6 km round the origin in four quarters, 4.9 m a point. 24 to 27: 28.8 km, 14.7 m a point. TILES at the end is what the look file has to know: lower left corner and side of each
from heights import *
from PIL import Image
GF=gaussian_filter;OUT=HERE+'../../site/assets-'+NAME+'/';os.makedirs(OUT,exist_ok=True);FAR_=far();NEAR_=near();BW_,BH_=BW,BH
LUM=np.float32([.2126,.7152,.0722])
def dem(x0,y1,step,n):   # heights on the points of a picture whose top left corner is x0,y1
    E,N=np.meshgrid(x0+(np.arange(n)+.5)*step,y1-(np.arange(n)+.5)*step);h=cv2.remap(FAR_,np.float32((E-FE)/FC),np.float32((N-FN)/FC),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if step>10:return h
    q=cv2.remap(NEAR_,np.float32((E-X0)/NC),np.float32((N-Y0)/NC),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);w=np.clip(np.minimum(np.minimum(E-X0,X0+NW*NC-E),np.minimum(N-Y0,Y0+NH*NC-N))/200,0,1);return np.where(w>0,q*w+h*(1-w),h).astype(np.float32)
def norm(h,step):gy,gx=np.gradient(h,step);nx,ny=-gx,gy;l=np.sqrt(nx*nx+ny*ny+1);return nx/l,ny/l,1/l   # east, north, up
def flat(L,h,st,ok,soft=.85,lo=.42,hi=1.45):   # takes the midday sun of the photograph out of it
    nx,ny,nz=norm(GF(h,1.2),st);lum=L@LUM;gr=(L[...,1]>L[...,2]*1.35)&(lum>.035)&ok;q=gr&(np.random.default_rng(1).random(lum.shape)<.25);M=np.c_[np.ones(q.sum()),nx[q],ny[q],nz[q]];c,*_=np.linalg.lstsq(M,lum[q],rcond=None);print('sun of the photograph: azimuth %.0f'%(math.degrees(math.atan2(c[1],c[2]))%360),'coefficients',c.round(3))
    pr=c[0]+nx*c[1]+ny*c[2]+nz*c[3];fl=c[0]+c[3];k=np.clip(pr/fl,lo,hi)**soft
    # where the mountain itself stood in the way the picture is dark and blue: lift it and take the blue out
    lm=GF(lum,5);dk=np.clip((.050-lm)/.040,0,1)*np.clip((.95-pr/fl)*2.2,0,1);k=k*(1-.45*dk);A=L/k[...,None];bl=np.clip((A[...,2]/np.maximum(A[...,1],1e-4)-.72)*3,0,1)*dk;m=A@np.float32([.3,.5,.2]);return A*(1-bl[...,None])+m[...,None]*np.float32([.98,1.12,.74])*bl[...,None]
def sat(A,s):m=A@LUM;return np.clip(m[...,None]+(A-m[...,None])*s,0,1)
# LIGHTER in frame.json: where a mountain stood before the sun when the picture was taken, its shadow is taken out, as far as the heights can tell where it lay: the sun is looked for by its bearing and height, and what lies in the shade is made brighter by as much as it is darker above the woods. grey stone, which the picture shows blue and very bright, gets the colour of limestone
import heights as own
FOUND={}   # what was found for a square: where the sun stood, how much brighter, and where dark ends. a small square inside a larger one takes it over: it shows too little of the mountains to find it by itself
def unshade(L,h,x0,y1,s,like=None):
    n=len(L);lum=GF(L@LUM,1.5);lg=np.log(lum+.002);k=max(1,n//256);H=h[::k,::k];g=lg[::k,::k];m=H>1950
    if not FRAME.get('LIGHTER') or m.mean()<.02:return L
    def V(az,el,step,n):own.SUN=math.radians(az);own.TANEL=math.tan(math.radians(el));return vis(FAR_,FC,x0+step/2-FE,y1-n*step+step/2-FN,step,n)[::-1]
    was=own.SUN,own.TANEL;best=(0,);got=FOUND.get(like)
    if like and not got:return L
    def seek(A,E):
        nonlocal best
        for az in A:
            for el in E:
                v=V(az,el,s*k,len(g))[:g.shape[0],:g.shape[1]][m]
                if .02<(v<.2).mean()<.98:c=np.corrcoef(v,g[m])[0,1];best=max(best,(c,az,el))
    if got:best=got[0]
    else:seek(range(105,241,15),range(25,56,5))
    if best[0] and not got:a,e=best[1:];seek(range(a-10,a+11,5),np.arange(e-4,e+4.1,2))
    if best[0]<.4:own.SUN,own.TANEL=was;return L
    v=V(best[1],best[2],s,n);own.SUN,own.TANEL=was;hi=h>1950;lit,dk=hi&(v>.9),hi&(v<.1);r=np.median(L[lit],0)/np.maximum(np.median(L[dk],0),1e-5);
    if got:r=got[1]
    if not 4<r[1]<60:return L   # not a shadow, or no picture at all
    a,b=got[2] if got else (np.median(lg[lit]),np.median(lg[dk]));FOUND[x0,y1,round(s*n)]=best,r,(a,b);z=cv2.erode(v.astype(np.float32),np.ones((9,9)))<.5;w=GF((z/(1+np.exp((lg-(.45*a+.55*b))*5))).astype(np.float32),1.2)
    print('shadow of the mountains taken out: sun at',best[1:],'fits',round(float(best[0]),2),'times brighter',r.round(1),'of the picture',round(float((w>.5).mean()),3))
    o=L*np.exp(w[...,None]*np.log(np.maximum(r*min(1,15/r[1]),1)))
    if not got:return o
    # a small square: what is dark there and hangs together with the shade reckoned from the heights belongs to it as well. so much brighter the grain of the picture shows too: even it out. its stones the grey of stones in the sun, and the strip along its edge, half in the sun, from what lies on both sides
    d=cv2.morphologyEx((lg<.5*a+.5*b).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));N_,lab=cv2.connectedComponents(d);tot=np.bincount(lab.ravel(),minlength=N_);inn=np.bincount(lab[z],minlength=N_);keep=(inn>.25*tot)&(inn>400);keep[0]=False;z=cv2.dilate((keep[lab]|(z&(lg<.42*a+.58*b))).astype(np.uint8),np.ones((5,5),np.uint8))>0;z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))>0;w=GF(z.astype(np.float32),.8);SHADE['w']=w
    o=np.where(z[...,None],L*np.maximum(r*min(1,15/r[1]),1),L).astype(np.float32);q=cv2.medianBlur(o,5);m=q@LUM;st_=z&(m>np.percentile(m[z],55))&(m<np.percentile(m[z],93));c=np.median(q[st_],0);q=q*(c@LUM)*np.float32([1.03,1.,.92])/c;sun=(~z)&(L@LUM>.11)&(L[...,2]>L[...,1]*.80);to=np.median((L@LUM)[sun]) if sun.sum()>5000 else c@LUM;q=q*np.clip(to/(c@LUM),.6,1.6);m=q@LUM;k=np.clip((m/to-.78)/.34,0,1)[...,None];q=q*(1-k)+np.minimum(m,to*1.1)[...,None]*np.float32([1.03,1.,.92])*k;c=cv2.resize(np.fromfile(HERE+'cover.u8',np.uint8).reshape(BH_,BW_)[int(Y1-y1):int(Y1-y1)+round(n*s),int(x0-X0):int(x0-X0)+round(n*s)].astype(np.float32)/254,(n,n),interpolation=cv2.INTER_AREA);c=np.clip((GF(c,5/s)-.10)/.25,0,1)[...,None];u=z&(c[...,0]>.6)
    if u.sum()>2000:t=GF(L,(.7,.7,0));t=t/np.maximum(np.median(t[u],0),1e-5);t=np.clip(.35*t+.65*(t@LUM)[...,None],.45,2.2)*np.float32([.040,.055,.026]);q=q*(1-c)+t*c      # woods stay dark and green
    o=np.where(z[...,None],q,L)      # what the sun reached was not to be made brighter
    e=cv2.dilate(z.astype(np.uint8),np.ones((7,7),np.uint8))-cv2.erode(z.astype(np.uint8),np.ones((9,9),np.uint8))>0;f=GF((~e).astype(np.float32),3.5);o=np.where(e[...,None],GF(o*(~e)[...,None],(3.5,3.5,0))/np.maximum(f,1e-3)[...,None],o);print('   stones in the shade',c.round(3),'to the brightness of stones in the sun',round(float(to),3),'of the square',round(float(z.mean()),3));return o
SHADE={}
def stone(A):
    if not FRAME.get('LIGHTER'):return A
    l=A@LUM;grey=np.clip((A[...,2]/np.maximum(A[...,1],1e-4)-.74)/.14,0,1)*np.clip((l-.06)/.08,0,1);t=np.where(l>.17,.17+(l-.17)*.42,l);B=t[...,None]*(.25*A/np.maximum(l,1e-4)[...,None]+.75*np.float32([1.05,1.0,.90]));return A*(1-grey[...,None])+B*grey[...,None]
def bed(A,raw,x0,y1,s):   # a square finer than .6 m a point shows a lake: what lies under its water gets the colour it has without the water over it, for the game puts its own water there. near the shore that is the picture itself, farther out pale and dark places are told apart by how they stand out against what lies round them
    n=len(A);O=json.load(open(HERE+'lakes.json'));V=np.fromfile(HERE+'lakes.i16',np.int16);X=(np.arange(n)+.5)*s
    for o in O:
        if o['e']+o['w']<x0 or o['e']>x0+n*s or o['n']<y1-n*s or o['n']-o['h']>y1:continue
        v=V[o['at']:o['at']+o['w']*o['h']].reshape(o['h'],o['w']).astype(np.float32)/100;gx,gy=np.meshgrid(X+x0-o['e']-.5,o['n']-(y1-X)-.5);d=cv2.remap(v,gx.astype(np.float32),gy.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=60.);D=np.maximum(-d,0);w=(d<0).astype(np.float32);l=raw@LUM;q=GF(l,1.0);e=GF(q*w,14/s)/np.maximum(GF(w,14/s),1e-3);r=q/np.maximum(e,1e-4)
        t=np.clip(.40+1.35*(r-1),0,1);t=np.maximum(t,np.clip((q-.05)/.13,0,1));t=np.clip(t+.35*np.clip(1-D/.7,0,1),0,1);lo=np.clip(t*2,0,1)[...,None];hi=np.clip(t*2-1,0,1)[...,None];lo=lo*lo*(3-2*lo);hi=hi*hi*(3-2*hi)
        weed,mud,sand=np.float32([.034,.046,.018]),np.float32([.120,.112,.062]),np.float32([.345,.315,.225]);c=(weed*(1-lo)+mud*lo)*(1-hi)+sand*hi;c=c*np.clip(r,.75,1.3)[...,None];near=np.clip(1-(D-.25)/.9,0,1)[...,None];c=np.clip(raw*np.float32([1.25,1.12,1.05]),0,.5)*near+c*(1-near);k=GF(w,1.2)[...,None];A=A*(1-k)+c*k;print('bed of the lake',o['name'],'its middle colour',np.median(c[d<0],0).round(3))
    return A
sharp=lambda A,r,k:np.clip(A+(A-GF(A,(r,r,0)))*k,0,1);ONLY=[int(a) for a in sys.argv[1:]];TILES={int(k):v for k,v in json.load(open(HERE+'relief.json')).items()} if ONLY else {}
def write(i,A,h,s,x0,y1,n=1024):
    Image.fromarray((np.clip(A,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(OUT+f'pd_{i}.jpg',quality=86,subsampling=0 if i in(19,28) else 1,optimize=True);V=vis(FAR_,FC,x0+s/2-FE,y1-s/2-FN-(n-1)*s,s,n)[::-1];nx,ny,nz=norm(h,s);Image.fromarray((np.stack([nx*.5+.5,ny*.5+.5,V],-1)*255+.5).clip(0,255).astype(np.uint8)).save(OUT+f'pn_{i}.jpg',quality=88,subsampling=0,optimize=True);TILES[i]=[round(x0,1),round(y1-n*s,1),round(n*s,1)]
def piece(A,x0A,y1A,stA,x0,y1,size,n=1024):s=size/n;X,Y=np.meshgrid(((x0+(np.arange(n)+.5)*s)-x0A)/stA-.5,(y1A-(y1-(np.arange(n)+.5)*s))/stA-.5);return cv2.remap(A.astype(np.float32),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
load_=lambda f:(cv2.imread(HERE+'land/'+f)[...,::-1].astype(np.float32)/255)**2.2
KEEP=HERE+'land/wide.npz'
if ONLY and os.path.exists(KEEP):AB,AC=(np.load(KEEP)[k] for k in('AB','AC'))      # made by the last run over everything
else:
    AB,AC=load_('air_mid.jpg'),load_('air_wide.jpg');AB=unshade(AB,dem(OE_-4800,ON_+4800,9600/1960,1960),OE_-4800,ON_+4800,9600/1960);AB=flat(AB,dem(OE_-4800,ON_+4800,9600/1960,1960),9600/1960,True);AC=flat(AC,dem(OE_-14400,ON_+14400,28800/1960,1960),28800/1960,True)
    # the wide picture was taken on other days: to the colours of the near one, where both show the same land
    i0,i1=int(1960*9600/28800),int(1960*19200/28800);kk=np.median(cv2.resize(AB,(400,400),interpolation=cv2.INTER_AREA),axis=(0,1))/np.median(cv2.resize(AC[i0:i1,i0:i1],(400,400),interpolation=cv2.INTER_AREA),axis=(0,1));print('wide to mid',kk.round(2));AC=AC*kk
    np.savez(KEEP,AB=AB.astype(np.float32),AC=AC.astype(np.float32))
for lay,x0,y1,Z in FRAME['PICS']:
    if ONLY and lay not in ONLY:continue
    n=1024;s=Z/n;a=np.asarray(pic())[int(Y1-y1):int(Y1-y1)+Z,int(x0-X0):int(x0-X0)+Z].astype(np.float32)/255
    if Z<1100:k=slice(int((TOP-y1)*2),int((TOP-y1)*2)+2*Z),slice(int((x0-E0)*2),int((x0-E0)*2)+2*Z);q=np.asarray(air()[k]).astype(np.float32)/255;a=np.where((q.sum(2)<.02)[...,None],cv2.resize(a,(2*Z,2*Z),interpolation=cv2.INTER_LINEAR),q)      # the squares of a metre a point and finer are made from the picture with half a metre
    hole=cv2.dilate((a.sum(2)<.02).astype(np.uint8),np.ones((9,9)))>0;sw=cv2.resize(GF((~hole).astype(np.float32),6)*(~hole),(n,n),interpolation=cv2.INTER_AREA);L=cv2.resize(a**2.2,(n,n),interpolation=cv2.INTER_AREA);h=dem(x0,y1,s,n);up=None
    if Z<1100:   # the larger square round it, which finds the shadow for it
        for l_,X_,Y_,Z_ in FRAME['PICS']:
            if 2000<Z_<3000 and X_<=x0 and Y_>=y1 and X_+Z_>=x0+Z and Y_-Z_<=y1-Z:up=(X_,Y_,Z_)
        if up and up not in FOUND:A_=np.asarray(pic())[int(Y1-up[1]):int(Y1-up[1])+up[2],int(up[0]-X0):int(up[0]-X0)+up[2]].astype(np.float32)/255;unshade(cv2.resize(A_**2.2,(n,n),interpolation=cv2.INTER_AREA),dem(up[0],up[1],up[2]/n,n),up[0],up[1],up[2]/n)
        print('layer',lay,'its shadows as in the square',up,'found' if up in FOUND else 'none there')
    L=unshade(L,h,x0,y1,s,up);L=flat(L,h,s,sw>.99,.7,.55,1.4);b=piece(AB,OE_-4800,ON_+4800,9600/1960,x0,y1,Z)
    if FRAME.get('LIGHTER'):ee,nn=np.meshgrid(x0+(np.arange(n)+.5)*s,y1-(np.arange(n)+.5)*s);b=np.where((np.maximum(np.abs(ee-OE_),np.abs(nn-ON_))>4790)[...,None],piece(AC,OE_-14400,ON_+14400,28800/1960,x0,y1,Z),b)
    ok=(sw>.99)&(SHADE.pop('w',np.zeros((n,n)))<.02);r=np.median(b[ok],0)/np.median(L[ok],0);print('layer',lay,'to the colours of the mid picture',r.round(2),'without a picture of its own',(sw<.5).mean().round(3));L=L*r*sw[...,None]+b*(1-sw[...,None]);L=stone(sat(sharp(np.clip(L,0,1),2,.35),1.18));write(lay,bed(L,cv2.resize(a**2.2,(n,n),interpolation=cv2.INTER_AREA),x0,y1,s) if s<.6 else L,h,s,x0,y1)
for half,A,first in((4800,AB,20),(14400,AC,24)) if not ONLY else():
    m=half*.02;i=first
    for iy in(0,1):
        for ix in(0,1):x0=OE_-half+ix*half-m;y1=ON_+iy*half+m;Z=half+2*m;s=Z/1024;write(i,stone(sat(sharp(np.clip(piece(A,OE_-half,ON_+half,2*half/1960,x0,y1,Z),0,1),1.6,.45),1.18)),dem(x0,y1,s,1024),s,x0,y1);i+=1
if ONLY:TILES={**{int(k):v for k,v in json.load(open(HERE+'relief.json')).items()},**{i:TILES[i] for i in ONLY if i in TILES}}      # several runs side by side: each only its own squares
json.dump(TILES,open(HERE+'relief.json','w'),separators=(',',':'));print(TILES);print('kB',{i:[os.path.getsize(OUT+f'p{t}_{i}.jpg')//1024 for t in'dn'] for i in sorted(TILES)},'in all',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT) if f[:3] in('pd_','pn_'))//1000,'kB')
