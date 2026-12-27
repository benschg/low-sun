// undoes build/squeeze.py: puts the columns of every array back in their places. u8: the whole file, changed in place. plan: [offset, records, bytes a record, [[place, bytes, k or null, guess]...]]
export function unpack(u8,plan){for(const _ of unpacking(u8,plan));return u8}
// the same in pieces: every yield is a place where it may stop for now
const LOT=1<<16;   // so many records in one piece
export function*unpacking(u8,plan){const A={u8,F:new Float32Array(u8.buffer),U:new Uint32Array(u8.buffer),H:new Uint16Array(u8.buffer)};
  for(const[off,n,stride,cols]of plan){const size=n*stride,b=new Uint8Array(size),x=new Int32Array(n);let p=0;for(let i=0;i<size;i+=1<<21){b.set(u8.subarray(off+i,off+Math.min(size,i+(1<<21))),i);yield}
    for(const col of cols){for(let i=0;i<n;i+=LOT){lot(A,b,x,p,n,i,Math.min(n,i+LOT),off,stride,col);yield}p+=col[1]*n}}}
// the records from a up to e of one column, which begins at p in b. x: the values so far
function lot({u8,F,U,H},b,x,p,n,a,e,off,stride,[at,w,k,g]){
  if(w===4){const p1=p+n,p2=p1+n,p3=p2+n;for(let i=a;i<e;i++)x[i]=b[p+i]|b[p1+i]<<8|b[p2+i]<<16|b[p3+i]<<24}else if(w===2){const p1=p+n;for(let i=a;i<e;i++)x[i]=b[p+i]|b[p1+i]<<8}else for(let i=a;i<e;i++)x[i]=b[p+i];
  if(g){for(let i=a;i<e;i++)x[i]=(x[i]>>>1)^-(x[i]&1);   // the differences, then the values
    if(g>0)for(let i=Math.max(a,g);i<e;i++)x[i]+=x[i-g];else{const c=-g;for(let i=Math.max(a,1);i<Math.min(e,c);i++)x[i]+=x[i-1];for(let i=Math.max(a,c);i<e;i++)x[i]+=i%c?x[i-1]+x[i-c]-x[i-c-1]:x[i-c]}}
  const to=off+at;if(w===4){const q=to>>2,s=stride>>2;if(k===null)for(let i=a;i<e;i++)U[q+i*s]=x[i];else{const m=2**-k;for(let i=a;i<e;i++)F[q+i*s]=x[i]*m}}
  else if(w===2){const q=to>>1,s=stride>>1;for(let i=a;i<e;i++)H[q+i*s]=x[i]}else for(let i=a,q=to+a*stride;i<e;i++,q+=stride)u8[q]=x[i]}
// the light of a time of day lies apart from the shape of the land (lights.js). puts it back where it belongs, in pieces as well. W, L: the bytes of the two files. put: [place in W, bytes a record there, how many, place in L]..., four half numbers each
export function*laying(W,L,put){const w=new Uint32Array(W.buffer),l=new Uint32Array(L.buffer);for(const[to,stride,n,from]of put){const s=stride>>2;for(let i=0;i<n;i+=LOT){for(let k=i,e=Math.min(n,i+LOT),a=(to>>2)+i*s,b=(from>>2)+i*2;k<e;k++,a+=s,b+=2){w[a]=l[b];w[a+1]=l[b+1]}yield}}}
