# the course as points a metre apart in the Swiss grid: the row is the metre of the course. for all scripts that look at the land beside it
from wide import *
from kpath import course,path,toEN,toXY,F as FRAME
from scipy.spatial import cKDTree
C=course();_p=path(C);WAY=np.c_[_p['e'][::2],_p['n'][::2]];ZW=_p['z'][::2]          # E, N and height above the sea, at every metre
hw=lambda s:np.interp(np.asarray(s,float)/20,np.arange(len(C['HW'])),np.array(C['HW'])/100)       # half the width of the road
_d=np.gradient(WAY,axis=0);_d/=np.hypot(*_d.T)[:,None];AHEAD=_d;RIGHT=np.c_[_d[:,1],-_d[:,0]]     # directions along the road and to the right of it
TW=cKDTree(WAY)
BRIDGES=[(7552,7563)]                                                                 # from which to which metre the road is carried, over a track
SLABS=(58,2166);GRAVEL=(3140,3450)                                                    # where the road is of concrete, and where of gravel
def place(e,n):   # which metre of the course lies nearest, and how far to the right of it (+) or to the left (-) the place is
    p=np.c_[np.atleast_1d(e),np.atleast_1d(n)];d,s=TW.query(p);u=((p-WAY[s])*RIGHT[s]).sum(1);return s,np.where(u<0,-d,d)
def beam(a,b,r):   # the ground a stretch of the road takes up with r metres on either side, as an outline
    P=WAY[a:b+1];q=RIGHT[a:b+1]*r;return np.r_[P-q,(P+q)[::-1]]
def tm(name):   # one kind of thing out of raw/tlm.json: kind, name, its line, one entry a part
    def parts(g):return [np.array(g,float)] if not isinstance(g[0][0],list) else [q for p in g for q in parts(p)]
    return [(k,n,q) for k,n,g in json.load(open(HERE+'raw/tlm.json'))[name] if g for q in parts(g)]
def ways():return [(k,h,n,i,np.array(l,float)) for k,h,n,i,l in json.load(open(HERE+'raw/ways.json'))]        # streets and tracks: kind, surface (100 hard), name, number, line
# lanes and tracks that no map has or that are wider than such ways are, read off by eye: how wide, 1 if of gravel, the middle in the Swiss grid
LANES=[]
# what looks paved from the air and is not: E, N, radius
NOT=[]
