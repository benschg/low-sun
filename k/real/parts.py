# every building as one or more upright boxes: the largest rectangle that fits its outline, then what is left of it
from load import *;import json
from matplotlib.path import Path as MP
B=json.load(open('b1.json'));O=[];st=[]
def bar(M):  # largest rectangle of ones
    h=np.zeros(M.shape[1]+1,int);b=(0,0,0,0,0)
    for y in range(M.shape[0]):
        h[:-1]=np.where(M[y],h[:-1]+1,0);s=[]
        for x in range(len(h)):
            k=x
            while s and s[-1][1]>=h[x]:
                k,q=s.pop();a=q*(x-k)
                if a>b[0]:b=(a,k,y-q+1,x,y+1)
            s.append((k,h[x]))
    return b
for b in B:
    P=np.array(b['poly']);C=np.float32(P-P[0]);(cx,cy),(w,h),an=cv2.minAreaRect(C);t=math.radians(an);ux=np.array([math.cos(t),math.sin(t)]);uy=np.array([-ux[1],ux[0]]);S=.25
    nx,ny=int(w/S)+1,int(h/S)+1;xx,yy=np.meshgrid((np.arange(nx)+.5)*S-w/2,(np.arange(ny)+.5)*S-h/2);pts=np.array([cx,cy])+xx.ravel()[:,None]*ux+yy.ravel()[:,None]*uy;M=MP(C).contains_points(pts).reshape(xx.shape);tot=M.sum();parts=[]
    for k in range(4):
        a,x0,y0,x1,y1=bar(M)
        if a*S*S<(8 if k else 5) or k and(min(x1-x0,y1-y0)*S<2.2):break
        if k and a<tot*.05:break
        m=[(x0+x1)*S/2-w/2,(y0+y1)*S/2-h/2];c=np.array([cx,cy])+m[0]*ux+m[1]*uy+P[0];parts.append([round(float(c[0]),2),round(float(c[1]),2),round((x1-x0)*S,2),round((y1-y0)*S,2)]);M[y0:y1,x0:x1]=False
    if not parts:continue
    O.append(dict(p=parts,t=t,d=b['d'],s=b['s'],g=b['g'],roof=b['roof'],area=b['area']));st.append(sum(p[2]*p[3] for p in parts)/b['area'])
json.dump(O,open('houses.json','w'));print(len(O),'covered',np.percentile(st,[5,50,95]).round(2),'parts',sum(len(o['p']) for o in O))
