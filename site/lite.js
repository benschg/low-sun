// Whether the page has to be sparing with memory: on a phone or a tablet, whose browser closes a page that takes too much. Every picture is then kept at half its size (main.js, small()) and fewer dots are drawn (play.js, area and out).
// ?lite=1 and ?lite=0 to try it elsewhere
const Q=new URLSearchParams(globalThis.location?location.search.slice(1)+'&'+location.hash.slice(1):'');
export const LITE=Q.has('lite')?Q.get('lite')!=='0':!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches;
