# everything that stands and lies round the road, drawn over the aerial picture, to see whether it is where it should be: python3 check.py out.jpg <metre or E,N> <half the width in metres> <pixels a metre> [bare] [only=houses,trees,...]
# houses: white outline, blue their boxes, red the ridge. trees: yellow leafy, red spruce, pink filled in. bushes: orange green alder and other leafy scrub, light red young spruce, yellow-green low growth. streets and yards: pink, of gravel yellow, water and stream beds: blue, railway: violet, streams: light blue lines. things: magenta. the course: cyan
# python3 check.py strips <folder> <from> <to> [half=45] [bare] [skip=trees,...]: the road pulled straight, 240 m a row from left to right, three rows a picture. what lies to the left of the rider is above
import sys
from way import *
def base(e,n,r,k):   # the picture under it: a fifth of a metre near the road, half a metre within 300 m, a metre beyond
    m=int(2*r*k);x=e-r+(np.arange(m)+.5)/k;y=n+r-(np.arange(m)+.5)/k;X,Y=np.meshgrid(x,y);o=cv2.remap(np.array(pic()[max(0,int(Y1-n-r)-2):int(Y1-n+r)+3,max(0,int(e-r-X0)-2):int(e+r-X0)+3]),np.float32(X-X0-max(0,int(e-r-X0)-2)-.5),np.float32(Y1-Y-max(0,int(Y1-n-r)-2)-.5),cv2.INTER_CUBIC)
    i0,j0=max(0,int((e-r-E0)*2)-4),max(0,int((TOP-n-r)*2)-4);a=np.array(air()[j0:max(j0,int((TOP-n+r)*2)+5),i0:max(i0,int((e+r-E0)*2)+5)])
    if a.size:q=cv2.remap(a,np.float32((X-E0)*2-i0-.5),np.float32((TOP-Y)*2-j0-.5),cv2.INTER_CUBIC);h=q.astype(int).sum(2)>12;o[h]=q[h]
    if k>=2.5:q=fine(X,Y);h=q.sum(2)>12;o[h]=q[h].clip(0,255)
    return o.astype(np.uint8)
def load_(n):
    f=HERE+n+'.json';return json.load(open(f)) if os.path.exists(f) else []
def draw(a,e,n,r,k,only=None,skip=()):
    b=a.copy();P=lambda q:np.int32(np.round(np.c_[(np.asarray(q,float)[:,0]-e+r)*k,(n+r-np.asarray(q,float)[:,1])*k]*8)).reshape(-1,1,2);say=lambda w:(only is None or w in only) and w not in skip;inb=lambda x,y,m=0:abs(x-e)<r+m and abs(y-n)<r+m;L=lambda q,c,w=1,shut=False:cv2.polylines(b,[P(q)],shut,c,w,cv2.LINE_AA,3);D=lambda q,rr,c,w=-1:cv2.circle(b,tuple(int(v) for v in P([q])[0,0]),int(rr*8),c,w,cv2.LINE_AA,3)
    if say('surf'):
        for q in load_('surf'):
            v=np.array(q['v']);t=np.array(q['t']).reshape(-1,3);c=v[t].mean(1);t=t[(abs(c[:,0]-e)<r+9)&(abs(c[:,1]-n)<r+9)]
            if not len(t):continue
            g=np.array(q.get('g') or [0]*len(v))[t].max(1)>0
            for m_,c_ in((~g,{9:(255,90,255),8:(60,150,255),10:(150,60,255)}[q['kind']]),(g,(255,190,40))):
                if m_.any():f=np.zeros(b.shape[:2],np.uint8);[cv2.fillPoly(f,[P(v[i])],1,cv2.LINE_8,3) for i in t[m_]];b[f>0]=(b[f>0]*.62+np.array(c_)*.38).astype(np.uint8)
    if say('brooks'):
        for q in load_('brooks'):
            v=np.array(q['p'])
            if (abs(v-[e,n]).max(1)<r+60).any():L(v,(130,220,255),max(1,int(q['w']*k*.5)))
    if say('bushes'):
        for t in load_('bushes'):
            if inb(t[0],t[1]):D(t,max(1.5,t[3]*k),[(255,150,0),(255,90,90),(200,220,0)][t[4]],1)
    if say('trees'):
        for t in load_('trees'):
            if inb(t[0],t[1]):D(t,max(1.5,k*.6),(255,0,160) if len(t)==5 else (255,255,0) if t[3] else (255,40,40))
    if say('houses'):
        for h in load_('houses'):
            if not inb(*h['p'][0][:2],40):continue
            L(h['poly'],(255,255,255),1,True)
            for x,y,w,l in h['p']:
                c,s=math.cos(h['t']),-math.sin(h['t']);q=lambda u,v:(x+c*u+s*v,y+s*u-c*v);L([q(-w/2,-l/2),q(w/2,-l/2),q(w/2,l/2),q(-w/2,l/2)],(80,140,255),1,True)
                o=h['r'][h['p'].index([x,y,w,l])] if 'r' in h else None
                if o:g=((0,-l/2),(0,l/2)) if o['along']=='l' else ((-w/2,0),(w/2,0));L([q(*g[0]),q(*g[1])],{'gable':(255,40,40),'pent':(255,160,40),'flat':(255,255,60)}[o['k']],2)
            if h.get('real')==0:D(h['p'][0],1.5*k,(255,0,0),2)
    if say('things'):
        for t in load_('things'):
            q=np.array(t['p'],float).reshape(-1,2)
            if not(abs(q-[e,n]).max(1)<r+30).any():continue
            if len(q)>1:L(q,(255,0,255),2)
            else:D(q[0],max(2,k*.8),(255,0,255),2)
            cv2.putText(b,t['kind'],tuple(int(v/8)+4 for v in P(q[:1])[0,0]),0,.38,(255,160,255),1,cv2.LINE_AA)
    w=WAY[(abs(WAY-[e,n]).max(1)<r+20)];s=np.flatnonzero(abs(WAY-[e,n]).max(1)<r+20)
    if say('way') and len(s):
        for g in np.split(s,np.flatnonzero(np.diff(s)>1)+1):
            for o in(1,-1):L(WAY[g]+RIGHT[g]*(hw(g)*o)[:,None],(0,255,255),1)
        for m in s[s%(50 if r<200 else 100)==0]:
            if inb(*WAY[m]):x,y=P([WAY[m]])[0,0]//8;cv2.putText(b,str(m),(int(x)+4,int(y)),0,.45,(0,0,0),3,cv2.LINE_AA);cv2.putText(b,str(m),(int(x)+4,int(y)),0,.45,(255,255,0),1,cv2.LINE_AA)
    return b
