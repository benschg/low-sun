# DRAFT, never run. the course as points a metre apart in the Swiss grid (index = metre of the course), its half widths, and the arm to Castanna beyond the fork
import json,sys
sys.path.insert(0,__file__.rsplit('/',2)[0])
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
