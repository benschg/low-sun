# Measures finished hikers: python measure.py <folder> a b c d   planted feet go back at the speed of the ground (mean over the points below 1.2 cm; a foot that swings past low counts as well), tips of the poles, arm inside the pack
import sys,os,numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));import pack
for w in sys.argv[2:]:
    h,v,ix,cl=pack.read(f'{sys.argv[1]}/hiker_{w}.json');B=h['bones'];pack.check(f'{sys.argv[1]}/hiker_{w}.json')
    dom=v['b'][np.arange(len(v)),v['w'].argmax(1)];ft=np.isin(dom,[i for i,b in enumerate(B) if 'Foot' in b or 'Toe' in b])
    o=h['clips']['walk'];n=o['n'];p=np.array([pack.posed(v,cl[o['first']+i]) for i in range(n)]);want=-o['stride']/n*o['fps'];s=[];side=[]
    for i in range(n):
        a,b=p[i],p[(i+1)%n];m=ft&(a[:,2]<.012)&(b[:,2]<.012)
        if m.sum()>5:s.append(((b-a)[m,1]*o['fps']-want).mean());side.append(np.abs((b-a)[m,0]*o['fps']).mean())
    s=np.array(s);print('  walk: ground speed wanted %.2f m/s, off by mean %.3f worst %.3f m/s, sideways worst %.3f, frames with contact %d/%d'%(want,np.abs(s).mean(),np.abs(s).max(),max(side),len(s),n))
    for b in B:
        if 'ole' not in b:continue
        m=np.where(dom==B.index(b))[0];tip=m[np.argsort(v['p'][m][:,2])] if 0 else m
        for c,q in h['clips'].items():
            z=np.array([pack.posed(v[m],cl[q['first']+i]) for i in range(q['n'])]);t=z[...,2].min(1);print('   ',b,c,'tip z %.3f..%.3f, on ground (<1.5 cm) %d/%d'%(t.min(),t.max(),(t<.015).sum(),q['n']),end='')
            if c=='walk':
                e=z[...,2].argmin(1);y=z[np.arange(n),e,1];g=[(y[(i+1)%n]-y[i])*o['fps'] for i in range(n) if t[i]<.015 and t[(i+1)%n]<.015];print('  speed on ground %.2f..%.2f'%(min(g),max(g)) if g else '',end='')
            print()
    k=B.index('Pack');full=ix[:h['lods'][0][1]//3].astype(int);P=v['p'].astype(float);T=P[full[(dom[full]==k).all(1)]];used=np.unique(full)
    arm=used[np.isin(dom[used],[i for i,b in enumerate(B) if any(q in b for q in('UpperArm','orearm','Hand','Finger'))])];out=[]
    for c,q in h['clips'].items():
        worst=(0,0);nf=0
        for i in range(0,q['n'],1):
            f=cl[q['first']+i];x=pack.posed(v[arm],f)-f[k,4:7];Q=f[k,:4]*[1,-1,-1,-1];t=2*np.cross(Q[1:],x);x=x+Q[0]*t+np.cross(Q[1:],t)
            lo,hi=T.min((0,1)),T.max((0,1));x=x[((x>lo)&(x<hi)).all(1)]
            if not len(x):continue
            a=T[None]-x[:,None,None];l=np.linalg.norm(a,axis=3);A,b_,C=a[:,:,0],a[:,:,1],a[:,:,2];num=(A*np.cross(b_,C)).sum(2);den=l.prod(2)+(A*b_).sum(2)*l[:,:,2]+(b_*C).sum(2)*l[:,:,0]+(C*A).sum(2)*l[:,:,1];wn=np.abs(2*np.arctan2(num,den).sum(1)/(4*np.pi));m=int((wn>.5).sum());nf+=m>0;worst=max(worst,(m,i))
        out.append(f'{c}: {worst[0]} points at worst (frame {worst[1]}), frames {nf}')
    print('  arm in the pack:',' | '.join(out))
