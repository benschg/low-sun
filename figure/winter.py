# The clothes of the winter: a quilted jacket, snow trousers, and in one piece what goes with them: ski helmet, goggles, a tube of cloth over the face, gloves and boots. All of it is reckoned, numpy and Pillow only: python -I figure/winter.py <own folder> [jacket] [trousers] [gear] [look=<folder for plain pictures>]
# Jacket and trousers begin with the nets of the hoodie and the chino (MIT, LICENSE-rocketbox.txt), with the folds that were worked out for them in every posture: what lies inside is taken out, the folds are smoothed to those of thick cloth, the net is cut along its seams and grown outward by as much as the padding is thick. So they lie right in every posture without a new simulation. Edges, collar, pictures and everything in the gear are our own
import sys,os,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wraps import *
OWN=sys.argv[1].rstrip('/')+'/';A_=dict(a.split('=',1) for a in sys.argv[2:] if '=' in a);DO=[a for a in sys.argv[2:] if '=' not in a] or ['jacket','shell','trousers','gear'];LOOK=A_.get('look');OUT=OWN+'winter/';HERE=os.path.dirname(os.path.abspath(__file__))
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
# folds as light stiff cloth throws them: long ones with a sharp back and a wide hollow between them, each begins and ends somewhere. c: how many of them have gone by here, e: how far along them, s: a chance of its own. 0 in the hollow, 1 on the back
def fold(c,e,s=0.,p=1.5):k=np.floor(c);t=1-np.abs(2*(c-k)-1);return t**p*(.12+.88*sst(.30,.74,noise(k*5.73+s,e*2.7+k*1.9)))
# where they lie in the ski jacket. x, y, up: a place on him at rest. between the shoulder blades and the small of the back they hang from arm to arm like a cloth over a line, above the hem they lie on top of each other, for he sits, on the yoke they run from the neck to the shoulders. down the sleeve they go round it aslant, closest at the elbow. metres
def hangs(x,y,up,arm,s=0.,out=0.):
    ax=np.abs(x);w=(fb(x*5.3+s,up*5.1+y*3,2)-.5)*2.3;back=sst(-.03,.03,y);side=np.sign(x)*.7
    swag=fold((up+.085*np.cos(np.clip(np.abs(x+.07*np.sin(up*21+1))/.22,0,1)*np.pi/2)+.16*x*np.sin(up*17+3))/.082+w,x*6.3+.4,s+3)*sst(.985,1.05,up)*(1-sst(1.26,1.335,up));stack=fold((up+.018*np.sin(x*13+y*9+1))/.056+w*.8,x*4.2+y*3,s+41)*sst(.895,.915,up)*(1-sst(1.0,1.06,up));pull=fold((ax*.9+(up-1.30)*1.9)/.090+w*.7+side,up*4,s+77+side*9)*sst(1.315,1.35,up)*(1-sst(1.44,1.50,up))*sst(.012,.085,ax)
    body=(.0112*swag+.0066*stack)*mix(.62,1.,back)+.0046*pull
    a=np.arctan2(y+.17,ax-.38);at=np.exp(-((up-1.16)/.085)**2);ring=fold((up+.020*np.sin(a+s*2)+.010*np.sin(a*2+1))/mix(.072,.050,at)+(w*.5),a*1.3,s+19);return np.where(arm,ring*mix(.0042,.0074,at),body)
