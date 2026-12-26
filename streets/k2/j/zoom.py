# stretches of the course pulled straight, map and photograph side by side, with a grid of 5 m. python3 zoom.py out=z w=24 L=56 k=8.5 s=30,2020,...   (s: middle of each)
import json,numpy as np,cv2,math,sys
a=dict(x.split('=',1) for x in sys.argv[1:]);R='/home/claude/k/real/'
C=json.load(open('/home/claude/streets/out/course.json'));P=np.array(C['p'])
L=float(a.get('L',56));W=float(a.get('w',24));k=float(a.get('k',8.5));cad=cv2.imread(R+'cad.png');air=cv2.imread(R+'air.png')
EXTRA=None
def samp(E,N,src):
    if src=='cad':X=(E-2774700)*2;Y=(1202755-N)*2;I=cad;m=cv2.INTER_LINEAR
    else:X=(E-2774700)-.5;Y=(1202755-N)-.5;I=air;m=cv2.INTER_CUBIC
    return cv2.remap(I,X.astype(np.float32),Y.astype(np.float32),m,borderValue=(255,255,255))
def grid(s0,s1):
    S=np.arange(s1,s0,-1/k);S=np.clip(S,0,len(P)-1.01);U=np.arange(-W,W,1/k);i=S.astype(int);f=S-i;l=lambda j:P[i,j]*(1-f)+P[i+1,j]*f
    return S,U,l(1)[:,None]+np.cos(l(3))[:,None]*U,l(2)[:,None]-np.sin(l(3))[:,None]*U,l(4)
def pane(s,src,over=None):
    S,U,E,N,hw=grid(s-L/2,s+L/2);I=samp(E,N,src).copy()
    if over is not None:I=over(I,E,N)
    for u in range(-int(W)//5*5,int(W)+1,5):
        x=int((W+u)*k)
        if 0<=x<I.shape[1]:I[:,x]=I[:,x]*.6+np.array([200,120,0])*.4;cv2.putText(I,str(u),(x+2,10),0,.36,(200,0,0),1,cv2.LINE_AA)
    for j,q in enumerate(S):
        t=round(q/5)*5
        if abs(q-t)<.5/k:
            I[j]=I[j]*.6+np.array([0,0,200])*.4;cv2.putText(I,str(int(t)),(2,j-2),0,.38,(0,0,200),1,cv2.LINE_AA)
    for o in(1,-1):
        x=((W+o*hw)*k).round().astype(int);I[np.arange(len(S)),x]=(255,0,255)
    return I
if __name__=='__main__':
    O=[np.hstack([pane(float(s),'cad'),pane(float(s),'air'),np.zeros((int(L*k)+2,6,3),np.uint8)[:pane(float(s),'cad').shape[0]]]) for s in a['s'].split(',')]
    nc=int(a.get('cols',2))
    while len(O)%nc:O.append(np.full_like(O[0],255))
    I=np.vstack([np.vstack([np.hstack(O[i:i+nc]),np.zeros((6,O[0].shape[1]*nc,3),np.uint8)]) for i in range(0,len(O),nc)]);cv2.imwrite('/home/claude/streets/out/'+a.get('out','z')+'.jpg',I,[1,90]);print(I.shape)
