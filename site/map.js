// The map in the corner: the road ahead, always turned so that ahead is up. The whole road is drawn once, after that it is only moved and turned, which costs next to nothing.
// The bends ahead say whether one is too fast for them: orange when they want a slide at this speed, red and thicker when not even a slide will hold.
import {FINISH,place} from './world.js';
import {laneOf} from './lane.js';
const AHEAD=205,BEHIND=38;   // metres of road above and below the rider
const SLIDE=9,LOST=14.5;   // turning force, m/s2, above which carving slips, and a slide too (see grip in game.js)
export class RoadMap{
  // tint: with several people, the colour of each of the others
  constructor(box,path,tint=[null]){this.box=box;const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e};
    this.land=el('div','land');this.road=document.createElement('canvas');this.land.append(this.road);this.cars=[0,1,2].map(()=>{const e=el('i','car');this.land.append(e);return e});
    this.mates=[];this.who(tint);this.me=el('b','me');this.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');this.road.after(this.svg);box.append(this.land,this.me);this.lay(path);addEventListener('resize',()=>this.fit());
    // the box also changes without the window, when the buttons for fingers come up (touch.js)
    new ResizeObserver(()=>{if(box.clientHeight&&(box.clientHeight!==this.H||box.clientWidth!==this.W))this.fit()}).observe(box)}
  // the others, each with a colour. list: who they are, where it is not simply everybody the rider knows of
  who(tint,list=null){this.crew=list;for(const e of this.mates)e.remove();this.mates=tint.map(c=>{const e=document.createElement('i');e.className='car mate';e.hidden=true;if(c)e.style.setProperty('--c',c);this.land.append(e);return e})}
  // which road it shows. arm: another one that leaves it, {path, a, b}: from which metre of that one to which
  lay(path,arm=null){this.path=path;this.arm=arm;this.best=0;this.svg.replaceChildren();
    const P=[];for(let s=0;s<path.len;s+=2)P.push([...place(path,s,0),Math.abs(path.at(s).k)]);this.P=P;
    // every bend sharp enough to matter: where it starts and ends, how tight it gets
    this.bends=[];let q=null;for(let i=0;i<P.length;i++){const k=P[i][3];if(k>1/90&&i*2<FINISH){if(!q)this.bends.push(q={a:i,b:i,k:0,lv:0,e:null});q.b=i;q.k=Math.max(q.k,k)}else q=null}
    for(const b of this.bends){b.e=document.createElementNS('http://www.w3.org/2000/svg','polyline');this.svg.append(b.e)}
    // how far the person has come on their best ride so far
    this.far=document.createElementNS('http://www.w3.org/2000/svg','line');this.far.setAttribute('class','far');this.svg.append(this.far);
    this.x0=Math.min(...P.map(p=>p[0]))-20;this.y1=Math.max(...P.map(p=>p[1]))+20;this.w=Math.max(...P.map(p=>p[0]))+20-this.x0;this.h=this.y1-Math.min(...P.map(p=>p[1]))+20;
    this.fit()}
  // draw the road for the panel's present size
  fit(){const H=this.box.clientHeight||260,W=this.box.clientWidth||200,k=this.k=H/(AHEAD+BEHIND),q=Math.min(2,devicePixelRatio||1,Math.sqrt(36e6/(this.w*this.h))/k),c=this.road,P=this.P;this.H=H;this.W=W;this.cx=W/2;this.cy=H*AHEAD/(AHEAD+BEHIND);this.me.style.transform=`translate(${this.cx}px,${this.cy}px)`;
    c.width=Math.ceil(this.w*k*q);c.height=Math.ceil(this.h*k*q);c.style.width=c.width/q+'px';c.style.height=c.height/q+'px';const g=c.getContext('2d'),X=p=>(p[0]-this.x0)*k*q,Y=p=>(this.y1-p[1])*k*q,line=(a,b,w,col)=>{g.lineWidth=w*q;g.strokeStyle=col;g.beginPath();g.moveTo(X(a),Y(a));g.lineTo(X(b),Y(b));g.stroke()};
    g.lineCap=g.lineJoin='round';const wide=H*.028;for(let i=1;i<P.length;i++)line(P[i-1],P[i],wide+H*.02,'#0b0f15b0');
    // a road that leaves it, and a lane beside it: thinner
    if(this.arm){const{path:C,a,b}=this.arm;for(let s=a;s<b;s+=2)line(place(C,s,0),place(C,s+2,0),wide*.62,'#d9cfbd')}
    {const C=laneOf(this.path);if(C)for(let s=C.a;s<C.a+C.L-2;s+=2)line(place(C,s,0),place(C,s+2,0),wide*.5,'#ffd9a0')}
    for(let i=1;i<P.length;i++)line(P[i-1],P[i],wide,'#fff7e8');
    this.svg.setAttribute('width',c.width/q);this.svg.setAttribute('height',c.height/q);for(const b of this.bends){b.e.setAttribute('points',P.slice(b.a,b.b+1).map(p=>`${(X(p)/q).toFixed(1)},${(Y(p)/q).toFixed(1)}`).join(' '));b.e.style.setProperty('--w',(wide*1.06).toFixed(1)+'px')}
    // the finish: a bar across the road
    const a=place(this.path,FINISH,-14),b=place(this.path,FINISH,14);g.lineCap='butt';line(a,b,H*.024,'#fff');this.mark(this.best||0)}
  mark(s){this.best=s;const e=this.far;e.style.display=s?'':'none';if(!s)return;const k=this.k,a=place(this.path,s,-13),b=place(this.path,s,13);for(const[n,v]of[['x1',a[0]-this.x0],['y1',this.y1-a[1]],['x2',b[0]-this.x0],['y2',this.y1-b[1]]])e.setAttribute(n,(v*k).toFixed(1))}
  set(g){const{k,path}=this,p=place(g.path,g.s,g.u),h=g.path.at(Math.min(g.s+12,g.path.len-1)).h;
    this.land.style.transform=`translate(${this.cx}px,${this.cy}px) rotate(${(-h).toFixed(4)}rad) translate(${((this.x0-p[0])*k).toFixed(2)}px,${((p[1]-this.y1)*k).toFixed(2)}px)`;
    // a level is left again only a little below the speed that reached it, so that nothing flickers
    for(const b of this.bends){let lv=0;if(g.way<b.b*2&&!g.aside_){const need=g.v*g.v*b.k;lv=need>LOST*(b.lv>1?.94:1)?2:need>SLIDE*(b.lv>0?.94:1)?1:0}if(lv!==b.lv){b.lv=lv;b.e.setAttribute('class',['','warm','hot'][lv])}}
    {const l=this.crew||g.others;this.mates.forEach((e,i)=>{const r=l[i];e.hidden=!r||r.absent||Math.abs(r.way-g.way)>AHEAD;if(!e.hidden){const c=place(r.path,r.s,r.u*1.4);e.style.transform=`translate(${((c[0]-this.x0)*k).toFixed(2)}px,${((this.y1-c[1])*k).toFixed(2)}px)`}})}
    const l=g.traffic.list.filter(q=>!q.parked);this.cars.forEach((e,i)=>{const q=l[i];if(!q){e.hidden=true;return}const c=place(path,q.s,q.u*1.4);e.hidden=false;e.style.transform=`translate(${((c[0]-this.x0)*k).toFixed(2)}px,${((this.y1-c[1])*k).toFixed(2)}px)`});}
}
