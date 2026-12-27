// Two roads in one world. The road to Rüti leaves the one to Schiers below Buchen; as far as there the two are one and the same, so they have one world, and what belongs to the lane down to Rüti is kept in it behind the end of the road to Schiers, as if that one went on there: metre s of the lane is found at s+JUMP.
// TWIN, in the run file of either road: {TO: the other one, AT: where the two part}, and of the road that is kept behind: FROM: from this metre on, a little above the fork, it has a place of its own in the world, JUMP: so many metres farther back
// where in the world a metre of a road is kept
export const stored=(run,s)=>{const t=run.TWIN;return t?.JUMP&&s>=t.FROM?s+t.JUMP:s};
// the two as one long road, for whoever builds the world or draws it. A: the road that comes first, B: the one kept behind it, a, b: their lines. between the end of the one and the beginning of the other there is nothing (gap: from where to where no ground may be laid)
export function whole(A,B,a,b){const{AT,FROM,JUMP}=B.TWIN,st=a.step,n=a.n,g=Math.round((FROM+JUMP)/st),k=Math.round(FROM/st),N=g+b.n-k,p=Object.create(Object.getPrototypeOf(a)),half=(n+g)>>1;
  for(const c of['X','Y','Z','H','K','G']){const o=new Array(N);for(let i=0;i<N;i++)o[i]=i<n?a[c][i]:i<half?a[c][n-1]:i<g?b[c][k]:b[c][i-g+k];p[c]=o}
  Object.assign(p,{step:st,n:N,len:N*st,first:a.len,second:FROM+JUMP,gap:[a.len,AT+JUMP],part:s=>s<half*st?[0,a.len-1]:[FROM+JUMP,N*st-1]});
  return{path:p,HALF:s=>s<half*st?A.HALF(s):B.HALF(s-JUMP),BRIDGES:[...A.BRIDGES||[],...(B.BRIDGES||[]).filter(([s])=>s>AT).map(([s,e])=>[s+JUMP,e+JUMP])]}}
// for whoever draws: the run files of both roads, their lines, and the two as one, with a run file for that. nothing, if a road has its world for itself. W: world.js. the road in use stays in use
export async function twins(W,run){if(!run.TWIN)return null;const o=(await import(`./run-${run.TWIN.TO}.js`)).default,runs=run.TWIN.JUMP?[o,run]:[run,o],was=W.RUN,paths=runs.map(r=>{W.use(r);return new W.Path()});W.use(was);const{path,HALF,BRIDGES}=whole(...runs,...paths);return{runs,paths,line:path,run:{...runs[0],HALF,BRIDGES}}}
// what of the world lies between the metres a and b of a road that parts: on either way behind the fork the same metres count, so that whoever has just taken the one still sees the other. each stretch with how much farther back it is kept
export const both=(run,line,a,b)=>{const{AT}=run.TWIN,J=line.gap[1]-AT;return[...a<line.first?[[a,Math.min(b,line.first),0]]:[],...b>AT?[[Math.max(a,AT)+J,b+J,J]]:[]]};
// the rows of a net laid along the long road between which nothing is laid. rows: how many there are up to the end of the first road, ds: how far apart
export const hole=(path,rows,ds)=>[rows-1,Math.floor(path.gap[1]/ds)];
