import json,math,numpy as np,sys
sys.path.insert(0,'/home/claude/schiers/real')
s=open('osrm.raw').read().strip().replace('\\\\\\\\','\\')
def dec(s):
    i=0;a=[0,0];o=[]
    while i<len(s):
        for k in(0,1):
            b=0;r=0
            while 1:
                c=ord(s[i])-63;i+=1;r|=(c&31)<<b;b+=5
                if c<32:break
            a[k]+=~(r>>1) if r&1 else r>>1
        o.append((a[1]/1e6,a[0]/1e6))
    return o
def lv(lon,lat):
    p=(lat*3600-169028.66)/10000;l=(lon*3600-26782.5)/10000
    return 2600072.37+211455.93*l-10938.51*l*p-.36*l*p*p-44.54*l**3,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p**3
P=dec(s);print(len(P),P[0],P[-1]);Q=np.array([lv(*q) for q in P]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];print('length',d[-1]);np.save('osrm.npy',Q)
print(Q.min(0),Q.max(0))
for i in range(0,len(Q),12):print(i,round(d[i]),Q[i].round(0))
