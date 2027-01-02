// The kinds of cars on the road, and how large each is. Whoever needs a car's size reads it here: the ride (who touches it), the body that falls against it, shade and mirrors in the shaders.
// Metres from the middle of the car, y forward, z up from the road. A car's shape is in a file of its own: car.js, rally.js, pickup.js, camper.js, mini.js, postbus.js, skibus.js
// half: half its width, long: from its middle to its nose. wheels: rear axle, front axle, radius of a wheel, and from the middle of the car to the middle of a tyre
// body, cabin: two boxes [x half, y from, y to, z from, z to] that stand for it in shade and mirrors
// screen: where the windscreen begins, bonnet, roof: how high they are, back: where the cabin ends behind (all four for body.js). sit: how far the driver sits from where he does in the wagon
// in: the room seen through its windows [x half, y from, y to, z from, z to]. rows: how many rows of seats
export const KINDS=[
  {name:'wagon',half:.86,long:2.30,wheels:[-1.32,1.36,.318,.735],body:[.86,-2.27,2.29,.10,.93],cabin:[.67,-1.98,.66,.92,1.385],screen:.75,bonnet:.90,roof:1.55,back:2.36,sit:[0,0,0],in:[.72,-1.96,1.02,.70,1.36],rows:2},
  {name:'rally',half:.86,long:2.30,wheels:[-1.32,1.36,.318,.735],body:[.86,-2.27,2.29,.10,.93],cabin:[.67,-1.98,.66,.92,1.385],screen:.75,bonnet:.90,roof:1.55,back:2.36,sit:[0,0,0],in:[.72,-1.96,1.02,.70,1.36],rows:2},
  {name:'pickup',half:.95,long:2.60,wheels:[-1.62,1.62,.354,.79],body:[.93,-2.57,2.57,.36,1.10],cabin:[.72,-.62,.68,1.08,1.77],screen:1.00,bonnet:1.17,roof:1.80,back:.62,sit:[0,.13,.29],in:[.80,-.485,1.25,.90,1.735],rows:1},
  {name:'camper',half:1.03,long:2.78,wheels:[-1.72,1.88,.350,.86],body:[1.00,-2.66,2.72,.27,1.30],cabin:[.93,-2.52,2.32,1.28,2.42],screen:2.42,bonnet:1.24,roof:2.53,back:2.77,sit:[-.05,1.50,.53],in:[.92,-2.52,2.50,.90,2.03],rows:1},
  {name:'mini',half:.75,long:1.63,wheels:[-1.02,1.04,.262,.625],body:[.74,-1.61,1.61,.12,.84],cabin:[.60,-1.40,.52,.82,1.34],screen:.62,bonnet:.84,roof:1.36,back:1.62,sit:[.06,-.10,-.05],in:[.62,-1.36,.86,.62,1.31],rows:2},
  {name:'postbus',half:1.17,long:4.20,wheels:[-2.20,2.35,.42,.98],body:[1.16,-4.18,4.18,.26,1.42],cabin:[1.12,-4.14,4.05,1.40,2.96],screen:3.80,bonnet:1.40,roof:3.00,back:4.20,sit:[-.18,3.10,.82],in:[1.10,-4.05,4.02,.50,2.62],rows:5},
  // the small bus that brings people and sledges up in winter. rush: it drives as rush.js says. near: from how close it pays to get past, m
  {name:'skibus',rush:1,near:.87,half:.97,long:3.45,wheels:[-1.75,2.28,.36,.80],body:[.95,-3.42,3.42,.28,1.32],cabin:[.92,-3.40,2.30,1.30,2.72],screen:2.45,bonnet:1.18,roof:2.75,back:3.42,sit:[-.05,1.42,.50],in:[.90,-2.45,2.36,.75,2.06],rows:1}];
// a number of the table as the shaders want it
const f=x=>{const s=String(+x.toFixed(4));return/[.]/.test(s)?s:s+'.'},v3=l=>`vec3f(${l.map(f)})`,all=(t,g)=>`array<${t},${KINDS.length}>(${KINDS.map(g)})`;
export const TABLE=/*wgsl*/`
// the kinds of cars (kinds.js): wheels, and the two boxes that stand for each
const KW=${all('vec4f',k=>`vec4f(${k.wheels.map(f)})`)};
const KL=${all('vec3f',k=>v3([-k.body[0],k.body[1],k.body[3]]))};const KH=${all('vec3f',k=>v3([k.body[0],k.body[2],k.body[4]]))};
const KM=${all('vec3f',k=>v3([-k.cabin[0],k.cabin[1],k.cabin[3]]))};const KN=${all('vec3f',k=>v3([k.cabin[0],k.cabin[2],k.cabin[4]]))};
const KS=${all('vec3f',k=>v3(k.sit))};const KI=${all('vec3f',k=>v3([-k.in[0],k.in[1],k.in[3]]))};const KJ=${all('vec3f',k=>v3([k.in[0],k.in[2],k.in[4]]))};
// how far off its shade can matter, squared
const KR=${all('f32',k=>f(k.roof>2.8?1150:k.roof>2?900:k.roof>1.6?560:340))};
// how large a ball holds all of it, squared, and how many rows of seats stand in it
const KQ=${all('f32',k=>f(k.half<.87&&k.long===2.3?7:k.long**2+k.half**2+k.roof**2/3))};const KO=${all('i32',k=>k.rows)};
fn kindOf(i:i32)->i32{return i32(F.carC[i].b*.5);}
// what the file of a car says of a point on it. n: how its surface is tilted there, seen from the car. gl: 1 is window glass, mr: 1 is a lamp or a plate on which no dirt lies
struct Look{alb:vec3f,rg:f32,f0:vec3f,coat:f32,emi:vec3f,occ:f32,n:vec3f,gl:f32};
`;
// what a car is painted that is not a wagon. the wagon has the colours of the road's own list
export const PAINTS={pickup:[[.245,.033,.024],[.045,.095,.060],[.36,.36,.34],[.045,.075,.13],[.42,.30,.12]],camper:[[.56,.185,.030],[.10,.23,.22],[.20,.27,.13],[.44,.31,.07],[.09,.17,.30]],postbus:[[.84,.447,.007],[.832,.444,.007]],skibus:[[.46,.013,.010],[.456,.013,.010],[.452,.013,.010],[.448,.013,.010]],mini:[[.34,.022,.020],[.022,.085,.045],[.52,.36,.03],[.10,.24,.36],[.50,.48,.42]]};
