# more land to the west and north: Tratzastrasse, up to where it is steep
import glob,cv2,numpy as np,json,re
D='/home/claude/schiers/real/raw-kueblis/';f=lambda k:cv2.imread(glob.glob(D+'*-'+k+'-*')[0])
o=cv2.imread('/home/claude/k/real_bak/cad.png');A=np.full((5940,7200,3),255,np.uint8);A[990:,2400:]=o
A[990:1980,1200:2400]=f('8tl97i');A[:990,1200:2400]=f('o7jlbv');A[:990,:1200]=f('onwdbq');A[990:1980,:1200]=f('wsrg7l');cv2.imwrite('cad.png',A)
a=cv2.imread('/home/claude/k/real_bak/air.png');B=np.zeros((3600,3600,3),np.uint8);B[495:495+2970,1200:]=a;B[:495,:1200]=f('2jgx7k')[495:];B[495:1485,:1200]=f('xkrbd6');cv2.imwrite('air.png',B)
def tl(k):
    im=cv2.cvtColor(f(k),cv2.COLOR_BGR2RGB)[239:751,344:856].astype(np.float64);return im[...,0]*256+im[...,1]+im[...,2]/256-32768
T=np.load('/home/claude/k/real_bak/t14.npy');np.save('t14.npy',np.vstack([np.hstack([tl('8e4phu'),tl('9ewcs5'),tl('pkrz7l')]),T]).astype(T.dtype))
G=json.load(open('/home/claude/k/real_bak/gwr.json'));have={(g[0],g[1]) for g in G}
t=open('gwr_west.txt').read()
for m in re.finditer(r'(277\d{4})[.\d]*,(120\d{4})[.\d]*,(10\d0),(\d*),(\d*),(\d*),(\d*),',t):
    e,n,k,y,ar,fl,_=m.groups();e=int(e);n=int(n)
    if any(abs(e-h[0])<3 and abs(n-h[1])<3 for h in have):continue
    ar=int(ar or 0);G.append([e,n,{'1020':'H','1030':'X'}.get(k,'G' if ar<45 else 'B' if ar<320 else 'W'),int(fl or 0),int(y or 0)])
json.dump(G,open('gwr.json','w'));print('register',len(G))
