// What one can ride down on, and all that riding makes of it. It is made like builds.js: every number stands here and nowhere else, and the ride multiplies it with those of the rider's build (riding). The longboard is the ride as it always was: each of its numbers is the one that changes nothing, so it stays the same to the last digit (k2/builds.mjs, k2/vehicles.mjs).
// key    its name in the address, in what is kept and in what the others in a race are told. six letters at most, a to z: it is sent behind the word of the build, and the room takes no word of more than twelve (room/room.js)
// kg     what it weighs more than the longboard. two who touch share the push by it
// air, kick, turn, quick, grip, brake, wake, firm, punch, wide, slip, care   as in builds.js, times what the build has. wheels, late, lead: on top of what the build has
// stiff  how much less it holds in a bend as narrow as a hairpin than in a wide one, because it hardly turns by leaning. 0: as much, 1: not at all. in a slide it brakes him the more there (ACROSS in game.js)
// room   like care and lead only for whoever rides by himself (autopilot in game.js): how much farther than on the longboard he keeps from whoever comes toward him, metres. where it is not 0 he also looks to both sides before he slides (LOOKS)
// skid   how far a slide turns it across the road, 1 as far as the longboard. 0: it has brakes, and the key for the slide works those: it stays straight, and the rider can steer while he brakes
// soft   how much its tyres swallow of the road, 0 to 1: how loud they roll, and what is heard and felt of joints and pebbles. what is seen of it is rough
// pump   1: he gets going without a foot on the road, by drawing two waves with his feet that cross and part (pump.js). kick is then how much that gives him
// rough  how much of an uneven road shakes him and the camera, and comes into the gamepad (times what soft leaves of it). note: how much higher its wheels sound than those of the longboard
// ends   how slow he gets in a slide before it ends by itself, m/s. it takes 7 to begin one. where both are the same he goes in and out of it as long as the key is held on a slope that keeps him at that speed
// bar    1: he holds a bar with both hands and stands planted: he does not sway as on a board, leans into a bend once and stays there (holds in motion.js), and whoever rides by himself does not weave on a straight (evenly in game.js)
// says   what it is good at, for the wardrobe: speed, handling, brakes, 1 to 5
// size   its measures, metres: up: how high the middle of its deck is over the road, half: half as long as the deck, wide: half as wide, axle: how far ahead of the middle and behind it the wheels are, track: how far to the side, hub: how far below, r: a wheel's radius. tail: how much higher the end of its tail is than its middle, because it bends up. shift: how far the deck lies ahead of where the longboard's would, under the same feet. long: only for what is longer than he is wide with his arms out: how far it reaches behind and ahead of him, for the wardrobe
//        hold: where the hand holds the front truck at the end of a ride, ahead of the deck's middle and over it (less than 0: below it), if that is another place on it than on the longboard
// see    only for what does not fill its small picture in the wardrobe as it should (whole in fitting.js): how high the middle of the picture is over the road, how much it shows from top to bottom and from side to side, and how far ahead its middle is, metres
// falls  what happens to it when he falls off: its weight in kg, and half its length for the way it tumbles (body.js)
// gone   what of his own he leaves at home for it: the pucks under his gloves, where the hands hold a bar
// load   fetches what belongs to it alone: its shape, its pictures and how one stands on it. nothing for the longboard, which is part of the rider's own file. what such a file has to bring is told in HANDOFF.md ("Vehicles")
const PLAIN={kg:0,air:1,wheels:0,kick:1,turn:1,late:0,quick:1,grip:1,brake:1,care:1,lead:0,wake:1,firm:1,punch:1,wide:1,slip:1,skid:1,soft:0,stiff:0,room:0,pump:0,rough:1,note:1,ends:7,bar:0};
export const VEHICLES=[
  {key:'board',name:'Longboard',says:[4,3,4],size:{up:.118,half:.470,wide:.1185,axle:.335,track:.0895,hub:.083,r:.035,tail:0,shift:0},falls:{kg:4,half:.45}},
  // short and light, on soft wheels: it turns at once and is pushed along easily, but it is slower downhill, and a slide holds less
  {key:'cruise',name:'Cruiser',kg:-1.4,air:1.03,wheels:.05,kick:1.12,turn:1.14,quick:1.1,grip:.97,brake:.92,care:1.08,lead:.03,firm:.95,says:[3,5,3],size:{up:.113,half:.345,wide:.102,axle:.212,track:.0775,hub:.083,r:.030,tail:.036,shift:.055},falls:{kg:2.6,half:.33},load:()=>import('./v-cruise.js')},
  // stiff and low, on big hard wheels that hold: it runs faster and lies calm at speed, but it goes into a bend late, comes round slowly, is heavy to push, and a slide on it is long
  {key:'down',name:'Downhill board',kg:.6,air:.965,wheels:-.02,kick:.88,turn:.86,late:.05,quick:.94,grip:1.05,stiff:.27,brake:.95,care:1.04,lead:.04,room:.35,firm:1.03,says:[5,2,2],size:{up:.0815,half:.465,wide:.123,axle:.340,track:.088,hub:.045,r:.0365,tail:.011,shift:.042,hold:[.354,-.038]},falls:{kg:4.6,half:.445},load:()=>import('./v-down.js')},
  // what is hired at the top of a lift: large tyres with air in them, a bar to hold on to, the best brakes. it rolls calmly over everything and holds its line, but turns in softly, and he stands taller in the wind behind it. up, half, wide: of its footboard. axle, hub, r: of its front wheel, the rear one is smaller (v-trotti.js)
  {key:'trotti',name:'Trottinett',kg:7,air:1.06,wheels:-.01,kick:1.04,turn:.93,late:.02,quick:.92,grip:1.05,brake:1.25,care:.95,firm:1.04,wide:1.1,skid:0,soft:.75,bar:1,says:[3,3,5],size:{up:.125,half:.224,wide:.075,axle:.64,track:.02,hub:-.125,r:.25,tail:0,shift:.06,long:[-.67,.95]},gone:['puck_l','puck_r'],falls:{kg:11,half:.78,more:[[-.31,.24,.80,.022],[.31,.24,.80,.022],[-.075,-.07,-.115,.02],[.075,-.07,-.115,.02]]},load:()=>import('./v-trotti.js')},
  // two small plates, one under each foot: nothing turns quicker, but the wheels are small and hard, he stands up in the wind more than he can fold, and there is little that keeps them straight. in size the deck is the space between his feet (v-skates.js)
  {key:'skates',name:'Freeskates',kg:-2.5,air:1.33,wheels:.08,kick:.8,pump:1,turn:1.25,quick:1.2,grip:.95,brake:1.04,care:1.15,lead:.05,firm:.88,rough:1.6,note:1.22,ends:5.5,says:[2,5,4],size:{up:.0955,half:.308,wide:.0935,axle:.22,track:0,hub:.0595,r:.036,tail:0,shift:.07},see:[.05,.40,.64,-.05],falls:{kg:1.8,half:.09},load:()=>import('./v-skates.js')}].map(v=>({...PLAIN,...v}));
