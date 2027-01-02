// measures a pose of the rider: joints against what a man's joints give (JOINT in site/body.js), parts of him against each other, against the board and the road, feet on the board, the weight over the wheels. used by moves.mjs
import fs from 'fs';import{fileURLToPath}from'url';
export const SITE=process.env.SITE||fileURLToPath(new URL('../site',import.meta.url));const {Fall}=await import(SITE+'/body.js'),mo=await import(SITE+'/motion.js'),W=await import(SITE+'/world.js');const{qm,rotv,xf,arc,about,Figure}=mo;
// M: the figure as the game has it (dressed() in own.js), and his points where a check asks for them (points(): rest, bi, bw)
const file=JSON.parse(fs.readFileSync(SITE+'/assets/own/rider.json')),{BONES}=await import(SITE+'/skeleton.js'),{NC}=await import(SITE+'/moves.js');export const M={...file.meta,bones:BONES,clip:NC},bone=n=>M.bones.indexOf(n);
export const points=()=>{const b=fs.readFileSync(SITE+'/assets/own/rider.bin'),of=(n,T)=>new T(b.buffer.slice(b.byteOffset+file[n].off,b.byteOffset+file[n].off+file[n].len));return{rest:of('P',Float32Array),bi:of('bi',Uint8Array),bw:of('bw',Uint8Array)}};
// how thick each build is, from the files the game loads (own.js): the test sees the body that rides. OWN=folder: from there, or from one .json with all three, {strong:{measures},slim:{joints,measures},heavy:{...}}
export const OWN=process.env.OWN||SITE+'/assets/own';export const builds=from=>{const o={};if(/\.json$/.test(from)){const h=JSON.parse(fs.readFileSync(from));for(const b in h)o[b]=h[b].measures||h[b].joints?h[b]:{measures:h[b]};return o}
  for(const b of['strong','slim','heavy']){const f=`${from}/${b==='strong'?'rider':b}.json`;if(fs.existsSync(f)){const h=JSON.parse(fs.readFileSync(f)),{joints,measures}=h.meta||h;o[b]={joints,measures}}}return o};
{const o=builds(OWN);if(Object.keys(o).length)M.builds=o}
// middle of the wheels and of the pucks: from the mesh in the game. here by hand, so that the test needs no pictures
export const spots=[['wheel_fl',-.089,.335,-.083],['wheel_fr',.090,.335,-.083],['wheel_bl',-.089,-.335,-.083],['wheel_br',.090,-.335,-.083],['hand_l',.513,-.256,.991],['hand_r',-.513,-.256,.991]].map(([n,...c])=>({b:bone(n),c}));
export const fig=new Figure(M.bones,M.joints,spots),J0=fig.skel.J,J=J0,ID=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],flat={at:s=>({x:0,y:s,z:0,h:0,k:0,g:0}),len:1e6};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),cl=(x,a,b)=>Math.min(b,Math.max(a,x));
// nearest points of two straight pieces: shares along each
function near(p,q,r,s){const d1=sub(q,p),d2=sub(s,r),w=sub(p,r),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,w),c=dot(d1,w),b=dot(d1,d2),D=a*e-b*b;let u=D>1e-9?cl((b*f-c*e)/D,0,1):0,v=(b*u+f)/(e||1);if(v<0){v=0;u=cl(-c/(a||1),0,1)}else if(v>1){v=1;u=cl((b-c)/(a||1),0,1)}return[u,v]}
const at=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
// who: {joints, more}: another figure's joints, and by how much he is thicker than the strong one (moves.js)
export function measure(Q,who={}){const joints=who.joints||M.joints,more={belly:0,chest:0,thigh:0,arm:0,...who.more};const wh=spots.slice(0,4).map(q=>({...q,p:xf(Q[q.b],q.c)})),f=new Fall(Q,ID,joints,bone,wh,flat,{s:0,u:0,v:[0,.1,0],out:[1,0,0],car:null},{qm,rotv,xf,arc,about,names:M.bones,wall:null,walls:null,land:null,things:[]});
  const o={joint:[],hit:[],board:[],road:[],angles:{}};
  for(const j of f.joins){const x=[...j.x].map(v=>v*57.3),l=[...j.own].map(v=>v*57.3);o.angles[j.n]=x.map(v=>+v.toFixed(0));if(j.hinge){const e=Math.max(x[0]-l[1],l[0]-x[0]);if(e>0)o.joint.push([j.n,'x',e])}
    else{const p=x[0]/(x[0]>0?l[1]:-l[0]),q=x[1]/(x[1]>0?l[3]:-l[2]),r=Math.hypot(p,q);if(r>1)o.joint.push([j.n,'xy',(r-1)*Math.hypot(x[0],x[1])/r]);const e=Math.max(x[2]-l[5],l[4]-x[2]);if(e>0)o.joint.push([j.n,'z',e])}}
  for(const p of new Set(f.lean.flatMap(q=>[q.p,q.q]))){const e=p.b.n==='belly'?more.belly:p.b.n==='chest'?more.chest:p.b.n.startsWith('thigh')?more.thigh:/^upperarm/.test(p.b.n)?more.arm:0;if(e){const t=/belly|chest/.test(p.b.n)?.5:1;p.r+=e*t;if(t<1){p.a[1]+=e*t;p.e[1]+=e*t}}}
  const out=(b,p)=>[0,1,2].map(i=>b.x[i]+b.R[3*i]*p[0]+b.R[3*i+1]*p[1]+b.R[3*i+2]*p[2]),rods=new Map();
  for(const q of f.lean){const[A,B,C,D]=[out(q.p.b,q.p.a),out(q.p.b,q.p.e),out(q.q.b,q.q.a),out(q.q.b,q.q.e)],[u,v]=near(A,B,C,D),d=len(sub(at(A,B,u),at(C,D,v))),r=q.p.r+q.p.k*u+q.q.r+q.q.k*v-q.g;if(r-d>0)o.hit.push([q.p.b.n,q.q.b.n,r-d]);for(const[k,s,a,e]of[[q.p.b.n+q.p.r+q.p.a[2],q.p,A,B],[q.q.b.n+q.q.r+q.q.a[2],q.q,C,D]])rods.set(k,{n:s.b.n,a,e,r:s.r,k:s.k})}
  // the deck as a flat box, the road as a plane. what stands on it, foot and the end of the shin, is left out
  const dk=Q[bone('deck')],inv=p=>rotv([dk[0],-dk[1],-dk[2],-dk[3]],sub(p,dk.slice(4)));for(const g of rods.values()){let w=0,z=9;for(let i=0;i<=8;i++){const t=i/8,p=at(g.a,g.e,t),r=g.r+g.k*t,q=inv(p);z=Math.min(z,p[2]-r);if(/foot/.test(g.n)||/shin/.test(g.n)&&t>.6)continue;const d=[Math.abs(q[0])-.112,Math.abs(q[1])-.46,Math.abs(q[2])-.010],l=len(d.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...d));w=Math.max(w,r-l)}if(w>0)o.board.push([g.n,w]);if(z<0)o.road.push([g.n,-z])}
  // feet: the sole under the ball of each, seen from the board: how far off its top, and where
  const J=who.J||J0;o.feet=['l','r'].map(k=>{const b=bone('ball_'+k),p=J[b],q=inv(xf(Q[b],[p[0],p[1],0]));return q});
  o.pucks=[0,1].map(i=>xf(Q[spots[4+i].b],spots[4+i].c));
  let m=0,c=[0,0,0];for(const b of f.all){m+=b.m;for(let i=0;i<3;i++)c[i]+=b.m*b.x[i]}o.mass=c.map(x=>x/m);o.knees=['l','r'].map(k=>xf(Q[bone('calf_'+k)],J[bone('calf_'+k)]));return o}
