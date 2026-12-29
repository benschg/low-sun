// Gamepads: what is held right now, over all pads together, and the names of the buttons for the texts on screen.
// left stick or cross: steer, up to tuck. right stick: look around. left button or right shoulder: punch. lowest button or right trigger: slide. left trigger: tuck. top button: start over. right button: another course. start: pause. left shoulder: the light, on the start screen
const DEAD=.15,body=()=>document.body.classList;
let names=['A','B','Y','X'];
// after a button is pressed the texts name the pad's buttons, after a key the keyboard's
const used=id=>{if(body().contains('pad'))return;names=/054c|playstation|dualsense|dualshock/i.test(id)?['✕','○','△','□']:/057e|nintendo|pro controller|joy-con/i.test(id)?['B','A','X','Y']:['A','B','Y','X'];for(const e of document.querySelectorAll('[data-b]'))e.textContent=names[e.dataset.b];body().add('pad')};
addEventListener('keydown',()=>{body().remove('pad');held=-1},true);
export const label=(i=0)=>names[i],strikes=()=>body().contains('pad')?names[3]:'E';
export const spoken=t=>body().contains('pad')?t.replace(/\bspace\b/g,names[0]).replace(/\bR(?=:)/g,names[2]):body().contains('touch')?t.replace(/\bspace\b/g,'Slide'):t;
// each gamepad by itself, in the order they were connected
const list=()=>{try{return[...navigator.getGamepads?.()||[]].filter(p=>p?.connected)}catch(e){return[]}};
// quiet: while a name is written (board.js) nobody else hears what is pressed. mine: whoever writes it does
// the pad that shakes (rumble.js): the one at place i, or without i the one that was used last, and none after a key was pressed
let held=-1;export const pad=i=>i===undefined?list().find(p=>p.index===held):list()[i];
let still=false;export const quiet=on=>{still=on};
export const pads=()=>list().length,one=(i,was,mine)=>{const p=list()[i];return p&&merge(still&&!mine?[]:[p],was)};
export const read=(was,mine)=>merge(still&&!mine?[]:list(),was);
const merge=(l,was)=>{const o={x:0,y:0,lx:0,ly:0,turn:false,slide:false,tuck:false,again:false,leave:false,pause:false,jab:false,light:false};
  for(const p of l){const b=n=>!!p.buttons[n]?.pressed||p.buttons[n]?.value>.3,ax=p.axes[0]||0,ay=p.axes[1]||0,soft=v=>Math.abs(v)>DEAD?Math.sign(v)*Math.min(1,(Math.abs(v)-DEAD)/(.95-DEAD)):0;
    if(p.buttons.some(q=>q.pressed))used(p.id);if(ax&&soft(ax)||ay&&soft(ay)||p.buttons.some(q=>q.pressed||q.value>.3))held=p.index;
    const x=b(14)?-1:b(15)?1:soft(ax),y=b(12)?-1:b(13)?1:soft(ay);if(Math.abs(x)>Math.abs(o.x))o.x=x;if(Math.abs(y)>Math.abs(o.y))o.y=y;const lx=soft(p.axes[2]||0),ly=soft(p.axes[3]||0);if(Math.hypot(lx,ly)>Math.hypot(o.lx,o.ly))[o.lx,o.ly]=[lx,ly];
    o.slide||=b(0)||b(7);o.tuck||=b(6)||b(12)||ay<(was?.tuck?-.4:-.6);o.again||=b(3);o.leave||=b(1);o.pause||=b(9);o.jab||=b(2)||b(5);o.light||=b(4)}
  o.turn=Math.abs(o.x)>(was?.turn?.05:.2);return o};