def jacket(thin=False):                                              # thin: the other one, smooth and without down, with the folds that stiff cloth throws
    hood=json.load(open(OWN+'tops/hoodie.json'))['meta']['hood'][0];m,u,i,o=garment('tops/hoodie',hood);w=woven('tops/hoodie')[:hood];T=o['T'].astype(int);T=T[(T<hood).all(1)];m.C=np.concatenate([m.C,w[T][:,:,:2]],2);c=m.P[m.T].mean(1);side=np.where(m.C[:,:,0].mean(1)<.396,0,np.sign(c[:,0]));k=outer(m,side);m.keep(k);side=side[k];P=m.P
    # a few triangles folded in at the hem hang between the front and the back of the picture and would paint a stripe down all of it: each takes the place of one of its corners
    wide=np.ptp(m.C[:,:,:2],axis=1).max(1)>.2;m.C[wide]=m.C[wide][:,:1];off=(side==0)&(abs(m.C[:,:,3]-P[m.T][:,:,2]).max(1)>.2);m.C[off,:,3]=P[m.T[off]][:,:,2]
    hem,neck,cu=None,None,[]
    for l in m.loops():
        z=m.P[l].mean(0)
        if z[2]<.95:hem=l
        elif abs(z[0])>.3:cu.append(l)
        else:neck=l
    # the folds of a sweatshirt go, those of thick cloth stay. the ribs at hips and wrists are let out
    # where the hood lay on it, or stood against it, no light came: what is stored there is filled in from round about
    dark=(P[:,2]>1.20)&(abs(P[:,0])<.26)&((P[:,1]>-.02)|(P[:,2]>1.40))&(m.O.min((1,2))<.93);m.O[neck]=.9;dark[neck]=False;m.O=m.smooth(m.O,400,hold=1.-dark)
    low=sst(.15,.03,far(P,P[hem]))*(P[:,2]<1.02)*(abs(P[:,0])<.26);wrist=sst(.13,.03,far(P,P[np.concatenate(cu)]));m.S=m.smooth(m.S,2 if thin else 14);fix=1-low;fix[hem]=1;m.S=m.smooth(m.S,90,hold=fix);m.S=opened(m.S,P,wrist);N=bulged(m,0);m.X=dict(**{f'n{q}':N.reshape(len(N),-1)[:,q] for q in range(54)},low=low,wrist=wrist)
    nets=[]
    for s in(0,1,-1):
        q=Net(m.S.copy(),m.W.copy(),m.O.copy(),m.T[side==s],m.C[side==s],{k:v.copy() for k,v in m.X.items()});up=np.zeros(q.n);up[q.T.ravel()]=q.C[:,:,3].ravel();q.X['up']=up;q.keep(np.ones(len(q.T),bool))
        # the seam at the shoulder runs evenly, whatever way the triangles lie, and what is beside it follows
        for l in q.loops():
            if q.P[l,2].mean()>1.2 and abs(q.P[l,0].mean())>.1:
                near=sst(.035,.010,far(q.P,q.P[l]))
                for _ in range(14):q.S[l]=(np.roll(q.S[l],1,0)+np.roll(q.S[l],-1,0)+2*q.S[l])/4
                near[l]=0;q.S=q.smooth(q.S,8,hold=1-near)
        P=q.P
        if s==0:q.X['zip']=np.where((P[:,1]<-.02)&(abs(P[:,0])<.1),abs(P[:,0]),.3);lines=[('zip',.0075),('zip',ZIP),('zip',.020),('zip',.034)]
        else:lines=[]
        base,step,top=(FIRST,TUBE,q.X['up'].max()) if s==0 else(CUFF,SLEEVE,q.X['up'].max());lines+=[('up',base+step*(r+f)) for r in range(-1,12) for f in(() if thin else(0,.08,.25,.75,.92)) if q.X['up'].min()+.004<base+step*(r+f)<top-.006]
        line=np.full(q.n,-1)
        for k,(f,l) in enumerate(lines):q.cut(f,l);line=np.r_[line,np.full(q.n-len(line),-1)];line[(abs(q.X[f]-l)<1e-5)&(line<0)]=k
        q.tidy(line,.0068)
        nets.append(q)
    # grown outward
    done=[]
    for s,q in zip((0,1,-1),nets):
        up=q.X['up'];N=np.stack([q.X[f'n{k}'] for k in range(54)],1).reshape(-1,3,6,3);P0=q.P.copy();base,step,amp,seam=(FIRST,TUBE,.0135,.0065) if s==0 else(CUFF,SLEEVE,.0110,.0055);t=(up-base)/step;r=np.floor(t+1e-6);h=puff(t-r)*amp*(not thin);loops=q.loops()
        # down does not lie evenly in them
        h*=.80+.40*noise(np.arctan2(P0[:,1]+.03,P0[:,0])*4.5+r*7.3+s*31,r*3.1)
        if thin:h=hangs(P0[:,0],P0[:,1],up,np.full(len(up),s!=0),s*7.)+.001
        if s==0:
            z=q.X['zip'];h*=sst(ZIP,.040,z);h*=1-.45*sst(1.50,1.56,up);h=h*(t>0)+np.where(t<0,.004*puff(np.clip((up-.872)/(FIRST-.872),0,1)),0);arms=[l for l in loops if abs(P0[l,0].mean())>.1 and P0[l,2].mean()>1.2];h*=sst(0,.030,far(P0,np.concatenate([P0[l] for l in arms])));h+=seam+.0055*q.X['low']
        else:
            hole=next(l for l in loops if P0[l,2].mean()>1.2);h*=sst(0,.028,far(P0,P0[hole]));h=np.where(t<0,.002+.0015*np.sin(np.arctan2(P0[:,1]+.17,P0[:,2]-1.06)*13),h);h+=mix(seam,.004,sst(0,-.6,t))
        q.S=q.S+N*h[:,None,None,None];q.X['h']=h;done.append(q)
    t,l,r=done;flat=lambda R,O0:np.concatenate([np.clip(O0*k,0,1)[None] for k in R])
    # the edges: hem and cuffs are turned in and have a lining, the sleeves go on a little under the seam at the shoulder. in the picture they lie well away from the front (it ends at .396) and from the right edge, which goes on at the left: seen from afar the dots of neighbours run together, and a dashed line of the second colour stood down his sides
    def edge(q,ring,out,down,way,box,lin,k):q.X.setdefault('lin',np.zeros(q.n));q.X.setdefault('col',np.full(q.n,-1.));S=np.stack([q.S[ring]+out*a+down*b for a,b in way]);return q.rows(ring,S,box,O=flat(k,q.O[ring]),X=dict(lin=np.array(lin,float)[:,None],col=-1,h=0),more=lambda L,j:np.stack([L,np.full(len(L),.02*j)],1))
    turn=[(-.003,.0035),(-.008,.0035),(-.011,0),(-.012,-.015),(-.012,-.045)];n_=lambda q,ring:unit(np.stack([q.X[f'n{k}'][ring] for k in range(54)],1).reshape(-1,3,6,3))
    hem=next(x for x in t.loops() if t.P[x,2].mean()<.95);edge(t,hem,n_(t,hem),np.array([0,0,-1.]),turn,(.47,.76,.94,.80),[0,0,1,1,1],[.8,.4,.1,0,0])
    for q,x in((l,1),(r,-1)):
        for g in q.loops():
            if q.P[g,2].mean()<1.2:edge(q,g,n_(q,g),ARM[1]*[x,1,1],[(-.002,.003),(-.006,.003),(-.0075,0),(-.0085,-.02),(-.0085,-.05)],(.47,.82,.70,.86),[0,0,1,1,1],[.8,.4,.1,0,0])
            else:edge(q,g,n_(q,g),np.array([-.80*x,0,.35]),[(-.006,.008),(-.018,.016)],(.47,.88,.70,.90),[0,0],[.7,.4])
    # the collar stands on the seam at the neck, two tubes high, padded inside as well
    g=next(x for x in t.loops() if t.P[x,2].mean()>1.4);P=t.P[g];f=sst(.04,-.10,P[:,1]);high=mix(.050,.068,f);c=np.array([0,-.030]);o=unit(np.c_[P[:,:2]-c,np.zeros(len(P))]);tall=unit(np.stack([0*f,mix(-.22,-.30,f),np.ones_like(f)],1));L=ring_len(P)
    way=[(0,.00),(.05,.25),(.14,.55),(.25,.75),(.36,.55),(.45,.2),(.49,0),(.53,.2),(.62,.6),(.74,.8),(.86,.65),(.95,.3),(1.0,-.35),(1.01,-.85),(.97,-1.35),(.88,-1.6),(.70,-1.7),(.5,-1.6),(.2,-1.5)][1:];R=np.linalg.norm(P[:,:2]-c,axis=1)
    ta=np.arctan2(P[:,0],-(P[:,1]-c[1]));ring=np.stack([.085*np.sin(ta),c[1]-.010-.080*np.cos(ta),mix(1.588,1.540,.5+.5*np.cos(ta))],1)-P;rows=np.stack([mix(tall*(high*a)[:,None],ring*min(a,1.)+tall*(high*max(a-1,0))[:,None],float(sst(0,.5,a)))+o*(.0115*b*(.42 if thin and b>-.9 else 1)-.002*a) for a,b in way]);S=t.S[g][None]+rows[:,:,None,None];a=np.array([w[0] for w in way])[:,None,None];to=np.zeros(NB);to[BONES.index('spine_03')]=.5;to[BONES.index('neck_01')]=.5;W=mix(t.W[g][None],to,np.clip(a,0,1)*.75)
    inner=np.array([b<-.9 for _,b in way],float);far_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[np.zeros((1,len(P),3)),rows],axis=0),axis=2).mean(1))];t.rows(g,S,(.47,.52,.94,.74),O=np.stack([np.full((len(g),3,NS),mix(.85,.10,sst(-.2,-1.7,b))*(1 if b>-1.55 else .5)) for _,b in way]),W=W,X=dict(lin=inner[:,None],col=far_[1:,None],h=0),v=far_/far_[-1],more=lambda L,j:np.stack([L,np.full(len(L),far_[j])],1))
    for q in(l,r):q.X['arm']=np.ones(q.n)
    j=joined(done);print('jacket',j.n,len(j.T));n='shell' if thin else 'coat';(shelled if thin else coat)(Sheet(j,1024),[0,far_[7],far_[16]]);piece(OUT+n,[('shirt',0,j)],dict(name=n,kind='top',pictures=dict(colour=n+'_c.webp',relief=n+'_n.webp'),size=1024,cold=1,**(dict(give=.9,rattles=1) if thin else dict(give=.22))));return j
