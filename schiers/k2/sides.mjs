// What is paved beside the road: side streets, yards, turnouts. One grid of 1 m says where (sides.bin of the road to Küblis, written by streets/k2/j/raster.py, and sides-schiers.bin, written by real/schiers/sides.py), and from its points come the height of the paving, the ground below it (land.mjs), the asphalt that is drawn (town.mjs) and the room to ride (site/run-<name>-sides.js). So he rides on exactly what is seen
import fs from 'fs';import zlib from 'zlib';import {SIDES,SIDES0,NEW,LIST_,OFF} from './place.mjs';
const{e:E0,n:N0,w:W_,h:H_}=SIDES,at=(i,j)=>j*W_+i;
// every point of a grid: its column and row, and the three numbers of it
const points=(file,put)=>{if(!file||!fs.existsSync(file))return;const D=zlib.inflateSync(fs.readFileSync(file)),TILE=D.readUInt16LE(4),NT=D.readUInt16LE(6),S=TILE*TILE,o=8+NT*4;for(let t=0;t<NT;t++){const a=D.readInt16LE(8+t*4),b=D.readInt16LE(10+t*4);for(let j=0;j<TILE;j++)for(let i=0;i<TILE;i++){const k=j*TILE+i;put(a*TILE+i,b*TILE+j,D.readInt8(o+t*S+k),D.readInt8(o+(NT+t)*S+k),D[o+(2*NT+t)*S+k])}}};
// ROOM: how far a point lies inside everything paved, the road with it. BY: how far inside what lies beside the road. both in metres, -8 far outside. NO: which junction (contacts.json); on the road to Schiers a number of its own, 128 more where it is gravel. MORE: a street goes on here, only the grid ends
const ROOM=new Int8Array(W_*H_).fill(-127),BY=new Int8Array(W_*H_).fill(-127),NO=new Uint8Array(W_*H_),MORE=new Uint8Array(W_*H_);
points(SIDES.file,(i,j,r,b,n)=>{const q=at(i,j);ROOM[q]=r;BY[q]=b;NO[q]=NEW?n:n&127;MORE[q]=NEW?0:n>>7});
const STEEP=.17;   // metres a metre, along either side of the grid: up to 24% across it
const LIST=fs.existsSync(LIST_)?JSON.parse(fs.readFileSync(LIST_)).list:[],loose=n=>LIST[n-1]?.surf==='gravel',soft=n=>NEW?n>127:loose(n);
const Z=new Map(),mix=(a,b,t)=>a+(b-a)*t;let toEN,toXY,foot,HALF,top,lane,mouth,SEEN=[];
const cell=(x,y)=>{const[e,n]=toEN(x,y),f=e-E0,g=n-N0,i=Math.floor(f),j=Math.floor(g);return i<0||j<0||i>=W_-1||j>=H_-1?null:[i,j,f-i,g-j]};
const blend=(A,x,y)=>{const c=cell(x,y);if(!c)return-8;const[i,j,u,v]=c,q=at(i,j);return mix(mix(A[q],A[q+1],u),mix(A[q+W_],A[q+W_+1],u),v)/16};
export const room=(x,y)=>blend(ROOM,x,y),by=(x,y)=>blend(BY,x,y);
// whether an old net of the town has to go here: it lies on the paving or runs along beside it, and is not where a street goes on beyond the grid: there it stays right up to the end of the paving. nets: whether the old nets go on at a place. on the road to Schiers that says where a street goes on, three metres farther away from the paving
export const gone=(x,y,nets)=>{const b=by(x,y);if(b<-5)return false;if(!NEW){const c=cell(x,y);return b>(MORE[at(c[0],c[1])]?-.1:-5)}
  if(b<-1.4||b>-.1||!nets)return b>-1.4;const e=.5,X=by(x+e,y)-by(x-e,y),Y=by(x,y+e)-by(x,y-e),l=Math.hypot(X,Y)||1;return!nets(x-X/l*3,y-Y/l*3)};
