# What stays from the rider before (rider/dress.mjs): helmet, gloves, socks, pucks, board. Taken out of his files once, for all three builds, into kit.npz beside this script, so that the figure can be made again without MakeHuman's files.
# ../.venv/bin/python kit.py <folder with the rider.bin/.json, slim, heavy that dress.mjs and pack.mjs wrote>
import sys,json,os,numpy as np
d=sys.argv[1]+'/';h=json.load(open(d+'rider.json'));b=open(d+'rider.bin','rb').read();t={'f32':np.float32,'u32':np.uint32,'u8':np.uint8};g=lambda n:np.frombuffer(b[h[n]['off']:h[n]['off']+h[n]['len']],t[h[n]['type']])
P=g('P').reshape(-1,3);T=g('T').reshape(-1,3).astype(np.int32);bi=g('bi').reshape(-1,4);bw=g('bw').reshape(-1,4);Q={'strong':P};o={}
for n in('slim','heavy'):s=json.load(open(d+n+'.json'))['step'];Q[n]=(P+np.fromfile(d+n+'.bin',np.int16).reshape(-1,3)*s).astype(np.float32)
for p in h['meta']['parts']:
    if p['name'] in('shirt','pants','shoes','laces','skin','arms','belt','loops'):continue
    a,e=p['off'],p['off']+p['n'];m=(T[:,0]>=a)&(T[:,0]<e);o[p['name']+'.T']=(T[m]-a).astype(np.uint16);o[p['name']+'.bi']=bi[a:e];o[p['name']+'.bw']=bw[a:e]
    for n in Q:
        if n=='strong' or np.abs(Q[n][a:e]-P[a:e]).max()>2e-5:o[p['name']+'.P_'+n]=Q[n][a:e]
np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit.npz'),**o);print({k:v.shape for k,v in o.items() if '.P_' in k})
