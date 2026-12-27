// Which of his stored folds the new rider wears, by how he stands at this moment: the clothes were worked out ahead of time in a few postures (rider/cloth.mjs, rider/levels.mjs), and he wears a mix of those whose posture his own comes nearest to. The same for the full rider (own.js), the levels (levels.js), the wardrobe, and riders from other computers: nothing but the bones is needed.
// The shapes, in the order in which they lie in the files. the last one is for somebody thrown off his board: clothes as they are cut
export const SHAPES=['tuck','stand','toe','heel','loose'];
// what a posture is told by: how these bones are turned against each other, and how much each of them counts for the clothes
const BY=[['pelvis','thigh_l',1],['pelvis','thigh_r',1],['pelvis','spine_03',1],['spine_03','upperarm_l',.35],['spine_03','upperarm_r',.35]];
let ids=null;
// Q: his bones, w x y z first. gives four numbers for each pair
export const posture=(Q,names)=>{ids??=BY.map(([a,b])=>[names.indexOf(a),names.indexOf(b)]);const o=[];for(const[a,b]of ids){const[w,x,y,z]=Q[a],[W,X,Y,Z]=Q[b];o.push(w*W+x*X+y*Y+z*Z,w*X-x*W-y*Z+z*Y,w*Y+x*Z-y*W-z*X,w*Z-x*Y+y*X-z*W)}return o};
// keys: the postures the shapes were made in, those of his build. o: takes the share of each shape. fallen: 0 on his board, 1 thrown off it
export const wear=(keys,Q,names,fallen=0,o=[])=>{const p=posture(Q,names),n=keys.length;let s=0;for(let k=0;k<n;k++){let d=0;for(let j=0;j<BY.length;j++){const i=j*4,q=keys[k],c=p[i]*q[i]+p[i+1]*q[i+1]+p[i+2]*q[i+2]+p[i+3]*q[i+3];d+=BY[j][2]*Math.max(0,1-c*c)}s+=o[k]=1/(d*d+1e-5)}for(let k=0;k<n;k++)o[k]*=(1-fallen)/s;o[n]=fallen;return o};
