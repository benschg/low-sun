# what is painted on the road, for PAINT.LINES of the run file, in its form: side (-1 left, 1 right, 0 middle), from, to in metres of the course, and where a line is broken how long a stroke and the gap behind it are. ROAD=lapunt python3 paint.py, after marks.py. a second
# the strokes in the middle are those that marks.py found, each run of them told by its first, its length and its even step, as long as every stroke lies within .4 m of where that puts it. the lines along the edges are read off by eye (eye.json, lines), or for a long road taken from marks.py (LINES in frame.json: from which to which metre) and then only broken where eye.json says so
# writes paint.json {lines, paint}. paint: what is painted elsewhere, for town.mjs: w how wide, dash, p the corners in the Swiss grid (eye.json, paint: [width, dash or null, [[metre, right], ..]])
from way import *
MK=json.load(open(HERE+'marks.json'));mid=np.array(MK['mid'],float).reshape(-1,2);L=[]
# two that a shadow or a crack cut apart are one stroke
q=[];
for a,b in mid:
    if q and a-q[-1][1]<.8:q[-1][1]=b
    else:q.append([a,b])
mid=np.array([p for p in q if p[1]-p[0]<8]).reshape(-1,2);c=mid.mean(1) if len(mid) else np.zeros(0);i=0
while i<len(c):
    j=i+1;k=[0];best=(i,None)
    step=None
    while j<len(c):   # one stroke more, if all of them still lie on even steps. where shade hides some, the number of steps between two is more than one
        d=c[j]-c[j-1];n=max(1,round(d/(step or 9.)));
        if n>8 or abs(d/n-(step or 9.))>1.2:break
        k.append(k[-1]+n);A=np.c_[np.ones(len(k)),k];r=np.linalg.lstsq(A,c[i:j+1],rcond=None)[0]
        if abs(A@r-c[i:j+1]).max()>.4:k.pop();break
        step=float(r[1]);best=(j,r);j+=1
    e,r=best
    if r is None:L.append([0,round(float(mid[i,0]),1),round(float(mid[i,1]),1)]);i+=1;continue
    on=float(np.median(mid[i:e+1,1]-mid[i:e+1,0]));a=float(r[0])-on/2;L.append([0,round(a,2),round(a+k[e-i]*step+on+.2,1),round(on,2),round(step-on,3)]);i=e+1
print('strokes',len(mid),'in',len(L),'runs')
S=[list(q) for q in eye('lines')]
for a,b in FRAME.get('LINES',[]):
    for o in(-1,1):
        own=sorted(q[1:3] for q in S if q[0]==o and q[1]<b and q[2]>a);x=a
        for p,r in own+[[b,b]]:
            if p-x>3:S.append([o,x,round(p-.5,1)])
            x=max(x,r+.5)
L+=S;P=[dict(w=w,**({'dash':d} if d else {}),p=np.round(spot(q),2).tolist()) for w,d,q in eye('paint')]
json.dump(dict(lines=L,paint=P),open(HERE+'paint.json','w'),separators=(',',':'));print('lines',len(L),'along the edges',len(S),'metres',round(sum(q[2]-q[1] for q in S)),os.path.getsize(HERE+'paint.json'),'bytes')
