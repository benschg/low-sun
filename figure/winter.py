# The clothes of the winter: a quilted jacket, snow trousers, and in one piece what goes with them: ski helmet, goggles, a tube of cloth over the face, gloves and boots. All of it is reckoned, numpy and Pillow only: python -I figure/winter.py <own folder> [jacket] [trousers] [gear] [look=<folder for plain pictures>]
# Jacket and trousers begin with the nets of the hoodie and the chino (MIT, LICENSE-rocketbox.txt), with the folds that were worked out for them in every posture: what lies inside is taken out, the folds are smoothed to those of thick cloth, the net is cut along its seams and grown outward by as much as the padding is thick. So they lie right in every posture without a new simulation. Edges, collar, pictures and everything in the gear are our own
import sys,os,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wraps import *
OWN=sys.argv[1].rstrip('/')+'/';A_=dict(a.split('=',1) for a in sys.argv[2:] if '=' in a);DO=[a for a in sys.argv[2:] if '=' not in a] or ['jacket','trousers','gear'];LOOK=A_.get('look');OUT=OWN+'winter/';HERE=os.path.dirname(os.path.abspath(__file__))
# a garment as it is in the game: a net, and where each of its points lies in the cloth it was cut from
def garment(name,n=None):
    h=json.load(open(OWN+name+'.json'));o=lists(h,open(OWN+name+'.bin','rb').read());n=n or len(o['P']);S=np.zeros((n,3,6,3));O=np.zeros((n,3,NS))
    for i,b in enumerate(BUILDS):
        q=lists(h['builds'][b],open(OWN+f'{name}_{b}.bin','rb').read());P=o['P'].astype(float)+(q['way']*h['builds'][b]['step'] if 'way' in q else 0);F=q['folds'].reshape(-1,NS,4)[:n];S[:,i,0]=P[:n];S[:,i,1:]=P[:n,None]+F[...,:3]/2e4;O[:,i]=F[...,3]/32767
    return welded(o,S,O,n)+(o,)
def woven(name):                                                     # across, up and whether it is a sleeve, as the game works it out (cloth in site/pictures.js)
    js="import fs from 'fs';import {cloth} from '%s';const D='%s',h=JSON.parse(fs.readFileSync(D+'.json')),b=fs.readFileSync(D+'.bin'),B=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),T={f32:Float32Array,u16:Uint16Array,u8:Uint8Array},o=k=>new T[h[k].type](B,h[k].off,h[k].len/T[h[k].type].BYTES_PER_ELEMENT);process.stdout.write(Buffer.from(cloth(o('P'),o('T'),o('uv'),o('same'),h.meta.parts[0]).buffer))"%('file://'+os.path.abspath(HERE+'/../site/pictures.js'),OWN+name);return np.frombuffer(subprocess.run(['node','--input-type=module','-e',js],capture_output=True,check=True).stdout,np.float32).reshape(-1,3)
# what is folded in has the picture the other way round, or none. of: which piece of it each triangle belongs to
def outer(m,of):
    d=m.C[:,1]-m.C[:,0];e=m.C[:,2]-m.C[:,0];a=d[:,0]*e[:,1]-d[:,1]*e[:,0];k=np.zeros(len(a),bool)
    for q in np.unique(of):g=of==q;k[g]=a[g]*np.sign(a[g].sum())>2e-7
    return k
BONES=__import__('re').search(r"BONES='([^']+)'",open(HERE+'/../site/skeleton.js').read())[1].split()
ring_len=lambda P:np.linalg.norm(np.roll(P,-1,0)-P,axis=-1).sum()
far=lambda P,Q:np.concatenate([np.sqrt(((P[i:i+2000,None]-Q[None])**2).sum(2).min(1)) for i in range(0,len(P),2000)]) if len(Q) else np.full(len(P),9.)

def bulged(m,h):N=np.stack([np.stack([unit(m.smooth(normals(m.S[:,i,k],m.T),8)) for k in range(6)],1) for i in range(3)],1);return N   # the way out of him in every shape, soft
# ---------- the jacket: down in tubes, 76 mm from seam to seam, one zip in front, a collar up to the chin, soft cuffs over the gloves
TUBE=.076;FIRST=.905;SLEEVE=.066;CUFF=.884;ZIP=.011
puff=lambda t:1-np.abs(2*np.clip(t,0,1)-1)**3.2                 # a tube that is blown up, 0 at its seams
ARM=np.array([.38314,-.01585,1.17461]),np.array([.50356,-.71770,-.48098]),.25677
def along(P):sx=np.where(P[...,:1]<0,-1,1)*[1,0,0]+[0,1,1];q=P*sx-ARM[0];f=q@ARM[1];return f,(q-f[...,None]*ARM[1])*sx,sx   # how far down the forearm, and the way out from its middle
def opened(S,P,wrist):                                               # a sleeve that runs out evenly to the cuff, in every shape
    f,o,_=along(S);r=np.linalg.norm(o,axis=-1);to=mix(.060,.0455,sst(.10,.225,f));return S+o/np.maximum(r,1e-6)[...,None]*(np.maximum(to-r,0)*wrist[:,None,None])[...,None]
