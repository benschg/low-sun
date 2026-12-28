# Pictures of the finished files: python reel.py <folder with hiker_x.json> <folder of the pictures as png> <out.jpg> <view> <clip:frame,frame,...> ... [plain] -- a b     one row for each hiker and clip
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from core import *
import pack
from PIL import Image
def turned(v,f):
    p=np.zeros((len(v),3));n=v['n'][:,:3]/127.
    for k in range(4):q=f[v['b'][:,k]];u=q[:,1:4];t=2*np.cross(u,n);p+=(n+q[:,:1]*t+np.cross(u,t))*(v['w'][:,k:k+1]/255.)
    return p
VIEW=dict(front=((1.2,6,1.6),(0,.1,1.05),2.35),back=((-1.6,-6,1.8),(0,0,.95),2.2),side=((6,.2,1.3),(0,.05,.95),2.2),left=((-6,.6,1.3),(0,.05,.95),2.2),three=((3.6,4.6,1.7),(0,.1,.95),2.2),rear=((3.2,-4.2,2.),(0,0,1.15),1.4),bust=((1.3,3.4,1.65),(.05,.05,1.55),1.15),face=((.35,1.5,1.72),(0,.05,1.62),.5),hand=((1.6,2.2,1.4),(.3,.25,1.12),.45),handl=((-1.6,2.2,1.4),(-.3,.25,1.12),.45),feet=((3,.8,.5),(0,0,.25),.8))
if __name__=='__main__':
    fo,pi,out,view=sys.argv[1:5];k=sys.argv.index('--');who=sys.argv[k+1:];its=sys.argv[5:k];lod=int('plain' in its);sz=(460,800);o=[];rows=[]
    for w in who:
        h,v,ix,cl=pack.read(f'{fo}/hiker_{w}.json')
        for it in its:
            if it=='plain':continue
            c,_,fr=it.partition(':');q=h['clips'][c];row=[]
            for f in fr.split(','):
                g=cl[q['first']+int(f)%q['n']];a,b=h['lods'][lod];o.append(look([(pack.posed(v,g),ix[a//3:(a+b)//3].astype(int),v['uv']/65535.,turned(v,g),f'{pi}/hiker_{w}_c.png',f'{pi}/hiker_{w}_n.png')],f'{W}/r_{len(o)}_{w}',VIEW[view],sz,(.75,.35,.42) if view not in('back','rear') else (.75,-.5,.42),16));row.append(o[-1])
            rows.append(row)
    shoot(o);I=Image.new('RGB',(max(map(len,rows))*sz[0],len(rows)*sz[1]))
    for j,r in enumerate(rows):
        for i,p in enumerate(r):I.paste(Image.open(p+'.png').convert('RGB'),(i*sz[0],j*sz[1]));os.remove(p+'.png')
    I.save(out,quality=88)
