// The wardrobe on the start screen: how each rider is built, what he wears and which foot is in front. Everybody who is to ride at this screen has a part of it for himself, with his own rider in front of the mirror (fitting.js), and all of them choose at the same time, each with the gamepad or the share of the keyboard he rides with, or by touch and mouse. What there is to choose from stands in looks.js.
// Of all there is one sees only one of six kinds at a time (KINDS), and he is seen from close by there
import {WARDROBE,looks,keep,plain,build,called,fits} from './looks.js';import {BUILDS,GAINS} from './builds.js';import {VEHICLES,SLEDGES,GOOD} from './vehicles.js';
import {mirror} from './fitting.js';import {snow} from './season.js';import {how} from './howto.js';import {open} from './menu.js';import {hand,icon,TINT} from './who.js';import {one,read} from './pad.js';import {icon as sign,say} from './icons.js';
const el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e};
const css=(c,k=1.45)=>`rgb(${c.map(v=>Math.round(255*Math.min(1,v*k)**(1/2.2))).join()})`,SKIN=[.330,.200,.132],skin=i=>css(WARDROBE[0].list[i].c[0].map((m,j)=>Math.min(m*SKIN[j],[.72,.60,.52][j])),1.6);
// ---------- the kinds. rows: [a row of looks.js, what it is called here, how close one looks (NEAR in fitting.js)]
const K=k=>WARDROBE.findIndex(w=>w.key===k),KINDS=[
  // the sign of each kind stands behind its name
  ['Vehicle',['vehicle','Vehicle','all']],
  ['Body',['build','Build','all'],['skin','Skin','all'],['stance','Stance','all']],
  ['Shirt',['top','Cut','top'],['shirt','Colour','top']],
  ['Trousers',['legs','Cut','legs'],['pants','Colour','legs']],
  ['Shoes',['high','Cut','feet'],['shoes','Colour','feet']],
  ['Safety',['helmet','Helmet','head'],['gear','Pads','all']]],
  // where there is snow a sledge stands in the place of the vehicle, a row of its own: what one rides in summer stays as it is meanwhile. and there is no foot in front, nor any skin to be seen
  COLD={0:['Sledge',['sledge','Sledge','all']],1:KINDS[1].slice(0,2),
    // and the clothes are those of the winter, which are kept beside the others (cold.js)
    2:['Jacket',['coatcut','Cut','top'],['coat','Colour','top']],3:['Trousers',['snowpants','Colour','legs']],4:['Shoes',['boots','Boots','feet']],5:['Safety',['lid','Helmet','head'],['goggles','Goggles','head'],['gloves','Gloves','hands']]};
// the shoes stand in one list, the low ones first, then the high-top, once in its own colours and once in each of theirs. here they are two cuts with the colours of each
const SHOES=K('shoes'),LOW=WARDROBE[SHOES].list.findIndex(q=>q.high),NO='Regular is with the left foot in front, goofy with the right one';
// what is said about a build and about a vehicle under their names: what the bars are of, whose they are, and what holds for Nico
const SAYS={build:[GAINS,BUILDS,'against you he stays Strong'],vehicle:[GOOD,VEHICLES,'against you he rides what you ride'],sledge:[GOOD,SLEDGES,'against you he rides what you ride']};
// one kind of choice: what there is, which one it is now, and what happens when another is chosen. l: the looks of the one who chooses
const row=(key,l)=>{if(key==='high')return{list:[{n:'Low'},{n:'High-top'}],at:()=>l[SHOES]<LOW?0:1,to:i=>{const s=l[SHOES];l[SHOES]=i===(s<LOW?0:1)?s:i?LOW+1+s:Math.max(0,s-LOW-1)}};
  const k=K(key),w=WARDROBE[k];if(key==='shoes'){const from=l[SHOES]<LOW?0:LOW,list=w.list.slice(from,from?undefined:LOW);return{list,at:()=>l[SHOES]-from,to:i=>l[SHOES]=i+from,name:i=>from&&!i?'Yellow, black, white':list[i].n.replace(/^High-top, (.)/,(_,c)=>c.toUpperCase())}}
  return{list:w.list,at:()=>l[k],to:i=>l[k]=i,name:i=>called(k,i,l),skin:!k}};

