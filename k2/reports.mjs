// Reports of players (site/told.js, room/reports.js) against a GitHub that is only made up: node k2/reports.mjs
import {clean,same,title,lines} from '../site/told.js';import {Reports} from '../room/reports.js';
let bad=0,n=0;const ok=(x,t)=>{n++;if(!x){bad++;console.log('WRONG:',t)}};
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1',R={kind:'error',message:'Vertex module is not valid (vsC, comp)\npost: 152:16 return type',stage:'Preparing the picture',road:'kueblis',browser:UA,seconds:41.7,made:9,asked:45};
ok(clean(R).seconds===42,'numbers');ok(clean({...R,who:'Anna',ip:'1.2.3.4'}).who===undefined,'only what is in the form');ok(clean({kind:'x'})===null&&clean(null)===null&&clean([])===null&&clean({kind:'error'})===null,'nonsense');
const evil=clean({...R,message:'a ``` b @benschg <img src=x> http://evil.example/a/b.js?x=1 '+'y'.repeat(9000),road:'../../x',version:'a b'});
ok(!/[`<>@]/.test(evil.message)&&!evil.message.includes('evil.example')&&evil.message.length<=1500&&!evil.road&&!evil.version,'signs, addresses, length');ok(!/[`@#\[\]<>]/.test(title(evil))&&title(evil).length<130,'title: '+title(evil));
ok(same(clean(R))===same(clean({...R,message:R.message.replace('152:16','9:1'),browser:UA.replace('27_2','27_3')})),'the same fault');ok(same(clean(R))!==same(clean({...R,kind:'broke'})),'another one');
const make=(o={})=>{const kept=new Map(),L=[];let t=1e12;const git={L,down:false,ask:async(u,q)=>{if(git.down)return{ok:false,status:500};const m=/issues(?:\/(\d+))?(\/comments)?$/.exec(u),b=q.body&&JSON.parse(q.body);if(!m)throw Error(u);if(!m[1]){const i={number:L.length+1,html_url:'https://github.com/benschg/low-sun/issues/'+(L.length+1),state:'open',comments:[],...b};L.push(i);return{ok:true,json:async()=>i}}const i=L[m[1]-1];if(m[2])i.comments.push(b.body);return{ok:true,json:async()=>i}}};
  return{git,later:ms=>t+=ms,r:new Reports({keep:{get:async k=>structuredClone(kept.get(k)),put:async(k,v)=>void kept.set(k,structuredClone(v))},ask:git.ask,now:()=>t,repo:'benschg/low-sun',token:'t',...o})}};
{const{git,r}=make();const l=await Promise.all([1,2,3].map(()=>r.take(R)));ok(git.L.length===1&&git.L[0].comments.length===2,'three at once are one issue');ok(l[0].status===201&&l[1].status===200&&l[2].no===1,'answers');
 for(let i=0;i<30;i++)await r.take(R);ok(git.L[0].comments.length===10||git.L[0].comments.length===11,'comments end: '+git.L[0].comments.length);
 git.L[0].state='closed';await r.take(R);ok(git.L.length===2&&git.L[1].body.includes('#1'),'again after it was closed');ok(git.L[0].labels[0]==='player-report','label')
 console.log('\n'+git.L[0].title+'\n\n'+git.L[0].body+'\n')}
{const{git,r,later}=make();for(let i=0;i<40;i++)await r.take({...R,message:'fault '+String.fromCharCode(97+i%26)+(i>25?'z':'')});ok(git.L.length===15,'issues a day: '+git.L.length);later(864e5);ok((await r.take({...R,message:'new'})).status===201,'the next day')}
{const{git,r}=make();git.down=true;ok(await r.take(R).catch(()=>'no')==='no','GitHub is down');git.down=false;ok((await r.take(R)).status===201,'and there again')}
{const{git,r}=make({token:undefined});ok((await r.take(R)).status===503&&!git.L.length,'without a token')}
console.log(`${n-bad} of ${n} right`);process.exit(bad?1:0);