# its pictures. red: how light the cloth is, 128 plain. green: how much of it has the second colour, blue: the third. alpha: 0 what stays black, whatever the colours are
pucker=lambda u,d,k:(noise(u*78+k*31.7,d*30)-.5)*.0030*np.exp(-d/.0125)+(noise(u*175+k*17.3,d*55)-.5)*.0013*np.exp(-d/.0065)
def coat(q,collar):
    L,up=q.corner(2),q.corner(3);X={k:q.of(v) for k,v in q.net.X.items() if k[0]!='n'};arm=X['arm']>.5;lin=X['lin']>.5;col=X['col'];ring=(col>=0)&~lin;main=q.ok&~lin&~ring;P=q.P;x=abs(P[...,0]);z=P[...,2];front=main&~arm&(P[...,1]<-.03)
    t=np.where(arm,(up-CUFF)/SLEEVE,(up-FIRST)/TUBE);st=np.where(arm,SLEEVE,TUBE);k=np.round(t);d=abs(t-k)*st;d=np.where(t<-.5,.03,d);cd=np.stack([abs(col-c) for c in collar],0);d=np.where(ring,cd.min(0),d);k=np.where(ring,40+cd.argmin(0),k+arm*50);band=main&(((t<-.02)&(arm|(z<.92)))|(~arm&(z<.896)));d=np.where(lin,.05,d)
    H=pucker(L,d,k)+(fb(L*24+k*3,up*42)-.5)*.0030*(main|ring)*sst(.004,.02,d)-.0012*np.exp(-(d/.0013)**2)
    H+=np.where(band&~arm,(noise(L*120,up*9)-.5)*.0016-.0008*np.exp(-((up-.868)/.0012)**2),0)+np.where(band&arm,.0007*np.sin(L*2*np.pi/.0065)*sst(-.02,-.10,t),0)
    shade=(1-.30*np.exp(-d/.0032))*(.97+.06*fb(L*60,up*60));g=np.zeros_like(H);b=g.copy();own=np.ones_like(H);rough=np.full_like(H,.54)+.10*np.exp(-d/.006);occ=1-.55*np.exp(-d/.0060)
    # a yoke, the edges and the lining in the second colour
    g=np.where(main&(t>=6)&~arm&(z>1.2),1.,0.);g=np.where(main&arm&(t>=7),1.,g);g=np.where(ring|lin|band,1.,g)
    # the zip: two rows of teeth on a black tape, and a flap of cloth beside it. it goes on up the collar
    zx=np.where(ring|(lin&(col>0)),np.where(P[...,1]<-.05,x,9),np.where(front,x,9));tp=zx<.0068;teeth=zx<.0030;side=P[...,0]>0;w=(z/.0036+.5*side)%1;tooth=teeth&(w<.62)
    H=np.where(tp,-.0012+np.where(tooth,.0016,0),H-.0010*np.exp(-((zx-.0115)/.0011)**2));b=np.where(tooth,1.,b);g=np.where(tp,0,g);own=np.where(tp&~tooth,0,own);shade=np.where(tp,np.where(tooth,1.0,.30),shade*(1-.35*np.exp(-((zx-.0115)/.0012)**2)));rough=np.where(tooth,.35,np.where(tp,.8,rough));occ=np.where(tp,np.where(tooth,.85,.5),occ)
    # two pockets with zips, aslant
    a,e=np.array([.118,1.055]),np.array([.160,.925]);v=e-a;y=np.clip(((x-a[0])*v[0]+(z-a[1])*v[1])/(v@v),0,1);pd=np.where(front,np.hypot(x-a[0]-y*v[0],z-a[1]-y*v[1]),9);H=np.where(pd<.0085,H*.3+.0011*sst(.0085,.0070,pd)-.0024*sst(.0034,.0022,pd)+np.where(pd<.0016,.0008*((z/.0036)%1<.6),0),H);own=np.where(pd<.0028,0,own);shade=np.where(pd<.0028,.32,shade*(1-.4*np.exp(-((pd-.0088)/.0012)**2)));b=np.where((pd>=.0028)&(pd<.0080),1.,b);g=np.where(pd<.0080,0,g);occ=np.where(pd<.0028,.45,occ)
    # lining: smooth, a little lighter where the padding presses through
    rough=np.where(lin,.62,rough);occ=np.where(lin,.9,occ);H=np.where(lin,(fb(L*30,up*30)-.5)*.0016,H)
    q.save(OUT+'coat',np.stack([shade*128/255,g,b,own],2),q.relief(H),rough,occ)
# the other jacket: three pieces of stiff cloth with taped seams, a flap over the zip, pockets on chest and sides, straps at the wrists
def shelled(q,collar):
    L,up=q.corner(2),q.corner(3);X={k:q.of(v) for k,v in q.net.X.items() if k[0]!='n'};arm=X['arm']>.5;lin=X['lin']>.5;col=X['col'];ring=(col>=0)&~lin;main=q.ok&~lin&~ring;P=q.P;x=abs(P[...,0]);z=P[...,2];front=main&~arm&(P[...,1]<-.03);f,o,_=along(P)
    # the large folds stand in the net already (hangs). the picture makes their backs sharp, lets less light into the hollows, and lays small ones between them, along them: bumps that lie every way look like clay
    ar=np.where(arm,np.sign(P[...,0]),0.);big=hangs(P[...,0],P[...,1],up,arm,ar*7.)*main;w=(fb(L*9,up*8,3)-.5)*2.2;small=fold((up+.03*np.sin(L*11))/.021+w,L*5,5.)*.0011+fold((up*.8+L*.5)/.030+w,up*6-L*3,9.)*.0010;H=big*.30+small*(.35+.65*noise(L*7+3,up*6))+(fb(L*30+9,up*26,2)-.5)*.0005;deep=sst(.0062,.0,big)*main
    shade=(.97+.06*fb(L*40,up*40))*(1-.07*deep);g=np.zeros_like(H);b=g.copy();own=np.ones_like(H);rough=np.full_like(H,.66)+.06*fb(L*12,up*12);occ=1-.26*deep   # below .6 its broad gloss makes leather of it
    def seam(d,k=1.,stitch=True):
        nonlocal H,shade,occ
        H=H-.0013*k*np.exp(-(d/.0012)**2)+.0006*k*np.exp(-((d-.004)/.002)**2);shade=shade*(1-.32*k*np.exp(-(d/.0013)**2));occ=occ*(1-.35*k*np.exp(-(d/.003)**2))
        if stitch:H=H-.0005*k*(abs(d-.0058)<.0007)*((L/.0042)%1<.7)
    def zip(d,run,on,w=.0070):
        nonlocal H,shade,occ,own,b,g
        d=np.where(on,d,9);H=np.where(d<w,.0011*sst(w,w-.0015,d)-.0022*sst(.0028,.0016,d)+np.where(d<.0022,.0009*((run/.0036)%1<.6),0),H);own=np.where(d<.0025,0,own);shade=np.where(d<.0025,.34,shade*(1-.38*np.exp(-((d-w-.0004)/.0012)**2)));b=np.where((d>=.0025)&(d<w),1.,b);g=np.where(d<w,0,g);occ=np.where(d<.0025,.45,occ)
    # the yoke runs over shoulders and chest and down the outside of the arm
    edge=np.where(P[...,1]<-.03,z-1.300-.42*np.clip(x-.05,0,.2),z-1.335+.10*x);yoke=main&~arm&(edge>0);stripe=main&arm&(z>1.20-.15*0)&(up>1.285);g=np.where(yoke|stripe,1.,g);seam(np.where(main&~arm,abs(edge),9));seam(np.where(main&arm,abs(up-1.285),9));g=np.where(ring|lin,1.,g)
    seam(np.where(ring,np.abs(col-collar[1]),9),.8);seam(np.where(main&~arm&(z<1.25),abs(P[...,1]+.03)+9*(x<.10),9),.7,False);elbow=main&arm&(f>-.055)&(f<.055)&(o[...,1]>-.01);g=np.where(elbow,1.,g);seam(np.where(main&arm&(o[...,1]>-.01),np.abs(np.abs(f)-.055),9),.8)
    # a flap over the zip, closed below it with two press studs; the zip itself shows at the collar
    zx=np.where(ring|(lin&(col>0)),np.where(P[...,1]<-.05,x,9),9);zip(zx,z,ring|(lin&(col>0)),.0066);fl=np.where(front,P[...,0]-.0,9);k=front&(fl>-.021)&(fl<.019);H=H+.0016*np.where(k,sst(-.021,-.0185,fl)*sst(.019,.0165,fl),0);shade=shade*(1-.42*np.where(front,np.exp(-((fl+.0215)/.0013)**2)+.5*np.exp(-((fl-.0195)/.0012)**2),0));seam(np.where(front,abs(fl+.0145),9),.45,False)
    for zz in(.905,1.10,1.34):d=np.hypot(P[...,0]+.001,z-zz);s=front&(d<.0052);own=np.where(s,0,own);shade=np.where(s,5.,shade);rough=np.where(s,.32,rough);H=np.where(s,H+.0012*sst(.0052,.0035,d),H)
    for a,e,s in((np.array([.110,1.060]),np.array([.168,.935]),0),(np.array([.062,1.262]),np.array([.128,1.262]),1)):
        v=e-a;X_=P[...,0] if s else x;y=np.clip(((X_-a[0])*v[0]+(z-a[1])*v[1])/(v@v),0,1);zip(np.hypot(X_-a[0]-y*v[0],z-a[1]-y*v[1]),X_ if s else z,front)
    # the strap at the wrist, and the hem with its cord
    st=main&arm&(f>.168)&(f<.196)&(o[...,2]>-.012);H=np.where(st,H+.0022*sst(.0,.002,np.minimum(f-.168,.196-f)),H);b=np.where(st,1.,b);g=np.where(st,0,g);seam(np.where(main&arm&(o[...,2]>-.014),np.minimum(abs(f-.168),abs(f-.196)),9),.8);seam(np.where(main&~arm,abs(z-.888),9),.9)
    rough=np.where(lin,.64,rough);occ=np.where(lin,.9,occ);H=np.where(lin,(fb(L*30,up*30)-.5)*.0012,H);q.save(OUT+'shell',np.stack([np.clip(shade*128/255,0,1),g,b,own],2),q.relief(H),rough,occ)
