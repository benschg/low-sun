# the list of contacts as a table for HANDOFF.md: what the present game has there (surf.json, kind 9, is all it draws beside the road) and where the course bends. prints markdown
import json,numpy as np,math
from matplotlib.path import Path as MP
C=json.load(open('/home/claude/streets/out/course.json'));P=np.array(C['p']);J=json.load(open('contacts.json'))['list'];S=[s for s in json.load(open('/home/claude/k/real/surf.json')) if s['kind']==9]
T=np.concatenate([np.array(s['v'])[np.array(s['t']).reshape(-1,3)] for s in S]);lo=T.min(1);hi=T.max(1)
def en(s,u):p=P[int(min(len(P)-1,round(s)))];return p[1]+math.cos(p[3])*u,p[2]-math.sin(p[3])*u
def has(q):
    m=np.flatnonzero((lo[:,0]<=q[0])&(hi[:,0]>=q[0])&(lo[:,1]<=q[1])&(hi[:,1]>=q[1]))
    for t in T[m]:
        a,b,c=t;f=lambda p,q_,r:(q_[0]-p[0])*(r[1]-p[1])-(q_[1]-p[1])*(r[0]-p[0]);d=[f(a,b,q),f(b,c,q),f(c,a,q)]
        if min(d)>=-1e-6 or max(d)<=1e-6:return True
    return False
road=np.load('/home/claude/streets/out/road_cad.npy')   # contacts.py writes it: the grey areas of the map
def grey(q):return road[int((1202755-q[1])*2),int((q[0]-2774700)*2)]>0
word=lambda l:None if len(l)<8 else 'drawn' if sum(l)/len(l)>.7 else 'in pieces' if sum(l)/len(l)>.12 else 'missing'
rows=[]
for c in J:
    o=1 if c['side']=='R' else -1;s0,s1=c['s'];st=[];yd=[]
    for s in np.arange(s0,s1+.1,.5):
        w=P[int(min(len(P)-1,s))][4]
        for x in np.arange(1.2,12,.6):
            u=o*(w+x);q=en(s,u)
            if c['cad'] and grey(q):st.append(has(q))
            elif 'poly' in c and MP(c['poly']).contains_point((u,s)) or any(r[0]<=s<=r[1] and r[2]<=u<=r[3] for r in c.get('photo',[])):yd.append(has(q))
    st=word(st);yd=word(yd);g='; '.join(x for x in((f'street {st}' if st else ''),(('yard ' if st else '')+yd if yd else '')) if x) or 'missing'
    k=P[int(s0):int(s1)+1,5];kk=k[np.abs(k).argmax()];bend=f"{'right' if kk>0 else 'left'} R {1/abs(kk):.0f}, {'inner' if kk*o>0 else 'outer'} side" if abs(kk)>1/60 else ''
    q='poly' if 'poly' in c else 'photo' if 'photo' in c else 'map' if c['cad'] else 'not traced'
    rows.append(f"| {c['n']} | {s0}-{s1} | {c['side']} | {c['name']} | {c['kind']}, {c['surf']}, {c['w']} | {c['angle']} | {bend} | {g} | {q}{'' if c['sure']==1 else ' (sure '+str(c['sure'])+')'} |")
print('\n'.join(rows))
