# which sun reaches the road: ROAD=lapunt python3 sun.py. half a minute. for every 25 m of the road how high the land stands all round, out to 24 km, and from that the share of the road in light for each bearing and height of the sun, only where the real sun can stand at this place in the course of a year. ground only, no trees
# below it the longest stretches without light, for the suns of site/lights.js or for those given as bearing,height
import subprocess
from heights import *
from way import WAY,ZW,FRAME
NE_,FA=near(),far();S=np.arange(int(FRAME['START']),int(FRAME['FINISH']),25);AZ=np.arange(0,360,4)
rm=lambda A,x,y:cv2.remap(A,np.float32(x),np.float32(y),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=-9999)
def height(e,n):f=rm(FA,(e-FE)/FC,(n-FN)/FC);q=rm(NE_,(e-X0)/NC,(n-Y0)/NC);return np.where(q>-5000,q,f)
def horizon(az):
    a=np.radians(np.asarray(az,float))[None,:,None];R=np.r_[np.arange(10,400,5),np.arange(400,2500,15),np.arange(2500,14000,50)][None,None];o=np.full((len(S),len(az)),-90.)
    for k in range(len(az)):e=WAY[S,0][:,None]+np.sin(a[0,k])*R[0];n=WAY[S,1][:,None]+np.cos(a[0,k])*R[0];h=height(e,n);o[:,k]=np.degrees(np.arctan2(h-ZW[S][:,None]-1.5-R[0]**2/(2*6371000)*.87,R[0])).max(1)
    return o
if __name__=='__main__':
    H=horizon(AZ);la=math.radians(46.6);EL=[6,8,10,11.5,13,15,18,21,25];print('bearing '+' '.join('%5s'%e for e in EL)+'   share of the road in light, %')
    for k,a in enumerate(AZ):
        r=[]
        for e in EL:d=math.degrees(math.asin(math.sin(la)*math.sin(math.radians(e))+math.cos(la)*math.cos(math.radians(e))*math.cos(math.radians(a))));r.append('%5d'%round((H[:,k]<e).mean()*100) if abs(d)<=23.45 else '    .')
        if any('.' not in q for q in r):print('%7d '%a+' '.join(r))
    q=[tuple(map(float,x.split(','))) for x in sys.argv[1:]] or [tuple(o['sun']) for o in json.loads(subprocess.run(['node','--input-type=module','-e',f"import('{os.path.abspath(HERE+'../../site')}/lights.js').then(m=>console.log(JSON.stringify(m.LIGHTS.{NAME}||{{}})))"],capture_output=True,text=True,check=True).stdout).values() if isinstance(o,dict) and 'sun' in o]
    for a,e in q:
        d=horizon([a])[:,0]>=e;i=np.flatnonzero(d);g=[(int(S[v[0]]),int(S[v[-1]])) for v in np.split(i,np.flatnonzero(np.diff(i)>1)+1) if len(v)>3];print('sun',a,e,'in light %d %%, in the shade of the land'%round((~d).mean()*100),g)