# ---------- the trousers: wide, with a thin padding, a zip down the outer side, a pocket on the thigh, and at the ankle on the inner side a patch against the other boot
LEG=lambda z:np.stack([np.interp(z,[.072,.511,.929],[.198,.149,.109]),np.interp(z,[.072,.511,.929],[-.014,-.027,-.025])],-1)
def trousers():
    m,u,i,o=garment('legs/chino');side=charts(m);k=outer(m,side);m.keep(k);side=side[k];P=m.P;l=m.loops();waist=next(x for x in l if P[x,2].mean()>.9);hems=[x for x in l if P[x,2].mean()<.5]
    # the folds of thin cloth go, wide ones stay. the seat and the fork hardly
    fix=np.zeros(m.n);fix[waist]=1;m.S=m.smooth(m.S,10,hold=fix*.8);N=np.stack([np.stack([unit(m.smooth(normals(m.S[:,i,k],m.T),6)) for k in range(6)],1) for i in range(3)],1);z=P[:,2];ax=abs(P[:,0])
    ang=np.arctan2(ax-LEG(z)[:,0],-(P[:,1]-LEG(z)[:,1]));inner=sst(.045,.0,ax)*sst(.62,.72,z)
    h=mix(.0115,.0035,sst(.72,.90,z))*(1-.75*inner)+.004*sst(.30,.10,z);h*=.62+.76*noise(ang*1.7+np.sign(P[:,0])*9,z*13);h+=.0035*np.exp(-((z-.50)/.05)**2)*np.clip(np.cos(ang),0,1);m.S=m.S+N*h[:,None,None,None]
    m.X=dict(lin=np.zeros(m.n));dn=np.array([0,0,-1.])
    for q,g in enumerate(hems):n=N[g];s=1 if P[g,0].mean()>0 else -1;S=np.stack([m.S[g]+n*a+dn*b for a,b in((-.002,.0035),(-.006,.004),(-.008,.0),(-.010,-.014),(-.015,-.036))]);O=np.stack([m.O[g]*k for k in(.8,.4,.1,0,0)]);m.rows(g,S,(.02,.74+.06*q,.47,.79+.06*q),O=O,X=dict(lin=np.array([0,0,1,1,1.])[:,None]))
    m=joined([m]);print('trousers',m.n,len(m.T));cloth(Sheet(m,1024));piece(OUT+'pants',[('pants',1,m)],dict(name='pants',kind='legs',pictures=dict(colour='pants_c.webp',relief='pants_n.webp'),size=1024,cold=2,give=.45));return m
tooth_=lambda d,z,w=.0024:np.where(d<w,.0009*((z/.0036)%1<.6),0)
def cloth(q):
    lin=q.of(q.net.X['lin'])>.5;P=q.P;x,y,z=abs(P[...,0]),P[...,1],P[...,2];c=LEG(z);a=np.arctan2(x-c[...,0],-(y-c[...,1]));r=np.hypot(x-c[...,0],y-c[...,1]);s=np.sign(P[...,0]);deg=np.degrees(a);at=lambda d:abs(a-np.radians(d))*r
    H=(fb(a*2.6+s*7,z*13,2)-.5)*.010+(fb(a*5+s*3,z*24+5,2)-.5)*.0026+.0012*np.sin(z*95+fb(a*4,z*9,2)*9)*np.exp(-((z-.52)/.09)**2)*(abs(deg)>100)   # creases, and more of them behind the knee
    shade=.965+.07*fb(a*9+s*5,z*40);g=np.zeros_like(H);b=g.copy();own=np.ones_like(H);rough=np.full_like(H,.60);occ=np.ones_like(H)
    def seam(d,k=1.):                                                # two pieces sewn together: a groove, a thread beside it
        nonlocal H,shade,occ
        H=H-.0014*k*np.exp(-(d/.0012)**2)+.0006*k*np.exp(-((d-.004)/.0022)**2);shade=shade*(1-.34*k*np.exp(-(d/.0013)**2));occ=occ*(1-.35*k*np.exp(-(d/.003)**2));w=(z/.0042)%1;H=H-.0006*k*(abs(d-.0062)<.0008)*(w<.7)
    def zip(d,on,w=.0075):                                           # a zip under a taped edge
        nonlocal H,shade,occ,own,b,g
        d=np.where(on,d,9);H=np.where(d<w,.0012*sst(w,w-.0015,d)-.0024*sst(.0030,.0018,d)+tooth_(d,z),H);own=np.where(d<.0026,0,own);shade=np.where(d<.0026,.34,shade*(1-.40*np.exp(-((d-w-.0004)/.0012)**2)));b=np.where((d>=.0026)&(d<w),1.,b);occ=np.where(d<.0026,.45,occ)
    low=z<.86;seam(np.where(low&(x>.03),at(-88),9));seam(np.where(z>.30,9,at(92)));
    # cut in three at the knee, so that it bends
    for zk in(.600,.425):seam(np.where(abs(deg)<88,abs(z-zk-.018*np.cos(a*1.0)),9),.9)
    # darker at the seat and the knees: stronger cloth
    knee=(abs(deg)<88)&(z<.600+.018*np.cos(a))&(z>.425+.018*np.cos(a));seat=(abs(deg)>100)&(z>.66)&(z<.845);g=np.where(knee|seat,1.,g);seam(np.where(z>.64,abs(z-.845),9)*np.where(abs(deg)>100,1,99),.8)
    zip(at(92),(z>.30)&(z<.80))
    # the pocket on the thigh
    px,pz=at(48),z-.690;box=np.maximum(px-.052,abs(pz)-.070);seam(np.where(abs(deg-48)<80,abs(box),9),.9);H=H+.0016*sst(.002,-.006,np.where(abs(deg-48)<80,box,9));zip(abs(pz-.052),(px<.045)&(abs(deg-48)<80),.0062)
    # the patch at the ankle, rubbed black, and the seam of the hem
    k=(z<.235-.10*sst(60,100,abs(deg+90)))&(abs(deg+90)<78);own=np.where(k,0,own);shade=np.where(k,1.35*(.9+.2*fb(a*30,z*90)),shade);rough=np.where(k,.74,rough);e=z-(.045-.30*(y+.02)*.9);seam(np.where(z<.2,abs(e-.022),9),.9)
    # lining
    H=np.where(lin,(fb(x*50+y*50,z*50)-.5)*.002,H);g=np.where(lin,1.,g);own=np.where(lin,.0,own);shade=np.where(lin,1.,shade);rough=np.where(lin,.7,rough);q.save(OUT+'pants',np.stack([shade*128/255,g,b,own],2),q.relief(H),rough,occ)
