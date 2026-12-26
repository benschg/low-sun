# the course pulled straight: s upward, left and right of it as on the map. columns of 300 m
import json,numpy as np,cv2,math,sys
a=dict(x.split('=',1) for x in sys.argv[1:]);R='/home/claude/k/real/'
C=json.load(open('/home/claude/streets/out/course.json'));P=np.array(C['p'])
s0=int(a.get('s0',0));n=int(a.get('n',6));L=int(a.get('L',250));W=float(a.get('W',28));k=float(a.get('k',4))
cad=cv2.imread(R+'cad.png');air=cv2.imread(R+'air.png')
def samp(E,N,src):
    if src=='cad':X=(E-2774700)*2;Y=(1202755-N)*2;I=cad
    else:X=(E-2774700);Y=(1202755-N);I=air
    return cv2.remap(I,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR,borderValue=(255,255,255))
rows=[]
for src in(['cad','air'] if a.get('src','both')=='both' else [a['src']]):
    cols=[]
    for c in range(n):
        S=np.arange(s0+c*L+L,s0+c*L,-1/k);S=np.clip(S,0,len(P)-1.01);U=np.arange(-W,W,1/k);i=S.astype(int);f=S-i
        lerp=lambda j:P[i,j]*(1-f)+P[i+1,j]*f
        E=lerp(1)[:,None]+np.cos(lerp(3))[:,None]*U;N=lerp(2)[:,None]-np.sin(lerp(3))[:,None]*U;I=samp(E,N,src)
        hw=lerp(4)
        for o in(1,-1):
            x=((W+o*hw)*k).round().astype(int);I[np.arange(len(S)),x]=(255,0,0) if o>0 else (0,150,0)
        for j,s in enumerate(S):
            if abs(s/10-round(s/10))<.5/k/10:
                t=int(round(s));cv2.line(I,(int(W*k)-3,j),(int(W*k)+3,j),(0,0,255),1)
                if t%50==0:cv2.putText(I,str(t),(2,j+4),0,.42,(0,0,200),1,cv2.LINE_AA);cv2.line(I,(0,j),(int(W*k*2),j),(0,0,255),1)
        cols+=[I,np.zeros((I.shape[0],4,3),np.uint8)]
    rows.append(np.hstack(cols))
O=np.vstack(rows);cv2.imwrite('/home/claude/streets/out/'+a.get('out','strip')+'.png',O);print(O.shape)
