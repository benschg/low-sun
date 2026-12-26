import fs from 'fs';import {Figure,xf} from '/home/claude/schiers/site/motion.js';const M=JSON.parse(fs.readFileSync('/home/claude/schiers/site/assets/rider.json')).meta;
const P=M.bones,spots=['wheel_fl','wheel_fr','wheel_bl','wheel_br'].map(n=>({b:P.indexOf(n),c:[0,0,0]})).concat(['hand_l','hand_r'].map(n=>({b:P.indexOf(n),c:[0,0,0]})));let F;try{F=new Figure(P,M.joints,spots)}catch(e){console.log(e.message);process.exit()}
const Q=P.map(()=>[1,0,0,0,0,0,.12]);
// a sideways stance: each foot carried to its place and turned about 55 degrees off the way ahead
const put=(n,x,y,a)=>{for(const k of['foot_'+n,'ball_'+n]){const i=P.indexOf(k),W=M.joints['foot_'+n],c=Math.cos(a/2),s=Math.sin(a/2);Q[i]=[c,0,0,s,0,0,0];const r=xf(Q[i],W);Q[i][4]=x-r[0];Q[i][5]=y-r[1];Q[i][6]=.12}};
put('l',-.03,.20,1.9);put('r',-.03,-.2,1.6);const f=F.legs[0],t=[0,-.055,-0];
for(const w of[0,.5,1])for(const ph of[.05,.45]){const K=F.stride(Q,{ph,w}),g=K.b?0:1,W=xf(Q[F.legs[g].ft],F.legs[g].W),R=K.feet[g],q=xf(Q[F.legs[g].ft],[F.legs[g].W[0],F.legs[g].W[1]-.055,F.legs[g].W[2]]),d=[q[0]-W[0],q[1]-W[1]],c=Math.cos(R),s=Math.sin(R),m=[d[0]*c-d[1]*s,d[0]*s+d[1]*c];console.log('w',w,'ph',ph,'front foot middle x',(K.T[g][0]+m[0]).toFixed(3),'y',(K.T[g][1]+m[1]).toFixed(3),'pointing',(Math.atan2(m[0],m[1])*57.3).toFixed(0)+'°','shift',K.shift.map(x=>x.toFixed(2)).join(' '))}
