# The rider's bare foot, as measured on the body of branch rider (body_strong, slim and heavy differ by 3 mm at most) in the axes of kit.py, through FIT of load.mjs. The underside is at z .019
import numpy as np
from kit import curve,sdpoly,smax,sstep
FOOT=curve(np.array([(3,0),(8,17),(20,28),(40,35),(70,39),(110,41),(150,48),(190,52),(215,51),(240,46),(262,35),(280,17),(292,-5),(296,-26),(291,-44),(278,-54),(255,-57),(228,-58),(190,-55),(150,-45),(110,-39),(70,-35),(40,-32),(20,-25),(8,-14)])/1e3,8)
def wider(d):                          # the same outline, d metres further out
    e=np.roll(FOOT,-1,0)-np.roll(FOOT,1,0);n=np.stack([e[:,1],-e[:,0]],1);n/=np.linalg.norm(n,axis=1,keepdims=True)
    if (n*(FOOT-FOOT.mean(0))).sum()<0:n=-n
    return FOOT+n*d
