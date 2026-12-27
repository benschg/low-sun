# the road to Rüti as points a metre apart in the Swiss grid (index = metre of the course), its half widths, and the road to Schiers, which turns off at the second fork. the names are those of schiers/real/schiers/way.py, so that what was written for that survey runs on this one too
from land import *
from scipy.spatial import cKDTree
def _pts(c):p=path(c);return np.c_[toEN(p['x'][::2],p['y'][::2])],p['z'][::2]
CS,CK=rueti(),schiers();WAY,ZW=_pts(CS);KWAY,ZK=_pts(CK);FORK=7790       # KWAY: the road to Schiers. from the fork on it is the other road, as the one to Küblis is in that survey
hw=lambda s,H=CS['HW']:np.interp(np.asarray(s,float)/20,np.arange(len(H)),np.array(H)/100)
hwk=lambda s:hw(s,CK['HW'])
ARM=KWAY[FORK:FORK+340]                  # the road to Schiers, as far as one sees it from the fork
# ---------- whose land a place is. it belongs to this road if the lane below the fork is nearer than any metre of the road to Schiers. everything else stays exactly as that survey has it
TR,TS,TH=cKDTree(WAY[FORK+1:]),cKDTree(KWAY),cKDTree(KWAY[:FORK])         # TH: the stretch both share
def lead(e,n):q=np.c_[np.ravel(e),np.ravel(n)];return(TS.query(q)[0]-TR.query(q)[0]).reshape(np.shape(e))   # by so many metres the lane is nearer
mine=lambda e,n:lead(e,n)>0
def lead_map(e0,top,w,h,c=1.):           # the same for the middles of a grid of cells of c metres, first row in the north. worked out every 8 cells, and one by one only near the line between the two
    e,n=np.meshgrid(e0+np.arange(0,w+8,8)*c+c/2,top-np.arange(0,h+8,8)*c-c/2);g=lead(e,n).astype(np.float32);x,y=np.meshgrid(np.arange(w,dtype=np.float32)/8,np.arange(h,dtype=np.float32)/8);m=cv2.remap(g,x,y,cv2.INTER_LINEAR);j,i=np.nonzero(abs(m)<34*c);m[j,i]=lead(e0+i*c+c/2,top-j*c-c/2);return m
# ---------- read off by eye in the pictures of raw/air_*.jpg, a tenth of a metre a pixel. all places in metres beyond 2770000 and 1200000
# lanes and tracks: how wide, 1 if of gravel, and the middle
LANES=[(2.3,1,[(3232.2,1188.4),(3235.3,1181.8),(3239,1174.4),(3242.6,1167.5),(3246,1161),(3250.2,1151.5),(3254.5,1143),(3259,1135),(3264.5,1127.5),(3271,1120.3),(3279,1114)]),   # s 8002, Untere Clavadielstrasse: two wheel tracks
 (3.3,0,[(3371.4,584),(3372.3,589),(3372.2,595),(3372.2,605),(3371.3,611),(3369.8,616),(3368.8,622),(3368.8,630),(3369.8,638),(3370.4,646),(3370,654)]),   # s 8868, private lane to the houses above
 (3.6,0,[(3398.3,552),(3399.6,546),(3400.2,539),(3400.4,532.5),(3400.8,528)]),   # s 8934, way up to the house at 8924
 (2.2,1,[(3420.8,469.5),(3423,473.5),(3424.7,478),(3426.5,486),(3427.3,491),(3428,500),(3429,515),(3429.5,540),(3431.5,552),(3435,566),(3437,578)]),   # s 8997, two wheel tracks behind the end
 (1.5,1,[(3347,557),(3351.5,546),(3356,536),(3362,524),(3368,512),(3374,500),(3380,488),(3390,472),(3397,462),(3404,452),(3411,440),(3416,430),(3420,421)])]   # path in the meadow west of the last houses
# yards and wider places: 1 if of gravel, and the outline. what of it lies on the road itself does no harm
YARDS=[(1,[(3215,1101),(3220.6,1099.6),(3218.6,1095),(3216,1098)]),                             # s 8093, way out to the field
 (1,[(3217,1094.3),(3212.3,1091.4),(3210,1087),(3208.9,1082),(3207.8,1075),(3210,1075),(3211.4,1083),(3214,1088.5)]),   # right, s 8100 to 8118
 (1,[(3206.3,979.8),(3208.5,976.2),(3213,974.6),(3217,974.3),(3222.8,975.1),(3222,977),(3213,978.2)]),   # left, s 8290 to 8306
 (0,[(3373.6,609.5),(3377,609.5),(3375.2,601),(3377.2,592),(3378.8,586.5),(3375,585),(3373,588),(3373.6,596)]),   # in front of the house at 8872
 (0,[(3368.2,642),(3370,642),(3375.6,632),(3371,630),(3367.6,632)]),
 (0,[(3381,574),(3384.4,577.2),(3388.2,575),(3392.6,567.6),(3387.2,566),(3386.2,557.6),(3384.6,557.6),(3384.4,565)]),   # of the house at 8899, down to the lane at 8903
 (0,[(3394.5,553.5),(3401.2,557.4),(3403,553.6),(3401.6,541),(3398.4,541),(3396.6,547.5)])]         # of the house at 8924
