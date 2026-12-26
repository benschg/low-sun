from load import *;import json
from scipy.spatial import cKDTree
L=np.load('line.npz');Q=L['Q'];tree=cKDTree(Q)
c=cv2.imread('cad.png')[...,::-1].astype(int);r,g,b=c[...,0],c[...,1],c[...,2]
pink=((r>225)&(g<222)&(g>150)&(b<222)&(b>150)&(r-g>28)).astype(np.uint8)
# black outlines and parcel lines across a house belong to it
line=(c.max(2)<150).astype(np.uint8)
k=np.ones((3,3),np.uint8);m=cv2.morphologyEx(pink,cv2.MORPH_CLOSE,np.ones((4,4),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k)
n,lab,st,ce=cv2.connectedComponentsWithStats(m,connectivity=4);B=[]
for i in range(1,n):
    if st[i,4]<24:continue
    q=(lab[st[i,1]-3 if st[i,1]>3 else 0:st[i,1]+st[i,3]+3,max(0,st[i,0]-3):st[i,0]+st[i,2]+3]==i).astype(np.uint8);q=cv2.dilate(q,k)   # half the outline
    cs,_=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);C=max(cs,key=cv2.contourArea);a=cv2.contourArea(C)/4
    if a<8:continue
    (x,y),(w,h),an=cv2.minAreaRect(C);ox=max(0,st[i,0]-3);oy=st[i,1]-3 if st[i,1]>3 else 0
    P=cv2.approxPolyDP(C,1.6,True)[:,0]+[ox,oy];P=[en(*p) for p in P];e,nn=en(x+ox,y+oy);d,j=tree.query((e,nn))
    B.append(dict(id=len(B),e=e,n=nn,w=w/2,h=h/2,an=an,area=a,fill=a*4/(w*h),d=float(d),s=int(j),poly=P))
json.dump(B,open('b0.json','w'));near=[b for b in B if b['d']<70 and b['s']<7950+2271]
print(len(B),'near',len(near),[ (lo,sum(lo<=b['s']<lo+500 for b in near)) for lo in range(0,8000,500)])
