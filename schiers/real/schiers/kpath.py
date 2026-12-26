# the road to Küblis as the game rides it, in the Swiss grid: the same sums as Path in world.js
import re,json,math,numpy as np
def course(f):
    t=open(f).read();g=lambda n:float(re.search(r'\b'+n+r'=(-?[\d.]+)',t).group(1));l=lambda n:json.loads(re.search(n+r'=(\[[^\]]*\])',t).group(1));return dict(X0=g('X0'),Y0=g('Y0'),HEAD=g('HEAD'),TOPZ=g('TOPZ'),LEN=g('LEN'),HW=l('HW'),SEGS=l('SEGS'))
OE,ON=2776115.86038391,1200484.36101069;T=math.radians(119);cT,sT=math.cos(T),math.sin(T)
toEN=lambda x,y:(OE+x*cT-y*sT,ON+y*cT+x*sT)
toXY=lambda e,n:((e-OE)*cT+(n-ON)*sT,(n-ON)*cT-(e-OE)*sT)
sst=lambda x:x*x*(3-2*x)
def path(c,step=.5):
    S=c['SEGS'];seg=[(2,0,S[1]/1e4)]+[(c['LEN'],S[i]/1e5,S[i+1]/1e4) for i in range(0,len(S),2)];X=[];Y=[];Z=[];H=[];K=[];G=[];x=y=0.;z=0.;h=0.;k0=0.;g0=seg[0][2]
    for L,k1,g1 in seg:
        n=round(L/step)
        for i in range(n):
            w=sst((i+.5)/n);k=k0+(k1-k0)*w;g=g0+(g1-g0)*w;X.append(x);Y.append(y);Z.append(z);H.append(h);K.append(k);G.append(g);h+=k*step;x+=math.sin(h)*step;y+=math.cos(h)*step;z-=g*step
        k0=k1;g0=g1
    X,Y,Z,H=map(np.array,(X,Y,Z,H));i=round(2/step);a=c['HEAD']+T-H[i];q,p=math.cos(a),math.sin(a);dx=X-X[i];dy=Y-Y[i];return dict(x=c['X0']+dx*q+dy*p,y=c['Y0']-dx*p+dy*q,z=Z+c['TOPZ']-Z[i],h=H+a,k=np.array(K),g=np.array(G))
if __name__=='__main__':
    c=course('/home/claude/schiers/site/run-kueblis-course.js');p=path(c);e,n=toEN(p['x'],p['y']);L=np.load('../line.npz');Q=L['Q'];z=L['z']
    from scipy.spatial import cKDTree
    t=cKDTree(Q);d,j=t.query(np.c_[e,n]);print('off the surveyed line',np.percentile(d,[50,95,100]).round(2),'height against the survey',np.percentile(p['z']-z[j],[0,5,50,95,100]).round(2))
    dz=p['z']-z[j]
    print('height differs by over 1 m at',[(int(i/2),round(float(dz[i]),1)) for i in range(0,len(dz),40) if abs(dz[i])>1])
    for s in range(2150,2290,6):i=s*2+4;print(s+2,'%.2f %.2f'%(e[i],n[i]),'z %.2f'%p['z'][i],'h %.1f'%(math.degrees(p['h'][i])-119),'k %.4f'%p['k'][i],'g %.4f'%p['g'][i],'d %.2f'%d[i],'hw',c['HW'][(s+2)//20])
