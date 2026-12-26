# draws the course over the land register (or the photograph): python3 draw.py out.png s[:half width in m] ...
import sys
from load import *
def crop(s,half=45,scale=4,photo=False,hw=None,XY=None,S0=2204,every=20):
    k=int((s-S0)*2);e,n=XY[k][:2];e0=round(e-half);n1=round(n+half*.8);w=2*half;hh=int(1.6*half)
    if photo:A=air();X,Y=int(e0-E0),int(TOP-n1);a=np.array(A[Y:Y+hh,X:X+w,::-1]);f=scale*2
    else:c=cad();X,Y=[int(v) for v in px(e0,n1)];a=np.array(c[Y:Y+hh*2,X:X+w*2,::-1]);f=scale
    a=cv2.resize(a,None,fx=f,fy=f,interpolation=cv2.INTER_NEAREST if not photo else cv2.INTER_CUBIC);F=scale*2
    for i in range(0,len(XY)):
        E,N=XY[i][:2]
        if e0<E<e0+w and n1-hh<N<n1:
            x,y=int((E-e0)*F),int((n1-N)*F);cv2.circle(a,(x,y),1,(0,0,255),-1)
            if hw is not None:
                j=min(len(XY)-2,i);dx=XY[j+1][0]-XY[j][0];dy=XY[j+1][1]-XY[j][1];l=math.hypot(dx,dy);b=hw(S0+i/2)
                for o in(1,-1):cv2.circle(a,(int((E+o*b*dy/l-e0)*F),int((n1-N+o*b*dx/l)*F)),1,(255,80,0),-1)
            if i%(every*2)==0:cv2.circle(a,(x,y),4,(0,0,255),-1);cv2.putText(a,str(int(S0+i/2)),(x+5,y-5),0,.5,(200,0,0),1)
    return a
if __name__=='__main__':
    B=np.load('bends.npz');XY=B['XY'];o=[]
    for q in sys.argv[2:]:
        p=q.split(':');o.append(crop(float(p[0]),int(p[1]) if len(p)>1 else 45,int(p[2]) if len(p)>2 else 4,'photo' in p,lambda s:1.9,XY))
    h=max(a.shape[0] for a in o);o=[cv2.copyMakeBorder(a,0,h-a.shape[0],0,6,cv2.BORDER_CONSTANT) for a in o];cv2.imwrite(sys.argv[1],np.hstack(o));print(np.hstack(o).shape)
