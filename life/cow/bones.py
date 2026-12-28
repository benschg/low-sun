# bones: name, parent, start, end (resting mesh), and whether the skin is weighted to it by heat. python bones.py out.npz
import numpy as np,sys
from shape import *
from parts import CB,CT,BELL
J=[('hips',None,(0,-.66,1.27),(0,-.40,1.30),1),('loin','hips',(0,-.40,1.30),(0,-.10,1.27),1),('back','loin',(0,-.10,1.27),(0,.18,1.26),1),('chest','back',(0,.18,1.26),(0,.52,1.20),1),
 ('neck1','chest',(0,.52,1.20),(0,.70,1.245),1),('neck2','neck1',(0,.70,1.245),(0,.86,1.315),1),('neck3','neck2',(0,.86,1.315),(0,1.00,1.40),1),('head','neck3',(0,1.00,1.40),H(.42,-.045,0),1),('jaw','head',H(.10,-.13,0),H(.46,-.10,0),1),
 ('belly','back',(0,.10,.80),(0,-.30,.80),1),('udder','hips',(0,-.62,.80),(0,-.60,.58),1),
 ('tail1','hips',(0,-.78,1.345),(0,-.925,1.24),1),('tail2','tail1',(0,-.925,1.24),(0,-.958,1.05),1),('tail3','tail2',(0,-.958,1.05),(0,-.964,.84),1),('tail4','tail3',(0,-.964,.84),(0,-.962,.62),1),('tail5','tail4',(0,-.962,.62),(0,-.953,.30),1),('bell','neck2',BELL,BELL-np.array([0,0,.2]),0)]
for s,q in(('R',1),('L',-1)): # x > 0 is its right
    m=np.array([q,1,1]);e=EAR0*m
    J+=[('ear'+s,'head',e-ES*m*.01,e+ES*m*.18,0),
     ('blade'+s,'chest',np.array([.105,.38,1.30])*m,np.array([.165,.60,.97])*m,1),('arm'+s,'blade'+s,np.array([.165,.60,.97])*m,np.array([.186,.425,.80])*m,1),('forearm'+s,'arm'+s,np.array([.186,.425,.80])*m,np.array([.172,.464,.40])*m,1),('shank'+s,'forearm'+s,np.array([.172,.464,.40])*m,np.array([.172,.462,.138])*m,1),('hoof'+s,'shank'+s,np.array([.172,.462,.138])*m,np.array([.172,.52,.03])*m,1),
     ('thigh'+s,'hips',np.array([.205,-.63,1.12])*m,np.array([.235,-.42,.84])*m,1),('gaskin'+s,'thigh'+s,np.array([.235,-.42,.84])*m,np.array([.190,-.80,.525])*m,1),('hock'+s,'gaskin'+s,np.array([.190,-.80,.525])*m,np.array([.187,-.815,.137])*m,1),('foot'+s,'hock'+s,np.array([.187,-.815,.137])*m,np.array([.187,-.76,.03])*m,1)]
names=[j[0] for j in J];parent=[names.index(j[1]) if j[1] else -1 for j in J];head=np.array([j[2] for j in J],float);tail=np.array([j[3] for j in J],float)
if __name__=='__main__':np.savez(sys.argv[1],names=np.array(names),parent=parent,head=head,tail=tail,skin=[j[4] for j in J]);print(len(names),'bones')