# ---------- what goes with them, one piece with one picture: in each corner of it lies one thing (BOX). all of it hangs on the bones alone, left and right are mirror images
BOX=dict(lid=(.01,.01,.49,.49),glass=(.51,.01,.74,.24),tube=(.51,.26,.74,.49),glove=(.76,.01,.99,.49),boot=(.51,.51,.99,.99),hand=(.01,.51,.49,.99))
spline=lambda Q,n:(lambda Q,t:(lambda i,f:(lambda a,b,c,d:.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))(*(Q[(i+k)%len(Q)] for k in(-1,0,1,2))))(np.floor(t).astype(int),(t-np.floor(t))[:,None]))(np.asarray(Q,float),np.arange(n)*len(Q)/n)   # a closed line through the points
def even(Q,n):Q=spline(Q,n*8);d=np.r_[0,np.cumsum(np.linalg.norm(np.roll(Q,-1,0)-Q,axis=1))];t=np.arange(n)/n*d[-1];return np.stack([np.interp(t,d,np.r_[Q[:,k],Q[:1,k]]) for k in range(Q.shape[1])],1)
# a net of rows and columns. G: where they stand. U: where each lies in the picture. shut: the last column is joined to the first (G has it only once, U twice). name: numbers for each point
def sheet(G,U,W,shut=False,open=1.,out=None,**X):
    r,c=G.shape[:2];j=np.arange(c if shut else c-1);I=np.arange(r*c).reshape(r,c);T,C=[],[]
    for i in range(r-1):a,b,d,e=I[i,j],I[i,(j+1)%c],I[i+1,j],I[i+1,(j+1)%c];ua,ub,ud,ue=U[i,j],U[i,j+1],U[i+1,j],U[i+1,j+1];T+=[np.stack([a,b,d],1),np.stack([b,e,d],1)];C+=[np.stack([ua,ub,ud],1),np.stack([ub,ue,ud],1)]
    T,C=np.concatenate(T),np.concatenate(C);P=G.reshape(-1,3);_,f,w=np.unique(np.round(P*1e6).astype(np.int64),axis=0,return_index=True,return_inverse=True);T=f[w.ravel()][T]   # where a whole row stands in one place it is one point, or its middle shows as a star
    a=np.linalg.norm(cross(P,T),axis=1)>1e-10;T,C=T[a],C[a]
    if out is not None:
        N=cross(P,T);m=P[T].mean(1)
        if (np.einsum('ij,ij->i',N,out(m))).sum()<0:T,C=T[:,::-1],C[:,::-1]
    return Net(np.broadcast_to(P[:,None,None],(len(P),3,6,3)).copy(),W.reshape(-1,NB) if W.ndim>1 else np.broadcast_to(W,(len(P),NB)).copy(),np.broadcast_to(np.asarray(open,float).reshape(-1,1,1) if np.ndim(open) else open,(len(P),3,NS)).copy(),T,C,{k:np.broadcast_to(v,(r,c)).ravel().astype(float) for k,v in X.items()})
def on(**b):W=np.zeros(NB);[W.__setitem__(BONES.index(k),v) for k,v in b.items()];return W
inbox=lambda b,u,v:np.stack([mix(b[0],b[2],u),mix(b[1],b[3],v)],-1)
def other(q):                                                        # the same for his right side
    S=q.S*[-1,1,1];to=[BONES.index(n[:-2]+'_r') if n.endswith('_l') else BONES.index(n[:-2]+'_l') if n.endswith('_r') else i for i,n in enumerate(BONES)];W=np.zeros_like(q.W);W[:,to]=q.W[:,:len(to)];X={k:v.copy() for k,v in q.X.items()};X['x0']=-q.P[:,0];return Net(S,W,q.O.copy(),q.T[:,::-1],q.C[:,::-1],X)
HEAD=np.array([0,-.046,1.650]);R_=np.array([.1135,.126,.134])        # the middle of his helmet, and how far it goes to the side, to the front and up
def shell(a,f,more=0.):                                              # a: round him, 0 in front, a quarter to his left. f: how high, a quarter at the top
    e=2.25;ca,sa,cf,sf=np.cos(a),np.sin(a),np.cos(f),np.sin(f);ry=np.where(ca>0,R_[1],R_[1]*1.06);r=(np.abs(cf*sa/(R_[0]+more))**e+np.abs(cf*ca/(ry+more))**e+np.abs(sf/(R_[2]-.008*np.clip(ca,0,1)*cf+more))**e)**(-1/e);return HEAD+np.stack([r*cf*sa,-r*cf*ca,r*sf],-1)
def helmet():
    n=72;a=np.arange(n)/n*2*np.pi;b=np.minimum(a,2*np.pi-a);deg=np.degrees(b)
    # the lower edge: over the goggles in front, down over the ears, a little up again behind
    z=np.interp(deg,[0,30,48,62,74,90,112,128,145,180],[1.689,1.687,1.680,1.655,1.612,1.583,1.580,1.592,1.603,1.606]);z=np.real(np.fft.ifft(np.fft.fft(z)*np.exp(-(np.fft.fftfreq(n,1/n)/11.)**2)));fe=np.arcsin(np.clip((z-HEAD[2])/.118,-1,1))
    for _ in range(12):fe=fe+(z-shell(a,fe)[:,2])*5
    t=np.r_[np.linspace(0,1,25)**.92];f=fe[None]+(np.pi/2-1e-4-fe[None])*t[:,None];A=np.broadcast_to(a,f.shape);G=shell(A,f);o=unit(G-HEAD)
    # a small peak in front
    brim=np.exp(-(t[:,None]/.045)**2)*sst(50,25,deg)[None];G=G+np.stack([0*brim,-.013*brim,-.004*brim],-1)
    # the edge is rounded and turned in
    e=G[0];i=unit(HEAD+[0,0,.03]-e);up=np.array([0,0,1.]);ed=np.stack([e+i*a_+up*b_ for a_,b_ in((.034,.030),(.028,.008),(.020,-.0035),(.009,-.0058),(.0025,-.0036))]);G=np.concatenate([ed,G]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=2).mean(1))];L/=L[-1];U=inbox(BOX['lid'],np.broadcast_to(np.arange(n+1)/n,(len(G),n+1)),np.broadcast_to(1-L[:,None],(len(G),n+1)));op=np.broadcast_to(np.r_[.12,.25,.45,.7,.9,np.ones(len(t))][:,None],G.shape[:2])
    return sheet(G,U,on(head=1),True,op.ravel(),lambda m:m-HEAD,deg=np.broadcast_to(deg,G.shape[:2]),row=np.broadcast_to(np.r_[np.full(5,-1.),t][:,None],G.shape[:2]),edge=np.broadcast_to(z,G.shape[:2]))
GZ=1.640                                                             # how high the middle of the goggles is
def face(u,v):                                                       # the front of the goggles: u to his left, v up, metres
    b=u/.098;return np.stack([.0985*np.sin(b),-.074-.104*np.cos(b)+.22*v**2,GZ+v-.004*(1-np.cos(b))],-1)
