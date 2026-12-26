# what the photograph shows as paved: grey, neither green nor brown, not a roof. overlay for a look
import sys,cv2,numpy as np
import zoom as Z
a=Z.a
air=Z.air.astype(np.float32);b,g,r=cv2.split(cv2.GaussianBlur(air,(0,0),.8));t=r+g+b+1;exg=(2*g-r-b)/t;br=(r-b)/t;val=t/3
pv=((exg<.045)&(br<.085)&(br>-.08)&(val>75)).astype(np.uint8)
cad=cv2.imread('/home/claude/k/real/cad.png').astype(np.int16);pink=((cad[...,2]>235)&(cad[...,2]-cad[...,1]>35)&(cad[...,2]-cad[...,0]>30)).astype(np.uint8);pink=cv2.resize(pink,(3600,4455),interpolation=cv2.INTER_AREA);pink=cv2.dilate(pink,np.ones((3,3)))
pv[:4455][pink>0]=0
np.save('/home/claude/streets/out/paved.npy',pv)
def over(I,E,N):
    X=(E-2774700)-.5;Y=(1202755-N)-.5;m=cv2.remap(pv*255,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR)>127
    I[m]=(I[m]*.55+np.array([0,200,255])*.45).astype(np.uint8);return I
if __name__=='__main__':
    O=[]
    for s in a['s'].split(','):O.append(np.hstack([Z.pane(float(s),'cad'),Z.pane(float(s),'air',over)]))
    nc=2
    while len(O)%nc:O.append(np.full_like(O[0],255))
    cv2.imwrite('/home/claude/streets/out/'+a.get('out','pv')+'.jpg',np.vstack([np.hstack(O[i:i+nc]) for i in range(0,len(O),nc)]),[1,88])
