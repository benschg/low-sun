// The shoes as parts for the rider: in his rest pose and his axes (metres, he looks along -y, his left is +x, z up; the same as rider/dress.mjs).
// file: shoe (high-top), skate or sandal, each .glb or _light.glb
// import {shoes} from '../shoe/load.mjs'; const {left,right}=shoes('shoe_light.glb')
// each side: a list of {name,color,rough,P,N,T}. name: the material. color: linear, 0 to 1.
import {readFileSync} from 'fs';
export const FIT={scale:.896,x:.2015,y:-.0825,z:-.0162};   // as long and in the same place as the flat shoe in dress.mjs (toe -.218, length .271, underside -.016)
export const shoes=(file='shoe.glb',fit=FIT)=>{
  const b=readFileSync(new URL(file,import.meta.url)),jl=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+jl)),o=28+jl;
  const get=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],n=a.count*(a.type==='VEC3'?3:1),q=b.buffer.slice(b.byteOffset+o+v.byteOffset,b.byteOffset+o+v.byteOffset+n*4);return a.type==='VEC3'?new Float32Array(q):new Uint32Array(q)};
  const side=l=>J.meshes[0].primitives.map(p=>{const m=J.materials[p.material],V=get(p.attributes.POSITION),W=get(p.attributes.NORMAL),I=get(p.indices),P=new Float32Array(V.length),N=new Float32Array(V.length),g=l?-1:1;
    for(let i=0;i<V.length;i+=3){P[i]=g*V[i]*fit.scale+(l?fit.x:-fit.x);P[i+1]=-V[i+2]*fit.scale+fit.y;P[i+2]=V[i+1]*fit.scale+fit.z;N[i]=g*W[i];N[i+1]=-W[i+2];N[i+2]=W[i+1]}
    return{name:m.name,color:m.pbrMetallicRoughness.baseColorFactor.slice(0,3),rough:m.pbrMetallicRoughness.roughnessFactor,P,N,T:l?I.map((_,i)=>I[i-i%3+[0,2,1][i%3]]):I}});
  return{left:side(true),right:side(false)}};
if(process.argv[1]===new URL(import.meta.url).pathname)for(const f of['shoe','skate','sandal'].flatMap(n=>[n+'.glb',n+'_light.glb']))for(const[k,q]of Object.entries(shoes(f))){
  const lo=[9,9,9],hi=[-9,-9,-9];let t=0,ok=0,bad=0,nan=0;for(const m of q){t+=m.T.length/3;for(let i=0;i<m.P.length;i++){const x=m.P[i];if(!Number.isFinite(x)||!Number.isFinite(m.N[i]))nan++;lo[i%3]=Math.min(lo[i%3],x);hi[i%3]=Math.max(hi[i%3],x)}
    for(let i=0;i<m.T.length;i+=3){const[a,b,c]=[0,1,2].map(j=>m.T[i+j]*3),u=[0,1,2].map(j=>m.P[b+j]-m.P[a+j]),v=[0,1,2].map(j=>m.P[c+j]-m.P[a+j]);const d=(u[1]*v[2]-u[2]*v[1])*m.N[a]+(u[2]*v[0]-u[0]*v[2])*m.N[a+1]+(u[0]*v[1]-u[1]*v[0])*m.N[a+2];d>=0?ok++:bad++}}
  console.log(f,k,t,'triangles, from',lo.map(x=>x.toFixed(3)).join(' '),'to',hi.map(x=>x.toFixed(3)).join(' '),'| turned the wrong way:',bad,'not a number:',nan)}
