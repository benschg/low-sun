# still more land to the north: up to Tratza. top edge now 1202755
import glob,cv2,numpy as np
D='/home/claude/schiers/real/raw-kueblis/';f=lambda k:cv2.imread(glob.glob(D+'*-'+k+'-*')[0]);R='/home/claude/k/real_bak2/'
o=cv2.imread(R+'cad.png');A=np.full((8910,7200,3),255,np.uint8);A[2970:]=o
for (e,n),k in {(2,3):'3ltm75',(3,3):'ikn8fs',(0,2):'9uzeg6',(1,2):'xmsqwg',(2,2):'zootov',(3,2):'v0jbvg',(0,1):'z6hmrs',(1,1):'ttxqx5',(2,1):'43qs4d',(3,1):'mfoben',(1,0):'7g9k5g',(2,0):'kf87lp'}.items():A[n*990:n*990+990,e*1200:e*1200+1200]=f(k)
cv2.imwrite('cad.png',A)
a=cv2.imread(R+'air.png');B=np.zeros((5085,3600,3),np.uint8);B[1485:]=a;B[990:1980,1200:2400]=f('vfhw2z');B[:990,1200:2400]=f('gy6q5s');B[495:1485,:1200]=f('rxnmcy');B[1980:1980+3600-495]=np.where(B[1980:1980+3105]>0,B[1980:1980+3105],a[495:]);cv2.imwrite('air.png',B)
def tl(k):
    im=cv2.cvtColor(f(k),cv2.COLOR_BGR2RGB)[239:751,344:856].astype(np.float64);return im[...,0]*256+im[...,1]+im[...,2]/256-32768
T=np.load(R+'t14.npy');np.save('t14.npy',np.vstack([np.hstack([tl('m9f6n8'),tl('8nihpv'),tl('u25hf2')]),T]).astype(T.dtype));q=np.load('t14.npy');print(q.shape,q.min(),q.max(),abs(np.diff(q,axis=0)[505:518]).mean(1))
