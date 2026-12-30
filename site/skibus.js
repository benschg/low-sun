// The small bus of the winter: ROUGH, a red box with a window band, lamps and wheels, just so that one can meet it. Its shape is made afterwards, as those of the others (HANDOFF.md, section 23). y forward, x right, z up, wheels on z = 0
// what each vertex belongs to (first shader value): 60 the shell, 61 wheel
import {KINDS} from './kinds.js';import {Mesh,sheet,wheels} from './bodywork.js';
const K=KINDS[6],W=K.half-.02,L=K.long-.03;
// its outline seen from the side, from the lower edge in front over the bonnet, the windscreen and the roof to the back. in: how much narrower it is there
const SIDE=[[L-.10,.30,0],[L,.55,0],[L-.03,.95,0],[L-.22,1.14,.02],[2.47,1.30,.03],[1.62,2.50,.09],[1.42,2.66,.13],[1.10,2.72,.17],[-L+.25,2.72,.17],[-L+.05,2.62,.12],[-L,1.30,.02],[-L,.30,0]];
export function skibus(){const m=new Mesh(),P=(i,s)=>[s*(W-SIDE[i][2]),SIDE[i][0],SIDE[i][1]],n=SIDE.length;
  for(let i=0;i<n;i++){const j=(i+1)%n,a=SIDE[i],b=SIDE[j],dy=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dy,dz);sheet(m,[P(i,-1),P(i,1),P(j,1),P(j,-1)],[0,dz/l,-dy/l],60)}
  // the flanks, in pieces that are nowhere hollow
  for(const s of[-1,1])for(const q of[[0,1,2,11],[2,3,4,11],[4,5,10,11],[5,6,9,10],[6,7,8,9]])sheet(m,q.map(i=>P(i,s)),[s,0,q[3]>10&&q[0]<4?0:.05],60);
  const r=K.wheels[2];wheels(m,K.wheels,[[.02,-.02],[r*.60,-.01],[r*.64,.02],[r*.97,.03],[r,-.01],[r,-.22],[r*.6,-.24]],61,28);return m.done()}
export const SKIBUS=/*wgsl*/`
fn skibusC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{let ax=abs(r.x);let side=smoothstep(.45,.65,ax-.6+.3);let yw=select(${K.wheels[0].toFixed(3)},${K.wheels[1].toFixed(3)},r.y>0.);
 if(kd==61){var t=tyre_(ci,r,wd,e,yw,${r3(K.wheels[2])},${r3(K.wheels[3]-.1)},.11);if(wd<.21){t.alb=vec3f(.25);t.f0=vec3f(.3);t.rg=.5;}return t;}
 var k=plain_(paint,.32,1.);let flank=step(.7,abs(rn.x));
 // white below, with an edge like a row of peaks
 let peak=.92+.16*abs(fract(r.y*.55)-.5)*2.+.06*abs(fract(r.y*1.7+.3)-.5);k.alb=mix(k.alb,vec3f(.62,.63,.64),(1.-smoothstep(-e,e,r.z-peak))*flank);k.alb*=mix(1.,.35,step(r.z,.42));
 // windows: a band along the flanks between posts, the windscreen, the one behind
 let post=smoothstep(.045+e,.045,abs(fract((r.y+3.30)/1.13)-.5)*-1.13+.565);let band=smoothstep(-e,e,r.z-1.42)*smoothstep(-e,e,2.30-r.z)*(1.-post)*step(r.y,1.42+(2.3-r.z)*.7)*step(-3.2,r.y)*flank;
 let front=step(.35,rn.y)*smoothstep(-e,e,r.z-1.36)*smoothstep(-e,e,2.46-r.z)*step(ax,.80);let back=step(rn.y,-.7)*smoothstep(-e,e,r.z-1.40)*smoothstep(-e,e,2.35-r.z)*step(ax,.74)*step(.03,ax);
 let g=max(band,max(front,back));if(g>.01){k.alb=mix(k.alb,vec3f(.012,.016,.018),g);k.rg=mix(k.rg,.06,g);k.f0=mix(k.f0,vec3f(.05),g);}
 // lamps, always on
 if(rn.y>.35&&r.z<1.12){let lp=vec2f(ax-.70,r.z-.86);let on=1.-smoothstep(.10,.12,length(lp*vec2f(.75,1.)));k.alb=mix(k.alb,vec3f(.5),on);k.emi=vec3f(1.,.88,.68)*on*(.10+1.6*pow(sat(D0.y*-1.),6.));let gr=step(ax,.48)*step(.66,r.z)*step(r.z,.98);k.alb=mix(k.alb,vec3f(.02),gr);}
 if(rn.y<-.7&&r.z<1.25&&r.z>.85&&ax>.72){k.alb=vec3f(.3,.008,.006);k.emi=vec3f(1.,.04,.012)*(.03+.5*stp);}
 return k;}
`;
function r3(x){return x.toFixed(3)}