def jacket():
    hood=json.load(open(OWN+'tops/hoodie.json'))['meta']['hood'][0];m,u,i,o=garment('tops/hoodie',hood);w=woven('tops/hoodie')[:hood];T=o['T'].astype(int);T=T[(T<hood).all(1)];m.C=np.concatenate([m.C,w[T][:,:,:2]],2);c=m.P[m.T].mean(1);side=np.where(m.C[:,:,0].mean(1)<.396,0,np.sign(c[:,0]));k=outer(m,side);m.keep(k);side=side[k];P=m.P
    hem,neck,cu=None,None,[]
    for l in m.loops():
        z=m.P[l].mean(0)
        if z[2]<.95:hem=l
        elif abs(z[0])>.3:cu.append(l)
        else:neck=l
    # the folds of a sweatshirt go, those of thick cloth stay. the ribs at hips and wrists are let out
    low=sst(.15,.03,far(P,P[hem]))*(P[:,2]<1.02)*(abs(P[:,0])<.26);wrist=sst(.13,.03,far(P,P[np.concatenate(cu)]));m.S=m.smooth(m.S,14);fix=1-low;fix[hem]=1;m.S=m.smooth(m.S,90,hold=fix);m.S=opened(m.S,P,wrist);N=bulged(m,0);m.X=dict(**{f'n{q}':N.reshape(len(N),-1)[:,q] for q in range(54)},low=low,wrist=wrist)
    nets=[]
    for s in(0,1,-1):
        q=Net(m.S.copy(),m.W.copy(),m.O.copy(),m.T[side==s],m.C[side==s],{k:v.copy() for k,v in m.X.items()});up=np.zeros(q.n);up[q.T.ravel()]=q.C[:,:,3].ravel();q.X['up']=up;q.keep(np.ones(len(q.T),bool));P=q.P
        if s==0:q.X['zip']=np.where((P[:,1]<-.02)&(abs(P[:,0])<.1),abs(P[:,0]),.3);lines=[('zip',.0075),('zip',ZIP),('zip',.020),('zip',.034)]
        else:lines=[]
        base,step,top=(FIRST,TUBE,q.X['up'].max()) if s==0 else(CUFF,SLEEVE,q.X['up'].max());lines+=[('up',base+step*(r+f)) for r in range(-1,12) for f in(0,.08,.25,.75,.92) if q.X['up'].min()+.004<base+step*(r+f)<top-.006]
        line=np.full(q.n,-1)
        for k,(f,l) in enumerate(lines):q.cut(f,l);line=np.r_[line,np.full(q.n-len(line),-1)];line[(abs(q.X[f]-l)<1e-5)&(line<0)]=k
        q.tidy(line,.0068)
        nets.append(q)
    # grown outward
    done=[]
    for s,q in zip((0,1,-1),nets):
        up=q.X['up'];N=np.stack([q.X[f'n{k}'] for k in range(54)],1).reshape(-1,3,6,3);P0=q.P.copy();base,step,amp,seam=(FIRST,TUBE,.0135,.0065) if s==0 else(CUFF,SLEEVE,.0110,.0055);t=(up-base)/step;r=np.floor(t+1e-6);h=puff(t-r)*amp;loops=q.loops()
        # down does not lie evenly in them
        h*=.80+.40*noise(np.arctan2(P0[:,1]+.03,P0[:,0])*4.5+r*7.3+s*31,r*3.1)
        if s==0:
            z=q.X['zip'];h*=sst(ZIP,.040,z);h*=1-.45*sst(1.50,1.56,up);h=h*(t>0)+np.where(t<0,.004*puff(np.clip((up-.872)/(FIRST-.872),0,1)),0);arms=[l for l in loops if abs(P0[l,0].mean())>.1 and P0[l,2].mean()>1.2];h*=sst(0,.030,far(P0,np.concatenate([P0[l] for l in arms])));h+=seam+.0055*q.X['low']
        else:
            hole=next(l for l in loops if P0[l,2].mean()>1.2);h*=sst(0,.028,far(P0,P0[hole]));h=np.where(t<0,.002+.0015*np.sin(np.arctan2(P0[:,1]+.17,P0[:,2]-1.06)*13),h);h+=mix(seam,.004,sst(0,-.6,t))
        q.S=q.S+N*h[:,None,None,None];q.X['h']=h;done.append(q)
    t,l,r=done;flat=lambda R,O0:np.concatenate([np.clip(O0*k,0,1)[None] for k in R])
    # the edges: hem and cuffs are turned in and have a lining, the sleeves go on a little under the seam at the shoulder
    def edge(q,ring,out,down,way,box,lin,k):q.X.setdefault('lin',np.zeros(q.n));q.X.setdefault('col',np.full(q.n,-1.));S=np.stack([q.S[ring]+out*a+down*b for a,b in way]);return q.rows(ring,S,box,O=flat(k,q.O[ring]),X=dict(lin=np.array(lin,float)[:,None],col=-1,h=0),more=lambda L,j:np.stack([L,np.full(len(L),.02*j)],1))
    turn=[(-.003,.0035),(-.008,.0035),(-.011,0),(-.012,-.015),(-.012,-.045)];n_=lambda q,ring:unit(np.stack([q.X[f'n{k}'][ring] for k in range(54)],1).reshape(-1,3,6,3))
    hem=next(x for x in t.loops() if t.P[x,2].mean()<.95);edge(t,hem,n_(t,hem),np.array([0,0,-1.]),turn,(.41,.76,.99,.80),[0,0,1,1,1],[.8,.4,.1,0,0])
    for q,x in((l,1),(r,-1)):
        for g in q.loops():
            if q.P[g,2].mean()<1.2:edge(q,g,n_(q,g),ARM[1]*[x,1,1],[(-.002,.003),(-.006,.003),(-.0075,0),(-.0085,-.02),(-.0085,-.05)],(.41,.82,.69,.86),[0,0,1,1,1],[.8,.4,.1,0,0])
            else:edge(q,g,n_(q,g),np.array([-.80*x,0,.35]),[(-.006,.008),(-.018,.016)],(.41,.88,.69,.90),[0,0],[.7,.4])
    # the collar stands on the seam at the neck, two tubes high, padded inside as well
    g=next(x for x in t.loops() if t.P[x,2].mean()>1.4);P=t.P[g];f=sst(.04,-.10,P[:,1]);high=mix(.050,.068,f);c=np.array([0,-.030]);o=unit(np.c_[P[:,:2]-c,np.zeros(len(P))]);tall=unit(np.stack([0*f,mix(-.22,-.30,f),np.ones_like(f)],1));L=ring_len(P)
    way=[(0,.00),(.05,.25),(.14,.55),(.25,.75),(.36,.55),(.45,.2),(.49,0),(.53,.2),(.62,.6),(.74,.8),(.86,.65),(.95,.3),(1.0,-.35),(1.01,-.85),(.97,-1.35),(.88,-1.6),(.70,-1.7),(.5,-1.6),(.2,-1.5)][1:];R=np.linalg.norm(P[:,:2]-c,axis=1)
    ta=np.arctan2(P[:,0],-(P[:,1]-c[1]));ring=np.stack([.085*np.sin(ta),c[1]-.010-.080*np.cos(ta),mix(1.588,1.540,.5+.5*np.cos(ta))],1)-P;rows=np.stack([mix(tall*(high*a)[:,None],ring*min(a,1.)+tall*(high*max(a-1,0))[:,None],float(sst(0,.5,a)))+o*(.0115*b-.002*a) for a,b in way]);S=t.S[g][None]+rows[:,:,None,None];a=np.array([w[0] for w in way])[:,None,None];to=np.zeros(NB);to[BONES.index('spine_03')]=.5;to[BONES.index('neck_01')]=.5;W=mix(t.W[g][None],to,np.clip(a,0,1)*.75)
    inner=np.array([b<-.9 for _,b in way],float);far_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[np.zeros((1,len(P),3)),rows],axis=0),axis=2).mean(1))];t.rows(g,S,(.41,.52,.99,.74),O=np.stack([np.full((len(g),3,NS),mix(.85,.10,sst(-.2,-1.7,b))*(1 if b>-1.55 else .5)) for _,b in way]),W=W,X=dict(lin=inner[:,None],col=far_[1:,None],h=0),v=far_/far_[-1],more=lambda L,j:np.stack([L,np.full(len(L),far_[j])],1))
    for q in(l,r):q.X['arm']=np.ones(q.n)
    j=joined(done);print('jacket',j.n,len(j.T));coat(Sheet(j,1024),[0,far_[7],far_[16]]);piece(OUT+'coat',[('shirt',0,j)],dict(name='coat',kind='top',pictures=dict(colour='coat_c.webp',relief='coat_n.webp'),size=1024,cold=1,give=.22));return j
