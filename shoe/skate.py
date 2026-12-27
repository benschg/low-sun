# A low, flat skate shoe without any brand: ../.venv/bin/python skate.py [light]     writes skate.glb, skate_pair.glb, skate_view.html
from kit import *
from foot import wider
MAT.update({
 'canvas':('#4f8790',.9),'suede':('#1f4a58',.9),'rust suede':('#b9532b',.9),'black lining':('#1c1c1f',.95),'laces':('#ece6d6',.9),
 'midsole':('#efe9da',.6),'stripe':('#b9532b',.6),'outsole':('#b98a55',.7),'stitch light':('#86aeb3',.8),'stitch rust':('#e0956f',.8),'holes':('#0b0b0c',1.)})
A=np.array
SIDE=np.vstack([curve(A([(.108,.20),(.117,.15),(.130,.122),(.152,.109),(.178,.097),(.205,.085),(.230,.075),(.255,.064),(.275,.053),(.291,.041),(.300,.029),(.303,-.01)]),6,False),
                curve(A([(.010,-.01),(-.001,.025),(-.004,.050),(-.004,.070),(.000,.090),(.003,.110),(.006,.20)]),6,False)])
COLLAR=curve(A([(-.03,.092),(.000,.092),(.020,.087),(.050,.077),(.078,.080),(.103,.097),(.124,.114),(.16,.125)]),6,False)
OUT=wider(.0075);IN=wider(.0050)
def outer(x,y,z):
    side=sdpoly(SIDE,x,z)-.002
    a=sdpoly(IN,x,y)-.0005+.06*np.maximum(z-.035,0)
    q=x-np.clip(x,.043,.20);b=np.hypot(q,y-.001)-.0465
    return smax(side,a+(b-a)*sstep(.05,.115,z),.026)
def cavity(x,y,z):return smax(smax(outer(x,y,z)+.0055,.032-z,.01),x-.140,.02)
def body(x,y,z):
    return smax(smax(outer(x,y,z),z-np.interp(x,COLLAR[:,0],COLLAR[:,1]),.010),-cavity(x,y,z),.005)
if __name__=='__main__':
    V,N,T=surface(body,(-.014,-.070,.012),(.310,.066,.130),.0036 if LIGHT else CELL)   # the wall is thin: coarser than this it tears
    V,N,T,_=clip(V,N,T,.021-V[:,2]);V,T,N=tidy(V,N,T)
    THROAT=.0125;c=lambda *p:curve(A(p),6)
    COUNTER=c((-.03,.071),(.006,.070),(.030,.064),(.050,.050),(.062,.030),(.066,-.01),(-.03,-.01))
    TAB=c((-.03,.120),(.010,.120),(.013,.090),(.014,.060),(.016,.030),(.018,-.01),(-.03,-.01))
    STAY=c((.108,.130),(.101,.098),(.108,.084),(.135,.074),(.165,.062),(.184,.044),(.196,.020),(.200,-.01),(.245,-.01),(.245,.05),(.243,.10),(.180,.14))
    TOE=c((.212,-.01),(.216,.020),(.223,.045),(.229,.070),(.233,.11),(.330,.11),(.330,-.01))
    def fld(pg,v,throat=False):
        f=np.maximum(sdpoly(pg,v[:,0],v[:,2]),.003-cavity(*v.T));return np.maximum(f,THROAT-abs(v[:,1])) if throat else f
    lin=np.minimum(np.interp(V[:,0],COLLAR[:,0],COLLAR[:,1])-.0075-V[:,2],cavity(*V.T)-.003)
    THR=A([(.09,.2),(.112,.092),(.15,.085),(.19,.070),(.228,.060),(.232,.2)])
    lin=np.minimum(lin,np.maximum(sdpoly(THR,V[:,0],V[:,2]),abs(V[:,1])-THROAT-.003))
    for m,f in(('black lining',lin),('canvas',-lin)):a,b,t,_=clip(V,N,T,f);add(m,*tidy(a,b,t))
    panels(V,N,T,[('suede','stitch light',.0014,lambda v:fld(COUNTER,v)),
                  ('rust suede','stitch rust',.0024,lambda v:fld(TAB,v)),
                  ('suede','stitch light',.0016,lambda v:fld(STAY,v,True)),
                  ('suede','stitch light',.0026,lambda v:fld(TOE,v))],cavity,(0,2,3),.032)
    TON=curve(A([(.212,.074),(.182,.087),(.155,.100),(.136,.111),(.124,.122),(.117,.133)]),8,False)
    tongue=strip(TON,.013,.011,.106,.122)
    v,n,t=surface(tongue,(.09,-.036,.058),(.23,.036,.158));add('black lining',v,t,n)
    laces(curve(A([(.137,.118),(.155,.108),(.178,.097),(.200,.087),(.221,.079)]),12,False),6,outer,tongue)
    so=Sole(OUT,.004)
    so.sweep([(-.012,.0275),(-.003,.0282),(.0002,.0276),(.0016,.0258),(.0022,.0230),(.0022,.0055)],'midsole')
    so.sweep([(.0018,.0128),(.0027,.0126),(.0029,.0118),(.0029,.0100),(.0027,.0092),(.0018,.0090)],'stripe')
    so.sweep([(.0018,.0062),(.0028,.0058),(.0030,.0048),(.0030,.0012),(.0022,.0002),(-.004,.0002)],'outsole')
    so.stitches(.0236,.0020,'laces');so.fill(.004,.0002,'outsole',.0012)
    write('skate','skate_pair','skate_view')
