# what stands beside the road besides houses and trees: ROAD=lapunt python3 things.py, ten seconds, after marks.py. writes things.json: one entry a thing, {kind, p: [[E, N], ..], s: metre of the course nearest to it, h: height in metres, and what else is said below}
# four sources: eye.json, read off by eye from the straightened picture (near.py), places good to about half a metre: things [kind, [[metre, right of the middle], ..], {more}], cars [metre, right, how many, how far apart along, across, turned by]. marks.json: the guide posts, found in three flights. steps in the ground model at 0.5 m. the topographic model and the map of power lines, whose corners are the masts
# how high a wall stands is measured, if eye.json does not say: the ground on its outer side, or the surface model at the wall itself, above the ground on the side of the road
# kinds. lines: wall (h how far it stands up, of stone or white), bank (a step in the ground beside the road, up 1: the ground is higher beyond it), fence, rail (guard rail at the edge), drain (channel of steel across the road), lift (its corners are the masts), wire (power line, corners are its masts, h: 380 kV 50 m, guessed from the shadow, below that 26; of wood: a small line of n wires, gap metres apart)
# points: pole, pylon, trough, bench, culvert, post, guide (guide post at the edge), bales, box, car (parked, a the way it points as a compass bearing), slab, board
from way import *
OUT=[];S_=lambda q:int(TW.query(np.mean(np.reshape(q,(-1,2)),0))[1])
def add(kind,q,**m):q=np.reshape(np.array(q,float),(-1,2));OUT.append(dict(kind=kind,p=np.round(q,1).tolist(),s=S_(q),**m))
sea=lambda kind,q,**m:add(kind,follow(q),**m)          # places given as metre of the course and distance to the right of its middle
G=heights('ground');TP=heights('top');M=np.arange(0,len(WAY)-1);U=np.arange(0,9.,.25);w=hw(M)
def ground(p,G=G):
    x=((p[...,0]-E0)*2-.5);y=((TOP-p[...,1])*2-.5);i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=x-i;fy=y-j;o=[G[j+b,i+a] for b in(0,1) for a in(0,1)];return o[0]*(1-fx)*(1-fy)+o[1]*fx*(1-fy)+o[2]*(1-fx)*fy+o[3]*fx*fy
def stands(q):   # how high a wall is: what the outer side or the wall itself lies above the side of the road, in the middle of its length. a crown of a tree over it does not count, so the lower third of what the surface model says
    q=dense(q);q=np.concatenate([a+(b-a)*np.linspace(0,1,max(2,int(abs(b[0]-a[0]))+1))[:-1,None] for a,b in zip(q,q[1:])]+[q[-1:]]);o=np.sign(q[:,1]);f=lambda d,G:ground(spot(np.c_[q[:,0],q[:,1]+o*d]),G);i=np.minimum(f(-.9,G),f(-.6,G));far=f(.9,G)-i;top=np.max([f(d,TP) for d in(-.25,0,.25,.5)],0)-i;return float(np.median(far)),float(np.percentile(top,33))
# ---------- by eye
for kind,q,m in eye('things'):
    m=dict(m)
    if kind=='wall' and 'h' not in m:a,b=stands(q);m['h']=round(float(np.clip(max(a,min(b,1.3)),.35,3.2)),1);print('wall',q[0],q[-1],'outer side %.1f, on it %.1f:'%(a,b),m['h'])
    sea(kind,q,**m)
for m,u,n,dm,du,turn in eye('cars'):
    for i in range(n):q=spot((m+i*dm,u+i*du))[0];k=S_(q);sea('car',(m+i*dm,u+i*du),a=int((np.degrees(np.arctan2(*AHEAD[k]))+turn)%360))
