# draws contacts.json over the course pulled straight, to check it. python3 contacts_draw.py out=x n=11,12,...   (numbers of the list, or s=... places)
import json,cv2,numpy as np,sys
import zoom as Z
a=Z.a;J=json.load(open('/home/claude/streets/k2/j/contacts.json'))['list'];S=[float(x) for x in a['s'].split(',')] if 's' in a else [sum(J[int(n)-1]['s'])/2 for n in a['n'].split(',')]
def pane(s,src):
    I=Z.pane(s,src);px=lambda u,q:(int(round((Z.W+u)*Z.k*8)),int(round((s+Z.L/2-q)*Z.k*8)))
    for c in J:
        if c['s'][1]<s-Z.L/2-30 or c['s'][0]>s+Z.L/2+30:continue
        col=(0,140,255) if c['surf']=='gravel' else (200,0,120)
        if 'poly' in c:cv2.polylines(I,[np.int32([px(*p) for p in c['poly']])],True,col,2,cv2.LINE_AA,3)
        for r in c.get('photo',[]):cv2.rectangle(I,tuple(v//8 for v in px(r[2],r[1])),tuple(v//8 for v in px(r[3],r[0])),(0,200,0),1)
        o=1 if c['side']=='R' else -1;x=px(o*23.3,0)[0]//8;cv2.line(I,(x,px(0,c['s'][0])[1]//8),(x,px(0,c['s'][1])[1]//8),col,4);cv2.putText(I,str(c['n']),(x-(18 if o>0 else -4),px(0,sum(c['s'])/2)[1]//8),0,.45,(0,0,0),2,cv2.LINE_AA)
    return I
O=[np.hstack([pane(s,'cad'),pane(s,'air')]) for s in S]
while len(O)%2:O.append(np.full_like(O[0],255))
cv2.imwrite('/home/claude/streets/out/'+a.get('out','cd')+'.jpg',np.vstack([np.hstack(O[i:i+2]) for i in range(0,len(O),2)]),[1,88])
