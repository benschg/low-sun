// The voices: whether they are heard and how loud, kept in this browser. They are chosen in the options (panels.js), and voice.js asks here
const KEPT=['low-sun-voices','low-sun-voice-level'],told=new Set(),read=k=>{try{return localStorage.getItem(k)}catch(e){return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let voices=read(KEPT[0])!=='0',level=(v=>v>=50&&v<=400?v:200)(+read(KEPT[1]));
// on: the options are open. sample(): lets one listen, and says why nothing is heard if so. quiet(): stops that (both from voice.js)
export const options={on:false,sample:null,quiet:null,get voices(){return voices},get level(){return level/100},
  // how loud in percent, against the wind and the wheels, 50 to 400, or 0 for off
  get loud(){return voices?level:0},set loud(v){const on=v>0,turned=on!==voices;voices=on;keep(KEPT[0],on?1:0);if(on){level=v;keep(KEPT[1],v)}if(turned)for(const f of told)f('voices',on)},
  // f(name,on): something was changed
  tell(f){told.add(f)}};
