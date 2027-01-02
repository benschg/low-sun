// The ground and the asphalt along a road, as far as they are held: cut across every so many metres into stretches (units of the world, pieces.js), each with its points in the memory of the script and on the graphics card. A stretch ends with the first row of the next one, so that no gap stays open between the two, and can come and go by itself
// The script keeps all of them, and not only where the points lie: whoever falls lies on them (land.js), the next stretch has to fit onto them, and the light on the road is read from them
import {Sheet,See} from './see.js';
const {floor,min,max}=Math;
// room on the card, for things of equal size: in shelves of so many, for a buffer of its own for each would be thousands
export class Shelves{
  // make: (bytes) makes a buffer, size: how many bytes each needs, many: how many lie on a shelf
  constructor(make,size,many=12){Object.assign(this,{make,size,many,all:[]})}
  // where there is room: {b: the buffer, i: the how manieth place}. the fullest shelf comes first, so that the others get empty
  take(){let q=null;for(const s of this.all)if(s.free.length&&(!q||s.free.length<q.free.length))q=s;if(!q)this.all.push(q={b:this.make(this.size*this.many),free:Array.from({length:this.many},(_,i)=>this.many-1-i)});return{q,b:q.b,i:q.free.pop()}}
  // given back. a shelf on which nothing lies any more goes, as long as there is room on another one
  give({q,i}){q.free.push(i);if(q.free.length===this.many&&this.all.some(s=>s!==q&&s.free.length)){this.all=this.all.filter(s=>s!==q);q.b.destroy()}}
}
export class Strip extends Sheet{
  // m: what world.json says of it. unit, units: how many metres a stretch is long, and how many there are. make: a buffer on the card, send: brings something onto it, both as in scene.js. lite: on a phone
  constructor(m,{unit,units,make,send,VERTEX,INDEX,lite}){super(m.grid,lite,Math.round(unit/m.grid.ds));Object.assign(this,{m,units,send,ds:m.grid.ds,size:(this.per+1)*this.cols,pages:Array(units).fill(null)});this.shelves=new Shelves(n=>make(n,VERTEX),this.size*48);this.ib=make(this.index.byteLength,INDEX)}
  // in which stretch row r lies, and which point of that one it begins with. row: those points and where it begins in them, twelve numbers a point, or nothing while it is not there
  unit(r){return min(this.units-1,floor(r/this.per))}
  first(r){return(r-this.unit(r)*this.per)*this.cols}
  row(r){const p=this.pages[this.unit(r)];return p&&[p.V,this.first(r)*12]}
  there(r){return!!this.pages[this.unit(r)]}
  // stretch u has come: its rows, as numbers of any kind
  open(u,rows){const p=this.pages[u]??={V:new Float32Array(this.size*12),at:this.shelves.take()};new Uint32Array(p.V.buffer).set(rows)}
  // its points onto the card, the rows from a up to b, and with them the copy of the first one behind the stretch before. then it is known where its blocks lie, and the last one before it
  *show(u,a=0,b=this.per+1){const p=this.pages[u],q=this.pages[u+1],c=this.cols*12;if(!p)return;if(b>this.per&&q)p.V.set(q.V.subarray(0,c),this.per*c);yield*this.send(p.at.b,(p.at.i*this.size+a*this.cols)*48,p.V.subarray(a*c,b*c))}
  settle(b){const r=b*Sheet.row,e=min(this.rows,r+Sheet.row),u=this.unit(r);if(!this.there(r)||!this.there(e))return;this.lay(this.pages[u].V,b,this.first(r))}
  // it is held no longer. nobody sees its blocks from now on
  close(u){const p=this.pages[u];if(!p)return;this.pages[u]=null;this.shelves.give(p.at);const a=u*this.many*this.wide*4;this.B.set(See.none(min(this.many*this.wide,this.B.length/4-a/4)),a)}
  begin(k,u){const{b,i}=this.pages[u].at;if(b!==this.on){k.setVertexBuffer(0,b);this.on=b}return i*this.size}
  draw(k,...a){this.on=null;k.setIndexBuffer(this.ib,'uint32');return super.draw(k,...a)}
  // the triangles that may reach over a square of the map, each by its three points, among those of its stretch (land.js)
  near(x0,y0,x1,y1,f){const{cols,wide,ed,B,many,pages}=this;for(let u=0;u<this.units;u++){const p=pages[u];if(!p)continue;for(let q=u*many*wide,e=min(B.length/4,q+many*wide);q<e;q++){const o=q*4,r=B[o+3];if(B[o+2]<-1e6||B[o]+r<x0||B[o]-r>x1||B[o+1]+r<y0||B[o+1]-r>y1)continue;const c=q%wide,r0=(q-c)/wide*Sheet.row,n=min(this.rows,r0+Sheet.row)-r0;
      for(const[f_,t]of this.laid(r0,0,n))for(let j=f_;j<t;j++)for(let i=ed[c];i<ed[c+1];i++){const a=(r0+j-u*this.per)*cols+i;f(p.V,a,a+1,a+cols+1);f(p.V,a,a+cols+1,a+cols)}}}}
}
