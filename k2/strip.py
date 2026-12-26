import json,sys,math
try:import cairocffi as cairo
except ImportError:import cairo
pics=json.load(open(sys.argv[1]));out=sys.argv[2];cols=int(sys.argv[3]) if len(sys.argv)>3 else 11;views=sys.argv[4].split(',') if len(sys.argv)>4 else ['side','rear'];pick=sys.argv[5] if len(sys.argv)>5 else ''
if pick:a,b=map(int,pick.split(':'));pics=pics[a:b]
S=118;CW,CH=int(1.62*S),int(1.98*S)
rows=-(-len(pics)//cols);W=cols*CW;H=rows*len(views)*CH
sf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H);c=cairo.Context(sf);c.set_source_rgb(.93,.94,.95);c.paint()
B=[('pelvis','spine_02',.135,'t'),('spine_02','spine_03',.13,'t'),('spine_03','neck_01',.135,'t'),('neck_01','head',.06,'s'),('head','crest',.115,'h'),('head','nose',.05,'s'),
 ('clavicle_l','upperarm_l',.07,'t'),('upperarm_l','lowerarm_l',.052,'al'),('lowerarm_l','hand_l',.042,'al'),('hand_l','tip_l',.042,'g'),('clavicle_r','upperarm_r',.07,'t'),('upperarm_r','lowerarm_r',.052,'ar'),('lowerarm_r','hand_r',.042,'ar'),('hand_r','tip_r',.042,'g'),
 ('pelvis','thigh_l',.11,'t'),('pelvis','thigh_r',.11,'t'),('thigh_l','calf_l',.085,'ll'),('calf_l','foot_l',.062,'ll'),('thigh_r','calf_r',.085,'lr'),('calf_r','foot_r',.062,'lr'),
 ('heel_l','ball_l',.043,'fl'),('foot_l','ball_l',.045,'fl'),('ball_l','toe_l',.035,'fl'),('heel_r','ball_r',.043,'fr'),('foot_r','ball_r',.045,'fr'),('ball_r','toe_r',.035,'fr')]
C={'t':(.36,.40,.48),'s':(.86,.68,.55),'h':(.85,.20,.16),'al':(.55,.62,.72),'ar':(.93,.72,.40),'g':(.2,.2,.22),'ll':(.25,.42,.72),'lr':(.90,.50,.13),'fl':(.13,.26,.5),'fr':(.62,.30,.05)}
def proj(v):
    if v=='side':return lambda p:(p[1],p[2],-p[0])        # from the right: ahead is to the right, right is nearer
    if v=='left':return lambda p:(-p[1],p[2],p[0])
    if v=='rear':return lambda p:(p[0],p[2],p[1])         # from behind, ahead is farther
    if v=='front':return lambda p:(-p[0],p[2],-p[1])
    if v=='top':return lambda p:(p[1],p[0]*-1+.8,-p[2])
    a=math.radians(38);e=math.radians(12)                  # from behind on the right, a little from above
    def f(p):
        x=p[0]*math.cos(a)+p[1]*math.sin(a);d=p[1]*math.cos(a)-p[0]*math.sin(a);return(x,p[2]*math.cos(e)+d*math.sin(e)*.8,d*math.cos(e)-p[2]*math.sin(e))
    return f
def cap(P,Q,r,col,k):
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for w,m in((2*r+.012,.0),(2*r,1),(1.1*r,1.18)):
        c.set_line_width(w*S);q=[min(1,x*m*k) for x in col] if m else (.08,.09,.10);c.set_source_rgb(*q);c.move_to(*P);c.line_to(Q[0]+.01,Q[1]);c.stroke()
for i,f in enumerate(pics):
    for vi,v in enumerate(views):
        x0=(i%cols)*CW;y0=(i//cols*len(views)+vi)*CH;pr=proj(v);c.save();c.rectangle(x0,y0,CW,CH);c.clip()
        ox=x0+CW*(.5 if v!='side' else .5);oy=y0+CH-.16*S;to=lambda p:(ox+pr(p)[0]*S,oy-pr(p)[1]*S)
        z=.035
        # road with a mark every half metre that stays where it is on the road
        c.set_source_rgb(.55,.57,.6)
        for m in range(-6,7):
            y=m*.25-(f['s']%.25);c.set_line_width(1.6 if round((y+f['s'])/.25)%2 else 3);a=to((-.5,y,0));b=to((.5,y,0))
            if v=='side':a=(a[0],oy+2);b=(a[0],oy+9)
            c.move_to(*a);c.line_to(*b);c.stroke()
        if v=='side':c.set_line_width(2);c.move_to(x0,oy+1);c.line_to(x0+CW,oy+1);c.stroke()
        its=[]
        # the board: a slab and four wheels
        deck=[(-.12,-.46),(-.12,.46),(.12,.46),(.12,-.46)]
        its.append((pr((0,0,.10))[2]+(.02 if v!='top' else .3),'deck'))
        for a,b,r,k in B:
            A,Bb=f['p'][a],f['p'][b];d=(pr(A)[2]+pr(Bb)[2])/2;its.append((d,(A,Bb,r,k)))
        for d,q in sorted(its,key=lambda t:-t[0]):
            if q=='deck':
                for wx in(-.1,.1):
                    for wy in(-.31,.31):cap(to((wx-.02,wy,.036)),to((wx+.02,wy,.036)),.034,(.95,.93,.85),1)
                for zz,co in((.100,(.30,.2,.12)),(.113,(.16,.16,.17))):
                    c.new_path();[c.line_to(*to((x,y,zz))) for x,y in deck];c.close_path();c.set_source_rgb(*co);c.fill_preserve();c.set_line_width(.018*S);c.stroke()
            else:A,Bb,r,k=q;cap(to(A),to(Bb),r,C[k],1-.10*max(-1,min(1,d/.3)))
        c.restore()
        if vi==0:
            k=f['k'];c.set_source_rgb(.1,.1,.12);c.select_font_face('DejaVu Sans');c.set_font_size(11);c.move_to(x0+5,y0+13);c.show_text(f"{i} t {f['t']:.2f} "+(('road' if k['road'] else 'air')+f" {k['x']:.2f} i{k['i']:.2f} o{k['o']:.2f}" if k else 'rides'))
    c.set_source_rgb(.8,.8,.82);c.set_line_width(1);c.rectangle((i%cols)*CW+.5,(i//cols*len(views))*CH+.5,CW,CH*len(views));c.stroke()
sf.write_to_png(out);print(W,H)