def strip(a,half,k,bare,only,skip):   # 240 m of the road from metre a on
    S=np.arange(a,a+240,1/k);S=S.clip(0,len(WAY)-1.001);i=S.astype(int);t=(S-i)[:,None];C_=WAY[i]*(1-t)+WAY[np.minimum(i+1,len(WAY)-1)]*t;R_=RIGHT[i];U=np.arange(-half,half,1/k);Q=C_[None]+R_[None]*U[:,None,None];c=(Q.reshape(-1,2).min(0)+Q.reshape(-1,2).max(0))/2;r=float((Q.reshape(-1,2).max(0)-Q.reshape(-1,2).min(0)).max()/2+3);k2=min(6.,2600/2/r);I=base(*c,r,k2)
    if not bare:I=draw(I,*c,r,k2,only,skip)
    o=cv2.remap(I,np.float32((Q[...,0]-c[0]+r)*k2-.5),np.float32((c[1]+r-Q[...,1])*k2-.5),cv2.INTER_LINEAR)
    for m in range(int(a)//20*20,int(a)+241,20):
        x=int((m-a)*k)
        if 0<=x<o.shape[1]-9:cv2.line(o,(x,0),(x,14 if m%100 else 30),(255,255,0),2);cv2.putText(o,str(m),(x+4,14),0,.5,(0,0,0),3,cv2.LINE_AA);cv2.putText(o,str(m),(x+4,14),0,.5,(255,255,0),1,cv2.LINE_AA)
    return o
if __name__=='__main__' and sys.argv[1]=='strips':
    a0,a1=int(sys.argv[3]),int(sys.argv[4]);opt=lambda n,d:next((x.split('=')[1] for x in sys.argv if x.startswith(n+'=')),d);h=float(opt('half','45'));k=float(opt('k','7'));n=int(opt('rows','3'));only=opt('only',None);skip=opt('skip','').split(',')
    for a in range(a0,a1,240*n):cv2.imwrite(f'{sys.argv[2]}/s{a:05d}.jpg',np.vstack([np.vstack([strip(b,h,k,'bare' in sys.argv,only and only.split(','),skip),np.full((8,int(240*k),3),255,np.uint8)]) for b in range(a,min(a1,a+240*n),240)])[...,::-1],[1,88])
elif __name__=='__main__':
    out,w,r,k=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]);e,n=map(float,w.split(',')) if ',' in w else WAY[int(w)];only=next((x[5:].split(',') for x in sys.argv if x.startswith('only=')),None);a=base(e,n,r,k);cv2.imwrite(out,(a if 'bare' in sys.argv else draw(a,e,n,r,k,only))[...,::-1],[1,90])
