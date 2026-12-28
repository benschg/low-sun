// What the pickup, the camper van and the mini are built with: sheet metal, bars, boxes and wheels, and in the shaders what is the same on all three: rubber, chrome, plates
// A part is laid in rows of points, whichever way round: afterwards it is turned so that its outside faces out, away from its own middle or along d
import {Mesh,skin as lay,bar as rod,weld} from './car.js';
const {cos,sin,PI}=Math;
export {Mesh,weld};
const out=(m,v0,i0,d)=>{const M=[0,0,0],n=m.n-v0;for(let i=v0;i<m.n;i++)for(let j=0;j<3;j++)M[j]+=m.v[i*10+j]/n;let q=0;for(let i=v0;i<m.n;i++)for(let j=0;j<3;j++)q+=m.v[i*10+3+j]*(d?d[j]:m.v[i*10+j]-M[j]);if(q>=0)return;for(let i=v0;i<m.n;i++)for(let j=3;j<6;j++)m.v[i*10+j]*=-1;for(let i=i0;i<m.i.length;i+=3){const t=m.i[i+1];m.i[i+1]=m.i[i+2];m.i[i+2]=t}};
// rows of points with the same number in each. smooth all over: a sharp edge needs two skins, or two rows close together
export const skin=(m,R,k,d)=>{const v=m.n,i=m.i.length;lay(m,R,k);out(m,v,i,d)};
// a round bar along points, closed at both ends
export const bar=(m,L,r,k,n=8)=>{const v=m.n,i=m.i.length;rod(m,L,r,k,n);out(m,v,i)};
// a block with sharp edges: middle, half sizes. sl: how far it leans forward for each metre up
export const box=(m,c,h,k,sl=0)=>{for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,N=[0,0,0];N[ax]=s;const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const p=c.slice();p[ax]+=s*h[ax];p[u]+=a*h[u];p[v]+=b*h[v];p[1]+=sl*(p[2]-c[2]);return m.vert(p,N,[k,0,0,1])});s>0?m.quad(...q):m.quad(...q.reverse())}};
// a flat sheet with four corners, facing n
export const sheet=(m,q,n,k)=>{const i=m.n,e=(a,b)=>[0,1,2].map(j=>q[b][j]-q[a][j]),[a,b]=[e(0,1),e(0,3)],c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0?[...q].reverse():q;for(const p of l)m.vert(p,n,[k,0,0,1]);m.quad(i,i+1,i+2,i+3)};
// four wheels. kw: rear axle, front axle, radius, track (wheels in kinds.js). prof: [distance from the axle, how far out], from the hub to the tread and round to the inside
export const wheels=(m,[rear,front,r,track],prof,k,n=40)=>{for(const y of[front,rear])for(const s of[-1,1]){const R=[];for(let i=0;i<=n;i++){const a=i/n*2*PI*s;R.push(prof.map(([d,x])=>[s*(track+x),y+cos(a)*d,r+sin(a)*d]))}skin(m,R,k)}};
export const PARTS=/*wgsl*/`
fn plain_(alb:vec3f,rg:f32,coat:f32)->Look{return Look(alb,rg,vec3f(.04),coat,vec3f(0.),1.,vec3f(0.),0.);}
fn chrome_(rg:f32)->Look{return Look(vec3f(.02),rg,vec3f(.60,.585,.56),0.,vec3f(0.),1.,vec3f(0.),0.);}
fn black_()->Look{return Look(vec3f(.014),.6,vec3f(.035),0.,vec3f(0.),1.,vec3f(0.),0.);}
// 1 as long as the car hardly moves: spokes and holes run together when it rolls
fn still_(ci:i32)->f32{return smoothstep(.10,.02,distance(F.carA[ci].xyz,F.carB[ci].xyz));}
// rubber: rings on its wall, grooves round the tread. rt: its radius, wt: how far out its middle stands, wd: how far from the axle, hw: half the width of the tread
fn tyre_(ci:i32,r:vec3f,wd:f32,e:f32,yw:f32,rt:f32,wt:f32,hw:f32)->Look{var k=plain_(vec3f(.018),.83,0.);let an=atan2(r.z-rt,r.y-yw);let dq=fb2(vec2f(wd*60.,an*4.));k.alb+=vec3f(.075,.062,.047)*dq*dq*.72;let q=wd/rt;let w1=smoothstep(.985,.955,q);
 let ri=exp(-sq((q-.76)/.009))+exp(-sq((q-.85)/.007))+exp(-sq((q-.94)/.009));k.alb*=1.+.9*ri*w1;k.n=vec3f(0.,normalize(r.yz-vec2f(yw,rt)+vec2f(1e-5)))*(exp(-sq((q-.768)/.009))-exp(-sq((q-.752)/.009)))*.6*w1;
 let tx=abs(r.x)-wt;let gv=max(max(ln(tx,.0042,e),ln(abs(tx)-hw*.55,.0042,e)),ln(fract(an*4.4*rt/.05+tx*22.)-.5,.10,e*30.)*still_(ci)*.8)*(1.-w1);k.alb*=1.-.8*gv;k.occ=.8*(1.-.6*gv);return k;}
// how dirty the paint is here, 0 to 1: more toward the road and behind the wheels. side: 1 on a flank. top_: up to which height the road's dirt reaches
fn dirt_(ci:i32,r:vec3f,side:f32,wd:f32,yw:f32,top_:f32)->f32{let dn=fb2(r.yz*vec2f(2.2,8.)+vec2f(r.x,f32(ci)*7.));let spl=smoothstep(.85,.30,wd)*step(r.y,yw+.1)*side;return sat(smoothstep(top_,.20,r.z)*(.22+.88*dn)*.82+spl*(.32+.6*fb2(r.yz*vec2f(6.,17.)+3.))*.55+.12*fb2(r.yx*5.)*(1.-side));}
const DIRT=vec3f(.27,.215,.150);
`;
