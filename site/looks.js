import {BUILDS,STRONG} from './builds.js';import {VEHICLES,ROLLS,SLEDGES,mount,plainOf} from './vehicles.js';import {snow} from './season.js';import {ROWS,TROUSERS,KIT,FIRST as THERE,packed3} from './cold.js';
// What the riders wear: skin, shirt, trousers, shoes and helmet, for each of the four. The colours stand here once, for the shaders (WEAR) and for the wardrobe on the start screen (wardrobe.js). They are measured in light, 0 to 1, not in screen values.
// skin: what it does to the light of the skin that is drawn, then the hair. shirt: its cloth, a second colour, how it is patterned. pants: its cloth, whether it is denim (0) or canvas (1): what is of canvas is no pair of jeans in another colour but chinos, a piece of its own (CHINO). shoes: toe, heel, saddle, band of the sock, side of the sole, laces. number 0 is drawn as its picture is, so its colours stand here only for the wardrobe, taken from there (MARKS.shoes in pictures.js). helmet: shell, stripe, line
// top, legs: how shirt and trousers are cut. the first are his own (rider.bin), the others are pieces (garments.js) and fetched when somebody first wears one. of: the row whose colours they come in. file: below assets/own. gone: the parts of his own that are left out for it. bare: it shows skin that he has none of himself, so all of it comes from the file for that. canvas: of canvas in every colour, and of a shirt: woven, not knitted. words: what a colour is called there, if not as on the first
const CHINO={file:'legs/chino',gone:['pants'],canvas:1},KNEES={file:'gear/knees'},ELBOWS={file:'gear/elbows'};
export const WARDROBE=[
  // these stay six, and so does Helmet, and Stance below stays two: the cut of the trousers, the pads and the cut of the shirt are sent on top of them (sent)
  {key:'skin',name:'Skin',list:[
    {n:'Fair',c:[[1.42,1.52,1.62],[.200,.110,.045]]},{n:'Light',c:[[1.20,1.22,1.24],[.085,.050,.026]]},{n:'Tanned',c:[[1,1,1],[.050,.031,.019]]},{n:'Olive',c:[[.80,.78,.66],[.016,.012,.010]]},{n:'Brown',c:[[.56,.50,.47],[.014,.011,.010]]},{n:'Deep',c:[[.29,.245,.23],[.010,.009,.009]]}]},
  {key:'shirt',name:'Shirt',list:[
    {n:'Sunset print',c:[[.495,.476,.434],[.62,.16,.05]]},{n:'Rust',c:[[.170,.046,.038],[.170,.046,.038]]},{n:'Black',c:[[.028,.028,.031],[.028,.028,.031]]},{n:'Sailor stripes',c:[[.52,.50,.45],[.022,.034,.090]]},{n:'Swiss cross',c:[[.40,.018,.020],[.60,.59,.57]]},
    {n:'Raglan',c:[[.52,.51,.48],[.016,.105,.060]]},{n:'Tie-dye',c:[[.60,.20,.05],[.030,.17,.34]]},{n:'Lumberjack',c:[[.34,.022,.018],[.020,.016,.018]]},{n:'Edelweiss',c:[[.060,.125,.34],[.62,.61,.58]]},{n:'Road crew',c:[[.72,.17,.012],[.50,.51,.50]]}]},
  {key:'pants',name:'Trousers',list:[
    {n:'Blue jeans',c:[[.075,.093,.127]],k:0},{n:'Tan canvas',c:[[.230,.174,.106]],k:1},{n:'Black jeans',c:[[.024,.024,.027]],k:0},{n:'Ecru jeans',c:[[.45,.41,.33]],k:0},{n:'Olive chinos',c:[[.070,.080,.034]],k:1},{n:'Camouflage',c:[[.082,.090,.040],[.030,.034,.018]],k:1},{n:'Track pants',c:[[.016,.028,.075],[.58,.57,.54]],k:1},{n:'Brick',c:[[.26,.055,.034]],k:1}]},
  {key:'shoes',name:'Shoes',list:[
    {n:'Teal suede',c:[[.014,.069,.100],[.080,.246,.279],[.080,.246,.279],[.479,.089,.024],[.55,.515,.445],[.55,.515,.445]]},{n:'Brown suede',c:[[.170,.112,.064],[.170,.112,.064],[.085,.058,.036],[.30,.062,.024],[.55,.515,.445],[.40,.35,.27]]},{n:'Black',c:[[.032,.032,.035],[.032,.032,.035],[.060,.060,.064],[.45,.44,.42],[.58,.56,.52],[.030,.030,.033]]},{n:'White',c:[[.60,.59,.56],[.60,.59,.56],[.54,.53,.50],[.05,.24,.12],[.60,.58,.54],[.60,.59,.56]]},{n:'Glacier',c:[[.30,.47,.58],[.045,.15,.33],[.58,.60,.61],[.62,.20,.06],[.58,.57,.55],[.60,.60,.58]]},{n:'Lime',c:[[.36,.56,.035],[.045,.050,.052],[.055,.058,.060],[.36,.56,.035],[.040,.041,.043],[.36,.56,.035]]},{n:'Cherry',c:[[.46,.018,.026],[.24,.010,.020],[.58,.55,.49],[.46,.018,.026],[.57,.54,.48],[.58,.55,.49]]}]},
  {key:'helmet',name:'Helmet',list:[
    {n:'Black',c:[[.0135,.0145,.017],[.44,.41,.35],[.42,.045,.018]]},{n:'Cream',c:[[.50,.475,.42],[.030,.095,.105],[.030,.095,.105]]},{n:'Red',c:[[.40,.016,.016],[.52,.50,.46],[.52,.50,.46]]},{n:'Glacier',c:[[.22,.40,.52],[.55,.55,.53],[.020,.055,.16]]},{n:'Neon',c:[[.50,.62,.030],[.016,.017,.019],[.016,.017,.019]]},{n:'Orange',c:[[.66,.155,.012],[.020,.022,.026],[.52,.50,.46]]}]},
  {key:'stance',name:'Stance',list:[{n:'Regular'},{n:'Goofy'}]},   // regular: the left foot in front. never more than these two, see Skin
  {key:'build',name:'Build',list:BUILDS.map(b=>({n:b.name}))},   // how he is built, and so how he rides (builds.js)
  {key:'top',name:'Cut of the shirt',of:1,list:[{n:'T-shirt'},{n:'Long sleeve',file:'tops/long',gone:['shirt','arms']},{n:'Tank top',file:'tops/tank',gone:['shirt'],bare:1},{n:'Button-up',file:'tops/button',gone:['shirt'],bare:1,canvas:1},{n:'Long button-up',file:'tops/buttonlong',gone:['shirt'],bare:1,canvas:1},{n:'Hoodie',file:'tops/hoodie',gone:['shirt','arms']}]},
  {key:'legs',name:'Cut of the trousers',of:2,list:[{n:'Long'},{n:'Shorts',file:'legs/shorts',gone:['pants','socks'],bare:1,canvas:1,words:['Blue','Tan','Black','Ecru','Olive','Camouflage','Side stripes','Brick']}]},
  // what he puts on against a fall: pieces like the cuts, but worn over the clothes, which they hold down (held in garments.js). never more than five entries, see sent. they do not change how he rides
  {key:'gear',name:'Pads',list:[{n:'None'},{n:'Knees',wear:[KNEES]},{n:'Elbows',wear:[,ELBOWS]},{n:'Both',wear:[KNEES,ELBOWS]}]},
  {key:'vehicle',name:'Vehicle',list:ROLLS.map(v=>({n:v.name}))},   // what he rides down on, and so how he rides (vehicles.js). it is sent with the build, not with the look (online.js)
  {key:'sledge',name:'Sledge',snow:true,list:SLEDGES.map(v=>({n:v.name}))},...ROWS.map(w=>({...w,snow:true}))];   // and in winter. each of the two seasons keeps its own choice, and so it is with the clothes: what stands from here on is worn in the snow (cold.js)