def goggles():
    n=64;a=np.arange(n)/n*2*np.pi;c,s=np.sin(a),np.cos(a);e=2.9;r=(np.abs(c)**e+np.abs(s)**e)**(-1/e);u=c*r*.108;v=s*r*(.0435-.006*c**2);v=v+.0165*np.exp(-(u/.017)**2)*(s<0)*sst(0,-.5,s);r0=np.stack([u,v],1)   # the outline, with room for the nose
    N=lambda u,v:unit(np.cross(face(u+1e-3,v)-face(u-1e-3,v),face(u,v+1e-3)-face(u,v-1e-3)))
    rows=[(0,.0060,1),(.17,.0060,1),(.34,.0059,1),(.50,.0057,1),(.64,.0053,1),(.75,.0048,1),(.825,.0040,1),(.845,.0036,1),(.852,.0066,0),(.880,.0078,0),(.935,.0078,0),(.980,.0060,0),(1.0,.0020,0),(1.0,-.006,0),(.99,-.018,0),(.965,-.030,0)];G=np.stack([face(r0[:,0]*k,r0[:,1]*k)+N(r0[:,0]*k,r0[:,1]*k)*np.sign(-N(0.,0.)[1])*h for k,h,_ in rows]);far_=np.array([k if h>-.001 else 1+(-h)*6.5 for k,h,_ in rows]);far_[-4:]=[1.01,1.06,1.13,1.20];b=BOX['glass'];U=np.stack([(b[0]+b[2])/2+(np.r_[r0[:,0],r0[0,0]][None]*far_[:,None])/.108/1.2*(b[2]-b[0])/2,(b[1]+b[3])/2-(np.r_[r0[:,1],r0[0,1]][None]*far_[:,None])/.0435/1.2*(b[3]-b[1])/2],-1)
    g=np.array([x[2] for x in rows],float);f=sheet(G,U,on(head=1),True,np.repeat([1,1,1,1,1,1,1,.8,.9,1,1,1,.8,.5,.3,.15],n),lambda m:m-[0,-.06,GZ],lens=np.broadcast_to(g[:,None],G.shape[:2]),far=np.broadcast_to(far_[:,None],G.shape[:2]))
    # the strap goes round behind, over the helmet
    m=61;w=np.linspace(-1,1,m);az=np.pi+w*np.radians(180-50);zc=1.644+.016*sst(.9,.2,np.abs(w));rows=[(-.021,-.0030),(-.0205,.0016),(-.018,.0030),(0,.0036),(.018,.0030),(.0205,.0016),(.021,-.0030)];G=[]
    for dv,h in rows:
        z=zc+dv;f_=np.zeros(m)
        for _ in range(14):f_=f_+(z-shell(az,f_,.002)[:,2])*6
        q=shell(az,f_,.0045+h);G.append(q)
    G=np.stack(G)
    for j in range(m):                                               # in front it runs into the frame
        k=float(sst(.86,1.0,abs(w[j])))
        if k>0:sg=np.sign(G[3,j,0]);t=np.stack([np.array([sg*(.0890+r[1]*.6),-.126,GZ-.002+r[0]*.95]) for r in rows]);G[:,j]=mix(G[:,j],t,k)
    b=BOX['glove'];U=inbox((.755,.01,.795,.49),np.broadcast_to(np.linspace(0,1,7)[:,None],(7,m)),np.broadcast_to(np.linspace(0,1,m),(7,m)));st=sheet(G,U,on(head=1),False,1.,lambda m:m-HEAD,strap=np.ones((7,m)),far=np.broadcast_to(w,(7,m)),across=np.broadcast_to(np.array([r[0] for r in rows])[:,None],(7,m)));return f,st
def tube():                                                          # cloth from the collar up to the nose, under goggles and helmet
    n=56;a=np.arange(n)/n*2*np.pi;c,s=np.cos(a),np.sin(a);R=[(1.478,-.022,.070,.064,.064,0),(1.497,-.026,.066,.064,.062,.1),(1.512,-.031,.0635,.066,.060,.35),(1.527,-.040,.0650,.078,.060,.7),(1.541,-.047,.0680,.0915,.062,.95),(1.556,-.050,.0715,.0975,.066,1),(1.571,-.050,.0745,.1000,.072,1),(1.586,-.050,.0770,.1020,.078,1),(1.600,-.050,.0790,.1050,.080,1),(1.613,-.050,.0800,.1085,.080,1),(1.627,-.050,.0790,.1060,.078,1),(1.645,-.050,.0790,.1040,.078,1),(1.668,-.050,.0800,.1060,.080,1),(1.692,-.050,.0790,.1040,.080,1),(1.712,-.050,.0740,.0980,.076,1)];G=[]
    for z,y,rx,rf,rb,k in R:
        e=2.15;r=(np.abs(s/rx)**e+np.abs(c/np.where(c>0,rf,rb))**e)**(-1/e);d=a-2*np.pi*(a>np.pi);nose=np.exp(-(d/.20)**2)*(.016*np.exp(-((z-1.614)/.014)**2)+.006*np.exp(-((z-1.545)/.012)**2)*.6);r=r+nose-.0035*np.exp(-(d/.35)**2)*np.exp(-((z-1.579)/.008)**2);r=r+(.0026*np.sin(z*420+2.1*np.sin(a*2)+a)*np.clip(1-abs(z-1.53)/.05,0,1)+.0012*np.sin(a*5+z*130))*(1-.6*np.exp(-(d/.5)**2));G.append(np.stack([r*s,y-r*c,np.full(n,z)+.004*c*(z<1.52)],1))
    G=np.stack(G);k=np.array([r[5] for r in R])[:,None,None];W=mix(np.broadcast_to(on(neck_01=.8,spine_03=.2),(len(R),n,NB)),on(head=1),k);L=np.linspace(0,1,len(R));return sheet(G,inbox(BOX['tube'],np.broadcast_to(np.arange(n+1)/n,(len(R),n+1)),np.broadcast_to(1-L[:,None],(len(R),n+1))),W,True,np.repeat(np.interp(L,[0,.2,.45,1],[.25,.5,.85,.95]),n),lambda m:m-[0,-.045,0]*np.array([1,1,0])-m*[0,0,1],cloth=np.ones(G.shape[:2]))
def gloves():                                                        # his own, thicker and softer, in two halves that are sewn together round the hand
    h=json.load(open(OWN+'rider.json'));q=lists(h,open(OWN+'rider.bin','rb').read());p=next(x for x in h['meta']['parts'] if x['name']=='gloves');P,T=q['P'].astype(float),q['T'].astype(int);T=T[(T>=p['off']).all(1)&(T<p['off']+p['n']).all(1)];T=T[(P[T][:,:,0]>0).all(1)];key=np.round(P*1e5).astype(np.int64);u,i=np.unique(T,return_inverse=True);_,f,w=np.unique(key[u],axis=0,return_index=True,return_inverse=True);T=w.ravel()[i].reshape(-1,3);u=u[f];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0])];P=P[u];W=dense(q['bi'],q['bw'])[u]
    m=Net(np.broadcast_to(P[:,None,None],(len(P),3,6,3)).copy(),W,np.ones((len(P),3,NS)),T,np.zeros((len(T),3,2)));S=m.smooth(P,2);N=unit(m.smooth(normals(S,T),3));S=S+N*(.0030+.0026*sst(.23,.29,(S-ARM[0])@ARM[1]))[:,None];S=m.smooth(S,2);N=normals(S,T)
    fx=ARM[1];pole=unit(np.array([.62,.10,.78]));pole=unit(pole-fx*(pole@fx));cr=np.cross(fx,pole);f=(S-ARM[0])@fx;g=(S-ARM[0])@cr;back=(unit(cross(S,T))@pole)>0;m.S=np.broadcast_to(S[:,None,None],m.S.shape).copy();b=BOX['hand'];x,y=(g-g.min())/np.ptp(g),(f-f.min())/np.ptp(f);half=(b[2]-b[0])/2;m.C=np.where(back[:,None,None],np.stack([b[0]+half*.96*x,b[1]+(b[3]-b[1])*y],-1)[T],np.stack([b[0]+half*1.04+half*.96*x,b[1]+(b[3]-b[1])*y],-1)[T]);m.X=dict(hand=np.ones(m.n),f=f,g=g,up=(S-ARM[0])@pole,top=N@pole);return m
