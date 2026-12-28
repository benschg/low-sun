# the lakes: how high the water stands, where its shore runs, how deep it is: ROAD=filisur python3 lakes.py. ten seconds
# the ground model has the water of a lake as a perfectly even plate, so the shore can be read off it to half a metre. where it has none (small ponds) the outline of the topographic model counts, and the lower quarter of the heights along it. how deep a lake is nobody has measured: near the shore it goes by the distance, farther out by the picture, dark is deep and pale is a shallow with sand. this is guessed
# lakes.json: one entry a lake: e, n the top left corner of its grid, w, h its cells of one metre, level metres above the sea, at where its numbers begin in lakes.i16, area, name, s and d the nearest metre of the road and how far off it is
# lakes.i16: whole numbers. below zero: how deep it is there, centimetres. above: how far the shore is, centimetres. between the two it runs through zero without a step
import sys
from way import *
from scipy.ndimage import gaussian_filter as GF,distance_transform_edt as EDT,label
G=heights('ground');A=air();sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lake(name,l,at,RIM=24):
    e0,n0=np.floor(l.min(0)-RIM);e1,n1=np.ceil(l.max(0)+RIM);w,h=int(e1-e0),int(n1-n0);x0=int((e0-E0)*2);y0=int((TOP-n1)*2)
    if x0<0 or y0<0 or x0+2*w>W or y0+2*h>H:g=None
    else:g=np.array(G[y0:y0+2*h,x0:x0+2*w]);g=None if not np.isfinite(g).all() else g
    P=np.zeros((2*h,2*w),np.uint8);cv2.fillPoly(P,[np.int32(np.round(np.c_[(l[:,0]-e0)*2-.5,(n1-l[:,1])*2-.5]))],1);src='map'
    if g is None:   # no fine heights there
        z=[]
        for a in even(l,3.):
            i,j=int((a[0]-X0)/2.5),int((a[1]-Y0)/2.5);z.append(NEAR[min(NEAR.shape[0]-1,max(0,j)),min(NEAR.shape[1]-1,max(0,i))])
        level=float(np.percentile(z,25))
    else:
        q=g[P>0];v,c=np.unique(np.round(q,2),return_counts=True);k=int(c.argmax())
        if c[k]>.35*len(q):
            level=float(v[k]);m=(abs(g-level)<.012)&(cv2.dilate(P,np.ones((25,25),np.uint8))>0);lab,n=label(m);s=np.bincount(lab[P>0].ravel(),minlength=n+1);s[0]=0;P=(lab==s.argmax()).astype(np.uint8);P=cv2.morphologyEx(cv2.morphologyEx(P,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));src='laser'
        else:
            rim=cv2.dilate(P,np.ones((3,3),np.uint8))-P;level=float(np.percentile(g[rim>0],25))
    sd=(EDT(1-P)-EDT(P))/2;sd=GF(sd,1.2)                                               # metres to the shore, minus: in the water
    dep=.10+.20*np.maximum(-sd,0)**.92;area=float(P.sum()/4);big=area>4000
    if big and g is not None:
        a=np.array(A[y0:y0+2*h,x0:x0+2*w]).astype(np.float32)/255;a=a**2.2;L=GF(a@np.float32([.3,.5,.2]),2.);blue=GF(a[...,2],3)/np.maximum(GF(a[...,1],3),1e-4);wet=P>0;lo,hi=np.percentile(L[wet],[12,96]);t=np.clip((hi-L)/(hi-lo),0,1);t=GF(t,3.)
        # the open water is two to four metres deep, less over pale ground; where it is darkest and more blue than green lies the hole
        # what lies in the shade of the wood on the southern shore is dark too, and no deeper for it: there the distance has the say
        hole=sst(1.30,1.62,blue)*sst(.80,.97,t)*sst(5,14,-sd);hole=GF(hole,4.);dep=np.minimum(dep,3.3)*(.30+.85*t)+7.0*hole;dep=np.where(-sd<4,(.10+.20*np.maximum(-sd,0)**.92)*(.5+.5*t),dep);dep=GF(dep,2.5)
        print(name,'deepest %.1f m, mean %.1f m'%(dep[wet].max(),dep[wet].mean()))
    else:dep=np.minimum(dep,.5+.25*math.sqrt(area)/4)
    dep=np.where(sd<0,np.maximum(dep*sst(0,1.2,-sd),.0),0);v=np.where(sd<0,-dep*100,np.minimum(sd,60)*100);v=v.reshape(h,2,w,2).mean((1,3)).round().clip(-3e4,3e4).astype(np.int16);d,s=TW.query(l);k=int(d.argmin())
    return dict(name=name,e=int(e0),n=int(n1),w=w,h=h,level=round(level,2),at=at,area=round(area),src=src,s=int(s[k]),d=round(float(d[k])),x=[round(float(v_),1) for v_ in l.mean(0)]),v
if __name__=='__main__':
    NEAR=np.fromfile(HERE+'near.f32',np.float32).reshape(round(BH/2.5),round(BW/2.5));O=[];V=[];at=0
    for k,n,l in tm('water'):
        if k!=101 or len(l)<4 or TW.query(l)[0].min()>1500:continue
        o,v=lake(n or '',l,at)
        if o['area']<60:continue
        O.append(o);V.append(v.ravel());at+=v.size
    json.dump(O,open(HERE+'lakes.json','w'),indent=0,ensure_ascii=False);np.concatenate(V).tofile(HERE+'lakes.i16')
    for o in sorted(O,key=lambda o:o['d']):print(o['name'],'metre',o['s'],o['d'],'m off,',o['area'],'m2, level',o['level'],o['src'],o['w'],'x',o['h'])
    print(at*2//1000,'kB')
