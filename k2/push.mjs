// a stand-in rides, pushes and rides on: joints and soles of every picture for strip.py. args: v0 view-dt out
import fs from 'fs';
const S=process.env.SITE||'/home/claude/site';const {Figure,xf,rotv,qm,spin,hinged,part}=await import(S+'/motion.js'),{Push,shares,pushing}=await import(S+'/push.js'),{crown,mul,add,sub,cross,nrm}=await import(S+'/world.js');
const M={...JSON.parse(fs.readFileSync(S+'/assets/own/rider.json')).meta,bones:(await import(S+'/skeleton.js')).BONES},N=M.bones,ix=n=>N.indexOf(n),R2=Math.PI/180;
const wh={wheel_fl:[-.09,.30,.045],wheel_fr:[.09,.30,.045],wheel_bl:[-.09,-.30,.045],wheel_br:[.09,-.30,.045]};
const spots=Object.keys(wh).map(n=>({b:ix(n),c:wh[n]})).concat(['hand_l','hand_r'].map(n=>({b:ix(n),c:M.joints[n]})));
export const fig=new Figure(N,M.joints,spots);const J=fig.skel.J,up=fig.skel.up;
// a pose from angles: which way hips and chest face (0 ahead, 90 to the right), how far he bends, where the feet are
export function pose({z=.95,y=0,x=0,hip=80,chest=62,tip=12,bow=16,look=25,feet=[[-.03,.25,60],[-.045,-.25,85]],arms=[[25,42,35],[-12,46,45]],fdeck=.118}={}){
  const P=N.map(()=>[1,0,0,0,0,0,0]),set=(b,q,at)=>{const r=rotv(q,J[b]);P[b]=[...q,at[0]-r[0],at[1]-r[1],at[2]-r[2]]},face=a=>spin([0,0,1],Math.PI-a*R2),X=a=>spin([1,0,0],a*R2),b=ix;
  set(b('pelvis'),qm(face(hip),X(tip)),[x,y,z]);P[0]=[...P[1]];
  const mixq=(a,c,t)=>{const s=a[0]*c[0]+a[1]*c[1]+a[2]*c[2]+a[3]*c[3]<0?-t:t,q=[0,1,2,3].map(i=>a[i]*(1-t)+c[i]*s),l=1/Math.hypot(...q);return q.map(x=>x*l)};
  const qh=P[1].slice(0,4),qc=qm(face(chest),X(bow)),ql=qm(face(look),X(6));
  ['spine_01','spine_02','spine_03'].forEach((n,i)=>set(b(n),mixq(qh,qc,(i+1)/3),xf(P[up[b(n)]],J[b(n)])));set(b('neck_01'),mixq(qc,ql,.5),xf(P[up[b('neck_01')]],J[b('neck_01')]));set(b('head'),ql,xf(P[b('neck_01')],J[b('head')]));
  fig.arms.forEach((a,i)=>{const s=a.side,[sw,wd,e]=arms[i].map(x=>x*R2),R=face(chest),u=[s*Math.sin(wd),-Math.sin(sw)*Math.cos(wd),-Math.cos(sw)*Math.cos(wd)],v=part([-s*.3,-1,0],u),l=add(mul(u,Math.cos(e)),mul(v,Math.sin(e))),h=cross(u,v),u0=nrm(sub(a.E,a.S)),l0=nrm(sub(a.W,a.E)),h0=nrm(cross(u0,l0));
    set(a.cl,qc,xf(P[up[a.cl]],J[a.cl]));set(a.up,qm(R,hinged(u0,h0,u,h)),xf(P[a.cl],J[a.up]));set(a.lo,qm(R,hinged(l0,h0,l,h)),xf(P[a.up],J[a.lo]));set(a.ut,P[a.up].slice(0,4),xf(P[a.up],J[a.ut]));for(const[t]of a.lt)set(t,P[a.lo].slice(0,4),xf(P[a.lo],J[t]));set(a.hand,P[a.lo].slice(0,4),xf(P[a.lo],J[a.hand]));for(const f of a.fingers)P[f]=[...P[a.hand]]});
  fig.legs.forEach((g,j)=>{const[fx,fy,fa]=feet[j],q=face(fa),W=[fx,fy,fdeck+g.W[2]];for(const s of g.sole){const r=rotv(q,g.W);P[s]=[...q,W[0]-r[0],W[1]-r[1],W[2]-r[2]]}
    const S0=xf(P[1],g.S),v=sub(W,S0),n=nrm(v),D=Math.min(Math.hypot(...v),g.A+g.B-.002),c=(g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),k=(fa*.6+hip*.4)*R2,u=part([Math.sin(k),Math.cos(k),0],n),E=add(S0,add(mul(n,g.A*c),mul(u,g.A*Math.sqrt(1-c*c)))),n0=nrm(sub(g.W,g.S)),h0=cross(n0,part([0,-1,0],n0)),h=cross(n,u);set(g.th,hinged(sub(g.E,g.S),h0,sub(E,S0),h),S0);set(g.ca,hinged(sub(g.W,g.E),h0,sub(W,E),h),E)});
  return P}