export const BOARD=VEHICLES[0],GOOD=['Speed','Handling','Brakes'];
// the one that is meant by a word, or by one of them. whatever is none, or missing, is the longboard
export const mount=x=>VEHICLES.find(v=>v.key===x||v===x)||BOARD;
// the numbers of a rider on his vehicle. on the longboard they are those of his build themselves
const TIMES=['air','kick','turn','quick','grip','brake','care','wake','firm','punch','wide','slip'],PLUS=['kg','wheels','late','lead'],both=new Map();
export const riding=(b,v)=>{if(v===BOARD)return b;const k=b.key+' '+v.key;let o=both.get(k);if(!o){o={...b,on:v};for(const n of TIMES)o[n]=b[n]*v[n];for(const n of PLUS)o[n]=b[n]+v[n];both.set(k,o)}return o};
// what the key for the slide does on it, in a word
export const slowing=v=>v.skid?'Slide':'Brake';
// build and vehicle in one word, for the others in a race, and out of it again. a game that knows no vehicles takes such a word for no build of its own, and shows somebody strong on a longboard
export const worded=(build,v)=>v&&v!=='board'?build+v:build,unworded=w=>{const v=VEHICLES.find(v=>v!==BOARD&&typeof w==='string'&&w.endsWith(v.key));return v?[w.slice(0,-v.key.length),v.key]:[w,'board']};
// what has been fetched of them. need: fetches it. if it did not come it says so once, and whoever asks AGAIN seconds later or more sets off another try. that one goes to another address: a browser remembers a script that failed, and does not ask the network for it a second time. here: what is there now, or nothing: until then he is seen on the longboard
const had={},asked={},missed={},AGAIN=4;
export const need=x=>{const v=mount(x),k=v.key,n=missed[k];if(!v.load)return Promise.resolve(null);return asked[k]??=(n?import(`./v-${k}.js?again=${n}`):v.load()).then(m=>had[k]={...m,key:k,size:v.size}).catch(e=>{missed[k]=(n||0)+1;console.warn(k,e.message);setTimeout(()=>delete asked[k],AGAIN*1e3);throw e})};
export const here=x=>had[mount(x).key]||null;
// it is drawn as a piece, like the clothes (garments.js): an entry like those of looks.js, or nothing for the longboard. gone: the longboard, in whose place it comes
const GONE=['deck','truck_f','truck_b','wheel_fl','wheel_fr','wheel_bl','wheel_br'],pieces={};
export const piece=x=>{const v=mount(x);return v.load?pieces[v.key]??={file:'on/'+v.key,gone:v.gone?GONE.concat(v.gone):GONE,make:()=>need(v)}:null};
export const made=file=>file.startsWith('on/')?need(file.slice(3)):null;
