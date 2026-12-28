# reads the found cow (glb): mesh, weights, skeleton and its action, as plain arrays. python -I found.py in.glb out.npz picture.png
import json,struct,sys,numpy as np
def glb(path):
    b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);z=np.dtype(t).itemsize*c;s=v.get('byteStride') or z
        x=np.lib.stride_tricks.as_strided(np.frombuffer(B,'u1',offset=o,count=s*(a['count']-1)+z),(a['count'],z),(s,1)).copy();return x.view(t).reshape(a['count'],c)
    return j,B,acc
def mat(t,q,s):
    x,y,z,w=np.moveaxis(q,-1,0);R=np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(q.shape[:-1]+(3,3));M=np.zeros(q.shape[:-1]+(4,4));M[...,:3,:3]=R*s[...,None,:];M[...,:3,3]=t;M[...,3,3]=1;return M
if __name__=='__main__':
    j,B,acc=glb(sys.argv[1]);p=j['meshes'][0]['primitives'][0];A=p['attributes'];sk=j['skins'][0];N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};an=j['animations'][0]
    times=np.unique(np.concatenate([acc(s['input']).ravel() for s in an['samplers']]).round(4));T=np.arange(times[0],times[-1]+1e-3,1/30);print('action %.2f to %.2f s, %d keys, %d frames of 1/30'%(times[0],times[-1],len(times),len(T)))
    loc={}
    for i,n in enumerate(N):loc[i]=dict(translation=np.tile(n.get('translation',[0,0,0]),(len(T),1)).astype(float),rotation=np.tile(n.get('rotation',[0,0,0,1]),(len(T),1)).astype(float),scale=np.tile(n.get('scale',[1,1,1]),(len(T),1)).astype(float))
    for c in an['channels']:
        s=an['samplers'][c['sampler']];x,y=acc(s['input']).ravel(),acc(s['output']).astype(float);assert s.get('interpolation','LINEAR') in('LINEAR','STEP')
        if c['target']['path']=='rotation':
            for i in range(1,len(y)):y[i]*=1 if y[i]@y[i-1]>=0 else -1
        v=np.stack([np.interp(T,x,y[:,k]) for k in range(y.shape[1])],1);loc[c['target']['node']][c['target']['path']]=v/np.linalg.norm(v,axis=1)[:,None] if c['target']['path']=='rotation' else v
    G={}
    def world(i):
        if i not in G:
            n=N[i];m=np.tile(np.array(n['matrix'],float).reshape(4,4).T,(len(T),1,1)) if 'matrix' in n else mat(**{k[0].replace('r','q'):v for k,v in loc[i].items()});G[i]=world(par[i])@m if i in par else m
        return G[i]
    J=sk['joints'];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);W=np.stack([world(i) for i in J],1);M=W@IB
    im=j['images'][0];v=j['bufferViews'][im['bufferView']];open(sys.argv[3],'wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
    w=acc(A['WEIGHTS_0']).astype(float);w/=w.sum(1)[:,None];C=np.array([[1,0,0],[0,0,-1],[0,1,0.]]) # gltf has y up
    np.savez(sys.argv[2],P=acc(A['POSITION']).astype(float),N=acc(A['NORMAL']).astype(float),uv=acc(A['TEXCOORD_0']).astype(float),B=acc(A['JOINTS_0']).astype(int),W=w,F=acc(p['indices']).reshape(-1,3).astype(int),M=M.astype(np.float32),J=W.astype(np.float32),IB=IB,names=np.array([N[i]['name'] for i in J]),parent=np.array([J.index(par[i]) if par.get(i) in J else -1 for i in J]),up=C)
    P=acc(A['POSITION']);print('points',len(P),P.min(0),P.max(0))
