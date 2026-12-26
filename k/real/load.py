import glob,numpy as np,cv2,math
D='/home/claude/schiers/real/raw-kueblis/'
f=lambda k:cv2.cvtColor(cv2.imread(glob.glob(D+'*-'+k+'-*')[0]),cv2.COLOR_BGR2RGB)
CAD=dict(zip([(0,4),(1,4),(2,4),(3,4),(0,3),(1,3),(2,3),(3,3),(0,2),(1,2),(2,2),(1,1),(2,1),(1,0),(2,0),(3,0)],
 'fbnehk kp5bgo 9ua5ul yux0as mkjhpi munuy6 8x3q7s opmo6z p219uo 10hex9 qb00m0 o7owbe pepy23 y6oorf 5s6gjr euuyd7'.split()))
E0,N0=2774700,1198300;W,H=7200,8910
def mosaic(M,fill=255):
    o=np.full((H,W,3),fill,np.uint8)
    for (x,y),k in M.items():o[(4-y)*990:(5-y)*990,x*1200:(x+1)*1200]=f(k)
    return o
top=1202755
px=lambda e,n:((e-E0)*2,(top-n)*2)
en=lambda x,y:(E0+x/2,top-y/2)
def terr(z,keys):
    T={}
    for (x,y),k in keys.items():
        im=f(k)[239:751,344:856].astype(np.float64);T[(x,y)]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
    return T
N14=dict(zip([(8635,5767),(8636,5767),(8637,5767),(8635,5768),(8636,5768),(8637,5768)],'vk53dt 1gfggj 6cyl56 j2z5r2 ynsikj dy99w0'.split()))
N11=dict(zip([(1078,720),(1079,720),(1080,720),(1078,721),(1079,721),(1080,721)],'qlwiix 84wekn c4fe63 8rr44z 13kerd 8hspt9'.split()))
def tosphere(e,n):
    y=(e-2600000)/1e6;x=(n-1200000)/1e6
    l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,p*100/36
