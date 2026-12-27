# the road pulled straight at ten dots a metre from one flight, seven metres to each side, eight rows of 120 m a picture, the edges of the course dotted in: ROAD=lapunt python3 near.py <folder> [from] [to] [year]. a few seconds. for reading off walls, rails, posts, drains and paint by eye
import sys,concurrent.futures as cf
from way import *
import road as R
A_=sys.argv[1:]+[None]*4;OUT_,A0,A1,YEAR=A_[0],int(A_[1] or 0),int(A_[2] or len(WAY)-1),int(A_[3] or 2025)
def pic(a):
    rows=[]
    for q in range(a,min(a+960,A1),120):
        s=np.arange(q,q+120,.1).clip(0,len(WAY)-1.01);i=s.astype(int);f=(s-i)[:,None];C_=WAY[i]*(1-f)+WAY[i+1]*f;A=R.sample(YEAR,C_,RIGHT[i],np.arange(-7,7,.1)).transpose(1,0,2).round().clip(0,255).astype(np.uint8).copy();w=hw(s)
        for o in(-1,1):A[((o*w+7)*10).astype(int).clip(0,139)[::6],np.arange(0,1200,6)]=(0,255,255)
        A=np.pad(A,((0,5),(0,0),(0,0)),constant_values=255)
        for m in range(q,q+120,10):cv2.putText(A,str(m),((m-q)*10+2,10),0,.34,(255,255,0),1,cv2.LINE_AA);A[:8,(m-q)*10]=(255,255,0)
        rows.append(A)
    cv2.imwrite(f'{OUT_}/n{a:05d}.png',np.vstack(rows)[...,::-1])
if __name__=='__main__':
    os.makedirs(OUT_,exist_ok=True)
    with cf.ProcessPoolExecutor(4) as ex:list(ex.map(pic,range(A0,A1,960)))
