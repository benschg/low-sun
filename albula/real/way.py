# the course as points a metre apart in the Swiss grid: the row is the metre of the course. for all scripts that look at the land beside it
from wide import *
from kpath import course,path,toEN,toXY,F as FRAME
from scipy.spatial import cKDTree
C=course();_p=path(C);WAY=np.c_[_p['e'][::2],_p['n'][::2]];ZW=_p['z'][::2]          # E, N and height above the sea, at every metre
hw=lambda s:np.interp(np.asarray(s,float)/20,np.arange(len(C['HW'])),np.array(C['HW'])/100)       # half the width of the road
_d=np.gradient(WAY,axis=0);_d/=np.hypot(*_d.T)[:,None];AHEAD=_d;RIGHT=np.c_[_d[:,1],-_d[:,0]]     # directions along the road and to the right of it
TW=cKDTree(WAY)
BRIDGES=[tuple(b) for b in FRAME['BRIDGES']]                                          # from which to which metre the road is carried
RAILS=[tuple(b) for b in FRAME.get('OVER',[])]                                        # where a bridge passes over the road
ROOFS=[tuple(b) for b in FRAME.get('ROOFS',[])]                                       # where rock hangs over it
def place(e,n):   # which metre of the course lies nearest, and how far to the right of it (+) or to the left (-) the place is
    p=np.c_[np.atleast_1d(e),np.atleast_1d(n)];d,s=TW.query(p);u=((p-WAY[s])*RIGHT[s]).sum(1);return s,np.where(u<0,-d,d)
def beam(a,b,r):   # the ground a stretch of the road takes up with r metres on either side, as an outline
    P=WAY[a:b+1];q=RIGHT[a:b+1]*r;return np.r_[P-q,(P+q)[::-1]]
def tm(name):   # one kind of thing out of raw/tlm.json: kind, name, its line, one entry a part
    def parts(g):return [np.array(g,float)] if not isinstance(g[0][0],list) else [q for p in g for q in parts(p)]
    return [(k,n,q) for k,n,g in json.load(open(HERE+'raw/tlm.json'))[name] if g for q in parts(g)]
def ways():return [(k,h,n,i,np.array(l,float)) for k,h,n,i,l in json.load(open(HERE+'raw/ways.json'))]        # streets and tracks: kind, surface (100 hard), name, number, line
def _on(W,R,p):p=np.reshape(np.array(p,float),(-1,2));f=np.clip(p[:,0],0,len(W)-1.001);i=f.astype(int);t=(f-i)[:,None];return (W[i]*(1-t)+W[i+1]*t)+(R[i]*(1-t)+R[i+1]*t)*p[:,1:]
def beside(p):return _on(WAY,RIGHT,p)   # places given as metre of the course and metres to the right of its middle, as E, N
# what was read off by eye along the road was read against the middle as it was before it moved; that line is read.npz, and whatever is written down as metre and distance here, in things.py and in paint.py goes through it, so that it stays where it was seen
WAY0=np.cumsum(np.load(HERE+'read.npz')['mm'].astype(np.int64),0)/1000+[FRAME['OE'],FRAME['ON']];_d=np.gradient(WAY0,axis=0);_d/=np.hypot(*_d.T)[:,None];AHEAD0=_d;RIGHT0=np.c_[_d[:,1],-_d[:,0]]
def spot(p):return _on(WAY0,RIGHT0,p)
def exact(q):   # as place, but the metre with its fraction
    q=np.reshape(q,(-1,2));s,u=place(q[:,0],q[:,1]);return np.c_[s+((q-WAY[s])*AHEAD[s]).sum(1),u]
def dense(q,closed=False):   # a line or an outline that follows the road between its corners, a point every four metres
    q=np.reshape(np.array(q,float),(-1,2));q=np.r_[q,q[:1]] if closed else q;o=[q[:1]]
    for a,b in zip(q,q[1:]):k=max(1,int(np.ceil(abs(b[0]-a[0])/4)));o.append(a+(b-a)*np.arange(1,k+1)[:,None]/k)
    return np.concatenate(o)
def follow(q,closed=False):return spot(dense(q,closed))
def joined(q,closed=False):   # the same for what is paved and joins the road: where it touched the road it goes in under its present edge
    q=dense(q,closed);p=spot(q);m=abs(q[:,1])<=3.05
    if m.any():n=exact(p[m]);e=hw(n[:,0])-.25;n[:,1]=np.sign(q[m,1])*np.minimum(np.where(np.sign(n[:,1])==np.sign(q[m,1]),abs(n[:,1]),0),e);p[m]=beside(n)
    return p
# lanes and tracks that no map has or that are wider than such ways are, read off by eye from the straightened picture (check.py strips .. bare): how wide, 1 if of gravel, the middle by metre of the course and distance to the right (+) or left (-)
LANES=eye('lanes')
# yards and mouths of side roads, where cars or shade hide the ground from the measuring: 1 if of gravel, the outline in the same way. houses are cut out of them
YARDS=eye('yards')
# what looks paved from the air or in the register and is not: metre of the course, metres to the right, radius
NOT=eye('not')

def edges(W,R,H):   # a function that tells how much room there is between the edge of the road and a point, a line or an outline: metres (minus: it reaches into the road), metre of the course, 'left' or 'right', the direction away from the road, and the place it was measured at
    f=np.arange(0,len(W)-1,.25);i=f.astype(int);M=W[i]*(1-(f-i))[:,None]+W[i+1]*(f-i)[:,None];h=np.interp(f,np.arange(len(H)),H);t=cKDTree(M);r=R[i]
    def gap(q,own=0.,shut=False):
        q=np.reshape(np.array(q,float),(-1,2));q=np.r_[q,q[:1]] if shut else q
        if len(q)>1:q=np.concatenate([a+(b-a)*np.linspace(0,1,max(2,int(np.hypot(*(b-a))/.2)+1))[:,None] for a,b in zip(q,q[1:])])
        d,k=t.query(q,40);g=d-h[k];j=np.unravel_index(g.argmin(),g.shape);k=k[j];o=1 if (q[j[0]]-M[k])@r[k]>0 else -1;return float(g[j])-own,float(f[k]),'right' if o>0 else 'left',o*r[k],q[j[0]]
    return gap
ROOM=.3;gap=edges(WAY,RIGHT,hw(np.arange(len(WAY))))          # nothing stands nearer to the edge of the course than ROOM
