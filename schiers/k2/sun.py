# what a sun gives to a road: how much of it lies in its light, for a place of the sun that is still to be chosen. python sun.py kueblis|schiers <bearing:height>[,...] [metres at which the road is divided, e.g. 2204,6700]
# for each stretch: how much of it the land lets the sun reach, how much is left behind the woods, and the longest piece without sun. it needs numpy and opencv, and the heights in schiers/real
import numpy as np,math,sys,json,subprocess,cv2
S='/home/claude/schiers/';K=S+'real/';name,suns=sys.argv[1:3];cut=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else []
# the line of the road every 5 m in the Swiss grid: how far along, east, north, height. the zero of this world and how far it is turned stand in land.mjs
P=np.array(json.loads(subprocess.run(['node','--input-type=module','-e',f"const W=await import('{S}site/world.js'),r=(await import('{S}site/run-{name}.js')).default;W.use(r);const p=new W.Path(),c=Math.cos(119*Math.PI/180),q=Math.sin(119*Math.PI/180),o=[];for(let s=r.START[0];s<=W.FINISH;s+=5){{const v=p.at(s);o.push([s,2776115.86+v.x*c-v.y*q,1200484.36+v.y*c+v.x*q,v.z+690])}}console.log(JSON.stringify(o))"],capture_output=True,text=True,check=True).stdout))
F=np.fromfile(K+'far12.f32',np.float32).reshape(2369,2369);N,n0=(np.fromfile(K+'near.f32',np.float32).reshape(2240,1820),(2774300,1197300)) if name=='kueblis' else (np.fromfile(K+'schiers/near.f32',np.float32).reshape(2100,2400),(2771100,1199500))
def at(A,x,y,b=-9999):   # between the cells
    return cv2.remap(A,np.float32(x)[:,None],np.float32(y)[:,None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=b)[:,0]
def h(e,n):a,b=at(F,(e-2762250)/12.5,(n-1184700)/12.5),at(N,(e-n0[0])/2.5,(n-n0[1])/2.5);return np.where(b>-5000,b,a)
E0,N0=P[:,1].min()-600,P[:,2].min()-600;T=np.zeros((int((P[:,2].max()+600-N0)/5),int((P[:,1].max()+600-E0)/5)),np.float32)
for t in json.load(open(K+('' if name=='kueblis' else 'schiers/')+'trees.json')):
    i,j=int((t[0]-E0)/5),int((t[1]-N0)/5)
    if 0<=i<T.shape[1] and 0<=j<T.shape[0]:T[j,i]=max(T[j,i],t[2])
print(name,len(P)*5,'m. sun | stretch: % lit past the land, % behind the woods too, longest dark m')
for v in suns.split(','):
    a,e=map(float,v.split(':'));q,c,t=math.sin(math.radians(a)),math.cos(math.radians(a)),math.tan(math.radians(e));top=np.full(len(P),-90.);tr=np.ones(len(P))
    for r in np.r_[np.arange(12,300,6),np.arange(300,1500,20),np.arange(1500,5000,50),np.arange(5000,17000,120)]:top=np.maximum(top,np.degrees(np.arctan2(h(P[:,1]+q*r,P[:,2]+c*r)-r*r/(2*6371000)*.87-P[:,3]-1.2,r)))
    for r in np.arange(4,400,4.):   # through the crowns by the law of land.mjs
        x,y=P[:,1]+q*r,P[:,2]+c*r;k=at(T,(x-E0)/5-.5,(y-N0)/5-.5,0);f=(P[:,3]+.25+r*t-h(x,y))/np.maximum(k,.1);g=np.clip((1-f)/.65,0,1);tr*=np.exp(-.46*g*g*(3-2*g)*(k>.4)*(f<1))
    L=top<e;o=[]
    for x,y in zip([0]+cut,cut+[1e9]):
        m=(P[:,0]>=x)&(P[:,0]<y);d=b=0
        for u in L[m]:b=0 if u else b+5;d=max(d,b)
        o.append('%d %d %d'%(100*L[m].mean(),100*(L*tr)[m].mean(),d))
    print(v,'|',' | '.join(o))
