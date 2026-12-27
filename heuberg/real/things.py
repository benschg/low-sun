# what stands beside the road besides houses and trees: python3 things.py, ten seconds. writes things.json: one entry a thing, {kind, p: [[E, N], ..], s: metre of the course nearest to it, h: height in metres, and what else is said below}
# three sources: read off by eye from the aerial picture at 0.2 m, pulled straight along the whole road (check.py strips .. half=26 k=8 bare), places good to about half a metre. steps in the ground model at 0.5 m. the topographic model and the map of power lines, whose corners are the masts (looked at: every mast of the three ski lifts lies on one)
# kinds. lines: wall (h how far it stands up), bank (a step in the ground beside the road, a wall or a cut slope, up 1: the ground is higher beyond it), fence, rail (guard rail at the edge, seen only as a thin line), drain (channel of steel across the road), lift (a drag lift, corners are its masts, the first and last its stations), wire (line of 50 and 66 kV, corners are its masts, 26 m; of wood: a small line of n wires, gap metres apart)
# points: pole (of wood, for power or telephone, h from its shadow), pylon, trough (basin with water), bench, culvert (mouth of a pipe with a head of concrete), post, guide (guide post at the edge), bales (hay in white foil), box (container, small hut, trailer), car (parked, a the way it points as a compass bearing), slab, stones, swing
from way import *
OUT=[];S_=lambda q:int(TW.query(np.mean(np.reshape(q,(-1,2)),0))[1])
def add(kind,q,**m):q=np.reshape(np.array(q,float),(-1,2));OUT.append(dict(kind=kind,p=np.round(q,1).tolist(),s=S_(q),**m))
sea=lambda kind,q,**m:add(kind,follow(q),**m)          # places given as metre of the course and distance to the right of its middle
# ---------- walls and fences
sea('wall',[(3300,-4.4),(3304,-4.2),(3310,-3.4)],h=.8,of='white')
sea('wall',[(4568,-9.5),(4578,-5.5),(4590,-4.3)],h=.9,of='stone');sea('wall',[(4622,-13),(4627,-8),(4633,-5)],h=.8,of='stone')
sea('wall',[(5403,2.2),(5430,2.6),(5462,2.3)],h=.9,of='stone');sea('wall',[(5474,3.2),(5486,2.8),(5500,2.2)],h=.8,of='stone');sea('wall',[(5742,2.2),(5790,2.3)],h=.7,of='stone')
sea('wall',[(5792,-2.8),(5810,-2.8)],h=.9,of='white');sea('wall',[(6400,-2.7),(6429,-2.5)],h=1.9,of='white');sea('wall',[(4647,2.3),(4664,2.3)],h=.5,of='stone')
sea('wall',[(6785,23.5),(6789,20.5),(6795,20),(6802,20.5)],h=.8,of='stone')
sea('wall',[(10587,3.2),(10600,5.2),(10612,4.4),(10626,2.8)],h=1.,of='stone');sea('wall',[(10631,2.6),(10645,2.8),(10649,4.5),(10651,9)],h=.6,of='stone')
sea('wall',[(10876,-10),(10874,-5.5),(10868,-4),(10852,-4.2)],h=.6,of='white');sea('wall',[(10880,-4.6),(10890,-3.6),(10902,-4.2)],h=.8,of='white');sea('wall',[(10822,2.6),(10843,2.7),(10835,12)],h=.5,of='white');sea('wall',[(10863,2.6),(10876,2.6)],h=.5,of='white')
sea('wall',[(10967,26),(10966,3),(11000,2.7)],h=.8,of='stone');sea('wall',[(11113,4),(11111,16),(11109,26)],h=.6,of='stone');sea('wall',[(12514,3.9),(12654,3.9)],h=.4,of='white')
sea('fence',[(4288.5,-26),(4287,-17),(4286,-4)],h=1.1);sea('fence',[(4646,4),(4647,26)],h=1.1);sea('fence',[(4603,13),(4608,19)],h=1.1);sea('fence',[(4466.5,2.8),(4472.5,2.8)],h=1.)
sea('fence',[(5847,-2.8),(5866,-3.2),(5866.5,-14)],h=1.1);sea('fence',[(5904.5,-14),(5903.5,-3.2),(5915,-2.8),(5990,-2.7)],h=1.1);sea('fence',[(6177,26),(6197,17),(6210,14.5),(6224,13)],h=1.1)
sea('fence',[(6505.5,3.5),(6509,10),(6512,17),(6513,26)],h=1.1,of='garden');sea('fence',[(10433,-25),(10434,-14),(10437,-7),(10441.5,-3.4)],h=1.2);sea('fence',[(11150,4.6),(11167,4.6),(11167,15),(11150,15),(11150,4.6)],h=1.2)
for a,b,u in((11963.5,12004,-3.3),(12053,12079,-3.3),(12081.5,12103.5,-3.3),(12514,12654,3.7)):sea('rail',[(a,u),(b,u)],h=.8)       # seen at 0.1 m (paint.py): a grey edge with a thin shadow behind it. on the right side from 12725 to 12960 there is none
for m in(994,1273,1605,1915,3012,3075,3147,3179,3322,3342,7690,7771,7798,8020,8142,8471,8519,8545,8572,8667,8750,8773,8812,8855,8943,9091,9159,9234,9633,10414):w=float(hw(m));add('drain',beside([(m-1.2,-w),(m+1.2,w)]),h=0)
# ---------- steps in the ground beside the road, 0.95 m or more within 0.75 m
G=heights('ground');M=np.arange(0,len(WAY)-1);U=np.arange(0,9.,.25);w=hw(M)
def ground(p):
    x=((p[...,0]-E0)*2-.5);y=((TOP-p[...,1])*2-.5);i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=x-i;fy=y-j;o=[G[j+b,i+a] for b in(0,1) for a in(0,1)];return o[0]*(1-fx)*(1-fy)+o[1]*fx*(1-fy)+o[2]*(1-fx)*fy+o[3]*fx*fy
