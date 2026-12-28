# Puts pieces of clothing together from their files alone (rider/FORM.md, "Clothes as pieces") into a folder in the form of rider.bin: to look at an outfit in the game as it is, and as a pattern for reading them.
# python -I outfit.py <folder with rider.bin> <folder with tops/, legs/, skin.*> <top or -> <legs or -> <out folder> [high]        -: the T-shirt, the jeans. high: the high-top
# python -I outfit.py light <out folder> <folder with the pieces> [top=<name>] [legs=<name>] [skin]     after folds.mjs has worked out the light on <out folder>: writes it into the files of these pieces
import sys,os,json,shutil,numpy as np
TY=dict(f32=np.float32,u32=np.uint32,u16=np.uint16,u8=np.uint8,i16=np.int16);BU=('strong','slim','heavy');WD=dict(P=3,T=3,bi=4,bw=4,uv=2,way=3)
def lists(h,file):
    b=open(file,'rb').read();o={}
    for k,v in h.items():
        if isinstance(v,dict) and 'off' in v:a=np.frombuffer(b,TY[v['type']],v['len']//np.dtype(TY[v['type']]).itemsize,v['off']);o[k]=a.reshape(-1,WD[k]) if k in WD else a.reshape(-1,5,4) if k=='folds' else a
    return o
class Piece:
    def __init__(s,at):s.at=at;s.h=json.load(open(at+'.json'));s.m=s.h['meta'];s.o=lists(s.h,at+'.bin');s.b={b:lists(s.h['builds'][b],f'{at}_{b}.bin') for b in BU}
    def P(s,b):return s.o['P'].astype(float)+(s.b[b]['way']*s.h['builds'][b]['step'] if 'way' in s.b[b] else 0)
class High:
    def __init__(s,d):s.h=json.load(open(d+'/shoes_high.json'));s.m=s.h['meta'];s.o=dict(lists(s.h,d+'/shoes_high.bin'));s.o['same']=np.arange(len(s.o['pid']));s.b={b:{'open':s.o['open']} for b in BU};s.P=lambda b:s.o['P'].astype(float)
class Standard:
    def __init__(s,d):
        s.d=d;s.h=json.load(open(d+'/rider.json'));s.m=s.h['meta'];s.o=lists(s.h,d+'/rider.bin');s.n=len(s.o['pid']);s.fo={};s.op={};s.J={}
        for b in BU:r=open(f'{d}/{b}_folds.bin','rb').read();c=s.m['ncl']*40;s.fo[b]=np.frombuffer(r,np.int16,c//2).reshape(-1,5,4);s.op[b]=np.frombuffer(r,np.uint8,s.n,c)
        for b in('slim','heavy'):s.J[b]=json.load(open(f'{d}/{b}.json'))
    def P(s,b):return s.o['P'].astype(float)+(np.fromfile(f'{s.d}/{b}.bin',np.int16).reshape(-1,3)*s.J[b]['step'] if b!='strong' else 0)
if sys.argv[1]=='light':
    d,pd=sys.argv[2:4];S=Standard(d);src={p['name']:p for p in S.m['parts']}
    for a in sys.argv[4:]:
        k,_,x=a.partition('=');at=f'{pd}/skin' if k=='skin' else f'{pd}/{"tops" if k=="top" else "legs"}/{x}';pc=Piece(at)
        for b in BU:
            B=bytearray(open(f'{at}_{b}.bin','rb').read());h=pc.h['builds'][b];op=pc.b[b]['open'].copy()
            if k=='skin':w=np.load(d+'/skin_at.npy');op[w[:,0]]=S.op[b][w[:,1]]
            else:
                f=pc.b[b]['folds'].copy();n=pc.m['ncl'];o0=src['shirt' if k=='top' else 'pants']['off'];f[:,:,3]=S.fo[b][o0:o0+n,:,3];B[h['folds']['off']:h['folds']['off']+h['folds']['len']]=f.tobytes()
                for p in pc.m['parts']:o1=src[p['name']]['off'];op[p['off']:p['off']+p['n']]=S.op[b][o1:o1+p['n']]
            if 'skin_open' in h:                                    # a top that leaves more bare than the T-shirt brings the light on it along
                w=np.load(d+'/skin_at.npy');q=pc.b[b]['skin_open'].copy();q[w[:,0]]=S.op[b][w[:,1]];B[h['skin_open']['off']:h['skin_open']['off']+h['skin_open']['len']]=q.tobytes()
            B[h['open']['off']:h['open']['off']+h['open']['len']]=op.tobytes();open(f'{at}_{b}.bin','wb').write(B)
        print('light into',at)
    sys.exit()
from PIL import Image
own,pd,top,legs,out=sys.argv[1:6];S=Standard(own);tp=None if top=='-' else Piece(f'{pd}/tops/{top}');lg=None if legs=='-' else Piece(f'{pd}/legs/{legs}');sk=Piece(pd+'/skin') if tp or lg else None;os.makedirs(out,exist_ok=True)
Z=4096;Q=dict(body=(0,0,2048),top=(2048,0,1024),legs=(2048,1024,1024),skin=(3072,0,1024));L=[];n0=0;PB={b:[] for b in BU};OP={b:[] for b in BU};FO={b:[] for b in BU};T=[];parts=[];cat={k:[] for k in('bi','bw','pid','uv','same')};where=[]
def seat(uv,q,pic):x,y,s=Q[q];return np.clip(np.round((uv/65535.*s+[x,y])/Z*65535),0,65535).astype(np.uint16) if pic else uv*0
def add(src,p,q,cov=None):
    global n0
    a,n=p['off'],p['n'];TT=src.o['T'].astype(int);t=TT[(TT[:,0]>=a)&(TT[:,0]<a+n)]-a;use=np.arange(n);PP={b:src.P(b)[a:a+n] for b in BU}
    if cov is not None:                                             # the skin: drawn in along its normal, left out where all three corners are under cloth
        c,N=cov
        for b in BU:PP[b]=PP[b]-N[b][a:a+n]*(np.minimum(c[a:a+n],254)*5e-5)[:,None]
        t=t[~(c[a:a+n][t]==255).all(1)];use=np.unique(t);to=np.zeros(n,int);to[use]=np.arange(len(use));t=to[t];where.append(np.stack([use+a,np.arange(len(use))+n0],1))
        if not len(use):where.pop();return
    m=len(use);parts.append(dict(name=p['name'],pid=p['pid'],off=n0,n=m,**({'pic':True} if p.get('pic') else {})))
    for b in BU:
        PB[b].append(PP[b][use])
        if src is S:OP[b].append(S.op[b][a:a+n]);fo=S.fo[b][a:a+n] if a+n<=S.m['ncl'] else None
        else:OP[b].append(src.b[b]['open'][a:a+n][use]);fo=src.b[b]['folds'][a:a+n] if 'folds' in src.b[b] and a+n<=src.m['ncl'] else None
        if fo is not None:FO[b].append(fo)
    T.append(t+n0)
    for k in('bi','bw','pid'):cat[k].append(src.o[k][a:a+n][use])
    cat['uv'].append(seat(src.o['uv'][a:a+n][use],q,p.get('pic')));s=src.o['same'][a:a+n].astype(int)-a;inv=np.full(n,-1);inv[use]=np.arange(m);s=s[use];s=np.where((s>=0)&(s<n),s,use);s=inv[s];cat['same'].append(np.where(s<0,np.arange(m),s)+n0);n0+=m
by={p['name']:p for p in S.m['parts']}
if tp:add(tp,tp.m['parts'][0],'top')
else:add(S,by['shirt'],'body')
if lg:add(lg,lg.m['parts'][0],'legs')
else:add(S,by['pants'],'body')
NCL=n0;done=False
for p in S.m['parts'][2:]:
    if p['pid']==5 and sk:
        if done:continue
        done=True
        if tp and 'skin_open' in tp.b['strong']:                    # arms, neck and shoulders lit as this top leaves them; the legs stay
            lp=next(p for p in sk.m['parts'] if p['name']=='legs')['off']
            for b in BU:sk.b[b]={**sk.b[b],'open':np.r_[tp.b[b]['skin_open'][:lp],sk.b[b]['open'][lp:]]}
        c=np.maximum(tp.o['cover'] if tp else sk.o['cover_shirt'],lg.o['cover'] if lg else sk.o['cover_pants']).astype(int);N={}
        for b in BU:
            P=sk.P(b);t=sk.o['T'].astype(int);cr=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);v=np.zeros_like(P);sm=sk.o['same'].astype(int)
            for k in range(3):np.add.at(v,sm[t[:,k]],cr)
            N[b]=(v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-12))[sm]
        k0=len(cat['same']);s0=n0
        for q in sk.m['parts']:add(sk,q,q['picture'],(c,N))
        # arms, neck, shoulders and legs are one skin: points in one place belong together over the borders of the parts too, or each side is lit by a direction of its own and the border shows
        w=np.concatenate(where);r=sk.o['same'].astype(int)[w[:,0]];o_=np.argsort(w[:,1]);w,r=w[o_],r[o_];first={};one=np.array([first.setdefault(int(x),int(y)) for x,y in zip(r,w[:,1])]);cat['same'][k0:]=[one]
        assert len(one)==n0-s0
    elif p['pid'] in(2,14) and 'high' in sys.argv[6:]:hi=High(own);add(hi,next(x for x in hi.m['parts'] if x['pid']==p['pid']),'body')
    elif p['pid']==11 and lg and any(x['pid']==11 for x in lg.m['parts']):add(lg,next(x for x in lg.m['parts'] if x['pid']==11),'legs')
    else:add(S,p,'body')
