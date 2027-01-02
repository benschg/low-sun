// How one goes on a sledge, in few words: in the wardrobe under the one that is chosen, and before the first rides in the snow. Whoever comes from a board knows none of it
import {ROADS,best} from './roads.js';import {vehicle} from './looks.js';import {brief} from './panels.js';import {pads} from './pad.js';
const el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;p?.append(e);return e};
// v: a sledge (vehicles.js). pairs: what one does, and what comes of it
const own=v=>[[v.tucks,'faster, with less hold'],[v.stands,'more hold in the bends'],[v.slows,v.tips[0]]];
export const how=v=>[...own(v),...drifts(v)];
const drifts=v=>v.drift?[[v.slows+' and steer','it drifts through the bend']]:[];
// and what there is on that road which no other has: small buses in a hurry (rush.js)
const way=name=>ROADS.find(r=>r.name===name)?.buses?[['Keep right','small buses come up and down, and pass on the left']]:[];
const list=(c,pairs)=>{const l=el('dl',c);for(const[a,b]of pairs){el('dt','',l,a);el('dd','',l,b)}return l};
// players: how many sit at this screen. if they ride on different things each reads what holds on his own, side by side, and below that, once, what is the same for all. narrow: there is no room for two side by side, then only that
const lines=(name,players=1,narrow=false)=>{const on=[];for(let i=0;i<players;i++){const v=vehicle(i,true),q=on.find(q=>q.v===v);q?q.who.push(i+1):on.push({v,who:[i+1]})}if(on.length<2)return[list('w_how',[...how(on[0].v),...way(name)])];
  const row=el('div','w_hows');for(const{v,who}of on){const c=el('div','',row);el('b','',c,(who.length>1?'Players ':'Player ')+who.join(', '));c.append(list('w_how',own(v)))}
  const same=[...(on.find(q=>q.v.drift)?drifts(on.find(q=>q.v.drift).v):[]),...way(name)];return[...(narrow?[]:[row]),...(same.length?[list('w_how',same)]:[])]};
// it is said before the first three rides in the snow, and no longer once one of them was ridden to the end
const TOLD='low-sun-sledged',times=()=>{try{return+localStorage.getItem(TOLD)||0}catch(e){return 0}};
const first=name=>!!ROADS.find(r=>r.name===name)?.snow&&times()<3&&!ROADS.some(r=>r.snow&&best(r.name));
// for the page on which that road loads: everything, or nothing if he knows it
export const before=(name,players)=>first(name)?lines(name,players,true):[];
// and on the road, where he sits ahead of him and waits until he presses a button: there is time to read it all. tip: what is written there then. card: the same for fingers (touch.js), which says the first three in a sentence of its own. players: how many sit at this screen. counted is each road that was opened, not each page that was seen, so there has to be a place for the words, or they stood in the waiting room before (online.js). answers whether they were said
export const greet=(name,tip,card,players=1)=>{if(!first(name))return false;const v=vehicle(0,true);tip?.classList.add('told');tip?.append(...lines(name,players),...brief(players,pads(),0,true));card?.after(list('w_how',[...drifts(v),...way(name)]));try{localStorage.setItem(TOLD,times()+1)}catch(e){}return true};