# ---------- guide posts: what is bright beside the edge on both sides at the same metre, or very bright on one, and not two within twelve metres
if FRAME.get('POSTS'):
    P=[p for p in json.load(open(HERE+'marks.json'))['posts'] if any(a<=p[0]<=b for a,b in FRAME['POSTS'])];D={o:np.array([p for p in P if p[1]==o],float).reshape(-1,4) for o in(-1,1)};C=[]
    for o in(-1,1):
        for p in D[o]:q=D[-o];q=q[abs(q[:,0]-p[0])<2.5];C.append((p[2]+min(.35,q[:,2].max() if len(q) else 0),*p))
    keep=[]
    for c in sorted(C,reverse=True):
        if c[0]>.58 and not any(k[2]==c[2] and abs(k[1]-c[1])<12 for k in keep):keep.append(c)
    # one that shade or a car hid: where two stand two to four times the usual distance apart, those between them at even steps, or where something bright is nearby
    for o in(-1,1):
        q=sorted(c[1:] for c in keep if c[2]==o)
        for p,r in zip(q,q[1:]):
            n=round((r[0]-p[0])/27)
            for i in range(1,n if 1<n<5 else 0):
                m=p[0]+(r[0]-p[0])*i/n;c=D[o][abs(D[o][:,0]-m)<3.5];c=c[c[:,2].argmax()] if len(c) else None;m=float(c[0]) if c is not None else m;keep.append((0,m,o,0,float(c[3]) if c is not None else float(hw(m))+.5))
    for _,m,o,v,u in keep:add('guide',beside((m,o*u)),h=1.)
    k=np.sort([c[1] for c in keep if c[2]<0]);print('guide posts',len(keep),'from one to the next on the left',np.percentile(np.diff(k),[10,25,50,75,90]).round(1) if len(k)>1 else '')