o={k:np.concatenate(v) for k,v in cat.items()};P={b:np.concatenate(v) for b,v in PB.items()};L=dict(P=P['strong'].astype(np.float32),T=np.concatenate(T).astype(np.uint32),bi=o['bi'],bw=o['bw'],pid=o['pid'],uv=o['uv'],same=o['same'].astype(np.uint32))
m={**S.m,'parts':parts,'ncl':NCL,'pictures':dict(colour='body_c.webp',relief='body_n.webp',size=Z),'marks':{**S.m.get('marks',{}),**(tp.m.get('marks',{}) if tp else {})}};H={'meta':m};B=b'';nm={'f4':'f32','u4':'u32','u2':'u16','u1':'u8'}
for k,a in L.items():a=np.ascontiguousarray(a);H[k]=dict(off=len(B),len=a.nbytes,type=nm[a.dtype.str[1:]]);B+=a.tobytes();B+=b'\0'*(-len(B)%4)
open(out+'/rider.bin','wb').write(B);json.dump(H,open(out+'/rider.json','w'))
for b in('slim','heavy'):d=P[b]-P['strong'];st=float(np.abs(d).max())/32000;np.round(d/st).astype(np.int16).tofile(f'{out}/{b}.bin');json.dump({**S.J[b],'points':n0,'step':st},open(f'{out}/{b}.json','w'))
for b in BU:open(f'{out}/{b}_folds.bin','wb').write(np.concatenate(FO[b]).tobytes()+np.concatenate(OP[b]).tobytes())
os.makedirs(out+'/w',exist_ok=True)
for b in BU:
    for k,s in enumerate(('tuck','stand','toe','heel','loose')):(np.concatenate(FO[b])[:,k,:3]*np.float32(5e-5)).astype(np.float32).tofile(f'{out}/w/folds_{b}_{s}.f32')   # for folds.mjs: OUT/w
shutil.copy(own+'/keys.json',out);np.save(out+'/skin_at.npy',np.concatenate(where) if where else np.zeros((0,2),int))
for x in('c','n'):                                                  # one large sheet, only for looking: the game itself would keep a second one of 2048 beside the first
    I=Image.new('RGBA',(Z,Z),(128,128,220,255) if x=='n' else (128,128,128,255))
    for q,f in(('body',f'{own}/body_{x}.webp'),('top',f'{pd}/tops/{top}_{x}.webp' if tp else 0),('legs',f'{pd}/legs/{legs}_{x}.webp' if lg else 0),('skin',f'{pd}/skin_{x}.webp' if sk else 0)):
        if f:I.paste(Image.open(f).convert('RGBA'),Q[q][:2])
    I.save(f'{out}/body_{x}.webp',quality=94,exact=True,method=2)
print(out,n0,'points',len(L['T']),'triangles;',' '.join(f"{p['name']} {p['n']}" for p in parts))