// how much of the paving round a place is gravel, 0 to 1, evened out over two metres. null where nothing is paved
export const loose_=(x,y)=>{const c=cell(x,y);if(!c)return null;const[i,j,u,v]=c;let s=0,w=0;for(let b=-1;b<3;b++)for(let a=-1;a<3;a++){const q=at(i+a,j+b),k=Math.max(0,1.6-Math.hypot(a-u,b-v));if(!NO[q]||ROOM[q]<-8||k<=0)continue;w+=k;if(soft(NO[q]))s+=k}return w>.01?s/w:null};
// how high the paving lies at a place, or as it would go on a little way beyond its edge. null farther off
export const high=(x,y)=>{const c=cell(x,y);if(!c)return null;const[i,j,u,v]=c,q=at(i,j);let s=0,w=0;for(const[k,g]of[[q,(1-u)*(1-v)],[q+1,u*(1-v)],[q+W_,(1-u)*v],[q+W_+1,u*v]]){const z=Z.get(k);if(z!==undefined){s+=z*g;w+=g}}return w>.2?s/w:null};
// the height of all of it. the edge of the road is given; from there it goes over into the slope of the land within some ten metres, measured along the paving. land: the height of the terrain, metres
// the asphalt that is there already, of the road or of a lane beside it (the one that cuts off the hairpin in Luzein, the other road at the fork), whichever is nearer. e: how far beyond its edge a place lies. d: the same for the cut of the paving, which goes a little way below the strip of the road (LIP) and 5 cm below that of the lane. z: how high its edge lies there
const LIP=.30,given=(x,y)=>{const f=foot(x,y),e=f.d-HALF(f.s),l=lane(x,y);return l&&l.e<e?{...l,d:l.e+LIP+.05,s:f.s,u:f.u}:{e,d:e,s:f.s,u:f.u,z:top(f.s,Math.sign(f.u)*Math.min(HALF(f.s),3.75)),on:top(f.s,f.u)}};
export const lay=o=>{({toEN,toXY,foot,HALF,top,lane,mouth}=o);
  // as far as the fork, and along the road to Küblis beyond it, the road to Schiers has the grid of that road
  if(OFF){for(let q=0;q<NO.length;q++)if(NO[q]){const i=q%W_;if(!o.own(...toXY(E0+i,N0+(q-i)/W_))){ROOM[q]=BY[q]=-127;NO[q]=0}}
    points(SIDES0.file,(i,j,r,b,n)=>{const k=n&127;i+=SIDES0.e-E0;j+=SIDES0.n-N0;if(!k||i<0||j<0||i>=W_||j>=H_||o.own(...toXY(E0+i,N0+j)))return;const q=at(i,j);ROOM[q]=r;BY[q]=b;NO[q]=k+(loose(k)?128:0)})}
  // where the two part both worlds are paved after the same outline, whatever the grids say there (site/mouth.js)
  if(mouth.box){const[X,Y,R]=mouth.box,[e,n]=toEN(X,Y);for(let j=Math.floor(n-N0-R);j<=n-N0+R;j++)for(let i=Math.floor(e-E0-R);i<=e-E0+R;i++){if(i<0||j<0||i>=W_||j>=H_)continue;const q=at(i,j),[x,y]=toXY(E0+i,N0+j),v=Math.max(-127,Math.min(127,Math.round(-16*mouth.out(x,y))));if(v<=-127)continue;ROOM[q]=Math.max(ROOM[q],v);BY[q]=Math.max(BY[q],v);if(v>0||!NO[q])NO[q]=11}}
  const N4=[1,-1,W_,-W_],cells=new Map(),T=new Map();
  for(let q=0;q<ROOM.length;q++){if(!NO[q]||ROOM[q]<=-26&&BY[q]<=-26)continue;const i=q%W_,j=(q-i)/W_,[x,y]=toXY(E0+i,N0+j),c=given(x,y);c.x=x;c.y=y;cells.set(q,c);if(c.e<=.02)Z.set(q,c.on);else if(mouth.out(x,y)<.6)Z.set(q,mouth.at(x,y));else T.set(q,o.land(x,y))}
  // what the survey says, evened out over the width of a street
  for(let k=0;k<8;k++){const B=new Map(T);for(const q of T.keys()){let s=B.get(q)*2,w=2;for(const e of N4)if(B.has(q+e)){s+=B.get(q+e);w++}T.set(q,s/w)}}
  const off=new Map(),K=1/7**2,list=[...T.keys()];for(const q of list)off.set(q,0);for(let it=0;it<260;it++)for(const q of it&1?list:[...list].reverse()){let s=0,w=0;for(const e of N4){const p=q+e,c=off.get(p);if(c!==undefined){s+=c;w++}else if(Z.has(p)){s+=Z.get(p)-T.get(q);w++}}if(w)off.set(q,mix(off.get(q),s/(w*(1+K)),1.5))}
  for(const q of list)T.set(q,T.get(q)+off.get(q));for(let k=0;k<4;k++){const B=new Map(T);for(const q of list){let s=B.get(q)*2,w=2;for(const e of N4){const z=B.get(q+e)??Z.get(q+e);if(z!==undefined){s+=z;w++}}T.set(q,s/w)}}
  // a street that falls away right beside the road would be a cliff in its mouth: no steeper than STEEP, and the bank beside the paving takes the rest
  // beside the edge it counts from the edge itself, which lies between two points of the grid
  const rim=list.filter(q=>cells.get(q).e<2.5).map(q=>{const c=cells.get(q);return[q,c.z,STEEP*c.e]});
  for(let k=0;k<900;k++){let most=0;for(const q of k&1?list:[...list].reverse())for(const e of N4){const p=q+e,free=T.has(p)&&off.has(p),z=free?T.get(p):Z.get(p);if(z===undefined)continue;const d=T.get(q)-z,x=Math.abs(d)-STEEP;if(x<=.002)continue;most=Math.max(most,x);T.set(q,T.get(q)-Math.sign(d)*x*(free?.5:1));if(free)T.set(p,z+Math.sign(d)*x*.5)}for(const[q,r,w]of rim){const z=T.get(q),y=Math.max(r-w,Math.min(r+w,z));if(y!==z){most=Math.max(most,Math.abs(y-z));T.set(q,y)}}if(most<.01)break}
  // and no sudden bend in it, which would throw the board up
  for(let k=0;k<8;k++){const B=new Map(T);for(const q of list){let s=B.get(q)*2,w=2;for(const e of N4){const z=B.get(q+e)??Z.get(q+e);if(z!==undefined){s+=z;w++}}T.set(q,s/w)}for(const[q,r,w]of rim)T.set(q,Math.max(r-w,Math.min(r+w,T.get(q))))}
  for(const[q,z]of T)Z.set(q,z);
  // beside the lane, where nothing is paved, its own height goes on for a step, or the board would tilt toward the bank before it comes to the edge
  for(const q of list){const c=cells.get(q);if(c.lane&&c.e<1.5&&ROOM[q]<=0&&BY[q]<-8)Z.set(q,c.z)}
  // and the points on the road next to its edge take the height at which a straight line from outside through the edge arrives there. so the paving begins right at the edge of the road and not somewhere on it
  {const add=[];for(const[q,c]of cells){if(c.e>.02||c.e<-1.6)continue;let g=0,w=0;for(const e of[1,-1,W_,-W_,W_+1,W_-1,1-W_,-W_-1]){const n=cells.get(q+e);if(!n||n.e<=.02||!T.has(q+e)||ROOM[q+e]<=0)continue;const k=n.e;g+=(T.get(q+e)-n.z)*k;w+=k*k}if(w>.04)add.push([q,c.z+g/w*c.e])}for(const[q,z]of add)Z.set(q,z)}
  // and a few metres on beyond the edge, for the ground there
  for(let k=0;k<4;k++){const add=new Set();for(const q of Z.keys())for(const e of[...N4,W_+1,W_-1,1-W_,-W_-1])if(!Z.has(q+e))add.add(q+e);for(const p of add){let s=0,w=0;for(const e of[...N4,W_+1,W_-1,1-W_,-W_-1])if(Z.has(p+e)){s+=Z.get(p+e);w++}T.set(p,s/w)}for(const p of add)Z.set(p,T.get(p))}
  // where it is steep, to look at
  const g={};for(const[q,c]of cells){if(ROOM[q]<8||c.e<=.02)continue;for(const e of[1,W_])if(ROOM[q+e]>=8&&Z.has(q+e)){const k=Math.abs(Z.get(q+e)-Z.get(q)),n=NO[q];if(k>(g[n]||[0])[0])g[n]=[k,Math.round(c.s),+c.u.toFixed(1)]}}
  SEEN=cells;console.log('beside the road',cells.size,'points, steepest per junction',Object.entries(g).filter(([,v])=>v[0]>.19).map(([n,v])=>`${n}: ${(v[0]*100).toFixed(0)}% at s ${v[1]} u ${v[2]}`).join(', ')||'below 19%')};
