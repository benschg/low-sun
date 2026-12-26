# the mannequin of man.py with bones: it stands on a board, folds up and pushes. clips come from clips.mjs
import re as _r
s_=open('/home/claude/k2/man.py').read()
a_="b=V.astype(np.float32);setf('rest',b)";assert a_ in s_
s_=s_.replace(a_,'''dk=lambda u,v:[.118*np.sign(np.cos(T2*u))*np.abs(np.cos(T2*u))**.35*np.clip(1-np.abs((v-.5)*2)**10,0,1)**.5+1e-4*u,-.47+.94*v,.108+.009*np.sin(T2*u)]
grid('deck',[(dk,48,120)])
for nm,x,y in(('wheel_fl',-.095,.31),('wheel_fr',.095,.31),('wheel_bl',-.095,-.31),('wheel_br',.095,-.31)):
    grid(nm,[((lambda x,y:(lambda u,v:[x+(v-.5)*.05,y+.036*np.cos(T2*u)*np.clip(1.15-np.abs(v-.5)*2,0,.9)/.9,.036+.036*np.sin(T2*u)*np.clip(1.15-np.abs(v-.5)*2,0,.9)/.9]))(x,y),30,30)])
# what follows which bone
B_=R['meta']['bones'];ib=lambda n:B_.index(n);BI=np.zeros((NV,4),np.uint8);BW=np.zeros((NV,4),np.uint8)
def skin(part,chain,key):
    # chain: bones in order with the place where one goes over into the next: [(bone,None),(bone,at,width)...]; key: number along the limb for each vertex
    q=Pp[part];o,n=q['off'],q['n'];k=key(V[o:o+n]);Wt=np.zeros((n,len(chain)));Wt[:,0]=1
    for i,c in enumerate(chain[1:],1):
        t=np.clip((k-c[1])/c[2]+.5,0,1);t=t*t*(3-2*t);Wt[:,:i]*=(1-t)[:,None];Wt[:,i]=t
    return Wt,[c[0] for c in chain]
def lay(part,Wt,names,mask=None):
    q=Pp[part];o,n=q['off'],q['n'];ord_=np.argsort(-Wt,1)[:,:4];w=np.take_along_axis(Wt,ord_,1);w/=w.sum(1,keepdims=True)+1e-9;r=np.round(w*255).astype(int);r[:,0]+=255-r.sum(1);ids=np.array([ib(x) for x in names],np.uint8)[ord_]
    if ids.shape[1]<4:p_=4-ids.shape[1];ids=np.pad(ids,((0,0),(0,p_)));r=np.pad(r,((0,0),(0,p_)))
    m=np.ones(n,bool) if mask is None else mask;BI[o:o+n][m]=ids[m];BW[o:o+n][m]=r[m]
left=lambda p:V[Pp[p]['off']:Pp[p]['off']+Pp[p]['n'],0]>0
for sd,sg in(('l',1),('r',-1)):
    L=lambda p:left(p) if sg>0 else ~left(p)
    Wt,nm=skin('pants',[('pelvis',),('thigh_'+sd,-.93,.12),('calf_'+sd,-.51,.14)],lambda v:-v[:,2]);lay('pants',Wt,nm,L('pants'))
    Wt,nm=skin('shoes',[('foot_'+sd,),('ball_'+sd,.15,.05)],lambda v:-v[:,1]);lay('shoes',Wt,nm,L('shoes'))
    Wt,nm=skin('arms',[('upperarm_'+sd,),('lowerarm_'+sd,-1.175,.06)],lambda v:-v[:,2]);lay('arms',Wt,nm,L('arms'))
    Wt,nm=skin('gloves',[('hand_'+sd,)],lambda v:v[:,2]);lay('gloves',Wt,nm,L('gloves'));Wt,nm=skin('puck_'+sd,[('hand_'+sd,)],lambda v:v[:,2]);lay('puck_'+sd,Wt,nm)
Wt,nm=skin('shirt',[('pelvis',),('spine_01',.98,.10),('spine_02',1.06,.08),('spine_03',1.13,.08)],lambda v:v[:,2]);lay('shirt',Wt,nm)
q_=Pp['shirt'];X_=V[q_['off']:q_['off']+q_['n']]
for sd,sg in(('l',1),('r',-1)):
    k=np.arange(q_['n'])>=90*110;m=k&(X_[:,0]*sg>0);t=np.clip((np.abs(X_[:,0])-.15)/.06,0,1);Wt=np.c_[1-t,t];lay('shirt',Wt,['spine_03','upperarm_'+sd],m)
for pt,bn in(('helmet','head'),('skin','neck_01'),('deck','deck'),('wheel_fl','wheel_fl'),('wheel_fr','wheel_fr'),('wheel_bl','wheel_bl'),('wheel_br','wheel_br')):lay(pt,np.ones((Pp[pt]['n'],1)),[bn])
'''+a_)
c_="bw_=np.zeros((NV,4),np.uint8);bw_[:,0]=255;raw[R['bw']['off']:R['bw']['off']+NV*4]=bw_.ravel()";assert c_ in s_
s_=s_.replace(c_,"BW[BW.sum(1)==0,0]=255;raw[R['bw']['off']:R['bw']['off']+NV*4]=BW.ravel();raw[R['bi']['off']:R['bi']['off']+NV*4]=BI.ravel()")
d_="q=np.zeros((R['boneQ']['len']//16,4));q[:,0]=1;setf('boneQ',q)";assert d_ in s_
s_=s_.replace(d_,"setf('boneQ',np.fromfile('/tmp/man_q.f32',np.float32));setf('boneT',np.fromfile('/tmp/man_t.f32',np.float32))")
exec(s_)
