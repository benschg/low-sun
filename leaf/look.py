import sys;sys.argv=['x'];src=open('/home/claude/leaf/sheet.py').read();exec(src.split("shots=[]")[0])
L=nrm(np.array([-.72,.45,.42]));o=[]
for name,wide,high in(('A',6.6,14.2),('A1',6.6,14.2),('B',3.8,7.2),('B1',3.8,7.2)):
    w=440;h=int(w*high/wide/2);col,n,ao,A=view(name if name in'AB' else name,0.4,wide,high,w,h,3);lum=(ao*1.35).clip(.12,1)[...,None]*(np.array([.55,.68,.95])*(.6+.4*n[...,1:2]))+np.maximum(n@L*.85+.15,0)[...,None]*np.array([2.6,2.1,1.4])*(.22+.78*ao[...,None]);p=((col/255)**2.2*lum*2.6);p=np.clip(p/(1+p*.35),0,1)**(1/2.2)*255
    sk=np.array([150,185,225.]);o.append(Image.fromarray((p*A[...,None]+sk*(1-A[...,None])).clip(0,255).astype(np.uint8)))
H=max(i.size[1] for i in o);W=Image.new('RGB',(sum(i.size[0] for i in o),H),(150,185,225));x=0
for i in o:W.paste(i,(x,H-i.size[1]));x+=i.size[0]
W.save('/tmp/look.png');print(W.size)
