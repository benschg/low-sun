# The file of one creature beside the road (hiker, cow, sheep), as site/beasts.js reads it. Used by the builders: write() puts it down, read() gets it back; on its own it checks files: python life/pack.py site/assets/life/cow.json ...
# Space: metres, x to its right, y the way it looks and walks, z up. The origin lies on the ground under its middle. It stands on z = 0.
# <name>.bin, little endian, one after the other, where: see "at" in <name>.json
#   verts  n x 28 bytes: place 3 float32, normal 4 snorm8 (w: 0), uv 2 unorm16 (v = 0 at the top of the picture), bones 4 uint8, weights 4 unorm8 (sum 255)
#   index  uint32, triangles counter-clockwise from outside, first those of the full mesh (lods[0]), then those of the plain one (lods[1], for more than 25 m off)
#   clips  float32, frames x bones x 8: q w x y z, t x y z, 0. a point of the resting mesh goes to rotate(q, v) + t: the whole way from the resting mesh, not from the parent bone. neighbouring frames keep q on the same side (dot >= 0)
# <name>.json: name, size [half width, half length, height], bones: names, lods: [[first index, how many], ...], clips: {name: {first: frame, n: frames, fps, loop: true or false, stride: metres it gets ahead in one loop, 0 on the spot}}, at: {verts, index, clips}: [offset in bytes, count], n
#   a loop does not repeat its first frame at the end. clips move on the spot: the game moves the creature
# pictures: <name>_c.webp colour as seen in neutral light, no light or shade painted in except the darkness deep in folds; <name>_n.webp relief of the surface (tangent space, green up, as OpenGL)
import json,sys,os,numpy as np
V=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('b','u1',4),('w','u1',4)])
def write(folder,name,P,N,UV,B,W,lods,clips,bones,size):
    """P,N: n x 3. UV: n x 2 in 0..1. B: n x 4 bone numbers, W: n x 4 weights. lods: [full, plain], each m x 3 vertex numbers. clips: {name: (frames x bones x 8, dict(fps=,loop=,stride=))}"""
    n=len(P);v=np.zeros(n,V);v['p']=P;N=np.asarray(N,float);v['n'][:,:3]=np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)*127);v['uv']=np.round(np.clip(UV,0,1)*65535)
    W=np.asarray(W,float);W=W/W.sum(1,keepdims=True);w=np.floor(W*255).astype(int);w[np.arange(n),W.argmax(1)]+=255-w.sum(1);v['w']=w;v['b']=B
    out=b'';at={};ix=np.concatenate([np.asarray(l,'<u4').ravel() for l in lods]);fr=[];h={};k=0
    for c,(a,o) in clips.items():a=np.array(a,'<f4');assert a.shape[1:]==(len(bones),8),(c,a.shape);[a.__setitem__((i,(a[i,:,:4]*a[i-1,:,:4]).sum(1)<0,slice(0,4)),-a[i,(a[i,:,:4]*a[i-1,:,:4]).sum(1)<0,:4]) for i in range(1,len(a))];fr.append(a);h[c]=dict(first=k,n=len(a),fps=o['fps'],loop=bool(o['loop']),stride=float(o.get('stride',0)));k+=len(a)
    cl=np.concatenate(fr)
    for key,d,c in(('verts',v,n),('index',ix,len(ix)),('clips',cl,len(cl))):at[key]=[len(out),c];out+=d.tobytes()
    ls=[];k=0
    for l in lods:c=int(np.asarray(l).size);ls.append([k,c]);k+=c
    os.makedirs(folder,exist_ok=True);open(f'{folder}/{name}.bin','wb').write(out);json.dump(dict(name=name,size=[round(float(x),3) for x in size],bones=list(bones),lods=ls,clips=h,at=at,n=n),open(f'{folder}/{name}.json','w'),separators=(',',':'));return check(f'{folder}/{name}.json')
def read(path):
    h=json.load(open(path));b=open(path[:-4]+'bin','rb').read();a=h['at'];nb=len(h['bones'])
    return h,np.frombuffer(b,V,a['verts'][1],a['verts'][0]),np.frombuffer(b,'<u4',a['index'][1],a['index'][0]).reshape(-1,3),np.frombuffer(b,'<f4',a['clips'][1]*nb*8,a['clips'][0]).reshape(-1,nb,8)
def posed(v,f):
    """the points of the mesh in frame f (bones x 8)"""
    p=np.zeros((len(v),3));P=v['p'].astype(float)
    for k in range(4):
        q=f[v['b'][:,k]];u=q[:,1:4];t=2*np.cross(u,P);p+=(P+q[:,:1]*t+np.cross(u,t)+q[:,4:7])*(v['w'][:,k:k+1]/255.)
    return p
def check(path):
    h,v,ix,cl=read(path);bad=[]
    if ix.max()>=h['n']:bad.append('index beyond the points')
    if v['b'].max()>=len(h['bones']):bad.append('bone beyond the list')
    if len(h['bones'])>40:bad.append('more than 40 bones')
    if not np.isfinite(cl).all():bad.append('clip: not a number')
    if abs(np.linalg.norm(cl[:,:,:4],axis=2)-1).max()>.01:bad.append('clip: turns that are not of length 1')
    print(h['name'],'points',h['n'],'triangles',[c//3 for _,c in h['lods']],'bones',len(h['bones']),'size',h['size'],'MB %.2f'%(os.path.getsize(path[:-4]+'bin')/1e6))
    for c,o in h['clips'].items():
        z=[posed(v,cl[o['first']+i]) for i in range(o['n'])];lo=min(p[:,2].min() for p in z);hi=max(p[:,2].min() for p in z);j=max(np.abs(z[i]-z[i-1]).max() for i in range(0 if o['loop'] else 1,o['n']))*o['fps']
        print('  %-8s %3d frames %2d a second%s, stride %.2f m, lowest point %.3f to %.3f m, fastest point %.1f m/s, height %.2f'%(c,o['n'],o['fps'],' loop' if o['loop'] else '',o['stride'],lo,hi,j,max(p[:,2].max() for p in z)))
        if lo<-.04 and c not in('jump',):bad.append(c+': %.0f cm in the ground'%(-lo*100))
    for b in bad:print('  WRONG',b)
    return not bad
if __name__=='__main__':sys.exit(not all([check(p) for p in sys.argv[1:]]))
