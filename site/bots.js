// Bots: riders who ride by themselves, no two of them alike. In a race over the network (online.js, netrace.js) and in one at a single screen (race.js) they are the same ones.
import {autopilot} from './game.js';import {clamp} from './world.js';
const NAMES=['Ada','Bruno','Chiara','Dario'];
export const MOST=4;   // so many ride at one screen at most, people and bots together: for more the shaders have no room (SLOTS in main.js)
// what bot number i is called and what he wears: the six numbers of looks.js (sent)
export const bot=i=>({name:NAMES[i],look:[(i+3)%6,(i*3+1)%10,(i*2+3)%8,(i+2)%7,(i+1)%6,i%2],build:'',bot:1});
// how he rides this time. a, b, c: how far, how often and from when on he sways from the best line, lazy: how much he leaves out of the tuck, lies: how long he lies after a fall, seconds
export const mood=i=>({i,a:.1+.2*Math.random(),b:.5+Math.random(),c:9*Math.random(),lazy:.1+.2*i,lies:2.2+Math.random()});
const PUSH=10;   // so slow, m/s, he is never lazy: the key that tucks him also pushes (PUSHES in game.js), and on the climb at Bergün he would nearly stand
// what he does now, T seconds into the race
export const ways=(q,T)=>{const w=q.bot,a=autopilot(q);return{steer:clamp(a.steer+w.a*Math.sin(T*w.b+w.c),-1,1),slide:a.slide,tuck:a.tuck&&(q.v<PUSH||Math.sin(T*.21+w.c)>-.8+w.lazy)}};
