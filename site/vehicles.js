// What one can ride down on, and all that riding makes of it. It is made like builds.js: every number stands here and nowhere else, and the ride multiplies it with those of the rider's build (riding). The longboard is the ride as it always was: each of its numbers is the one that changes nothing, so it stays the same to the last digit (k2/builds.mjs, k2/vehicles.mjs).
import * as SEASON from './season.js';
// key    its name in the address, in what is kept and in what the others in a race are told. six letters at most, a to z: it is sent behind the word of the build, and the room takes no word of more than twelve (room/room.js)
// kg     what it weighs more than the longboard. two who touch share the push by it
// air, kick, turn, quick, grip, brake, wake, firm, punch, wide, slip, care   as in builds.js, times what the build has. wheels, late, lead: on top of what the build has
// stiff  how much less it holds in a bend as narrow as a hairpin than in a wide one, because it hardly turns by leaning. 0: as much, 1: not at all. in a slide it brakes him the more there (ACROSS in game.js)
// room   like care and lead only for whoever rides by himself (autopilot in game.js): how much farther than on the longboard he keeps from whoever comes toward him, metres. where it is not 0 he also looks to both sides before he slides (LOOKS)
// skid   how far a slide turns it across the road, 1 as far as the longboard. 0: it has brakes, and the key for the slide works those: it stays straight, and the rider can steer while he brakes. in between a part of each
// soft   how much its tyres swallow of the road, 0 to 1: how loud they roll, and what is heard and felt of joints and pebbles
// bar    1: he holds a bar with both hands and stands planted: he does not sway as on a board, leans into a bend once and stays there (holds in motion.js), and whoever rides by himself does not weave on a straight (evenly in game.js)
// slows  what the key for the slide does on it, in a word, for the page: Slide or Brake. tucks: the same for the key to go faster, stands: for the button on a phone with which one does not
// tips   what the hints on the first rides say behind the one, behind the other, and behind that when he hardly moves (play.js)
// drift  1: it has a heading of its own beside the way it slides, and all that is reckoned in drift.js. 0: it stands across only as far as skid says
// feels  how fast it feels against how fast it is, for the camera and what streaks past: whoever sits a hand over the snow feels more of it
// pays   from which speed on a slide pays points, m/s, and over how many more it pays ever more
// snow   it is for snow, and for nothing else (season.js). what follows only a sledge has, and without it everything is as on wheels:
//        least: how slow it still slides, or is braked, m/s. floor: so slow it never gets, 3 m/s without it. pushes: up to which speed he pushes it, m/s: when he begins, and once he is at it (PUSHES in game.js)
//        sink, slick: how much of the loose snow and of the ice it feels, 1 as much as a Davoser (snow.js)
// tail   only with brakes: how far the tail comes round when he brakes hard in a bend, radians: the rear wheels stop, slip outward and turn him into it, and he steers against that. 0: it stays in line (ROUND in game.js)
// sweep  how far he rolls past his foot in one push, metres: less where something stands in the way of it behind the deck (push.js)
// tread  how wide a mark its rear tyres leave where they stop, metres, half of it. the width of the tread, a scooter's is narrow (main.js)
// says   what it is good at, for the wardrobe: speed, handling, brakes, 1 to 5
// lies   for somebody who does not fold up but lies back: what is then left of the air that holds him back, of the hold in a bend and of the steering, each as a share of what folding up on the longboard leaves (DRAG, HOLDS in game.js)
// seen   how much higher, farther back and farther to the right the camera of the ride goes while he is folded up or lies back, metres: [0,0,0] as on the longboard. from straight behind one who lies back is a helmet and no body, from a little beside one sees all of him. hand: how much of the swing of the hand that holds it is left, 1 all of it. with it goes how far the camera leans into a bend: under one who stands the board leans too, a sledge stays flat
// size   its measures, metres: up: how high the middle of its deck is over the road, half: half as long as the deck, wide: half as wide, axle: how far ahead of the middle and behind it the wheels are, track: how far to the side, hub: how far below, r: a wheel's radius. tail: how much higher the end of its tail is than its middle, because it bends up. shift: how far the deck lies ahead of where the longboard's would, under the same feet. long: only for what is longer than he is wide with his arms out: how far it reaches behind and ahead of him, for the wardrobe
//        hold: where the hand holds the front truck at the end of a ride, ahead of the deck's middle and over it (less than 0: below it), if that is another place on it than on the longboard
// falls  what happens to it when he falls off: its weight in kg, and half its length for the way it tumbles (body.js)
// gone   what of his own he leaves at home for it: the pucks under his gloves, where the hands hold a bar
// see    how its small picture in the wardrobe is framed, if it does not fit as others do: how high the middle, how much from top to bottom and from side to side, how far ahead, metres (NEAR in fitting.js)
// load   fetches what belongs to it alone: its shape, its pictures and how one stands on it. nothing for the longboard, which is part of the rider's own file. what such a file has to bring is told in HANDOFF.md ("Vehicles")
const PLAIN={kg:0,air:1,wheels:0,kick:1,turn:1,late:0,quick:1,grip:1,brake:1,care:1,lead:0,wake:1,firm:1,punch:1,wide:1,slip:1,stiff:0,room:0,skid:1,tail:0,sweep:.77,tread:.017,soft:0,bar:0,slows:'Slide',tucks:'Tuck',stands:'Stand',drift:0,feels:1,pays:[13.4,14.8],tips:['through the bend','to go faster','to push with your foot'],sink:1,slick:1,lies:[1,1,1],seen:[0,0,0],hand:1};
export const VEHICLES=[
  {key:'board',name:'Longboard',says:[4,3,4],size:{up:.118,half:.470,wide:.1185,axle:.335,track:.0895,hub:.083,r:.035,tail:0,shift:0},falls:{kg:4,half:.45}},
  // short and light, on soft wheels: it turns at once and is pushed along easily, but it is slower downhill, and a slide holds less
  {key:'cruise',name:'Cruiser',kg:-1.4,air:1.03,wheels:.05,kick:1.12,turn:1.14,quick:1.1,grip:.97,brake:.92,care:1.08,lead:.03,firm:.95,says:[3,5,3],size:{up:.113,half:.345,wide:.102,axle:.212,track:.0775,hub:.083,r:.030,tail:.036,shift:.055},falls:{kg:2.6,half:.33},load:()=>import('./v-cruise.js')},
  // stiff and low, on big hard wheels that hold: it runs faster and lies calm at speed, but it goes into a bend late, comes round slowly, is heavy to push, and a slide on it is long
  {key:'down',name:'Downhill board',kg:.6,air:.965,wheels:-.02,kick:.88,turn:.86,late:.05,quick:.94,grip:1.05,stiff:.27,brake:.95,care:1.04,lead:.04,room:.35,firm:1.03,says:[5,2,2],size:{up:.0815,half:.465,wide:.123,axle:.340,track:.088,hub:.045,r:.0365,tail:.011,shift:.042,hold:[.354,-.038]},falls:{kg:4.6,half:.445},load:()=>import('./v-down.js')},
  // what is hired at the top of a lift: large tyres with air in them, a bar to hold on to, the best brakes. it rolls calmly over everything and holds its line, but turns in softly, and he stands taller in the wind behind it. up, half, wide: of its footboard. axle, hub, r: of its front wheel, the rear one is smaller (v-trotti.js)
  {key:'trotti',name:'Trottinett',kg:7,air:1.06,wheels:-.01,kick:1.04,turn:.93,late:.02,quick:.92,grip:1.05,brake:1.25,care:.95,firm:1.04,wide:1.1,skid:0,slows:'Brake',tips:['late and hard before the bend','to go faster','to push with your foot'],soft:.75,bar:1,says:[3,3,5],size:{up:.125,half:.224,wide:.075,axle:.64,track:.02,hub:-.125,r:.25,tail:0,shift:.06,long:[-.67,.95]},gone:['puck_l','puck_r'],falls:{kg:11,half:.78,more:[[-.31,.24,.80,.022],[.31,.24,.80,.022],[-.075,-.07,-.115,.02],[.075,-.07,-.115,.02]]},load:()=>import('./v-trotti.js')},
  // the three-wheeler of the Fideriser Heuberge, as hired at the Berghaus: 18 kg, a large sprung wheel in front, two fat ones behind. he stands tall on it with a high bar in his hands and leans the deck: long calm bends, hardly to be upset, but slow to change its mind and slow in the wind. up, half, wide: of its deck. axle, hub, r: of its front wheel, track: of the rear ones (v-trike.js)
  {key:'trike',name:'Heuberge trike',kg:14,air:1.10,wheels:.01,kick:.93,turn:.90,late:.05,quick:.84,grip:1.06,brake:1.12,care:1,firm:1.15,wide:1.2,skid:0,slows:'Brake',tips:['in the bend, and the tail comes round','to go faster','to push with your foot'],bar:1,tail:.31,sweep:.46,tread:.032,soft:.85,says:[2,3,4],size:{up:.19,half:.369,wide:.145,axle:.745,track:.215,hub:-.067,r:.257,tail:0,shift:.05,long:[-.51,1.06]},see:[.46,1.44,1.5,.275],gone:['puck_l','puck_r'],falls:{kg:18,half:.76},load:()=>import('./v-trike.js')},
  // what one has always gone down on up there: two runners of ash with steel under them, and somebody who sits on it. it steers slowly, with a foot in the snow, and brakes with both heels
  {key:'davos',name:'Davoser',snow:true,kg:1.5,air:.56,kick:1.1,turn:.72,late:.14,quick:.95,grip:.9,brake:.95,care:.7,skid:0,drift:1,feels:1.3,pays:[6,9],slows:'Brake',tucks:'Lie back',stands:'Sit up',tips:['with your heels, before the bend','to go faster','to push with your heels'],least:2.2,floor:1.5,pushes:[5.4,6.6],lies:[.75,.9,.85],seen:[.34,-.10,-.5],hand:.35,says:[3,3,4],size:{up:.232,half:.55,wide:.16,axle:.38,track:.145,hub:.197,r:.035,tail:0,shift:0},gone:['puck_l','puck_r'],falls:{kg:6.5,half:.55},load:()=>import('./v-davos.js')}].map(v=>({...PLAIN,...v}));
