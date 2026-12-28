// The camper van
// what each vertex belongs to (first shader value): 30 shell, 31 wheel. more in CAMPER below
import {KINDS} from './kinds.js';import {Mesh,skin,bar,box,sheet,wheels,weld} from './bodywork.js';
const K=KINDS[3];
export function camper(){const m=new Mesh(),[x,y0,y1,z0,z1]=K.body,[a,b0,b1,c0,c1]=K.cabin;box(m,[0,(y0+y1)/2,(z0+z1)/2],[x,(y1-y0)/2,(z1-z0)/2],30);box(m,[0,(b0+b1)/2,(c0+c1)/2],[a,(b1-b0)/2,(c1-c0)/2],30);
  const r=K.wheels[2];wheels(m,K.wheels,[[.02,.06],[r*.6,.06],[r*.7,.08],[r*.95,.09],[r,.07],[r,-.07],[r*.95,-.09],[r*.6,-.09]],31);return m.done()}
export const CAMPER=/*wgsl*/`
fn camperC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{var k=plain_(paint,.35,1.);if(kd==31){k=tyre_(ci,r,wd,e,select(-1.72,1.88,r.y>0.),.335,.86,.08);}return k;}
`;
