# Reads the finished files of the mountains back, with a reader of its own, and draws each block from above with its roads: .venv/bin/python k2/modelsee.py <folder for the pictures>
# It says how far the lines lie above the relief, whether they keep inside the block, and whether length and fall of each line are what mountains.js says of the road
import json,os,subprocess,sys
import numpy as np
from PIL import Image,ImageDraw
SITE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/site/';TO=sys.argv[1].rstrip('/')+'/';os.makedirs(TO,exist_ok=True)
J=json.loads(subprocess.run(['node','--input-type=module','-e',f"import {{MOUNTAINS as M,points}} from '{SITE}mountains.js';console.log(JSON.stringify(M.map(m=>({{...m,roads:m.roads.map(r=>({{...r,P:points(r)}}))}}))))"],capture_output=True,text=True,check=True).stdout)
for m in J:
    q=m['model'];x0,y0,x1,y1=q['box'];w,h=q['w'],q['h'];b=np.asarray(Image.open(SITE+'assets/'+q['heights']).convert('RGB')).reshape(-1)[:w*h*2].astype(int);b=b[:w*h]+256*b[w*h:];Z=q['low']+((b>>1)^-(b&1)).reshape(h,w).cumsum(0).cumsum(1)*q['step']
    I=Image.open(SITE+'assets/'+q['photo']).convert('RGB');k=I.width/(x1-x0);print(m['title'],f'{w} x {h}, land {Z.min():.0f} to {Z.max():.0f} m, photograph {I.size}, metres a pixel {(x1-x0)/I.width:.3f} and {(y1-y0)/I.height:.3f}');c=(x1-x0)/(w-1)
    gy,gx=np.gradient(Z,c);n=np.stack([-gx,-gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=np.clip(n@(np.array([-.75,-.1,.62])),0,1);H=Image.fromarray((s[::-1]*255).astype(np.uint8)).resize(I.size,Image.BICUBIC)
    Image.fromarray(np.clip(np.asarray(I)*(.45+.85*np.asarray(H)[...,None]/255),0,255).astype(np.uint8)).save(TO+f'top_{m["name"]}_bare.png');D=ImageDraw.Draw(I)
    for r in m['roads']:
        P=np.array(r['P']);f=(P[:,0]-x0)/c;g=(P[:,1]-y0)/c;i=f.astype(int);j=g.astype(int);u=f-i;v=g-j;z=(Z[j,i]*(1-u)+Z[j,i+1]*u)*(1-v)+(Z[j+1,i]*(1-u)+Z[j+1,i+1]*u)*v;d=P[:,2]-z
        L=np.hypot(*np.diff(P[:,:2],axis=0).T).sum();edge=min((P[:,0]-x0).min(),(x1-P[:,0]).min(),(P[:,1]-y0).min(),(y1-P[:,1]).min());at=lambda s:P[round(s/r['step'])]
        print(f"  {r['name']}: {len(P)} points, {L:.0f} m, {P[0,2]-P[-1,2]:.0f} m down (told: {r['km']} km, {r['down']} m); above the relief {d.min():.2f} to {d.max():.2f} m, median {np.median(d):.2f}, buried {(d<0).sum()}; nearest edge {edge:.0f} m; steepest at height {at(r['steep'][0])[2]:.0f}, tightest at {at(r['tight'][0])[:2]}")
        D.line([((x-x0)*k,(y1-y)*k) for x,y,_ in P],fill=(255,196,60),width=max(2,round(3*k*2)))
    I.save(TO+f'top_{m["name"]}.png');I.resize((round(I.width/2.2),round(I.height/2.2)),Image.LANCZOS).save(TO+f'top_{m["name"]}_small.png')
