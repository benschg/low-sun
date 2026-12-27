# draws the course over the land register and the aerial picture, side by side: python3 draw.py out.png s[:half width in m[:pixels per metre]] ...   red: the middle, a dot every ten metres; blue: the edges of the asphalt; green: the surveyed middle
from load import *
B=np.load(HERE+'bends.npz');J=json.load(open(HERE+'course.json')) if os.path.exists(HERE+'course.json') else None
C=schiers();S0=2+6*int(B['N0']);SEG=C['SEGS'][:2*int(B['N0'])]+[v for k in B['segs'] for v in(round(float(k)*1e5),0)];P=path(dict(C,SEGS=SEG));E,N=toEN(P['x'],P['y']);HW=np.array(J['hw'] if J else C['HW'])/100;hw=lambda s:np.interp(s/20,range(len(HW)),HW);Q=np.load(HERE+'trace.npz')['Q'];CAD,AIR=cad(),air()
def crop(s,r,f):
    i=int(s*2);e0,n1=E[i]-r,N[i]+r;o=[]
    for im,how in((CAD,cv2.INTER_NEAREST),(AIR,cv2.INTER_CUBIC)):
        M=np.float32([[f/2,0,-(e0-E0)*f],[0,f/2,-(TOP-n1)*f]]);a=cv2.warpAffine(im[...,::-1],M,(int(2*r*f),int(2*r*f)),flags=how,borderValue=(255,255,255));p=lambda a_,b_:(int((a_-e0)*f),int((n1-b_)*f))
        for q in Q:cv2.circle(a,p(*q),1,(0,170,0),-1)
        for k in range(int(max(s-3*r,7600)*2),min(len(E),int((s+4*r)*2))):
            if abs(E[k]-E[i])>r or abs(N[k]-N[i])>r:continue
            h=P['h'][k]-T;w=hw(k/2);cv2.circle(a,p(E[k],N[k]),1,(0,0,255),-1)
            for u in(-w,w):cv2.circle(a,p(E[k]+u*math.cos(h),N[k]-u*math.sin(h)),1,(255,80,0),-1)
            if k%20==0:cv2.circle(a,p(E[k],N[k]),3,(0,0,255),-1);cv2.putText(a,str(k//2),(p(E[k],N[k])[0]+6,p(E[k],N[k])[1]-4),0,.45,(200,0,0) if im is CAD else (0,255,255),1)
        o.append(a)
    return np.hstack(o)
if __name__=='__main__':
    o=[crop(*(float(v) for v in(q.split(':')+['45','8'][len(q.split(':'))-1:])[:3])) for q in sys.argv[2:]];w=max(a.shape[1] for a in o);cv2.imwrite(sys.argv[1],np.vstack([cv2.copyMakeBorder(a,0,6,0,w-a.shape[1],cv2.BORDER_CONSTANT) for a in o]))
