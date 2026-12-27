// The houses the camera has to know: those close to paving one can ride on (run-<name>-walls.js, RUN.WALLS). Where one would stand between the camera and the rider, the camera swings round him to the open side, and comes nearer where that alone would be a long way (game.js, free()). It does so only while a house is in the way: everywhere else nothing of this is in the picture
// The table is made from the very houses that are drawn (schiers/k2/walls.mjs)
const {abs,min,max,hypot,sin,cos,floor}=Math;
const CELL=16,NEAR=8,STEPS=14;   // NEAR: farther than this from the rider the camera never stands
export const LEAST=2.5;   // no nearer than this, or the picture no longer holds all of him
export class Walls{
  constructor(T){this.at=new Map();for(let i=0;i<T.length;i+=8){const[x,y,a,w,l,eave,top,out]=T.slice(i,i+8).map(v=>v/100),h=a/100,b={x,y,c:cos(h),s:sin(h),w,l,eave,top,out,pitch:(top-eave)/w,r:hypot(w,l)+out+NEAR};
    for(let p=floor((x-b.r)/CELL);p<=(x+b.r)/CELL;p++)for(let q=floor((y-b.r)/CELL);q<=(y+b.r)/CELL;q++){const k=p*4096+q;(this.at.get(k)||this.at.set(k,[]).get(k)).push(b)}}}
  // the houses that count for somebody at x, y. null: none
  near(x,y){const l=this.at.get(floor(x/CELL)*4096+floor(y/CELL))?.filter(b=>(x-b.x)**2+(y-b.y)**2<b.r*b.r);return l?.length?l:null}
}
// how far a place lies outside a house, metres. less than 0: in it. where the roof is, that reaches farther out, and less so the higher up
const out=(b,x,y,z)=>{const dx=x-b.x,dy=y-b.y;let w=b.w,l=b.l;if(z>b.eave-b.out*b.pitch-.1){const q=(b.top+.25-z)/b.pitch;if(q<=0)return 9;w=min(b.w+b.out,q);l+=b.out*1.1}const a=abs(dx*b.c+dy*b.s)-w,e=abs(dy*b.c-dx*b.s)-l;return hypot(max(a,0),max(e,0))+min(max(a,e),0)};
// how far a house reaches into the view from the camera to him, for a camera turned about him by a (to the right, seen from above) and at the share k of its distance. more than 0: it is in the way. A: the camera, C: his chest. room, body: how much room there has to be round the camera and round him
const hides=(B,[A,C],a,k,room,body)=>{const c=cos(a)*k,s=sin(a)*k,dx=A[0]-C[0],dy=A[1]-C[1],x=dx*c+dy*s,y=dy*c-dx*s,z=A[2]-C[2];let m=-9;for(let i=0;i<=STEPS;i++){const t=i/STEPS,r=body+(room-body)*t;for(const b of B)m=max(m,r-out(b,C[0]+x*t,C[1]+y*t,C[2]+z*t))}return m};
const worst=(B,V,a,k,room,body)=>{let m=-9;for(const v of V){m=max(m,hides(B,v,a,k,room,body));if(m>1)break}return m};
// whether somebody would stand at a wall there: he turns off before that
export const at=(B,C)=>B.some(b=>out(b,...C)<.35);
export const inWay=(B,V)=>worst(B,V,0,1,.2,-.05)>0;
// where the camera should go: [turn, share of the distance]. V: the view now and as it will be a moment later. a: how far it is turned already: it does not change sides without need. his arms are to be seen as well (wide), as far as he keeps them clear of the wall himself
export const open=(B,V,a)=>{const D=hypot(V[0][0][0]-V[0][1][0],V[0][0][1]-V[0][1][1]),least=D>LEAST?LEAST/D:1,wide=min(.4,...V.map(([,C])=>min(...B.map(b=>out(b,...C)))-.1)),bad=(q,k)=>worst(B,V,q,k,.45,max(.05,wide));let best=[a,1],cost=1e9;
  const take=(q,k,m)=>{const c=abs(q)+(1-k)*1.4+(q*a<0&&abs(a)>.05?.6:0)+max(0,m)*8;if(c<cost){cost=c;best=[q,k]}};
  for(const k of least<.95?[1,(1+least)/2,least]:[1]){let m=bad(0,k);if(m<=0){take(0,k,0);continue}for(const o of[1,-1])for(let q=.1;q<2;q+=.1){const v=bad(o*q,k);if(v<=0){let lo=q-.1,hi=q;for(let i=0;i<4;i++){const h=(lo+hi)/2;bad(o*h,k)<=0?hi=h:lo=h}take(o*hi,k,0);break}take(o*q,k,v)}}
  return best};