SOLE=[(.183,-.238),(.222,-.226),(.250,-.198),(.264,-.155),(.262,-.105),(.252,-.05),(.248,0),(.240,.046),(.203,.071),(.166,.046),(.157,0),(.152,-.05),(.141,-.105),(.134,-.155),(.138,-.198),(.157,-.228)]
def boots():
    n=60;Q=even(SOLE,n);k=int(np.argmax(Q[:,1]));Q=np.roll(Q,-k,0);c=np.array([.199,-.012]);a=np.linspace(0,2*np.pi,n,endpoint=False);front=sst(-.045,-.20,Q[:,1]);ang=np.unwrap(np.arctan2(Q[:,0]-c[0],Q[:,1]-c[1]));d=Q-c
    # round the ankle: each place at the sole runs up to one at the shaft. the shaft runs in towards its top, more than a real one: it is hidden in the trouser leg, and where that is pressed against him in a drift it came through
    th=ang;sg=-1 if ang[n//4]<ang[0] else 1;tt=ang[0]+sg*np.linspace(0,2*np.pi,n,endpoint=False);th=mix(ang,tt,.55);ring=lambda rx,rf,rb,y=0.:c+[0,y]+np.stack([np.sin(th)*rx,np.cos(th)*np.where(np.cos(th)>0,rb,rf)],1)
    low=ring(.0500,.064,.054);high=ring(.0430,.049,.051,.004);e3=lambda xy,z:np.c_[xy,np.broadcast_to(z,(n,))];P0=e3(c+d*.985,.020);P1=e3(c+d*1.005,mix(.058,.071,front));P2=e3(mix(c+d*.90,low,mix(.80,.60,front)[:,None]),mix(.085,.080,front));P3=e3(low,mix(.118,.132,front));t=np.linspace(0,1,17)[:,None,None];up=(1-t)**3*P0+3*(1-t)**2*t*P1+3*(1-t)*t*t*P2+t**3*P3
    sh=np.stack([e3(mix(low,high,float(k)),mix(P3[:,2],.198,float(k))) for k in np.linspace(0,1,8)[1:]]);o=np.c_[unit(high-c),np.zeros(n)];top=sh[-1];cuff=np.stack([top+o*a_+[0,0,b_] for a_,b_ in((.0042,.004),(.0060,.012),(.0042,.020),(-.0015,.024),(-.0065,.020),(-.0085,.004),(-.0085,-.030))]);G=np.concatenate([up,sh,cuff])
    # the sole: a rim of rubber that stands out, and lugs below
    so=np.stack([e3(c+d*(1+k/.09),z) for k,z in((.0000,.0215),(.0035,.0190),(.0042,.008),(.0036,-.0040),(.0020,-.0130),(-.0030,-.0160))]);mid=np.c_[np.full(n,.199)+(Q[:,0]-.199)*.12,np.clip(Q[:,1],-.19,.03),np.full(n,-.0125)];so=np.concatenate([so,(mix(so[-1],mid,.45)+[0,0,0])[None],mid[None]])
    def put(G,box,**X):
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=2).mean(1))];L/=L[-1];z,y=G[...,2],G[...,1];W=np.zeros(G.shape[:2]+(NB,));ca=sst(.095,.165,z);ba=sst(-.100,-.155,y)*(1-ca);W[...,BONES.index('calf_l')]=ca;W[...,BONES.index('ball_l')]=ba;W[...,BONES.index('foot_l')]=1-ca-ba;r=len(G);return sheet(G,inbox(box,np.broadcast_to(np.arange(n+1)/n,(r,n+1)),np.broadcast_to(1-L[:,None],(r,n+1))),W,True,X.pop('o'),lambda m:np.c_[m[:,:2]-np.clip(m[:,:2],[.19,-.17],[.21,.02]),m[:,2]-.04],**{k:np.broadcast_to(v,G.shape[:2]) for k,v in X.items()})
    b=BOX['boot'];r=len(G);up_=np.r_[np.linspace(0,1,17),1+np.linspace(0,1,8)[1:],np.array([2.1,2.25,2.45,2.6,2.8,2.95,3.])];return put(G,(b[0],b[1]+.11,b[2],b[3]),o=np.repeat(np.interp(up_,[0,2.5,2.8,3],[1,1,.3,.05]),n),boot=1,path=up_[:,None],front=front,round=np.arange(n)/n),put(so[::-1],(b[0],b[1],b[2],b[1]+.095),o=.9,boot=2,path=np.arange(len(so))[::-1][:,None].astype(float),front=front,round=np.arange(n)/n)
def gear():
    g,st=goggles();hand=gloves();b=boots();l=[helmet(),g,st,tube(),hand,other(hand),*b,*(other(x) for x in b)];j=joined(l);print('gear',[x.n for x in l],j.n,len(j.T));kit(Sheet(j,1024));piece(OUT+'kit',[('kit',15,j)],dict(name='kit',kind='kit',pictures=dict(colour='kit_c.webp',relief='kit_n.webp'),size=1024,cold=3),False);return l