for side in(-1,1):
    g=ground(WAY[M][:,None]+RIGHT[M][:,None]*(side*U)[None,:,None]);dg=g[:,3:]-g[:,:-3];m=(U[None,:-3]>w[:,None]-.6)&(U[None,:-3]<w[:,None]+3.2)
    for up in(1,-1):
        q=np.where(m,dg*up,-9);k=q.argmax(1);o=np.convolve((q.max(1)>.95).astype(float),np.ones(5)/5,'same')>.5
        for r in np.split(M[o],np.flatnonzero(np.diff(M[o])>4)+1):
            if len(r)<8 or any(a-3<r[len(r)//2]<b+3 for a,b in BRIDGES):continue
            r=np.r_[r[:-1:4],r[-1]];add('bank',beside([(i,side*(U[k[i]]+.37)) for i in r]),h=round(float(np.median([abs(g[i,min(len(U)-1,k[i]+5)]-g[i,max(0,k[i]-1)]) for i in r])),1),up=int(up>0))
# ---------- ski lifts and power lines. the masts of the lifts are single poles with a cross bar, 9 m high (their shadows are 9 to 10 m long, those of the trees beside them 1.05 times as long as the trees are high)
for k,n,l in tm('lifts'):
    if n!='Pany':add('lift',l,h=9,name=n)
seen=set()
for t,q,g in json.load(open(HERE+'raw/wires.json')):
    if t=='MultiLineString':
        for l in g:
            for a,b in zip(l,l[1:]):seen.add(tuple(sorted((tuple(a),tuple(b)))))
seen=sorted(seen)
while seen:         # single spans joined to lines
    l=list(seen.pop());go=True
    while go:
        go=False
        for q in seen:
            for a,b in(q,q[::-1]):
                if a==l[-1] and b not in l:l.append(b);seen.remove(q);go=True;break
                if a==l[0] and b not in l:l.insert(0,b);seen.remove(q);go=True;break
            if go:break
    if TW.query(np.array(l))[0].min()<1500:add('wire',l,h=26)
# ---------- poles: both ends of what is seen. the foot is the end the shadow points away from (north-west in these pictures, about 325 degrees)
for a,b in(((10580,-2.5),(10587,-11.5)),((11972.5,-5),(11978.5,-9.6)),((11932,-1.5),(11932,5)),((12250.2,-10.9),(12258.7,-16.5)),((12454,4.4),(12457,13.7)),((11703,5),(11707,8)),((11740.6,-3.5),(11744.4,-.4)),((13037.5,-6.6),(13041.9,-.5)),((13025.7,-40),(13031.4,-32.4)),((12882.6,-38),(12887.4,-43.7)),((7689.3,-1),(7694.4,7.5)),((7689.3,-30.4),(7696,-21.5)),((3431,4),(3433.7,.5)),((3415,24),(3417.5,18)),((9171.5,-23.5),(9176.7,-19))):
    q=spot([a,b]);v=q[1]-q[0];az=np.degrees(np.arctan2(v[0],v[1]));foot=q[0] if np.cos(np.radians(az-325))>0 else q[1];add('pole',foot,h=round(float(np.clip(np.hypot(*v)/(1.35 if 3500<a[0]<8900 else 1.08),6.5,10)),1))
sea('wire',[(12882.6,-38),(12885.5,0),(12887.8,30)],h=7,n=3,gap=1.4,of='wood')          # three wires seen where they cross the road, from the pole in the meadow; where the pole on the right stands, in the wood, is guessed
sea('pylon',(13111.9,-12.6),h=18)
# ---------- single things
for k,q,m in(('trough',(876,-8),{}),('trough',(3447,9),{}),('trough',(11055,5.4),dict(r=2.,of='village')),('trough',(11037,-4.2),dict(r=1.5,of='village')),('bench',(6327,-6.5),{}),('bench',(9079.5,-4),{}),('box',(7742,-5.5),dict(l=6.8,w=1.3,h=1.2,of='white')),('box',(7350,-7.5),dict(l=2,w=1.5,h=1.4,of='white')),('box',(7355,-6.8),dict(l=1.6,w=1.3,h=1.2,of='green')),('box',(11232.5,5.5),dict(l=3,w=1.6,h=1.2,of='white')),('box',(245,-3),dict(l=.8,w=.8,h=.8,of='yellow')),('slab',(161,-14.3),dict(l=1.6,w=3.4)),('slab',(164.3,-14.5),dict(l=1.6,w=2)),('slab',(180,-13.5),dict(l=2.2,w=11)),('board',(5877,-6.3),dict(l=4,w=.2,h=1.2))):sea(k,q,**m)
for q in((309,-3.6),(1571,-4),(1851,-5),(1933,5.2),(2045,-5),(2049,4.6),(2064,4.6)):sea('culvert',q,h=.6)
for q in((2454,-3.6),(2458,-3.5),(2462,-3.4),(3415.4,3.6),(3686.6,-4.9),(5565,-2.5),(5605,-2.5),(5612,-2.6),(5636,-4),(5640,-3.6)):sea('post',q,h=1.)
# guide posts, white with a black top, a metre high, on both sides from the village down: read off at 0.1 m (paint.py show=), places in the Swiss grid, each looked at
for q in((2775258.0,1198563.2),(2775224.8,1198567.5),(2775189.6,1198572.4),(2775130.4,1198580.8),(2775100.9,1198589.9),(2775071.5,1198606.1),(2775045.2,1198621.5),(2774849.5,1198753.9),(2774824.1,1198771.3),(2774800.8,1198781.5),(2774745.8,1198819.1),(2774744.6,1198830.6),(2774753.9,1198855.8),(2774775.3,1198870.7),(2774798.2,1198875.8),(2774816.8,1198878.9),(2774850.5,1198885.0),(2774876.8,1198897.8),(2774885.0,1198975.6),(2774914.7,1199041.5),(2774946.9,1199053.0),(2774965.9,1199061.9),(2774980.1,1199076.8),(2774987.9,1199098.5),(2774991.1,1199127.7),(2774995.2,1199164.2),(2775002.4,1199191.1),(2775006.9,1199210.8),(2774994.4,1199222.8),(2774977.7,1199207.8),(2774972.7,1199173.8),(2774954.1,1199148.2),(2774907.0,1199138.2),(2774858.8,1199225.2),(2774839.9,1199257.5),(2775181.9,1198580.0),(2775137.1,1198587.1),(2775103.4,1198596.8),(2775058.5,1198622.2),(2775032.6,1198637.9),(2774916.4,1198709.5),(2774892.6,1198727.2),(2774864.2,1198750.6),(2774803.6,1198787.7),(2774773.7,1198797.9),(2774761.6,1198806.7),(2774754.4,1198818.1),(2774753.0,1198835.8),(2774761.5,1198853.1),(2774778.7,1198864.8),(2774818.1,1198872.5),(2774863.8,1198882.2),(2774881.7,1198893.2),(2774898.3,1198919.6),(2774898.8,1198948.6),(2774891.5,1198977.1),(2774891.2,1198998.5),(2774901.9,1199020.9),(2774917.1,1199034.9),(2774940.8,1199044.1),(2774969.7,1199056.2),(2774987.1,1199075.5),(2774994.5,1199097.2),(2775008.9,1199188.2),(2775002.4,1199228.7),(2774970.9,1199212.0),(2774966.4,1199176.1),(2774955.3,1199157.6),(2774936.2,1199147.4),(2774906.9,1199145.3),(2774769.9,1199034.0),(2774865.9,1199226.2),(2774844.0,1199263.3),(2774779.2,1199281.7),(2774769.2,1199286.4)):add('guide',q,h=1.)
for q,l,a in(((2774760.2, 1199327.2),2.4,110),((2774761.0, 1199328.0),2.6,167),((2774759.9, 1199328.4),2.4,42)):add('board',q,l=l,w=.1,h=1.8,a=a,of='triangle')     # three boards joined to a triangle on the island at the main road
for q,n in(((10666,-19.5),4),((10781,-12),4),((11251,24),16),((11945,13),45),((11664,8.4),8)):sea('bales',q,n=n,h=1.2)
# cars that stand there in the picture: metre, right of the middle, how many, how far apart along the road, and across to it, turned by so many degrees from the direction of the road
for m,u,n,dm,du,turn in((2,-7.5,5,3.2,1.6,35),(1.5,5.2,6,2.6,0,90),(26,5,4,3.,-.5,80),(31,-14,4,3,0,90),(46.5,-21,6,.2,3.,75),(62,15,3,2,-2,95),(557.5,5.4,3,2.6,0,95),(567,5.4,3,2.8,-.2,95),(603,6,1,0,0,10),(10358,-14.5,2,3,-3.5,40),(10369,-22.5,1,0,0,60),(10374,-24,6,2.6,.3,90),(10415,-11,3,.2,-3,0),(10414.5,-24.5,1,0,0,-15),(10840,16,2,-2,6,75),(10848,-6.5,1,0,0,80),(10955.5,-7.5,1,0,0,85),(10983.5,-6.5,2,2.2,.8,75),(11082,8,1,0,0,85),(11106.5,-8,1,0,0,-30),(11115.5,-20,1,0,0,-30),(11195,19.5,3,2.8,-3.7,40),(11213,15.5,1,0,0,-60),(11219.5,20.5,1,0,0,-60)):
    for i in range(n):q=spot((m+i*dm,u+i*du))[0];k=S_(q);sea('car',(m+i*dm,u+i*du),a=int((np.degrees(np.arctan2(*AHEAD[k]))+turn)%360))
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
    elif gap(p,own)[0]<ROOM:
        if len(p)>1:p=np.concatenate([p[:1]]+[a+(b-a)*np.linspace(0,1,max(2,int(np.hypot(*(b-a))/1.5)+1))[1:,None] for a,b in zip(p,p[1:])]);first=p.copy()
        for _ in range(20):
            G=[gap(q,own) for q in p]
            if min(g[0] for g in G)>=ROOM+.02:break
            for q,g in zip(p,G):
                if g[0]<ROOM+.02:q+=g[3]*(ROOM+.03-g[0])
    m=float(np.hypot(*(p-first).T).max())
    if m>.005:o['p']=np.round(p,2).tolist();o['back']=round(m,2)
B_=[o for o in OUT if 'back' in o];print('stepped back',len(B_),'things, at most',max(o['back'] for o in B_),'m')
json.dump(OUT,open(HERE+'things.json','w'),separators=(',',':'));import collections;print(collections.Counter(o['kind'] for o in OUT),os.path.getsize(HERE+'things.json')//1000,'kB');print('metres',{k:round(sum(float(np.hypot(*np.diff(np.array(o['p']),axis=0).T).sum()) for o in OUT if o['kind']==k)) for k in('wall','bank','fence','rail','lift','wire')})
