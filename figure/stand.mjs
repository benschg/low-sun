// The postures the figure is looked at and settled in, as the game reckons them (site/moves.js), without the game: how he stands in the wardrobe. The others come from rider/rec.py.
// node stand.mjs <WORK> [folder with own_<moment>_<build>.json from rec.py]   writes WORK/pose_<ward|tuck|stand|toe|heel>_<build>.json: 64 bones, each [w,x,y,z, x,y,z]
import fs from 'fs';import {Figure,MOVES} from '../site/motion.js';import {rig} from '../site/moves.js';
const [,,W,REC]=process.argv,M=JSON.parse(fs.readFileSync(new URL('../site/assets/rider.json',import.meta.url))).meta,NC=M.clip,own=n=>{try{return JSON.parse(fs.readFileSync(new URL(`../site/assets/own/${n}.json`,import.meta.url)))}catch{return null}};MOVES.own=true;
const at={wheel_fl:[-.0895,.335,-.083],wheel_fr:[.0895,.335,-.083],wheel_bl:[-.0895,-.335,-.083],wheel_br:[.0895,-.335,-.083],puck_l:[.51326,-.25601,.9909],puck_r:[-.51326,-.25601,.9909]},spots=Object.entries(at).map(([n,c])=>({c,b:M.bones.indexOf(n[0]==='w'?n:'hand_'+n[5])}));
const builds={};for(const b of['strong','slim','heavy']){const h=b==='strong'?own('rider')?.meta:own(b);if(h)builds[b]={joints:h.joints,measures:h.measures}}
for(const b of['strong','slim','heavy']){const{fig,boneQ,boneT}=rig({...M,builds},spots,b,NC),k=2*NC+Math.round(1.95*60);fig.mix([{i:k,f:0,w:1}],boneQ,boneT);const Q=fig.pose({lean:0},null);fs.writeFileSync(`${W}/pose_ward_${b}.json`,JSON.stringify(Q.map(x=>[...x].slice(0,7))));
  if(REC)for(const m of['tuck','stand','toe','heel']){const l=JSON.parse(fs.readFileSync(`${REC}/own_${m}_${b}.json`));fs.writeFileSync(`${W}/pose_${m}_${b}.json`,JSON.stringify(l.at(-1).q))}
  console.log(b,'ward: upper arm',Q[M.bones.indexOf('upperarm_l')].slice(0,4).map(x=>x.toFixed(2)).join(' '))}
