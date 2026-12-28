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
def unshade(L,h,x0,y1,s):
    n=len(L);lum=GF(L@LUM,1.5);lg=np.log(lum+.002);k=max(1,n//256);H=h[::k,::k];g=lg[::k,::k];m=H>1950
    if not FRAME.get('LIGHTER') or m.mean()<.02:return L
    def V(az,el,step,n):own.SUN=math.radians(az);own.TANEL=math.tan(math.radians(el));return vis(FAR_,FC,x0+step/2-FE,y1-n*step+step/2-FN,step,n)[::-1]
    was=own.SUN,own.TANEL;best=(0,)
    def seek(A,E):
        nonlocal best
        for az in A:
            for el in E:
                v=V(az,el,s*k,len(g))[:g.shape[0],:g.shape[1]][m]
                if .02<(v<.2).mean()<.98:c=np.corrcoef(v,g[m])[0,1];best=max(best,(c,az,el))
    seek(range(105,241,15),range(25,56,5))
    if best[0]:a,e=best[1:];seek(range(a-10,a+11,5),np.arange(e-4,e+4.1,2))
    if best[0]<.4:own.SUN,own.TANEL=was;return L
    v=V(best[1],best[2],s,n);own.SUN,own.TANEL=was;hi=h>1950;lit,dk=hi&(v>.9),hi&(v<.1);r=np.median(L[lit],0)/np.maximum(np.median(L[dk],0),1e-5);
    if not 4<r[1]<60:return L   # not a shadow, or no picture at all
    a,b=np.median(lg[lit]),np.median(lg[dk]);z=cv2.erode(v.astype(np.float32),np.ones((9,9)))<.5;w=GF((z/(1+np.exp((lg-(.45*a+.55*b))*5))).astype(np.float32),1.2)
    print('shadow of the mountains taken out: sun at',best[1:],'fits',round(float(best[0]),2),'times brighter',r.round(1),'of the picture',round(float((w>.5).mean()),3));return L*np.exp(w[...,None]*np.log(np.maximum(r*min(1,15/r[1]),1)))
def stone(A):
    if not FRAME.get('LIGHTER'):return A
    l=A@LUM;grey=np.clip((A[...,2]/np.maximum(A[...,1],1e-4)-.74)/.14,0,1)*np.clip((l-.06)/.08,0,1);t=np.where(l>.17,.17+(l-.17)*.42,l);B=t[...,None]*(.25*A/np.maximum(l,1e-4)[...,None]+.75*np.float32([1.05,1.0,.90]));return A*(1-grey[...,None])+B*grey[...,None]
sharp=lambda A,r,k:np.clip(A+(A-GF(A,(r,r,0)))*k,0,1);ONLY=[int(a) for a in sys.argv[1:]];TILES={int(k):v for k,v in json.load(open(HERE+'relief.json')).items()} if ONLY else {}
def write(i,A,h,s,x0,y1,n=1024):
    Image.fromarray((np.clip(A,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(OUT+f'pd_{i}.jpg',quality=86,subsampling=0 if i in(19,28) else 1,optimize=True);V=vis(FAR_,FC,x0+s/2-FE,y1-s/2-FN-(n-1)*s,s,n)[::-1];nx,ny,nz=norm(h,s);Image.fromarray((np.stack([nx*.5+.5,ny*.5+.5,V],-1)*255+.5).clip(0,255).astype(np.uint8)).save(OUT+f'pn_{i}.jpg',quality=88,subsampling=0,optimize=True);TILES[i]=[round(x0,1),round(y1-n*s,1),round(n*s,1)]
def piece(A,x0A,y1A,stA,x0,y1,size,n=1024):s=size/n;X,Y=np.meshgrid(((x0+(np.arange(n)+.5)*s)-x0A)/stA-.5,(y1A-(y1-(np.arange(n)+.5)*s))/stA-.5);return cv2.remap(A.astype(np.float32),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
load_=lambda f:(cv2.imread(HERE+'land/'+f)[...,::-1].astype(np.float32)/255)**2.2
AB,AC=load_('air_mid.jpg'),load_('air_wide.jpg');AB=unshade(AB,dem(OE_-4800,ON_+4800,9600/1960,1960),OE_-4800,ON_+4800,9600/1960);AB=flat(AB,dem(OE_-4800,ON_+4800,9600/1960,1960),9600/1960,True);AC=flat(AC,dem(OE_-14400,ON_+14400,28800/1960,1960),28800/1960,True)
# the wide picture was taken on other days: to the colours of the near one, where both show the same land
i0,i1=int(1960*9600/28800),int(1960*19200/28800);kk=np.median(cv2.resize(AB,(400,400),interpolation=cv2.INTER_AREA),axis=(0,1))/np.median(cv2.resize(AC[i0:i1,i0:i1],(400,400),interpolation=cv2.INTER_AREA),axis=(0,1));print('wide to mid',kk.round(2));AC=AC*kk
for lay,x0,y1,Z in FRAME['PICS']:
    if ONLY and lay not in ONLY:continue
    n=1024;s=Z/n;a=np.asarray(pic())[int(Y1-y1):int(Y1-y1)+Z,int(x0-X0):int(x0-X0)+Z].astype(np.float32)/255;hole=cv2.dilate((a.sum(2)<.02).astype(np.uint8),np.ones((9,9)))>0;sw=cv2.resize(GF((~hole).astype(np.float32),6)*(~hole),(n,n),interpolation=cv2.INTER_AREA);L=cv2.resize(a**2.2,(n,n),interpolation=cv2.INTER_AREA);h=dem(x0,y1,s,n);L=unshade(L,h,x0,y1,s);L=flat(L,h,s,sw>.99,.7,.55,1.4);b=piece(AB,OE_-4800,ON_+4800,9600/1960,x0,y1,Z)
    if FRAME.get('LIGHTER'):ee,nn=np.meshgrid(x0+(np.arange(n)+.5)*s,y1-(np.arange(n)+.5)*s);b=np.where((np.maximum(np.abs(ee-OE_),np.abs(nn-ON_))>4790)[...,None],piece(AC,OE_-14400,ON_+14400,28800/1960,x0,y1,Z),b)
    r=np.median(b[sw>.99],0)/np.median(L[sw>.99],0);print('layer',lay,'to the colours of the mid picture',r.round(2),'without a picture of its own',(sw<.5).mean().round(3));L=L*r*sw[...,None]+b*(1-sw[...,None]);write(lay,stone(sat(sharp(np.clip(L,0,1),2,.35),1.18)),h,s,x0,y1)
for half,A,first in((4800,AB,20),(14400,AC,24)) if not ONLY else():
    m=half*.02;i=first
    for iy in(0,1):
        for ix in(0,1):x0=OE_-half+ix*half-m;y1=ON_+iy*half+m;Z=half+2*m;s=Z/1024;write(i,stone(sat(sharp(np.clip(piece(A,OE_-half,ON_+half,2*half/1960,x0,y1,Z),0,1),1.6,.45),1.18)),dem(x0,y1,s,1024),s,x0,y1);i+=1
json.dump(TILES,open(HERE+'relief.json','w'),separators=(',',':'));print(TILES);print('kB',{i:[os.path.getsize(OUT+f'p{t}_{i}.jpg')//1024 for t in'dn'] for i in sorted(TILES)},'in all',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT) if f[:3] in('pd_','pn_'))//1000,'kB')
