// Walls and parapets of stone that reach into the lane of a road in winter. In summer they stand beside the asphalt, where nobody gets to. The plough clears the snow right up to them, wider than the asphalt is, so whoever rides at the edge there would sit in the stone. Beside them he is held farther in than by the bank of snow (snow.js), and whoever falls against one stays before it, and so does the camera
// STONE, in the run file: [from, to, side, reach, high]: metres of the road, 1 right, -1 left, how far it reaches into the lane and how high it stands over the road, m. k2/stones.py finds them in the world as it is drawn, and says whether they still fit
import {halfAt,sst} from './world.js';
// ROOM: so far from the stone his middle stays: before a high wall all of him has to have room, over a low one he leans, and only the sledge must not touch it. TALL: from here on it is a high one. EDGE: how near the edge of the lane the bank lets him come (NEAR in snow.js). LEAD, PAST: so many metres before it he is led in, and so many after it he still is, for he is longer than his middle. STOPS: how high a wall has to be for one who falls to stay before it, over a low one he goes. GLASS: so far from it the camera stays
const ROOM=[.35,.5],TALL=.45,EDGE=.3,LEAD=9,PAST=1.5,STOPS=.7,GLASS=.45;
export const walled=(road,STONE)=>{
  const more=(s,o)=>{let m=0;for(const[a,b,d,reach,high]of STONE)if(d===o&&s>a-LEAD&&s<b+PAST)m=Math.max(m,(reach+ROOM[high>TALL?1:0]-EDGE)*sst(a-LEAD,a-1,s));return m},
    // how far they stand from the middle of the road, every two metres, as the wall of a gorge does (WALL in run-kueblis.js)
    stand=o=>{const l=Array(Math.ceil(Math.max(...STONE.map(q=>q[1]))/2)+4).fill(99);for(const[a,b,d,reach,high]of STONE)if(d===o&&high>=STOPS)for(let i=Math.floor(a/2);i<=Math.ceil(b/2);i++)l[i]=Math.min(l[i],road.HALF(i*2)-reach);return l},
    // and the camera while he rides: it stands farther out than he does in some bends, and would look at him through the wall. led in and out again as he is
    eye=(u,s)=>{const o=Math.sign(u);let w=Math.abs(u);for(const[a,b,d,reach,high]of STONE)if(d===o&&high>=STOPS&&s>a-LEAD&&s<b+LEAD)w=Math.min(w,Math.max(0,halfAt(s)-reach-GLASS)+3*(1-sst(a-LEAD,a-1,s)*(1-sst(b+1,b+LEAD,s))));return o*w};
  return{...road,STONE,WALL:{behind:true,R:stand(1),L:stand(-1)},EYE:eye,
    // the bank itself, only farther in. who runs so hard at it that snow would no longer hold him falls there, and not behind the wall
    BANK:(r,e,dt)=>{const o=Math.sign(r.u),m=more(r.s,o);if(!m)return road.BANK(r,e,dt);r.u+=o*m;const held=road.BANK(r,e,dt);r.u-=o*m;if(held||Math.abs(r.u)+m<=halfAt(r.s)-EDGE)return held;r.tumble();return true}}};