export const tell=o=>{const r=l=>l.filter(q=>q.at(-1)>(typeof q[1]==='string'&&q[1].length<3?0:.003)).map(q=>q.slice(0,-1).join('/')+' '+(q.at(-1)>.5?q.at(-1).toFixed(0)+'°':(q.at(-1)*100).toFixed(1)+'cm')).join(', ')||'-';return`joints: ${r(o.joint)} | parts: ${r(o.hit)} | board: ${r(o.board)} | road: ${r(o.road)} | feet ${o.feet.map(q=>q.map(x=>x.toFixed(3)).join()).join(' ')} | pucks z ${o.pucks.map(p=>p[2].toFixed(3)).join()} | mass ${o.mass.map(x=>x.toFixed(2)).join()} | knees z ${o.knees.map(p=>p[2].toFixed(2)).join()}`};
// what is let through. JOINT is what a joint gives when it is pushed: three degrees beyond it nobody sees (four in the knee, where thigh and calf give way; six in the shoulder, fifteen in the one that strikes: the blade goes along). soft parts give way when he folds up: belly and chest on the thigh
export const DEG=3,FLESH={'belly/thigh':.065,'chest/thigh':.045,'chest/shin':.02,'belly/upperarm':.05,'belly/forearm':.035,'belly/hand':.03,'pelvis/forearm':.03,'pelvis/hand':.03,'chest/upperarm':.03,'thigh/upperarm':.035},LIMB=.020,FOOT=.010,GLOVE=.020;
// a thick belly gives more: nearly three quarters of what it stands out farther than the strong one's. what is thicker on thigh and arm gives by half
const soft=(p,q,e)=>/^(belly|chest)/.test(p)?.72*Math.max(0,e.belly):/^thigh . upperarm/.test(p+' '+q)?.5*Math.max(0,e.thigh+e.arm):/^thigh/.test(p)?.5*Math.max(0,e.thigh):0,TIPS=['l','r'].map(k=>[k,['index','middle','ring'].map(n=>bone(n+'_03_'+k))]);
// every fault of one picture: [what, how much, unit]. rider: {fig, joints}. hand: the one that has to lie on the road, 0 left, 1 right. push: a foot is off the board, jab: an arm strikes. give: so much more is let through, degrees in a joint and metres where parts meet
export function faults(Q,{fig:F,joints},{hand,push,jab,give=[0,0]}={}){const l=[],J=F.skel.J;for(const q of Q)for(let i=0;i<7;i++)if(!Number.isFinite(q[i]))return{l:[['not a number',1,'']]};const o=measure(Q,{joints,more:F.more,J}),add=(...x)=>l.push(x);
  for(const[n,x,e]of o.joint)if(e>(n.startsWith('knee')?4:n.startsWith('shoulder')?jab?15:6:DEG)+give[0])add(`joint ${n} ${x==='z'?'turned':'bent'} too far`,e,'°');
  for(const[p,q,e]of o.hit)if(e>soft(p,q,F.more)+(FLESH[p.split(' ')[0]+'/'+q.split(' ')[0]]??LIMB)+give[1])add(`${p} in ${q}`,e,'cm');
  for(const[n,e]of o.board)if(e>.004)add(`${n} in the board`,e,'cm');if(!push){for(const[n,e]of o.road)if(!n.startsWith('hand')&&e>.01)add(`${n} in the road`,e,'cm');
    // the hands by their fingers, each about 1.6 cm thick
    for(const[k,t]of TIPS){const e=.008-Math.min(...t.map(b=>xf(Q[b],J[b])[2]));if(e>.017)add(`fingers ${k} in the road`,e,'cm')}}
  o.feet.forEach((f,k)=>{if(push)return;const e=Math.abs(f[2]-.017);if(e>FOOT)add(`${k?'rear':'front'} foot off the board`,e,'cm');if(Math.abs(f[0])>.115||Math.abs(f[1])>.44)add(`${k?'rear':'front'} foot beside the board`,Math.max(Math.abs(f[0])-.115,Math.abs(f[1])-.44),'cm')});
  if(hand!=null){const e=o.pucks[hand][2]-.016;if(e>GLOVE)add(`${hand?'right':'left'} glove over the road`,e,'cm')}return{l,o}}
