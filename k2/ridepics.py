# The small pictures of the roads and short rides in the list on the second page of the start screen: site/assets/ride_<name>.webp, each what that ride is known for, taken in the game itself.
# ridepics.py                 all of them, two worlds at a time (about half a minute)
# ridepics.py only=lake,pany  just these. A new ride needs a line in PICS and its name in PICTURED (site/roads.js); one without a picture stands in the list without
# in PICS: whose world, then as in shot.py s:u:up:yaw:pitch:fov, metres along the road, metres right of its middle, metres above it, and where the camera looks, degrees
import sys,os,io,re,subprocess,tempfile,concurrent.futures as cf
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/../site/assets/';args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);SIZE=(240,150)
PICS={'kueblis':('kueblis','2600'),'schiers':('schiers','6600'),'rueti':('rueti','7900'),'heuberg':('heuberg','5000'),'lapunt':('lapunt','2935'),'filisur':('filisur','1500'),
  'pany':('kueblis','4433'),'buchen':('schiers','6050:0:10:0:-16:75'),'lane':('rueti','8200'),'alp':('heuberg','112'),'fideris':('heuberg','10600'),'hairpins':('lapunt','4961:0:10:-20:-18:75'),
  'lake':('filisur','4950:-3:12:-45:-10:55'),'viaducts':('filisur','9300'),'bergun':('filisur','13700'),'rock':('filisur','15200'),
  'heusnow':('heusnow','4980'),'snowalp':('heusnow','350'),'snowfid':('heusnow','8300'),'preda':('preda','7500'),'snowvia':('preda','9300')}
only=args.get('only','').split(',') if args.get('only') else list(PICS)
def world(run):
    names=[n for n in only if PICS[n][0]==run]
    with tempfile.TemporaryDirectory() as d:
        r=subprocess.run([sys.executable,HERE+'/shot.py','size=960x600','run='+run,'s='+','.join(PICS[n][1] for n in names),'out='+d+'/x'],capture_output=True,text=True,timeout=140);said=[]
        for n in names:
            f=f"{d}/x_s{int(float(PICS[n][1].split(':')[0]))}.jpg"
            if not os.path.exists(f):said.append(f'{n}: NO PICTURE\n'+(r.stdout+r.stderr)[-600:]);continue
            to=f'{OUT}ride_{n}.webp';Image.open(f).convert('RGB').resize(SIZE,Image.LANCZOS).save(to,quality=80,method=6);said.append(f'{n}: {os.path.getsize(to)/1000:.1f} kB')
    return said
with cf.ThreadPoolExecutor(2) as ex:
    for said in ex.map(world,dict.fromkeys(PICS[n][0] for n in only)):print('\n'.join(said),flush=True)
