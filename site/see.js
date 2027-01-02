// Leaves out of a picture, or of a shadow map, what lies wholly outside it. Nothing that could show is ever left out: every thing counts as a ball around its largest shape, wind and lean included.
const GONE=-1e7,{hypot,max,min,abs,floor}=Math;
export class See{
  constructor(D,BU){this.D=D;this.cap=36000;this.make=()=>D.createBuffer({size:this.cap*28,usage:BU.VERTEX|BU.COPY_DST});this.vb=this.make();this.out=new Uint32Array(this.cap*7);this.n=0;this.P=new Float32Array(20);this.full=[];this.gone=[]}
  // room for n things in one picture. what was asked of the card so far points at the smaller buffer, so that one is filled as well (send), and thrown away after this picture
  room(n){if(n<=this.cap)return;const was=this.out;this.full.push([this.vb,this.cap]);while(this.cap<n)this.cap*=2;this.vb=this.make();this.out=new Uint32Array(this.cap*7);this.out.set(was.subarray(0,this.n*7));this.f32=null}
  // ---------- what is looked at: five planes, a point is inside where x*a + y*b + z*c + d is above zero
  camera({c,R,U,F},fx,fy,h){this.eye=c;this.px=2/(h*fy);const P=this.P,far=1.5/h; // far: how much a pixel is worth at a metre's distance, as spare room for the half pixel by which each picture is shifted
    const pl=(i,a,k)=>{const l=1/hypot(1,k),v=[0,1,2].map(j=>(a[j]+F[j]*(k+far))*l);P.set([...v,-(v[0]*c[0]+v[1]*c[1]+v[2]*c[2])],i*4)};
    pl(1,R,1/fx);pl(2,R.map(x=>-x),1/fx);pl(3,U,1/fy);pl(4,U.map(x=>-x),1/fy);P.set([...F,-(F[0]*c[0]+F[1]*c[1]+F[2]*c[2])],0)}
  light(m){this.eye=null;const P=this.P;[[0,1],[0,-1],[1,1],[1,-1],[2,-1]].forEach(([r,s],i)=>{const l=1/hypot(m[r],m[4+r],m[8+r]);P.set([m[r]*s*l,m[4+r]*s*l,m[8+r]*s*l,(m[12+r]*s+1)*l],i*4)})}
  ball(x,y,z,r){const P=this.P;for(let i=0;i<20;i+=4)if(P[i]*x+P[i+1]*y+P[i+2]*z+P[i+3]<-r)return false;return true}
  // ---------- things that stand in many places
  // how large the shapes of a kind are, from near to far: how wide, how deep below their place, how high above it. ten numbers a point
  static size(shapes){let r=0,lo=0,hi=0;for(const v of shapes)for(let i=0;i<v.length;i+=10){r=max(r,hypot(v[i],v[i+1],0));lo=min(lo,v[i+2]);hi=max(hi,v[i+2])}return[r,lo,hi]}
  // a list of balls round things that are not there yet: far below the ground, where nobody sees them
  static none(n){const o=new Float32Array(n*4);for(let i=2;i<o.length;i+=4)o[i]=GONE;return o}
  // the balls round the things from i up to j. f: seven numbers for each, x y z size, then turn, lean and light, b: the same as bytes. o: where the balls go. grass: how it moves in the wind, or false
  static balls(o,f,b,[r,lo,hi],grass,i,j){for(;i<j;i++){const s=f[i*7+3],w=grass?1.36:1,t=hi*s*w,l=lo*s*w,k=max(t,0),lean=abs(b[i*28+19]/255-.50196)*k*(.6+.05*k)*.95,R=r*s*(grass?1.32:1)+lean+k*.02+(grass?k*(.8+.2*k)+.05:.02)+(grass===0?s*.2:0);if(!s)continue;o[i*4]=f[i*7];o[i*4+1]=f[i*7+1];o[i*4+2]=f[i*7+2]+(t+l)/2;o[i*4+3]=hypot(R,(t-l)/2)}}
  // copies those between the places i and j in the list that can be seen, in the same order. they lie from .at on, and as many as it answers
  pick(raw,B,i,j){this.room(this.n+j-i);const P=this.P,o=this.out;this.at=this.n;
    const a0=P[0],a1=P[1],a2=P[2],a3=P[3],b0=P[4],b1=P[5],b2=P[6],b3=P[7],c0=P[8],c1=P[9],c2=P[10],c3=P[11],d0=P[12],d1=P[13],d2=P[14],d3=P[15],e0=P[16],e1=P[17],e2=P[18],e3=P[19];let n=this.n*7;
    for(let k=i;k<j;k++){const q=k*4,x=B[q],y=B[q+1],z=B[q+2],r=-B[q+3];if(a0*x+a1*y+a2*z+a3<r||b0*x+b1*y+b2*z+b3<r||c0*x+c1*y+c2*z+c3<r||d0*x+d1*y+d2*z+d3<r||e0*x+e1*y+e2*z+e3<r)continue;
      const s=k*7;o[n]=raw[s];o[n+1]=raw[s+1];o[n+2]=raw[s+2];o[n+3]=raw[s+3];o[n+4]=raw[s+4];o[n+5]=raw[s+5];o[n+6]=raw[s+6];n+=7}
    this.n=n/7;return this.n-this.at}
  // the same for trees, sorted by how far they stand from the camera C into their versions, from fine to plain. at: [distance, half the width of the stretch in which one version fades into the next]. answers [how many, where they lie] for each version
  // size: things that are drawn by how large they look and not by how far they are: then all distances count in sizes of the thing, and beyond so many it is left out
  blend(raw,B,i,j,C,at,size){const P=this.P,L=at.length+1,T=this.tmp??=Array.from({length:4},()=>[]),F=raw.f??=new Float32Array(raw.buffer,raw.byteOffset,raw.length);for(const t of T)t.length=0;let m=0;
    for(let k=i;k<j;k++){const q=k*4,x=B[q],y=B[q+1],z=B[q+2],r=-B[q+3];let d=0;if(size){d=hypot(x-C[0],y-C[1],z-C[2])/F[k*7+3];if(d>size)continue}let o=0;for(;o<20;o+=4)if(P[o]*x+P[o+1]*y+P[o+2]*z+P[o+3]<r)break;if(o<20)continue;if(!size)d=hypot(x-C[0],y-C[1],z-C[2]);let l=0;for(;l<at.length;l++){const[a,w]=at[l];if(d<a-w){T[l].push(k,0);m++;break}if(d<a+w){const c=max(1,min(32,Math.round((d-a+w)/(2*w)*33)));T[l].push(k,32+c);T[l+1].push(k,c);m+=2;break}}if(l===at.length){T[l].push(k,0);m++}}
    this.room(this.n+m);const o=this.out,f=this.f32??=new Float32Array(o.buffer),A=[];let n=this.n*7;for(let l=0;l<L;l++){const t=T[l];A.push([t.length/2,n/7]);for(let e=0;e<t.length;e+=2){const s=t[e]*7;o[n]=raw[s];o[n+1]=raw[s+1];o[n+2]=raw[s+2];f[n+3]=F[s+3]+8*t[e+1];o[n+4]=raw[s+4];o[n+5]=raw[s+5];o[n+6]=raw[s+6];n+=7}}this.n=n/7;return A}
  // far things, too many to go through one by one and too small to be worth copying: put in order by compass direction as seen from the middle of the course (RUN.MIDDLE), so that those in view lie side by side in the list
  static*round(raw,x0,y0){const n=raw.length/7,f=new Float32Array(raw.buffer,raw.byteOffset,raw.length),A=new Float64Array(n),o=new Uint32Array(raw.length),L=2048;let I=new Uint32Array(n),to=new Uint32Array(n);for(let i=0;i<n;i++){if(!(i&8191))yield;A[i]=Math.atan2(f[i*7+1]-y0,f[i*7]-x0);I[i]=i}
    // put in order piece by piece, then two pieces into one until there is one. of two in the same direction the one that came first stays first
    for(let a=0;a<n;a+=L){I.subarray(a,min(n,a+L)).sort((p,q)=>A[p]-A[q]||p-q);yield}for(let l=L;l<n;l*=2){let k=0;for(let a=0;a<n;a+=2*l){let i=a,j=min(n,a+l);const e=j,g=min(n,a+2*l);while(k<g){to[k++]=j>=g||i<e&&A[I[i]]<=A[I[j]]?I[i++]:I[j++];if(!(k&16383))yield}}[I,to]=[to,I]}
    for(let i=0;i<n;i++){if(!(i&8191))yield;const s=I[i]*7,t=i*7;for(let j=0;j<7;j++)o[t+j]=raw[s+j]}return new Float32Array(o.buffer)}
  // the stretches of the list with something in view
  runs(B,n,draw){const C=32;let a=-1,b=0;for(let q=0;q<n;q+=C){const e=min(n,q+C);let i=q;while(i<e&&!this.ball(B[i*4],B[i*4+1],B[i*4+2],B[i*4+3]))i++;if(i===e)continue;if(a<0)a=q;else if(q-b>C){draw(a,b);a=q}b=e}if(a>=0)draw(a,b)}
  send(){for(const b of this.gone.splice(0))b.destroy();if(this.n)this.D.queue.writeBuffer(this.vb,0,this.out,0,this.n*7);for(const[b,n]of this.full.splice(0)){this.D.queue.writeBuffer(b,0,this.out,0,n*7);this.gone.push(b)}this.n=0}
}
// ---------- ground laid out in rows and columns: the same triangles, sorted into blocks of ROW rows and COL columns, each with a ball around it. how it is laid is known before any of it is there: a block counts as soon as its points have come (lay)
// the rows are kept in stretches of `per`, and all of these have the same triangles. so there is one short list of them (index), which is drawn from the first point of each stretch on, and not one for the whole road
const ROW=8,COL=14,PLAIN=[8,4,2];   // PLAIN: how many rows at a time a block takes where it is drawn plainer (on a phone, below)
export class Sheet{
  static row=ROW;
  // plain: far blocks may leave out rows between their first and their last one, as long as nobody can see it: err says by how many metres the ground is then off at most. all their columns stay, so blocks still meet without a gap
  // gap: from the first of these rows to the second nothing is laid, there one road ends and another begins (twin.js)
  constructor({rows,cols,flip,gap=[0,0]},plain,per=64){Object.assign(this,{rows:rows-1,cols,gap,per,many:per/ROW});const nc=cols-1,nb=Math.ceil(this.rows/ROW),wide=max(1,Math.round(nc/COL)),ed=this.ed=Array.from({length:wide+1},(_,i)=>Math.round(nc*i/wide)),more=plain?PLAIN:[],I=this.index=new Uint32Array(per*nc*6*more.reduce((s,p)=>s+1/p,1));let k=0;
    Object.assign(this,{wide,w:ed.slice(1).map((x,i)=>(x-ed[i])*6),off:ed.slice(0,-1).map(x=>x*6),step:nc*6,B:See.none(nb*wide),at:[],err:plain?new Float32Array(nb*PLAIN.length).fill(1e9):null});
    const two=(a,p)=>{const b=a+1,e=a+p*cols,d=e+1;if(flip){I[k]=a;I[k+1]=d;I[k+2]=b;I[k+3]=a;I[k+4]=e;I[k+5]=d}else{I[k]=a;I[k+1]=b;I[k+2]=d;I[k+3]=a;I[k+4]=d;I[k+5]=e}k+=6};
    for(let r=0;r<per;r+=ROW)for(let c=0;c<wide;c++)for(let j=r;j<r+ROW;j++)for(let i=ed[c];i<ed[c+1];i++)two(j*cols+i,1);
    for(const p of more){this.at.push(k);for(let j=0;j<per;j+=p)for(let i=0;i<nc;i++)two(j*cols+i,p)}}
  // how plain the block q may be drawn in this picture: the number in PLAIN, or -1
  level(see,q){const e=see.eye;if(!e||!this.err||(q+1)*ROW>this.rows)return -1;let d=1e9;const B=this.B;for(let c=0;c<this.wide;c++){const o=(q*this.wide+c)*4;d=min(d,hypot(B[o]-e[0],B[o+1]-e[1],B[o+2]-e[2])-B[o+3])}const most=d*see.px*.8;if(most>0)for(let l=0;l<PLAIN.length;l++)if(this.err[q*PLAIN.length+l]<most)return l;return -1}
  // the points of block b have come, with the first row of the next one. V: points, twelve numbers each, the first three their place, o: which of them is the first of the block
  lay(V,b,o=b*ROW*this.cols){const{cols,gap,wide,ed}=this,r0=b*ROW,n=min(this.rows,r0+ROW)-r0;for(let c=0;c<wide;c++){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let j=0;j<=n;j++)if(r0+j<=gap[0]||r0+j>=gap[1])for(let i=ed[c];i<=ed[c+1];i++)for(let a=0;a<3;a++){const v=V[(o+j*cols+i)*12+a];if(v<lo[a])lo[a]=v;if(v>hi[a])hi[a]=v}
      if(hi[0]>=lo[0])this.B.set([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2+.05],(b*wide+c)*4)}
    if(this.err&&n===ROW)for(let l=0;l<PLAIN.length;l++){const p=PLAIN[l];let worst=0;for(let j=0;j<ROW;j+=p)for(let i=0;i<cols;i++){const A=(o+j*cols+i)*12,B=A+p*cols*12;for(let m=1;m<p;m++){const q=A+m*cols*12,f=m/p,x=V[q]-V[A]-(V[B]-V[A])*f,y=V[q+1]-V[A+1]-(V[B+1]-V[A+1])*f,z=V[q+2]-V[A+2]-(V[B+2]-V[A+2])*f,d=x*x+y*y+z*z;if(d>worst)worst=d}}
      this.err[b*PLAIN.length+l]=this.cut(r0)?1e9:Math.sqrt(worst)}}
  // whether nothing is laid in some of the eight rows from r on
  cut(r){const[a,b]=this.gap;return b>a&&r<b&&r+ROW>a}
  // those of the eight rows from r on, between the f-th and the t-th, that are laid: one run of them, or two
  laid(r,f,t){if(!this.cut(r))return[[f,t]];const[a,b]=this.gap;return[[f,min(t,a-r)],[max(f,b-r),t]].filter(([x,y])=>y>x)}
  // which point a stretch begins with, in the buffer that is set then: here they lie one behind the other. elsewhere: strips.js
  begin(k,u){return u*this.per*this.cols}
  // the rows from r0 up to r1, as runs of the index list
  draw(k,see,r0,r1){r0=max(0,r0);r1=min(this.rows,r1);let a=0,b=0,n=0,u=0;const{B,many}=this,put=()=>{if(b>a){k.drawIndexed(b-a,1,a,this.begin(k,u));n+=b-a}a=b=0},run=(x,y)=>{if(x===b&&b>a)b=y;else{put();a=x;b=y}};for(let q=floor(r0/ROW);q*ROW<r1;q++){const s=q*ROW,v=floor(q/many),i=q-v*many,f=max(0,r0-s),t=min(ROW,r1-s),l=f||t<ROW?-1:this.level(see,q);if(v!==u){put();u=v}
      if(l>=0){let on=false;for(let c=0;c<this.wide&&!on;c++){const o=(q*this.wide+c)*4;on=see.ball(B[o],B[o+1],B[o+2],B[o+3])}if(!on)continue;const m=this.step*ROW/PLAIN[l],x=this.at[l]+i*m;run(x,x+m);continue}
      for(let c=0;c<this.wide;c++){const o=(q*this.wide+c)*4;if(!see.ball(B[o],B[o+1],B[o+2],B[o+3]))continue;const at=(i*this.step+this.off[c])*ROW;for(const[f_,t_]of this.laid(s,f,t))run(at+f_*this.w[c],at+t_*this.w[c])}}
    put();return n/3}
}
// ---------- a loose heap of triangles, the far hills and the houses: sorted by place into bunches. they come in several loads, and each is a heap for itself (nets.js)
const BUNCH=1536;
export class Heap{
  // I: the triangles. V: all points, st numbers each. mx, my: the middle of the map. bunch q goes from at[q] up to at[q+1] in the list
  static*make(...a){const o=new Heap();yield*o.build(...a);return o}
  *build(I,V,st,[mx,my]){const n=I.length/3;let key=new Float64Array(n);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const cx=new Float32Array(n),cy=new Float32Array(n);
    for(let t=0;t<n;t++){if(!(t&16383))yield;const a=I[t*3]*st,b=I[t*3+1]*st,c=I[t*3+2]*st,x=(V[a]+V[b]+V[c])/3,y=(V[a+1]+V[b+1]+V[c+1])/3;cx[t]=x;cy[t]=y}
    // near ground has small triangles and far ground large ones, so places are counted on a scale that shrinks with distance. cx and cy keep fewer digits than x0 and y0, so in a load of two triangles side by side a place may come out below 0
    const m=x=>Math.asinh((x-mx)/150),w=y=>Math.asinh((y-my)/150);for(let t=0;t<n;t++){if(!(t&16383))yield;const x=cx[t]=m(cx[t]),y=cy[t]=w(cy[t]);x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
    const part=x=>{x=(x|x<<8)&0xff00ff;x=(x|x<<4)&0xf0f0f0f;x=(x|x<<2)&0x33333333;return(x|x<<1)&0x55555555};
    for(let t=0;t<n;t++){if(!(t&16383))yield;const x=max(0,min(1023,(cx[t]-x0)/(x1-x0)*1024|0)),y=max(0,min(1023,(cy[t]-y0)/(y1-y0)*1024|0));key[t]=(part(x)|part(y)<<1)*4194304+t}
    // put in order piece by piece, then two pieces into one until there is one
    {const L=16384;for(let a=0;a<n;a+=L){key.subarray(a,min(n,a+L)).sort();yield}let to=new Float64Array(n);for(let l=L;l<n;l*=2){let k=0;for(let a=0;a<n;a+=2*l){let i=a,j=min(n,a+l);const e=j,f=min(n,a+2*l);while(k<f){to[k++]=j>=f||i<e&&key[i]<=key[j]?key[i++]:key[j++];if(!(k&16383))yield}}[key,to]=[to,key]}}
    const o=this.index=new Uint32Array(n*3);this.at=[0];for(let t=0;t<n;t++){if(!(t&32767))yield;const q=key[t]%4194304;o[t*3]=I[q*3];o[t*3+1]=I[q*3+1];o[t*3+2]=I[q*3+2]}
    const nb=this.nb=Math.ceil(n*3/BUNCH);this.B=new Float32Array(nb*4);
    for(let b=0;b<nb;b++){if(!(b&15))yield;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],e=min(n*3,(b+1)*BUNCH);for(let i=b*BUNCH;i<e;i++)for(let a=0;a<3;a++){const v=V[o[i]*st+a];if(v<lo[a])lo[a]=v;if(v>hi[a])hi[a]=v}this.B.set([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2*1.0001+.05],b*4);this.at[b+1]=e}}
  any(see){const B=this.B;for(let o=0,e=this.nb*4;o<e;o+=4)if(see.ball(B[o],B[o+1],B[o+2],B[o+3]))return true;return false}
  draw(k,see){const{B,at}=this;let a=0,b=0,n=0;for(let q=0;q<this.nb;q++){const o=q*4;if(!see.ball(B[o],B[o+1],B[o+2],B[o+3]))continue;const x=at[q],y=at[q+1];if(x===b){b=y;continue}if(b>a){k.drawIndexed(b-a,1,a);n+=b-a}a=x;b=y}if(b>a){k.drawIndexed(b-a,1,a);n+=b-a}return n/3}
  near(x0,y0,x1,y1,f){const{B,at,index:I}=this;for(let q=0;q<this.nb;q++){const o=q*4,r=B[o+3];if(B[o]+r<x0||B[o]-r>x1||B[o+1]+r<y0||B[o+1]-r>y1)continue;for(let i=at[q];i<at[q+1];i+=3)f(I[i],I[i+1],I[i+2])}}
}
