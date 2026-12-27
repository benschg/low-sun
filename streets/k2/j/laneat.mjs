// how the shortcut (Rathausgasse) lies at its two ends: height of its line, of the ground laid under it and of the road beside it. node j/laneat.mjs   (imports land.mjs, about a minute or two)
const L=await import('/home/claude/k2/land.mjs');const{lane,path,ground,foot,edge,HALF,laneW,laneZ}=L,r=x=>x.toFixed(2);
console.log('lane a',lane.a,'L',lane.L,'b',lane.b,'skip',lane.skip);
const row=s=>{const p=lane.at(s),f=foot(p.x,p.y),q=path.at(f.s);return`lane s ${r(s)} | road s ${r(f.s)} u ${r(f.u)} edge ${r(edge(f.s))} | z lane ${r(p.z)} road ${r(q.z)} diff ${r(p.z-q.z)} ground ${r(ground(p.x,p.y)-q.z)} | R ${Math.abs(p.k)>1e-4?r(1/p.k):'-'} grade ${r(p.g*100)}% half ${r(lane.half(s))} drawn ${r(laneW(s))}`};
console.log('--- top');for(let s=lane.a;s<=lane.a+75;s+=5)console.log(row(s));console.log('--- bottom');for(let s=lane.a+lane.L-40;s<=lane.a+lane.L;s+=2)console.log(row(s));
// the strip between the end of the lane's asphalt and the road: the ground just outside the road's edge on the right, metres over the road's middle
console.log('--- ground outside the right edge, over the middle of the road, at u = edge +.1 .3 .6 1 1.5 2 3');for(let s=7700;s<=7730;s+=2.5){const p=path.at(s);console.log(s,[.1,.3,.6,1,1.5,2,3].map(d=>{const u=edge(s)+d,x=p.x+Math.cos(p.h)*u,y=p.y-Math.sin(p.h)*u,l=L.onLane(x,y);return r(ground(x,y,u,s)-p.z)+(l?'('+r(l.u)+')':'')}).join('  '))}
