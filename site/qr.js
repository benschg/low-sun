// A link as a square of dots for the camera of a phone (QR code, bytes, correction M, up to 106 letters). qr(text): rows of 0 and 1 without the empty border, or null if it is too long
const KIND=[[10,1,16],[16,1,28],[26,1,44],[18,2,64],[24,2,86],[16,4,108]];   // for each size from 21 to 41 dots: correcting bytes a block, blocks, bytes in all
const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
const fix=(data,n)=>{let g=[1];for(let i=0;i<n;i++){const h=[...g,0];g.forEach((c,k)=>h[k+1]^=mul(c,EXP[i]));g=h}const r=[...data,...Array(n).fill(0)];for(let i=0;i<data.length;i++){const f=r[i];if(f)g.forEach((c,k)=>r[i+k]^=mul(c,f))}return r.slice(data.length)};
const MASKS=[(y,x)=>(y+x)%2,(y,x)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+(x/3|0))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2];
export const qr=text=>{const t=[...new TextEncoder().encode(text)],v=KIND.findIndex(k=>t.length<=k[2]-2);if(v<0)return null;const[ec,blocks,all]=KIND[v],n=21+4*v;
  // the letters with their number before them, filled up, in blocks, each with what corrects it, and one byte of each block in turn
  let bits='0100'+t.length.toString(2).padStart(8,'0')+t.map(b=>b.toString(2).padStart(8,'0')).join('')+'0000';const d=bits.match(/.{8}/g).map(b=>parseInt(b,2));for(let i=0;d.length<all;i++)d.push(i%2?17:236);
  const size=all/blocks,D=Array.from({length:blocks},(_,i)=>d.slice(i*size,i*size+size)),C=D.map(b=>fix(b,ec)),out=[];for(let i=0;i<size;i++)for(const b of D)out.push(b[i]);for(let i=0;i<ec;i++)for(const b of C)out.push(b[i]);bits=out.map(b=>b.toString(2).padStart(8,'0')).join('');
  // what stands in each of them: three corners, a small square in the fourth, two dotted lines, room for the fifteen dots that say how it is made
  const M=Array.from({length:n},()=>Array(n).fill(0)),F=M.map(r=>[...r]),set=(y,x,k)=>{if(y>=0&&x>=0&&y<n&&x<n){M[y][x]=k?1:0;F[y][x]=1}};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}for(const[Y,X]of[[3,3],[3,n-4],[n-4,3]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.max(Math.abs(y),Math.abs(x));set(Y+y,X+x,r!==2&&r!==4)}
  if(v){const c=n-7;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(c+y,c+x,Math.max(Math.abs(y),Math.abs(x))!==1)}
  const made=m=>{let r=m<<10;for(let i=4;i>=0;i--)if(r>>(i+10)&1)r^=1335<<i;const f=(m<<10|r)^21522,b=i=>f>>i&1;for(let i=0;i<6;i++)set(i,8,b(i));set(7,8,b(6));set(8,8,b(7));set(8,7,b(8));for(let i=9;i<15;i++)set(8,14-i,b(i));for(let i=0;i<8;i++)set(8,n-1-i,b(i));for(let i=8;i<15;i++)set(n-15+i,8,b(i));set(n-8,8,1)};made(0);
  const way=[];for(let x=n-1,up=true;x>0;x-=2,up=!up){if(x===6)x--;for(let i=0;i<n;i++)for(const k of[0,1]){const y=up?n-1-i:i;if(!F[y][x-k])way.push([y,x-k])}}
  // of eight patterns laid over it the one with the fewest large patches and lines
  const bad=()=>{let s=0,k=0;const T=M.map((_,i)=>M.map(r=>r[i]));for(const r of[...M,...T]){const l=r.join('');for(const m of l.match(/0{5,}|1{5,}/g)||[])s+=m.length-2;s+=40*((l.match(/(?=10111010000)/g)||[]).length+(l.match(/(?=00001011101)/g)||[]).length)}for(let y=0;y<n;y++)for(let x=0;x<n;x++){k+=M[y][x];if(y&&x&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])s+=3}return s+10*Math.floor(Math.abs(k/n/n*20-10))};
  const lay=m=>{way.forEach(([y,x],i)=>M[y][x]=(+bits[i]||0)^(MASKS[m](y,x)===0?1:0));made(m)};let best=0,least=1e9;for(let m=0;m<8;m++){lay(m);const s=bad();if(s<least){least=s;best=m}}lay(best);return M};
