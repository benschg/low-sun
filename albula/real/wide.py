# the land round the road (LAND in frame.json): the pictures of raw/ (within 300 m of the road) and of land/ (beyond) put together, as rasters with the first row in the north. everything in the Swiss grid. the mosaics are not kept in git: they come back in half a minute
from load import *
X0,Y0,X1,Y1=FRAME['LAND'];BW,BH=X1-X0,Y1-Y0      # left, right, lower and upper edge, width and height in metres
INK=np.array([(254,254,254),(255,200,200),(220,220,220),(160,240,160),(150,200,255),(240,230,200)],np.int16)
def _all(kind):   # every picture of a kind: its file, lower left corner, width and height in metres
    for f in sorted(glob.glob(HERE+f'raw/{kind}_*_*.*')):yield(f,*map(int,os.path.basename(f).split('.')[0].split('_')[1:3]),500,500)
    for f in sorted(glob.glob(HERE+f'land/{kind}_*_*_*_*.*')):yield(f,*map(int,os.path.basename(f).split('.')[0].split('_')[1:5]))
def _keep(name,shape,kind,fill,make):
    f=HERE+name+'.npy'
    if not os.path.exists(f):
        A=np.lib.format.open_memmap(f,mode='w+',dtype=np.uint8,shape=shape);A[:]=fill;make(A);A.flush()
    return np.load(f,mmap_mode='r')
def _lay(A,a,e,n,w,h,k):   # one picture of k cells a metre into the mosaic. what reaches beyond the box is left off
    x,y=(e-X0)*k,(Y1-n-h)*k;x0,y0=max(0,x),max(0,y);x1,y1=min(A.shape[1],x+w*k),min(A.shape[0],y+h*k)
    if x1>x0 and y1>y0:A[y0:y1,x0:x1]=a[y0-y:y1-y,x0-x:x1-x]
def reg():   # what the land register says, half a metre a cell: 0 nothing, 1 house, 2 street or yard, 3 wood, 4 water, 5 railway, 255 not fetched. lines and letters take the colour of what lies next to them
    def make(A):
        for f,e,n,w,h in _all('cad'):
            a=cv2.imread(f)[...,2::-1].astype(np.int16);k=np.full(a.shape[:2],9,np.uint8)
            for i,c in enumerate(INK):k[abs(a-c).max(2)<=(1 if i==0 else 3)]=i
            _,l=cv2.distanceTransformWithLabels((k==9).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);t=np.zeros(l.max()+1,np.uint8);t[l[k<9]]=k[k<9];_lay(A,t[l],e,n,w,h,2)
    return _keep('reg',(BH*2,BW*2),'cad',255,make)
def pic():   # the aerial picture, a metre a cell, RGB. black where there is none
    def make(A):
        for f,e,n,w,h in _all('air'):a=cv2.imread(f)[...,::-1];_lay(A,a if a.shape[1]==w else cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA),e,n,w,h,1)
    return _keep('pic',(BH,BW,3),'air',0,make)
# colours of the picture of the vegetation height and what they mean in metres, measured against surface less ground within 300 m of the road
RAMP=[(255,255,255,0),(255,255,234,.6),(255,255,192,1.4),(255,255,150,2.2),(255,255,87,3),(246,254,44,3.8),(236,252,0,4.5),(204,249,0,6.1),(187,247,0,7.4),(171,245,0,10),(137,240,0,14.5),(102,235,0,17.7),(51,218,15,21.4),(0,201,30,25.4),(0,180,85,30.5),(0,158,140,34.3),(0,132,116,38),(0,92,80,42)]
def veg():   # how high it grows, two metres a cell, over the whole box
    a=cv2.imread(HERE+'land/veg.png')[...,2::-1].astype(np.float32);R_=np.float32(RAMP);best=np.full(a.shape[:2],1e9,np.float32);o=np.zeros(a.shape[:2],np.float32)
    for p,q in zip(R_,R_[1:]):
        d=q[:3]-p[:3];t=((a-p[:3])@d/(d@d)).clip(0,1);e=((a-p[:3]-t[...,None]*d)**2).sum(2);m=e<best;best[m]=e[m];o[m]=(p[3]+t*(q[3]-p[3]))[m]
    return o
def needle():   # share of needle trees, five metres a cell, not a number where the inventory has no wood. dark blue is all needles, light green all leaves
    a=cv2.imread(HERE+'land/mix.png',-1).astype(np.float32);C=np.float32([(0,76,115),(29,83,92),(38,92,70),(42,102,50),(40,110,24),(42,128,0),(52,156,0),(62,186,0),(73,219,0),(85,255,0)]);i=((a[...,None,2::-1]-C)**2).sum(3).argmin(2);return np.where(a[...,3]>128,1-i/9,np.nan)
def woods():return cv2.imread(HERE+'land/wood.png',-1)[...,3]>128        # the woods of the topographic model, open ones too, 2.5 metres a cell
if __name__=='__main__':
    r=reg();print('register',[(k,round(float((r[::4,::4]==v).mean()*100),2)) for k,v in(('house',1),('paved',2),('wood',3),('water',4),('railway',5),('not fetched',255))]);print('picture',np.asarray(pic()[::8,::8]).mean((0,1)));print('height of growth',np.percentile(veg()[::4,::4],[50,75,90,99]));q=needle();print('needles',np.isfinite(q).mean(),np.nanmean(q))
