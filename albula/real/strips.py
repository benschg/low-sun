# the course pulled straight, to look at it piece by piece: python3 strips.py folder [from] [to]. each picture shows 1000 metres in four columns, in each the photograph and the land register nine metres to both sides of the middle of the course, stretched four times across. blue: the edges of its asphalt, red: its middle, yellow: the surveyed middle
import sys
from load import *
from kpath import course,path,half,T,HERE
p=path(course());c=course();Q=np.load(HERE+'trace.npz')['Q'];pr=np.load(HERE+'profile.npz')
def strip(a,b,kind,F=8,G=4,hw=9):   # F: pixels a metre across, G: along
    s=np.arange(a,b,1/G);f=lambda k:np.interp(s,np.arange(len(p[k]))*.5,p[k]);e,n,h=f('e'),f('n'),f('h')-T;u=np.arange(-hw,hw,1/F);E=e[:,None]+np.cos(h)[:,None]*u;N=n[:,None]-np.sin(h)[:,None]*u
    if kind=='air':A=fine(E,N)
    else:x,y=px(E,N);A=np.array(cad()[y.astype(int).clip(0,H-1),x.astype(int).clip(0,W-1)]).astype(np.float32)
    A=np.ascontiguousarray(A[...,::-1].clip(0,255).astype(np.uint8));w=half(c,s);o=np.interp(s-2,np.arange(len(pr['off']))*.5,pr['off'])
    for i in range(len(s)):
        for v,col in((-w[i],(255,90,0)),(w[i],(255,90,0)),(0,(0,0,255)),(-o[i],(0,220,255))):
            x=int((v+hw)*F)
            if 0<=x<A.shape[1] and (col!=(0,220,255) or i%6<3) and (col!=(0,0,255) or i%6>2):A[i,x]=col
    for v in range(int(math.ceil(a/10)*10),int(b),10):
        y=int((v-a)*G);cv2.putText(A,str(v),(1,y+4),0,.32,(255,255,255),2,cv2.LINE_AA);cv2.putText(A,str(v),(1,y+4),0,.32,(0,0,0),1,cv2.LINE_AA)
    return A
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True);a0=int(sys.argv[2]) if len(sys.argv)>2 else 0;LAST=int(len(p['e'])/2)-1;b0=int(sys.argv[3]) if len(sys.argv)>3 else LAST
    for a in range(a0,b0,1000):
        o=[]
        for q in range(4):
            v=a+q*250;w=min(v+250,LAST,b0) if len(sys.argv)>3 else min(v+250,LAST)
            if w-v<5:continue
            t=np.hstack([strip(v,w,k) for k in('air','cad')]);o.append(cv2.copyMakeBorder(t,0,1000-t.shape[0],0,8,cv2.BORDER_CONSTANT))
        cv2.imwrite(sys.argv[1]+'/s_%05d.png'%a,np.hstack(o))
