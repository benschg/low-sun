# the mountains as they stand on the horizon, seen from the road: python3 horizon.py [folder for the pictures]. half a minute. ground only, no trees and houses
# horizon.json: for some places of the road {s, z, tops: [{a compass bearing, w the same as a direction of the world (a + 63), up angle above the horizontal in degrees, far in km, h metres, e, n, name}]}, highest first
# horizon.jpg: four of the places, from bearing 290 over north to 80. with the word sun: how much of the mountains in sight the sun of these worlds reaches, for the turn in frame.json and for 94 degrees
# names: the summits of swissNAMES3D near those points, asked once from geo.admin.ch and kept in raw/peaks.json
import urllib.request,time
from heights import *
PLACES=[(75,'start'),(1300,'alp'),(2500,'end of the slabs'),(4600,'Obersaess'),(6450,'meadows'),(8900,'wood edge'),(10500,'above the village'),(11450,'below the village'),(12900,'finish')]
A_=[a for a in sys.argv[1:] if a!='sun'];PAINT=True;AZ=np.arange(0,360,.1);LO,HI,K=-32.,32.,10
def coarse():   # heights every 125 m out to 48 km, as in do_range of heights.py
    A=np.zeros((1024,1024),np.float32);D=HERE+'../../schiers/real/raw-kueblis/'
    for (x,y),k in {(0,0):'vwm1sk',(1,0):'xsicfu',(0,1):'wb8ho6',(1,1):'1sqgxa'}.items():im=cv2.imread(glob.glob(D+'*-'+k+'-*')[0])[234:746,244:756,::-1].astype(np.float32);A[y*512:y*512+512,x*512:x*512+512]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
    E,N=np.meshgrid(OE_-44250+np.arange(771)*125.,ON_-35375+np.arange(620)*125.);lo,la=lonlat(E,N);k=2.**9;return cv2.remap(A,(((lo+180)/360*k-269)*512-.5).astype(np.float32),(((1-np.arcsinh(np.tan(la))/math.pi)/2*k-179)*512-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
NE_,FA,CO=near(),far(),coarse();rm=lambda A,x,y,b:cv2.remap(A,np.float32(x)[:,None],np.float32(y)[:,None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=b)
PM,PW=[(cv2.imread(HERE+'land/'+f)[...,::-1].astype(np.float32)) for f in('air_mid.jpg','air_wide.jpg')]
def height(e,n):
    h=rm(CO,(e-OE_+44250)/125,(n-ON_+35375)/125,-9999)[:,0];f=rm(FA,(e-FE)/FC,(n-FN)/FC,-9999)[:,0];h=np.where(f>-5000,f,h);q=rm(NE_,(e-X0)/NC,(n-Y0)/NC,-9999)[:,0];return np.where(q>-5000,q,h)
def colour(e,n):
    a=np.zeros((len(e),3),np.float32);a[:]=(105,112,95)
    for P,r in((PW,14400),(PM,4800)):
        x=(e-OE_+r)/(2*r)*1960-.5;y=(ON_+r-n)/(2*r)*1960-.5;m=(x>0)&(y>0)&(x<1959)&(y<1959);c=rm(P,x,y,0).reshape(-1,3);a[m]=c[m]
    return a
def view(s,paint):
    z=height(WAY[s:s+1,0],WAY[s:s+1,1])[0]+1.7;sa,ca=np.sin(np.radians(AZ)),np.cos(np.radians(AZ));R=np.r_[np.arange(8,600,4),np.arange(600,3000,12),np.arange(3000,13000,40),np.arange(13000,50000,90.)];top=np.full(len(AZ),LO);im=np.zeros((int((HI-LO)*K),len(AZ),3),np.float32);im[:]=(178,200,222);far_=np.zeros(len(AZ));hh=np.zeros(len(AZ));L=(HI-np.arange(im.shape[0])/K)[:,None]
    for r in R:
        e,n=WAY[s,0]+sa*r,WAY[s,1]+ca*r;h=height(e,n);t=np.degrees(np.arctan2(h-r*r/(2*6371000)*.87-z,r));m=(t>top)&(h>-5000)
        if not m.any():continue
        k=np.where(m)[0]
        if paint:c=colour(e[k],n[k]);hz=1-math.exp(-r/26000);c=c*(1-hz)+np.float32([178,196,214])*hz;b=(L<=t[k])&(L>top[k]);y0=int(max(0,(HI-t[k].max())*K-1));y1=int(min(len(L),(HI-top[k].min())*K+2));q=im[y0:y1,k];im[y0:y1,k]=np.where(b[y0:y1,:,None],c[None],q)
        top[k]=t[k];far_[k]=r;hh[k]=h[k]
    return z,top,far_,hh,im
def main():
    out=[];cand={}
    for s,what in PLACES:
        z,top,fr,h,im=view(s,PAINT);tops=[]
        for i in range(len(AZ)):   # a summit: higher on the sky than all within 2.5 degrees, by half a degree more than the saddle beside it, not the slope right behind the road
            j=np.arange(i-25,i+26)%len(AZ)
            if top[i]>=top[j].max() and top[i]-max(top[(i-np.arange(60))%len(AZ)].min(),top[(i+np.arange(60))%len(AZ)].min())>.35 and fr[i]>900 and (not tops or AZ[i]-tops[-1]['a']>1.5):tops.append(dict(a=round(float(AZ[i]),1),w=round((float(AZ[i])+FRAME['TURN'])%360,1),up=round(float(top[i]),1),far=round(float(fr[i])/1000,1),h=int(h[i]),e=int(WAY[s,0]+math.sin(math.radians(AZ[i]))*fr[i]),n=int(WAY[s,1]+math.cos(math.radians(AZ[i]))*fr[i])))
        out.append(dict(s=s,what=what,z=round(float(z)-1.7),tops=tops,line=np.round(top[::20],1).tolist()));cand[s]=im
    f=HERE+'raw/peaks.json';PK=json.load(open(f)) if os.path.exists(f) else {}
    for o in out:
        for t in o['tops']:
            key=f"{round(t['e']/500)}_{round(t['n']/500)}";r=max(400,t['far']*18)
            if key not in PK:
                e,n=round(t['e']/500)*500,round(t['n']/500)*500;d=700 if t['far']<20 else 1100;u=f'https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometry={e-d},{n-d},{e+d},{n+d}&geometryType=esriGeometryEnvelope&layers=all:ch.swisstopo.swissnames3d&mapExtent=0,0,1000,1000&imageDisplay=1000,1000,96&tolerance=0&returnGeometry=true&sr=2056&limit=200&geometryFormat=geojson'
                try:q=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60))['results']
                except Exception as x:print('no answer',key,x);continue
                PK[key]=[[p['properties'].get('objektart'),p['properties'].get('name') or p['properties'].get('label'),p['properties'].get('hoehe'),p['geometry']['coordinates'][:2] if p['geometry']['type']=='Point' else None] for p in q];time.sleep(.3)
    json.dump(PK,open(f,'w'),separators=(',',':'),ensure_ascii=False);return out,cand,PK
KIND={'Hauptgipfel':0,'Alpiner Gipfel':1,'Gipfel':2,'Massiv':3,'Felskopf':4}
def named(out,PK):   # the names in the small square round each summit, the most important kind first, the ones written most often first
    for o in out:
        for t in o['tops']:
            c={}
            for k,n,_,_ in PK.get(f"{round(t['e']/500)}_{round(t['n']/500)}",[]):
                if k in KIND and n:q=c.setdefault(n,[9,0]);q[0]=min(q[0],KIND[k]);q[1]-=1
            t['name']=[n for n,_ in sorted(c.items(),key=lambda x:x[1])][:4]
        o['tops'].sort(key=lambda t:-t['up'])
if __name__=='__main__':
    out,cand,PK=main();named(out,PK);json.dump(out,open(HERE+'horizon.json','w'),separators=(',',':'),ensure_ascii=False)
    for o in out:print(o['s'],o['what'],o['z'],'m:',', '.join(f"{'/'.join(t['name']) or '?'} {t['h']} m, {t['a']:.0f} deg, {t['far']} km, {t['up']} up" for t in o['tops']))
    from PIL import Image,ImageDraw,ImageFont
    try:FT=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',12)
    except OSError:FT=ImageFont.load_default()
    strip=[]
    if PAINT:
        for o in out:
            im=Image.fromarray(cand[o['s']].clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
            for a in range(0,360,10):d.text((a*10+2,395),str(a),fill=(255,255,0),font=FT);d.line((a*10,392,a*10,408),fill=(255,255,0))
            for k,t in enumerate(sorted(o['tops'],key=lambda t:t['a'])):x=t['a']*10;y=(HI-t['up'])*K;d.line((x,y,x,y-16-13*(k%3)),fill=(200,0,0));d.text((x-12,y-29-13*(k%3)),f"{t['name'][0] if t['name'] else '?'} {t['h']}",fill=(150,0,0),font=FT)
            if A_:im.save(f"{A_[0]}/h{o['s']}.jpg",quality=88)
            if o['s'] in(75,2500,6450,11450):q=np.roll(np.asarray(im),700,1)[110:410,:1500].copy();q[-3:]=0;strip.append(q)
        Image.fromarray(np.vstack(strip)).save(HERE+'horizon.jpg',quality=84,optimize=True)
    if 'sun' in sys.argv:
        import heights as HT
        base=math.degrees(HT.SUN)
        for turn in(FRAME['TURN'],94):
            HT.SUN=math.radians((base+FRAME['TURN']-turn)%360);V=vis(FA,FC,0,0,FC*4,FS//4);F=cv2.resize(FA,(FS//4,FS//4),interpolation=cv2.INTER_AREA);gy,gx=np.gradient(F,FC*4);l=np.sqrt(gx*gx+gy*gy+1);lam=np.clip((-gx*math.sin(HT.SUN)-gy*math.cos(HT.SUN)+TANEL)/l/math.hypot(1,TANEL),0,1)*V
            for s,what in PLACES:
                sa,ca=np.sin(np.radians(AZ)),np.cos(np.radians(AZ));top=np.full(len(AZ),-90.);z=height(WAY[s:s+1,0],WAY[s:s+1,1])[0]+1.7;lit=al=0.;br=0.
                for r in np.arange(300,14000,40.):
                    e,n=WAY[s,0]+sa*r,WAY[s,1]+ca*r;h=height(e,n);t=np.degrees(np.arctan2(h-z,r));m=(t>top)&((AZ>300)|(AZ<80));g=(t-np.maximum(top,-20)).clip(0)*m
                    if r>3500:i=((e-FE)/FC/4).astype(int).clip(0,FS//4-1);j=((n-FN)/FC/4).astype(int).clip(0,FS//4-1);al+=g.sum();lit+=(g*(V[j,i]>.5)).sum();br+=(g*lam[j,i]).sum()
                    top=np.maximum(top,t)
                print('turn',turn,'sun at',round(math.degrees(HT.SUN)),what,'of what is seen between 3.5 and 14 km, bearing 300 to 80, the sun reaches',round(lit/al,2),', mean slant of the light',round(br/al,2))