export const STAND=()=>pose(),TUCK=()=>pose({z:.62,y:.04,hip:62,chest:14,tip:52,bow:86,look:0,feet:[[-.03,.27,50],[-.045,-.20,75]],arms:[[-60,20,70],[-60,20,70]]});
export const flat={at:s=>({x:0,y:s,z:0,h:0,k:0,g:0}),len:1e6};
export const road=(s=0)=>({m:[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,s,crown(0),1],s,u:0});
export const load=P=>{P.forEach((q,b)=>{for(let k=0;k<7;k++)fig.acc[b*7+k]=q[k]})};
const calmLife={d:[0,0,0],hip:[0,0,0],body:[0,0,0],head:[0,0,0],deck:0,one:1,knee:[0,0],low:.104,touch:0,side:0,hand:[0,0],arm:[[0,0,0,0],[0,0,0,0]],flare:[0,0],hang:0,sway:[0,0,0,0],rest:0};
export const still=()=>structuredClone(calmLife);
export const show=(kick,lean=0,base,s=0)=>{load(base||STAND());return fig.pose({lean,life:{...still(),kick},r:road(s),fall:null},flat)};
export {fig as F,M,N,ix,J};
if(process.argv[1].endsWith("k2/push.mjs")||process.argv[1]==="push.mjs"){
  const v0=+(process.argv[2]||4),step=+(process.argv[3]||.08),out=process.argv[4]||'/tmp/push.json',pushes=+(process.argv[5]||2);
  const K=new Push(),dt=1/120;let v=v0,s=0,t=0,n=0,next=0;const pics=[],base=STAND();
  const names=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'];
  let done=0,quiet=0;while(t<6&&quiet<.25){const got=K.step(dt,v,n<pushes,true,t>.15);if(K.down)n++;v+=0*got;s+=v*dt;t+=dt;if(!K.mode&&n>0)quiet+=dt;
    if(t>=next-1e-9){next+=step;const Q=show(K.now,0,base,s);const p={};for(const m of names)p[m]=xf(Q[ix(m)],J[ix(m)]).map(x=>+x.toFixed(4));for(const k of['l','r']){const f=Q[ix('foot_'+k)],b=Q[ix('ball_'+k)],o=k==='l'?1:-1;p['heel_'+k]=xf(f,[o*.2,.05,.02]);p['sole_'+k]=xf(f,[o*.2,.055,0]);p['toe_'+k]=xf(b,[o*.193,-.215,.012]);p['tread_'+k]=xf(b,[o*.193,-.15,0]);p['tip_'+k]=xf(Q[ix('hand_'+k)],[o*.565,-.30,.965]);p['crest']=xf(Q[ix('head')],[0,-.05,1.70]);p['nose']=xf(Q[ix('head')],[0,-.19,1.62]);p['knee_'+k]=xf(Q[ix('calf_'+k)],[o*.1494,-.09,.511])}pics.push({t:+t.toFixed(3),v:+v.toFixed(2),s:+s.toFixed(3),k:K.now,w:K.now?shares(K.now):null,p})}}
  fs.writeFileSync(out,JSON.stringify(pics));console.log(pics.length,'pictures, pushes',n,'beat',K.beat.toFixed(2),'contact',K.c.toFixed(3))}
