# A sport sandal with three straps and without any brand: ../.venv/bin/python sandal.py [light]     writes sandal.glb, sandal_pair.glb, sandal_view.html
from kit import *
from foot import wider
MAT.update({
 'webbing':('#202226',.9),'rust tab':('#c8602f',.85),'footbed':('#c6a679',.9),'midsole':('#4a4b46',.75),'outsole':('#1b1b1c',.8),
 'stitch webbing':('#7c7f86',.8),'stitch rust':('#f0b08c',.8)})
A=np.array
# the straps lie on the foot: its shape, with a little room
SIDE=np.vstack([curve(A([(.108,.20),(.112,.160),(.120,.131),(.136,.110),(.158,.093),(.178,.080),(.197,.070),(.215,.063),(.235,.058),(.255,.053),(.275,.051),(.290,.042),(.297,.030),(.297,-.02)]),6,False),
                curve(A([(.014,-.02),(.002,.025),(-.004,.050),(-.004,.070),(.000,.086),(.007,.100),(.017,.125),(.018,.20)]),6,False)])
IN=wider(.0015);OUT=wider(.0085)
def last(x,y,z):
    side=sdpoly(SIDE,x,z+.10*np.clip(y,-.06,.06))-.004
    a=sdpoly(IN,x,y)-.003+.10*np.maximum(z-.045,0)
    q=x-np.clip(x,.040,.20);b=np.hypot(q,y-.001)-.0405
    return smax(side,a+(b-a)*sstep(.055,.110,z),.024)
c=lambda *p:curve(A(p),6)
TOE=c((.168,-.02),(.176,.030),(.186,.062),(.194,.12),(.232,.12),(.225,.062),(.214,.030),(.205,-.02))
MIDDLE=c((.070,-.02),(.086,.030),(.108,.066),(.130,.100),(.146,.16),(.182,.13),(.160,.082),(.140,.056),(.120,.026),(.108,-.02))
HEEL=c((-.03,.062),(.030,.060),(.070,.053),(.108,.050),(.128,.066),(.112,.076),(.070,.080),(.030,.087),(-.03,.090))
fld=lambda pg,v:sdpoly(pg,v[:,0],v[:,2])
if __name__=='__main__':
    V,N,T=surface(last,(-.012,-.070,.004),(.306,.064,.190))
    V,N,T,_=clip(V,N,T,np.maximum(.0172-V[:,2],V[:,2]-.165));V,T,N=tidy(V,N,T)
    # tabs: the ends of the straps, on the outer side
    tab=lambda pg,z0,z1:(lambda v:np.maximum(np.maximum(fld(pg,v)+.0035,abs(v[:,2]-(z0+z1)/2)-(z1-z0)/2),.034-v[:,1]))
    heel=lambda v:np.maximum(np.maximum(fld(HEEL,v)+.0035,abs(v[:,0]-.052)-.017),.0-v[:,1])
    straps=[('webbing','stitch webbing',.0020,lambda v:fld(HEEL,v)),('webbing','stitch webbing',.0027,lambda v:fld(TOE,v)),('webbing','stitch webbing',.0034,lambda v:fld(MIDDLE,v)),
            ('rust tab','stitch rust',.0036,heel),('rust tab','stitch rust',.0043,tab(TOE,.034,.058)),('rust tab','stitch rust',.0050,tab(MIDDLE,.052,.084))]
    no=lambda x,y,z:np.full(np.shape(x),1.)
    panels(V,N,T,straps,no,(),.026)
    for m,_,_,f in straps[:3]:         # the side towards the foot
        a,b,t,_=clip(V,N,T,f(V));a,t,b=tidy(a-b*.0002,b,t);add(m,a,t[:,::-1],-b)
    so=Sole(OUT,.003)
    so.sweep([(-.016,.0182),(-.0085,.0186),(-.0050,.0205),(-.0030,.0232),(-.0012,.0242),(.0004,.0236)],'footbed',bed=True);so.fill(.016,.0182,'footbed',top=True)
    so.sweep([(.0004,.0236),(.0014,.0222),(.0018,.0200),(.0014,.0150),(.0016,.0085),(.0014,.0070)],'midsole')
    cut=np.where(np.arange(so.M)%8<2,0 if LIGHT else .0018,0.)
    so.sweep([(.0010,.0078),(.0026,.0074),(.0032,.0062),(.0032,.0014),(.0022,.0002),(-.004,.0002)],'outsole',lambda q:cut*(q in(1,2,3,4)))
    so.fill(.004,.0002,'outsole',.0022)
    write('sandal','sandal_pair','sandal_view')
