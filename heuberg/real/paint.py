# what is painted on the road from the village of Fideris down: python3 paint.py [show=<folder>]
# near/<E>_<N>.jpg: the aerial picture at a tenth of a metre, squares of 150 m, name = lower left corner / 150. each is fetched once, one after the other, and stays. not in git, 5 MB
# paint.json: lines, for PAINT.LINES of the run file, in its form: side (-1 left, 1 right, 0 middle), from, to in metres of the course, and where a line is broken how long a stroke and the gap behind it are. paint: what is painted elsewhere, for town.mjs, as schiers/real/schiers/paint.json: w how wide, dash, p the corners in the Swiss grid
import sys,os,json,time,urllib.request
from way import *
FROM,TO,K=11000,13117,150;ND=HERE+'near/'
def fetch():
    os.makedirs(ND,exist_ok=True);q=sorted({(int(e//K),int(n//K)) for s in range(FROM,TO,5) for u in(-14,-7,0,7,14) for e,n in beside((s,u))});got=0
    for a,b in q:
        f=f'{ND}{a}_{b}.jpg'
        if os.path.exists(f):continue
        d=urllib.request.urlopen(urllib.request.Request(f'https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ch.swisstopo.swissimage&STYLES=&CRS=EPSG:2056&BBOX={a*K},{b*K},{a*K+K},{b*K+K}&WIDTH={K*10}&HEIGHT={K*10}&FORMAT=image/jpeg',headers={'User-Agent':'python'}),timeout=60).read();assert d[:3]==b'\xff\xd8\xff',d[:300];open(f,'wb').write(d);got+=1;time.sleep(.4)
    print(len(q),'squares,',got,'fetched')
_C={}
def near(e,n):   # the colours at any places, RGB, black where there is no picture
    out=np.zeros(e.shape+(3,),np.float32);A,B=np.floor(e/K).astype(int),np.floor(n/K).astype(int)
    for a,b in set(zip(A.ravel(),B.ravel())):
        if (a,b) not in _C:q=cv2.imread(f'{ND}{a}_{b}.jpg');_C[a,b]=None if q is None else q[...,::-1].astype(np.float32)
        q=_C[a,b]
        if q is None:continue
        m=(A==a)&(B==b);x=((e[m]-a*K)*10-.5).astype(np.float32)[:,None];y=((b*K+K-n[m])*10-.5).astype(np.float32)[:,None];out[m]=np.concatenate([cv2.remap(q,x[i:i+30000],y[i:i+30000],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3) for i in range(0,len(x),30000)])
    return out
def straight(a,b,half=7.,along=5,across=20):   # the road pulled straight: rows across from left to right, columns along
    s=np.arange(a,b,1/along)+.5/along;u=np.arange(-half,half,1/across)+.5/across;S,U=np.meshgrid(s,u);p=beside(np.c_[S.ravel(),U.ravel()]);return near(p[:,0].reshape(S.shape),p[:,1].reshape(S.shape)),s,u
if __name__=='__main__':
    A=dict(a.split('=') for a in sys.argv[1:] if '=' in a);fetch()
    if 'show' in A:
        os.makedirs(A['show'],exist_ok=True)
        for a in range(FROM,TO,300):
            rows=[]
            for q in range(a,min(a+300,TO),60):
                im,s,u=straight(q,q+60,5.5,25,20);im=np.pad(im,((0,8),(0,0),(0,0))).round().astype(np.uint8).copy()
                for m in range(q,q+60,10):cv2.putText(im,str(m),((m-q)*25+3,12),0,.42,(255,255,0),1);im[:6,(m-q)*25]=(255,255,0)
                rows.append(im)
            cv2.imwrite(f"{A['show']}/{a}.jpg",np.vstack(rows)[...,::-1])
    # ---------- the lines of the road, read off by eye from the straightened picture (show=), good to 0.2 m. where a side road joins, half a metre of line and half a metre of nothing. under the trees at 12662 to 12676 (left) and 12773 to 12878 (right) only pieces are to be seen, the line goes on there. small gaps where somebody mended the asphalt are left out
    B=[.52,.52];L=[[-1,11280.5,11287.2],[-1,11287.8,11294.6,*B],[-1,11295,11676.1],[-1,11676.7,11683.8,*B],[-1,11684.3,11779.7],[-1,11780.1,11787,*B],[-1,11787.3,12428.2],[-1,12428.6,12434.4,*B],[-1,12434.7,12849.6],[-1,12850.1,12867.2,*B],[-1,12867.5,13013.6],[-1,13014.1,13019,*B],[-1,13019.4,13059],[-1,13059.4,13073.5,*B],[-1,13073.9,13116.5],
       [1,11281.1,11384.9],[1,11406.4,11604.3],[1,11604.8,11614.9,*B],[1,11615.3,11673.1],[1,11673.6,11698.5,*B],[1,11699,11909.8],[1,11910.3,11922,*B],[1,11922.5,11966.6],[1,11967.2,11974,*B],[1,11974.4,12262.9],[1,12263.4,12273.5,*B],[1,12273.9,13007.6],[1,13008.2,13014.8,*B],[1,13015.3,13067.2],[1,13067.7,13088.6,*B],[1,13089,13096.7],[1,13097.2,13115.3,*B],[1,13115.7,13117]]
    for q in L:q[1:3]=[round(float(v),1) for v in exact(spot([(v,q[0]*2.6) for v in q[1:3]]))[:,0]]          # to the metres of the present course
    # ---------- the mouths and the junction at the end, in the frame of the road at one metre: along it, to the right of it
    def frame(s,q):a,r=AHEAD0[s-3:s+4].mean(0),RIGHT0[s-3:s+4].mean(0);q=np.reshape(np.array(q,float),(-1,2));return WAY0[s]+q[:,:1]*a+q[:,1:]*r
    Q=[(11393,.15,None,[(.26,2.94),(-.2,4.35),(-.9,5.8),(-1.85,7.3)]),(11393,.15,[.55,.48],[(-7.6,2.8),(.2,2.95)]),(11393,.35,[.4,.34],[(.4,2.95),(7.55,2.97)]),
       (13112,.15,None,[(4.4,-2.4),(6.2,-2.5),(7.75,-2.9),(9.6,-3.8),(11.5,-5),(13.4,-6.7),(15.8,-9.4)]),(13112,.15,None,[(3.4,4.3),(4.9,5.3),(6.3,6.4),(7.75,8),(9,9.9),(9.7,11.75),(10,13.9),(10.1,16.1),(9.7,20)]),
       (13112,.15,[.5,.52],[(15.8,-8.4),(14,-3.7),(12.5,1.1),(11.5,4.4)]),(13112,.35,[.4,.34],[(11.4,4.6),(10.4,12.1)]),(13112,.12,None,[(4.2,.9),(7.4,1.5),(10.9,2.3)]),(13112,.15,[3.1,5.7],[(15.8,2.1),(12.6,20.5)])]
    def snap(q,reach=.45):   # moves the corners of a line onto the bright stripe nearby
        o=[]
        for i in range(len(q)):
            a=q[min(i+1,len(q)-1)]-q[max(i-1,0)];a/=np.hypot(*a);n=np.array([a[1],-a[0]]);T=np.linspace(-.9,.9,19);D=np.arange(-reach-.4,reach+.41,.05);g=np.array([near(*(q[i]+T[:,None]*a+d*n).T.reshape(2,-1,1)).mean() for d in D]);r=np.array([g[k]-.5*(g[k-8]+g[k+8]) for k in range(8,len(D)-8)]);k=int(r.argmax());o.append(D[k+8] if r[k]>4 else 0.);q[i]=q[i]+o[-1]*n
        return q,np.round(o,2)
    P=[]
    for s,w,d,q in Q:q,o=snap(frame(s,q));print('moved to the stripe by',o);P.append(dict(w=w,**({'dash':d} if d else {}),p=q))
    # ZONE 30 at 11140 to 11144, for whoever comes up the road: letters as strokes in a field of 1 x 1, across to the reader's right and up
    G={'3':[[(0,1),(1,1),(1,0),(0,0)],[(.2,.52),(1,.52)]],'0':[[(0,0),(0,1),(1,1),(1,0),(0,0)]],'Z':[[(0,1),(1,1),(0,0),(1,0)]],'O':[[(0,0),(0,1),(1,1),(1,0),(0,0)]],'N':[[(0,0),(0,1),(1,0),(1,1)]],'E':[[(1,1),(0,1),(0,0),(1,0)],[(0,.5),(.8,.5)]]}
    for text,s0,h,u0,wide_,gap,w in(('30',11144.3,2.,-.78,.6,.3,.17),('ZONE',11141.9,1.3,-.78,.28,.14,.08)):
        for i,c in enumerate(text):P+=[dict(w=w,p=spot([(s0-y*h,u0-i*(wide_+gap)-x*wide_) for x,y in l])) for l in G[c]]
    for o in P:o['p']=np.round(o['p'],2).tolist()
    json.dump(dict(lines=L,paint=P),open(HERE+'paint.json','w'),separators=(',',':'))
    # how the lines lie to the edge of the course, and whether the picture has a line wherever the list has one: how much brighter than the asphalt 0.35 m to either side
    for side in(-1,1):
        im,s,u=straight(11240,13116,6,5,20);g=im.mean(2);e=hw(s);R=[]
        for d in np.arange(-1.2,.8,.05):
            f=lambda q:np.array([np.interp(side*(e+q)[k],u,g[:,k]) for k in range(0,len(s),2)]);R.append(f(d)-.5*(f(d-.35)+f(d+.35)))
        R=np.array(R);R=np.stack([np.convolve(r,np.ones(5)/5,'same') for r in R]);k=R.argmax(0);b=R.max(0);S=s[::2];on=np.zeros(len(S),bool);dash=on.copy()
        for q in L:
            if q[0]==side:on|=(S>=q[1])&(S<=q[2]);dash|=(S>=q[1]-1)&(S<=q[2]+1)&(len(q)>3)
        d=np.arange(-1.2,.8,.05)[k];ok=on&~dash&(b>6);print('side',side,'line seen on',round(float((b[on&~dash]>6).mean()),3),'of its length; without one the picture shows something bright on',round(float((b[~on]>12).mean()),3),'; from the edge of the course to the middle of the line',np.percentile(d[ok],[10,50,90]).round(2));miss=S[on&~dash&(b<=6)];g_=np.split(miss,np.flatnonzero(np.diff(miss)>3)+1) if len(miss) else [];print('  not seen:',[(round(float(x[0])),round(float(x[-1]))) for x in g_ if len(x)>8])