// whether the side streets along this stretch of the course are in the grid. on the road to Küblis all of them are, on the other one those that were found
let NEAR=null;export const known=s=>{if(!NEW)return true;if(!NEAR){NEAR=new Set();for(const c of SEEN.values())for(let k=-3;k<4;k++)NEAR.add(Math.round(c.s/10)+k)}return NEAR.has(Math.round(s/10))};
// the asphalt itself, but not where not(x, y): the grid's squares, cut where the paving ends and where the strip of the road begins. a square that is cut is split into four first, so that the line of the cut is the same as for the rider to a few centimetres, and into sixteen where a lane is near: between its edge and that of the road a coarser cut leaves holes (gaps.mjs)
export const pave=(m,K,not=()=>0,tone=(x,y,g)=>g?.35:.15)=>{const id=new Map(),done=new Set();const cut=(P,f)=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if(fa>=0!==fb>=0){const t=fa/(fa-fb);o.push({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),r:mix(a.r,b.r,t),d:mix(a.d,b.d,t)})}});return o};
  const lay1=(c,g)=>{const P=cut(cut(c,p=>p.r),p=>p.d-LIP);if(P.length<3)return;
    const I=P.map(p=>{const k=p.x.toFixed(4)+','+p.y.toFixed(4)+(g?'g':'');let v=id.get(k);if(v===undefined){const h=(x,y)=>high(x,y)??high(p.x,p.y),e=.8,n=[h(p.x-e,p.y)-h(p.x+e,p.y),h(p.x,p.y-e)-h(p.x,p.y+e),2*e],l=Math.hypot(...n);let z=high(p.x,p.y);if(p.d<LIP+.06)z=given(p.x,p.y).z-.012;v=m.p([p.x,p.y,z],n.map(t=>t/l),[p.r,0,K,tone(p.x,p.y,g)]);id.set(k,v)}return v});
    for(let i=1;i<I.length-1;i++)if(I[0]!==I[i]&&I[i]!==I[i+1]&&I[0]!==I[i+1])m.i.push(I[0],I[i],I[i+1])};
  for(const q0 of SEEN.keys())for(const q of[q0,q0-1,q0-W_,q0-W_-1]){if(done.has(q))continue;done.add(q);const N=[q,q+1,q+W_+1,q+W_],c=N.map(k=>{const s=SEEN.get(k);return s&&{x:s.x,y:s.y,r:ROOM[k]/16,d:s.d,n:NO[k],lane:s.lane}});if(c.some(p=>!p)||!c.some(p=>p.r>0)||c.every(p=>p.d<LIP-.5)||c.every(p=>not(p.x,p.y)))continue;
    const g=soft((c.find(p=>p.r>0&&p.d>LIP)||c.find(p=>p.d>LIP)||c[0]).n),FINE=c.some(p=>p.lane)?4:2;if(c.every(p=>p.r>0&&p.d>LIP)){lay1(c,g);continue}
    const G=[];for(let b=0;b<=FINE;b++)for(let a=0;a<=FINE;a++){const u=a/FINE,v=b/FINE,l=k=>mix(mix(c[0][k],c[1][k],u),mix(c[3][k],c[2][k],u),v),x=l('x'),y=l('y');G.push({x,y,r:l('r'),d:given(x,y).d})}
    for(let b=0;b<FINE;b++)for(let a=0;a<FINE;a++){const k=b*(FINE+1)+a;lay1([G[k],G[k+1],G[k+FINE+2],G[k+FINE+1]],g)}}
  return id.size};
