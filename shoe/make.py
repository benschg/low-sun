# A plain high-top shoe without any brand, as GLB. Metres, Y up, toe towards +Z, sole on Y=0.
#   ../.venv/bin/python make.py [light]     writes shoe.glb (right shoe), pair.glb and view.html; light: the same with _light, coarser and without stitches
# Panels are drawn as outlines seen from the side, in the pixels of the reference picture (P).
from kit import *
from foot import wider
MAT.update({ # colour (sRGB), roughness
 'white leather':('#efeeea',.5),'black leather':('#17171a',.42),'yellow suede':('#f2b90f',.88),
 'black lining':('#1c1c1f',.95),'laces':('#121214',.9),'midsole':('#f1eee2',.6),'outsole':('#f2b90f',.7),
 'stitch white':('#d9d6cc',.8),'stitch yellow':('#c48f0c',.8),'stitch black':('#3a3a40',.8),'holes':('#0b0b0c',1.)})

# ---- shape of the upper
FRONT=[(318,40),(322,110),(334,160),(356,205),(392,250),(440,288),(500,326),(556,356),(610,370),(672,373),(728,388),(760,416),(770,452)]
BACK=[(48,520),(29,450),(23,410),(24,340),(33,275),(50,210),(64,150),(70,40)]
SIDE=np.vstack([curve(P(*FRONT),6,False),curve(P(*BACK),6,False)])
COLLAR=curve(P((60,143),(92,143),(150,134),(220,121),(280,114),(340,112)),6,False)
# the sole seen from above: x, y in mm, y>0 is the outer side
OUT=wider(.0075);IN=wider(.0050)       # round the rider's foot (foot.py)
def outer(x,y,z):
    side=sdpoly(SIDE,x,z)-.002
    a=sdpoly(IN,x,y)-.0005+.08*np.maximum(z-.035,0)
    q=x-np.clip(x,.046,.20);b=np.hypot(q,y-.001)-.0455
    plan=a+(b-a)*sstep(.045,.125,z)
    return smax(side,plan,.026)
def cavity(x,y,z):return smax(smax(outer(x,y,z)+.0075,.040-z,.01),x-.150,.02)
def body(x,y,z):
    top=z-np.interp(x,COLLAR[:,0],COLLAR[:,1])
    return smax(smax(outer(x,y,z),top,.010),-cavity(x,y,z),.005)
# ---- upper and its panels
V,N,T=surface(body,(-.014,-.072,.018),(.312,.068,.186))
V,N,T,_=clip(V,N,T,.026-V[:,2]);V,T,N=tidy(V,N,T)
def poly(pts,n=6):return curve(P(*pts),n)
def straight(pts):return P(*pts)
THROAT=.0125
TOP=straight([(-30,246),(68,232),(80,217),(200,170),(312,133),(345,120),(345,20),(-30,20)])
THR=straight([(300,20),(300,150),(330,215),(372,262),(425,305),(490,348),(552,378),(575,350),(560,300),(450,20)])
ANK=curve(P((-30,262),(70,264),(130,274),(188,292),(214,262),(246,238),(290,221),(335,213),(385,208),(385,122),(318,131),(200,170),(80,217),(-30,246)),5)
GAP=poly([(186,294),(212,262),(246,236),(300,212),(330,220),(330,285),(292,268),(240,276)])
HEEL=poly([(-30,276),(58,284),(112,304),(152,336),(182,376),(226,404),(290,418),(360,424),(450,426),(470,500),(300,510),(120,510),(-30,500)])
STAY=poly([(300,120),(296,170),(290,222),(296,268),(330,292),(392,304),(436,322),(446,352),(440,390),(414,475),(480,490),(530,440),(556,405),(566,372),(590,340),(560,290),(440,200),(380,100)])
MUD=poly([(450,500),(450,427),(505,426),(556,420),(610,408),(670,400),(716,393),(742,386),(800,380),(800,500),(650,520)])
def fld(pg,V,throat=False):
    f=np.maximum(sdpoly(pg,V[:,0],V[:,2]),.003-cavity(*V.T))
    return np.where(V[:,0]>.06,np.maximum(f,THROAT-abs(V[:,1])),f) if throat else f      # open at the laces, closed at the back
# name of the material, stitches, thickness, field
PAN=[('yellow suede','stitch yellow',.0016,lambda v:fld(HEEL,v)),
     ('black leather','stitch black',.0022,lambda v:fld(GAP,v)),
     ('yellow suede','stitch yellow',.0020,lambda v:fld(MUD,v)),
     ('black leather','stitch black',.0025,lambda v:fld(STAY,v,True)),
     ('yellow suede','stitch yellow',.0029,lambda v:fld(ANK,v,True))]
lin=np.minimum(sdpoly(TOP,V[:,0],V[:,2]),cavity(*V.T)-.003)
lin=np.minimum(lin,np.maximum(sdpoly(THR,V[:,0],V[:,2]),abs(V[:,1])-THROAT-.003))
for m,f in(('black lining',lin),('white leather',-lin)):a,b,c,_=clip(V,N,T,f);add(m,*tidy(a,b,c))
panels(V,N,T,PAN,cavity,(0,3,4))

# ---- tongue, laces, holes in the toe
TON=curve(P((440,308),(392,268),(352,222),(328,175),(312,130),(296,92)),8,False)
tongue=strip(TON,.013,.013,.135,.165)
v,n,t=surface(tongue,(.07,-.034,.08),(.18,.034,.192));add('black lining',v,t,n)
line=curve(P((332,152),(356,203),(392,248),(440,286),(500,324),(549,351)),12,False)
laces(line,8,outer,tongue)
for i in range(6):
    for j in range(-3,4):
        x=.2255+i*.0068+(.0034 if j%2 else 0)
        if abs(j)==3 and i in(0,5):continue
        p=np.array([[x,j*.0062-.003,.075]])
        for _ in range(25):p[0,2]-=body(*p.T)[0]*.8
        disc(p[0],grad(body,p)[0],.0009,'holes',8)

# ---- sole
so=Sole(OUT)
so.sweep([(-.012,.0315),(-.003,.0322),(.0000,.0318),(.0016,.0302),(.0022,.0275),(.0026,.018),(.0028,.0095),(.0022,.0082)],'midsole')
cut=np.where(np.arange(so.M)%6==0,0 if LIGHT else .0014,0.)
so.sweep([(.0018,.0086),(.0034,.0082),(.0040,.0068),(.0040,.0015),(.0030,.0002),(-.004,.0002)],'outsole',lambda q:cut*(q in(2,3,4)))
so.stitches(.0275,.0022,'stitch white');so.fill(.004,.0002,'outsole',.0016)
write('shoe','pair','view')