// host: the page. done: called when it is closed. rider: fetches him and says how much of him has come (main.js). players: how many choose
// what is shown as a small picture of the thing itself, drawn in the mirror (tile in fitting.js): how many dots wide and high. until it is there, or if there is no mirror, one sees its colours, or the sign of its kind. a kind of thing that is not here has only its colours or its word
const TILE={vehicle:[256,176],sledge:[256,176],build:[176,232],stance:[176,232],gear:[176,232],top:[192,176],legs:[176,216],high:[192,160],shirt:[144,136],pants:[136,176],shoes:[152,128],helmet:[144,144],coatcut:[192,176],coat:[144,136],snowpants:[136,176],boots:[152,128],lid:[144,144],goggles:[144,144],gloves:[136,128]},SIGN={Vehicle:'vehicle',Sledge:'sledge',Body:'body',Shirt:'shirt',Jacket:'shirt',Trousers:'legs',Shoes:'shoes',Safety:'safety'};
// the rows of the winter are laid out as those of the summer that are like them (style in index.html)
const LIKE={coatcut:'top',coat:'shirt',snowpants:'pants',boots:'shoes',lid:'helmet',goggles:'helmet',gloves:'helmet'};
export function wardrobe(host,done,rider,players=1){
  const KIND=KINDS.map((k,i)=>snow&&COLD[i]||k),many=players>1,E=el('div','wear'+(many?' many':'')+(players===2?' two':''),host);E.style.setProperty('--n',players);E.setAttribute('role','dialog');E.setAttribute('aria-label','Style');let closed=false,glass=null;
  const close=()=>{if(closed)return;closed=true;clearInterval(clock);glass?.close();shut();E.remove();done()};
  // ---------- the part of one of them
  const part=j=>{const P=el('section','w_man',E),me={who:j,kind:2,ready:false,near:'all',P};if(many)P.style.setProperty('--c',TINT[j]);
    const top=el('div','w_top',P);if(many)me.sign=el('span','w_sign',top);else{const g=el('div','w_who',top);g.setAttribute('role','tablist');g.setAttribute('aria-label','Whose style');me.T=['You','Nico'].map((n,i)=>{const b=el('button','',g,n);b.setAttribute('role','tab');b.onclick=()=>{me.who=i;show()};return b})}
    const fig=el('div','w_fig',P);me.cv=el('canvas','',fig);me.cv.setAttribute('role','img');me.cv.setAttribute('aria-label','The rider in what is chosen. Drag to turn him');me.note=el('p','',fig);me.fig=fig;el('b','w_ok',fig,'Ready');me.cv.addEventListener('pointerdown',()=>me.turned=true);
    const kinds=el('div','w_kinds',P);kinds.setAttribute('role','tablist');kinds.setAttribute('aria-label','What to change');const B=KIND.map(([n],i)=>{const b=say(el('button','',kinds),n,SIGN[n]);b.setAttribute('role','tab');b.onclick=()=>{me.kind=i;me.near=KIND[i][1][2];show()};return b});
    const box=el('div','w_rows',P),end=el('div','w_end',P);end.dataset.first='';const act=(t,f,c,n)=>{const b=say(el('button',c,end),t,n);b.onclick=f;return b};
    const changed=()=>{me.ready=false;keep();show()};
    me.main=act('Done',()=>{me.ready=!me.ready;show();if(men.every(q=>q.ready))close()},'w_done','done');me.mix=()=>{WARDROBE.forEach((w,k)=>{if(k&&fits(w)&&!['stance','vehicle','sledge'].includes(w.key))looks[me.who][k]=Math.random()*w.list.length|0});changed()};act('Surprise me',me.mix,'','dice');act('Reset',()=>{/* what he rides at the other time of the year is not to be seen here, and stays */const l=looks[me.who],k=K(snow?'vehicle':'sledge'),had=l[k];plain(me.who);l[k]=had;changed()},'','reset');
    // the rows of the kind that is open. one is made anew only when there is something else to choose from in it, so that nobody loses his place
    const line=([key,name,near])=>{const q=row(key,looks[me.who]),r=el('div','w_row r_'+key+(LIKE[key]?' r_'+LIKE[key]:'')),h=el('div','w_name',r);el('b','',h,name);const says=q.list[0].c&&el('span','',h),is=!says&&TILE[key]&&el('span','w_is',h),g=el('div','w_set',r);g.setAttribute('role','radiogroup');g.setAttribute('aria-label',name);if(key==='stance')g.title=NO;
      const size=TILE[key];if(size)g.classList.add('w_tiles');const L=q.list.map((v,i)=>{const b=el('button',size?'w_tile':v.c?'':'w_word',g,v.c||size?undefined:v.n);b.setAttribute('role','radio');let dot=b;if(size){b.cv=el('canvas','',b);[b.cv.width,b.cv.height]=size;b.cv.setAttribute('aria-hidden','true');dot=el('i',v.high?'w_high':'',b);if(!v.c){dot.innerHTML=sign(SIGN[KIND[me.kind][0]]);el('span','',b,v.n);b.setAttribute('aria-label',v.n)}}if(v.c){const a=q.skin?skin(i):css(v.c[0]),z=q.skin?a:css(v.c[/* the high-top is of the first and the third of its colours, the low shoe of the first two */v.high?2:1]||v.c[0]);dot.style.background=`linear-gradient(135deg,${a} 0 58%,${z} 58%)`}b.onclick=()=>{row(key,looks[me.who]).to(i);me.near=near;changed()};return b});
      // the builds and the vehicles: under the words what the chosen one is good at, three bars
      const S=SAYS[key],s=S&&el('div','w_says',r),bars=s&&S[0].map(g=>el('i','',el('span','',s,g)));if(s){s.setAttribute('role','img');if(!many&&me.who===1)el('small','',h,S[2])}
      // and how one goes on a sledge, for that is another thing than a board
      const H=key==='sledge'&&el('dl','w_how',r);
      return{r,key,first:q.list[0],tell(){if(size&&glass)L.forEach((b,i)=>{const l=looks[me.who].slice();row(key,l).to(i);glass.tile(b.cv,key,l,...size)});const q=row(key,looks[me.who]),now=key==='build'?BUILDS.indexOf(build(me.who)):q.at();if(says)says.textContent=q.name(now);if(is)is.textContent=q.list[now].n;L.forEach((b,i)=>{b.setAttribute('aria-checked',i===now);b.tabIndex=i===now?0:-1;if(says){b.title=q.name(i);b.setAttribute('aria-label',b.title)}});if(s){const k=S[1][now].says;bars.forEach((b,j)=>b.style.setProperty('--k',k[j]/5));s.setAttribute('aria-label',S[0].map((g,j)=>`${g} ${k[j]} of 5`).join(', '))}if(H)H.replaceChildren(...how(SLEDGES[now]).flatMap(([a,b])=>[el('dt','',null,a),el('dd','',null,b)]))}}};
    let was='',rows=[];const show=()=>{const key=me.who+' '+me.kind,l=KIND[me.kind].slice(1);P.classList.toggle('ready',me.ready);me.main.lastChild.textContent=many&&me.ready?'Ready':'Done';me.T?.forEach((b,i)=>b.setAttribute('aria-selected',i===me.who));B.forEach((b,i)=>{b.setAttribute('aria-selected',i===me.kind);b.tabIndex=i===me.kind?0:-1});
      if(was!==key){was=key;rows=l.map(line);box.replaceChildren(...rows.map(q=>q.r));box.scrollTop=0}else rows.forEach((q,i)=>{if(row(q.key,looks[me.who]).list[0]!==q.first){const n=rows[i]=line(l[i]);q.r.replaceWith(n.r)}});rows.forEach(q=>q.tell())};
    me.show=show;me.turn=d=>{B[(me.kind+d+B.length)%B.length].click()};show();
    // stick and arrows (menu.js): first the kinds, below them what there is of the one that is open
    me.hand={roots:[P],first:()=>B[me.kind],scrolls:true,back:()=>many?me.main.click():close(),pad:{again:me.mix,light:()=>me.turn(-1),on:()=>me.turn(1),jab:()=>me.turn(1),pause:()=>me.main.click()}};return me};
  const men=[],add=j=>men.push(part(j));for(let j=0;j<players;j++)add(j);if(many){const x=say(el('button','w_x',E),'Close','close');x.onclick=close}
  glass=mirror(rider).show(men.map(m=>({cv:m.cv,who:()=>m.who,near:()=>m.near})),()=>{E.classList.add('blind')});men.forEach(m=>m.show());
  // while he is on his way it says so, then how to turn him, until somebody has. and who holds what, which can change meanwhile
  const tell=()=>men.forEach((m,j)=>{const on=m.cv.classList.contains('on'),waits=on&&glass.waits(j),t=waits?'Fetching the clothes':on?hand(j,players).pad?'Right stick turns':'Drag to turn':`Loading the rider, ${Math.round(100*rider.come())}%`;if(m.note.textContent!==t){m.note.textContent=t;m.fig.classList.toggle('there',on);m.note.classList.toggle('waits',waits)}if(on)m.since??=performance.now();m.note.classList.toggle('off',on&&(!!m.turned||performance.now()-m.since>6000));
    if(m.sign){const h=hand(j,players);if(m.sign.title!==h.name){m.sign.title=h.name;m.sign.innerHTML=icon(h);el('b','',m.sign,`Player ${j+1}`);el('span','',m.sign,h.pad?h.name:`${h.name}, press ${h.press}`)}}}),clock=setInterval(tell,120);tell();
  const shut=open(E,{alone:true,scrolls:true,back:close,...many?{hands:men.map(m=>m.hand)}:men[0].hand,roots:[E],keys:e=>{if(e.code==='KeyT'){close();return true}}});
  // the right stick turns whoever holds it, or him who stands there alone. asked for with every picture (start.js)
  return{close,turn(){men.forEach((m,j)=>{const x=(many?one(j):read())?.lx||0;m.turned||=!!x;glass.turn(j,x)})}}}
