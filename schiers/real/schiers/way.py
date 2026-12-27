# the course as points a metre apart in the Swiss grid (index = metre of the course), its half widths, and the arm to Castanna beyond the fork
import json,sys
from load import *
from kpath import course,path,toEN
from scipy.spatial import cKDTree
def segs():
    c=course('/home/claude/schiers/site/run-kueblis-course.js');j=json.load(open(HERE+'course.json'));N0=j['N0'];s=c['SEGS'][:2*N0]+[v for _,a,b in j['segs'] for v in(a*1e5,b*1e4)];return c,dict(c,SEGS=s,HW=j['hw']),N0
CK,CS,N0=segs();_p=path(CS);WAY=np.c_[toEN(_p['x'][::2],_p['y'][::2])];ZW=_p['z'][::2]          # the way to Schiers
_k=path(CK);KWAY=np.c_[toEN(_k['x'][::2],_k['y'][::2])];ZK=_k['z'][::2];FORK=2+6*N0              # the way to Küblis
hw=lambda s,H=CS['HW']:np.interp(np.asarray(s,float)/20,np.arange(len(H)),np.array(H)/100)
hwk=lambda s:hw(s,CK['HW'])
ARM=KWAY[FORK:FORK+340]                  # the street to Castanna, as far as one sees it
# lanes and farm tracks that the search in the aerial picture (prep.py, paved()) loses under trees or because grass grows on them, read off by eye: how wide in metres, 1 if of gravel, and the middle, metres beyond 2770000 and 1200000
LANES=[(2.0,1,[(3704.5,1611),(3704.3,1617),(3701.5,1623.5),(3697,1630),(3692,1638),(3690.2,1646),(3690,1656),(3689.3,1666),(3686,1676),(3681.5,1685),(3677.5,1691)]),   # s 6371
    (2.0,1,[(5053.5,713.2),(5057.2,707.5),(5062.2,701.5),(5067.2,695.0),(5074.0,688.2),(5077.2,682.0)]),   # s 2684
 (2.2,1,[(5003.5,738.2),(5001.0,747.0),(4996.5,760.0),(4991.0,767.0),(4984.0,773.2),(4978.5,779.5),(4974.0,784.5)]),   # s 2740
 (2.4,1,[(4899.0,797.5),(4894.0,802.5),(4886.0,808.5),(4875.2,813.8),(4864.8,818.0),(4862.5,819.5)]),   # s 2862
 (2.4,1,[(4783.2,597.5),(4789.0,584.5),(4796.5,569.5),(4809.0,549.0),(4815.2,538.2),(4821.5,528.2),(4830.2,515.5)]),   # s 3414
 (2.4,1,[(4677.5,694.5),(4679.2,701.2),(4679.0,712.5),(4678.0,727.5),(4677.5,738.8),(4677.5,750.0),(4677.5,759.5)]),   # s 3558
 (1.9,1,[(4404.8,1061.5),(4403.8,1067.0),(4404.0,1077.0),(4403.0,1087.0)]),   # s 4018
 (2.6,0,[(4025.2,1447.5),(4029.8,1444.0),(4034.8,1439.5),(4043.5,1429.5),(4052.2,1418.2),(4063.5,1408.2),(4073.5,1397.0),(4080.0,1386.0),(4094.0,1359.0),(4103.0,1344.0)]),   # s 5205, up to a farm
 (2.6,0,[(3915.0,1507.0),(3907.5,1508.5),(3903.0,1507.8)]),   # s 5627
 (2.4,1,[(3766.5,1440.8),(3767.5,1424.5),(3769.5,1409.5),(3771.0,1397.0),(3772.0,1387.0)]),   # s 6189
 (2.4,1,[(3641.5,1534.0),(3646.0,1524.5),(3652.2,1515.0),(3661.0,1508.2),(3673.5,1503.2)]),   # s 6467
 (3.0,0,[(3706.8,1608.8),(3705.5,1617.5),(3700.5,1626.2),(3696.8,1632.5),(3694.2,1640.0),(3693.0,1645.0)]),   # s 6368
 (2.0,0,[(3433.0,1360.5),(3434.2,1351.8),(3431.8,1343.0),(3425.5,1338.0)]),   # s 6996
 (2.0,0,[(3334.8,1365.5),(3330.0,1371.0),(3325.5,1378.0),(3323.0,1383.5)]),   # s 7241
 (2.6,1,[(3339.2,1297.0),(3345.5,1288.2),(3350.5,1280.8),(3358.0,1273.2),(3368.0,1264.5),(3375.5,1259.5)]),   # s 7312
 (2.2,1,[(3259.0,1552.5),(3260.0,1563.0),(3262.0,1571.8)]),   # s 7596
 (2.6,0,[(3166.0,1592.2),(3170.0,1603.5),(3172.2,1616.0),(3173.5,1631.0),(3176.0,1646.0),(3178.5,1658.5)]),   # s 8041
 (3.0,0,[(3106.5,2372.5),(3112.2,2378.2),(3122.2,2385.0),(3133.5,2389.0),(3146.0,2391.5),(3160.8,2389.8),(3167.0,2385.2),(3171.2,2377.8),(3172.5,2367.8)]),   # s 8926
 (2.6,0,[(2652.0,3119.0),(2656.0,3113.2),(2659.0,3105.8),(2662.0,3097.0),(2664.5,3088.2),(2669.0,3082.5)]),   # s 9926
 (2.6,0,[(2639.9,3138.9),(2639.6,3135.2),(2640.6,3131.6)]),   # s 9945, in front of a hut
 (3.0,0,[(2631.8,3193.7),(2633.3,3194.4),(2634.9,3195.2)])]   # s 10003, a place to stop
def along(P,step=.5):
    P=np.array(P)+[2770000,1200000];L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.arange(0,L[-1],step);return np.c_[np.interp(t,L,P[:,0]),np.interp(t,L,P[:,1])]
GRAVEL=cKDTree(np.concatenate([along(l) for w,g,l in LANES if g]))
# from which metre to which the road is carried by a bridge (as BRIDGES in site/run-schiers.js), and the ground a bridge and what lies r metres beside it take up
BRIDGES=[(8571,8596),(9019,9033),(9599,9615),(10135,10149)]
def beam(a,b,r):
    P=WAY[a:b+1];d=np.gradient(P,axis=0);d/=np.hypot(d[:,0],d[:,1])[:,None];q=np.c_[d[:,1],-d[:,0]]*r;return np.r_[P-q,(P+q)[::-1]]
# what looks like paving from the air and is none: a row of white bales. middle and radius, metres beyond 2770000 and 1200000
NOT=[(3820.5,1697.5,11)]