def along(P,step=.5):
    P=np.array(P)+[2770000,1200000];L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.arange(0,L[-1],step);return np.c_[np.interp(t,L,P[:,0]),np.interp(t,L,P[:,1])]
GRAVEL=cKDTree(np.concatenate([along(l) for w,g,l in LANES if g]))
# walls and fences: kind, height in metres, and the line. where they stand was seen in the pictures (a fence by the row of shadows of its posts), the heights are judged by the length of the shadows
WALLS=[('stone',.9,[(3184.1,1377.3),(3187.3,1373.2),(3191.8,1368.6),(3196.4,1364.1),(3199.5,1360),(3202,1356.4),(3202.9,1353.2)]),      # left of the lane, s 7806 to 7832
 ('stone',.7,[(3205.6,1359),(3206.2,1355),(3206.4,1349),(3206.2,1345.5)]),
 ('parapet',.8,[(3162,1368),(3164.5,1366.8),(3167.7,1365.7),(3171.8,1365.3),(3175.5,1366.8),(3178.6,1369.1),(3180.9,1371.4)]),           # pale, outside the needle curve of the road to Schiers
 ('fence',1.,[(3231.5,1207.5),(3233,1201.7),(3233.6,1196.7),(3233.8,1190.8),(3234.6,1185.8)]),('fence',1.,[(3232.3,1185.4),(3231.7,1180),(3231.5,1175.4)]),   # pasture, left, s 7980 to 8014
 ('rail',.7,[(3173.2,987),(3173,984.7),(3173.1,982.2),(3173.6,979.4),(3174.2,977.1)]),                         # outside the needle curve at 8343
 ('wall',.8,[(3394.3,553.8),(3401.3,557.9)]),('wall',.5,[(3375.9,631.5),(3369.7,629.4),(3370,618.8),(3373,612)])]   # yard of the house at 8924, garden of that at 8845
# what else stands about
POLES=[('pylon',3168,1384),('pylon',3278,1185),('pole',3222.5,1406.5),('pole',3251.5,1367)]
# what the land register or the search in the aerial picture takes for paving and is grass or hedge in the 10 cm pictures. BARE: from which to which metre of the lane, and on which side, 1 right: there the plot of the road is wider than its asphalt. ISLES: green between the lane and what runs beside it
BARE=[(7933,7974,-1),(8241,8263,-1),(8263,8290,1),(8418,8502,1),(8418,8502,-1),(8904,8921,-1),(8970,8994,-1)]
ISLES=[[(3366.3,603),(3370.4,602),(3370.6,594),(3370.9,590.3),(3369.5,591.3),(3367.6,595)],[(3377.5,577),(3380.3,575.6),(3382.6,570),(3384.1,565),(3384.8,559),(3384.2,558.2),(3380.5,566)],[(3390.5,555),(3394,553.2),(3396.2,547),(3397.7,541),(3398.6,536.6),(3397.6,536),(3393.5,544.5)]]
def bare():                             # their outlines
    for a,b,k in BARE:P=WAY[a:b+1];d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];yield np.r_[P,(P+np.c_[d[:,1],-d[:,0]]*9*k)[::-1]]
    for l in ISLES:yield np.array(l)+[2770000,1200000]
# from which metre to which the road is carried by a bridge, and the ground a bridge and what lies r metres beside it take up
BRIDGES=[(8579,8586)]
def beam(a,b,r):
    P=WAY[a:b+1];d=np.gradient(P,axis=0);d/=np.hypot(d[:,0],d[:,1])[:,None];q=np.c_[d[:,1],-d[:,0]]*r;return np.r_[P-q,(P+q)[::-1]]
# the ground without the deck of the bridge. of that the height model keeps a strip some 4 m wide, which would dam up the brook: there the bed is laid through, from where it lies above it to where it lies below, with its banks rising one to one
DECK=((2773355.6,1200857.4,755.3),(2773348.8,1200853.6,754.4))
def ground(e,n):
    z=high('alti',e,n);(a,b,p),(c,d,q)=DECK;l=(c-a)**2+(d-b)**2;t=((np.asarray(e)-a)*(c-a)+(np.asarray(n)-b)*(d-b))/l;o=np.hypot(np.asarray(e)-a-(c-a)*t,np.asarray(n)-b-(d-b)*t);k=(t>-.1)&(t<1.1);return np.where(k,np.minimum(z,p+(q-p)*np.clip(t,0,1)+np.maximum(0,o-.9)),z)
