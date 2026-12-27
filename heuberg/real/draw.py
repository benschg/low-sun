# draws the course over the aerial picture and the land register: python3 draw.py out.png metre[:half width of the window in m][:pixels a metre] ...
# red: the middle of the course, blue: the edges of its asphalt, yellow: the surveyed middle. every place is shown twice, left the photograph, right the register
# python3 draw.py overview.jpg all: the whole road on the photograph, north up, 2.5 m a pixel, with its metres
import sys
from load import *
from kpath import course,path,half,HERE
def crop(s,hw=45,F=8,kind='air',p=None,c=None,Q=None,every=10,plain=False):
    i=int(s*2);e0=p['e'][i]-hw;n1=p['n'][i]+hw;w=int(2*hw*F);g=np.arange(w)/F;E,N=np.meshgrid(e0+g,n1-g)
    if kind=='air':a=fine(E,N)
    else:x,y=px(E,N);C=cad();a=np.array(C[y.astype(int),x.astype(int)]).astype(np.float32)
    a=np.ascontiguousarray(a[...,::-1].clip(0,255).astype(np.uint8));P=lambda e,n:(int(round((e-e0)*F*8)),int(round((n1-n)*F*8)))
    if plain:return a
    near=lambda e,n:abs(e-e0-hw)<hw+4 and abs(n-n1+hw)<hw+4
    for u in range(len(Q)-1):
        if near(*Q[u]):cv2.line(a,P(*Q[u]),P(*Q[u+1]),(0,230,255),1,cv2.LINE_AA,3)
    for u in range(len(p['e'])-1):
        if not near(p['e'][u],p['n'][u]):continue
        q=[]
        for v in(u,u+1):h=p['h'][v]-T;b=half(c,v/2);q.append([P(p['e'][v]+o*b*math.cos(h),p['n'][v]-o*b*math.sin(h)) for o in(-1,0,1)])
        for o in range(3):cv2.line(a,q[0][o],q[1][o],((255,90,0),(0,0,255),(255,90,0))[o],1,cv2.LINE_AA,3)
        if u%(every*2)==0:x,y=P(p['e'][u],p['n'][u]);cv2.circle(a,(x//8,y//8),3,(0,0,255),-1);cv2.putText(a,str(u//2),(x//8+5,y//8-5),0,.45,(255,255,255),3,cv2.LINE_AA);cv2.putText(a,str(u//2),(x//8+5,y//8-5),0,.45,(0,0,0),1,cv2.LINE_AA)
    return a
from kpath import T
def whole(p,F=.4):
    A=cv2.resize(np.ascontiguousarray(air()),None,fx=F/R,fy=F/R,interpolation=cv2.INTER_AREA)[...,::-1].copy();A[A.max(2)==0]=235;P=lambda i:tuple(int(round(v*F/R*8)) for v in px(p['e'][i],p['n'][i]))
    cv2.polylines(A,[np.array([P(i) for i in range(0,len(p['e']),4)])],False,(255,255,255),5,cv2.LINE_AA,3);cv2.polylines(A,[np.array([P(i) for i in range(0,len(p['e']),4)])],False,(0,60,255),2,cv2.LINE_AA,3);J=json.load(open(HERE+'frame.json'))
    for s,t in [(s,str(s)) for s in range(500,J['END'],500)]+[(J['START'],'START'),(J['FINISH'],'FINISH')]:
        x,y=P(s*2);x//=8;y//=8;cv2.circle(A,(x,y),4,(0,60,255) if t.isdigit() else (0,220,255),-1,cv2.LINE_AA)
        for col,w in(((0,0,0),4),((255,255,255),1)):cv2.putText(A,t,(x+8,y+5),0,.5,col,w,cv2.LINE_AA)
    return A
if __name__=='__main__':
    c=course();p=path(c);Q=np.load(HERE+'trace.npz')['Q'];o=[]
    if sys.argv[2]=='all':cv2.imwrite(sys.argv[1],whole(p),[cv2.IMWRITE_JPEG_QUALITY,86]);sys.exit()
    for q in sys.argv[2:]:
        v=q.split(':');s=float(v[0]);hw=float(v[1]) if len(v)>1 else 45;F=float(v[2]) if len(v)>2 else 8;o.append(np.hstack([crop(s,hw,F,k,p,c,Q,10 if hw<120 else 50) for k in('air','cad')]))
    w=max(a.shape[1] for a in o);cv2.imwrite(sys.argv[1],np.vstack([cv2.copyMakeBorder(a,0,6,0,w-a.shape[1],cv2.BORDER_CONSTANT) for a in o]))
