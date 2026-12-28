// Writes site/assets/own/<build>_folds.bin: the shapes of the clothes (tuck, stand, toe, heel, loose) as the way of each point from its place at rest, how open it is to the light in each of them, and one byte for every point of the figure. As FORM.md says.
// And keys.json: the postures the shapes were made in, by which the game mixes them. They must be those of the figure as it is now, or he wears a mix of all four in every crouch.
// POSES=<folder>: the postures lie there and not in WORK.
// node folds.mjs <folder with rider.bin ...> <WORK with pose_<shape>_<build>.json and, once there are any, folds_<build>_<shape>.f32 (3 numbers for each point of the cloth)> [build]
import fs from 'fs';process.env.OUT??=process.argv[3]+'/js/';const L=await import('../rider/lib.mjs'),{skin}=await import('../rider/cloth.mjs'),{open,wheels}=await import('../rider/light.mjs');
const [,,D,W,only]=process.argv,S=L.load(D+'/rider'),n=S.P.length/3,ncl=S.meta.ncl,SH=['tuck','stand','toe','heel','loose'],REST=null;
for(const b of only?[only]:['strong','slim','heavy']){let P=S.P;if(b!=='strong'){const h=JSON.parse(fs.readFileSync(`${D}/${b}.json`)),q=new Int16Array(fs.readFileSync(`${D}/${b}.bin`).buffer.slice(0));P=Float32Array.from(S.P,(x,i)=>x+q[i]*h.step)}
  const o=new Int16Array(ncl*SH.length*4),all=new Float32Array(n);let far=0;
  SH.forEach((s,k)=>{const f=`${W}/folds_${b}_${s}.f32`,R=Float32Array.from(P);if(fs.existsSync(f)){const d=new Float32Array(fs.readFileSync(f).buffer.slice(0));for(let i=0;i<ncl*3;i++){R[i]+=d[i];far=Math.max(far,Math.abs(d[i]));o[(i/3|0)*SH.length*4+k*4+i%3]=Math.max(-32767,Math.min(32767,Math.round(d[i]*2e4)))}}
    const p=`${process.env.POSES||W}/pose_${s}_${b}.json`,X=fs.existsSync(p)?Float32Array.from(skin(R,S.bi,S.bw,JSON.parse(fs.readFileSync(p)),new Float64Array(R.length))):R,N=L.normals(X,S.T);
    /* points doubled along the picture's seams share one normal */for(const g of[N]){const m=new Float32Array(g.length);for(let i=0;i<n;i++)for(let j=0;j<3;j++)m[S.same[i]*3+j]+=g[i*3+j];for(let i=0;i<n;i++){const a=S.same[i]*3,l=Math.hypot(m[a],m[a+1],m[a+2])||1;for(let j=0;j<3;j++)g[i*3+j]=m[a+j]/l}}
    const v=wheels(open(X,N,S.T),S.pid);for(let i=0;i<ncl;i++)o[i*SH.length*4+k*4+3]=Math.round(32767*Math.min(1,v[i*4]));if(k<4)for(let i=0;i<n;i++)all[i]+=v[i*4]/4});
  fs.writeFileSync(`${D}/${b}_folds.bin`,Buffer.concat([Buffer.from(o.buffer),Buffer.from(Uint8Array.from(all,x=>Math.round(255*Math.min(1,x))))]));console.log(b,'folds up to mm',(far*1e3).toFixed(0),'mean openness',(all.reduce((a,x)=>a+x,0)/n).toFixed(2))}
{const {posture,SHAPES}=await import('../site/wear.js'),{BONES:names}=await import('../site/skeleton.js'),f=D+'/keys.json',at=(b,k)=>`${process.env.POSES||W}/pose_${k}_${b}.json`,keys={};
 for(const b of['strong','slim','heavy'])keys[b]=SH.slice(0,4).map(k=>posture(JSON.parse(fs.readFileSync(at(b,k))),names).map(x=>+x.toFixed(4)));fs.writeFileSync(f,JSON.stringify({shapes:SHAPES,keys}))}
