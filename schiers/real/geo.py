import json,math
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
L=dec(json.load(open('/home/claude/schiers/real/osrm.json')));P=[lv(*q) for q in L]
