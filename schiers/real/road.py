from load import *;from wtrace import P;OLD=np.load('/home/claude/k/real_bak/line.npz')
from scipy.ndimage import gaussian_filter1d as G1,distance_transform_edt as EDT
import json
c=cv2.imread('cad.png')[...,::-1].astype(int)
sp=c.max(2)-c.min(2);gray=(sp<14)&(c.mean(2)>205)&(c.mean(2)<236)
# lines and letters drawn over the road belong to it if road lies on both sides
g=gray.astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
x0,y0,_=0,0,0
T14=np.load('t14.npy')
def h14(e,n):
    e=np.asarray(e,float);n=np.asarray(n,float);y=(e-2.6e6)/1e6;x=(n-1.2e6)/1e6
    l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3;p=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    lon=l*100/36;lat=np.radians(p*100/36);k=2**14;X=((lon+180)/360*k-8635)*512-.5;Y=((1-np.arcsinh(np.tan(lat))/math.pi)/2*k-5765)*512-.5
    return cv2.remap(T14,X.astype(np.float32).reshape(-1,1),Y.astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR).ravel()
p=np.array(P);ds=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];S=np.arange(0,ds[-1],1.);Q=np.c_[np.interp(S,ds,p[:,0]),np.interp(S,ds,p[:,1])]
for it in range(4):
    t=np.gradient(G1(Q,3,axis=0),axis=0);t/=np.hypot(*t.T)[:,None];n=np.c_[t[:,1],-t[:,0]]   # to the right
    u=np.arange(-9,9.01,.25);E=Q[:,None]+n[:,None]*u[None,:,None];X=((E[...,0]-E0)*2).round().astype(int).clip(0,W-1);Y=((top-E[...,1])*2).round().astype(int).clip(0,H-1);m=g[Y,X]
    off=np.full(len(Q),np.nan);wd=off.copy()
    for i in range(len(Q)):
        r=m[i];k=np.flatnonzero(r)
        if not len(k):continue
        j=k[np.argmin(abs(u[k]))]
        if abs(u[j])>5:continue
        a=b=j
        while a>0 and r[a-1]:a-=1
        while b<len(r)-1 and r[b+1]:b+=1
        w=u[b]-u[a]+.5
        if w<7.5:off[i]=(u[a]+u[b])/2;wd[i]=w
    ok=~np.isnan(off);print(it,'found',ok.mean(),'off',np.nanpercentile(abs(off),[50,90,99]))
    o=np.interp(S[:len(Q)],S[:len(Q)][ok],off[ok]);med=np.array([np.median(o[max(0,i-6):i+7]) for i in range(len(o))]);o=G1(med,4)
    Q=Q+n*o[:,None];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];S2=np.arange(0,d[-1],1.);Q=np.c_[np.interp(S2,d,Q[:,0]),np.interp(S2,d,Q[:,1])];wd_=np.interp(S2,d[ok],wd[ok]);S=S2
wm=np.array([np.percentile(wd_[max(0,i-12):i+13],35) for i in range(len(wd_))]);wm=G1(wm,10);z=h14(*Q.T)
# down to where the surveyed line of before begins
o=OLD['Q'];d=np.hypot(*(Q-o[0]).T);c=int(np.argmin(d));print('meets',c,d[c]);e=Q[c]-o[0];Q=Q[:c];w=np.clip((np.arange(len(Q))-len(Q)+40)/40,0,1)[:,None];tt=o[0]-Q[-1];Q=Q-w*(e)
wm=wm[:len(Q)];gap=np.hypot(*(o[0]-Q[-1]));TR=0;Q=Q[TR:];wm=wm[TR:];SH=len(Q);print('gap',gap,'shift',SH)
# the fork above Castanna is a sharp corner on the map: here the road swings through it, wide enough for a board
_c=int(np.argmin(np.hypot(*(Q[:2300]-[2775314,1200737]).T)));_a,_b=_c-27,_c+29;_p=Q[_a];_q=Q[_b];_u=Q[_a]-Q[_a-8];_v=Q[_b+8]-Q[_b];_u/=np.hypot(*_u);_v/=np.hypot(*_v);_k=np.linspace(0,1,400)[:,None];_L=48.
V_=(2*_k**3-3*_k**2+1)*_p+(_k**3-2*_k**2+_k)*_u*_L+(-2*_k**3+3*_k**2)*_q+(_k**3-_k**2)*_v*_L
wm=wm[:len(Q)];wq=np.r_[wm[:_a],np.full(len(V_)-2,3.0),wm[_b:]];Q=np.r_[Q[:_a],V_[1:-1],Q[_b:]];_d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];_n=int(round(_d[-1]));_s=np.linspace(0,_d[-1],_n+1);wm=np.interp(_s,_d,wq);Q=np.c_[np.interp(_s,_d,Q[:,0]),np.interp(_s,_d,Q[:,1])];SH=len(Q)
_g=np.gradient(G1(Q[_a-5:_b+6],2,axis=0),axis=0);_h=np.unwrap(np.arctan2(_g[:,0],_g[:,1]));print('corner',_c,'tightest %.1f'%(1/abs(np.diff(_h)).max()),'shift',SH)
Q=np.r_[Q,o];z=np.r_[h14(*Q[:SH].T),OLD['z']];W_=np.r_[wm[:SH],OLD['w']];np.savez('line.npz',Q=Q,w=W_,z=z,shift=SH)
# under the railway the map shows no road: its middle there, taken between the two walls
im0=Q[7225+SH-665:7345+SH-665];X0_=int(min((e-E0)*2 for e,n in im0))-50;Y0_=int(min((top-n)*2 for e,n in im0))-40
S_=SH-665
if 1:
    BR=[(455,193),(427,222),(404,260),(384,300),(364,348)];V=np.array([[E0+(X0_+x/4)/2,top-(Y0_+y/4)/2] for x,y in BR]);A=Q[7236+S_:7251+S_:3];B=Q[7289+S_:7304+S_:3];C_=np.r_[A,V,B]
    from scipy.interpolate import CubicSpline
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(C_,axis=0).T))];cs=CubicSpline(d,C_);k0=7236+S_;k1=7301+S_;Q[k0:k1+1]=G1(np.r_[Q[k0-20:k0],cs(np.linspace(0,d[-1],k1-k0+1)),Q[k1+1:k1+21]],2,axis=0)[20:-20];z[k0:k1+1]=h14(*Q[k0:k1+1].T);np.savez('line.npz',Q=Q,w=W_,z=z,shift=SH)
    print('under the railway',z[7240+S_:7310+S_:5].round(1))
for i in range(0,60,40):print(i,Q[i].round(0),'w %.1f'%W_[i],'z %.1f'%z[i])
