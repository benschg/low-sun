# the small copies of all pictures of the world with which a ride begins (site/stacks.js): each stack of a road on one sheet, at a quarter of the size, in site/first/, and the list of them in site/first.js. first.py makes those that are missing. check=1 only says what is missing or no longer needed, and ends with an error if anything is
# run it whenever a picture in site/assets*/ has changed, or a road or a light was added. a sheet has the name of what it was made from: roads that share their pictures share the sheet
import sys,os,json,hashlib,subprocess,functools
from concurrent.futures import ThreadPoolExecutor
from PIL import Image;import numpy as np
K=os.path.dirname(os.path.abspath(__file__));S=os.path.join(os.path.dirname(K),'site');O=S+'/first';A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
# LESS: how many times smaller, QUALITY: of the webp, for each stack. what is small in the picture or seldom seen at the start gets less
LESS={'cd':8,'cn':8};QUALITY={'ta':72,'tn':62,'gd':74,'gn':68,'cd':66,'cn':60,'pd':70,'pn':74,'sky':84};ROUND='1'   # ROUND: another number makes all of them anew
R=json.loads(subprocess.run(['node',K+'/first.mjs'],capture_output=True,text=True,check=True).stdout)
@functools.lru_cache(None)
def sha(f):return hashlib.sha256(open(S+'/'+f,'rb').read()).hexdigest()
def small(f,k,srgb):
    m=Image.open(S+'/'+f);a=np.asarray(m.convert('RGBA' if m.mode=='RGBA' else 'RGB'),np.float32)/255;h,w=a.shape[:2]
    if srgb:a[...,:3]=np.where(a[...,:3]<=.04045,a[...,:3]/12.92,((a[...,:3]+.055)/1.055)**2.4)   # colours are averaged as light, everything else as numbers, as the graphics card does it
    a=a.reshape(h//k,k,w//k,k,-1).mean((1,3))
    if srgb:a[...,:3]=np.where(a[...,:3]<=.0031308,a[...,:3]*12.92,1.055*a[...,:3]**(1/2.4)-.055)
    return a,(w,h)
def sheet(k,q):
    n=len(q['files']);l=[small(f,LESS.get(k,4),q['srgb']) for f in q['files']];(h,w,c),size=l[0][0].shape,l[0][1];assert all(a.shape==(h,w,c) and s==size for a,s in l),k
    for (a,_),f in zip(l,q['far']):   # how much sun gets there: what the light says goes over what the picture says
        if f:g=np.asarray(Image.open(S+'/'+f).convert('L'),np.float32)/255;t=g.shape[0]//h;a[...,2]=g.reshape(h,t,w,t).mean((1,3)) if t>=1 else np.asarray(Image.fromarray(g).resize((w,h),Image.BILINEAR))
    cols=min(n,max(1,int(np.ceil((n*h/w)**.5))));o=np.zeros(((n+cols-1)//cols*h,cols*w,c),np.float32)
    for i,(a,_) in enumerate(l):o[i//cols*h:i//cols*h+h,i%cols*w:i%cols*w+w]=a
    return Image.fromarray((o*255+.5).clip(0,255).astype(np.uint8)),size,(w,h),cols
need={};table={}
for road,all_ in R.items():
    for k,q in all_.items():
        key=hashlib.sha256('|'.join([ROUND,k,str(LESS.get(k,4)),str(QUALITY[k])]+[sha(f) for f in q['files']]+[sha(f) if f else '-' for f in q['far']]).encode()).hexdigest()[:10];name=f'{k}-{key}.webp';need.setdefault(name,(k,q));table.setdefault(road,{})[k]=name
os.makedirs(O,exist_ok=True);have=set(f for f in os.listdir(O) if f.endswith('.webp'));miss=[n for n in need if n not in have];gone=sorted(have-set(need));LIST=O+'/made.json';made=json.load(open(LIST)) if os.path.exists(LIST) else {}
if A.get('check'):print('missing:',miss or 'nothing','| no longer needed:',gone or 'nothing');sys.exit(bool(miss or gone))
def one(n):
    k,q=need[n];im,size,cell,cols=sheet(k,q);im.save(O+'/'+n,quality=QUALITY[k],method=6,alpha_quality=80,exact=True);made[n]=[*size,*cell,cols]
with ThreadPoolExecutor(3) as p:list(p.map(one,miss))
for n in gone:os.remove(O+'/'+n);made.pop(n,None)
json.dump(made,open(LIST,'w'),indent=0,sort_keys=True)
# the list for the game: for every road and light its sheets, and for every sheet the size of the pictures, of their copies and how many stand in a row
open(S+'/first.js','w').write('// Which sheet of small pictures (first/) a road begins with in a light, stack by stack, and for each sheet: width and height of the sharp pictures, of the copies, how many copies stand in a row. Written by k2/first.py\nexport const SHEETS='+json.dumps(dict(sorted((n,made[n]) for n in need)),separators=(',',':'))+',\nFIRST='+json.dumps(table,separators=(',',':'))+';\n')
z=lambda l:sum(os.path.getsize(O+'/'+n) for n in l)/1e6
print(len(miss),'made,',len(gone),'taken away,',f'{z(need):.1f} MB in all')
for r,t in table.items():print(f'{r:18}',f'{z(t.values()):.2f} MB:',' '.join(f'{k} {os.path.getsize(O+"/"+n)/1e3:.0f}' for k,n in t.items()),'kB')
