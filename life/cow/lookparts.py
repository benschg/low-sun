import sys,numpy as np
z=np.load(sys.argv[1]);p=np.load(sys.argv[1][:-4]+'_parts.npz');o=dict(P=z['P'],F=z['F'])
C=dict(horn=(.5,.42,.3),eye=(.01,.008,.006),lash=(.02,.02,.02),collar=(.10,.05,.03),buckle=(.6,.42,.15),bell_out=(.45,.30,.12),bell_in=(.1,.07,.04),bell_ring=(.3,.2,.1),clapper=(.1,.1,.1),earhair=(.5,.45,.4),tassel=(.08,.06,.05))
for k in p.files:
    if k[0]=='P':n=k[2:];o['P_'+n]=p[k];o['F_'+n]=p['F_'+n];o['c_'+n]=C.get(n.replace('_m',''),(.36,.31,.27))
np.savez(sys.argv[2],**o)