// for the game: squares of 8 by 8 points round everything he can reach, that is REACH metres from the middle of the road: the room in 1/16 m and the height in centimetres over the lowest point of the square. houses (houses.mjs): the room ends WALL before their walls, where the map lets a yard run on into one
const WALL=.2;export const give=(file,houses=[],REACH=19)=>{const G=8,sq=new Set(),clear=q=>{const i=q%W_,[x,y]=toXY(E0+i,N0+(q-i)/W_);let m=8;for(const[X,Y,c,s,w,l]of houses){const a=x-X,b=y-Y;if(Math.abs(a)>40||Math.abs(b)>40)continue;const e=Math.abs(a*c+b*s)-w,f=Math.abs(b*c-a*s)-l;m=Math.min(m,Math.hypot(Math.max(e,0),Math.max(f,0))+Math.min(Math.max(e,f),0))}return Math.max(-127,Math.round((m-WALL)*16))};for(const[q,c]of SEEN)if(Math.abs(c.u)<REACH&&ROOM[q]>-24&&c.e>-1.5){const i=q%W_,j=(q-i)/W_;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1],[-1,-1],[1,-1],[-1,1]])sq.add(Math.floor((j+b)/G)*512+Math.floor((i+a)/G))}
  const keys=[...sq].sort((a,b)=>a-b),n=keys.length,A=new Int32Array(n*2),R=new Int8Array(n*G*G),H=new Int16Array(n*G*G);keys.forEach((k,t)=>{const a=k%512,b=(k-a)/512,z=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++){const q=at(a*G+i,b*G+j);R[t*G*G+j*G+i]=ROOM[q]>-24?Math.min(ROOM[q],clear(q)):ROOM[q];z.push(Z.get(q))}const lo=Math.floor(Math.min(...z.filter(v=>v!==undefined),1e4)*100);A[t*2]=k;A[t*2+1]=lo;z.forEach((v,i)=>H[t*G*G+i]=v===undefined?-1:Math.min(32767,Math.round(v*100-lo)))});
  // differences pack better than the numbers themselves
  const b64=T=>Buffer.from(T.buffer,T.byteOffset,T.byteLength).toString('base64'),o=toEN(0,0),x=toEN(1,0),r=v=>+v.toFixed(7);
  fs.writeFileSync(file,`// Where it is paved beside the road, and how high the paving lies: a grid of 1 m, in squares of ${G} by ${G} points. AT: how a place of this world lies on that grid. KEYS: which square, and its lowest point in centimetres. ROOM: how far a point lies inside the paving, in 1/16 m. HIGH: centimetres above the lowest point, -1 where nothing is known. Read by sides.js, written by the build of this road (k2/sides.mjs)\nexport default{G:${G},AT:[${[o[0]-E0,o[1]-N0,x[0]-o[0],x[1]-o[1]].map(r)}],KEYS:'${b64(A)}',ROOM:'${b64(R)}',HIGH:'${b64(H)}'};\n`);return n};
