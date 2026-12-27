// The room by itself (room/room.js): who gets in and who does not, what becomes of nonsense, of too much at once, and of those who go. node k2/room.mjs
import {Room,MOST,GRACE,LEAD} from '../room/room.js';
let now=1e6,bad=0,n=0;const jobs=[],is=(what,x)=>{n++;if(!x){bad++;console.log('WRONG:',what)}},make=was=>new Room({now:()=>now,after:(ms,f)=>jobs.push(f),keep:s=>kept=JSON.stringify(s),wake(){}},was);let kept='',room=make();
const line=()=>{const l={got:[],say:t=>l.got.push(JSON.parse(t)),shut:c=>{l.shut_=c;room.left(l)},last:k=>l.got.filter(m=>m[0]===k).at(-1)};room.enter(l);return l},say=(l,...m)=>room.hear(l,JSON.stringify(m)),man=(name='A')=>({name,look:[0,1,2,3,4,0],build:''}),hi=(key,o={},k=1)=>({key:key+'-key-0000',riders:Array.from({length:k},()=>man()),...o}),R=[100,0,17,0,1,0,2,0,0,0,0];
const run=()=>jobs.splice(0).forEach(f=>f());
const a=line();say(a,'hi',hi('a'));is('no room yet',a.last('no')?.[1]==='none');say(a,'hi',hi('a',{new:true,road:'kueblis',light:'evening'}));is('opens it',room.boss===0&&a.last('room')[1].road==='kueblis');is('the key stays secret',!JSON.stringify(a.got).includes('a-key'));
const b=line();say(b,'hi',hi('b',{new:true,road:'x'}));is('taken',b.last('no')?.[1]==='taken');say(b,'hi',hi('b',{},MOST));is('all or none',b.last('no')?.[1]==='full'&&room.count()===1);say(b,'hi',hi('b',{riders:[man('  <b>\u202eBo\u0000b\n is  long name')]}));is('a clean name: '+room.seats[1].riders[0].name,room.seats[1].riders[0].name==='<b>Bob is lo');
say(b,'go');is('only the first starts',!room.race);say(a,'go');is('nobody has loaded',!room.race);say(a,'in',1);say(a,'go');is('starts with those who are ready',room.race?.grid.length===1&&room.race.start===now+LEAD);now+=20000;say(b,'in',1);say(a,'go');is('both',room.race.grid.length===2);
// nonsense
const c0=b.got.length;for(const t of['','{','null','5','[]','["x"]','["constructor"]','["__proto__"]','["k"]','["k",0,1,"a",0]','["k",9,1,0,0]','["k",0,1,2,0]','["k",0,1,0,9]','["f",0,1,[1],[]]','["s",0,"x"]','["s",0,[[1,2]]]','["s",1e99,[]]','["end",0,-1,0]','["in",7]','["me",[]]','["me",[{}]]','["hi",{"key":"zzzzzzzz","riders":[]}]','['+'1,'.repeat(3000)+'1]'])room.hear(a,t);room.hear(a,new ArrayBuffer(4));is('nonsense goes no farther',!b.got.slice(c0).some(m=>['k','f','s','end'].includes(m[0])));is('and harms nothing',room.seats.length===2&&a.shut_===undefined);
room.hear(a,JSON.stringify(['s',10,[R.map((x,i)=>i===0?null:x)]]));run();is('no holes in the numbers',!b.last('s'));
// what is passed on
say(a,'k',0,50,1,3);is('a key at once',b.last('k')?.join()==='k,'+room.seats[0].riders[0].no+',50,1,3'&&!a.last('k'));say(a,'s',60,[R],[[3,200,14,2,-1]]);say(b,'s',61,[R],[[3,200,14,2,-1]]);run();const s=a.last('s');is('states together, and only the cars of the driver',s[1].length===2&&s[2][0]===60);
say(b,'end',0,300,1);say(b,'end',0,100,0);is('the first word counts',room.race.ends[room.seats[1].riders[0].no][0]===300);
// too much
const d=line();for(let i=0;i<1000&&!d.shut_;i++)say(d,'p',i);is('too much at once',d.shut_===4008);
// gone and back
const no=room.seats[0].riders[0].no;room.left(a);is('another one starts and drives now',room.boss===1&&room.driver===1);now+=5000;const a2=line();say(a2,'hi',hi('a',{back:true}));is('his seat was kept',room.seats[0].riders[0].no===no&&!room.seats[0].lost);room.left(a2);now+=GRACE+100;room.tick();is('and is given away in the end',room.seats.length===1);
const e=line();say(e,'hi',hi('b'));is('a page loaded anew is no longer in the race',b.shut_===4001&&!room.race.grid.includes(room.seats[0].riders[0].no));
const r2=make(JSON.parse(kept));is('what is written down is enough to go on',JSON.stringify(r2.state)===JSON.stringify(room.state));say(e,'bye');is('empty',!room.seats.length);
console.log(bad?`${bad} of ${n} WRONG`:`all ${n} right`);process.exit(bad?1:0);
