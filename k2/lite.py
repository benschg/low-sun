# the pictures for phones (site/lite.js): every picture a road is drawn with at half its size, in site/lite/ under the same path. lite.py makes those that are missing or older than what they are made from; all=1 makes all of them. check=1 only says what is missing or old, and ends with an error if anything is
# and the photographs of the mountains, which everybody sees first at half their size (site/plan.js)
# run it whenever a picture in site/assets*/ has changed or a road was added. a phone that finds none there takes the big one and halves it itself, which works but costs the download
import sys,os,re,glob,hashlib,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image;import numpy as np
S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site');L=S+'/lite';A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);LIST=L+'/made.json'
old=json.load(open(LIST)) if os.path.exists(LIST) else {}
F=sorted(os.path.relpath(p,S) for p in glob.glob(S+'/assets*/**/*',recursive=True) if (p.endswith(('.jpg','.webp')) or os.path.basename(p) in('waves.png','shore.png','print.png')) and not (os.path.basename(p).startswith(('model_','start_','ride_','far_')) and not p.endswith('_photo.webp')))
sha=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()[:16];now={f:sha(S+'/'+f) for f in F};need=[f for f in F if A.get('all') or old.get(f)!=now[f] or not os.path.exists(L+'/'+f)]
if A.get('check'):
    print('missing or old:',need or 'nothing');sys.exit(bool(need))
# the relief of our own rider: directions are averaged, not the numbers they are written in, and what gets lost of them makes the place rougher. as STEP in site/pictures.js does it on the card. before: into directions, after: back into numbers
def relief(a,back=False):
    if not back:x=(a[...,:2]*255-128)/127;return np.concatenate([x,np.sqrt(np.maximum(1-(x*x).sum(-1,keepdims=True),0)),a[...,2:3]**4,a[...,3:]],-1)
    l=np.maximum(np.linalg.norm(a[...,:3],axis=-1,keepdims=True),.2);return np.concatenate([(a[...,:2]/l*127+128)/255,np.minimum(a[...,3:4]+np.minimum(2*(1-l)/l,.25),1)**.25,a[...,4:]],-1)
def one(f):
    m=Image.open(S+'/'+f);mode=m.mode if m.mode in('L','RGB','RGBA') else 'RGB';a=np.asarray(m.convert(mode),np.float32)/255;a=a[...,None] if a.ndim==2 else a;h,w=a.shape[0]//2*2,a.shape[1]//2*2;n=os.path.basename(f);his=f.startswith('assets/own/') and n[-7:-5]   # our own rider and his clothes (site/pictures.js): _c colours, _n relief
    life=f.startswith('assets/life/');light=n.startswith(('ta_','cd_','pd_','model_')) or n.endswith('_d.jpg') or his=='_c' or bool(life and re.search(r'_c\d?\.webp$',n));a=a[:h,:w]   # pictures of colours are averaged as light, as the graphics card does it, everything else as numbers
    if light:a[...,:3]=np.where(a[...,:3]<=.04045,a[...,:3]/12.92,((a[...,:3]+.055)/1.055)**2.4)
    if his=='_n':a=relief(a)
    a=a.reshape(h//2,2,w//2,2,-1).mean((1,3))
    if his=='_n':a=relief(a,True)
    if light:a[...,:3]=np.where(a[...,:3]<=.0031308,a[...,:3]*12.92,1.055*a[...,:3]**(1/2.4)-.055)
    o=Image.fromarray(np.squeeze((a*255+.5).clip(0,255).astype(np.uint8)),mode);to=L+'/'+f;os.makedirs(os.path.dirname(to),exist_ok=True)
    if f.endswith('.webp'):o.save(to,quality=74 if n.startswith('model_') else 90 if his in('_c','_n') or life else 84,method=5,exact=True,alpha_quality=95)
    elif f.endswith('.png'):o.save(to,optimize=True)
    else:o.save(to,quality=86,optimize=True,subsampling=2 if light or n=='sky.jpg' else 0)
with ThreadPoolExecutor(6) as p:list(p.map(one,need))
for r,_,fs in os.walk(L):
    for n in fs:
        f=os.path.relpath(os.path.join(r,n),L)
        if f not in now and n!='made.json':print('no longer needed:',f)
os.makedirs(L,exist_ok=True);json.dump(now,open(LIST,'w'),indent=0,sort_keys=True);size=lambda d:sum(os.path.getsize(d+'/'+f) for f in F)/1e6
print(f'{len(need)} made, {len(F)} in all: {size(S):.1f} MB, for phones {size(L):.1f} MB')
