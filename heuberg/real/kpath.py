# the course as the game rides it, and the way from its world to the Swiss grid and back. frame.json holds the origin, the turn and the height of the world, start and finish. course.py writes them into the course file, from where the run file takes them, and k2/facts.mjs checks that they are the same
# world: x = dE cos T + dN sin T, y = dN cos T - dE sin T, z = height above the sea - BASE, with dE = E - OE, dN = N - ON. a direction in the world is the compass bearing + TURN
import re,json,math,os,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/';F=json.load(open(HERE+'frame.json'));OE,ON,BASE=F['OE'],F['ON'],F['BASE'];T=math.radians(F['TURN']);cT,sT=math.cos(T),math.sin(T);COURSE=HERE+'../../site/run-heuberg-course.js'
toEN=lambda x,y:(OE+x*cT-y*sT,ON+y*cT+x*sT)
toXY=lambda e,n:((e-OE)*cT+(n-ON)*sT,(n-ON)*cT-(e-OE)*sT)
sst=lambda x:x*x*(3-2*x)
def course(f=COURSE):
    t=open(f).read();g=lambda n:float(re.search(r'\b'+n+r'=(-?[\d.]+)',t).group(1));l=lambda n:json.loads(re.search(r'\b'+n+r'=(\[[^\]]*\])',t).group(1));return dict(X0=g('X0'),Y0=g('Y0'),HEAD=g('HEAD'),TOPZ=g('TOPZ'),LEN=g('LEN'),HW=l('HW'),SEGS=l('SEGS'))
def path(c,step=.5):   # the same sums as Path in world.js, z in metres above the sea; e, n: the Swiss grid
    S=c['SEGS'];seg=[(2,0,S[1]/1e4)]+[(c['LEN'],S[i]/1e5,S[i+1]/1e4) for i in range(0,len(S),2)];X=[];Y=[];Z=[];H=[];K=[];G=[];x=y=z=h=k0=0.;g0=seg[0][2]
    for L,k1,g1 in seg:
        n=round(L/step)
        for i in range(n):w=sst((i+.5)/n);k=k0+(k1-k0)*w;g=g0+(g1-g0)*w;X.append(x);Y.append(y);Z.append(z);H.append(h);K.append(k);G.append(g);h+=k*step;x+=math.sin(h)*step;y+=math.cos(h)*step;z-=g*step
        k0=k1;g0=g1
    X,Y,Z,H=map(np.array,(X,Y,Z,H));i=round(2/step);a=c['HEAD']+T-H[i];q,p=math.cos(a),math.sin(a);dx=X-X[i];dy=Y-Y[i];x=c['X0']+dx*q+dy*p;y=c['Y0']-dx*p+dy*q;e,n=toEN(x,y);return dict(x=x,y=y,e=e,n=n,z=Z+c['TOPZ']-Z[i],h=H+a,k=np.array(K),g=np.array(G))
half=lambda c,s:np.interp(s,np.arange(len(c['HW']))*20.,np.array(c['HW'])/100.)
if __name__=='__main__':   # how far the course is off the surveyed middle and off its height
    from scipy.spatial import cKDTree
    from load import even
    c=course();p=path(c);L=np.load(HERE+'trace.npz');d=np.r_[0,np.cumsum(np.hypot(*np.diff(L['Q'],axis=0).T))];S=np.arange(0,d[-1],.1);Q=np.c_[np.interp(S,d,L['Q'][:,0]),np.interp(S,d,L['Q'][:,1])];t=cKDTree(Q);q,j=t.query(np.c_[p['e'],p['n']]);z=np.interp(S,d,L['z'])[j];s=np.arange(len(q))*.5
    print('length %.1f'%s[-1],'off the surveyed middle: median %.2f, 95 %% %.2f, 99 %% %.2f, worst %.2f at %d'%(*np.percentile(q,[50,95,99]),q.max(),s[q.argmax()]));dz=p['z']-z;print('height less the survey: 1 %% %.2f, median %.2f, 99 %% %.2f, worst %.2f / %.2f'%(*np.percentile(dz,[1,50,99]),dz.min(),dz.max()))
    f=lambda v,m:[(int(s[i]),round(float(v[i]),1)) for i in range(0,len(v),20) if abs(v[i])>m];print('over 0.8 m beside it at',f(q,.8));print('height over 0.5 m off at',f(dz,.5))
