# pictures of the land register map and of the photograph with the course drawn in. python3 crop.py s=100 r=60 z=8 out=name [s1=..] [src=cad|air|both] [game=1]
import sys,json,numpy as np,cv2,math
a=dict(x.split('=',1) for x in sys.argv[1:] if '=' in x);R='/home/claude/k/real/'
C=json.load(open('/home/claude/streets/out/course.json'));P=np.array(C['p']);L=np.array(C['lane'])
_c={}
def img(n):
    if n not in _c:_c[n]=cv2.imread(R+n)
    return _c[n]
def crop(e,n,r,src,size):
    # answers a north-up picture of 2r metres
    if src=='cad':I=img('cad.png');f=2.;x0,y0=(e-r-2774700)*f,(1202755-n-r)*f
    else:I=img('air.png');f=1.;x0,y0=(e-r-2774700)*f,(1202755-n-r)*f
    M=np.float32([[size/(2*r*f),0,-x0*size/(2*r*f)],[0,size/(2*r*f),-y0*size/(2*r*f)]])
    return cv2.warpAffine(I,M,(size,size),flags=cv2.INTER_LINEAR if src=='air' else cv2.INTER_AREA,borderValue=(255,255,255))
def draw(O,e,n,r,size,lab=5,edge=.0,lane=True,grid=0):
    k=size/(2*r)
    if grid:
        for E in range(int((e-r)//grid)*grid,int(e+r)+grid,grid):
            x=int((E-e+r)*k);cv2.line(O,(x,0),(x,size),(180,120,0),1);cv2.putText(O,str(E-2770000),(x+2,size-4),0,.4,(150,60,0),1,cv2.LINE_AA)
        for N in range(int((n-r)//grid)*grid,int(n+r)+grid,grid):
            y=int((n+r-N)*k);cv2.line(O,(0,y),(size,y),(180,120,0),1);cv2.putText(O,str(N-1190000),(2,y-3),0,.4,(150,60,0),1,cv2.LINE_AA)
    px=lambda E,N:(int(round((E-e+r)*k*8)),int(round((n+r-N)*k*8)))
    m=(abs(P[:,1]-e)<r*1.5)&(abs(P[:,2]-n)<r*1.5);idx=np.flatnonzero(m)
    for i in idx:
        if i+1>=len(P):continue
        p,q=P[i],P[i+1]
        for o,c in((0,(0,0,255)),(1,(255,0,0)),(-1,(0,150,0))):
            a_=[]
            for w in(p,q):u=o*(w[4]+edge);a_.append(px(w[1]+math.cos(w[3])*u,w[2]-math.sin(w[3])*u))
            cv2.line(O,a_[0],a_[1],c,1,cv2.LINE_AA,3)
        if int(p[0])%lab==0:
            x,y=px(p[1],p[2]);cv2.circle(O,(x//8,y//8),2,(0,0,255),-1)
            if int(p[0])%(lab*2)==0:cv2.putText(O,str(int(p[0])),(x//8+4,y//8-4),0,.42,(0,0,160),1,cv2.LINE_AA)
    if lane:
        for i in range(len(L)-1):
            p,q=L[i],L[i+1]
            for o in(1,-1):
                a_=[px(w[1]+math.cos(w[3])*o*w[4],w[2]-math.sin(w[3])*o*w[4]) for w in(p,q)];cv2.line(O,a_[0],a_[1],(200,0,200),1,cv2.LINE_AA,3)
    return O
if __name__=='__main__':
    r=float(a.get('r',40));size=int(a.get('size',900));src=a.get('src','both');out=a.get('out','c')
    for s in a['s'].split(','):
        if '/' in s:e,n=map(float,s.split('/'));tag=s.replace('/','_')
        else:p=P[int(s)];e,n=p[1],p[2];tag=s
        o=[draw(crop(e,n,r,k,size),e,n,r,size,int(a.get('lab',5)),grid=int(a.get('grid',0))) for k in(['cad','air'] if src=='both' else [src])]
        cv2.imwrite(f'/home/claude/streets/out/{out}_{tag}.jpg',np.hstack(o),[1,88])