// the high-top (own.js): behind the shoes above, first in its own colours, yellow, black and white, then in each of theirs, but for the first, which is dyed like a sunset. LOW: how many there are without it
const SHOE=3,LOW=WARDROBE[SHOE].list.length;WARDROBE[SHOE].list.push({n:'High-top',high:true,c:[[.80,.44,.006],[.010,.010,.011],[.72,.70,.67],[.80,.44,.006],[.70,.68,.61],[.008,.007,.009]]},...[{n:'Sunset',c:[[.78,.150,.085],[.170,.030,.150],[.62,.55,.43],[.020,.30,.29],[.55,.515,.445],[.030,.40,.37]]},...WARDROBE[SHOE].list.slice(1)].map(q=>({n:'High-top, '+q.n.toLowerCase(),high:true,c:q.c})));
const FIRST=[[2,0,0,0,0,0,1],[4,1,1,1,1,0,1],[1,8,4,3,3,0,1],[5,9,2,5,4,0,1]].map((l,i)=>[...l,0,0,0,0,0,...THERE[i]]),KEY='low-sun-looks',SKIN=0,HELMET=4,STANCE=5,TOP=7,LEGS=8,GEAR=9,VEHICLE=10,SLEDGE=11,COAT=12,cut=(k,v)=>WARDROBE[k].list[v]?v:0;
// whether a row is for that time of the year. the build is for both. in the snow nothing is to be seen of the skin, and nobody has a foot in front, so there these two are not asked for and stay as they are
const SUMMER=['skin','stance','shirt','pants','shoes','helmet','top','legs','gear','vehicle'];export const fits=(w,winter=snow)=>w.snow?!!winter:!winter||!SUMMER.includes(w.key);
// looks[0]: the first rider, looks[1]: Nico, or the second player, then the third and the fourth. for each part of WARDROBE the number of what he wears. what is not there, or no number of anything, is as at first: looks kept before there were cuts have none of them
export const looks=(()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}return FIRST.map((f,i)=>f.map((d,k)=>{const v=o?.[i]?.[k];return Number.isInteger(v)&&v>=0&&v<WARDROBE[k].list.length?v:d}))})();
// DUMMY: the place behind the four for whoever stands in for the small pictures in the wardrobe (fitting.js). it is never kept
export const DUMMY=4,keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(looks.slice(0,DUMMY)))}catch(e){}};
// what he has on at the other time of the year stays
export const plain=(i,winter=snow)=>WARDROBE.forEach((w,k)=>{if(fits(w,winter))looks[i][k]=FIRST[i][k]});
// for the frame the shaders read (F.free): skin, shirt, trousers, shoes, helmet. in winter jacket, snow trousers, boots, and the rest in one number (packed3 in cold.js)
// mirror: 1 while he is drawn the other way round, which is how somebody goofy rides
// guests: riders of others in a race over the network, each in what he chose himself. they are never kept here
// sent: what the others are told of him, six numbers from 0 to 31, or the room refuses him (room/room.js). the cut of the shirt rides on top of the stance, that of the trousers on top of the skin: a game that knows no cuts takes each number modulo how much there is to choose from, so it draws him in T-shirt and jeans and the rest as it is. the pads ride on top of the helmet in the same way: without them he is drawn as he is otherwise. for that these three rows must never grow, and 6 helmets leave room for five kinds of pads (31). a cut that is not known here is a T-shirt or jeans, pads that are not known are none
// in the snow the same six numbers tell of the clothes of the winter: the gloves ride on top of the skin, the cut of the jacket on top of its colour, the goggles on top of the helmet. both sides know which road it is
export const sent=(i,winter=snow)=>{const l=looks[i];if(winter){const[cut,coat,pants,boots,lid,goggles,gloves]=l.slice(COAT);return[l[SKIN]+6*gloves,coat+16*cut,pants,boots,lid+6*goggles,l[STANCE]]}const o=l.slice(0,6);o[STANCE]+=2*l[TOP];o[SKIN]+=6*l[LEGS];o[HELMET]+=6*l[GEAR];return o};
const guests=[],worn=i=>guests[i]||looks[i]||FIRST[i%4];export const dress=(i,l)=>{if(!l){guests[i]=null;return}const v=k=>Math.abs(l[k]|0);guests[i]=[...WARDROBE.slice(0,6).map((w,k)=>v(k)%w.list.length),0,cut(TOP,v(STANCE)>>1),cut(LEGS,v(SKIN)/6|0),cut(GEAR,v(HELMET)/6|0),0,0,/* and what the same numbers mean in the snow */cut(COAT,v(1)>>4),...[v(1)&15,v(2),v(3),v(4)%6,v(4)/6|0,v(0)/6|0].map((x,k)=>x%WARDROBE[COAT+1+k].list.length)]};
// what he wears in the place of T-shirt and jeans: a piece for each (garments.js), or nothing for his own. then what he wears over it, on the knees and on the elbows
// in winter jacket, snow trousers, and helmet, goggles, gloves and boots as one piece
export const suit=(i,winter=snow)=>{const l=worn(i);if(winter)return[WARDROBE[COAT].list[l[COAT]]||WARDROBE[COAT].list[0],TROUSERS,KIT,null];const [t,p]=[TOP,LEGS].map(k=>{const q=WARDROBE[k].list[l[k]|0];return q?.file?q:null});const g=WARDROBE[GEAR].list[l[GEAR]|0]?.wear;return[t,p||(WARDROBE[2].list[l[2]].k?CHINO:null),g?.[0]||null,g?.[1]||null]};
// the row that says how what stands in row k is cut, if there is one, and what number i of row k is called on whoever wears l
export const cutOf=k=>WARDROBE.findIndex(w=>w.of===k),called=(k,i,l)=>WARDROBE[cutOf(k)]?.list[l[cutOf(k)]].words?.[i]||WARDROBE[k].list[i].n;
export const packed=(i,mirror,winter=snow)=>{const l=worn(i);return[...winter?[l[SKIN],l[COAT+1],l[COAT+2],l[COAT+3],packed3(...l.slice(COAT+4))]:l.slice(0,5),mirror?1:0,0,0]},goofy=i=>worn(i)[5]===1,high=(i,winter=snow)=>!winter&&worn(i)[SHOE]>=LOW;
// which build player i at this page has chosen, and which body stands in front of the mirror: slim, strong or heavy. what is no number of a build is strong. it is asked once, when his ride is made (Ride, Race). after that the ride knows it (ride.build, view().build), and so does that of somebody at another computer
export const build=i=>{const k=looks[i]?.[6];return Number.isInteger(k)&&BUILDS[k]||STRONG},figure=i=>build(i).key;
// and what he has chosen to ride on. ?vehicle=cruise in the address: only to try one out, it is not kept unless something is chosen after that
// winter: which time of the year is meant, if not the one it is on the road that is ridden (season.js)
export const vehicle=(i,winter=snow)=>(winter?SLEDGES[looks[i]?.[SLEDGE]]:ROLLS[looks[i]?.[VEHICLE]])||plainOf(winter);
{const v=new URLSearchParams(globalThis.location?.search||'').get('vehicle');if(v)v.split(',').forEach((k,i)=>{const q=VEHICLES.find(v=>v.key===k)||mount(k);if(looks[i])looks[i][q.snow?SLEDGE:VEHICLE]=(q.snow?SLEDGES:ROLLS).indexOf(q)})}
const v3=c=>`vec3f(${c.map(x=>x.toFixed(4)).join()})`,table=(name,k)=>`fn ${name}(k:i32)->vec3f{switch(${k<4?`i32(F.free[0].${'xyzw'[k]}+.5)`:'i32(F.free[1].x+.5)'}*8+k){${WARDROBE[k].list.flatMap((q,i)=>q.c.map((c,j)=>`case ${i*8+j}:{return ${v3(c)};}`)).join('')}default:{return vec3f(.2);}}}`;
export const WEAR=`
// ---------- the wardrobe (looks.js)
const SHOE_LOW=${LOW}; // shoes from this number on are the high-top
${['skinC','shirtC','pantsC','shoeC','helmC'].map(table).join('\n')}
fn worn(k:i32)->i32{return i32(select(F.free[0][min(k,3)],F.free[1].x,k==4)+.5);}
fn lumW(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
// where its patterns sit on him, metres at rest. a figure that is cut otherwise brings its own (MARKS in pictures.js, where each is explained)
const MK_COLLAR=vec2f(1.470,.095);const MK_CROSS=vec2f(0.,1.250);const MK_BAND=vec2f(1.150,.088);const MK_CUFF=.115;const MK_RAGLAN=vec2f(.070,.53);
// the colour of a shirt at a place of it at rest. w: across and along the cloth in metres, on a sleeve round it and along it. px: the size of a dot
fn shirtAt(r:vec3f,w:vec2f,sleeve:f32,px:f32)->vec3f{let a=shirtC(0);let b=shirtC(1);let ax=abs(r.x);let e=px+.0004;let id=worn(1);
 if(id==3){let t=abs(fract(w.y/.030)-.5)*.030;return mix(b,a,smoothstep(.0052-e,.0052+e,t)*step(-1.,w.y));}
 if(id==4){let q=abs(r.xz-MK_CROSS);let c=min(max(q.x-.026,q.y-.091),max(q.x-.091,q.y-.026));return mix(a,b,smoothstep(e,-e,c)*step(-.01,r.y));}
 if(id==5){let s=ax-MK_RAGLAN.x-(MK_COLLAR.x-r.z)*MK_RAGLAN.y;let k=max(smoothstep(-e,e,s)*max(step(1.10,r.z),sleeve),smoothstep(-e,e,.030-length(vec2f(0.,max(MK_COLLAR.x-r.z,0.)+max(ax-MK_COLLAR.y,0.)*2.))));return mix(a,b,k);}
 if(id==6){let q=vec2f(r.x+.03,r.z-1.27);let l=length(q);let an=atan2(q.y,q.x);let n=fb2(q*17.+3.);let s=.5+.5*sin(an*2.+l*46.+n*3.6+sign(r.y)*1.3);let k=.5+.5*sin(an+l*23.-1.+n*2.);let c=mix(a,b,smoothstep(.22,.78,s));return mix(c,mix(vec3f(.62,.50,.10),vec3f(.40,.045,.20),k),smoothstep(.55,.95,abs(s*2.-1.)*n*1.7)*.85)+vec3f(.35,.34,.32)*smoothstep(.62,.80,fb2(q*31.+n*4.));}
 if(id==7){let g=abs(fract(w/.056)-.5)*.056;let s=smoothstep(vec2f(.014-e),vec2f(.014+e),g);let tw=mix(.5,step(.5,fract((w.x+w.y)*330.)),smoothstep(.0020,.0009,px));let k=(s.x+s.y)*.5;return mix(a,b,select(select(0.,tw,k>.25),1.,k>.75));}
 if(id==8){let c=.024;let row=floor(w.y/c);let q=vec2f(fract(w.x/c+.5*fract(row*.5)*2.)-.5,fract(w.y/c)-.5)*c;let l=length(q);let an=atan2(q.y,q.x);let pe=.0040+.0040*pow(abs(cos(an*3.5+row)),1.5);let f=smoothstep(e,-e,l-pe);let y=smoothstep(e,-e,l-.0017);let st=smoothstep(.0011+e,.0011-e,abs(fract(w.x/c+.25)-.5)*c);var o=mix(a,a*2.1,st*.55);o=mix(o,b,f);return mix(mix(o,vec3f(.60,.40,.05),y),a*1.35,smoothstep(.0035,.0080,px)*.0);}
 if(id==9){let h=select(abs(r.z-MK_BAND.x),abs(w.y-MK_CUFF),sleeve>.5);let v=select(abs(ax-MK_BAND.y)+step(r.z,MK_BAND.x)*9.,9.,sleeve>.5);let d=min(h,v);let k=smoothstep(.0175+e,.0175-e,d);let y=smoothstep(.0290+e,.0290-e,d);return mix(mix(a,vec3f(.60,.66,.03),y),b,k);}
 return a;}
`;