export const BOARD=VEHICLES[0],GOOD=['Speed','Handling','Brakes'];
// what there is to choose from in summer and in winter, and what somebody rides on who has chosen nothing. winter: which of the two is meant, if not the one it is now
export const ROLLS=VEHICLES.filter(v=>!v.snow),SLEDGES=VEHICLES.filter(v=>v.snow),plainOf=(winter=SEASON.snow)=>(winter&&SLEDGES[0])||BOARD;
// the one that is meant by a word, or by one of them. whatever is none, or missing, or not for this time of the year, is the longboard, on snow the Davoser
export const mount=(x,winter=SEASON.snow)=>VEHICLES.find(v=>(v.key===x||v===x)&&!v.snow===!winter)||plainOf(winter);
// the numbers of a rider on his vehicle. on the longboard they are those of his build themselves
const TIMES=['air','kick','turn','quick','grip','brake','care','wake','firm','punch','wide','slip'],PLUS=['kg','wheels','late','lead'],ITS=['least','floor','pushes','sink','slick'],both=new Map();
export const riding=(b,v)=>{if(v===BOARD)return b;const k=b.key+' '+v.key;let o=both.get(k);if(!o){o={...b,on:v};for(const n of TIMES)o[n]=b[n]*v[n];for(const n of PLUS)o[n]=b[n]+v[n];for(const n of ITS)o[n]=v[n];both.set(k,o)}return o};
// what the key for the slide does on it, in a word, and the one to go faster
export const slowing=v=>v.slows,tucking=v=>v.tucks;
// build and vehicle in one word, for the others in a race, and out of it again. a game that knows no vehicles takes such a word for no build of its own, and shows somebody strong on a longboard
export const worded=(build,v)=>v&&v!=='board'?build+v:build,unworded=w=>{const v=VEHICLES.find(v=>v!==BOARD&&typeof w==='string'&&w.endsWith(v.key));return v?[w.slice(0,-v.key.length),v.key]:[w,'board']};
// what has been fetched of them. need: fetches it. if it did not come it says so once, and whoever asks AGAIN seconds later or more sets off another try. that one goes to another address: a browser remembers a script that failed, and does not ask the network for it a second time. here: what is there now, or nothing: until then he is seen on the longboard
const had={},asked={},missed={},AGAIN=4;
// the time of the year does not matter here: a sledge can be looked at in summer
const any=x=>VEHICLES.find(v=>v.key===x||v===x)||mount(x);
export const need=x=>{const v=any(x),k=v.key,n=missed[k];if(!v.load)return Promise.resolve(null);return asked[k]??=(n?import(`./v-${k}.js?again=${n}`):v.load()).then(m=>had[k]={...m,key:k,size:v.size}).catch(e=>{missed[k]=(n||0)+1;console.warn(k,e.message);setTimeout(()=>delete asked[k],AGAIN*1e3);throw e})};
export const here=x=>had[any(x).key]||null;
// it is drawn as a piece, like the clothes (garments.js): an entry like those of looks.js, or nothing for the longboard. gone: the longboard, in whose place it comes
const GONE=['deck','truck_f','truck_b','wheel_fl','wheel_fr','wheel_bl','wheel_br'],pieces={};
export const piece=x=>{const v=any(x);return v.load?pieces[v.key]??={file:'on/'+v.key,gone:v.gone?GONE.concat(v.gone):GONE,make:()=>need(v)}:null};
export const made=file=>file.startsWith('on/')?need(file.slice(3)):null;