# its pictures. red: how light the cloth is, 128 plain. green: how much of it has the second colour, blue: the third. alpha: 0 what stays black, whatever the colours are
pucker=lambda u,d,k:(noise(u*78+k*31.7,d*30)-.5)*.0030*np.exp(-d/.0125)+(noise(u*175+k*17.3,d*55)-.5)*.0013*np.exp(-d/.0065)
def coat(q,collar):
    L,up=q.corner(2),q.corner(3);X={k:q.of(v) for k,v in q.net.X.items() if k[0]!='n'};arm=X['arm']>.5;lin=X['lin']>.5;col=X['col'];ring=(col>=0)&~lin;main=q.ok&~lin&~ring;P=q.P;x=abs(P[...,0]);z=P[...,2];front=main&~arm&(P[...,1]<-.03)
    t=np.where(arm,(up-CUFF)/SLEEVE,(up-FIRST)/TUBE);st=np.where(arm,SLEEVE,TUBE);k=np.round(t);d=abs(t-k)*st;d=np.where(t<-.5,.03,d);cd=np.stack([abs(col-c) for c in collar],0);d=np.where(ring,cd.min(0),d);k=np.where(ring,40+cd.argmin(0),k+arm*50);band=main&(t<-.02);d=np.where(lin,.05,d)
    H=pucker(L,d,k)+(fb(L*24+k*3,up*42)-.5)*.0030*(main|ring)*sst(.004,.02,d)-.0012*np.exp(-(d/.0013)**2)
    H+=np.where(band&~arm,(noise(L*120,up*9)-.5)*.0016-.0008*np.exp(-((up-.868)/.0012)**2),0)+np.where(band&arm,.0007*np.sin(L*2*np.pi/.0065)*sst(-.02,-.10,t),0)
    shade=(1-.30*np.exp(-d/.0032))*(.97+.06*fb(L*60,up*60));g=np.zeros_like(H);b=g.copy();own=np.ones_like(H);rough=np.full_like(H,.47)+.10*np.exp(-d/.006);occ=1-.55*np.exp(-d/.0060)
    # a yoke, the edges and the lining in the second colour
    g=np.where(main&(t>=(7 if arm.any() and False else 6))&~arm,1.,0.);g=np.where(main&arm&(t>=7),1.,g);g=np.where(ring|lin|band,1.,g)
    # the zip: two rows of teeth on a black tape, and a flap of cloth beside it. it goes on up the collar
    zx=np.where(ring|(lin&(col>0)),np.where(P[...,1]<-.05,x,9),np.where(front,x,9));tp=zx<.0068;teeth=zx<.0030;side=P[...,0]>0;w=(z/.0036+.5*side)%1;tooth=teeth&(w<.62)
    H=np.where(tp,-.0012+np.where(tooth,.0016,0),H-.0010*np.exp(-((zx-.0115)/.0011)**2));b=np.where(tooth,1.,b);g=np.where(tp,0,g);own=np.where(tp&~tooth,0,own);shade=np.where(tp,np.where(tooth,1.0,.30),shade*(1-.35*np.exp(-((zx-.0115)/.0012)**2)));rough=np.where(tooth,.35,np.where(tp,.8,rough));occ=np.where(tp,np.where(tooth,.85,.5),occ)
    # two pockets with zips, aslant
    a,e=np.array([.118,1.055]),np.array([.160,.925]);v=e-a;y=np.clip(((x-a[0])*v[0]+(z-a[1])*v[1])/(v@v),0,1);pd=np.where(front,np.hypot(x-a[0]-y*v[0],z-a[1]-y*v[1]),9);H=np.where(pd<.0085,H*.3+.0011*sst(.0085,.0070,pd)-.0024*sst(.0034,.0022,pd)+np.where(pd<.0016,.0008*((z/.0036)%1<.6),0),H);own=np.where(pd<.0028,0,own);shade=np.where(pd<.0028,.32,shade*(1-.4*np.exp(-((pd-.0088)/.0012)**2)));b=np.where((pd>=.0028)&(pd<.0080),1.,b);g=np.where(pd<.0080,0,g);occ=np.where(pd<.0028,.45,occ)
    # lining: smooth, a little lighter where the padding presses through
    rough=np.where(lin,.62,rough);occ=np.where(lin,.9,occ);H=np.where(lin,(fb(L*30,up*30)-.5)*.0016,H)
    q.save(OUT+'coat',np.stack([shade*128/255,g,b,own],2),q.relief(H),rough,occ)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    if 'jacket' in DO:
        j=jacket()
        if LOOK:look(LOOK+'/a.jpg',[j],view=((20,10),(160,10),(75,0)),box=(-.6,.8,.6,1.66),cell=(700,520));look(LOOK+'/b.jpg',[j],view=((0,-20),(40,35),(180,20)),box=(-.25,1.3,.25,1.66),cell=(700,520))
