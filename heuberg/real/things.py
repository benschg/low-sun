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
for m in(994,1273,1605,1915,3012,3075,3147,3179,3322,3342,7690,7771,7798,8020,8142,8471,8519,8545,8572,8667,8750,8773,8812,8855,8943,9091,9159,9234,9633,10414):w=float(hw(m));sea('drain',[(m-1.2,-w),(m+1.2,w)],h=0)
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
            r=np.r_[r[:-1:4],r[-1]];sea('bank',[(i,side*(U[k[i]]+.37)) for i in r],h=round(float(np.median([abs(g[i,min(len(U)-1,k[i]+5)]-g[i,max(0,k[i]-1)]) for i in r])),1),up=int(up>0))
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
    q=beside([a,b]);v=q[1]-q[0];az=np.degrees(np.arctan2(v[0],v[1]));foot=q[0] if np.cos(np.radians(az-325))>0 else q[1];add('pole',foot,h=round(float(np.clip(np.hypot(*v)/(1.35 if 3500<a[0]<8900 else 1.08),6.5,10)),1))
sea('wire',[(12882.6,-38),(12885.5,0),(12887.8,30)],h=7,n=3,gap=1.4,of='wood')          # three wires seen where they cross the road, from the pole in the meadow; where the pole on the right stands, in the wood, is guessed
sea('pylon',(13111.9,-12.6),h=18)
# ---------- single things
for k,q,m in(('trough',(876,-8),{}),('trough',(3447,9),{}),('trough',(11055,5.4),dict(r=2.,of='village')),('trough',(11037,-4.2),dict(r=1.5,of='village')),('bench',(6327,-6.5),{}),('bench',(9079.5,-4),{}),('box',(7742,-5.5),dict(l=6.8,w=1.3,h=1.2,of='white')),('box',(7350,-7.5),dict(l=2,w=1.5,h=1.4,of='white')),('box',(7355,-6.8),dict(l=1.6,w=1.3,h=1.2,of='green')),('box',(11232.5,5.5),dict(l=3,w=1.6,h=1.2,of='white')),('box',(245,-3),dict(l=.8,w=.8,h=.8,of='yellow')),('slab',(161,-14.3),dict(l=1.6,w=3.4)),('slab',(164.3,-14.5),dict(l=1.6,w=2)),('slab',(180,-13.5),dict(l=2.2,w=11)),('board',(5877,-6.3),dict(l=4,w=.2,h=1.2))):sea(k,q,**m)
for q in((309,-3.6),(1571,-4),(1851,-5),(1933,5.2),(2045,-5),(2049,4.6),(2064,4.6)):sea('culvert',q,h=.6)
for q in((2454,-3.6),(2458,-3.5),(2462,-3.4),(3415.4,3.6),(3686.6,-4.9),(5565,-2.5),(5605,-2.5),(5612,-2.6),(5636,-4),(5640,-3.6)):sea('post',q,h=1.)
# guide posts, white with a black top, a metre high, on both sides from the village down: read off at 0.1 m (paint.py show=), then moved to the brightest spot nearby
import paint as PT
for side,l in((-1,(11195,11229,11264,11324,11354,11387,11417,11653.5,11685,11711,(11777.7,-4.5),(11788.2,-4.3),11813,11837.5,11860.5,(11879.2,-3.25),11913.5,11944.5,12031.5,12105,12138.5,12160.5,12182.5,12207,12236.5,12273,12300.5,12322.5,12346,12376,12410,12439.5,12487,12947,12987.5)),(1,((11273,2.6),11318.5,11354.5,11406.5,11437,11574,11603.5,11640.5,11710.5,11742.5,11759.5,11774.5,11794,11816,11838.5,11879.5,11925.5,11945.5,11974.5,12002,12031.5,12054.5,12081.5,12103,12130,12160.5,12185,12206.5,12299.5,12340,12373,12409.5,12433,(12456.5,2.75),(12486,3.5),(12725.4,3.2),12946.5,12988,13055,13067))):
    for m in l:
        if type(m) is tuple:sea('guide',m,h=1.);continue
        im,s_,u_=PT.straight(m-.8,m+.8,7,10,10);g=im.min(2);g=cv2.GaussianBlur(g,(0,0),1.)-cv2.GaussianBlur(g,(0,0),3.);e=side*u_-float(hw(m));g[(e<-.1)|(e>1.05)]=-99;j,i=np.unravel_index(g.argmax(),g.shape);sea('guide',(s_[i],u_[j]),h=1.)
for a,b in(((5,10.9),(4.1,13.1)),((4.1,13.1),(6.7,12.6)),((5,10.9),(6.7,12.6))):q=np.array([a,b]);r=WAY[13112]+q[:,:1]*AHEAD[13109:13116].mean(0)+q[:,1:]*RIGHT[13109:13116].mean(0);add('board',r.mean(0),l=round(float(np.hypot(*(r[1]-r[0]))),1),w=.1,h=1.8,a=int(np.degrees(np.arctan2(*(r[1]-r[0])))%180),of='triangle')     # three boards joined to a triangle on the island at the main road
for q,n in(((10666,-19.5),4),((10781,-12),4),((11251,24),16),((11945,13),45),((11664,8.4),8)):sea('bales',q,n=n,h=1.2)
# cars that stand there in the picture: metre, right of the middle, how many, how far apart along the road, and across to it, turned by so many degrees from the direction of the road
for m,u,n,dm,du,turn in((2,-7.5,5,3.2,1.6,35),(1.5,5.2,6,2.6,0,90),(26,5,4,3.,-.5,80),(31,-14,4,3,0,90),(46.5,-21,6,.2,3.,75),(62,15,3,2,-2,95),(557.5,5.4,3,2.6,0,95),(567,5.4,3,2.8,-.2,95),(603,6,1,0,0,10),(10358,-14.5,2,3,-3.5,40),(10369,-22.5,1,0,0,60),(10374,-24,6,2.6,.3,90),(10415,-11,3,.2,-3,0),(10414.5,-24.5,1,0,0,-15),(10840,16,2,-2,6,75),(10848,-6.5,1,0,0,80),(10955.5,-7.5,1,0,0,85),(10983.5,-6.5,2,2.2,.8,75),(11082,8,1,0,0,85),(11106.5,-8,1,0,0,-30),(11115.5,-20,1,0,0,-30),(11195,19.5,3,2.8,-3.7,40),(11213,15.5,1,0,0,-60),(11219.5,20.5,1,0,0,-60)):
    for i in range(n):q=beside((m+i*dm,u+i*du))[0];k=S_(q);sea('car',(m+i*dm,u+i*du),a=int((np.degrees(np.arctan2(*AHEAD[k]))+turn)%360))
json.dump(OUT,open(HERE+'things.json','w'),separators=(',',':'));import collections;print(collections.Counter(o['kind'] for o in OUT),os.path.getsize(HERE+'things.json')//1000,'kB');print('metres',{k:round(sum(float(np.hypot(*np.diff(np.array(o['p']),axis=0).T).sum()) for o in OUT if o['kind']==k)) for k in('wall','bank','fence','rail','lift','wire')})
