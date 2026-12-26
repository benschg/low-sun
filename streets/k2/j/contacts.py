# where paved ground touches the course: for every metre and side, how far out from the edge the paving goes on without a break
import json,numpy as np,cv2,math
R='/home/claude/k/real/';C=json.load(open('/home/claude/streets/out/course.json'));P=np.array(C['p'])
c=cv2.imread(R+'cad.png')[...,::-1].astype(np.int16);sp=c.max(2)-c.min(2);m=c.mean(2)
grey=((sp<14)&(m>205)&(m<236)).astype(np.uint8)
road=cv2.morphologyEx(grey,cv2.MORPH_CLOSE,np.ones((6,6),np.uint8));road=cv2.morphologyEx(road,cv2.MORPH_OPEN,np.ones((4,4),np.uint8))
np.save('/home/claude/streets/out/road_cad.npy',road)
ext=np.zeros((len(P),2),np.float32);US=np.arange(0,40,.25)
for i,p in enumerate(P):
    for k,o in enumerate((1,-1)):
        u=o*(p[4]+US);E=p[1]+math.cos(p[3])*u;N=p[2]-math.sin(p[3])*u;x=np.clip(((E-2774700)*2).astype(int),0,7199);y=np.clip(((1202755-N)*2).astype(int),0,8909);v=road[y,x]>0
        # gaps of up to .8 m are lines of the drawing
        j=0;gap=0;last=0
        for j,q in enumerate(v):
            if q:last=US[j]+.25;gap=0
            else:
                gap+=.25
                if gap>.8:break
        ext[i,k]=last
np.save('/home/claude/streets/out/ext.npy',ext)
for k,o in enumerate('RL'):
    on=ext[:,k]>2.2;i=0
    while i<len(on):
        if on[i]:
            j=i
            while j+1<len(on) and on[min(len(on)-1,j+1):j+4].any():j+=1
            print(o,i,j,'len',j-i+1,'deepest %.1f'%ext[i:j+1,k].max(),'at',i+int(ext[i:j+1,k].argmax()));i=j+1
        else:i+=1