def kit(q):
    X={k:q.of(v) for k,v in q.net.X.items()};P=q.P;shade=np.ones(P.shape[:2]);g=0*shade;b=0*shade;own=shade.copy();rough=shade*.6;occ=shade.copy();H=0*shade;yy,xx=np.mgrid[0:q.size,0:q.size]/q.size;ax=abs(P[...,0]);x,y,z=P[...,0],P[...,1],P[...,2];box=lambda n:(xx>=BOX[n][0]-.012)&(xx<BOX[n][2]+.012)&(yy>=BOX[n][1]-.012)&(yy<BOX[n][3]+.012)&q.ok
    def line(m,d,w,k,dark=.5):                                       # a groove, w half as wide, k deep
        nonlocal H,shade,occ
        e=np.where(m,np.exp(-(d/w)**2),0);H=H-k*e;shade=shade*(1-dark*e);occ=occ*(1-dark*e)
    # the helmet: a hard shell, pads of cloth over the ears, slots for air over the brow and on the crown
    m=box('lid');row=X['row'];deg=X['deg'];rough=np.where(m,.24,rough);pad=m&(z<1.640+.010*np.cos(np.radians((deg-100)*2.2)))&(deg>58)&(deg<140)&(row>=-.5);pd=z-(1.640+.010*np.cos(np.radians((deg-100)*2.2)));ear=np.maximum(pd,np.maximum(58-deg,deg-140)*.0019);g=np.where(pad,1.,g);rough=np.where(pad,.72,rough);line(m&(row>=-.5),ear,.0016,.0026,.75);H=np.where(pad,H+.0030*sst(0,-.02,ear)+(fb(x*60+y*60,z*60)-.5)*.0016,H);line(pad,ear+.0075,.0010,.0010,.35)
    low=m&(row<-.2);own=np.where(low,0,own);rough=np.where(low,.8,rough);shade=np.where(low,1.3,shade)
    for a,y0,l in((.021,-.098,.020),(.052,-.074,.024),(.021,-.040,.022),(.050,-.006,.024),(.020,.022,.018)):
        d=np.hypot((ax-a-.10*(y-y0))*1.0,np.maximum(abs(y-y0)-l,0)/1.0)-.0046;k=m&(z>1.70);s=sst(.0010,-.0010,d)*k;H=H-.0050*s-.0010*np.exp(-((d-.0022)/.0014)**2)*k;own=own*(1-s);shade=mix(shade,.55,s);occ=occ*(1-.75*s);rough=mix(rough,.8,s)
    line(m&(row>0),abs(z-1.701-.05*(y+.05)),.0009,.0010,.45)          # where the two halves of the shell meet
    clip=m&(abs(x)<.012)&(y>.05)&(abs(z-1.662)<.017);own=np.where(clip,0,own);shade=np.where(clip,1.6,shade);H=np.where(clip,H+.003,H)
    # the goggles
    m=box('glass');ln=m&(X['lens']>.5);far_=X['far'];rough=np.where(m,np.where(ln,.07,.46),rough);g=np.where(m&(far_>1.02),0,g);own=np.where(m&(far_>1.045),0,own);shade=np.where(m&(far_>1.045),1.2,shade);line(m&~ln,abs(far_-.956)*.07,.0010,.0008,.4);line(m,abs(far_-.849)*.07,.0009,.0,.7)
    m=(X['strap']>.5)&q.ok;ac=X['across'];g=np.where(m,1.,g);rough=np.where(m,.78,rough);H=np.where(m,.00025*np.sin(ac*2*np.pi/.0021)+.00022*np.sin(X['far']*900),H);b=np.where(m&(abs(ac)<.0035),.0,b);st=m&(abs(abs(ac)-.0125)<.0016);g=np.where(st,0,g);line(m,abs(abs(ac)-.0172),.0008,.0005,.3)
    buckle=m&(abs(abs(X['far'])-.50)<.022);own=np.where(buckle,0,own);shade=np.where(buckle,1.9,shade);rough=np.where(buckle,.4,rough);H=np.where(buckle,.0016,H)
    # the cloth before his mouth: knitted fleece, dark grey whatever he wears, for in green or blue it is taken for his skin. holes to breathe through
    m=box('tube');own=np.where(m,0,own);rough=np.where(m,.85,rough);kn=np.sin(np.arctan2(x,-(y+.05))*2*np.pi*11)*np.sin(z*2*np.pi/.0034);H=np.where(m,.00022*kn+(fb(np.arctan2(x,-y)*14,z*90)-.5)*.0016,H);shade=np.where(m,(.94+.12*fb(x*120+y*90,z*140))*2.2,shade)
    for zz,w in((1.571,.016),(1.5785,.020),(1.586,.016)):u=(ax+.00375*(zz!=1.5785))/.0075;d=np.hypot((u-np.round(u))*.0075,z-zz);s=m&(y<-.1)&(ax<w)&(d<.0016);shade=np.where(s,.5,shade);H=np.where(s,H-.0016,H);occ=np.where(s,.4,occ)
    line(m,abs(z-1.5985+.10*ax)*np.where((y<-.06),1,9),.0009,.0009,.35)
    # the gloves: leather inside, cloth with pads over the knuckles outside
    m=box('hand');f=X['f'];t=X['top'];back=m&(xx<BOX['hand'][0]+(BOX['hand'][2]-BOX['hand'][0])*.5);palm=m&~back;g=np.where(palm,1.,g);rough=np.where(m,np.where(palm,.56,.66),rough);H=np.where(m,(fb(x*130,z*130+y*90)-.5)*np.where(palm,.0018,.0028)+(fb(x*420,y*420+z*300)-.5)*.0005,H);shade=np.where(m,.93+.14*fb(x*90+y*60,z*110),shade);line(m,abs(t)*.02,.0013,.0011,.45)
    for a in(.312,.322,.332,.342):line(back,abs(f-a)*1.,.0012,.0012,.30)
    kn=back&(f>.345)&(f<.372);H=np.where(kn,H+.0030*sst(0,.006,np.minimum(f-.345,.372-f)),H);b=np.where(kn,0,b);g=np.where(kn,1.,g);line(back,abs(f-.345),.0011,.0012,.5);line(back,abs(f-.372),.0011,.0012,.5);st=m&(abs(f-.262)<.011);g=np.where(st,1.,g);line(m,abs(abs(f-.262)-.011),.0010,.0012,.5);H=np.where(st,H+.0016,H);cuff=m&(f<.235);H=np.where(cuff,.0006*np.sin(np.arctan2(X['g'],X['up'])*40),H);own=np.where(cuff,0,own)
    # the boots: leather, a guard of rubber round the foot, a tongue with laces over it, a soft collar
    m=box('boot');bt=X['boot'];up=m&(bt<1.5)&(bt>.5);so=m&(bt>1.5);p=X['path'];rn=X['round'];fr=X['front'];cx=abs(rn-.5);r_=np.hypot(x-np.sign(x)*.199,y+.012);w=ax-.197;tongue=up&(p>.52)&(p<2.03)&(cx<.085);rough=np.where(up,.52,rough);H=np.where(up,(fb(x*70,y*70+z*60)-.5)*.0030+(fb(x*400,y*400+z*400)-.5)*.0006,H);shade=np.where(up,.92+.15*fb(x*45,y*45+z*50),shade)
    guard=up&(z<.030+.030*sst(-.150,-.215,y)+.012*sst(.02,.06,y));gd=z-(.030+.030*sst(-.150,-.215,y)+.012*sst(.02,.06,y));g=np.where(guard,1.,g);rough=np.where(guard,.68,rough);line(up,gd,.0013,.0016,.55);line(up&(gd>0),gd-.0045,.0007,.0006,.35)
    q1=up&(p>.52)&(p<2.03)&~tongue;line(up&(p>.50)&(p<2.03),(cx-.085)*.34,.0014,.0022,.7);line(q1,(cx-.105)*.34,.0007,.0006,.3);line(up&(p>.5),(p-.52)*.15,.0012,.0016,.6)
    line(up&(gd>0),(y+.150+.35*(z-.03))*np.where(p<.55,1,9),.0011,.0012,.5)      # the cap at the toes
    line(up&(gd>0)&(p<1.5),y-.012-.22*(z-.06),.0011,.0012,.5)          # and the piece at the heel
    wp=up&(p>.56)&(p<2.0)&(cx<.13);v=(p-.56)/.16;lace=np.abs(((v+np.abs(rn-.5)*5.5)%1)-.5)*.16*.14;lc=wp&(lace<.0021)&(cx<.115);H=np.where(lc,H*.3+.0026*np.sqrt(np.clip(1-(lace/.0021)**2,0,1))+.0003*np.sin((rn*3+z)*2600),H);b=np.where(lc,1.,b);g=np.where(lc,0,g);shade=np.where(lc,1.,shade);rough=np.where(lc,.8,rough);occ=np.where(wp&~lc&(lace<.0040),occ*.6,occ);own=np.where(tongue&~lc,.0,own);shade=np.where(tongue&~lc,1.9,shade)
    hook=up&(np.hypot((cx-.118)*.34,((v%1)-.5)*.16*.14)<.0028)&(p>.56)&(p<2.0);own=np.where(hook,0,own);shade=np.where(hook,7.,shade);rough=np.where(hook,.3,rough);H=np.where(hook,H+.0018,H)
    col=up&(p>2.03);g=np.where(col,1.,g);rough=np.where(col,.74,rough);line(up,(p-2.03)*.02,.0010,.0015,.5);H=np.where(col,(fb(x*90,y*90+z*50)-.5)*.0022,H);line(up&(abs(p-1.45)<.3),(p-1.45)*.09,.0010,.0010,.35)
    own=np.where(so,0,own);rough=np.where(so,.8,rough);shade=np.where(so,1.25,shade);lug=so&(z<.006)&(z>-.0158)&(((rn*26)%1)<.34);H=np.where(lug,-.0030,H);shade=np.where(lug,.55,shade);occ=np.where(lug,.5,occ);line(so,abs(z-.0085),.0010,.0014,.5);tr=so&(p>4.9);H=np.where(tr,.004*(((y/.022+.35*np.sin(x*90))%1)<.55),H)
    q.save(OUT+'kit',np.stack([np.clip(shade*128/255,0,1),g,b,own],2),q.relief(H),rough,occ)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    if 'jacket' in DO:
        j=jacket()
        if LOOK:look(LOOK+'/a.jpg',[j],view=((20,10),(160,10),(75,0)),box=(-.6,.8,.6,1.66),cell=(700,520));look(LOOK+'/b.jpg',[j],view=((0,-20),(40,35),(180,20)),box=(-.25,1.3,.25,1.66),cell=(700,520))
    if 'shell' in DO:
        j=jacket(True)
        if LOOK:look(LOOK+'/a.jpg',[j],view=((20,10),(160,10),(75,0)),box=(-.6,.8,.6,1.66),cell=(700,520))
    if 'trousers' in DO:
        t=trousers()
        if LOOK:look(LOOK+'/a.jpg',[t],view=((20,10),(160,10),(90,0)),box=(-.35,-.03,.35,1.03),cell=(560,820))
    if 'gear' in DO:
        l=gear()
        if LOOK:V=[l[0],l[1],l[2],l[3]];look(LOOK+'/a.jpg',V,view=((0,5),(40,10),(90,5),(150,20)),box=(-.17,1.46,.17,1.82),cell=(560,600));B=[Net(n.S-[.199,-.085,0],n.W,n.O,n.T,n.C,n.X) for n in l[6:8]];H=[Net(l[4].S-[.53,-.26,.99],l[4].W,l[4].O,l[4].T,l[4].C,l[4].X)];look(LOOK+'/b.jpg',B,view=((60,25),(-70,20),(0,60),(180,10)),box=(-.2,-.1,.2,.28),cell=(560,530));look(LOOK+'/c.jpg',H,view=((60,25),(-70,20),(0,60),(180,10)),box=(-.16,-.13,.16,.13),cell=(560,455))
