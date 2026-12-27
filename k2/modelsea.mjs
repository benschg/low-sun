// The land of the mountain above the sea, for the model on the start screen. Beside the three roads it is the land of the game itself, read from the packed worlds; those hold only what can be seen from their road, so the rest is grown to fit: a mountain that carries on the slopes of the game, cut into ridges and ravines by running water, down to the shore. Used by model.mjs
import fs from 'node:fs';import {inflateSync} from 'node:zlib';
const {unpack}=await import(new URL('../site/unpack.js',import.meta.url));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// the points of the land in one packed world: [x,y,z...] of every mesh that is there. of some worlds not all parts lie in site/, but the places of a mesh come first in it, and those are complete
function meshes(dir,names){const J=JSON.parse(fs.readFileSync(dir+'packed.json')).world,M=JSON.parse(fs.readFileSync(dir+'world.json')).mesh,o=new Uint8Array(J.size),row=J.w*3,have=[];
  J.parts.forEach(([h,at],i)=>{const f=dir+`world_${i}.png`;if(!fs.existsSync(f))return;const b=fs.readFileSync(f),z=[];for(let p=8;p<b.length;){const l=b.readUInt32BE(p);if(b.toString('latin1',p+4,p+8)==='IDAT')z.push(b.subarray(p+8,p+8+l));p+=l+12}const a=inflateSync(Buffer.concat(z));for(let y=0;y<h;y++){const q=at+y*row,n=Math.min(row,J.size-q);if(n>0)o.set(a.subarray(y*(row+1)+1,y*(row+1)+1+n),q)}have.push([at,at+h*row])});
  const F=new Float32Array(o.buffer),out={};for(const n of names){const m=M[n],p=m&&J.plan.find(q=>q[0]===m.off);if(!p||!have.some(([a,b])=>m.off>=a&&m.off+m.n*12<=b)&&!have.some(([a,b],i)=>m.off>=a&&m.off<b&&have[i+1]?.[0]===b&&m.off+m.n*12<=have[i+1][1]))continue;unpack(o,[p]);const P=out[n]=new Float32Array(m.n*3);for(let i=0;i<m.n;i++)for(let k=0;k<3;k++)P[i*3+k]=F[(m.off>>2)+i*(m.stride>>2)+k]}
  return out}
// noise that never repeats inside the picture
const h2=(i,j)=>{let x=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967295},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);return mix(mix(h2(i,j),h2(i+1,j),a),mix(h2(i,j+1),h2(i+1,j+1),a),b)*2-1},fbm=(x,y,o)=>{let s=0,a=.5;for(let k=0;k<o;k++){s+=a*noise(x,y);const t=x*1.62-y*1.21+17.1;y=x*1.21+y*1.62-9.7;x=t;a*=.5}return s};
// fills the gaps of a grid smoothly: first on a grid of half the size, then here. S: the values, G: how firmly each is held, 0 for a gap
function fill(S,G,w,h){if(Math.min(w,h)<4){let a=0,b=0;S.forEach((v,i)=>{a+=v*G[i];b+=G[i]});return S.map((v,i)=>G[i]?v:a/(b||1))}
  const W=(w+1)>>1,H=(h+1)>>1,s=new Float64Array(W*H),g=new Float64Array(W*H);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i,p=(j>>1)*W+(i>>1);s[p]+=S[q]*G[q];g[p]+=G[q]}for(let p=0;p<s.length;p++){if(g[p]){s[p]/=g[p];g[p]/=4}}
  const C=fill(s,g,W,H),o=new Float64Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=clamp((i-.5)/2,0,W-1.001),y=clamp((j-.5)/2,0,H-1.001),a=x|0,b=y|0,u=x-a,v=y-b,q=b*W+a;o[j*w+i]=mix(mix(C[q],C[q+1],u),mix(C[q+W],C[q+W+1],u),v)}
  for(let t=0;t<40;t++)for(let par=0;par<2;par++)for(let j=0;j<h;j++)for(let i=(j+par)&1;i<w;i+=2){const q=j*w+i,a=(o[i?q-1:q+1]+o[i<w-1?q+1:q-1]+o[j?q-w:q+w]+o[j<h-1?q+w:q-w])/4,k=G[q]*12;o[q]=(a+S[q]*k)/(1+k)}return o}