# ---------- steps in the ground beside the road, 0.95 m or more within 0.75 m
for side in(-1,1):
    g=ground(WAY[M][:,None]+RIGHT[M][:,None]*(side*U)[None,:,None]);dg=g[:,3:]-g[:,:-3];m=(U[None,:-3]>w[:,None]-.6)&(U[None,:-3]<w[:,None]+3.2)
    for up in(1,-1):
        q=np.where(m,dg*up,-9);k=q.argmax(1);o=np.convolve((q.max(1)>.95).astype(float),np.ones(5)/5,'same')>.5
        for r in np.split(M[o],np.flatnonzero(np.diff(M[o])>4)+1):
            if len(r)<8 or any(a-3<r[len(r)//2]<b+3 for a,b in BRIDGES):continue
            r=np.r_[r[:-1:4],r[-1]];add('bank',beside([(i,side*(U[k[i]]+.37)) for i in r]),h=round(float(np.median([abs(g[i,min(len(U)-1,k[i]+5)]-g[i,max(0,k[i]-1)]) for i in r])),1),up=int(up>0))
# ---------- where the ground falls away by 1.2 m or more within 1.25 m of the edge there is a wall below, and one sees the stones of its top: only for roads that say COPING, and where nothing else stands already. of the walls read by eye on the southern road this finds six in ten, and hardly any that is none
if FRAME.get('COPING'):
    from scipy.ndimage import median_filter
    n_=len(WAY);al=np.arange(n_);wa=hw(al.astype(float));A_=np.arange(-.5,1.26,.25);made=0;SKIP=np.zeros(n_,bool)
    for a,b in [*BRIDGES,*ROOFS]:SKIP[max(0,a-4):b+5]=True
    for side in(-1,1):
        g=ground(WAY[:,None]+RIGHT[:,None]*(side*(wa[:,None]+A_[None]))[...,None]);k=np.nan_to_num(np.nanmedian(g[:,:2],1)-np.nanmin(g,1))>1.2;k=median_filter(k.astype(np.uint8),13)>0;k&=~SKIP
        for o in OUT:
            if o['kind'] in('wall','rail','fence'):
                for p,q in zip(o['p'],o['p'][1:]):
                    d,j=TW.query([p,q]);j.sort()
                    if np.sign((np.array(p)-WAY[TW.query(p)[1]])@RIGHT[TW.query(p)[1]])==side and d.min()<9:k[max(0,j[0]-3):j[1]+4]=False
        for r in np.split(al[k],np.flatnonzero(np.diff(al[k])>3)+1):
            if len(r)>=12:r=np.r_[r[:-1:6],r[-1]];add('wall',beside([(i,side*(wa[i]+.45)) for i in r]),of='stone',h=.35);made+=1
    print('tops of walls below the road',made)
# ---------- ski lifts and power lines
for k,n,l in tm('lifts'):
    if TW.query(l)[0].min()<1500:add('lift',l,h=9,name=n)
seen={}
for t,q,g in json.load(open(HERE+'raw/wires.json')):
    h=50 if '380' in (q.get('spannung') or '') else 26
    for l in (g if t=='MultiLineString' else [g] if t=='LineString' else []):
        for a,b in zip(l,l[1:]):seen[tuple(sorted((tuple(a[:2]),tuple(b[:2]))))]=h
for h in(50,26):
    q_=sorted(k for k,v in seen.items() if v==h)
    while q_:         # single spans joined to lines
        l=list(q_.pop());go=True
        while go:
            go=False
            for q in q_:
                for a,b in(q,q[::-1]):
                    if a==l[-1] and b not in l:l.append(b);q_.remove(q);go=True;break
                    if a==l[0] and b not in l:l.insert(0,b);q_.remove(q);go=True;break
                if go:break
        l=np.array(l);d=TW.query(l)[0]
        # only the part that is in sight: up to 2.6 km from the road
        for g in np.split(np.arange(len(l)),np.flatnonzero(np.diff((d<2600).astype(int)))+1):
            if len(g)>1 and d[g[0]]<2600 and d[g].min()<1500:add('wire',l[g],h=h)
# ---------- nothing nearer to the edge of the course than ROOM. where the course has to be wider than the road, in the tight bends, and where it was measured a little wide, walls, rails, posts and cars step back by what is missing (back: metres). two cars that stood in the road itself above the start are left out
CAR=lambda q,a:[q+i*2.2*np.array([np.sin(a),np.cos(a)])+j*.9*np.array([np.cos(a),-np.sin(a)]) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))]
for o in list(OUT):
    k=o['kind'];own={'box':.7,'trough':.6,'culvert':.4}.get(k,.05)
    if k in('drain','lift','wire','bank','slab'):continue
    p=np.array(o['p'],float);first=p.copy()
    if k=='car':
        a=np.radians(o['a']);g=gap(CAR(p[0],a),0,True)
        if g[0]<-1:OUT.remove(o);print('car left out at',o['s']);continue
        for _ in range(20):
            if g[0]>=ROOM:break
            p[0]+=g[3]*(ROOM-g[0]+.01);g=gap(CAR(p[0],a),0,True)
    elif gap(p,own)[0]<ROOM+.04:
        if len(p)>1:p=np.concatenate([p[:1]]+[a+(b-a)*np.linspace(0,1,max(2,int(np.hypot(*(b-a))/1.5)+1))[1:,None] for a,b in zip(p,p[1:])]);first=p.copy()
        for _ in range(20):
            G=[gap(q,own) for q in p]
            if min(g[0] for g in G)>=ROOM+.05:break
            for q,g in zip(p,G):
                if g[0]<ROOM+.05:q+=g[3]*(ROOM+.06-g[0])
    m=float(np.hypot(*(p-first).T).max())
    if m>.005:o['p']=np.round(p,2).tolist();o['back']=round(m,2)
B_=[o for o in OUT if 'back' in o];print('stepped back',len(B_),'things, at most',max([o['back'] for o in B_],default=0),'m')
json.dump(OUT,open(HERE+'things.json','w'),separators=(',',':'));import collections;print(collections.Counter(o['kind'] for o in OUT),os.path.getsize(HERE+'things.json')//1000,'kB');print('metres',{k:round(sum(float(np.hypot(*np.diff(np.array(o['p']),axis=0).T).sum()) for o in OUT if o['kind']==k)) for k in('wall','bank','fence','rail','lift','wire')})
