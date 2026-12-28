# Her skeleton: the found one has 191 bones, most of them for lips, lids and toes; this one has 38. Every bone has two places: in the mesh as it was found
# (head turned to her right, forelegs one before the other) and in the straight square stand that the game file rests in.
import numpy as np
SCALE=.549;AX=np.array([[-1,0,0],[0,0,1],[0,1,0.]]) # found: y up, facing z, her left at x > 0. here: metres, x = her right, y ahead, z up
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v)
# head: its own axes as found (from eyes, ears and horns), and how it is held at rest
def tri(x,u):x=unit(x);u=unit(np.asarray(u)-x*(np.asarray(u)@x));return np.stack([x,u,np.cross(x,u)],1)
NOSE=np.radians(47);HB=tri([.772,-.634,.02],[.127,.1475,-.220]);HN=tri([1,0,0],[0,np.cos(NOSE),-np.sin(NOSE)]);HR=HN@HB.T
_v=HN[:,2]*-.082;_k=np.array([[0,-_v[2],_v[1]],[_v[2],0,-_v[0]],[-_v[1],_v[0],0]]);HR=(np.eye(3)+_k+_k@_k/2)@HR;HR=np.linalg.svd(HR);HR=HR[0]@HR[2] # nose and poll in one line
HU,HV=HN[:,1],HN[:,2] # along the face to the nose, and out of the forehead
def chain(a,angs,L):
    P=[np.array(a,float)]
    for g,l in zip(angs,L):P.append(P[-1]+l*np.array([0,np.cos(np.radians(g)),np.sin(np.radians(g))]))
    return P
N0=[np.array(p) for p in((0,.36,1.0),(0,.55,1.03),(.012,.69,1.05),(.058,.839,1.073))];N1=chain(N0[0],(14,20,24),[np.linalg.norm(b-a) for a,b in zip(N0,N0[1:])])
def hp(p):return N1[3]+HR@(np.array(p,float)-N0[3]) # a point of the head as found -> at rest
S=[('hips',None,(0,-.80,1.18),(0,-.50,1.20)),('loin','hips',(0,-.50,1.20),(0,-.17,1.17)),('back','loin',(0,-.17,1.17),(0,.10,1.13)),('chest','back',(0,.10,1.13),N0[0])]
J=[(n,p,a,b,a,b) for n,p,a,b in S]+[('neck1','chest',N0[0],N0[1],N1[0],N1[1]),('neck2','neck1',N0[1],N0[2],N1[1],N1[2]),('neck3','neck2',N0[2],N0[3],N1[2],N1[3]),('head','neck3',N0[3],(.235,1.09,.85),N1[3],hp((.235,1.09,.85))),
 ('jaw','head',(.067,.892,1.0),(.178,1.02,.768),hp((.067,.892,1.0)),hp((.178,1.02,.768))),('belly','back',(0,-.02,.66),(0,-.38,.62),(0,-.02,.66),(0,-.38,.62)),('udder','hips',(0,-.72,.72),(0,-.72,.52),(0,-.72,.72),(0,-.72,.52))]
TL=[(0,-1.03,1.335),(0,-1.165,1.16),(0,-1.19,.95),(0,-1.192,.73),(0,-1.194,.50),(0,-1.20,.27)]
J+=[('tail%d'%(i+1),'tail%d'%i if i else 'hips',TL[i],TL[i+1],TL[i],TL[i+1]) for i in range(5)]
BELL=np.array([0,.806,.742]) # where the bell hangs, set by the collar
COLLAR=np.array([0,.745,1.055])
J+=[('collar','neck2',COLLAR,COLLAR+[0,.05,0],COLLAR,COLLAR+[0,.05,0]),('bell','collar',BELL,BELL-[0,0,.2],BELL,BELL-[0,0,.2])]
FB=dict(R=[(.09,.20,1.28),(.200,.425,.83),(.150,.225,.665),(.100,.243,.372),(.083,.188,.122),(.083,.26,.03)],L=[(-.09,.20,1.28),(-.210,.465,.83),(-.170,.355,.665),(-.117,.402,.372),(-.102,.431,.122),(-.102,.507,.03)]);FN=[(.09,.20,1.28),(.205,.445,.83),(.163,.290,.665),(.122,.318,.372),(.115,.303,.122),(.115,.376,.03)]
HF=dict(R=[(.17,-.85,1.07),(.235,-.67,.745),(.188,-1.015,.42),(.190,-.963,.122),(.190,-.89,.03)],L=[(-.17,-.85,1.07),(-.235,-.67,.745),(-.205,-1.015,.42),(-.208,-.963,.122),(-.208,-.89,.03)]);HN_=[(.17,-.85,1.07),(.235,-.67,.745),(.185,-1.015,.42),(.182,-.963,.122),(.182,-.89,.03)]
for s,q in(('R',1),('L',-1)):
    m=np.array([q,1,1]);e,t=((.166,.811,1.139),(.36,.68,1.08)) if q>0 else((-.036,.977,1.134),(-.18,1.085,1.08));J+=[('ear'+s,'head',e,t,hp(e),hp(t))]
    J+=[(n+s,'chest' if i==0 else ('blade','arm','forearm','shank')[i-1]+s,FB[s][i],FB[s][i+1],np.array(FN[i])*m,np.array(FN[i+1])*m) for i,n in enumerate(('blade','arm','forearm','shank','hoof'))]
    J+=[(n+s,'hips' if i==0 else ('thigh','gaskin','hock')[i-1]+s,HF[s][i],HF[s][i+1],np.array(HN_[i])*m,np.array(HN_[i+1])*m) for i,n in enumerate(('thigh','gaskin','hock','foot'))]
names=[j[0] for j in J];parent=[names.index(j[1]) if j[1] else -1 for j in J];head0,tail0,head,tail=(np.array([j[k] for j in J],float) for k in(2,3,4,5));N={n:i for i,n in enumerate(names)}
def straighten():
    """turn and shift of every bone from the mesh as found to the stand at rest"""
    R=[]
    for i,n in enumerate(names):
        a,b=unit(tail0[i]-head0[i]),unit(tail[i]-head[i]);v=np.cross(a,b);K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);r=np.eye(3)+K+K@K/(1+a@b)
        if n in('head','jaw','earR','earL'):r=HR
        if n in('hoofR','hoofL','footR','footL'):r=np.eye(3)
        R.append(r)
    from scipy.spatial.transform import Rotation as Q # the neck turns and twists evenly from the chest to the head
    for k,n in enumerate(('neck1','neck2','neck3')):
        i=N[n];a=unit(tail[i]-head[i]);r=Q.from_rotvec(Q.from_matrix(HR).as_rotvec()*(k+.8)/3.6).as_matrix();c=r@unit(tail0[i]-head0[i]);v=np.cross(c,a);K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);R[i]=(np.eye(3)+K+K@K/(1+c@a))@r
    return np.array(R),head-np.einsum('nij,nj->ni',np.array(R),head0)
# which of my bones takes over what a bone of the found skeleton held
def heir(n):
    n=n.rsplit('_',1)[0]
    if n.startswith('ear.'):return 'ear'+n[4]
    if n.startswith(('jaw','chin','lip.B','tongue','teeth.B')):return 'jaw'
    if n.startswith(('face','nose','lip','cheek','brow','lid','eye','forehead','temple','teeth','spine.011')):return 'head'
    return None
if __name__=='__main__':
    import sys;np.savez(sys.argv[1],names=np.array(names),head=head0,tail=tail0,skin=[n not in('bell','collar','earR','earL') for n in names]);print(len(names),'bones')
