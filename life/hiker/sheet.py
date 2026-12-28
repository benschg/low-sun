# Looks at the hikers in the posture of the source: python sheet.py <out> <view,...> a b c d   (views: front back side three face top)
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from core import *
from PIL import Image
out,views,who=sys.argv[1],sys.argv[2].split(','),sys.argv[3:];o=[];sz=(620,1000)
for w in who:
    d=np.load(f'{W}/hiker_{w}.npz');f=(d['P'],d['T'],d['UV'],d['N'],f'{W}/hiker_{w}_c.png',f'{W}/hiker_{w}_n.png');top=d['P'][:,2].max();h=top-.15
    V=dict(front=((1.2,6,1.5),(0,0,.93),2.0),back=((-1.2,-6,1.6),(0,0,.93),2.0),side=((6,.3,1.4),(0,0,.93),2.0),three=((3,-5,2.6),(0,-.05,1.3),1.05),half=((1.6,5,1.6),(0,0,1.3),1.05),face=((.35,1.6,h+.02),(0,0,h-.02),.5),cheek=((-1.4,.9,h),(0,0,h-.02),.5),rear=((-.9,-1.6,h+.3),(0,0,h-.05),.6),bag=((-1.5,-5,1.9),(0,-.1,1.2),.75),bag2=((3.5,-3,1.6),(0,-.1,1.2),.75),strap=((-2.2,2.2,1.5),(-.1,.05,1.28),.4),strap2=((3,1.,1.5),(.1,.05,1.28),.4))
    for v in views:o.append(look([f],f'{W}/s_{w}_{v}',V[v],sz,(.75,.3,.42) if v in('front','face','half','cheek','side') else (.8,-.45,.42)))
shoot(o);I=Image.new('RGB',(sz[0]*len(views),sz[1]*len(who)))
for i,p in enumerate(o):I.paste(Image.open(p+'.png').convert('RGB'),(i%len(views)*sz[0],i//len(views)*sz[1]));os.remove(p+'.png')
I.save(out)
