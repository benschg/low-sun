# several places on one sheet, map and photograph side by side. python3 sheet.py out=name r=30 s=12,84,...   (s may carry its own r: 4085@40)
import sys,cv2,numpy as np
sys.argv,av=[sys.argv[0]],sys.argv[1:]
from crop import *
a=dict(x.split('=',1) for x in av);z=int(a.get('size',420));O=[]
for q in a['s'].split(','):
    s,_,r=q.partition('@');r=float(r or a.get('r',30));p=P[min(len(P)-1,int(s))];e,n=p[1],p[2];o=[draw(crop(e,n,r,k,z),e,n,r,z,5 if r<45 else 10) for k in('cad','air')];o[0][:18,:60]=255;cv2.putText(o[0],s,(3,15),0,.55,(0,0,0),1,cv2.LINE_AA);c=np.hstack(o);c[:, -2:]=0;c[-2:]=0;O.append(c)
nc=int(a.get('cols',2))
while len(O)%nc:O.append(np.full_like(O[0],255))
cv2.imwrite('/home/claude/streets/out/'+a.get('out','sheet')+'.jpg',np.vstack([np.hstack(O[i:i+nc]) for i in range(0,len(O),nc)]),[1,90])
