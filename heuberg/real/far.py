# how much of the sun reaches the slopes one sees from afar, for the lights that have a sun of their own (site/lights.js): python3 far.py [light]. ten seconds. run relief.py first, and this before build.mjs if the light is one for the winter
# writes ../../site/assets-heuberg/<light>/far_<layer>.jpg, grey, half as fine as the pictures of the land (pn_*), whose third colour they stand in for (main.js). the way of schiers/k2/far.py. layer 29 holds the boards beside the road and keeps what is in it
import heights as own
from heights import *
from PIL import Image
S=HERE+'../../site/';OUT=S+'assets-heuberg/';FAR_=far();TILES={int(k):v for k,v in json.load(open(HERE+'relief.json')).items()};n=512
L=json.loads(subprocess.run(['node','--input-type=module','-e',f"import('{os.path.abspath(S)}/lights.js').then(m=>console.log(JSON.stringify(m.LIGHTS.heuberg)))"],capture_output=True,text=True,check=True).stdout)
for l,o in L.items():
    if not isinstance(o,dict) or 'far' not in o or len(sys.argv)>1 and l!=sys.argv[1]:continue
    d=OUT+l+'/';os.makedirs(d,exist_ok=True);own.SUN=math.radians(o['sun'][0]);own.TANEL=math.tan(math.radians(o['sun'][1]));z=0
    for i in range(o['far'][0],o['far'][1]+1):
        if i in TILES:x0,y0,Z=TILES[i];s=Z/n;V=vis(FAR_,FC,x0+s/2-FE,y0+s/2-FN,s,n)[::-1]
        else:V=np.asarray(Image.open(OUT+f'pn_{i}.jpg').resize((n,n),Image.LANCZOS))[...,2]/255
        f=f'{d}far_{i}.jpg';Image.fromarray((V*255+.5).clip(0,255).astype(np.uint8)).save(f,quality=88,optimize=True);z+=os.path.getsize(f)
    print(l,o['sun'],'pictures',o['far'],'%.2f MB'%(z/1e6))
    # the ranges beyond have the evening sun of the first worlds in their list (range_v.f32). a winter sun stands on their other side: build.mjs reads how much of it gets to them from here
    if o.get('snow'):V=own.reach();V.tofile(HERE+f'range_{l}.f32');print('ranges beyond: points',len(V),'in the sun %.0f %%'%(V.mean()*100))
