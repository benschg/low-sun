# The grass of the heights as it looks from a distance: hummocks, steps of the cattle, single stones, for slopes where the pictures from the air are too coarse (a dot of theirs is one to two metres).
# .venv-geo/bin/python albula/k2/pasture.py: takes plain pieces of pasture from the pictures of both roads near the pass (20 cm a dot, swisstopo), sews them together along the line where they differ least, and writes site/assets/pasture_d.jpg. 1024 dots, 204.8 m, repeats without a seam. about 20 seconds
# only what is smaller than some five metres stays in, as light and dark against its surroundings: the average is .18 everywhere, by which the shader divides
import cv2,numpy as np,glob,os,sys
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));rng=np.random.default_rng(5);cv2.setNumThreads(1)
N,STEP,LAP=1024,128,44;P=STEP+LAP;MEAN=.18
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
F=[f for r in('lapunt','filisur') for f in sorted(glob.glob(f'{ROOT}/albula/{r}/fine/air_*.jpg')) if 2781500<int(f.split('_')[-2])<2787200]
def pieces(f):
    I=lin(cv2.imread(f).astype(np.float32)/255);L=I@np.array([.07,.72,.21],np.float32);lo=cv2.GaussianBlur(I,(0,0),24);ll=cv2.GaussianBlur(L,(0,0),24);R=I/np.maximum(lo,.004);r=L/np.maximum(ll,.004)
    # what is no grass: grey or white over more than a square metre (roads, paths, brooks, roofs), black shadows, large blocks
    m5=cv2.blur(r,(7,7));k5=cv2.blur(I,(9,9));bad=(k5[...,0]>k5[...,1]*.74).astype(np.float32);line=((m5>1.42)|(m5<.52)).astype(np.float32)
    out=[];H,W=r.shape;sb=cv2.integral(bad);sl=cv2.integral(line);s1=cv2.integral(r.astype(np.float64));s2=cv2.integral((r*r).astype(np.float64));box=lambda S,y,x:S[y+P,x+P]-S[y,x+P]-S[y+P,x]+S[y,x]
    for y in range(4,H-P-4,24):
        for x in range(4,W-P-4,24):
            if box(sb,y,x)>P*P*.012 or box(sl,y,x)>26:continue
            a=box(s1,y,x)/P/P;v=np.sqrt(max(box(s2,y,x)/P/P-a*a,0));q=ll[y:y+P,x:x+P]
            if .11<v<.34 and q.std()/q.mean()<.17:out.append((v,R[y:y+P,x:x+P].copy(),f,x,y))
    return out
with ThreadPoolExecutor(6) as p:A=[q for l in p.map(pieces,F) for q in l]
A.sort(key=lambda q:-q[0]);print(len(A),'found');A=A[:max(120,int(len(A)*.45))];B=np.stack([q[1] for q in A]);print(len(F),'pictures',len(A),'pieces, how strong:',round(A[0][0],3),'to',round(A[-1][0],3))
# turned and mirrored they all serve several times
def turn(p,k):p=np.rot90(p,k%4);return p[:,::-1] if k>3 else p
def seam(e):# the cheapest way down through a field of differences: for every row, how far across it lies
    h,w=e.shape;c=e.copy()
    for y in range(1,h):
        a=np.pad(c[y-1],1,constant_values=1e9);c[y]+=np.minimum(np.minimum(a[:-2],a[1:-1]),a[2:])
    o=np.zeros(h,int);o[-1]=int(c[-1].argmin())
    for y in range(h-2,-1,-1):
        x=o[y+1];l=max(0,x-1);o[y]=l+int(c[y,l:min(w,x+2)].argmin())
    return o
T=np.zeros((N,N,3),np.float32);have=np.zeros((N,N),bool);G=N//STEP;use=np.zeros(len(A));near=np.zeros(len(A));sm=lambda x:cv2.GaussianBlur(x,(0,0),1.2)
for j in range(G):
    for i in range(G):
        ys=(np.arange(P)+j*STEP)%N;xs=(np.arange(P)+i*STEP)%N;old=T[np.ix_(ys,xs)];h=have[np.ix_(ys,xs)];best=None
        for _ in range(90):
            k=int(rng.integers(len(A)));t=int(rng.integers(8));p=turn(B[k],t);d=((p-old)**2).sum(2);e=(d*h).sum()/max(h.sum(),1)*(1+near[k]*1.2)
            if best is None or e<best[0]:best=(e,k,p,d)
        _,k,p,d=best;use[k]+=1;near+=np.array([max(0,1-max(abs(q[3]-A[k][3]),abs(q[4]-A[k][4]))/P) if q[2]==A[k][2] else 0 for q in A]);M=np.ones((P,P),bool)
        yy,xx=np.mgrid[:P,:P]
        if h[P//2,:LAP//2].any():M&=xx>=seam(d[:,:LAP])[:,None]
        if h[:LAP//2,P//2].any():M&=yy>=seam(d[:LAP].T)[None,:]
        if h[P//2,-LAP//2:].any():M&=xx<=(P-LAP+seam(d[:,-LAP:]))[:,None]
        if h[-LAP//2:,P//2].any():M&=yy<=(P-LAP+seam(d[-LAP:].T))[None,:]
        M|=~h;w=cv2.GaussianBlur(M.astype(np.float32),(0,0),1.3);w=np.where(h,w,1.)[...,None];T[np.ix_(ys,xs)]=old*(1-w)+p*w;have[np.ix_(ys,xs)]=True
wrap=lambda x,s:cv2.GaussianBlur(np.pad(x,((96,96),(96,96),(0,0)),mode='wrap'),(0,0),s)[96:-96,96:-96]
T/=np.maximum(wrap(T,26),.05);T=np.clip(T,.12,3.4);T/=T.mean((0,1));l=T@np.array([.07,.72,.21],np.float32);T=l[...,None]+(T-l[...,None])*.8
O=(np.clip(srgb(np.clip(T*MEAN,0,1)),0,1)*255+.5).astype(np.uint8);f=ROOT+'/site/assets/pasture_d.jpg';cv2.imwrite(f,O,[cv2.IMWRITE_JPEG_QUALITY,88]);print(os.path.getsize(f)//1024,'kB, spread',round(float(l.std()),3),'pieces used',int((use>0).sum()))
if len(sys.argv)>1:cv2.imwrite(sys.argv[1],np.tile(O,(2,2,1))[300:1700,300:1700])
