# what stands in the road or too near to it: python3 clear.py [room=.3] [old]. how far each house (its outline in the land register, and the boxes the builder draws), tree, bush, wall, fence, rail, post and car stays from the edge of the course. a second, reads only
# minus: it reaches into the road by so much. old: against the line before it moved on 27 December (read.npz)
import sys
from way import *
A=dict(a.split('=') for a in sys.argv[1:] if '=' in a);ROOM=float(A.get('room',ROOM));OLD='old' in sys.argv;W=WAY0 if OLD else WAY;T=cKDTree(W);gap=edges(W,RIGHT0 if OLD else RIGHT,hw(np.arange(len(W))))
load_=lambda n:json.load(open(HERE+n+'.json'))
def box(h,b):x,y,w,l=b;c,s=np.cos(h['t']),np.sin(h['t']);return [(x+c*u-s*v,y+s*u+c*v) for u,v in((-w/2,-l/2),(w/2,-l/2),(w/2,l/2),(-w/2,l/2))]
def car(t):a=np.radians(t['a']);q=np.array(t['p'][0]);a,b=np.array([np.sin(a),np.cos(a)])*2.2,np.array([np.cos(a),-np.sin(a)])*.9;return [q+a+b,q+a-b,q-a-b,q-a+b]
OUT={}
def put(what,name,g):OUT.setdefault(what,[]).append((*g[:3],name))
for h in load_('houses'):
    if h['d']<40:
        g_=h['g'][0] if h.get('g') else '-';put('houses, outline','%s E %.1f N %.1f'%(g_,*h['p'][0][:2]),gap(h['poly'],0,True))
        for b in h['p']:put('houses, boxes','%s E %.1f N %.1f'%(g_,*h['p'][0][:2]),gap(box(h,b),0,True))
for n in('trees','bushes'):
    P=np.array([t[:4] for t in load_(n)],float);m=T.query(P[:,:2])[0]<12
    for t in P[m]:put('trees, trunk' if n=='trees' else 'bushes, middle','E %.1f N %.1f h %.0f'%tuple(t[:3]),gap(t[:2],min(.45,.012*t[2]) if n=='trees' else 0))
for t in load_('things'):
    k=t['kind']
    if k in('drain','lift','wire','bank','slab'):continue          # drains belong across the road, wires hang over it, banks are the shape of the ground
    if k=='car':g=gap(car(t),0,True)
    else:g=gap(t['p'],{'box':.7,'trough':.6,'culvert':.4}.get(k,.05))
    put('cars that are parked' if k=='car' else k,k+' '+(t.get('of') or ''),g)
print('from the edge of the course','before it moved' if OLD else 'as it is now');n=0
for k,l in OUT.items():
    l.sort();b=[x for x in l if x[0]<ROOM-.006];n+=len(b);print(f'{k}: {len(l)} within reach, in the road {sum(x[0]<0 for x in l)}, nearer than {ROOM} m {len(b)}, nearest {l[0][0]:.2f}')
    for x in b[:40]:print('   %.2f m at %.0f %s, %s'%x)
print('together too near:',n)