// the shore as it runs past the roads, from the west to the east. south of it lies the sea
const SHORE=[[-2600,-900],[-1900,-985],[-1560,-1010],[-1330,-965],[-1190,-850],[-1060,-742],[-930,-712],[-800,-700],[-640,-640],[-520,-590],[-390,-520],[-215,-470],[-90,-400],[40,-330],[130,-210],[185,-60],[290,60],[420,95],[560,40],[700,-40],[900,-60],[1700,0]];
// heights that the mountain is to have where the game shows none of it: [x, y, height, over how many metres round it]
const PEAKS=[[-560,2330,1010,14],[-180,1950,840,14],[60,1540,690,14],[330,2350,720,14],[-1350,2380,800,14],[-1640,1700,520,14],[-1660,900,330,14],[430,1250,480,14],[660,1750,430,14],[640,820,330,14],[-1500,250,210,14],[-1640,-500,95,14]];

export function land(ROOT,m,frame){const[x0,y0,x1,y1]=m.box,C=m.cell,PAD=30,w=Math.round((x1-x0)/C)+1+2*PAD,h=Math.round((y1-y0)/C)+1+2*PAD,X=i=>x0+(i-PAD)*C,Y=j=>y0+(j-PAD)*C,N=w*h;
  // ---------- how far every place lies from the roads, and which one is the nearest
  const away=new Float32Array(N).fill(1e4),own=new Uint8Array(N);m.roads.forEach((o,n)=>{for(let k=0;k<o.fine.length;k+=6){const[x,y]=o.fine[k],R=Math.ceil(700/C),ci=Math.round((x-x0)/C)+PAD,cj=Math.round((y-y0)/C)+PAD;for(let j=Math.max(0,cj-R);j<=Math.min(h-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(w-1,ci+R);i++){const d=Math.hypot(X(i)-x,Y(j)-y),q=j*w+i;if(d<away[q]){away[q]=d;own[q]=n}}}});
  // ---------- the game's land. each world has its own idea of what lies far from its road, so each counts near its own road only; those of forest and canyon agree and count farther out
  const S=new Float64Array(N),G=new Float64Array(N),DIR=['assets-forest/','assets-canyon/','assets/'],WIDE=[260,360,230];
  m.roads.forEach((o,n)=>{const M=meshes(ROOT+'site/'+DIR[n],['terrR','terrL','far']);for(const[k,P]of Object.entries(M))for(let i=0;i<P.length;i+=3){const[x,y,z]=frame(P[i],P[i+1],P[i+2]),a=Math.round((x-x0)/C)+PAD,b=Math.round((y-y0)/C)+PAD;if(a<0||b<0||a>=w||b>=h)continue;const q=b*w+a,strip=k!=='far';if(!strip&&own[q]!==n&&!(n<2&&own[q]<2))continue;const f=(strip?1:.6)*(1-sst(strip?60:WIDE[n]*.45,strip?95:WIDE[n],away[q]));if(f<=.01)continue;S[q]+=z*f;G[q]+=f}});
  for(let q=0;q<N;q++)if(G[q]){S[q]/=G[q];G[q]=Math.min(1,G[q])}
  // ---------- the shore, the floor of the sea, and the peaks
  const shore=new Float32Array(N);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X(i),y=Y(j),q=j*w+i;let d=1e9,below=false;for(let k=0;k<SHORE.length-1;k++){const[a,b]=SHORE[k],[c,e]=SHORE[k+1],t=clamp(((x-a)*(c-a)+(y-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);d=Math.min(d,Math.hypot(x-mix(a,c,t),y-mix(b,e,t)));if(x>=a&&x<c)below=y<mix(b,e,(x-a)/(c-a))}
    // capes and bays, but not where the road runs close above the water
    shore[q]=(below?-d:d)+(fbm(x/330+3,y/330,3)*100+fbm(x/90,y/90+7,2)*16)*sst(120,420,away[q])}
  for(let q=0;q<N;q++){const d=shore[q];if(d<0&&away[q]>60){const z=-4-46*sst(0,420,-d);if(!G[q]||S[q]<4||away[q]>110){S[q]=z;G[q]=1}}else if(d<14&&!G[q]){S[q]=2;G[q]=.6}}
  for(const[x,y,z,R]of PEAKS){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=Math.hypot(X(i)-x,Y(j)-y),q=j*w+i;if(d<R&&!G[q]){S[q]=z;G[q]=.3}}}
  const base=fill(S,G,w,h);
  // the game's land has seams and streaks where little of it is seen from the road: farther out it is smoothed
  {const T=new Float64Array(N);for(let t=0;t<90;t++){T.set(base);for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const q=j*w+i;base[q]+=((T[q-1]+T[q+1]+T[q-w]+T[q+w])/4-T[q])*.9*sst(45,150,away[q])}}}
  // how firmly the ground is held to the game's: wholly by the road, less and less farther out
  const hold=new Float32Array(N);{const T=new Float64Array(N);for(let q=0;q<N;q++)T[q]=G[q]>0?1:0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0,b=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const p=clamp(j+v,0,h-1)*w+clamp(i+u,0,w-1);a+=T[p];b++}const q=j*w+i;hold[q]=Math.max(1-sst(40,100,away[q]),.8*sst(.35,.9,a/b)*(1-sst(120,380,away[q])))}}
  // ---------- ridges and hollows, higher the farther from the roads and the sea, then water
  const Z=new Float64Array(N),AIM=new Float64Array(N);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i,x=X(i),y=Y(j),free=1-hold[q],up=sst(0,260,shore[q])*free,wx=x+110*fbm(x/420,y/420+4,3),wy=y+110*fbm(x/420+9,y/420,3);
    AIM[q]=base[q]+(shore[q]<0?0:up*(fbm(wx/620,wy/620,2)*170+(.5-Math.abs(fbm(wx/340+5,wy/340,3))*2)*40+fbm(x/90,y/90,2)*7));Z[q]=AIM[q]}
  const rec=new Int32Array(N),area=new Float64Array(N),NB=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[a+b*w,Math.hypot(a,b)*C]),order=new Int32Array(N),done=new Uint8Array(N);
  // fills every hollow that has no way out, working inward from the sea and the edge, and tells for each place where its water goes
  const flood=()=>{const heap=[],K=[];const push=(q,z)=>{let i=heap.length;heap.push(q);K.push(z);while(i){const p=(i-1)>>1;if(K[p]<=z)break;heap[i]=heap[p];K[i]=K[p];i=p}heap[i]=q;K[i]=z},pop=()=>{const q=heap[0],e=heap.pop(),z=K.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=z)break;heap[i]=heap[c];K[i]=K[c];i=c}heap[i]=e;K[i]=z}return q};
    done.fill(0);let n=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i;if(!i||!j||i===w-1||j===h-1||Z[q]<=0){done[q]=1;rec[q]=q;push(q,Z[q])}}
    while(heap.length){const q=pop();order[n++]=q;const i=q%w,j=(q/w)|0;if(!i||!j||i===w-1||j===h-1)continue;for(const[d]of NB){const p=q+d;if(done[p])continue;done[p]=1;rec[p]=q;if(Z[p]<=Z[q])Z[p]=Z[q]+.002;push(p,Z[p])}}return n};
  const ROUNDS=90,talus=.8;for(let t=0;t<ROUNDS;t++){const n=flood();
    // the steepest way down is the way of the water
    for(let k=0;k<n;k++){const q=order[k];if(rec[q]===q)continue;let b=(Z[q]-Z[rec[q]])/C*.75;for(const[d,l]of NB){const g=(Z[q]-Z[q+d])/l*(.75+.5*h2(q+d*7,t));if(g>b){b=g;rec[q]=q+d}}}
    area.fill(C*C);for(let k=n-1;k>=0;k--){const q=order[k];if(rec[q]!==q)area[rec[q]]+=area[q]}
    // water cuts, slopes that are too steep slide, and the land rises again toward what it is meant to be
    for(let k=0;k<n;k++){const q=order[k],p=rec[q];if(p===q||Z[q]<=0)continue;const f=.0085*Math.sqrt(area[q])*(1-hold[q]);Z[q]=(Z[q]+f*Z[p]+.035*(AIM[q]+22-Z[q]))/(1+f)}
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const q=j*w+i;if(Z[q]<=0)continue;const a=(Z[q-1]+Z[q+1]+Z[q-w]+Z[q+w])/4;Z[q]+=(a-Z[q])*.38*(1-hold[q]);for(const[d,l]of NB){const e=Z[q]-Z[q+d]-talus*l;if(e>0){Z[q]-=e*.2*(1-hold[q]);Z[q+d]+=e*.2*(1-hold[q+d])}}}
    for(let q=0;q<N;q++){Z[q]=mix(Z[q],base[q],hold[q]);if(shore[q]<-6&&hold[q]<.5)Z[q]=Math.min(Z[q],base[q])}}
  // water that has no way to the open sea is dry land
  {const wet=new Uint8Array(N),Q=[];for(let i=0;i<w;i++)if(Z[i]<=0){wet[i]=1;Q.push(i)}while(Q.length){const q=Q.pop(),i=q%w,j=(q/w)|0;for(const[d]of NB.slice(0,4)){const p=q+d;if(p<0||p>=N||!i&&d===-1||i===w-1&&d===1||wet[p]||Z[p]>0)continue;wet[p]=1;Q.push(p)}}for(let q=0;q<N;q++)if(Z[q]<=2&&!wet[q])Z[q]=2+.5*Math.max(0,Z[q]/2)}
  const cut=a=>{const W=w-2*PAD,H=h-2*PAD,o=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)o[j*W+i]=a[(j+PAD)*w+i+PAD];return o};
  return{heights:cut(Z),water:cut(area),away:cut(away),hold:cut(hold)}}
