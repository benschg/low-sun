// Whether the page has to be sparing with memory: on a phone or a tablet, whose browser closes a page that takes too much. Every picture then comes at half its size (lite/, k2/lite.py), fewer dots are drawn (play.js, RUNGS) and the shaders are plainer (plain.js).
// ?lite=1 and ?lite=0 to try it elsewhere
const Q=new URLSearchParams([globalThis.location?.search,globalThis.location?.hash].map(t=>(t||'').slice(1)).join('&'));
export const LITE=Q.has('lite')?Q.get('lite')!=='0':!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches;
